#!/usr/bin/env python3
"""Build the final translation corpus from mirrored bundles + runtime crawls."""
import html
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, r"C:\Users\Administrator\.workbuddy\skills\game-localization\scripts")
import jslex  # noqa: E402

# Only keys whose values are shown to players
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
}
KEY_RE = re.compile(r"([\w$-]+)\s*:\s*$")
WORD = re.compile(r"[A-Za-z]{2,}")
VOWEL = re.compile(r"[aeiouAEIOU]")
IDENT = re.compile(r"^[A-Za-z_$][\w$]*$")
UPPER_ENUM = re.compile(r"^[A-Z][A-Z0-9_\- ]{2,}$")
PATH_RE = re.compile(r"(?:https?://|/(?:_nuxt|fonts|icons|assets|api)/|\.(?:png|webp|jpg|svg|mp3|wav|woff2|json|css|js|html)\b|data:|mailto:|game-icons:|heroicons:|lucide:|tabler:|mdi:|ph:)", re.I)
CODE_RE = re.compile(r"(?:=>|===|!==|\\n|\\t|\$\{|\[object|undefined|null\b|\b(?:const|let|var|function|return|import|export|throw|new|await|async)\b|\bconsole\.|\bJSON\.|localStorage|firebase|firestore)", re.I)
CSS_RE = re.compile(r"(?:rgba?\(|shadow-\[|hover:|focus:|bg-|border-|text-(?:red|blue|amber|emerald|rose|slate|zinc|gray|rpg-|yellow|white|black|\[)|class=|alt=|src=|\s!|\b(?:flex|grid|absolute|relative|rounded|pointer-events|drop-shadow|uppercase|tracking-|leading-|px-\d|py-\d|w-\d|h-\d|p-\d|m-\d|gap-\d|z-\d|opacity-|transition|translate-|rotate-)\b)")
DEBUG_RE = re.compile(r"^(?:Cannot|Failed|Invalid|Uncaught|Unexpected|Attempted|Expected|Missing|Unknown|TypeError|ReferenceError|Error:|Warning:|\[vue|\[nuxt|Hydration|Property|Argument|Value|Tried|Access|Read|Write|Prototype|Deprecated|Vue warn|Audit|Sanity|Assertion)", re.I)
SHELL_RE = re.compile(r"^(?:#|\.|@)[a-zA-Z0-9_-]+$|^\d+(?:\.\d+)?[a-z]*$")


def is_tailwind(s):
    toks = s.split()
    if not toks or len(toks) > 24:
        return False
    return all(re.fullmatch(r"[!~]?[a-z][a-z0-9:/.\[\]%#()&_, -]*", t, re.I) for t in toks) and bool(CSS_RE.search(s))


def acceptable(s, before, from_runtime=False):
    s = s.strip()
    if len(s) < 2 or len(s) > 1400:
        return False
    if not WORD.search(s) or not VOWEL.search(s):
        return False
    if not from_runtime and (IDENT.fullmatch(s) or UPPER_ENUM.fullmatch(s) or SHELL_RE.fullmatch(s)):
        return False
    if from_runtime and UPPER_ENUM.fullmatch(s) and not s.isupper():
        return False
    if PATH_RE.search(s) or CODE_RE.search(s):
        return False
    if s.startswith(("!", "#", "<", "\\", "'", '"', "{", "}", "[", "]", "`")):
        # allow leading quote only if it's a long prose sentence
        if not (s[0] in "\"'" and len(s) > 40 and " " in s):
            return False
    if is_tailwind(s) or CSS_RE.search(s):
        return False
    if DEBUG_RE.search(s) and not from_runtime:
        return False
    if "<" in s and ">" in s:
        return False
    m = KEY_RE.search(before)
    key = (m.group(1) if m else "").lower()
    is_display_key = key in DISPLAY_KEYS
    words = WORD.findall(s)
    prose = len(words) >= 2 and (" " in s or "-" in s)
    if from_runtime:
        return True
    if is_display_key:
        return True
    # standalone UI strings appearing as array items / render arguments
    check = re.sub(r"\{[A-Za-z0-9_ -]+\}", "X", s)
    if len(words) >= 5 and prose:
        return not re.search(r"[{}]", check)
    return prose and len(words) >= 3 and not re.search(r"[{};]", check)


def main():
    hits = defaultdict(list)
    for f in sorted((ROOT / "site" / "_nuxt").glob("*.js")):
        src = f.read_text(encoding="utf-8", errors="replace")
        strings, _ = jslex.scan(src)
        for st in strings:
            before = src[max(0, st["start"] - 60):st["start"]]
            raw = st["raw"]
            segs = re.split(r"\$\{[^}]*\}", raw) if st["quote"] == "`" else [raw]
            for seg in segs:
                seg = seg.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"')
                seg = html.unescape(seg).strip()
                if acceptable(seg, before):
                    m = KEY_RE.search(before)
                    hits[seg].append({"file": f.name, "pos": st["start"], "key": m.group(1) if m else ""})

    # Runtime DOM texts (highest confidence)
    for f in sorted((ROOT / "build" / "crawl").glob("*.json")):
        if f.name == "errors.json":
            continue
        d = json.loads(f.read_text(encoding="utf-8"))
        for t in d.get("texts", []):
            t = html.unescape(t).strip()
            if acceptable(t, "", True):
                hits[t].append({"file": "runtime:" + f.name, "pos": 0, "key": "runtime"})

    # HTML visible text
    h = (ROOT / "site" / "index.html").read_text(encoding="utf-8", errors="replace")
    h = re.sub(r"<style[\s\S]*?</style>", " ", h)
    h = re.sub(r"<script[\s\S]*?</script>", " ", h)
    for m in re.finditer(r">([^<>]+)<", h):
        t = html.unescape(m.group(1)).strip()
        if acceptable(t, "", True):
            hits[t].append({"file": "index.html", "pos": m.start(), "key": "runtime"})

    out = ROOT / "dict" / "in"
    out.mkdir(parents=True, exist_ok=True)
    (out / "corpus.json").write_text(json.dumps(hits, ensure_ascii=False, indent=1), encoding="utf-8")
    items = sorted(hits)
    (out / "corpus.txt").write_text("\n".join(items) + "\n", encoding="utf-8")
    # Shards of ~450 entries for translation
    shards = out / "shards"
    shards.mkdir(exist_ok=True)
    for i in range(0, len(items), 450):
        (shards / f"shard_{i // 450:02d}.json").write_text(
            json.dumps(items[i:i + 450], ensure_ascii=False, indent=1), encoding="utf-8")
    print("corpus", len(items), "shards", (len(items) + 449) // 450)
    print("display-keyed", sum(1 for v in hits.values() if any(x["key"] and x["key"] != "runtime" for x in v)))
    print("runtime", sum(1 for v in hits.values() if any(x["key"] == "runtime" for x in v)))
    for t in items[:30]:
        print("  ", repr(t[:110]))


if __name__ == "__main__":
    main()
