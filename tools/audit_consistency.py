#!/usr/bin/env python3
"""Terminology consistency audit: one English source -> multiple Chinese renderings."""
import glob
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ['dict/zh.json', 'dict/manual.json']
SOURCES += sorted(str(p.relative_to(ROOT)).replace('\\', '/')
                  for p in (ROOT / 'dict/out').glob('*shard_*.json'))
SOURCES += ['dict/hover_fix.json', 'dict/fix_dom.json', 'dict/fix_dom3.json',
            'dict/fix_dom4.json', 'dict/fix_dom5.json', 'dict/fix_dom6.json',
            'dict/fix_dom7.json', 'dict/abbr.json', 'dict/fix_abbr_notes.json',
            'dict/fix_abbr_all.json', 'dict/fix_final.json', 'dict/fix_term_talent.json',
            'dict/fix_term_profession.json', 'dict/fix_on_hit.json', 'dict/fix_season.json',
            'dict/fix_dom8.json', 'dict/fix_excluded.json', 'dict/fix_quotes.json',
            'dict/fix_quests.json', 'dict/fix_formula.json']

EFF = ROOT / 'report/effective_dict.json'
if EFF.exists():
    D = json.loads(EFF.read_text(encoding='utf-8'))
else:
    D = {}
for f in ([] if EFF.exists() else SOURCES):
    p = ROOT / f
    if not p.exists():
        continue
    try:
        d = json.loads(p.read_text(encoding='utf-8'))
    except Exception:
        continue
    if isinstance(d, dict):
        D.update(d)

# exact English key -> set of Chinese renderings (case-insensitive grouping, trim)
by_en = defaultdict(set)
examples = defaultdict(list)
for k, v in D.items():
    if not isinstance(v, str) or v == k or not re.search(r'[\u4e00-\u9fff]', v):
        continue
    g = k.strip().lower()
    by_en[g].add(v.strip())
    if len(examples[g]) < 4:
        examples[g].append((k, v))
variants = {g: sorted(vs) for g, vs in by_en.items() if len(vs) > 1}
print('dict entries', len(D), 'unique EN keys', len(by_en), 'EN with multiple ZH', len(variants))

# Focus on short glossary-like terms (1-4 words) where drift matters most
short = {g: vs for g, vs in variants.items() if len(g.split()) <= 4 and len(g) <= 40}
print('short-term drift', len(short))
for g, vs in sorted(short.items()):
    print(' ', repr(g), '->', vs)

(ROOT / 'report/consistency.json').write_text(
    json.dumps({'total': len(D), 'variants': variants, 'examples': examples}, ensure_ascii=False, indent=1),
    encoding='utf-8')

# Reverse: same Chinese rendering from several distinct English keys (possible collision)
by_zh = defaultdict(list)
for k, v in D.items():
    if not isinstance(v, str) or v == k or not re.search(r'[\u4e00-\u9fff]', v):
        continue
    by_zh[v.strip()].append(k)
collisions = {z: ks for z, ks in by_zh.items() if len(ks) > 1}
print('ZH with multiple EN', len(collisions))
