#!/usr/bin/env python3
"""Fence check: a branch's diff must stay inside the files its brief allowed.

A brief says "touch only the data layer". That sentence stops nobody. This makes it an exit code.

  scope_fence.py --repo R --base BASE [--head HEAD|WORKTREE] --allow 'lib/**' [--allow ...]
                 [--deny 'components/**'] [--no-delete 'components/**'] [--brief BRIEF.md]

--allow      glob(s) a changed file must match (at least one). `**` crosses folders, `*` does not.
--deny       glob(s) a changed file must NOT match, even if allowed.
--no-delete  glob(s) where deleting or renaming-away a file fails, even if editing it is allowed.
--brief      read extra globs from lines in the brief:  FENCE allow: a, b   /  FENCE deny: c  /  FENCE no-delete: d
--head       a commit (default HEAD), or WORKTREE to include uncommitted and untracked files.

Exit 0: every changed file is inside the fence. Exit 1: at least one is outside (listed). Exit 2: usage or git error.
A diff with zero changed files exits 1: a check that looked at nothing has checked nothing.
"""
import argparse, re, subprocess, sys


def glob_re(g):
    g = g.strip().lstrip('./')
    out, i = '', 0
    while i < len(g):
        if g[i:i + 3] == '**/':
            out += '(?:.*/)?'; i += 3
        elif g[i:i + 2] == '**':
            out += '.*'; i += 2
        elif g[i] == '*':
            out += '[^/]*'; i += 1
        elif g[i] == '?':
            out += '[^/]'; i += 1
        else:
            out += re.escape(g[i]); i += 1
    return re.compile('^' + out + '$')


def git(repo, *a):
    r = subprocess.run(['git', '-C', repo, *a], capture_output=True, text=True)
    if r.returncode != 0:
        print('git failed: git ' + ' '.join(a) + '\n' + r.stderr.strip(), file=sys.stderr)
        sys.exit(2)
    return r.stdout


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--repo', default='.')
    ap.add_argument('--base', required=True)
    ap.add_argument('--head', default='HEAD')
    ap.add_argument('--allow', action='append', default=[])
    ap.add_argument('--deny', action='append', default=[])
    ap.add_argument('--no-delete', action='append', default=[], dest='nodel')
    ap.add_argument('--brief')
    a = ap.parse_args()
    if a.brief:
        try:
            for line in open(a.brief, encoding='utf-8'):
                m = re.match(r'\s*FENCE\s+(allow|deny|no-delete)\s*:\s*(.+)$', line, re.I)
                if m:
                    globs = [x.strip() for x in m.group(2).split(',') if x.strip()]
                    {'allow': a.allow, 'deny': a.deny, 'no-delete': a.nodel}[m.group(1).lower()].extend(globs)
        except OSError as e:
            print(f'cannot read brief: {e}', file=sys.stderr); sys.exit(2)
    if not a.allow:
        print('no --allow glob given (and none in the brief): a fence with no inside cannot pass anything', file=sys.stderr)
        sys.exit(2)
    allow, deny, nodel = [glob_re(g) for g in a.allow], [glob_re(g) for g in a.deny], [glob_re(g) for g in a.nodel]
    mb = git(a.repo, 'merge-base', a.base, 'HEAD' if a.head == 'WORKTREE' else a.head).strip()
    changed = {}
    if a.head == 'WORKTREE':
        raw = git(a.repo, 'diff', '--name-status', '-M', mb)
        for p in git(a.repo, 'ls-files', '--others', '--exclude-standard').splitlines():
            if p.strip():
                changed[p.strip()] = 'A'
    else:
        raw = git(a.repo, 'diff', '--name-status', '-M', mb, a.head)
    for line in raw.splitlines():
        parts = line.split('\t')
        if len(parts) < 2:
            continue
        st = parts[0][0]
        if st == 'R' and len(parts) == 3:
            changed[parts[1]] = 'D'      # the old path went away
            changed[parts[2]] = 'A'
        else:
            changed[parts[1]] = st
    bad = []
    for path, st in sorted(changed.items()):
        why = None
        if any(r.match(path) for r in deny):
            why = 'matches a deny glob'
        elif not any(r.match(path) for r in allow):
            why = 'outside every allow glob'
        elif st == 'D' and any(r.match(path) for r in nodel):
            why = 'deleted or renamed away inside a no-delete glob'
        if why:
            bad.append((st, path, why))
    print(f'fence: base {mb[:8]} head {a.head}; {len(changed)} changed file(s); allow {a.allow}; deny {a.deny}; no-delete {a.nodel}')
    for st, path, why in bad:
        print(f'FAIL {st} {path}: {why}')
    if not changed:
        print('FAIL no changed files: nothing was checked')
        print('RESULT fail changed=0 outside=0'); sys.exit(1)
    print(f'RESULT {"fail" if bad else "ok"} changed={len(changed)} outside={len(bad)}')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
