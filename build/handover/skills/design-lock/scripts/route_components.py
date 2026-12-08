#!/usr/bin/env python3
"""route_components.py - per route, compare the project source files a screen reaches at a
DESIGN commit with those it reaches now. Static, no browser, Python 3 stdlib only.

Exit codes: 0 ok, 1 findings (a route lost a component file or was removed, not covered by the ledger),
2 usage or broken input. Last line: RESULT ok|fail <counts>.
"""
import argparse, json, os, re, subprocess, sys
from collections import deque

SRC_EXT = ['.tsx', '.ts', '.jsx', '.js']
CSS_EXT = ('.css', '.scss', '.sass', '.less')
COMP_DIRS = {'components', 'ui', 'app'}
PAGE_RE = re.compile(r'^(?:src/)?app/(?:.*/)?page\.(?:tsx|jsx|ts|js)$')
SKIP_DIRS = {'node_modules', '.git', '.next', 'dist', 'build', 'out', 'coverage', '.turbo', '.vercel'}


class Fail(Exception):
    pass


def git(repo, *args, check=True):
    p = subprocess.run(['git', '-C', repo] + list(args), capture_output=True)
    if check and p.returncode != 0:
        raise Fail('git %s failed: %s' % (' '.join(args), p.stderr.decode('utf8', 'replace').strip()))
    return p.stdout.decode('utf8', 'replace')


class Source:
    """A tree of files: a git commit (read with one cat-file process) or the working tree."""
    def __init__(self, repo, ref):
        self.repo, self.ref, self.cache = repo, ref, {}
        self.proc = None
        if ref == 'WORKTREE':
            self.files = set()
            for root, dirs, fs in os.walk(repo):
                dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
                for f in fs:
                    self.files.add(os.path.relpath(os.path.join(root, f), repo).replace(os.sep, '/'))
        else:
            out = git(repo, 'ls-tree', '-r', '--name-only', '-z', ref)
            self.files = set(x for x in out.split('\0') if x and not x.split('/')[0] in SKIP_DIRS)
            self.proc = subprocess.Popen(['git', '-C', repo, 'cat-file', '--batch'],
                                         stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)

    def read(self, path):
        if path in self.cache:
            return self.cache[path]
        if path not in self.files:
            raise Fail('file not in %s: %s' % (self.ref, path))
        if self.ref == 'WORKTREE':
            try:
                with open(os.path.join(self.repo, path), 'rb') as f:
                    data = f.read()
            except OSError as e:
                raise Fail('cannot read %s: %s' % (path, e))
        else:
            self.proc.stdin.write(('%s:%s\n' % (self.ref, path)).encode('utf8'))
            self.proc.stdin.flush()
            head = self.proc.stdout.readline().decode().split()
            if len(head) != 3:
                raise Fail('cannot read %s:%s from git' % (self.ref, path))
            n = int(head[2])
            data = self.proc.stdout.read(n)
            self.proc.stdout.read(1)
        txt = data.decode('utf8', 'replace')
        self.cache[path] = txt
        return txt

    def close(self):
        if self.proc:
            self.proc.stdin.close()
            self.proc.wait()


def load_json(text, what):
    """JSON with comments and trailing commas (tsconfig style); strings are respected."""
    out, i, n = [], 0, len(text)
    while i < n:
        c = text[i]
        if c == '"':
            j = i + 1
            while j < n and text[j] != '"':
                j += 2 if text[j] == '\\' else 1
            out.append(text[i:j + 1]); i = j + 1
        elif text.startswith('//', i):
            while i < n and text[i] != '\n':
                i += 1
        elif text.startswith('/*', i):
            j = text.find('*/', i + 2)
            i = n if j < 0 else j + 2
        else:
            out.append(c); i += 1
    t = re.sub(r',(\s*[}\]])', r'\1', ''.join(out))
    try:
        return json.loads(t)
    except ValueError as e:
        raise Fail('%s is not valid JSON: %s' % (what, e))


def aliases_for(src, cfg):
    """List of (prefix, [targets]) from config `aliases`, else tsconfig/jsconfig paths."""
    raw = {}
    base = ''
    if cfg.get('aliases'):
        raw = cfg['aliases']
    else:
        for name in ('tsconfig.json', 'jsconfig.json'):
            if name in src.files:
                co = load_json(src.read(name), name).get('compilerOptions', {})
                raw = co.get('paths', {})
                base = co.get('baseUrl', '') or ''
                break
    out = []
    for k, v in raw.items():
        v = [v] if isinstance(v, str) else v
        tg = [norm(os.path.join(base, t.replace('/*', '/').replace('*', ''))) if t else base for t in v]
        out.append((k.replace('/*', '/').replace('*', ''), [x + ('/' if x and not x.endswith('/') and k.endswith('*') else '') for x in tg]))
    out.sort(key=lambda a: -len(a[0]))
    return out, norm(base) if base else ''


def norm(p):
    p = os.path.normpath(p).replace(os.sep, '/')
    return '' if p == '.' else p


BLOCK_C = re.compile(r'(?<![\w"\'`:/])/\*.*?\*/', re.S)
LINE_C = re.compile(r'(?m)(^|[\s;{}(),])//[^\n]*')
STATIC_IMP = re.compile(r'''(?:^|[;}\n])\s*import\s+(?:type\s+)?(?P<clause>[\w$]+\s*,?\s*(?:\*\s*as\s+[\w$]+|\{[^}]*\})?|\*\s*as\s+[\w$]+|\{[^}]*\})\s*from\s*['"](?P<p>[^'"\n]+)['"]''')
SIDE_IMP = re.compile(r'''(?:^|[;}\n])\s*import\s*['"](?P<p>[^'"\n]+)['"]''')
REEXP = re.compile(r'''(?:^|[;}\n])\s*export\s+(?:type\s+)?(?:\*(?:\s*as\s+[\w$]+)?|\{[^}]*\})\s*from\s*['"](?P<p>[^'"\n]+)['"]''')
DYN = re.compile(r'''\b(?:import|require)\s*\(\s*['"`](?P<p>[^'"`$\n]+)['"`]\s*\)''')


def clean(text):
    return LINE_C.sub(r'\1', BLOCK_C.sub('', text))


_PARSE = {}


def parse_imports(text):
    """-> (list of specifiers, {local binding: specifier})"""
    if text in _PARSE:
        return _PARSE[text]
    t = clean(text)
    specs, binds = [], {}
    for m in STATIC_IMP.finditer(t):
        specs.append(m.group('p'))
        clause = m.group('clause')
        for b in re.findall(r'\*\s*as\s+([\w$]+)', clause):
            binds[b] = m.group('p')
        br = re.search(r'\{([^}]*)\}', clause)
        if br:
            for part in br.group(1).split(','):
                part = re.sub(r'^\s*type\s+', '', part.strip())
                if part:
                    binds[part.split(' as ')[-1].strip()] = m.group('p')
        d = re.match(r'\s*([\w$]+)', clause)
        if d and not clause.strip().startswith(('*', '{')):
            binds[d.group(1)] = m.group('p')
    for rx in (SIDE_IMP, REEXP, DYN):
        specs += [m.group('p') for m in rx.finditer(t)]
    _PARSE[text] = (specs, binds)
    return specs, binds


class Resolver:
    def __init__(self, src, cfg):
        self.src = src
        self.aliases, self.base = aliases_for(src, cfg)

    def try_file(self, p):
        p = norm(p)
        f = self.src.files
        if p in f and os.path.splitext(p)[1] in SRC_EXT + list(CSS_EXT):
            return p
        for e in SRC_EXT:
            if p + e in f:
                return p + e
        if p + '.d.ts' in f:
            return p + '.d.ts'
        for e in SRC_EXT:
            if norm(p + '/index' + e) in f:
                return norm(p + '/index' + e)
        return None

    def resolve(self, spec, frm):
        """-> (kind, path) kind in file|css|ext|asset|unresolved"""
        cands = []
        if spec.startswith('.'):
            cands.append(os.path.join(os.path.dirname(frm), spec))
        else:
            for pref, targets in self.aliases:
                if spec == pref.rstrip('/') or spec.startswith(pref):
                    rest = spec[len(pref):] if spec.startswith(pref) else ''
                    cands += [t + rest for t in targets]
                    break
            if not cands and self.base:
                cands.append(os.path.join(self.base, spec))
            if not cands and not spec.startswith('/'):
                if spec.split('/')[0] in self.src_top():
                    cands.append(spec)
        if not cands:
            return 'ext', None
        ext = os.path.splitext(spec)[1]
        for c in cands:
            r = self.try_file(c)
            if r:
                return ('css' if r.endswith(CSS_EXT) else 'file'), r
        if ext and ext not in SRC_EXT and ext not in CSS_EXT:
            return ('asset' if any(norm(c) in self.src.files for c in cands) else 'unresolved'), None
        return 'unresolved', None

    def src_top(self):
        if not hasattr(self, '_top'):
            self._top = set(p.split('/')[0] for p in self.src.files if '/' in p) - {'public', 'node_modules'}
        return self._top


def routes_of(src, cfg):
    routes = {}
    for p in sorted(src.files):
        if PAGE_RE.match(p):
            d = re.sub(r'^(?:src/)?app/?', '', os.path.dirname(p))
            segs = [s for s in d.split('/') if s and not (s.startswith('(') and s.endswith(')'))]
            routes['/' + '/'.join(segs)] = p
    for r in cfg.get('routes', []):
        if isinstance(r, dict) and r.get('entry'):
            routes[r['route']] = norm(r['entry'])
    return routes


BARREL_STMT = re.compile(r'''(?:^|[;}\n])\s*(?:import\s+(?:type\s+)?(?:[^'";]*?\s+from\s*)?['"][^'"\n]+['"]|export\s+(?:type\s+)?(?:\*(?:\s*as\s+[\w$]+)?|\{[^}]*\})\s*from\s*['"][^'"\n]+['"])\s*;?''')


def is_barrel(text):
    """a file whose only statements are imports / re-exports"""
    rest = BARREL_STMT.sub(' ', clean(text))
    rest = re.sub(r'(["\'])use (?:client|server)\1;?', '', rest)
    return not rest.strip(' \t\r\n;')


def reach(res, entry, through_lib=False):
    """BFS over static imports. Default = render chain: only the entry, component files (JSX) and barrel files
    are followed; a lib/data file is listed but not followed. through_lib=True follows everything.
    -> (project files {path}, css {path}, unresolved [(from, spec)], importers {path: {from}})"""
    seen, css, unres, imps = {entry}, set(), [], {}
    q = deque([entry])
    while q:
        cur = q.popleft()
        try:
            text = res.src.read(cur)
        except Fail as e:
            unres.append((cur, 'UNREADABLE: %s' % e))
            continue
        if not (through_lib or cur == entry or is_component(cur, text) or is_barrel(text)):
            continue
        specs, _ = parse_imports(text)
        for s in specs:
            kind, path = res.resolve(s, cur)
            if kind == 'file':
                imps.setdefault(path, set()).add(cur)
            if kind == 'file' and path not in seen:
                seen.add(path)
                q.append(path)
            elif kind == 'css':
                css.add(path)
            elif kind == 'unresolved':
                unres.append((cur, s))
    return seen, css, unres, imps


def first_component(res, entry):
    """Best effort: project file of the first capitalised JSX tag in the page that binds to a project import."""
    try:
        text = res.src.read(entry)
    except Fail:
        return None
    _, binds = parse_imports(text)
    t = clean(text)
    start = [m.end() for m in re.finditer(r'\breturn\b|=>', t)]
    chunk = t[start[0]:] if start else t
    for m in re.finditer(r'<([A-Z][\w$]*)(?:\.[\w$]+)?', chunk):
        name = m.group(1)
        if name in binds:
            kind, path = res.resolve(binds[name], entry)
            if kind == 'file':
                return path
    return None


JSX_RE = re.compile(r'<[A-Za-z][\w.]*(\s[^<>]*)?/?>|<>')


_ISC = {}


def is_component(path, text):
    k = (path, hash(text))
    if k not in _ISC:
        _ISC[k] = _is_component(path, text)
    return _ISC[k]


def _is_component(path, text):
    ext = os.path.splitext(path)[1]
    in_dir = bool(COMP_DIRS & set(path.split('/')[:-1]))
    if ext in ('.tsx', '.jsx'):
        return in_dir or bool(JSX_RE.search(clean(text)))
    if ext in ('.ts', '.js'):
        return in_dir and os.path.basename(path)[:1].isupper() and bool(JSX_RE.search(clean(text)))
    return False


def lines_of(text):
    d = {}
    for l in text.splitlines():
        l = l.strip()
        if l:
            d[l] = d.get(l, 0) + 1
    return d


def similarity(a, b):
    la, lb = lines_of(a), lines_of(b)
    na, nb = sum(la.values()), sum(lb.values())
    if not na or not nb:
        return 0.0
    common = sum(min(c, lb.get(k, 0)) for k, c in la.items())
    return common / max(na, nb)


def git_renames(repo, ref, head):
    args = ['diff', '-M60%', '--name-status', ref] + ([] if head == 'WORKTREE' else [head])
    out = git(repo, *args, check=False)
    m = {}
    for l in out.splitlines():
        parts = l.split('\t')
        if parts[0].startswith('R') and len(parts) == 3:
            m[parts[1]] = parts[2]
    return m


def load_ledger(path):
    try:
        with open(path) as f:
            data = json.load(f)
    except (OSError, ValueError) as e:
        raise Fail('cannot read ledger %s: %s' % (path, e))
    ents = data.get('entries', data) if isinstance(data, dict) else data
    if not isinstance(ents, list):
        raise Fail('ledger %s: expected a list of entries (or {"entries": [...]})' % path)
    return [e for e in ents if isinstance(e, dict)]


def covers(entry, route, path=None):
    er = str(entry.get('route', ''))
    if not er:
        return False
    if not (er == route or (er.endswith('/*') and (route == er[:-2] or route.startswith(er[:-1])))):
        return False
    part = str(entry.get('part', '')).lower()
    if part in ('*', 'all'):
        return True
    if path is None:
        return part in ('route', 'page', '/')
    segs = [s.lower() for s in path.split('/')]
    stem = os.path.splitext(segs[-1])[0]
    return part == stem or part in segs[:-1] or part == segs[-1]


def main():
    ap = argparse.ArgumentParser(
        description='Compare, per route, the project source files reachable at a DESIGN commit with those reachable now. '
                    'FAIL when a route lost a component file (unless moved/renamed) or was removed, unless the ledger covers it.',
        epilog='Exit codes: 0 ok, 1 findings, 2 usage or broken input. Last line: RESULT ok|fail <counts>.')
    ap.add_argument('--repo', required=True, help='path of the git repository')
    ap.add_argument('--ref', required=True, help='design commit or tag')
    ap.add_argument('--head', default='WORKTREE', help='commit to check, or WORKTREE (default)')
    ap.add_argument('--config', help='design-lock.json (routes:[{route,entry}], aliases)')
    ap.add_argument('--ledger', help='design-changes.json: entries {id, route, part, kind...} that allow a difference')
    ap.add_argument('--out', help='write the full report as JSON')
    ap.add_argument('--through-lib', action='store_true', help='follow imports through lib/data files too (default: render chain only: entry, JSX components, barrel files)')
    ap.add_argument('--verbose', action='store_true', help='print every route and every dropped/added/moved file')
    ap.add_argument('--with-layouts', action='store_true', help='also treat layout/template files up the folder chain as entries (Next)')
    def _err(m):
        ap.print_usage(sys.stderr)
        print('ERROR: ' + m)
        print('RESULT fail usage=1')
        sys.exit(2)
    ap.error = _err
    a = ap.parse_args()
    try:
        return run(a)
    except Fail as e:
        print('ERROR: %s' % e)
        print('RESULT fail broken-input=1')
        return 2


def run(a):
    if not os.path.isdir(os.path.join(a.repo, '.git')) and not os.path.isfile(os.path.join(a.repo, '.git')):
        raise Fail('not a git repository: %s' % a.repo)
    cfg = {}
    if a.config:
        try:
            with open(a.config) as f:
                cfg = json.load(f)
        except (OSError, ValueError) as e:
            raise Fail('cannot read config %s: %s' % (a.config, e))
    ledger = load_ledger(a.ledger) if a.ledger else []
    git(a.repo, 'rev-parse', '--verify', a.ref + '^{commit}')
    if a.head != 'WORKTREE':
        git(a.repo, 'rev-parse', '--verify', a.head + '^{commit}')
    old, new = Source(a.repo, a.ref), Source(a.repo, a.head)
    try:
        ro, rn = Resolver(old, cfg), Resolver(new, cfg)
        routes_old, routes_new = routes_of(old, cfg), routes_of(new, cfg)
        if not routes_old:
            raise Fail('no routes found at %s (no app/**/page.* and no config routes with an entry)' % a.ref)
        renames = git_renames(a.repo, a.ref, a.head)
        by_base = {}
        for p in new.files:
            if os.path.splitext(p)[1] in SRC_EXT:
                by_base.setdefault(os.path.basename(p), []).append(p)

        def entries_for(src, route, entry):
            es = [entry]
            if a.with_layouts and PAGE_RE.match(entry):
                d = os.path.dirname(entry)
                while d and d not in ('.', ''):
                    for n in ('layout', 'template'):
                        for e in SRC_EXT:
                            if d + '/' + n + e in src.files:
                                es.append(d + '/' + n + e)
                    d = os.path.dirname(d)
            return es

        def reach_all(res, route, entry):
            s, c, u, im = set(), set(), [], {}
            for e in entries_for(res.src, route, entry):
                a1, b1, c1, d1 = reach(res, e, a.through_lib)
                s |= a1; c |= b1; u += c1
                for k, v in d1.items():
                    im.setdefault(k, set()).update(v)
            return s, c, u, im

        report, rows = [], []
        for route in sorted(set(routes_old) | set(routes_new)):
            rec = {'route': route, 'status': 'ok', 'dropped': [], 'added': [], 'moved': [], 'css_dropped': [],
                   'root_changed': None, 'unresolved': [], 'covered_by': [], 'notes': []}
            report.append(rec)
            if route not in routes_new:
                rec['entry_ref'] = routes_old[route]
                rec['status'] = 'REMOVED'
                rec['kind'] = 'ROUTE REMOVED'
                rec['covered_by'] = [e.get('id') for e in ledger if covers(e, route)]
                if rec['covered_by']:
                    rec['status'] = 'ALLOWED'
                continue
            if route not in routes_old:
                rec['status'] = 'NEW'
                rec['kind'] = 'ROUTE NEW'
                rec['entry_head'] = routes_new[route]
                continue
            rec['entry_ref'], rec['entry_head'] = routes_old[route], routes_new[route]
            if rec['entry_head'] not in new.files:
                rec['status'] = 'FAIL'
                rec['notes'].append('entry missing at head: ' + rec['entry_head'])
                continue
            so, co, uo, imo = reach_all(ro, route, routes_old[route])
            sn, cn, un, imn = reach_all(rn, route, routes_new[route])
            rec['unresolved'] = ['%s imports %s' % (f, s) for f, s in un]
            moved_targets = set()
            fail_items = []
            for p in sorted(so - sn):
                text = old.read(p)
                comp = is_component(p, text)
                item = {'file': p, 'component': comp}
                tgt = renames.get(p)
                if not tgt:
                    best = (0.0, None)
                    for q in by_base.get(os.path.basename(p), []):
                        if q != p and q not in so:
                            sc = similarity(text, new.read(q))
                            if sc > best[0]:
                                best = (sc, q)
                    if best[0] >= 0.6:
                        tgt = best[1]
                if p in new.files and not tgt:
                    item['why'] = 'unreachable now (file still exists at head)'
                elif tgt and tgt in sn:
                    rec['moved'].append({'from': p, 'to': tgt})
                    moved_targets.add(tgt)
                    continue
                elif tgt:
                    item['why'] = 'moved to %s but unreachable now' % tgt
                else:
                    item['why'] = 'file deleted'
                    if p in new.files:
                        item['why'] = 'unreachable now (file still exists at head)'
                item['cut_by'] = sorted(x for x in imo.get(p, ()) if x in sn)
                rec['dropped'].append(item)
                if comp:
                    ents = [e.get('id') for e in ledger if covers(e, route, p)]
                    item['covered_by'] = ents
                    if not ents:
                        fail_items.append(p)
            have = set(i['file'] for i in rec['dropped'])
            for f, sp in un:
                if sp.startswith('UNREADABLE'):
                    continue
                kd, pth = ro.resolve(sp, f)
                if kd == 'file' and pth not in new.files and pth not in sn and pth not in have:
                    t0 = old.read(pth)
                    it = {'file': pth, 'component': is_component(pth, t0), 'why': 'file deleted (still imported by %s)' % f, 'cut_by': [f]}
                    it['covered_by'] = [e.get('id') for e in ledger if covers(e, route, pth)] if it['component'] else []
                    rec['dropped'].append(it)
                    have.add(pth)
                    if it['component'] and not it['covered_by']:
                        fail_items.append(pth)
            if not a.through_lib:
                fo2 = set(); fn2 = set()
                for e in entries_for(old, route, routes_old[route]):
                    fo2 |= reach(ro, e, True)[0]
                for e in entries_for(new, route, routes_new[route]):
                    fn2 |= reach(rn, e, True)[0]
                rec['via_lib'] = sorted(p for p in (fo2 - fn2) if p not in so and p not in sn and p not in have and is_component(p, old.read(p)))
            # cut roots: dropped components that a still-reachable file used to import (or nobody imported)
            dcomp = {i['file']: i for i in rec['dropped'] if i['component']}
            kids = {}
            for ch, parents in imo.items():
                for pa in parents:
                    kids.setdefault(pa, set()).add(ch)
            for f, it in sorted(dcomp.items()):
                if it.get('cut_by') or not imo.get(f):
                    seen_b, q2 = set(), [f]
                    while q2:
                        x = q2.pop()
                        for y in kids.get(x, ()):
                            if y in dcomp and y not in seen_b and y != f:
                                seen_b.add(y); q2.append(y)
                    rec.setdefault('cut_roots', []).append({'file': f, 'why': it['why'], 'cut_by': it.get('cut_by', []),
                                                           'behind': len(seen_b), 'covered_by': it.get('covered_by', [])})
            rec['added'] = sorted(p for p in sn - so if p not in moved_targets)
            rec['css_dropped'] = sorted(co - cn)
            fo, fnw = first_component(ro, routes_old[route]), first_component(rn, routes_new[route])
            fo_m = renames.get(fo, fo)
            if fo and fnw and fo != fnw and fo_m != fnw and not any(m['from'] == fo and m['to'] == fnw for m in rec['moved']):
                rec['root_changed'] = {'from': fo, 'to': fnw}
            elif fo and not fnw:
                rec['root_changed'] = {'from': fo, 'to': None}
            if any(i['component'] for i in rec['dropped']):
                rec['status'] = 'FAIL' if fail_items else 'ALLOWED'
                rec['covered_by'] = sorted(set(x for i in rec['dropped'] for x in i.get('covered_by', [])))
            elif rec['dropped'] or rec['root_changed'] or rec['added'] or rec['moved']:
                rec['status'] = 'changed'
    finally:
        old.close(); new.close()

    print('route_components  repo=%s  ref=%s  head=%s  graph=%s' % (a.repo, a.ref, a.head, 'full (--through-lib)' if a.through_lib else 'render chain'))
    print('%-34s %-8s %5s %5s %7s %5s %5s  %s' % ('ROUTE', 'STATUS', 'ROOTS', 'DROP', 'VIALIB', 'ADDED', 'MOVED', 'NOTE'))
    cnt = {'fail': 0, 'allowed': 0, 'removed': 0, 'new': 0, 'dropped_components': 0, 'cut_roots': 0, 'via_lib_info': 0}
    failed = []
    for r in report:
        nd = sum(1 for i in r['dropped'] if i['component'])
        roots = r.get('cut_roots', [])
        unc = [x for x in roots if not x['covered_by']]
        note = r.get('kind', '')
        if r['root_changed']:
            note = (note + ' ROOT CHANGED').strip()
        print('%-34s %-8s %5d %5d %7d %5d %5d  %s' % (r['route'][:34], r['status'], len(roots), nd, len(r.get('via_lib', [])), len(r['added']), len(r['moved']), note))
        bad_route = r['status'] in ('FAIL', 'REMOVED')
        if bad_route or a.verbose:
            comps = sorted((i for i in r['dropped'] if i['component']), key=lambda i: i['file'])
            for x in roots[:40]:
                print('    %s %s (%s)%s%s  <- %s' % ('ALLOWED' if x['covered_by'] else 'CUT ROOT', x['file'], x['why'],
                      ' (+%d components behind it)' % x['behind'] if x['behind'] else '',
                      ' by ' + ','.join(map(str, x['covered_by'])) if x['covered_by'] else '', ', '.join(x['cut_by'][:2]) or 'no importer'))
            if len(roots) > 40:
                print('    ... +%d more cut roots (full list: --out)' % (len(roots) - 40))
            rootset = set(x['file'] for x in roots)
            if len(comps) <= 12 or a.verbose:
                for i in comps:
                    if i['file'] not in rootset:
                        print('    behind   %s (%s)' % (i['file'], i['why']))
            if r['status'] == 'REMOVED':
                print('    FAIL ROUTE REMOVED (entry %s)' % r['entry_ref'])
            if r['root_changed']:
                print('    ROOT CHANGED %s -> %s' % (r['root_changed']['from'], r['root_changed']['to']))
        if a.verbose:
            for i in r['dropped']:
                if not i['component']:
                    print('    DROPPED [lib] %s (%s)' % (i['file'], i['why']))
            for m in r['moved']:
                print('    MOVED    %s -> %s' % (m['from'], m['to']))
            for p in r['added']:
                print('    ADDED    ' + p)
            for p in r.get('via_lib', [])[:30]:
                print('    via lib (info) ' + p)
        elif r.get('via_lib') and bad_route:
            print('    via lib (info): %d component(s) were reachable only through lib/data files (never fail; --verbose lists them)' % len(r['via_lib']))
        for n in r['notes']:
            print('    FAIL ' + n)
        if r['unresolved'] and (a.verbose or bad_route):
            print('    WARN %d unresolved import(s), e.g. %s' % (len(r['unresolved']), r['unresolved'][0]))
        if bad_route:
            cnt['fail'] += 1
            failed.append('%s(%s)' % (r['route'], 'removed' if r['status'] == 'REMOVED' else (len(unc) or max(1, len([i for i in r['dropped'] if i['component'] and not i.get('covered_by')])))))
            if r['status'] == 'REMOVED':
                cnt['removed'] += 1
        elif r['status'] == 'ALLOWED':
            cnt['allowed'] += 1
        elif r['status'] == 'NEW':
            cnt['new'] += 1
        cnt['dropped_components'] += nd
        cnt['cut_roots'] += len(unc) if bad_route else 0
        cnt['via_lib_info'] += len(r.get('via_lib', []))
    print('unresolved imports (warnings): %d in %d routes' % (sum(len(r['unresolved']) for r in report), sum(1 for r in report if r['unresolved'])))
    print('FAIL ROUTES: ' + (' '.join(failed) if failed else 'none'))
    if a.out:
        with open(a.out, 'w') as f:
            json.dump({'repo': a.repo, 'ref': a.ref, 'head': a.head, 'counts': cnt, 'routes': report}, f, indent=1)
    ok = cnt['fail'] == 0
    print('RESULT %s routes_failed=%d of %d cut_roots=%d dropped_components=%d allowed=%d removed=%d new=%d via_lib_info=%d' % (
        'ok' if ok else 'fail', cnt['fail'], len(report), cnt['cut_roots'], cnt['dropped_components'], cnt['allowed'], cnt['removed'], cnt['new'], cnt['via_lib_info']))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
