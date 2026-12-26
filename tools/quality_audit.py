#!/usr/bin/env python3
"""Deep translation-quality audit: missed translations, term drift, conflicts, half-translations."""
import glob
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ZH = json.loads((ROOT / "dict/zh.json").read_text(encoding="utf-8"))
MANUAL = json.loads((ROOT / "dict/manual.json").read_text(encoding="utf-8"))
CORPUS = json.loads((ROOT / "dict/in/corpus.json").read_text(encoding="utf-8"))
SHARDS = {}
for f in sorted(glob.glob(str(ROOT / "dict/out/shard_*.json"))):
    SHARDS[Path(f).stem] = json.loads(Path(f).read_text(encoding="utf-8"))

# 1. Cross-shard conflicts for the same source string
conflict = defaultdict(dict)
for sname, d in SHARDS.items():
    for k, v in d.items():
        conflict[k][sname] = v
conflicts = {k: v for k, v in conflict.items() if len(set(v.values())) > 1}

# 2. Kept-original entries that look like real display prose/tags (potential misses)
WORD = re.compile(r"[A-Za-z]{2,}")
VOWEL = re.compile(r"[aeiouAEIOU]")
CODE = re.compile(r"(?:=>|===|!==|\b(?:const|let|var|function|return|import|export|throw|new|await|async|typeof|void|null|undefined|true|false)\b|[\\[\]{}()<>|=\\/]|@|\.js|\.css|\.png|\.webp|\.mp3|\.wav|px|rem|rgba|hover:|bg-|text-|border-|flex|grid|z-\d|p-\d|m-\d|w-\d|h-\d|gap-\d|shadow|rounded|transition|opacity|cursor|uppercase|lowercase|font-|tracking-|leading-|space-|inset-|translate-|rotate-|scale-|select-|pointer-|truncate|sr-only|game-icons:|heroicons:|lucide:|data-)", re.I)
DEBUG = re.compile(r"^(?:Cannot|Failed|Invalid|Uncaught|Unexpected|Attempted|Expected|Missing|Unknown|TypeError|ReferenceError|Error|Warning|ERR_|Audit|Sanity|Assertion|Vue warn|Hydration|Property|Argument|Value|Tried|Access|Prototype|Deprecated|FetchProvider|Firebase|JWT|OAuth|UUID|HTTP|JSON|No mutationFn|Instance stored|Level decrease|Short delay|Reduce of empty|RegExp|Unable to|The method|Kit =|SD%|AD%|AA WD|EXC_)", re.I)
KEEP_OK = re.compile(r"^(?:HP|MP|AC|XP|MF|CD|Lv\.?|DPS|Discord|Reddit|Google|Firefox|Chrome|Edge|Brave|Vercel|Nuxt|Patreon|Beta v[\d.]+|\[PROD\]|Season \d+|S\d+|\[Space\]|Ctrl\+|Alt\+|Shift\+|\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|h|d)?|[IVX]{1,5}|[-–—•·.,:;!?()\[\]/\s]+)$")
suspect = []
for k, v in ZH.items():
    if v != k:
        continue
    s = k.strip()
    if len(s) < 2 or not WORD.search(s) or not VOWEL.search(s):
        continue
    if KEEP_OK.fullmatch(s) or CODE.search(s) or DEBUG.search(s):
        continue
    if re.fullmatch(r"[A-Z][A-Z0-9_ -]{2,}", s):
        continue
    words = WORD.findall(s)
    if len(words) >= 2 or (len(words) == 1 and len(s) >= 3 and s[0].isupper()):
        suspect.append(s)
suspect.sort()

# 3. Term drift: same English proper noun / key term translated differently across entries
TERMS = [
    "Tradllway", "Abileslum", "Vitriol", "Lord Edvard", "Edvard Mora", "Fenwulf",
    "Syvillas", "Cathcel", "Abilegard", "Nesta", "Xur'gan", "Morwen", "Keth Arliden",
    "Mistwood", "Whispering Fens", "Crownlands", "Renown", "Reputation", "Buttons",
    "Profession", "Keystone", "Glyph", "Charter", "Amber", "Wolpertinger", "Habergeiß",
    "Barton Bonzen", "Chronos", "Midas", "Abilebread", "Abileslum",
]
term_variants = {}
for term in TERMS:
    pat = re.compile(r"\b" + re.escape(term) + r"\b", re.I)
    zh_variants = Counter()
    for k, v in ZH.items():
        if v == k:
            continue
        if pat.search(k):
            # extract short context around term in zh
            for m in re.finditer(r"[\u4e00-\u9fff][\u4e00-\u9fff·•\-]{0,6}|[\u4e00-\u9fff]{2,5}", v):
                pass
            zh_variants[v[:60]] += 1
    # detect Chinese transliteration variants near where term appears
    if term in ("Tradllway", "Abileslum", "Vitriol", "Fenwulf", "Syvillas", "Cathcel",
                "Lord Edvard", "Edvard Mora", "Mistwood", "Keth Arliden", "Buttons",
                "Renown", "Profession", "Keystone", "Glyph", "Charter", "Amber"):
        variants = Counter()
        for k, v in ZH.items():
            if v == k or not pat.search(k):
                continue
            # collect Chinese words adjacent to placeholders/positions roughly by scanning 2-4 char CJK chunks
            for cjk in re.findall(r"[\u4e00-\u9fff]{2,6}", v):
                variants[cjk] += 1
        term_variants[term] = variants.most_common(8)

# 4. Half-translated / suspicious patterns in outputs
half = [(k, v) for k, v in ZH.items() if v != k and re.search(r"[A-Za-z]{2,}",
        re.sub(r"(?:HP|MP|AC|XP|MF|CD|Lv\.|DPS|Google|Discord|Reddit|Beta v0\.3\.8|\[PROD\]|Season \d+|Ctrl\+|Alt\+|Shift\+|Tailwind v4|Game-Icons\.net|Firefox|Chrome|Edge|IP|ID|ALT|URL|UID|NPC|FX|MP5|HP5|AA WD/s|AD%)", "", v))]
weird = [(k, v) for k, v in ZH.items() if v != k and (
    re.search(r"之[A-Z]", v) or "  " in v or v.startswith((" ", "，", "。", "：")) or
    re.search(r"[\u4e00-\u9fff][A-Za-z]{2,}[\u4e00-\u9fff]", v))]

report = {
    "shard_conflicts": len(conflicts),
    "conflict_samples": list(conflicts.items())[:10],
    "kept_suspect": len(suspect),
    "suspect_samples": suspect[:120],
    "half_translated": len(half),
    "half_samples": half[:20],
    "weird_patterns": len(weird),
    "weird_samples": weird[:25],
    "term_variants": {k: v for k, v in term_variants.items()},
}
(ROOT / "report" / "quality_audit.json").write_text(
    json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
print("shard conflicts", len(conflicts))
print("kept suspect", len(suspect))
print("half", len(half), "weird", len(weird))
print("--- suspect sample ---")
for s in suspect[:80]:
    print("  ", repr(s[:110]))
print("--- weird sample ---")
for k, v in weird[:20]:
    print("  ", repr(k[:70]), "->", repr(v[:70]))
