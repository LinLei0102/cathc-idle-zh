#!/usr/bin/env python3
"""Normalize same-meaning terminology drift found by audit_consistency.py.

Only exact short keys listed in report/consistency.json are normalized;
genuine polysemy (Chest=宝箱/胸甲, Light=光/轻型, Title=标题/称号, etc.) is left alone.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
rep = json.loads((ROOT / 'report/consistency.json').read_text(encoding='utf-8'))
variants = rep['variants']
examples = rep['examples']

# Canonical rendering for genuine same-meaning drift (dictionary/source reviewed)
CANON = {
    'active': '生效中',
    'adept': '熟手',
    'ailment': '异常状态',
    'and awakening a keystone.': '并唤醒一枚核心天赋。',
    'arcana': '奥术',
    'brawler': '斗士',
    'chill': '冰缓',
    'clarity': '清明',
    'confuse': '混乱',
    'corrosion': '腐蚀',
    'deception': '欺诈',
    'dodged': '已闪避',
    'electrocuted': '触电',
    'evaded': '已规避',
    'fortitude': '坚韧',
    'frail': '虚弱',
    'freeze': '冰冻',
    'frighten': '恐惧',
    'honor': '荣耀',
    'infiltration': '潜入',
    'mana leech': '法力吸取',
    'marked': '已标记',
    'mastered': '已精通',
    'necrotic': '坏死',
    'overrest': '过度休整',
    'overrested': '过度休整',
    'parried': '已招架',
    'perception': '察觉',
    'reached level': '达到等级',
    'regen': '回复',
    'rejuvenate': '回春',
    'rep': '名誉',
    'reputation': '名誉',
    'reset all': '全部重置',
    'resting': '休整',
    'rogue': '盗贼',
    'shock': '电击',
    'skirmisher': '游击手',
    'slashing': '挥砍',
    'standing': '好感',
    'subclass': '子职业',
    'utility': '辅助',
    'well rested': '休整充分',
    'zealot': '狂热者',
}

out = {}
for g, canon in CANON.items():
    for k, v in examples.get(g, []):
        lead = k[:len(k) - len(k.lstrip())]
        tail = k[len(k.rstrip()):]
        target = lead + canon + tail
        if v != target:
            out[k] = target

# Spears -> 长矛 (consistent with Spear)
out['Spears'] = '长矛'

(ROOT / 'dict/fix_consistency.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('fix_consistency entries', len(out))
for k in list(out)[:20]:
    print(' ', repr(k), '->', repr(out[k]))
