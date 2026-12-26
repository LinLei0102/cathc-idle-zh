#!/usr/bin/env python3
"""Exhaustive lexical sweep of all mirrored JS bundles -> candidate display strings.

Every string literal (single/double/backtick) is split on ${...} interpolations and
newlines into static fragments. Noise (code/CSS/paths/icons/sfx/debug) is filtered
conservatively; everything else is emitted for exact-diff against the built userscript.
"""
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, r"C:\Users\Administrator\.workbuddy\skills\game-localization\scripts")
import jslex  # noqa: E402

WORD = re.compile(r"[A-Za-z]{2,}")
VOWEL = re.compile(r"[aeiouAEIOU]")
INTERP = re.compile(r"\$\{[^}]*\}")
DISPLAY_KEY = re.compile(r"([\w$-]+)\s*:\s*$")

# Hard noise: never player-visible text
PATH = re.compile(r"(?:https?://|/(?:_nuxt|fonts|icons|assets|api)/|\.(?:png|webp|jpg|jpeg|svg|gif|mp3|wav|woff2?|json|css|js|html|ts|vue)\b|data:|mailto:|game-icons:|heroicons:|lucide:|tabler:|mdi:|ph:|i-lucide:|svg-spinners:)", re.I)
CSS = re.compile(r"(?:rgba?\(|hsla?\(|shadow-\[|hover:|focus:|active:|bg-|border-|text-(?:red|blue|amber|emerald|rose|slate|zinc|gray|rpg-|yellow|white|black|\[)|class=|alt=|src=|\s!|\b(?:flex|grid|absolute|relative|rounded|pointer-events|drop-shadow|uppercase|lowercase|tracking-|leading-|px-\d|py-\d|w-\d|h-\d|p-\d|m-\d|gap-\d|z-\d|opacity-|transition|translate-|rotate-|scale-|select-|cursor-|inset-|font-|space-|truncate|sr-only)\b|\[[a-z-]+:[^\]]+\])", re.I)
CODE = re.compile(r"(?:=>|===|!==|\b(?:const|let|var|function|return|import|export|throw|new|await|async|typeof|void|null|undefined|true|false)\b|\[object|console\.|JSON\.|localStorage|firebase|firestore|onSnapshot|getDoc|setDoc|updateDoc|addDoc|\b[A-Za-z_$][\w$]*\([^)]*\))", re.I)
DEBUG = re.compile(r"^(?:Cannot|Can't|Failed|Invalid|Uncaught|Unexpected|Attempted|Expected|Missing|Unknown|TypeError|ReferenceError|Error:|Warning:|ERR_|\[vue|\[nuxt|Hydration|Property|Argument|Value|Tried|Access|Read|Write|Prototype|Deprecated|Vue warn|Audit|Sanity|Assertion|No mutationFn|Instance stored|Level decrease|Short delay|Reduce of empty|RegExp|Unable to|The method|Kit |SD%|AD%|AA WD|EXC_|FetchProvider|OfflineCombatService|Caught error|Base item|Negative gold|Maximum allowed|Exceed the|Current live|User-Agent|Mozilla/5\.0|INTERNAL ASSERTION)", re.I)
# Sound-effect keys & internal identifiers / event ids
SFX = re.compile(r"(?:_|/|\b)(?:swing|whoosh|impact|thud|clank|slide|unsheathe|chop|strike|blunt|cleave|heft|grip|spawn|receive_hit|action_|sound|sfx|audio|music|theme|ambient|attack|hit|click|hover|coin|levelup|heal|death|potion|equip|unequip|loot|quest|error|success|open|close)(?:_|/|\b|\d)", re.I)
IDENT_CAMEL = re.compile(r"^[a-z][A-Za-z0-9]+$")  # camelCase identifiers without spaces
IDENT_SNAKE = re.compile(r"^[a-z][a-z0-9]*(?:[-_][a-z0-9]+)+$")
UPPER_CONST = re.compile(r"^[A-Z][A-Z0-9_]{2,}$")
NUMERIC_UNIT = re.compile(r"^\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|h|d|kg|g|m|km|/h|/s)?$", re.I)

DISPLAY_KEYS = {
    "label", "shortlabel", "name", "shortname", "displayname", "title", "subtitle",
    "description", "desc", "shortdesc", "longdesc", "effectdescription", "flavor",
    "flavortext", "text", "tooltip", "hint", "message", "msg", "summary", "gist",
    "placeholder", "arialabel", "aria-label", "warning", "error", "notice", "lore",
    "quote", "caption", "header", "footer", "button", "btn", "action", "tab",
    "category", "effect", "stat", "bonus", "identity", "reason", "successtext",
    "failuretext", "content", "prompt", "confirm", "alert", "tip", "info", "detail",
    "note", "requirement", "reward", "objective", "outcome", "dialogue", "line",
    "story", "intro", "prefix", "suffix", "empty", "emptytext", "help", "guide",
    "tutorial", "achievement", "achievementname", "achievementdesc", "perk",
    "trait", "buff", "debuff", "statusname", "location", "region", "area", "zone",
    "enemy", "boss", "npc", "profession", "classname", "mount", "pet", "recipe",
    "material", "consumable", "weapon", "armor", "setname", "setbonus", "tag",
    "badge", "unit", "log", "tooltiptext", "descriptiontext", "labeltext",
    "collapsetooltip", "tooltiptext", "notifytext", "errortext", "bannertitle",
}

def unescape(s):
    return s.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"').replace("\\\\", "\\")

def noise_reason(s, before):
    t = s.strip()
    m = KEY_RE = DISPLAY_KEY.search(before)
    key = (m.group(1) if m else "").lower()
    if key in DISPLAY_KEYS and len(t) >= 3 and " " in t:
        return None  # explicit display field, override weak heuristics (except hard noise below)
    if PATH.search(s) or CSS.search(s) or CODE.search(s):
        return "code/css/path"
    if DEBUG.search(t):
        return "debug"
    if SFX.search(t) and not re.search(r"[.!?]", t) and len(t.split()) < 8:
        return "sfx/id"
    if IDENT_CAMEL.fullmatch(t) or IDENT_SNAKE.fullmatch(t) or UPPER_CONST.fullmatch(t):
        return "identifier"
    if NUMERIC_UNIT.fullmatch(t):
        return "numeric"
    if t.startswith(("!", "#", "<", "\\", "'", '"', "{", "}", "[", "]", "`", "@", ".", "/")):
        return "symbol"
    if re.fullmatch(r"[IVXLC]{1,6}", t):
        return "roman"
    if re.fullmatch(r"[A-Za-z]{1,3}\\d*", t):
        return "tiny"
    return None

def main():
    candidates = defaultdict(lambda: {"count": 0, "files": set(), "keys": Counter()})
    excluded = Counter()
    for f in sorted((ROOT / "site/_nuxt").glob("*.js")):
        src = f.read_text(encoding="utf-8", errors="replace")
        strings, _ = jslex.scan(src)
        # Backtick补捞（jslex 对含复杂插值的模板串可能漏扫）
        for m in re.finditer(r"`((?:[^`\\]|\\.)*)`", src):
            strings.append({"raw": m.group(0), "start": m.start(), "end": m.end(), "quote": "`"})
        seen = set()
        for st in strings:
            pos = st["start"]
            if pos in seen:
                continue
            seen.add(pos)
            raw = st["raw"]
            if len(raw) < 4:
                continue
            body = raw[1:-1] if raw[0] in "'\"`" else raw
            before = src[max(0, pos - 60):pos]
            for frag in INTERP.split(body):
                for part in frag.split("\n"):
                    s = unescape(part).strip()
                    if not s or len(s) > 1400 or not WORD.search(s) or not VOWEL.search(s):
                        continue
                    reason = noise_reason(s, before)
                    if reason:
                        excluded[reason] += 1
                        continue
                    c = candidates[s]
                    c["count"] += 1
                    c["files"].add(f.name)
                    km = DISPLAY_KEY.search(before)
                    if km:
                        c["keys"][km.group(1).lower()] += 1
    out = {k: {"count": v["count"], "files": sorted(v["files"]), "keys": v["keys"].most_common(3)} for k, v in sorted(candidates.items())}
    (ROOT / "dict/in/bundle_candidates.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("candidates", len(out), "excluded", dict(excluded))
    print("saved dict/in/bundle_candidates.json")

if __name__ == "__main__":
    main()
