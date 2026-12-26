#!/usr/bin/env node
/** Compile self-contained userscript from dict/zh.json + dict/manual.json + build/engine.js */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = '0.3.8.51';

const zh = JSON.parse(fs.readFileSync(path.join(ROOT, 'dict/zh.json'), 'utf8'));
const manual = JSON.parse(fs.readFileSync(path.join(ROOT, 'dict/manual.json'), 'utf8'));
const DICT = Object.assign(Object.create(null), zh);
// Runtime template fragments (with leading/trailing spaces preserved)
// Filenames: tshard_*, sshard_*, eshard_*, bshard_*, b2shard_* (prefix letter(s) + shard_)
for (const f of fs.readdirSync(path.join(ROOT, 'dict/out')).filter(x => /^(?:t|s|e|b|b2|i)shard_\d+\.json$/.test(x)).sort()) {
  Object.assign(DICT, JSON.parse(fs.readFileSync(path.join(ROOT, 'dict/out', f), 'utf8')));
}
Object.assign(DICT, manual);
const hoverPath = path.join(ROOT, 'dict/hover_fix.json');
if (fs.existsSync(hoverPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(hoverPath, 'utf8')));
const domPath = path.join(ROOT, 'dict/fix_dom.json');
if (fs.existsSync(domPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(domPath, 'utf8')));
const dom3Path = path.join(ROOT, 'dict/fix_dom3.json');
if (fs.existsSync(dom3Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(dom3Path, 'utf8')));
const dom4Path = path.join(ROOT, 'dict/fix_dom4.json');
if (fs.existsSync(dom4Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(dom4Path, 'utf8')));
const dom5Path = path.join(ROOT, 'dict/fix_dom5.json');
if (fs.existsSync(dom5Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(dom5Path, 'utf8')));
const dom6Path = path.join(ROOT, 'dict/fix_dom6.json');
if (fs.existsSync(dom6Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(dom6Path, 'utf8')));
const dom7Path = path.join(ROOT, 'dict/fix_dom7.json');
if (fs.existsSync(dom7Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(dom7Path, 'utf8')));
const abbrPath = path.join(ROOT, 'dict/abbr.json');
if (fs.existsSync(abbrPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(abbrPath, 'utf8')));
const notesPath = path.join(ROOT, 'dict/fix_abbr_notes.json');
if (fs.existsSync(notesPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(notesPath, 'utf8')));
const abbrAllPath = path.join(ROOT, 'dict/fix_abbr_all.json');
if (fs.existsSync(abbrAllPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(abbrAllPath, 'utf8')));
const finalPath = path.join(ROOT, 'dict/fix_final.json');
if (fs.existsSync(finalPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(finalPath, 'utf8')));
const termTalentPath = path.join(ROOT, 'dict/fix_term_talent.json');
if (fs.existsSync(termTalentPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(termTalentPath, 'utf8')));
const termProfPath = path.join(ROOT, 'dict/fix_term_profession.json');
if (fs.existsSync(termProfPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(termProfPath, 'utf8')));
const onHitPath = path.join(ROOT, 'dict/fix_on_hit.json');
if (fs.existsSync(onHitPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(onHitPath, 'utf8')));
const seasonPath = path.join(ROOT, 'dict/fix_season.json');
if (fs.existsSync(seasonPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(seasonPath, 'utf8')));
const dom8Path = path.join(ROOT, 'dict/fix_dom8.json');
if (fs.existsSync(dom8Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(dom8Path, 'utf8')));
const excludedPath = path.join(ROOT, 'dict/fix_excluded.json');
if (fs.existsSync(excludedPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(excludedPath, 'utf8')));
const quotesPath = path.join(ROOT, 'dict/fix_quotes.json');
if (fs.existsSync(quotesPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(quotesPath, 'utf8')));
const questsPath = path.join(ROOT, 'dict/fix_quests.json');
if (fs.existsSync(questsPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(questsPath, 'utf8')));
const formulaPath = path.join(ROOT, 'dict/fix_formula.json');
if (fs.existsSync(formulaPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(formulaPath, 'utf8')));
const consistencyPath = path.join(ROOT, 'dict/fix_consistency.json');
if (fs.existsSync(consistencyPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(consistencyPath, 'utf8')));
const consistency2Path = path.join(ROOT, 'dict/fix_consistency2.json');
if (fs.existsSync(consistency2Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(consistency2Path, 'utf8')));
const monstersPath = path.join(ROOT, 'dict/fix_monsters.json');
if (fs.existsSync(monstersPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(monstersPath, 'utf8')));
const fightPath = path.join(ROOT, 'dict/fix_fight.json');
if (fs.existsSync(fightPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(fightPath, 'utf8')));
const dom9Path = path.join(ROOT, 'dict/fix_dom9.json');
if (fs.existsSync(dom9Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(dom9Path, 'utf8')));
const dialoguePath = path.join(ROOT, 'dict/fix_dialogue.json');
if (fs.existsSync(dialoguePath)) Object.assign(DICT, JSON.parse(fs.readFileSync(dialoguePath, 'utf8')));
const activePath = path.join(ROOT, 'dict/fix_active.json');
if (fs.existsSync(activePath)) Object.assign(DICT, JSON.parse(fs.readFileSync(activePath, 'utf8')));
const affixPath = path.join(ROOT, 'dict/fix_affix.json');
if (fs.existsSync(affixPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(affixPath, 'utf8')));
const affixNamesPath = path.join(ROOT, 'dict/fix_affix_names.json');
if (fs.existsSync(affixNamesPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(affixNamesPath, 'utf8')));
const timePath = path.join(ROOT, 'dict/fix_time.json');
if (fs.existsSync(timePath)) Object.assign(DICT, JSON.parse(fs.readFileSync(timePath, 'utf8')));
const dom0105Path = path.join(ROOT, 'dict/fix_dom_0105.json');
if (fs.existsSync(dom0105Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(dom0105Path, 'utf8')));
const patchNotesPath = path.join(ROOT, 'dict/fix_patchnotes.json');
if (fs.existsSync(patchNotesPath)) Object.assign(DICT, JSON.parse(fs.readFileSync(patchNotesPath, 'utf8')));
const patchNotes2Path = path.join(ROOT, 'dict/fix_patchnotes2.json');
if (fs.existsSync(patchNotes2Path)) Object.assign(DICT, JSON.parse(fs.readFileSync(patchNotes2Path, 'utf8')));
// Add trimmed aliases for template fragments so spaced and unspaced DOM nodes both hit
for (const [k, v] of Object.entries({ ...DICT })) {
  if (k === k.trim()) continue;
  const t = k.trim();
  if (t && !DICT[t]) DICT[t] = v.trim();
}

// Drop identity mappings (no translation) to keep the userscript compact
const out = Object.create(null);
for (const [k, v] of Object.entries(DICT)) {
  if (v && v !== k && /[\u4e00-\u9fff]/.test(v)) out[k] = v;
}

const CLASS_DESC = {
  'Knight seeking redemption': '寻求救赎的骑士',
  'Peasant seeking revenge': '寻求复仇的农夫',
  'Scholar seeking the knowledge to end this war': '寻求终结这场战争之知的学者',
  'Huntress seeking to protect the innocent': '立志守护无辜者的女猎手',
  'Thief seeking to profit from the chaos': '意图从乱世中牟利的盗贼',
};
const INTRO_HEAD = '阿比加德王国并非正在陨落——它早已陷落。老国王驾崩之后，他的两位儿子阿拉里克与瓦莱里乌斯在一场王位继承的政治战争中撕裂了国度。无人胜出。如今，「灰疫」（炼金实验失控所致）正侵蚀着座座城池，荒野与匪徒重新夺回了道路。一个罪孽深重却仍敬奉神明的教团（卡塞尔十字军）正试图迎来世界的终末。你并非被选中的英雄。你是一位';
const INTRO_TAIL = '。你必须穿越王国层层腐朽的土地，抵达城堡要塞，终结这场僵局。';
const PATTERNS = [];
for (const [en, zhDesc] of Object.entries(CLASS_DESC)) {
  const esc = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  PATTERNS.push([
    '^The Kingdom of Abilegard is not falling;[\\s\\S]*?You are a ' + esc + '\\.?\\s*You must traverse the rotting layers of the kingdom to reach the Citadel and end the stalemate\\.?$',
    '',
    INTRO_HEAD + zhDesc + INTRO_TAIL,
  ]);
}
PATTERNS.push(
  // 账号提示：捕获组原样透传用户邮箱，绝不写入词典
  ['^No previous save found\\. Your new character will be secured with (.+)\\.$', '', '未找到已有存档。你的新角色将绑定至 $1。'],
  ['^No previous save found\\. Your new character will be secured with Google\\.$', '', '未找到已有存档。你的新角色将绑定至 Google。'],
  ['^(\\d+) Points? Remaining\\s*$', '', '剩余 $1 点'],
  ['^grants you \\+(\\d+)%$', '', '使你获得 +$1%'],
  ['^Greetings,\\s*([A-Za-z][A-Za-z0-9_ -]{1,24})$', '', '致意，$1'],
  ['^Act (\\d+)\\s*[•·]\\s*(.+)$', '', '第 $1 幕 • $2'],
  ['^Lvl\\.?\\s*(\\d+)$', '', '等级 $1'],
  ['^Season (\\d+)$', 'i', '第 $1 赛季'],
  ['^reached Level (\\d+)!$', '', '达到等级 $1！'],
  ['^(.+) \\(Rank (\\d+)\\)$', '', '$1（$2 阶）'],
  ['^Main Story: (.+)$', '', '主线：$1'],
  ['^You finished: (.+)$', '', '你已完成：$1'],
  ['^Defeat Elite (.+)$', '', '击败精英$1'],
  ['^FIGHT: (.+)$', '', '战斗：$1'],
  ['^You must allocate (.+) first\\.$', '', '你必须先分配 $1。'],
  ['^Received rewards for (.+)\\.$', '', '已领取$1的奖励。'],
  ['^Unlocks at 1 point\\. Each additional point grants \\+(\\d+)% Gem Effect\\.$', '', '投入 1 点解锁。每额外投入 1 点，宝石效果 +$1%。'],
  ['^Required Key: (\\d+/1)$', '', '所需钥匙：$1'],
  ['^Dialogue: (.+)$', 'i', '对话：$1'],
  ['^(.+): (Material Requisition)$', 'i', '$1：$2'],
  ['^Accepted (.+)\\. Check your Quest Log\\.$', '', '已接受$1。请查看你的任务日志。'],
  ['^Accepted: (.+)$', '', '已接受：$1'],
  // UM 表：NPC 日常任务描述模板（<NPC> 由捕获组复用既有译名）
  ['^(.+) is running low on raw stock\\. Deliver crafting materials to keep the stall supplied\\.$', '', '$1原料库存不足。请交付锻造材料以维持摊位供应。'],
  ['^(.+) needs fresh Abilebread for incoming caravan guards\\.$', '', '$1需要新鲜的阿比面包，供即将抵达的商队护卫食用。'],
  ['^(.+) has an order for clean bandages from the watch\\.$', '', '$1接到巡夜队订购干净绷带的委托。'],
  ["^Bandits and raiders have been harassing (.+)'s supply wagons\\. Thin their numbers\\.$", '', '盗匪与劫掠者不断袭扰$1的补给马车。去削减他们的数量。'],
  ['^Your regular business support for (.+)\\.$', '', '向$1提供的日常商务支持。'],
  ['^Support (.+) by spending ([\\d,.]+)\\.$', '', '向$1投入 $2 以提供支援。'],
  ['^Showing up to (\\d+) logs$', '', '最多显示 $1 条日志'],
  ['^(\\d+)\\s*\\/\\s*(\\d+)\\s*HP$', '', '$1 / $2 生命'],
  ['^(\\d+)\\s*\\/\\s*(\\d+)\\s*MP$', '', '$1 / $2 法力'],
  ['^/\\s*(\\d+)\\s*HP$', '', '/ $1 生命'],
  ['^/\\s*(\\d+)\\s*MP$', '', '/ $1 法力'],
  ['^Refunded (\\d+) attribute points\\.$', '', '已返还 $1 属性点。'],
  // 运行时插值的解锁要求提示（Requires ... 整族）
  ['^Requires Fellowship Rank (\\d+)\\s*\\(Tavern\\)$', '', '需要同伴阶位 $1（酒馆）'],
  ['^Requires Fellowship Rank (\\d+)$', '', '需要同伴阶位 $1'],
  ['^Requires Skill Mastery (\\d+)\\s*\\(Train at Tavern\\)$', '', '需要技能精通 $1（在酒馆训练）'],
  ['^Requires Skill Mastery (\\d+)$', '', '需要技能精通 $1'],
  ['^Requires Renown Level (\\d+)$', '', '需要声望等级 $1'],
  ['^Requires (?:Character )?Level (\\d+)\\.$', '', '需要角色等级 $1。'],
  ['^Requires (?:Character )?Level (\\d+)$', '', '需要角色等级 $1'],
  ['^Requires character level (\\d+)\\.$', '', '需要角色等级 $1。'],
  ['^Requires character level (\\d+)$', '', '需要角色等级 $1'],
  ['^Requires ([\\d,.]+) gold$', '', '需要 $1 金币'],
  ['^Requires (\\d+) profession XP in this rank$', '', '此阶位需要 $1 点技艺经验'],
  ['^Requires (\\d+) systems (\\d+)$', '', '需要 $1 个系统达到 $2 阶'],
  ['^Requires (.+?) Key to unlock!$', '', '需要「$1」钥匙才能解锁！'],
  ['^Requires (.+?) Key to reset!$', '', '需要「$1」钥匙才能重置！'],
  ['^Requires a (.+?) Weapon and Shield\\.$', '', '需要一把$1武器与盾牌。'],
  ['^Requires a (?!non-empty|valid|string|number|array|boolean|single|positive)(.+?)\\.?$', '', '需要一把$1。'],
  ['^Requires (.+?) Weapon$', '', '需要$1武器'],
  ['^You cannot afford this item\\. \\(Requires ([\\d,.]+) (.+)\\)$', '', '你买不起此物品。（需要 $1 $2）'],
  ['^\\((\\d+)\\)$', '', '（$1）'],
  ['^(\\d+)\\s*\\/\\s*(\\d+)\\s*\\((\\d+)%\\)$', '', '$1 / $2（$3%）'],
);
// Runtime monster names = "<variety prefix> <base enemy name>"; compose from existing translations
const monFile = path.join(ROOT, 'dict/in/monsters_missing.json');
if (fs.existsSync(monFile)) {
  const M = JSON.parse(fs.readFileSync(monFile, 'utf8'));
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const zh = s => typeof DICT[s] === 'string' && /[\u4e00-\u9fff]/.test(DICT[s]);
  const vs = M.all_varieties.filter(v => v && zh(v)).sort((a, b) => b.length - a.length);
  const es = M.all_enemies.filter(e => e && zh(e)).sort((a, b) => b.length - a.length);
  if (vs.length && es.length) {
    PATTERNS.push(['^(' + vs.map(escRe).join('|') + ') (' + es.map(escRe).join('|') + ')$', '', '$1$2']);
  }
}

const AFFIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'dict/in/affix_names.json'), 'utf8'));

let engine = fs.readFileSync(path.join(ROOT, 'build/engine.js'), 'utf8');
engine = engine
  .replaceAll('__VERSION__', VERSION)
  .replaceAll('__DICT__', () => JSON.stringify(out))
  .replaceAll('__PATTERNS__', () => JSON.stringify(PATTERNS))
  .replaceAll('__AFFIX__', () => JSON.stringify(AFFIX));

const REPO = 'https://github.com/LinLei0102/cathc-idle-zh';
const RAW = REPO + '/raw/main/cathc-idle-zh.user.js';
const header = `// ==UserScript==
// @name         卡塞尔放置（CathcIdle）简体中文汉化
// @namespace    https://www.cathc-idle.com/
// @version      ${VERSION}
// @description  卡塞尔放置全量简体中文覆盖层：设置面板内中英切换，Alt+L 切换语言，Alt+R 重扫界面，不修改游戏存档与逻辑。
// @author       WorkBuddy 汉化组
// @homepageURL  ${REPO}
// @supportURL   ${REPO}/issues
// @updateURL    ${RAW}
// @downloadURL  ${RAW}
// @match        https://www.cathc-idle.com/*
// @match        https://cathc-idle.com/*
// @icon         https://raw.githubusercontent.com/LinLei0102/cathc-idle-zh/main/assets/favicon.png
// @grant        GM_registerMenuCommand
// @run-at       document-start
// @license      MIT
// ==/UserScript==

`;
const bundle = (header + engine).replace(/\r\n/g, '\n');
const target = path.join(ROOT, '卡塞尔放置-简中汉化.user.js');
const release = path.join(ROOT, 'cathc-idle-zh.user.js');
fs.writeFileSync(target, bundle, 'utf8');
fs.writeFileSync(release, bundle, 'utf8');
console.log('built', target, 'and', release, 'dict entries', Object.keys(out).length,
  'patterns', PATTERNS.length, 'bytes', Buffer.byteLength(bundle, 'utf8'));
