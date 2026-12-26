import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const OUT = path.join(ROOT, 'report');
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.json': 'application/json' };

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1100, height: 760 }, locale: 'zh-CN' });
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
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
await page.addInitScript(USERJS);
await page.goto('https://www.cathc-idle.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(3500);
const clickText = (l) => page.evaluate(label => {
  const b = [...document.querySelectorAll('button')].filter(e => e.offsetParent !== null && !e.disabled)
    .find(e => (e.textContent || '').trim().toLowerCase() === label.toLowerCase());
  if (b) { b.click(); return true; } return false;
}, l);
for (const l of ['关闭', '全部接受', '确认并继续']) if (await clickText(l)) await page.waitForTimeout(250);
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
await page.waitForTimeout(2500);
// let typewriter animation complete
await page.mouse.click(550, 380);
await page.waitForTimeout(2500);
const info = await page.evaluate(() => {
  const els = [...document.querySelectorAll('div')].filter(e =>
    e.textContent && (e.textContent.includes('阿比加德') || e.textContent.includes('Abilegard')) &&
    e.querySelectorAll('span').length >= 10);
  const target = els.sort((a, b) => a.textContent.length - b.textContent.length)[0];
  const text = target ? target.innerText : '';
  const latin = (text.match(/[A-Za-z]{2,}/g) || []).filter(w => !/^(?:SEASON|BETA|PROD|SPACE)$/.test(w));
  return { found: !!target, text: text.slice(0, 1200), latinResidual: latin };
});
await page.screenshot({ path: path.join(OUT, 'intro_zh.png') });
console.log('INTRO found', info.found, 'latinResidual', info.latinResidual.length, info.latinResidual.slice(0, 20));
console.log('TEXT:', info.text.slice(0, 600).replace(/\n/g, ' | '));
console.log('ERRORS', errors.length);
fs.writeFileSync(path.join(OUT, 'intro_verify.json'), JSON.stringify({ ...info, errors }, null, 2), 'utf8');
await browser.close();
