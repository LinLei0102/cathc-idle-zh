#!/usr/bin/env python3
"""Apply term-unification fixes to translation values only (keys never touched)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ZH = json.loads((ROOT / "dict/zh.json").read_text(encoding="utf-8"))
MANUAL = json.loads((ROOT / "dict/manual.json").read_text(encoding="utf-8"))

RULES = [
    # (key predicate, value old, value new)
    (lambda k: True, "特拉尔韦", "特拉德韦"),
    (lambda k: True, "埃德瓦德勋爵", "爱德华勋爵"),
    (lambda k: True, "阿比贫民窟", "阿比斯勒姆"),
    (lambda k: "Mistwood" in k or "mistwood" in k, "雾木", "雾林"),
    (lambda k: "Keystone" in k or "keystone" in k, "核心基石", "核心天赋"),
    (lambda k: "Keystone" in k or "keystone" in k, "基石", "核心天赋"),
    (lambda k: "Vitriol" in k or "vitriol" in k, "强酸", "矾油"),
    (lambda k: "Vitriol" in k or "vitriol" in k, "硫酸", "矾油"),
    (lambda k: True, "核心天赋天赋", "核心天赋"),
]
EXACT = {
    "Enemy Afflicted (General Feedback)": "敌人陷入异常（通用反馈）",
    "servers within the European Union": "位于欧盟境内的服务器",
}

fixes = {}
for k, v in ZH.items():
    if v == k:
        continue
    nv = v
    for pred, old, new in RULES:
        if pred(k):
            nv = nv.replace(old, new)
    if k in EXACT:
        nv = EXACT[k]
    if nv != v:
        fixes[k] = nv

(ROOT / "dict" / "fix_terms.json").write_text(
    json.dumps(fixes, ensure_ascii=False, indent=1), encoding="utf-8")
# Manual overrides win at build time
MANUAL.update(fixes)
(ROOT / "dict" / "manual.json").write_text(
    json.dumps(MANUAL, ensure_ascii=False, indent=1), encoding="utf-8")
print("term fixes", len(fixes))
for k, v in list(fixes.items())[:20]:
    print("  ", repr(k[:70]), "->", repr(v[:70]))
