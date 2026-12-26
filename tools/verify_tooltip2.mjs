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

const clickText = (label) => page.evaluate((l) => {
  const b = [...document.querySelectorAll('button,[role=button],a')]
    .filter(e => e.offsetParent !== null && !e.disabled)
    .find(e => (e.innerText || e.textContent || '').trim().toLowerCase() === l.toLowerCase());
  if (b) { b.click(); return true; } return false;
}, label);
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

const scan = () => page.evaluate(() => {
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
  for (const e of document.querySelectorAll('[title],[placeholder],[alt],[aria-label]')) {
    if (e.closest('[data-cathc-zh-ui]')) continue;
    for (const a of ['title', 'placeholder', 'alt', 'aria-label']) {
      const v = e.getAttribute(a);
      if (v && v.trim()) out.push('[' + a + '] ' + v.trim());
    }
  }
  return out;
});
const KEEP = /(?:Google|Discord|Reddit|Beta v0\.3\.8|\[PROD\]|Ctrl\+|Alt\+|Shift\+|Game-Icons\.net|IP|ID|ALT|URL|UID|NPC|\[Space\]|Mozilla\/5\.0|AppleWebKit|HeadlessChrome|Safari|Edg\/)/gi;
const residual = (texts) => texts.filter(t => {
  const v = t.replace(/^\[(?:title|placeholder|alt|aria-label)\]\s*/, '');
  const rest = v.replace(KEEP, '').replace(/\{[A-Za-z0-9_ -]+\}/g, '');
  return /[A-Za-z]{2,}/.test(rest) && !/^[IVX]{1,5}$/.test(rest.trim()) && !/^\d+x\d+/.test(rest);
});

// Hover over all visible interactive elements on the main screen
const targets = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],div[class*="cursor"],[data-tooltip],[title]')]
  .filter(e => e.offsetParent !== null)
  .map((e, i) => ({ i, tag: e.tagName, txt: (e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || '').trim().slice(0, 40),
    cls: (e.className || '').toString().slice(0, 50) })));
console.log('hover targets', targets.length);
const allBad = new Set();
const screenBad = {};
for (let k = 0; k < Math.min(targets.length, 140); k++) {
  const t = targets[k];
  const loc = page.locator('button,[role=button],div[class*="cursor"],[data-tooltip],[title]').nth(k);
  if (!await loc.count()) continue;
  try { await loc.hover({ timeout: 800 }); } catch (e) { continue; }
  await page.waitForTimeout(220);
  const bad = residual(await scan());
  if (bad.length) {
    screenBad[`${k}_${t.txt || t.tag}`] = bad.slice(0, 10);
    bad.forEach(x => allBad.add(x));
  }
}
fs.writeFileSync(path.join(OUT, 'game_hover.json'),
  JSON.stringify({ all: [...allBad].sort(), screenBad, errors }, null, 2), 'utf8');
console.log('HOVER GAME unique residual', allBad.size, 'pageerror', errors.length);
for (const s of [...allBad].sort()) console.log('  ', s.slice(0, 180));
await browser.close();
