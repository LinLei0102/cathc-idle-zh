#!/usr/bin/env python3
"""Fix all legacy translations that still carry display abbreviations.

0.3.8.13 removed HP/MP/AC/XP/... from the whitelist so clean() rejects half-translated
output; this regenerates every legacy zh string with Chinese attribute/stat names.
"""
import glob
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ['dict/zh.json', 'dict/manual.json', 'dict/hover_fix.json', 'dict/fix_dom.json',
           'dict/fix_dom3.json', 'dict/fix_dom4.json', 'dict/fix_dom5.json', 'dict/fix_dom6.json',
           'dict/fix_dom7.json', 'dict/abbr.json', 'dict/fix_abbr_notes.json']
SOURCES += sorted(glob.glob('dict/out/*.json'))
D = {}
for f in SOURCES:
    try:
        d = json.loads((ROOT / f).read_text(encoding='utf-8'))
    except Exception:
        continue
    if isinstance(d, dict):
        D.update(d)

# Longest-first so HP5 / MP5 are not broken by HP / MP
MAP = [
    (re.compile(r'HP5'), '每 5 秒生命'),
    (re.compile(r'MP5'), '每 5 秒法力'),
    (re.compile(r'Lv\.'), '等级'),
    (re.compile(r'\bHP\b'), '生命'),
    (re.compile(r'\bMP\b'), '法力'),
    (re.compile(r'\bAC\b'), '护甲等级'),
    (re.compile(r'\bXP\b'), '经验'),
    (re.compile(r'\bMF\b'), '魔法寻宝'),
    (re.compile(r'\bCD\b'), '冷却'),
    (re.compile(r'\bDPS\b'), '每秒伤害'),
    (re.compile(r'Prof\.'), '技艺'),
    (re.compile(r'\bProf\b'), '技艺'),
]

out = {
    'MP': '法力',
    'CD': '冷却',
    'DPS': '每秒伤害',
    'Prof.': '技艺',
    'Prof': '技艺',
    'Max HP': '最大生命',
    'Max MP': '最大法力',
    'HP Regen': '生命回复',
    'MP Regen': '法力回复',
    'Prof. XP': '技艺经验',
}
changed = 0
for k, v in D.items():
    if not isinstance(v, str) or v == k or not re.search(r'[A-Za-z]', v):
        continue
    nv = v
    for pat, zh in MAP:
        nv = pat.sub(zh, nv)
    # clean up spaces between CJK characters introduced by substitution
    nv = re.sub(r'(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])', '', nv)
    nv = re.sub(r'(?<=[\u4e00-\u9fff])\s+(?=每)', '', nv)
    if nv != v:
        out[k] = nv
        changed += 1

(ROOT / 'dict/fix_abbr_all.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('fix_abbr_all entries', len(out), 'revised legacy', changed)
for k, v in list(out.items())[:12]:
    print(' ', repr(k[:70]), '->', repr(v[:90]))
