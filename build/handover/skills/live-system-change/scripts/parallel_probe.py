#!/usr/bin/env python3
"""Fire N requests at the same moment at a LOCAL stand-in and count the answers.

usage: parallel_probe.py URL [-n 20] [-X POST] [--body JSON|@file] [-H 'K: V']...
                        [--key-header Idempotency-Key] [--same-key] [--expect STATUS:COUNT]...

Use it to prove a limit or a replay rule with real parallel requests:
  last place, 20 racers      : --expect 201:1 --expect 409:19
  same Idempotency-Key x 10  : -n 10 --key-header Idempotency-Key --same-key --expect 201:1 --expect 409:9
                               (racers that arrive while the first runs get 409 idempotency_in_progress; one that
                               arrives after the answer is stored gets that answer, so also count charges in the database)
Without --same-key each request gets its own random key.

It refuses any host that is not loopback (127.0.0.0/8, ::1, localhost). Agents
never send traffic to a live host or a real provider.
Exit 0 when every --expect matches exactly, 1 when one does not, 2 on refusal.
"""
import argparse
import collections
import http.client
import ipaddress
import socket
import sys
import threading
import time
import urllib.parse
import uuid


def is_loopback(host):
    if host == "localhost":
        return True
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False


def main():
    ap = argparse.ArgumentParser(add_help=False)
    ap.add_argument("url", nargs="?")
    ap.add_argument("-n", type=int, default=20)
    ap.add_argument("-X", dest="method", default="POST")
    ap.add_argument("--body", default="")
    ap.add_argument("-H", dest="headers", action="append", default=[])
    ap.add_argument("--key-header")
    ap.add_argument("--same-key", action="store_true")
    ap.add_argument("--expect", action="append", default=[])
    ap.add_argument("--timeout", type=float, default=15)
    ap.add_argument("-h", "--help", action="store_true")
    a = ap.parse_args()
    if a.help or not a.url:
        print(__doc__.strip())
        return 0 if a.help else 2

    u = urllib.parse.urlsplit(a.url)
    host = u.hostname or ""
    if u.scheme not in ("http", "https") or not is_loopback(host):
        print(f"REFUSED: {host or a.url} is not a loopback host. Use a local stand-in.")
        return 2
    body = open(a.body[1:], "rb").read() if a.body.startswith("@") else a.body.encode()
    hdrs = {}
    for h in a.headers:
        k, _, v = h.partition(":")
        hdrs[k.strip()] = v.strip()
    if body and not any(k.lower() == "content-type" for k in hdrs):
        hdrs["Content-Type"] = "application/json"
    shared = str(uuid.uuid4())
    path = (u.path or "/") + (("?" + u.query) if u.query else "")
    barrier = threading.Barrier(a.n)
    results = []
    lock = threading.Lock()

    def worker():
        h = dict(hdrs)
        if a.key_header:
            h[a.key_header] = shared if a.same_key else str(uuid.uuid4())
        try:
            conn_cls = http.client.HTTPSConnection if u.scheme == "https" else http.client.HTTPConnection
            conn = conn_cls(host, u.port or (443 if u.scheme == "https" else 80), timeout=a.timeout)
            conn.connect()
            barrier.wait(timeout=a.timeout)
            conn.request(a.method, path, body=body or None, headers=h)
            code = str(conn.getresponse().status)
            conn.close()
        except (OSError, http.client.HTTPException, threading.BrokenBarrierError, socket.timeout):
            code = "ERR"
        with lock:
            results.append(code)

    t0 = time.time()
    threads = [threading.Thread(target=worker) for _ in range(a.n)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    counts = collections.Counter(results)
    print(f"n={a.n} in {time.time() - t0:.2f}s: " + "  ".join(f"{c} x{k}" for c, k in sorted(counts.items())))
    bad = 0
    for e in a.expect:
        code, _, want = e.partition(":")
        got = counts.get(code, 0)
        ok = got == int(want)
        bad += not ok
        print(("PASS " if ok else "FAIL ") + f"{code} wanted {want} got {got}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
