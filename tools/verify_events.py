#!/usr/bin/env python3
"""Verify coverage of all static display fields in the main bundle against compiled dict."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "site/_nuxt/DIwPoFIJ.js").read_text(encoding="utf-8", errors="replace")
FIELDS = "description|successText|failureText|effectDescription|shortText|longText|text|title|name|flavor|outcomeText|logText|resolutionText|summary|hint"
FIELD_RE = re.compile(r"\b(" + FIELDS + r")\s*:\s*`((?:[^`\\]|\\.)*)`")
INTERP = re.compile(r"\$\{[^}]*\}")

D = {}
for f in ["dict/zh.json", "dict/manual.json", "dict/hover_fix.json", "dict/fix_dom.json", "dict/fix_dom3.json"]:
    D.update(json.loads((ROOT / f).read_text(encoding="utf-8")))
for f in sorted((ROOT / "dict/out").glob("*.json")):
    try:
        d = json.loads(f.read_text(encoding="utf-8"))
    except Exception:
        continue
    if isinstance(d, dict):
        D.update(d)

units = set()
for m in FIELD_RE.finditer(src):
    for part in INTERP.split(m.group(2)):
        s = part.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"').strip()
        if len(s) < 8 or not re.search(r"[A-Za-z]{2,}", s):
            continue
        if re.fullmatch(r"[A-Za-z_$][\w$]*", s):
            continue
        if re.search(r"[{}<>=\\]|rgba|game-icons:|heroicons:|px\b|class=", s):
            continue
        words = re.findall(r"[A-Za-z]+", s)
        if len(words) < 4 and not re.search(r'[.!?"]', s):
            continue
        units.add(s)

missing = sorted(k for k in units if not (D.get(k) and D[k] != k))
print("bundle display segments", len(units), "covered", len(units) - len(missing),
      "missing", len(missing), "coverage", round((len(units) - len(missing)) / len(units) * 100, 2), "%")
for k in missing[:25]:
    print("  MISS", repr(k[:120]))
