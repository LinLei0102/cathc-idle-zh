import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
};
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, locale: 'zh-CN' });
await ctx.route('**/*', async route => {
  const u = new URL(route.request().url());
  if (u.hostname !== 'www.cathc-idle.com' && u.hostname !== 'cathc-idle.com') return route.fulfill({ status: 204, body: '' });
  let p = decodeURIComponent(u.pathname);
  if (p === '/' || p === '') p = '/index.html';
  const f = path.join(SITE, p.replace(/^\/+/, '').replace(/[\\/]/g, path.sep));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: '' });
  return route.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
});
const page = await ctx.newPage();
page.on('pageerror', e => console.log('PAGEERROR', e.message));
await page.addInitScript(USERJS);
await page.goto('https://www.cathc-idle.com/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);
const clickText = (label, exact = false) => page.evaluate(([l, ex]) => {
  const els = [...document.querySelectorAll('button,[role=button],a,[tabindex]')]
    .filter(e => !(e.textContent || '').includes('隐私政策'));
  const b = ex ? els.find(e => (e.innerText || e.getAttribute('aria-label') || '').trim() === l)
    : els.find(e => (e.innerText || e.getAttribute('aria-label') || '').includes(l));
  if (b) { b.click(); return (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 40); }
  return null;
}, [label, exact]);
for (const l of ['关闭', '全部接受', '确认并继续']) {
  if (await clickText(l, true)) await page.waitForTimeout(350);
}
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
  await page.waitForTimeout(80);
}
await page.locator('input[placeholder]').first().fill('Hero');
await clickText('进入', true);
await page.waitForTimeout(3500);
await page.mouse.click(720, 420);
await page.waitForTimeout(1800);
await clickText('开启我的传奇', true);
await page.waitForTimeout(1800);
console.log('REPORT', await clickText('报告', true));
await page.waitForTimeout(1000);
console.log('BUTTONS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button,[role=button],a')]
  .map(e => (e.innerText || e.getAttribute('aria-label') || '').trim()).filter(Boolean).slice(0, 120))));
console.log('OPEN LOG', await clickText('更新日志', false));
await page.waitForTimeout(1200);
const dump = await page.evaluate(() => {
  const all = [...document.querySelectorAll('div.flex.gap-2')].filter(e => /第 3 赛季正式上线|赛季编年史 弹窗|Income header|5-minute payout/.test(e.textContent || ''));
  return all.slice(0, 6).map(e => ({
    text: (e.textContent || '').slice(0, 300),
    html: e.outerHTML.slice(0, 1600),
  }));
});
console.log('DUMP', JSON.stringify(dump, null, 2));
const debug = await page.evaluate(() => {
  const rt = [...document.querySelectorAll('.rich-text-container')].find(e => e.textContent.includes('Income header'));
  if (!rt) return null;
  const w = document.createTreeWalker(rt, NodeFilter.SHOW_TEXT);
  const nodes = []; let n;
  while ((n = w.nextNode())) nodes.push({ tag: n.parentElement.tagName, cls: (n.parentElement.className || '').slice(0, 60), txt: n.nodeValue });
  return { count: nodes.length, joined: nodes.map(x => x.txt).join(''), nodes, tr: window.__cathcZH.translate(nodes.map(x => x.txt).join('')) };
});
console.log('DEBUG', debug ? JSON.stringify({ count: debug.count, joined: debug.joined, tr: debug.tr }, null, 2) : 'Income sentence fully translated');
await page.keyboard.press('Alt+R');
await page.waitForTimeout(800);
console.log('SAMPLE HTML', JSON.stringify(await page.evaluate(() => { const e=[...document.querySelectorAll(".rich-text-container")].find(x=>x.textContent.includes("Drain Forecast")); return e?e.outerHTML.slice(0,1500):null; }), null, 2));
await page.screenshot({ path: path.join(ROOT, 'report/patchnotes_zh.png') });
await page.evaluate(() => { const e=[...document.querySelectorAll('.rich-text-container')].find(x=>x.textContent.includes('将精力重做为')); if(e) e.scrollIntoView({block:'center'}); });
await page.waitForTimeout(250);
await page.screenshot({ path: path.join(ROOT, 'report/patchnotes_complex_zh.png') });
console.log('PATCH RESIDUAL', JSON.stringify(await page.evaluate(() => {
  const KEEP = /(?:Google|Discord|Reddit|Firebase|Cloud Firestore|UTC|Beta v0\.3\.8|\[PROD\]|Ctrl\+|Alt\+|Shift\+|Game-Icons\.net|v0\.3\.\d+[a-z]?|\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|h|d|kg|g|m|km)?)/gi;
  const bad = [], dup = [];
  for (const rt of document.querySelectorAll('.rich-text-container')) {
    const t = (rt.textContent || '').trim();
    if (!t) continue;
    const rest = t.replace(KEEP, '');
    if (/[A-Za-z]{2,}/.test(rest)) bad.push(t.slice(0, 180));
    const parent = rt.parentElement && rt.parentElement.parentElement;
    if (parent) {
      const bullet = parent.firstElementChild && parent.firstElementChild.textContent || '';
      if (bullet.trim().length > 2 && bullet.includes(t.slice(0, 20))) dup.push(t.slice(0, 80));
    }
  }
  return { containers: document.querySelectorAll('.rich-text-container').length, bad: bad.slice(0, 30), dup: dup.slice(0, 10) };
}), null, 2));
console.log('KW', JSON.stringify(await page.evaluate(() => {
  const rt = [...document.querySelectorAll('.rich-text-container')].find(e => e.textContent.includes('Income header'));
  const kw = rt && rt.querySelector('.group\\/keyword');
  return kw ? kw.outerHTML.slice(0, 800) : null;
}), null, 2));
console.log('DBG', JSON.stringify((await page.evaluate(() => ({ total: (window.__dbg || []).length, hits: (window.__dbg || []).filter(x => x.joined.includes('Income') || x.joined.includes('payout')).slice(0, 6) }))), null, 2));
console.log('AFTER RESCAN', await page.evaluate(() => {
  const rt = [...document.querySelectorAll('.rich-text-container')].find(e => e.textContent.includes('Income header'));
  return rt ? rt.textContent.slice(0, 220) : null;
}));
await browser.close();
