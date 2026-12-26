import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const OUT = path.join(ROOT, 'report', 'tooltip');
fs.mkdirSync(OUT, { recursive: true });
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.json': 'application/json' };

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, locale: 'zh-CN' });
await ctx.route('**/*', async route => {
  const u = new URL(route.request().url());
  if (u.hostname !== 'www.cathc-idle.com' && u.hostname !== 'cathc-idle.com')
    return route.fulfill({ status: 204, body: '' });
  let p = decodeURIComponent(u.pathname);
  if (p === '/' || p === '') p = '/index.html';
  const f = path.join(SITE, p.replace(/^\/+/, '').replace(/[\\/]/g, path.sep));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: '' });
  return route.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
await page.addInitScript(USERJS);
await page.goto('https://www.cathc-idle.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(3500);

const KEEP = /(?:Google|Discord|Reddit|Beta v0\.3\.8|\[PROD\]|Ctrl\+|Alt\+|Shift\+|Game-Icons\.net|IP|ID|ALT|URL|UID|NPC|\[Space\])/gi;
const probe = () => page.evaluate(() => {
  const skip = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = w.nextNode())) {
    let el = n.parentElement, bad = false;
    while (el) { if (skip[el.tagName] || el.hasAttribute('data-cathc-zh-ui')) { bad = true; break; } el = el.parentElement; }
    if (bad) continue;
    const t = (n.nodeValue || '').trim();
    if (t) out.push(t);
  }
  return out;
});
const residual = (texts) => texts.filter(t => {
  const rest = t.replace(/(?:Google|Discord|Reddit|Beta v0\.3\.8|\[PROD\]|Ctrl\+|Alt\+|Shift\+|Game-Icons\.net|IP|ID|ALT|URL|UID|NPC|\[Space\])/gi, '');
  return /[A-Za-z]{2,}/.test(rest) && !/^[IVX]{1,5}$/.test(rest.trim());
});

const clickText = (label) => page.evaluate((l) => {
  const b = [...document.querySelectorAll('button,[role=button],a')]
    .filter(e => e.offsetParent !== null && !e.disabled)
    .find(e => (e.innerText || e.textContent || '').trim().toLowerCase() === l.toLowerCase());
  if (b) { b.click(); return true; } return false;
}, label);

for (const l of ['关闭', '全部接受', '确认并继续']) if (await clickText(l)) await page.waitForTimeout(300);
const results = {};
// Hover over class cards on creation screen
const cards = await page.evaluate(() => [...document.querySelectorAll('div.group.relative.aspect-square')]
  .filter(e => e.offsetParent !== null)
  .map((e, i) => ({ i, txt: (e.innerText || '').trim().slice(0, 40) })));
console.log('class cards', cards.length, JSON.stringify(cards.slice(0, 12)));
for (const c of cards.slice(0, 10)) {
  const name = c.txt.split('\n')[0] || 'card_' + c.i;
  const loc = page.locator('div.group.relative.aspect-square').nth(c.i);
  if (await loc.count()) {
    try { await loc.hover({ timeout: 2000 }); } catch (e) {}
    await page.waitForTimeout(350);
    const texts = await probe();
    const bad = residual(texts);
    results['creation_' + name] = { bad, texts: texts.slice(-30) };
    if (bad.length) console.log('HOVER RESID', name, bad.length, JSON.stringify(bad.slice(0, 6)));
  }
}
await page.screenshot({ path: path.join(OUT, 'creation_hover.png') });
fs.writeFileSync(path.join(OUT, 'hover.json'), JSON.stringify({ results, errors }, null, 2), 'utf8');
console.log('TOOLTIP DONE errors', errors.length);
await browser.close();
