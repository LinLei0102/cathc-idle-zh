#!/usr/bin/env python3
"""Global scan of event/narrative display fields across the whole main bundle."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "site/_nuxt/DIwPoFIJ.js").read_text(encoding="utf-8", errors="replace")
BT = "`"
FIELDS = "description|successText|failureText|effectDescription|shortText|longText|text|title|name|flavor|outcomeText|logText|resolutionText|summary|hint"
FIELD_RE = re.compile(r"\b(" + FIELDS + r")\s*:\s*" + BT + r"((?:[^`\\]|\\.)*)" + BT)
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

# Prose-like narrative strings: sentence punctuation, quotes, or >= 6 words
units = {}
for m in FIELD_RE.finditer(src):
    raw = m.group(2)
    for part in INTERP.split(raw):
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
        units.setdefault(s, set()).add(m.group(1))

keys = sorted(units)
missing = [k for k in keys if not (D.get(k) and D[k] != k)]
# Focus on narrative-like (contains sentence punctuation or >= 8 words)
narr = [k for k in keys if re.search(r'[.!?"]', k) or len(k.split()) >= 8]
narr_missing = [k for k in narr if not (D.get(k) and D[k] != k)]
print("all display segments", len(keys), "missing", len(missing))
print("narrative-like", len(narr), "narrative missing", len(narr_missing))
(ROOT / "dict/in/events_all_missing.json").write_text(
    json.dumps(missing, ensure_ascii=False, indent=1), encoding="utf-8")
(ROOT / "dict/in/events_narr_missing.json").write_text(
    json.dumps(narr_missing, ensure_ascii=False, indent=1), encoding="utf-8")
print("--- narrative missing sample (first 50) ---")
for k in narr_missing[:50]:
    print("  ", repr(k[:130]))
