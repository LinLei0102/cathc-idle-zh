#!/usr/bin/env python3
"""Re-audit strings previously discarded by noise filters (false-negative hunt)."""
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import audit_bundle_full as A  # noqa: E402

WORD = re.compile(r"[A-Za-z]{2,}")
VOWEL = re.compile(r"[aeiouAEIOU]")

# Excluded items that look like player-visible text despite the filter
buckets = defaultdict(lambda: defaultdict(int))
for f in sorted((ROOT / 'site/_nuxt').glob('*.js')):
    src = f.read_text(encoding='utf-8', errors='replace')
    strings, _ = A.jslex.scan(src)
    bt = chr(96)
    for m in re.finditer(bt + r"((?:[^" + bt + r"\\]|\\.)*)" + bt, src):
        strings.append({'raw': m.group(0), 'start': m.start(), 'end': m.end(), 'quote': bt})
    seen = set()
    for st in strings:
        pos = st['start']
        if pos in seen:
            continue
        seen.add(pos)
        raw = st['raw']
        if len(raw) < 4:
            continue
        body = raw[1:-1] if raw[0] in "'\"`" else raw
        before = src[max(0, pos - 60):pos]
        for frag in A.INTERP.split(body):
            for part in frag.split('\n'):
                s = A.unescape(part).strip()
                if not s or len(s) > 200 or not WORD.search(s) or not VOWEL.search(s):
                    continue
                reason = A.noise_reason(s, before)
                if not reason:
                    continue
                km = A.DISPLAY_KEY.search(before)
                key = (km.group(1) if km else '').lower()
                # Heuristic: genuine display fragment = natural words, not code
                looks_display = False
                if reason == 'symbol':
                    # e.g. "*Deafening Roar*", "(50% Break)", "[Rank 1]"
                    core = re.sub(r'^[^\w]+|[^\w]+$', '', s)
                    if WORD.search(core) and len(WORD.findall(core)) >= 2 and ' ' in core:
                        looks_display = True
                elif reason == 'sfx/id':
                    # e.g. "AREA CLEARED!", " slew ", "critically hit"
                    if not re.search(r'[_/]', s) and not re.search(r'\b(?:swing|whoosh|impact|thud|clank|slide|spawn|sfx|audio|music)\b', s, re.I):
                        looks_display = True
                elif reason == 'debug':
                    if key in A.DISPLAY_KEYS and not re.search(r'[\{\}<>=;]', s):
                        looks_display = True
                elif reason == 'identifier':
                    # single ALL-CAPS UI word like "RESTORED", "UNLOCKED"
                    if re.fullmatch(r'[A-Z]{4,20}', s) and key in A.DISPLAY_KEYS:
                        looks_display = True
                if looks_display:
                    buckets[reason][s] += 1

out = {}
for reason, d in buckets.items():
    out[reason] = sorted(d)
    print('==', reason, len(out[reason]))
    for s in out[reason][:40]:
        print('  ', repr(s[:100]))
(ROOT / 'dict/in/excluded_suspects.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
print('saved dict/in/excluded_suspects.json', sum(len(v) for v in out.values()))
