#!/usr/bin/env python3
"""compare_structure.py - compare two capture_structure.mjs output folders (DESIGN vs HEAD), structure only.

Pairs files by route/viewport/theme (a missing pair is a FAIL). Nodes are matched by (data-part), then
(tag/role + label), then (tag + class token), then position. Headings (h1-h3 without role/data-part) are
dynamic content and never produce findings. Findings: MISSING, EXTRA (top-level block), ORDER, MOVED, RESIZED,
TRAIT (scroll-snap, sticky/fixed, scroller), COUNT (buttons/links/inputs down by > 30%), OVERFLOW (new sideways scroll),
PAIR (missing or unreadable file). A ledger entry (route + part matching a label, class token, data-part, tag or role
of the node) turns a finding into ALLOWED.
Exit codes: 0 no findings (ALLOWED ones do not count), 1 findings, 2 usage or broken input.
Last line: RESULT ok|fail <counts>.
"""
import argparse, html, json, os, sys
from collections import Counter

STICKY = ('fixed', 'sticky')
TRAITS = ('snap', 'scroll-x', 'scroll-y', 'fixed', 'sticky')


def bad(msg):
    print('ERROR: ' + msg)
    print('RESULT fail broken-input=1')
    sys.exit(2)


def norm_route(r):
    r = '/' + str(r).strip('/')
    return r


def load_dir(d):
    if not os.path.isdir(d):
        bad('not a directory: ' + d)
    out = {}
    for f in sorted(os.listdir(d)):
        if f.endswith('.json'):
            out[f[:-5]] = os.path.join(d, f)
    if not out:
        bad('no capture .json files in ' + d)
    return out


def is_heading(n):
    return n['tag'] in ('h1', 'h2', 'h3') and not n.get('part') and n.get('role', '') in ('', 'heading')


def kind_key(n):
    return n.get('role') or n['tag']


def dist(a, b):
    A, B = a['box'], b['box']
    return abs(A['x'] - B['x']) + abs(A['y'] - B['y']) + abs(A['w'] - B['w']) + abs(A['h'] - B['h'])


def match_nodes(D, H, tol):
    """-> dict design index -> head index"""
    pairs, used_h = {}, set()

    def run(keyf, accept=None):
        buckets = {}
        for j, h in enumerate(H):
            if j in used_h or is_heading(h):
                continue
            k = keyf(h)
            if k is not None:
                buckets.setdefault(k, []).append(j)
        for i, d in enumerate(D):
            if i in pairs or is_heading(d):
                continue
            k = keyf(d)
            cands = [j for j in buckets.get(k, []) if j not in used_h] if k is not None else []
            if accept:
                cands = [j for j in cands if accept(d, H[j])]
            if cands:
                j = min(cands, key=lambda j: (dist(d, H[j]), j))
                pairs[i] = j
                used_h.add(j)

    run(lambda n: ('p', n['part']) if n.get('part') else None)
    run(lambda n: ('l', kind_key(n), n['label'].lower()) if n.get('label') else None)
    run(lambda n: ('c', n['tag'], n['cls']) if n.get('cls') else None)
    # a kind (tag/role) that is still unmatched exactly once on each side is the same block (labels are content)
    cd = Counter(kind_key(n) for i, n in enumerate(D) if i not in pairs and not is_heading(n) and n['tag'] != 'div')
    ch = Counter(kind_key(n) for j, n in enumerate(H) if j not in used_h and not is_heading(n) and n['tag'] != 'div')
    run(lambda n: ('u', kind_key(n)) if cd.get(kind_key(n)) == 1 and ch.get(kind_key(n)) == 1 else None)
    run(lambda n: ('t', n['tag']), accept=lambda d, h: dist(d, h) <= tol * 2)
    return pairs


def tokens(n):
    t = {n.get('label', '').lower(), n.get('cls', '').lower(), n.get('part', '').lower(), n['tag'].lower(), (n.get('role') or '').lower()}
    return {x for x in t if x}


def nm(n):
    s = n['tag'] + (('.' + n['cls']) if n.get('cls') else '')
    if n.get('part'):
        s += '[data-part=%s]' % n['part']
    if n.get('label'):
        s += ' "%s"' % n['label']
    return s


def lis_keep(seq):
    """indices of a longest increasing subsequence of seq"""
    n = len(seq)
    best, prev = [1] * n, [-1] * n
    for i in range(n):
        for j in range(i):
            if seq[j] < seq[i] and best[j] + 1 > best[i]:
                best[i], prev[i] = best[j] + 1, j
    if not n:
        return set()
    k = max(range(n), key=lambda i: best[i])
    keep = set()
    while k != -1:
        keep.add(k)
        k = prev[k]
    return keep


def compare(dd, hd, tol):
    D, H = dd['nodes'], hd['nodes']
    pairs = match_nodes(D, H, tol)
    inv = {j: i for i, j in pairs.items()}
    F = []  # (kind, detail, tokens)
    dpath = {n['path']: i for i, n in enumerate(D)}
    hpath = {n['path']: j for j, n in enumerate(H)}

    def parent_idx(nodes, idx, pmap):
        p = nodes[idx]['path']
        return pmap.get(p.rsplit('.', 1)[0]) if '.' in p else None

    for i, d in enumerate(D):
        if i in pairs or is_heading(d):
            continue
        pi = parent_idx(D, i, dpath)
        if pi is not None and pi not in pairs and not is_heading(D[pi]):
            continue  # inside a missing parent: reported once at the parent
        inside = sum(1 for x in D if x['path'].startswith(d['path'] + '.'))
        F.append(('MISSING', '%s at %s%% x, %s%% y, %sx%s%%%s' % (nm(d), d['box']['x'], d['box']['y'], d['box']['w'], d['box']['h'],
                  (' (+%d inside)' % inside) if inside else ''), tokens(d)))
    for j, h in enumerate(H):
        if j in inv or is_heading(h) or h['depth'] > 2:
            continue
        pj = parent_idx(H, j, hpath)
        if pj is not None and pj not in inv:
            continue
        F.append(('EXTRA', '%s at %s%% y, %sx%s%%' % (nm(h), h['box']['y'], h['box']['w'], h['box']['h']), tokens(h)))
    # ORDER among siblings
    groups = {}
    for i, j in pairs.items():
        pd = D[i]['path'].rsplit('.', 1)[0] if '.' in D[i]['path'] else ''
        ph = H[j]['path'].rsplit('.', 1)[0] if '.' in H[j]['path'] else ''
        pdi = dpath.get(pd) if pd else -1
        if pd and pairs.get(pdi) != hpath.get(ph):
            continue
        groups.setdefault(pd, []).append((i, j))
    for pd, lst in groups.items():
        lst.sort(key=lambda t: t[0])
        keep = lis_keep([j for _, j in lst])
        for k, (i, j) in enumerate(lst):
            if k not in keep:
                F.append(('ORDER', '%s moved from position %d to %d among its siblings' % (nm(D[i]), k + 1, sorted(x[1] for x in lst).index(j) + 1), tokens(D[i])))
    for i, j in pairs.items():
        d, h = D[i], H[j]
        if is_heading(d):
            continue
        dx, dy = abs(d['box']['x'] - h['box']['x']), abs(d['box']['y'] - h['box']['y'])
        dw, dh = abs(d['box']['w'] - h['box']['w']), abs(d['box']['h'] - h['box']['h'])
        if max(dx, dy) > tol:
            F.append(('MOVED', '%s from (%s,%s) to (%s,%s) %% of viewport' % (nm(d), d['box']['x'], d['box']['y'], h['box']['x'], h['box']['y']), tokens(d)))
        if max(dw, dh) > tol:
            F.append(('RESIZED', '%s from %sx%s%% to %sx%s%%' % (nm(d), d['box']['w'], d['box']['h'], h['box']['w'], h['box']['h']), tokens(d)))
        ts = lambda n: set(n.get('traits', [])) | ({n['position']} if n.get('position') else set())
        a, b = ts(d), ts(h)
        if a != b:
            lost, gained = sorted(a - b), sorted(b - a)
            F.append(('TRAIT', '%s %s%s' % (nm(d), ('lost ' + ','.join(lost)) if lost else '', (' gained ' + ','.join(gained)) if gained else ''), tokens(d) | set(lost) | set(gained)))
    # page-level: a trait the design uses somewhere and head nowhere
    def trait_nodes(nodes, t):
        return [n for n in nodes if t in n.get('traits', []) or n.get('position') == t]
    for t in TRAITS:
        dn = trait_nodes(D, t)
        if dn and not trait_nodes(H, t):
            F.append(('TRAIT', 'page has no %s element any more (design: %s)' % (t, ', '.join(nm(n) for n in dn[:3])),
                      {t} | set().union(*[tokens(n) for n in dn])))
    # counts
    for k in ('buttons', 'links', 'inputs'):
        a, b = dd['facts'].get(k, 0), hd['facts'].get(k, 0)
        if a and a - b >= 2 and (a - b) / a > 0.30:
            F.append(('COUNT', '%s down from %d to %d' % (k, a, b), {k}))
    if hd['facts']['scrollWidth'] > hd['facts']['innerWidth'] + 1 and not dd['facts']['scrollWidth'] > dd['facts']['innerWidth'] + 1:
        F.append(('OVERFLOW', 'head scrolls sideways (scrollWidth %d > %d), design does not' % (hd['facts']['scrollWidth'], hd['facts']['innerWidth']), {'overflow'}))
    return F


def allowed_by(ledger, route, toks):
    for e in ledger:
        if norm_route(e.get('route', '')) != norm_route(route) and not (str(e.get('route', '')).endswith('/*') and norm_route(route).startswith(norm_route(str(e['route'])[:-2]))):
            continue
        part = str(e.get('part', '')).lower()
        if part in ('*', 'all') or part in toks or any(part and part in t for t in toks if len(part) >= 4):
            return str(e.get('id', '?'))
    return None


def board(path, outdirs, results, counts):
    dd, hd = outdirs
    rel = lambda d, base: os.path.relpath(os.path.join(d, base + '.png'), os.path.dirname(os.path.abspath(path)))
    css = ('body{font:14px system-ui;margin:16px;background:#fff;color:#111}@media(prefers-color-scheme:dark){body{background:#111;color:#eee}}'
           '.pair{border:1px solid #8888;border-radius:8px;padding:12px;margin:16px 0}.imgs{display:flex;gap:12px;flex-wrap:wrap}'
           '.imgs figure{margin:0;max-width:48%}.imgs img{max-width:100%;border:1px solid #8886}'
           '.F{color:#b00020}.A{color:#2e7d32}li{margin:2px 0}code{font-size:12px}h1{font-size:20px}h2{font-size:16px}')
    o = ['<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Structure board</title><style>%s</style>' % css,
         '<h1>Structure board</h1><p><b>%d</b> pairs &middot; <b class=F>%d findings</b> &middot; <b class=A>%d allowed</b></p>' % (counts['pairs'], counts['findings'], counts['allowed'])]
    for base, fs in results:
        o.append('<section class=pair><h2>%s</h2><div class=imgs>' % html.escape(base))
        for label, d in (('design', dd), ('head', hd)):
            p = os.path.join(d, base + '.png')
            o.append('<figure><figcaption>%s</figcaption>%s</figure>' % (label, '<img src="%s" alt="%s">' % (html.escape(rel(d, base)), label) if os.path.exists(p) else '<i>no image</i>'))
        o.append('</div><ul>')
        for k, det, al in fs:
            o.append('<li class=%s><b>%s</b> %s%s</li>' % ('A' if al else 'F', 'ALLOWED' if al else 'FAIL', html.escape(k + ' ' + det), (' <code>by %s</code>' % html.escape(al)) if al else ''))
        if not fs:
            o.append('<li class=A>no findings</li>')
        o.append('</ul></section>')
    with open(path, 'w') as f:
        f.write('\n'.join(o))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--design', required=True, help='capture folder of the designed app')
    ap.add_argument('--head', required=True, help='capture folder of the app now')
    ap.add_argument('--ledger', help='design-changes.json')
    ap.add_argument('--board', help='write board.html (design PNG beside head PNG, findings)')
    ap.add_argument('--tolerance', type=float, default=12, help='moved/resized tolerance, %% of viewport (default 12)')
    def _err(m):
        ap.print_usage(sys.stderr)
        print('ERROR: ' + m)
        print('RESULT fail usage=1')
        sys.exit(2)
    ap.error = _err
    a = ap.parse_args()
    ledger = []
    if a.ledger:
        try:
            with open(a.ledger) as f:
                data = json.load(f)
            ledger = data.get('entries', []) if isinstance(data, dict) else data
        except (OSError, ValueError) as e:
            bad('cannot read ledger %s: %s' % (a.ledger, e))
    D, H = load_dir(a.design), load_dir(a.head)
    results, cnt = [], Counter()
    print('%-44s %9s %8s' % ('PAIR (route__viewport__theme)', 'FINDINGS', 'ALLOWED'))
    for base in sorted(set(D) | set(H)):
        fs = []
        if base not in D or base not in H:
            fs.append(('PAIR', 'file missing in %s folder' % ('design' if base not in D else 'head'), None))
        else:
            try:
                dd, hd = json.load(open(D[base])), json.load(open(H[base]))
                route = dd.get('route', '/')
                for k, det, toks in compare(dd, hd, a.tolerance):
                    fs.append((k, det, allowed_by(ledger, route, toks)))
            except (OSError, ValueError, KeyError) as e:
                fs.append(('PAIR', 'unreadable capture: %r' % e, None))
        nf = sum(1 for x in fs if not x[2])
        na = len(fs) - nf
        print('%-44s %9d %8d' % (base[:44], nf, na))
        for k, det, al in fs:
            print('   %-8s %-8s %s%s' % ('ALLOWED' if al else 'FAIL', k, det, '  [by %s]' % al if al else ''))
            cnt[k + ('_allowed' if al else '')] += 1
        cnt['pairs'] += 1
        cnt['findings'] += nf
        cnt['allowed'] += na
        results.append((base, fs))
    if a.board:
        board(a.board, (a.design, a.head), results, cnt)
        print('board: ' + a.board)
    kinds = ' '.join('%s=%d' % (k.lower(), v) for k, v in sorted(cnt.items()) if k.isupper())
    print('RESULT %s pairs=%d findings=%d allowed=%d %s' % ('fail' if cnt['findings'] else 'ok', cnt['pairs'], cnt['findings'], cnt['allowed'], kinds))
    return 1 if cnt['findings'] else 0


if __name__ == '__main__':
    sys.exit(main())
