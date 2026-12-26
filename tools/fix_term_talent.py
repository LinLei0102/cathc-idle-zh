#!/usr/bin/env python3
"""Global terminology change: Profession 专长 -> 天赋 (user request)."""
import glob
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ['dict/zh.json', 'dict/manual.json', 'dict/hover_fix.json', 'dict/fix_dom.json',
           'dict/fix_dom3.json', 'dict/fix_dom4.json', 'dict/fix_dom5.json', 'dict/fix_dom6.json',
           'dict/fix_dom7.json', 'dict/abbr.json', 'dict/fix_abbr_notes.json',
           'dict/fix_abbr_all.json', 'dict/fix_final.json']
SOURCES += sorted(glob.glob('dict/out/*.json'))
D = {}
for f in SOURCES:
    try:
        d = json.loads((ROOT / f).read_text(encoding='utf-8'))
    except Exception:
        continue
    if isinstance(d, dict):
        D.update(d)

# 6 entries where Profession and Talent appear side by side:
# differentiate the Talent side as 天赋树 so the sentence stays readable.
SPECIAL = {
    'Overhauled Notification System UI, Quest UI, Profession UI, Talent UI and Buff/Debuff UI.':
        '全面改版通知系统、任务、天赋、天赋树及增益／减益界面。',
    'Profession, Resting, Talents & Items Rework, Town building, and Arena Tournaments':
        '天赋、休整、天赋树与物品重做，城镇建筑与竞技场锦标赛',
    'Patch 0.3.7f introduces the real-time Event Log drawer, guided Town, Profession, and Dungeon quest chains with direct Talent and Class Point rewards, rebalanced Dungeon levels and cooldowns, refreshed Skillbook and Quest visuals, toggleable ALT tooltip locking, and Skill DPS calculation fixes.':
        '0.3.7f 补丁引入实时事件日志抽屉、附带天赋点与职业点直接奖励的城镇／天赋系统／地下城引导任务链、重新平衡的地下城等级与冷却、焕新的技能书与任务视觉、可开关的 Alt 键提示框锁定，以及技能 DPS 计算修复。',
}

out = {}
for k, v in D.items():
    if not isinstance(v, str) or v == k or '专长' not in v:
        continue
    if k in SPECIAL:
        nv = SPECIAL[k]
    else:
        nv = v.replace('专长', '天赋')
    # Legacy display abbreviations inside revised strings must be Chinese,
    # otherwise clean() rejects the whole translation as half-translated.
    nv = nv.replace('天赋 XP', '天赋经验').replace(' HP 条', ' 生命条')
    nv = nv.replace('实际获得 XP', '实际获得的经验').replace('21/15 XP', '21/15 经验')
    if nv != v:
        out[k] = nv

(ROOT / 'dict/fix_term_talent.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('fix_term_talent entries', len(out))
for k, v in list(out.items())[:10]:
    print(' ', repr(k[:65]), '->', repr(v[:85]))
