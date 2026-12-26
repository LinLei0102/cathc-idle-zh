#!/usr/bin/env python3
"""Extract short display labels (single words / ALL CAPS tags) missed by IDENT filter."""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, r"C:\Users\Administrator\.workbuddy\skills\game-localization\scripts")
import jslex  # noqa: E402

DISPLAY_KEYS = re.compile(
    r"(?:label|shortlabel|name|shortname|displayname|title|subtitle|category|status|unit|"
    r"proficiency|mastery|rarity|slot|type|stat|desc|description|text|tag|badge)\s*:\s*$", re.I)
WORD = re.compile(r"[A-Za-z]{2,}")
VOWEL = re.compile(r"[aeiouAEIOU]")
BAD = re.compile(r"(?:=>|===|!==|\b(?:const|let|var|function|return|import|export|throw|new|await|async|typeof|void|null|undefined|true|false)\b|[\[\]{}()<>|=\\/@]|\.(?:js|css|png|webp|mp3|wav|json)|px|rem|rgba|hover:|bg-|text-|border-|flex|grid|shadow|rounded|transition|opacity|cursor|uppercase|lowercase|font-|tracking-|leading-|gap-|w-\d|h-\d|p-\d|m-\d|z-\d|game-icons:|heroicons:|lucide:|data-|webkit|--|::)", re.I)
KNOWN = set(json.loads((ROOT / "dict/in/corpus.json").read_text(encoding="utf-8")))
KNOWN |= set(json.loads((ROOT / "dict/in/templates.json").read_text(encoding="utf-8")))
ZH = json.loads((ROOT / "dict/zh.json").read_text(encoding="utf-8"))
MANUAL = json.loads((ROOT / "dict/manual.json").read_text(encoding="utf-8"))
KEEP_BRAND = re.compile(r"^(?:HP|MP|AC|XP|MF|CD|Lv\.?|DPS|Discord|Reddit|Google|Firefox|Chrome|Edge|Brave|Vercel|Nuxt|Patreon|Season \d+|S\d+|\[Space\]|Beta v[\d.]+)$")

out = {}
for f in sorted((ROOT / "site" / "_nuxt").glob("*.js")):
    src = f.read_text(encoding="utf-8", errors="replace")
    strings, _ = jslex.scan(src)
    for st in strings:
        before = src[max(0, st["start"] - 40):st["start"]]
        raw = st["raw"]
        for seg in (re.split(r"\$\{[^}]*\}", raw) if st["quote"] == "`" else [raw]):
            s = html.unescape(seg.replace("\\n", " ").replace("\\'", "'")).strip()
            if len(s) < 2 or len(s) > 60 or not WORD.search(s) or not VOWEL.search(s):
                continue
            if s in KNOWN or s in ZH or s in MANUAL or KEEP_BRAND.fullmatch(s):
                continue
            if BAD.search(s):
                continue
            # Reject PascalCase component/type identifiers and random ALL-CAPS codes
            if re.search(r"[A-Z][a-z]+[A-Z]", s):
                continue
            if re.search(r"(?:Modal|Service|Header|Card|Badge|Tooltip|Button|View|Bar|Overlay|Panel|Container|Wrapper|ListItem|Icon|Sprite|Context|Config|Registry|Store|Manager|Controller|Provider|Hook|Widget|Drawer|Tab|Section|Group|Row|Cell|Label|Display)$", s):
                continue
            if re.fullmatch(r"[A-Z0-9]{4,}", s) and not re.search(r"[AEIOU]", s):
                continue
            # Only pure word(s) or ALL CAPS short UI labels
            is_word = bool(re.fullmatch(r"[A-Za-z][A-Za-z' -]{1,40}", s))
            is_caps = bool(re.fullmatch(r"[A-Z][A-Z0-9 '/-]{2,40}", s))
            if not (is_word or is_caps):
                continue
            if DISPLAY_KEYS.search(before) or is_caps:
                out.setdefault(s, []).append(f.name)

keys = sorted(out)
(ROOT / "dict/in/short.json").write_text(json.dumps({k: out[k] for k in keys}, ensure_ascii=False, indent=1), encoding="utf-8")
(ROOT / "dict/in/short.txt").write_text("\n".join(keys) + "\n", encoding="utf-8")
print("short labels", len(keys), "with display key", sum(1 for k in keys if any(True for _ in out[k])))
for k in keys[:80]:
    print("  ", repr(k))
