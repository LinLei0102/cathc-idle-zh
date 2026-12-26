#!/usr/bin/env python3
"""Extract enemy/monster names and variety prefixes from main bundle and diff vs effective dict."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / 'site/_nuxt/DIwPoFIJ.js').read_text(encoding='utf-8', errors='replace')
bt = chr(96)

# Enemy definitions: {name:`...`,level:...,portrait:`...` / entityType:`...` / entityGroups:[...]}
enemy_re = re.compile(r'\{name:' + bt + r'([^' + bt + r']{2,60})' + bt + r',(?:level:|portrait:|entityType:|entityGroups:|varieties:)')
enemies = sorted(set(enemy_re.findall(src)))
# Variety prefixes inside entityVarieties:[{name:`...`}]
var_re = re.compile(r'entityVarieties:\[\{name:' + bt + r'([^' + bt + r']{2,40})' + bt)
varieties = sorted(set(var_re.findall(src)))
# Also standalone variety definition blocks: {name:`Abyssal`,archetype:`...`}
var2_re = re.compile(r'\{name:' + bt + r'([^' + bt + r']{2,40})' + bt + r',archetype:' + bt)
varieties = sorted(set(varieties) | set(var2_re.findall(src)))

D = json.loads((ROOT / 'report/effective_dict.json').read_text(encoding='utf-8'))
def covered(s):
    v = D.get(s)
    return bool(v and v != s and re.search(r'[\u4e00-\u9fff]', v))

em = [s for s in enemies if not covered(s)]
vm = [s for s in varieties if s and not covered(s)]
print('enemies', len(enemies), 'missing', len(em))
print('varieties', len(varieties), 'missing', len(vm))
print('--- enemy missing ---')
for s in em: print(' ', repr(s))
print('--- variety missing ---')
for s in vm: print(' ', repr(s))
(ROOT / 'dict/in/monsters_missing.json').write_text(
    json.dumps({'enemies': em, 'varieties': vm, 'all_enemies': enemies, 'all_varieties': varieties}, ensure_ascii=False, indent=1),
    encoding='utf-8')
