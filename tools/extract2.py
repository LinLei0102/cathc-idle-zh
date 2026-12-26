#!/usr/bin/env python3
"""Precision display-text extractor for CathcIdle bundles.

Classifies string literals by (a) surrounding display-field key and (b) prose shape,
filtering out Tailwind classes, code identifiers, paths, and debug assertions.
"""
import html
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, r"C:\Users\Administrator\.workbuddy\skills\game-localization\scripts")
import jslex  # noqa: E402

DISPLAY_KEYS = {
    "label", "name", "title", "description", "desc", "flavor", "text", "tooltip",
    "hint", "message", "msg", "summary", "subtitle", "placeholder", "ariaLabel",
    "aria-label", "warning", "error", "notice", "lore", "quote", "verb", "noun",
    "caption", "header", "footer", "button", "btn", "action", "tab", "category",
    "type", "effect", "stat", "bonus", "ability", "skill", "spell", "item",
    "quest", "intro", "prompt", "confirm", "alert", "tip", "info", "detail",
    "note", "requirement", "reward", "objective", "outcome", "dialogue", "line",
    "story", "namePlural", "displayName", "shortDesc", "longDesc", "flavorText",
    "secondary", "primary", "badge", "tag", "unit", "prefix", "suffix", "format",
    "empty", "emptyText", "emptyState", "help", "guide", "tutorial", "achievement",
    "achievementName", "achievementDesc", "perk", "trait", "buff", "debuff",
    "status", "statusName", "location", "region", "area", "zone", "enemy",
    "boss", "npc", "profession", "class", "race", "mount", "pet", "recipe",
    "material", "consumable", "weapon", "armor", "set", "setName", "setBonus",
}
KEY_RE = re.compile(r"([\w$-]+)\s*:\s*$")
TW_TOKEN = re.compile(r"^[!~]?[a-z][a-z0-9:/.\-\[\]%#()&_]*$", re.I)
TW_HINT = re.compile(r"(?:\b(?:flex|grid|block|inline|hidden|absolute|relative|fixed|sticky|w-\d|h-\d|p-\d|m-\d|px-\d|py-\d|text-(?:xs|sm|base|lg|xl|\d)|bg-|border-|rounded|shadow|hover:|focus:|cursor-|z-\d|gap-\d|items-|justify-|min-|max-|col-|row-|uppercase|lowercase|font-|tracking-|leading-|opacity-|transition|rotate-|scale-|translate-|overflow-|whitespace-|select-|pointer-|truncate|sr-only|!important|space-|inset-|top-|left-|right-|bottom-)\b)")
CODE_RE = re.compile(r"(?:=>|===|!==|\b(?:const|let|var|function|return|import|export|throw|new)\b|\$\{|\\[nrt0]|^\s*[{}[\];])")
PATH_RE = re.compile(r"(?:https?://|/(?:_nuxt|fonts|icons|assets|api)/|\.(?:png|webp|jpg|svg|mp3|wav|woff2|json|css|js|html)\b|data:|mailto:)", re.I)
DEBUG_START = re.compile(r"^(?:Cannot|Failed|Invalid|Uncaught|Unexpected|Attempted|Expected|Missing|Unknown|TypeError|ReferenceError|Error:|Warning:|\[vue|\[nuxt|Hydration|Property|Argument|Value|Tried|Acess|Access|Read|Write|Prototype|Deprecated|Vue warn)", re.I)
WORD = re.compile(r"[A-Za-z]{2,}")
VOWEL = re.compile(r"[aeiouAEIOU]")
IDENT = re.compile(r"^[A-Za-z_$][\w$]*$")
UPPER_ENUM = re.compile(r"^[A-Z][A-Z0-9_\- ]{2,}$")


def tailwind(s):
    toks = s.split()
    if not toks or len(toks) > 24:
        return False
    return all(TW_TOKEN.fullmatch(t) for t in toks) and bool(TW_HINT.search(s))


def clean_candidate(s, ctx_before):
    s = s.strip()
    if len(s) < 2 or len(s) > 1200:
        return False
    if not WORD.search(s) or not VOWEL.search(s):
        return False
    if IDENT.fullmatch(s) or UPPER_ENUM.fullmatch(s):
        return False
    if PATH_RE.search(s) or CODE_RE.search(s) or tailwind(s):
        return False
    m = KEY_RE.search(ctx_before)
    key = m.group(1) if m else ""
    is_display_key = key.lower() in DISPLAY_KEYS
    words = WORD.findall(s)
    prose = len(words) >= 2 and (" " in s or "-" in s)
    if DEBUG_START.search(s) and not is_display_key:
        return False
    if not is_display_key and not prose:
        return False
    # avoid raw CSS/HTML fragments
    if "<" in s and ">" in s and not re.search(r"[.!?]", s):
        return False
    return True


def main():
    items = defaultdict(list)
    for f in sorted((ROOT / "site" / "_nuxt").glob("*.js")):
        src = f.read_text(encoding="utf-8", errors="replace")
        strings, _ = jslex.scan(src)
        for st in strings:
            before = src[max(0, st["start"] - 50):st["start"]]
            raw = st["raw"]
            segs = re.split(r"\$\{[^}]*\}", raw) if st["quote"] == "`" else [raw]
            for seg in segs:
                seg = seg.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"')
                seg = html.unescape(seg).strip()
                if clean_candidate(seg, before):
                    key = KEY_RE.search(before)
                    items[seg].append({
                        "file": f.name, "pos": st["start"],
                        "key": key.group(1) if key else "",
                        "ctx": before[-40:].replace("\n", " "),
                    })
    # HTML visible text
    h = (ROOT / "site" / "index.html").read_text(encoding="utf-8", errors="replace")
    h = re.sub(r"<style[\s\S]*?</style>", " ", h)
    h = re.sub(r"<script[\s\S]*?</script>", " ", h)
    for m in re.finditer(r">([^<>]+)<", h):
        t = html.unescape(m.group(1)).strip()
        if clean_candidate(t, ""):
            items[t].append({"file": "index.html", "pos": m.start(), "key": "", "ctx": ""})
    # crawl runtime texts
    crawl = ROOT / "build" / "crawl"
    for f in sorted(crawl.glob("*.json")):
        if f.name == "errors.json":
            continue
        d = json.loads(f.read_text(encoding="utf-8"))
        for t in d.get("texts", []) + d.get("attrs", []) + d.get("btns", []):
            t = t.strip()
            if clean_candidate(t, ""):
                items[t].append({"file": "runtime:" + f.name, "pos": 0, "key": "", "ctx": ""})

    out = ROOT / "dict" / "in"
    out.mkdir(parents=True, exist_ok=True)
    (out / "clean.json").write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "clean.txt").write_text("\n".join(sorted(items)) + "\n", encoding="utf-8")
    print("unique clean candidates:", len(items))
    print("with display key:", sum(1 for v in items.values() if any(x["key"] for x in v)))
    print("from runtime:", sum(1 for v in items.values() if any(x["file"].startswith("runtime:") for x in v)))
    for t in sorted(items)[:40]:
        print("  ", repr(t[:100]))


if __name__ == "__main__":
    main()
