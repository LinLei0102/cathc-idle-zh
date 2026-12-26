#!/usr/bin/env node
/** Verify runtime item-name composition (prefix + base + of-suffix) against the built userscript. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const sb = {
  localStorage: { getItem: () => 'zh', setItem: () => {} },
  document: {
    readyState: 'loading', title: 'CathcIdle',
    documentElement: { setAttribute: () => {}, querySelectorAll: () => [] },
    head: { appendChild: () => {} },
    addEventListener: (k, fn) => { sb.ev = sb.ev || {}; sb.ev[k] = fn; },
    createElement: () => ({ setAttribute: () => {}, appendChild: () => {}, addEventListener: () => {}, style: {} }),
    querySelector: () => null, querySelectorAll: () => [],
    createTreeWalker: () => ({ nextNode: () => null }),
  },
  window: { addEventListener: () => {} },
  NodeFilter: { SHOW_TEXT: 4, SHOW_ELEMENT: 1 },
  MutationObserver: class { observe() {} },
  console,
};
vm.createContext(sb);
vm.runInContext(code, sb);
if (sb.ev.DOMContentLoaded) sb.ev.DOMContentLoaded();
const tr = sb.window.__cathcZH.translate;
const AFFIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'dict/in/affix_names.json'), 'utf8'));
const CAND = JSON.parse(fs.readFileSync(path.join(ROOT, 'dict/in/bundle_candidates.json'), 'utf8'));

// 基础物品名：词典中的武器/护甲名（以 candidates 里带 name 键的短词为准）
const bases = Object.keys(CAND).filter(k => /^[A-Z][A-Za-z' -]{2,32}$/.test(k) && !/^(?:of|the)\s/i.test(k)
  && tr(k) !== k && /[\u4e00-\u9fff]/.test(tr(k)) && !/[.!?]/.test(k));
const LATIN2 = /[A-Za-z]{2,}/;

let total = 0, ok = 0;
const bad = [];
for (const base of bases) {
  for (const suf of AFFIX.suffix) {
    const s = base + ' ' + suf;
    const out = tr(s);
    total++;
    if (out !== s && /[\u4e00-\u9fff]/.test(out) && !LATIN2.test(out)) ok++;
    else if (bad.length < 20) bad.push([s, out]);
  }
}
console.log(JSON.stringify({
  version: sb.window.__cathcZH.version,
  dictSize: sb.window.__cathcZH.dictSize,
  baseNames: bases.length,
  suffixNames: AFFIX.suffix.length,
  combos: total,
  translated: ok,
  coverage: +(ok / total * 100).toFixed(2),
  badSamples: bad,
}, null, 2));
