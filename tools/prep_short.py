#!/usr/bin/env python3
"""Prepare short-label shards for translation."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
short = json.loads((ROOT / "dict/in/short.json").read_text(encoding="utf-8"))
hover = json.loads((ROOT / "dict/hover_fix.json").read_text(encoding="utf-8"))
manual = json.loads((ROOT / "dict/manual.json").read_text(encoding="utf-8"))
zh = json.loads((ROOT / "dict/zh.json").read_text(encoding="utf-8"))
tshards = {}
for f in sorted((ROOT / "dict/out").glob("tshard_*.json")):
    tshards.update(json.loads(f.read_text(encoding="utf-8")))

BAD = re.compile(r"(?:[a-z][A-Z]|[A-Z]{4,}|[a-z]-[a-z]|(?:AAA|ACCESSORS|APL|ATRAIN))")
keys = []
for k in sorted(short):
    if k in hover or k in manual or k in zh or k in tshards:
        continue
    if BAD.search(k):
        continue
    keys.append(k)
sd = ROOT / "dict/in/sshards"
sd.mkdir(exist_ok=True)
for i in range(0, len(keys), 400):
    (sd / f"sshard_{i // 400:02d}.json").write_text(
        json.dumps(keys[i:i + 400], ensure_ascii=False, indent=1), encoding="utf-8")
print("short to translate", len(keys), "shards", (len(keys) + 399) // 400)
for k in keys[:40]:
    print("  ", repr(k))
