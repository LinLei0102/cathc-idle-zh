#!/usr/bin/env python3
"""Extract all display strings from the static adventure-event registry in the main bundle."""
import glob
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = Path(ROOT / "site/_nuxt/DIwPoFIJ.js").read_text(encoding="utf-8", errors="replace")
anchor = "pet={flooded_ford:"
start = src.find(anchor)
if start < 0:
    raise SystemExit("event registry not found")
brace = src.find("{", start)
depth = 0
i = brace
in_str = None
while i < len(src):
    c = src[i]
    if in_str:
        if c == "\\":
            i += 2
            continue
        if c == in_str:
            in_str = None
    elif c in ("'", '"', "`"):
        in_str = c
    elif c == "{":
        depth += 1
    elif c == "}":
        depth -= 1
        if depth == 0:
            break
    i += 1
seg = src[brace:i + 1]
print("event registry chars", len(seg), "approx bytes", len(seg.encode()))

FIELDS = r"(?:name|title|description|shortText|longText|text|effectDescription|successText|failureText|flavor|subtitle|label|hint|outcome|resolutionText|logText|summary|warning|message|prompt|confirmText|rewardText|tooltip)"
FIELD_RE = re.compile(r"\b(" + FIELDS + r")\s*:\s*`((?:[^`\\]|\\.)*)`")
INTERP = re.compile(r"\$\{[^}]*\}")

# Load all existing dictionary values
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

events = {}
for m in FIELD_RE.finditer(seg):
    raw = m.group(2)
    for part in INTERP.split(raw):
        s = part.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"').strip()
        if len(s) < 3 or not re.search(r"[A-Za-z]{2,}", s):
            continue
        if re.fullmatch(r"[A-Za-z_$][\w$]*", s):
            continue
        if re.search(r"[{}<>=/\\]|px|rgba|game-icons:|heroicons:", s):
            continue
        events.setdefault(s, []).append(m.group(1))

# Also full literal strings with ${...} interpolated (for pattern planning)
FULL = re.compile(r"\b(" + FIELDS + r")\s*:\s*`((?:[^`\\]|\\.)*)`")
interp_strings = []
for m in FULL.finditer(seg):
    if "${" in m.group(2):
        interp_strings.append(m.group(2).strip())

keys = sorted(events)
missing = [k for k in keys if not (D.get(k) and D[k] != k)]
print("unique display segments", len(keys), "translated", len(keys) - len(missing), "missing", len(missing))
print("interpolated templates", len(interp_strings))
(ROOT / "dict/in/events.json").write_text(
    json.dumps({k: events[k] for k in keys}, ensure_ascii=False, indent=1), encoding="utf-8")
(ROOT / "dict/in/events_missing.json").write_text(
    json.dumps(missing, ensure_ascii=False, indent=1), encoding="utf-8")
(ROOT / "dict/in/events_interp.txt").write_text("\n".join(interp_strings) + "\n", encoding="utf-8")
print("--- missing sample (first 60) ---")
for k in missing[:60]:
    print("  ", repr(k[:120]))
