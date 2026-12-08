#!/usr/bin/env python3
"""check_ledger.py - validate the design-changes ledger (the only allowed differences from the design).

Entry: {id, route, part, kind, ...}.
  kind "owner-change": needs owner_words (exact quote, >= 8 chars) and date (YYYY-MM-DD).
  kind "undrawn":      needs restoring_task, reason, unblock_check (shell command; exit 0 = the blocker is gone).
                       Run in --repo. Exit 0 means the entry is STALE: the part can be drawn now, restore it.
Exit codes: 0 ok, 1 findings, 2 usage or broken input. Last line: RESULT ok|fail <counts>.
"""
import argparse, datetime, json, os, subprocess, sys

COMMON = ['id', 'route', 'part', 'kind']
NEED = {'owner-change': ['owner_words', 'date'], 'undrawn': ['restoring_task', 'reason', 'unblock_check']}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--ledger', required=True, help='design-changes.json (a list, or {"entries": [...]})')
    ap.add_argument('--repo', default='.', help='directory where unblock_check commands run (default: current)')
    ap.add_argument('--timeout', type=int, default=120, help='seconds allowed per unblock_check (default 120)')
    def _err(m):
        ap.print_usage(sys.stderr)
        print('ERROR: ' + m)
        print('RESULT fail usage=1')
        sys.exit(2)
    ap.error = _err
    a = ap.parse_args()
    try:
        with open(a.ledger) as f:
            data = json.load(f)
    except (OSError, ValueError) as e:
        print('ERROR: cannot read ledger %s: %s' % (a.ledger, e))
        print('RESULT fail broken-input=1')
        return 2
    ents = data.get('entries') if isinstance(data, dict) else data
    if not isinstance(ents, list):
        print('ERROR: ledger must be a list of entries or {"entries": [...]}')
        print('RESULT fail broken-input=1')
        return 2
    if not os.path.isdir(a.repo):
        print('ERROR: --repo is not a directory: %s' % a.repo)
        print('RESULT fail broken-input=1')
        return 2
    print('%-12s %-13s %-22s %-16s %s' % ('ID', 'KIND', 'ROUTE', 'PART', 'STATUS'))
    ids, fails, standing = set(), 0, 0
    for i, e in enumerate(ents):
        if not isinstance(e, dict):
            print('%-12s FAIL entry #%d is not an object' % ('#%d' % i, i)); fails += 1; continue
        eid, kind = str(e.get('id', '#%d' % i)), e.get('kind')
        probs = []
        if eid in ids:
            probs.append('duplicate id')
        ids.add(eid)
        probs += ['missing %s' % k for k in COMMON if not str(e.get(k, '')).strip()]
        if kind not in NEED:
            if kind:
                probs.append('unknown kind %r (use owner-change or undrawn)' % kind)
        else:
            probs += ['missing %s' % k for k in NEED[kind] if not str(e.get(k, '')).strip()]
            if kind == 'owner-change':
                if len(str(e.get('owner_words', '')).strip()) < 8 and str(e.get('owner_words', '')).strip():
                    probs.append('owner_words shorter than 8 characters')
                d = str(e.get('date', '')).strip()
                if d:
                    try:
                        datetime.date.fromisoformat(d)
                    except ValueError:
                        probs.append('date %r is not YYYY-MM-DD' % d)
        status = ''
        if not probs and kind == 'undrawn':
            try:
                r = subprocess.run(e['unblock_check'], shell=True, cwd=a.repo, capture_output=True, timeout=a.timeout)
                if r.returncode == 0:
                    probs.append('STALE: unblock_check exits 0, can be drawn now: restore it (%s)' % e['restoring_task'])
                else:
                    standing += 1
                    status = 'ok (undrawn, blocker standing, check exit %d)' % r.returncode
            except subprocess.TimeoutExpired:
                probs.append('unblock_check timed out after %ds' % a.timeout)
            except OSError as ex:
                probs.append('unblock_check could not run: %s' % ex)
        if probs:
            fails += 1
            status = 'FAIL ' + '; '.join(probs)
        elif not status:
            status = 'ok'
        print('%-12s %-13s %-22s %-16s %s' % (eid[:12], str(kind)[:13], str(e.get('route', ''))[:22], str(e.get('part', ''))[:16], status))
    print('UNDRAWN STANDING: %d' % standing)
    print('RESULT %s entries=%d fail=%d undrawn_standing=%d' % ('fail' if fails else 'ok', len(ents), fails, standing))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
