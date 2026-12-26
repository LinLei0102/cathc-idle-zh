import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
await p.goto('http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(3500);
for (const l of ['Dismiss', 'Accept All', 'Acknowledge & Proceed']) {
  await p.evaluate(l => { const b = [...document.querySelectorAll('button')].find(e => (e.textContent || '').trim().toLowerCase() === l.toLowerCase()); if (b) b.click(); }, l);
  await p.waitForTimeout(250);
}
for (let i = 0; i < 40; i++) {
  const st = await p.evaluate(() => {
    const s = [...document.querySelectorAll('button')].find(e => (e.textContent || '').trim().toLowerCase() === 'sign');
    const t = (document.body.innerText || '').split('\n');
    const idx = t.findIndex(x => x.trim().toLowerCase() === 'points');
    const pts = idx >= 0 ? Number(t[idx + 1]) : 0;
    const inc = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label') || '').startsWith('Increase'));
    const dec = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label') || '').startsWith('Decrease'));
    return { ok: !!(s && !s.disabled), pts, inc: !!inc, dec: !!dec };
  });
  if (st.ok) break;
  const t = (st.pts > 0 && st.inc) ? 'Increase' : 'Decrease';
  await p.evaluate(t => { const b = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label') || '').startsWith(t)); if (b) b.click(); }, t);
  await p.waitForTimeout(100);
}
await p.locator('input[placeholder]').first().fill('林风');
await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => (e.textContent || '').trim().toLowerCase() === 'sign'); if (b && !b.disabled) b.click(); });
await p.waitForTimeout(3500);
// skip intro by clicking center repeatedly
await p.mouse.click(720, 420);
await p.waitForTimeout(1200);
await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => (e.textContent || '').trim().toLowerCase() === 'begin my legend'); if (b && !b.disabled) b.click(); });
await p.waitForTimeout(1500);
const ls = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, (localStorage.getItem(k) || '').slice(0, 500)])));
fs.writeFileSync(path.join(ROOT, 'build', 'localstorage.json'), JSON.stringify(ls, null, 2), 'utf8');
console.log('KEYS', Object.keys(ls));
for (const [k, v] of Object.entries(ls)) console.log('==', k, 'len', v.length, v.slice(0, 220));
await p.screenshot({ path: path.join(ROOT, 'build', 'crawl', 'main_game.png') });
await b.close();
