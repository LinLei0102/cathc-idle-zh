#!/usr/bin/env python3
"""Extract display-text candidates from mirrored JS bundles and HTML."""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, r"C:\Users\Administrator\.workbuddy\skills\game-localization\scripts")
import jslex  # noqa: E402

VOWEL = re.compile(r"[aeiouAEIOU]")
LATIN2 = re.compile(r"[A-Za-z]{2,}")
IDENT = re.compile(r"^[A-Za-z_$][\w$]*$")
PATHISH = re.compile(r"^(?:[./_@#]|https?:|data:|mailto:|#[0-9a-fA-F]{3,8}$)")
CSSISH = re.compile(r"[{;}#]|[a-z-]+\s*:\s*[#\d]|\d+(?:px|rem|em|%)")
CODEISH = re.compile(r"[=+\-*/<>!&|?:(){}[\];,]{2,}")


def is_candidate(s):
    s = s.strip()
    if len(s) < 2 or not LATIN2.search(s) or not VOWEL.search(s):
        return False
    if IDENT.fullmatch(s):
        return False
    if PATHISH.search(s) or CSSISH.search(s):
        return False
    # pure hex / numeric-code / single symbol noise
    if re.fullmatch(r"[\W\d_]+", s):
        return False
    return True


def main():
    out = {}
    js_files = sorted((ROOT / "site" / "_nuxt").glob("*.js"))
    for f in js_files:
        src = f.read_text(encoding="utf-8", errors="replace")
        strings, _ = jslex.scan(src)
        items = []
        for st in strings:
            raw = st["raw"]
            if st["quote"] == "`":
                # split template literal: keep static segments only
                segs = re.split(r"\$\{[^}]*\}", raw)
            else:
                segs = [raw]
            for seg in segs:
                seg = seg.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"')
                seg = html.unescape(seg)
                if is_candidate(seg):
                    ctx = src[max(0, st["start"] - 60):min(len(src), st["end"] + 60)]
                    items.append({"text": seg.strip(), "file": f.name, "pos": st["start"],
                                  "ctx": ctx.replace("\n", " ")[:150]})
        if items:
            out[f.name] = items
    # HTML visible text & attributes
    h = (ROOT / "site" / "index.html").read_text(encoding="utf-8", errors="replace")
    h = re.sub(r"<style[\s\S]*?</style>", " ", h)
    h = re.sub(r"<script[\s\S]*?</script>", " ", h)
    html_texts = []
    for m in re.finditer(r">([^<>]+)<", h):
        t = html.unescape(m.group(1)).strip()
        if is_candidate(t):
            html_texts.append({"text": t, "file": "index.html", "pos": m.start(), "ctx": ""})
    for attr in ("title", "placeholder", "alt", "aria-label", "content"):
        for m in re.finditer(rf'\b{attr}="([^"]+)"', h):
            t = html.unescape(m.group(1)).strip()
            if is_candidate(t):
                html_texts.append({"text": t, "file": "index.html", "pos": m.start(), "ctx": attr})
    out["index.html"] = html_texts

    unique = sorted({it["text"] for items in out.values() for it in items})
    (ROOT / "dict" / "in").mkdir(parents=True, exist_ok=True)
    (ROOT / "dict" / "in" / "candidates.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    (ROOT / "dict" / "in" / "unique.txt").write_text("\n".join(unique) + "\n", encoding="utf-8")
    print("files", len(out), "raw items", sum(len(v) for v in out.values()), "unique", len(unique))


if __name__ == "__main__":
    main()
