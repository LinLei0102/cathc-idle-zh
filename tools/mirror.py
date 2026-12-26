#!/usr/bin/env python3
"""Full static mirror of https://www.cathc-idle.com/ from entry HTML + runtime URL list."""
import concurrent.futures
import hashlib
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
BASE = "https://www.cathc-idle.com"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"


def collect_urls():
    html = (SITE / "index.html").read_text(encoding="utf-8", errors="replace")
    urls = set(re.findall(r'(?:href|src)="(/[^"]+)"', html))
    urls |= set(re.findall(r'"(/_nuxt/[^"]+)"', html))
    urls |= set(re.findall(r"'(/_nuxt/[^']+)'", html))
    extra = ROOT / "build" / "runtime_urls.json"
    if extra.exists():
        urls |= set(json.loads(extra.read_text(encoding="utf-8")))
    # keep only same-origin static paths
    out = set()
    for u in urls:
        u = u.split("?")[0].split("#")[0]
        if u.startswith("//") or not u.startswith("/"):
            continue
        if u.startswith("/api/") or u == "/":
            continue
        out.add(urllib.parse.unquote(u))
    return sorted(out)


def fetch(url):
    dst = SITE / url.lstrip("/")
    if dst.exists() and dst.stat().st_size > 0:
        data = dst.read_bytes()
        return (url, "cached", len(data), hashlib.md5(data).hexdigest())
    dst.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(BASE + url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            data = r.read()
        dst.write_bytes(data)
        return (url, "ok", len(data), hashlib.md5(data).hexdigest())
    except Exception as e:
        return (url, "ERR:" + str(e), 0, "")


def main():
    urls = collect_urls()
    print(f"targets: {len(urls)}", flush=True)
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        for i, res in enumerate(ex.map(fetch, urls), 1):
            results.append(res)
            if i % 100 == 0:
                print(f"  {i}/{len(urls)}", flush=True)
    ok = [r for r in results if not r[1].startswith("ERR")]
    err = [r for r in results if r[1].startswith("ERR")]
    lines = [f"{r[3]}  {r[2]:>10}  {r[0]}" for r in sorted(ok)]
    (ROOT / "MIRROR.md5").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (ROOT / "build" / "mirror_errors.json").write_text(
        json.dumps(err, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"ok={len(ok)} err={len(err)} bytes={sum(r[2] for r in ok)}")
    for r in err[:20]:
        print("  FAIL", r[0], r[1])


if __name__ == "__main__":
    main()
