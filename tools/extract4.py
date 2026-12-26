#!/usr/bin/env python3
"""Supplemental regex-based string scan to recover literals missed by jslex on minified bundles."""
import html
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import extract3 as e3  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
STR_RE = re.compile(r"`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"", re.S)
SPLIT = re.compile(r"\$\{[^}]*\}")


def main():
    known = set(json.loads((ROOT / "dict" / "in" / "corpus.json").read_text(encoding="utf-8")))
    extra = {}
    for f in sorted((ROOT / "site" / "_nuxt").glob("*.js")):
        src = f.read_text(encoding="utf-8", errors="replace")
        for m in STR_RE.finditer(src):
            raw = m.group(0)[1:-1]
            before = src[max(0, m.start() - 60):m.start()]
            segs = SPLIT.split(raw) if m.group(0)[0] == "`" else [raw]
            for seg in segs:
                seg = seg.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"')
                seg = html.unescape(seg).strip()
                if seg in known:
                    continue
                if e3.acceptable(seg, before):
                    extra.setdefault(seg, []).append({"file": f.name, "pos": m.start(),
                                                      "key": (e3.KEY_RE.search(before).group(1)
                                                              if e3.KEY_RE.search(before) else "")})
    print("extra unique", len(extra))
    for t in sorted(extra)[:40]:
        print("  ", repr(t[:130]))
    (ROOT / "dict" / "in" / "extra.json").write_text(
        json.dumps(extra, ensure_ascii=False, indent=1), encoding="utf-8")
    (ROOT / "dict" / "in" / "extra.txt").write_text(
        "\n".join(sorted(extra)) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
