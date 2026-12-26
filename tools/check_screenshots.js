#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const sandbox = {
  localStorage: { getItem: () => 'zh', setItem: () => {} },
  document: { readyState: 'loading', title: 'CathcIdle',
    documentElement: { setAttribute: () => {}, querySelectorAll: () => [] },
    head: { appendChild: () => {} }, addEventListener: (k, fn) => { sandbox.__ev = sandbox.__ev || {}; sandbox.__ev[k] = fn; },
    createElement: () => ({ setAttribute: () => {}, appendChild: () => {}, addEventListener: () => {}, style: {} }),
    querySelector: () => null, querySelectorAll: () => [], createTreeWalker: () => ({ nextNode: () => null }) },
  window: { addEventListener: () => {} },
  NodeFilter: { SHOW_TEXT: 4, SHOW_ELEMENT: 1, FILTER_REJECT: 2, FILTER_ACCEPT: 1 },
  MutationObserver: class { observe() {} }, console,
};
vm.createContext(sandbox);
vm.runInContext(code, sandbox, { filename: 'user.js' });
if (sandbox.__ev.DOMContentLoaded) sandbox.__ev.DOMContentLoaded();
const tr = sandbox.window.__cathcZH.translate;

const SAMPLES = [
  'A master of stealth and dirty tricks. Whether poisoning enemies, striking from the shadows, or looting corpses, the Thief gets the job done.',
  'ZEALOT', '可选副职业', 'WRATH MASTERY', 'ARCHERY PROFICIENCY', 'ARCHERY MASTERY',
  'STRENGTH', 'ATTRIBUTE EFFECTS', 'WRATH',
  'Applies to ', ' based on your attribute value.',
  'Modifier (+1 per 10 STR above 10)', 'Attack (+1 per 8 STR)',
  'Armour Penetration (+10 per 3 STR)', 'Burden Limit (+1 per 4 STR)',
  'Primary scaling of ', 'Secondary scaling of ',
  'Allows using ', ' weapons effectively with +2 Hit. Lack of proficiency with weapons forces Disadvantage on Attacks, reduces damage, and disables Spells.',
  'Allows wearing ', ' Armour without penalty. Lack of proficiency forces Disadvantage on all Attacks and disables Spells.',
  ' Proficiency grants Advantage on all ', ' checks. Mastery grants a +50% check bonus.',
  'Athletics', 'Intimidation', 'Martial', 'Luminous', 'Tactical', 'Wrath',
];
for (const s of SAMPLES) {
  const out = tr(s);
  console.log((out === s ? 'MISS ' : 'OK   ') + JSON.stringify(s.slice(0, 85)) + ' -> ' + JSON.stringify(out.slice(0, 85)));
}
