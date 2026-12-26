#!/usr/bin/env python3
'''Audit every abbreviation in the main bundle against the compiled dictionary.'''
import glob
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BT = "`"
src = (ROOT / "site/_nuxt/DIwPoFIJ.js").read_text(encoding="utf-8", errors="replace")
abbrs = sorted(set(re.findall(r"abbreviation:\s*" + BT + r"([^" + BT + r"]*)" + BT, src)))
# also shortLabel / label values that are ALL CAPS <= 8 chars
shorts = sorted(set(re.findall(r"shortLabel:\s*" + BT + r"([^" + BT + r"]*)" + BT, src)))

D = {}
for f in ["dict/zh.json", "dict/manual.json", "dict/hover_fix.json", "dict/fix_dom.json",
          "dict/fix_dom3.json", "dict/fix_dom4.json", "dict/fix_dom5.json", "dict/fix_dom6.json"]:
    D.update(json.loads((ROOT / f).read_text(encoding="utf-8")))
for f in sorted((ROOT / "dict/out").glob("*.json")):
    try:
        d = json.loads(f.read_text(encoding="utf-8"))
    except Exception:
        continue
    if isinstance(d, dict):
        D.update(d)

print("abbreviations", len(abbrs))
for a in abbrs:
    v = D.get(a)
    flag = "OK  " if (v and v != a) else "MISS"
    print(f"  {flag} {a!r:14} -> {v!r}")
caps = [s for s in shorts if re.fullmatch(r"[A-Z0-9/.-]{2,10}", s)]
missing_caps = [s for s in caps if not (D.get(s) and D[s] != s)]
print("ALL-CAPS shortLabels", len(caps), "missing", len(missing_caps))
print("  missing:", missing_caps)
