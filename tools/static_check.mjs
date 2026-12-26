#!/usr/bin/env node
/** Static corpus check using the exact translate() from the shipped userscript (vm sandbox). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const corpus = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'dict/in/corpus.json'), 'utf8')));

const listeners = {};
const sandbox = {
  localStorage: { getItem: () => 'zh', setItem: () => {} },
  document: {
    readyState: 'loading', title: 'CathcIdle',
    documentElement: { setAttribute: () => {}, querySelectorAll: () => [] },
    head: { appendChild: () => {} },
    addEventListener: (k, fn) => { listeners[k] = fn; },
    createElement: () => ({ setAttribute: () => {}, appendChild: () => {}, addEventListener: () => {}, style: {} }),
    querySelector: () => null, querySelectorAll: () => [],
    createTreeWalker: () => ({ nextNode: () => null }),
  },
  window: { addEventListener: () => {} },
  NodeFilter: { SHOW_TEXT: 4, SHOW_ELEMENT: 1, FILTER_REJECT: 2, FILTER_ACCEPT: 1 },
  MutationObserver: class { observe() {} },
  console,
};
sandbox.window.localStorage = sandbox.localStorage;
vm.createContext(sandbox);
vm.runInContext(code, sandbox, { filename: 'cathc-idle-zh.user.js' });
if (listeners.DOMContentLoaded) listeners.DOMContentLoaded();
const api = sandbox.window.__cathcZH;
if (!api) throw new Error('translate API not exposed');

const KEEP = /(?:Google|Discord|Reddit|Beta v0\.3\.8|\[PROD\]|Ctrl\+|Alt\+|Shift\+|Tailwind|offlineProgressModal|TavernRankDef|seasonId|SL\b|CC\b|:[a-z_]+:|Game-Icons\.net|Firefox|Chrome|Edge|IP|ID|ALT|URL|UID|NPC|EV|WC|EUR\d|EQUIPMENT|SET|PROD|NA|OK|\[Space\]|Mozilla\/5\.0|AppleWebKit|HeadlessChrome|Safari|Edg\/)/gi;
const CJK = /[\u4e00-\u9fff]/;
const LATIN2 = /[A-Za-z]{2,}/;

let translated = 0, kept = 0, half = 0, placeholderBad = 0;
const untranslated = [], halfSamples = [];
function ph(s) { return (s.match(/%[sd]|\{\d+\}|\{\{[^}]+\}\}|\$\{[^}]+\}|\\[nrt]|\\n/g) || []).sort().join('|'); }
for (const s of corpus) {
  const out = api.translate(s);
  if (out === s) { kept++; if (LATIN2.test(s) && !/^[IVX]{1,5}$/.test(s.trim())) untranslated.push(s); }
  else {
    translated++;
    const rest = out.replace(KEEP, '').replace(/\{[A-Za-z0-9_ -]+\}/g, '');
    if (LATIN2.test(rest)) { half++; if (halfSamples.length < 20) halfSamples.push([s, out]); }
    if (ph(s) !== ph(out)) placeholderBad++;
  }
}
const report = {
  version: api.version, lang: api.lang, dictSize: api.dictSize,
  corpusTotal: corpus.length, translated, kept,
  coverage: +(translated / corpus.length * 100).toFixed(2),
  halfTranslated: half, placeholderMismatch: placeholderBad,
  untranslatedSample: untranslated.slice(0, 30), halfSamples,
};
fs.writeFileSync(path.join(ROOT, 'report', 'static_check.json'), JSON.stringify(report, null, 2), 'utf8');
console.log('static check:', JSON.stringify({ ...report, untranslatedSample: undefined, halfSamples: undefined }, null, 2));
console.log('half samples:', halfSamples.slice(0, 8));
