import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const marker = 'const DICT = ';
const start = code.indexOf(marker);
if (start < 0) throw new Error('DICT marker not found');
let i = code.indexOf('{', start + marker.length);
let depth = 0, inStr = false, esc = false, end = -1;
for (; i < code.length; i++) {
  const c = code[i];
  if (inStr) {
    if (esc) { esc = false; continue; }
    if (c === '\\') { esc = true; continue; }
    if (c === '"') inStr = false;
    continue;
  }
  if (c === '"') { inStr = true; continue; }
  if (c === '{') depth++;
  else if (c === '}') { depth--; if (depth === 0) { end = i + 1; break; } }
}
const dict = JSON.parse(code.slice(code.indexOf('{', start + marker.length), end));
fs.writeFileSync(path.join(ROOT, 'report/effective_dict.json'), JSON.stringify(dict, null, 1), 'utf8');
console.log('exported effective dict entries', Object.keys(dict).length);
