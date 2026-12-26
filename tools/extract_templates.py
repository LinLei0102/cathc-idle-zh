#!/usr/bin/env python3
"""Extract static segments of runtime template literals (tooltip / dynamic UI templates)."""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STR_RE = re.compile(r"`(?:[^`\\]|\\.)*`", re.S)
INTERP = re.compile(r"\$\{[^}]*\}")
KNOWN = set(json.loads((ROOT / "dict/in/corpus.json").read_text(encoding="utf-8")))
# Drop obvious non-display segments
BAD = re.compile(r"(?:=>|===|!==|\b(?:const|let|var|function|return|import|export|throw|new|await|async|typeof|void|null|undefined)\b|[\\[\]{}()<>|=\\/]|@|\.(?:js|css|png|webp|mp3|wav|json)|px|rem|rgba|hover:|bg-|text-(?:red|amber|emerald|rose|slate|zinc|gray|rpg-|yellow|white|black|\[)|border-|flex|grid|shadow|rounded|transition|opacity|cursor|uppercase|lowercase|font-|tracking-|leading-|space-|inset-|translate-|rotate-|scale-|select-|pointer-|truncate|sr-only|game-icons:|heroicons:|lucide:|data-|webkit|--|::|\d{4,})", re.I)
WORD = re.compile(r"[A-Za-z]{2,}")
VOWEL = re.compile(r"[aeiouAEIOU]")

out = {}
for f in sorted((ROOT / "site" / "_nuxt").glob("*.js")):
    src = f.read_text(encoding="utf-8", errors="replace")
    for m in STR_RE.finditer(src):
        raw = m.group(0)[1:-1]
        if "${" not in raw:
            continue
        for seg in INTERP.split(raw):
            seg = seg.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"')
            seg = html.unescape(seg)
            if seg in KNOWN:
                continue
            s = seg.strip()
            if len(s) < 2 or not WORD.search(s) or not VOWEL.search(s):
                continue
            if BAD.search(s):
                continue
            # keep meaningful UI fragments: >=1 full word or ALL CAPS label
            if not (re.search(r"\b[A-Za-z]{2,}\b", s) or re.fullmatch(r"[A-Z ]{3,}", s)):
                continue
            out.setdefault(seg, []).append(f.name)

keys = sorted(out)
(ROOT / "dict/in/templates.json").write_text(
    json.dumps({k: out[k] for k in keys}, ensure_ascii=False, indent=1), encoding="utf-8")
(ROOT / "dict/in/templates.txt").write_text("\n".join(keys) + "\n", encoding="utf-8")
# shards of 400
sd = ROOT / "dict/in/tshards"
sd.mkdir(exist_ok=True)
for i in range(0, len(keys), 400):
    (sd / f"tshard_{i // 400:02d}.json").write_text(
        json.dumps(keys[i:i + 400], ensure_ascii=False, indent=1), encoding="utf-8")
print("template segments", len(keys), "shards", (len(keys) + 399) // 400)
for k in keys[:60]:
    print("  ", repr(k[:110]))
