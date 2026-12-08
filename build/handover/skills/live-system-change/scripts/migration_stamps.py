#!/usr/bin/env python3
"""Check a branch's migration stamps against main and the in-flight registry.

usage: migration_stamps.py [--repo .] [--dir prisma/migrations] [--base origin/main]
                           [--head REF] [--registry FILE] [--branch NAME]
                           [--require-rollback]
       migration_stamps.py --bump STAMP     print the next slot after STAMP and exit

A stamp is a sortable 14-digit string, not a clock time. The shipped template uses hours
25 and 26 on purpose (20261021250000, 20261021260000), so nothing here parses a stamp as a
date: the next slot is plain integer arithmetic, one step in the hour field (+10000), and a
carry is ordinary decimal carry.

--base   the ref whose migrations are already live or about to be (default origin/main).
--head   the branch to check; omit to read the working tree.
--registry  a text file, one line per in-flight migration: STAMP BRANCH STATUS
         (see assets/templates/MIGRATION-STAMPS.tsv). Lines starting with # are skipped.
--branch this branch's name, checked against the registry.

FAIL: a new stamp does not sort after the base's last one; a new stamp that
      duplicates another (older duplicates already on the base are only noted); a bad
      name; no migration.sql; one stamp claimed by two branches; --require-rollback
      and no rollback.sql.
WARN: no rollback.sql; a new stamp missing from the registry.
Prints a suggested stamp when something must be renamed. Exit 1 on any FAIL.
"""
import argparse
import os
import re
import subprocess
import sys

NAME = re.compile(r"^(\d{14})_[a-z0-9_]+$")


def git(repo, *args):
    return subprocess.check_output(["git", "-C", repo, *args], stderr=subprocess.DEVNULL).decode()


def names_at(repo, ref, d):
    if ref is None:
        base = os.path.join(repo, d)
        return {n: set(os.listdir(os.path.join(base, n)))
                for n in os.listdir(base) if os.path.isdir(os.path.join(base, n))}
    paths = git(repo, "ls-tree", "-r", "--name-only", ref, d + "/").splitlines()
    found = {}
    for p in paths:
        parts = p[len(d) + 1:].split("/")
        if len(parts) == 2:
            found.setdefault(parts[0], set()).add(parts[1])
    return found


def read_registry(path):
    rows = []
    if path:
        for raw in open(path, encoding="utf-8"):
            raw = raw.strip()
            if raw and not raw.startswith("#"):
                parts = raw.split()
                if len(parts) >= 2:
                    rows.append((parts[0][:14], parts[1], parts[2] if len(parts) > 2 else ""))
    return rows


SLOT = 10000  # one step in the HH field of YYYYMMDDHHMMSS; never a clock hour


def bump(stamp):
    """The next slot after a stamp: integer arithmetic on a sortable string, no date parsing."""
    if not re.fullmatch(r"\d{14}", stamp):
        raise ValueError(f"not a 14-digit stamp: {stamp!r}")
    out = f"{int(stamp) + SLOT:014d}"
    if len(out) != 14:
        raise ValueError(f"stamp {stamp} has no room for another slot")
    return out


def main():
    ap = argparse.ArgumentParser(add_help=False)
    ap.add_argument("--repo", default=".")
    ap.add_argument("--dir", default="prisma/migrations")
    ap.add_argument("--base", default="origin/main")
    ap.add_argument("--head")
    ap.add_argument("--registry")
    ap.add_argument("--branch")
    ap.add_argument("--require-rollback", action="store_true")
    ap.add_argument("--bump", metavar="STAMP")
    ap.add_argument("-h", "--help", action="store_true")
    a = ap.parse_args()
    if a.help:
        print(__doc__.strip())
        return 0
    if a.bump:
        try:
            print(bump(a.bump))
        except ValueError as e:
            print("FAIL " + str(e))
            return 1
        return 0

    base = names_at(a.repo, a.base, a.dir)
    head = names_at(a.repo, a.head, a.dir)
    new = sorted(n for n in head if n not in base)
    last = max((NAME.match(n).group(1) for n in base if NAME.match(n)), default="0" * 14)
    registry = read_registry(a.registry)
    fails, warns = [], []

    by_stamp = {}
    for n in head:
        m = NAME.match(n)
        if not m:
            if n != "migration_lock.toml":
                fails.append(f"bad name {n}")
            continue
        by_stamp.setdefault(m.group(1), []).append(n)
    old_dupes = 0
    for stamp, group in sorted(by_stamp.items()):
        if len(group) > 1:
            if any(n in new for n in group):
                fails.append(f"duplicate stamp {stamp}: {' and '.join(sorted(group))}")
            else:
                old_dupes += 1

    top = max([last] + [r[0] for r in registry if r[2] == "in-flight" and r[1] != a.branch])
    for n in new:
        m = NAME.match(n)
        if not m:
            continue
        stamp = m.group(1)
        if stamp <= last:
            fails.append(f"{n} sorts at or before main's last {last}: rename to {bump(top)}_{n[15:]}")
        elif stamp in [r[0] for r in registry if r[1] != a.branch and r[2] == "in-flight"]:
            fails.append(f"{n}: stamp {stamp} is held by another in-flight branch")
        files = head[n]
        if "migration.sql" not in files:
            fails.append(f"{n} has no migration.sql")
        if "rollback.sql" not in files:
            (fails if a.require_rollback else warns).append(f"{n} has no rollback.sql")
        if a.registry and stamp not in [r[0] for r in registry]:
            warns.append(f"{n} is not in the registry")

    claims = {}
    for stamp, branch, _ in registry:
        claims.setdefault(stamp, set()).add(branch)
    for stamp, branches in claims.items():
        if len(branches) > 1:
            fails.append(f"registry: stamp {stamp} claimed by {', '.join(sorted(branches))}")

    for f in fails:
        print("FAIL " + f)
    for w in warns:
        print("WARN " + w)
    if old_dupes:
        print(f"NOTE {old_dupes} stamps are shared by two older migrations (harmless: they sort by full name)")
    print(f"base={a.base} last={last} new={len(new)} fail={len(fails)} warn={len(warns)}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
