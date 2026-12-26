import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const OUT = path.join(ROOT, 'report', 'deep');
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

const probe = () => page.evaluate(() => {
  const skip = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };
  const KEEP = /(?:Google|Discord|Reddit|Beta v0\.3\.8|\[PROD\]|Ctrl\+|Alt\+|Shift\+|Tailwind|offlineProgressModal|TavernRankDef|seasonId|SL\b|CC\b|:[a-z_]+:|Game-Icons\.net|Firefox|Chrome|Edge|IP|ID|ALT|URL|UID|NPC|EV|WC|EUR\d|EQUIPMENT|SET|PROD|NA|OK|\[Space\]|Mozilla\/5\.0|AppleWebKit|HeadlessChrome|Safari|Edg\/)/gi;
  const bad = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = w.nextNode())) {
    let el = n.parentElement, sk = false;
    while (el) { if (skip[el.tagName] || el.hasAttribute('data-cathc-zh-ui')) { sk = true; break; } el = el.parentElement; }
    if (sk) continue;
    const t = (n.nodeValue || '').trim();
    if (!t || !/[A-Za-z]{2,}/.test(t)) continue;
    const rest = t.replace(KEEP, '').replace(/\{[A-Za-z0-9_ -]+\}/g, '');
    if (/[A-Za-z]{2,}/.test(rest) && !/^[IVX]{1,5}$/.test(rest.trim())) bad.add(t.slice(0, 180));
  }
  for (const e of document.querySelectorAll('[title],[placeholder],[alt],[aria-label]')) {
    if (e.closest('[data-cathc-zh-ui]')) continue;
    for (const a of ['title', 'placeholder', 'alt', 'aria-label']) {
      const v = e.getAttribute(a);
      if (!v || !/[A-Za-z]{2,}/.test(v)) continue;
      const rest = v.replace(KEEP, '').replace(/\{[A-Za-z0-9_ -]+\}/g, '');
      if (/[A-Za-z]{2,}/.test(rest) && !/^[IVX]{1,5}$/.test(rest.trim())) bad.add('[' + a + '] ' + v.slice(0, 180));
    }
  }
  return [...bad];
});

const clickText = (label) => page.evaluate((l) => {
  const els = [...document.querySelectorAll('button,[role=button],a,[tabindex]')]
    .filter(e => e.offsetParent !== null && !e.disabled);
  const norm = s => (s || '').trim().toLowerCase();
  const b = els.find(e => norm(e.innerText || e.textContent) === l.toLowerCase() ||
                         norm(e.getAttribute('aria-label') || e.getAttribute('title')) === l.toLowerCase());
  if (b) { b.click(); return (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 40); }
  return null;
}, label);

await page.goto('https://www.cathc-idle.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(3500);
for (const l of ['关闭', '全部接受', '确认并继续']) if (await clickText(l)) await page.waitForTimeout(300);
for (let i = 0; i < 40; i++) {
  const st = await page.evaluate(() => {
    const s = [...document.querySelectorAll('button')].find(e => ['进入', '签名进入', 'sign'].includes((e.textContent || '').trim().toLowerCase()));
    const t = (document.body.innerText || '').split('\n');
    const idx = t.findIndex(x => ['points', '剩余点数'].includes(x.trim().toLowerCase()));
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
await clickText('进入');
await page.waitForTimeout(3000);
await page.mouse.click(720, 420);
await page.waitForTimeout(1500);
await clickText('开启我的传奇');
await page.waitForTimeout(1500);

// Enumerate visible interactive labels on main screen
const labels = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],a,[tabindex]')]
  .filter(e => e.offsetParent !== null && !e.disabled)
  .map(e => (e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || '').trim().split('\n')[0].slice(0, 50))
  .filter(x => x && x.length > 0));
const seen = new Set();
const screens = {};
let idx = 0;
for (const label of labels) {
  if (!label || seen.has(label) || /google|discord|reddit/i.test(label)) continue;
  seen.add(label);
  const ok = await clickText(label);
  if (!ok) continue;
  await page.waitForTimeout(450);
  const bad = await probe();
  screens[`${String(idx++).padStart(2, '0')}_${label}`] = bad;
  if (bad.length) console.log('RESID', label, bad.length, JSON.stringify(bad.slice(0, 6)));
}
const all = [...new Set(Object.values(screens).flat())].sort();
fs.writeFileSync(path.join(ROOT, 'report', 'deep_residual.json'),
  JSON.stringify({ screens, all, errors, screenCount: screens.length }, null, 2), 'utf8');
console.log('DEEP screens', screens.length, 'unique residual', all.length, 'pageerror', errors.length);
for (const s of all) console.log('  ', s.slice(0, 180));
await browser.close();
