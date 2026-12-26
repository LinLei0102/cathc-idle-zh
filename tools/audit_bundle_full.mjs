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
  NodeFilter: { SHOW_TEXT: 4, SHOW_ELEMENT: 1, FILTER_REJECT: 2, FILTER_ACCEPT: 1 },
  MutationObserver: class { observe() {} },
  console,
};
vm.createContext(sb);
vm.runInContext(code, sb);
if (sb.ev.DOMContentLoaded) sb.ev.DOMContentLoaded();
const api = sb.window.__cathcZH;
const tr = api.translate;
const CAND = JSON.parse(fs.readFileSync(path.join(ROOT, 'dict/in/bundle_candidates.json'), 'utf8'));
const entries = Object.entries(CAND);

const LATIN2 = /[A-Za-z]{2,}/;
const KEEP = /(?:Lv\.|Google|Discord|Reddit|Beta v[\d.]+|\[PROD\]|\[Space\]|Ctrl\+|Alt\+|Shift\+|Tailwind|EUR\d|offlineProgressModal|TavernRankDef|seasonId|SL\b|CC\b|:[a-z_]+:|Game-Icons\.net|Firefox|Chrome|Edge|IP|ID|ALT|URL|UID|CSV|JSON|GUID|SDK|API|UI|NPC|FX|Mozilla\/5\.0|AppleWebKit|HeadlessChrome|Safari|Edg\/|\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|h|d|kg|g|m|km|\/h|\/s)?)/gi;
const CJK = /[\u3400-\u9fff]/;

const covered = [];
const half = [];
const missing = [];
for (const [k, meta] of entries) {
  const out = tr(k);
  if (out !== k && CJK.test(out)) {
    const rest = out.replace(KEEP, '').replace(/\{[A-Za-z0-9_ -]+\}/g, '');
    if (LATIN2.test(rest)) half.push({ k, out, ...meta });
    else covered.push(k);
  } else {
    missing.push({ k, out, ...meta });
  }
}

// Gravity score: prioritize display-key provenance, natural language, frequency
const displayKeys = new Set(['label', 'shortlabel', 'name', 'shortname', 'displayname', 'title', 'subtitle',
  'description', 'desc', 'shortdesc', 'longdesc', 'effectdescription', 'flavor', 'text', 'tooltip', 'hint',
  'message', 'msg', 'summary', 'placeholder', 'arialabel', 'aria-label', 'warning', 'error', 'notice',
  'lore', 'quote', 'caption', 'header', 'footer', 'button', 'content', 'prompt', 'confirm', 'alert',
  'tip', 'info', 'detail', 'note', 'requirement', 'reward', 'objective', 'outcome', 'dialogue', 'line',
  'story', 'intro', 'prefix', 'suffix', 'empty', 'help', 'guide', 'tutorial', 'achievement', 'perk',
  'trait', 'buff', 'debuff', 'statusname', 'collapsetooltip', 'tooltiptext', 'notifytext', 'errortext']);
const hasSentence = k => /[.!?]/.test(k) || k.split(/\s+/).length >= 6;
const score = x => {
  let s = 0;
  for (const [key] of x.keys || []) if (displayKeys.has(key)) s += 10;
  if (hasSentence(x.k)) s += 6;
  if (/[A-Z][a-z]/.test(x.k)) s += 2;
  if (/\s/.test(x.k)) s += 2;
  s += Math.min(x.count, 10);
  return s;
};
missing.sort((a, b) => score(b) - score(a) || a.k.localeCompare(b.k));

const report = {
  version: api.version,
  dictSize: api.dictSize,
  candidates: entries.length,
  covered: covered.length,
  halfTranslated: half.length,
  missing: missing.length,
  coverage: +(covered.length / entries.length * 100).toFixed(2),
};
fs.writeFileSync(path.join(ROOT, 'report/bundle_audit.json'), JSON.stringify(report, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'dict/in/bundle_missing.json'), JSON.stringify(missing, null, 1), 'utf8');
fs.writeFileSync(path.join(ROOT, 'dict/in/bundle_half.json'), JSON.stringify(half, null, 1), 'utf8');
console.log(JSON.stringify(report, null, 2));
console.log('--- TOP 60 MISSING ---');
for (const x of missing.slice(0, 60)) console.log(' ', x.count, JSON.stringify(x.k.slice(0, 140)), x.keys);
