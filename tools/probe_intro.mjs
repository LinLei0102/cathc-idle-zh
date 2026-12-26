import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.json': 'application/json' };
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1100, height: 760 } });
await ctx.route('**/*', async route => {
  const u = new URL(route.request().url());
  if (u.hostname !== 'www.cathc-idle.com') return route.fulfill({ status: 204, body: '' });
  let p = decodeURIComponent(u.pathname);
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p.replace(/^\/+/, '').replace(/[\\/]/g, path.sep));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: '' });
  return route.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
});
const page = await ctx.newPage();
await page.goto('https://www.cathc-idle.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(3500);
const clickText = (l) => page.evaluate((label) => {
  const b = [...document.querySelectorAll('button')].filter(e => e.offsetParent !== null && !e.disabled)
    .find(e => (e.textContent || '').trim().toLowerCase() === label.toLowerCase());
  if (b) { b.click(); return true; } return false;
}, l);
for (const l of ['Dismiss', 'Accept All', 'Acknowledge & Proceed']) if (await clickText(l)) await page.waitForTimeout(250);
for (let i = 0; i < 40; i++) {
  const st = await page.evaluate(() => {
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
  const ok = await page.evaluate(t => {
    const b = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label') || '').startsWith(t));
    if (b) { b.click(); return true; } return false;
  }, t);
  if (!ok) break;
  await page.waitForTimeout(90);
}
await page.locator('input[placeholder]').first().fill('Hero');
await clickText('Sign');
await page.waitForTimeout(1500);
const dump = () => page.evaluate(() => {
  const head = (document.body.innerText || '').slice(0, 400);
  const els = [...document.querySelectorAll('*')].filter(e =>
    e.textContent && e.textContent.includes('Kingdom') && e.childNodes.length > 1);
  const target = els.sort((a, b) => a.textContent.length - b.textContent.length)[0] || document.body;
  window.__probeHead = head;
  const nodes = [...target.childNodes].map(n => n.nodeType === 3 ? { t: 'text', v: n.nodeValue } : { t: n.tagName, v: (n.textContent || '').slice(0, 60) });
  return { head, tag: target.tagName, cls: (target.className || '').toString().slice(0, 100),
    childNodes: nodes.length, sample: nodes.slice(0, 20), joined: nodes.filter(n => n.t === 'text').map(n => n.v).join('').slice(0, 300) };
});
console.log('EARLY', JSON.stringify(await dump(), null, 1));
await page.mouse.click(550, 380);
await page.waitForTimeout(2000);
console.log('LATE', JSON.stringify(await dump(), null, 1));
await browser.close();
