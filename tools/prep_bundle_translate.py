#!/usr/bin/env python3
"""Select high-confidence player-visible strings from the full bundle diff."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
M = json.loads((ROOT / 'dict/in/bundle_missing.json').read_text(encoding='utf-8'))
DK = {'label', 'shortlabel', 'name', 'shortname', 'displayname', 'title', 'subtitle',
      'description', 'desc', 'shortdesc', 'longdesc', 'effectdescription', 'flavor',
      'flavortext', 'text', 'tooltip', 'hint', 'message', 'msg', 'summary', 'placeholder',
      'arialabel', 'aria-label', 'warning', 'error', 'notice', 'lore', 'quote', 'caption',
      'header', 'footer', 'button', 'content', 'prompt', 'confirm', 'alert', 'tip', 'info',
      'detail', 'note', 'requirement', 'reward', 'objective', 'outcome', 'dialogue', 'line',
      'story', 'intro', 'help', 'guide', 'tutorial', 'achievement', 'achievementname',
      'achievementdesc', 'perk', 'trait', 'buff', 'debuff', 'statusname', 'location',
      'region', 'area', 'zone', 'enemy', 'boss', 'npc', 'profession', 'classname', 'mount',
      'pet', 'recipe', 'material', 'consumable', 'weapon', 'armor', 'setname', 'setbonus',
      'tag', 'badge', 'unit', 'log', 'tooltiptext', 'descriptiontext', 'labeltext',
      'collapsetooltip', 'notifytext', 'errortext', 'bannertitle'}

CODE_NOISE = re.compile(r'(?:\$\{|=>|===|!==|&&|\|\||\?\.|\?\?|this\.|\b(?:const|let|var|function|return|import|export|throw|new|await|async)\b|\[object|console\.|JSON\.|localStorage|firebase|firestore|rgba?\(|hsla?\(|transparent|currentColor|linear-gradient|simple-icons:|game-icons:|heroicons:|i-lucide:|ph:|svg-spinners:|https?://|image/|audio/|font/|/\d|\.(?:png|webp|jpg|svg|mp3|wav|woff2?|css|js|json|ts|vue)\b|[\{\}<>=;]|^\s*[,)%:+?&.!*\-]+|\bpx\b|\bem\b|\brem\b)', re.I)
DEBUG_NOISE = re.compile(r'^(?:Cannot|Can\'t|Failed|Invalid|Uncaught|Unexpected|Attempted|Expected|Missing|Unknown|TypeError|ReferenceError|Error|Warning|ERR_|\[vue|\[nuxt|Hydration|Property|Argument|Value|Tried|Access|Read|Write|Prototype|Deprecated|Vue warn|Audit|Sanity|Assertion|Paths must|The method|Firebase|JWT|OAuth|UUID|HTTP|No mutationFn|Instance stored|Level decrease|Short delay|Reduce of empty|RegExp|Unable to|Kit |SD%|AD%|AA WD|EXC_|Chrome,|Mozilla/5\.0|AppleWebKit|HeadlessChrome|Safari|Edg/|A |An |The ){0}', re.I)
DEBUG_STRICT = re.compile(r'^(?:Cannot|Can\'t|Failed|Invalid|Uncaught|Unexpected|Attempted|Expected|Missing|Unknown|TypeError|ReferenceError|Error|Warning|ERR_|\[vue|\[nuxt|Hydration|Property|Argument|Value|Tried|Access|Read|Write|Prototype|Deprecated|Vue warn|Audit|Sanity|Assertion|Paths must|The method|Firebase|JWT|OAuth|UUID|HTTP|No mutationFn|Instance stored|Level decrease|Short delay|Reduce of empty|RegExp|Unable to|Kit |SD%|AD%|AA WD|EXC_|Chrome,|Mozilla/5\.0|AppleWebKit|HeadlessChrome|Safari|Edg/)', re.I)
WORD = re.compile(r'[A-Za-z]{2,}')

def ok(s, has_dkey):
    if len(s) < 3 or len(s) > 700:
        return False
    if CODE_NOISE.search(s) or DEBUG_STRICT.search(s):
        return False
    if not WORD.search(s):
        return False
    # Drop fragments that are clearly code tails
    if re.search(r'\b(?:else|catch|then|finally|typeof|instanceof|null|undefined|true|false)\b', s):
        return False
    if re.search(r'\b(?:number|string|boolean|object|array|database|field|query|snapshot|batch|transaction|listener)\b', s, re.I) and not has_dkey:
        return False
    if has_dkey:
        return True
    words = WORD.findall(s)
    caps = re.fullmatch(r'[A-Z][A-Z0-9]*(?: [A-Z][A-Z0-9]*){1,4}', s)
    title = re.fullmatch(r'[A-Z][a-z]+(?:[\s\-][A-Za-z0-9]+){1,8}', s)
    prose = len(words) >= 4 and (' ' in s) and re.search(r'[.!?"\']', s)
    return bool(caps or title or prose)

todo = []
for x in M:
    s = x['k']
    has_dkey = any(k in DK for k, _ in x['keys'])
    if ok(s, has_dkey):
        todo.append(s)
todo = sorted(set(todo))
(ROOT / 'dict/in/bundle_todo.json').write_text(json.dumps(todo, ensure_ascii=False, indent=1), encoding='utf-8')
shards = ROOT / 'dict/in/bshards'
shards.mkdir(exist_ok=True)
for f in shards.glob('*.json'):
    f.unlink()
for i in range(0, len(todo), 300):
    (shards / f'bshard_{i//300:02d}.json').write_text(json.dumps(todo[i:i+300], ensure_ascii=False, indent=1), encoding='utf-8')
print('todo', len(todo), 'shards', (len(todo) + 299) // 300)
for s in todo[:45]:
    print(' ', repr(s[:120]))
