#!/usr/bin/env node
/** Extract all patch-note version arrays (older + newer) and list untranslated display strings. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const s = fs.readFileSync(path.join(ROOT, 'site/_nuxt/DIwPoFIJ.js'), 'utf8');
const code = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const dm = /const DICT\s*=\s*(\{[\s\S]*?\});\s*const PATTERNS/.exec(code);
const sb = {};
vm.createContext(sb);
const D = vm.runInContext('(' + dm[1] + ')', sb);
const lc = {};
for (const k of Object.keys(D)) lc[k.toLowerCase()] = D[k];

const first = s.indexOf('version:`0.24.2`');
const last = s.indexOf('function Xat(');
const blocks = first !== -1 && last > first ? [s.slice(first - 200, last)] : [];
const re = /`([^`\n]{15,400})`/g;
const miss = new Set();
for (const blk of blocks) {
  let m;
  while ((m = re.exec(blk))) {
    const t = m[1];
    if (!/[A-Za-z]{3,}/.test(t)) continue;
    if (/[;`{}=>]|\$\{|function\b|return\b|console\.|\.js|\.png|\.css/.test(t)) continue;
    if (!/[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(t) && !/^[A-Z][a-z]+ [A-Z]/.test(t)) continue;
    if (lc[t.toLowerCase()] || lc[t.replace(/\*\*/g, '').toLowerCase()]) continue;
    miss.add(t);
  }
}
console.log('untranslated patch strings', miss.size);
for (const x of [...miss].sort()) console.log(JSON.stringify(x));
fs.writeFileSync(path.join(ROOT, 'dict/in/patchnotes_older_missing.json'), JSON.stringify([...miss], null, 1), 'utf8');
