#!/usr/bin/env python3
"""Terminology switch: Profession 天赋 -> 技艺 (user final decision).

Only touches entries whose previous translation originated from 专长
(dict/fix_term_talent.json), so Talent/Talent Tree/Keystone stay 天赋.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = json.loads((ROOT / 'dict/fix_term_talent.json').read_text(encoding='utf-8'))

# 3 entries where Profession and Talent appear side by side: use 技艺 for Profession, 天赋 for Talent
SPECIAL = {
    'Overhauled Notification System UI, Quest UI, Profession UI, Talent UI and Buff/Debuff UI.':
        '全面改版通知系统、任务、技艺、天赋及增益／减益界面。',
    'Profession, Resting, Talents & Items Rework, Town building, and Arena Tournaments':
        '技艺、休整、天赋与物品重做，城镇建筑与竞技场锦标赛',
    'Patch 0.3.7f introduces the real-time Event Log drawer, guided Town, Profession, and Dungeon quest chains with direct Talent and Class Point rewards, rebalanced Dungeon levels and cooldowns, refreshed Skillbook and Quest visuals, toggleable ALT tooltip locking, and Skill DPS calculation fixes.':
        '0.3.7f 补丁引入实时事件日志抽屉、附带天赋点与职业点直接奖励的城镇／技艺／地下城引导任务链、重新平衡的地下城等级与冷却、焕新的技能书与任务视觉、可开关的 Alt 键提示框锁定，以及技能 DPS 计算修复。',
    'Talent Tree': '天赋树',
}

out = {}
for k, v in src.items():
    if k in SPECIAL:
        nv = SPECIAL[k]
    else:
        nv = v.replace('天赋', '技艺')
    if nv != v:
        out[k] = nv

# Abbreviation entries that were set to 天赋 in fix_abbr_all.py
out.update({
    'Prof.': '技艺',
    'Prof': '技艺',
    'Prof. XP': '技艺经验',
})

(ROOT / 'dict/fix_term_profession.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('fix_term_profession entries', len(out))
for k, v in list(out.items())[:8]:
    print(' ', repr(k[:65]), '->', repr(v[:85]))
