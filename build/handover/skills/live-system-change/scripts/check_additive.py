#!/usr/bin/env python3
"""Flag non-additive statements in forward migration files.

usage: check_additive.py FILE.sql [FILE.sql ...] [--strict]

Run it on migration.sql, not on rollback.sql (a rollback drops things on purpose).

BLOCK  removes, renames, retypes or empties something live code may use.
REVIEW allowed only with a reason in the migration header and a test on
       live-shaped rows (widening a constraint, a backfill, a seed insert).
NOTE   fine for small tables; read it for big ones (index builds lock writes).

Exit 1 when there is any BLOCK (or any REVIEW with --strict), else 0.
"""
import re
import sys


def strip_comments(sql):
    sql = re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n"), sql, flags=re.S)
    return "\n".join(line.split("--", 1)[0] for line in sql.split("\n"))


def statements(sql):
    """Yield (first_line, text), splitting on ; outside quotes and $$ blocks."""
    out, buf, line, first = [], [], 1, None
    in_q = in_d = False
    i, n = 0, len(sql)
    while i < n:
        c = sql[i]
        if c == "\n":
            line += 1
        if not in_q and sql.startswith("$$", i):
            in_d = not in_d
            buf.append("$$")
            first = first or line
            i += 2
            continue
        if not in_d and c == "'":
            in_q = not in_q
        if c == ";" and not in_q and not in_d:
            text = "".join(buf).strip()
            if text:
                out.append((first or line, text))
            buf, first = [], None
            i += 1
            continue
        if first is None and not c.isspace():
            first = line
        buf.append(c)
        i += 1
    text = "".join(buf).strip()
    if text:
        out.append((first or line, text))
    return out


def norm(text):
    return re.sub(r"\s+", " ", text.replace('"', "")).strip().lower()


def check(path):
    with open(path, encoding="utf-8") as fh:
        stmts = statements(strip_comments(fh.read()))
    created = {m.group(1) for _, s in stmts
               for m in [re.match(r"create table (?:if not exists )?([\w.]+)", norm(s))] if m}
    findings = []

    def add(line, level, rule, text):
        findings.append((line, level, rule, norm(text)[:70]))

    for line, s in stmts:
        t = norm(s)
        tbl = (re.match(r"alter table (?:only |if exists )?([\w.]+)", t) or [None, ""])[1]
        old_table = bool(tbl) and tbl not in created
        if re.match(r"drop (table|schema|type|view)", t):
            add(line, "BLOCK", "drop", s)
        elif t.startswith("truncate"):
            add(line, "BLOCK", "truncate", s)
        elif re.search(r"\bdrop column\b", t):
            add(line, "BLOCK", "drop column", s)
        elif re.search(r"\balter column \w+ (set data )?type\b", t):
            add(line, "BLOCK", "retype a column", s)
        elif re.search(r"\brename\b", t):
            add(line, "BLOCK", "rename", s)
        elif t.startswith("delete from") and "_prisma_migrations" not in t:
            add(line, "BLOCK", "delete rows", s)
        elif old_table and re.search(r"\bset not null\b", t):
            add(line, "BLOCK", "set not null on a live column", s)
        elif old_table and re.search(r"\badd column\b", t) and "not null" in t and "default" not in t:
            add(line, "BLOCK", "not null column without default", s)
        elif old_table and re.search(r"\bdrop constraint\b", t):
            add(line, "REVIEW", "drop constraint: re-add only a looser one", s)
        elif old_table and re.search(r"\badd constraint\b", t):
            tag = "" if "not valid" in t else " (scans old rows; NOT VALID then VALIDATE on a big table)"
            add(line, "REVIEW", "add constraint" + tag, s)
        elif t.startswith("create unique index") and re.search(r" on ([\w.]+)", t) \
                and re.search(r" on ([\w.]+)", t).group(1) not in created:
            add(line, "REVIEW", "unique index on a live table (old code may write duplicates)", s)
        elif t.startswith("drop index"):
            add(line, "REVIEW", "drop index (a query may rely on it)", s)
        elif t.startswith("update "):
            add(line, "REVIEW", "backfill: batch it, say how many rows", s)
        elif t.startswith("insert into") and "on conflict" not in t:
            m = re.match(r"insert into ([\w.]+)", t)
            if not m or m.group(1) not in created:
                add(line, "REVIEW", "insert without ON CONFLICT DO NOTHING", s)
        elif t.startswith("create index") and "concurrently" not in t:
            m = re.search(r" on ([\w.]+)", t)
            if m and m.group(1) not in created:
                add(line, "NOTE", "index build locks writes", s)
    return findings


def main(argv):
    if "-h" in argv or "--help" in argv:
        print(__doc__.strip())
        return 0
    strict = "--strict" in argv
    files = [a for a in argv if not a.startswith("--")]
    if not files:
        print(__doc__.strip().split("\n\n")[0])
        return 2
    counts = {"BLOCK": 0, "REVIEW": 0, "NOTE": 0}
    for path in files:
        for line, level, rule, text in check(path):
            counts[level] += 1
            print(f"{path}:{line} {level} {rule}: {text}")
    print(f"files={len(files)} block={counts['BLOCK']} review={counts['REVIEW']} note={counts['NOTE']}")
    bad = counts["BLOCK"] or (strict and counts["REVIEW"])
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
