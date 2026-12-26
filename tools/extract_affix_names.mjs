#!/usr/bin/env node
/** Extract all item affix tier display names from local Nuxt bundle. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NUXT = path.join(ROOT, 'site/_nuxt');
const names = new Set();

for (const f of fs.readdirSync(NUXT).filter(x => x.endsWith('.js'))) {
  const s = fs.readFileSync(path.join(NUXT, f), 'utf8');
  let idx = 0;
  while ((idx = s.indexOf('tiers:{', idx)) !== -1) {
    let i = idx + 7, depth = 1, start = i;
    while (i < s.length && depth > 0) {
      if (s[i] === '{') depth++;
      else if (s[i] === '}') depth--;
      i++;
    }
    const blk = s.slice(start, i - 1);
    const re = /name:`([^`]+)`/g;
    let m;
    while ((m = re.exec(blk))) names.add(m[1]);
    idx = i;
  }
}

const all = [...names].sort((a, b) => b.length - a.length || a.localeCompare(b));
const suffix = all.filter(x => /^of\s+/i.test(x));
const prefix = all.filter(x => !/^of\s+/i.test(x));
const out = { prefix, suffix };
const target = path.join(ROOT, 'dict/in/affix_names.json');
fs.writeFileSync(target, JSON.stringify(out, null, 1), 'utf8');
console.log('extracted', all.length, 'affix names:', prefix.length, 'prefix,', suffix.length, 'suffix ->', target);
