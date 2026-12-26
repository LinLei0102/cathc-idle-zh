#!/usr/bin/env python3
"""Summarize remaining bundle diff by provenance after final compilation."""
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
M = json.loads((ROOT / 'dict/in/bundle_missing.json').read_text(encoding='utf-8'))
DK = {'label', 'shortlabel', 'name', 'shortname', 'displayname', 'title', 'subtitle',
      'description', 'desc', 'shortdesc', 'longdesc', 'effectdescription', 'flavor',
      'text', 'tooltip', 'hint', 'message', 'msg', 'summary', 'placeholder', 'warning',
      'notice', 'lore', 'quote', 'caption', 'header', 'footer', 'button', 'content',
      'prompt', 'confirm', 'alert', 'tip', 'info', 'detail', 'note', 'requirement',
      'reward', 'objective', 'outcome', 'dialogue', 'line', 'story', 'intro', 'help',
      'guide', 'tutorial', 'achievement', 'perk', 'trait', 'buff', 'debuff', 'statusname',
      'collapsetooltip', 'tooltiptext', 'notifytext', 'requiredreputation', 'titlesuffix'}
CODE = re.compile(r'(?:\$\{|=>|===|&&|\|\||\?\.|\?\?|this\.|\b(?:const|let|var|function|return)\b|[\{\}<>=;]|rgba?\(|transparent|image/|text-|bg-|border-|i-lucide:|game-icons:|simple-icons:|https?://|\.(?:png|webp|js|css|json|ts|vue)\b)', re.I)
DEBUG = re.compile(r'^(?:Cannot|Can\'t|Failed|Invalid|Uncaught|Unexpected|Attempted|Expected|Missing|Unknown|TypeError|ReferenceError|Error|Warning|ERR_|\[vue|\[nuxt|Hydration|Property|Argument|Value|Tried|Access|Read|Write|Prototype|Deprecated|Vue warn|Audit|Sanity|Assertion|Paths must|The method|Firebase|JWT|OAuth|UUID|HTTP|No mutationFn)', re.I)

dkey = [x for x in M if any(k in DK for k, _ in x['keys']) and not CODE.search(x['k']) and not DEBUG.search(x['k'])]
prose = [x for x in M if not CODE.search(x['k']) and not DEBUG.search(x['k'])
         and len(re.findall(r'[A-Za-z]{2,}', x['k'])) >= 4 and ' ' in x['k']
         and re.search(r'[.!?"\']', x['k'])]
keys = Counter(k for x in dkey for k, _ in x['keys'] if k in DK)
report = {
    'total_missing': len(M),
    'display_key_missing': len(dkey),
    'prose_missing': len(prose),
    'display_key_breakdown': keys.most_common(15),
    'display_key_samples': [x['k'][:120] for x in dkey[:40]],
    'prose_samples': [x['k'][:120] for x in prose[:40]],
}
(ROOT / 'report/bundle_audit_summary.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({k: v for k, v in report.items() if k.endswith('missing') or k == 'display_key_breakdown'}, ensure_ascii=False, indent=2))
print('--- display-key samples ---')
for s in report['display_key_samples'][:25]:
    print(' ', repr(s))
