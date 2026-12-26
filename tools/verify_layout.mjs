import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const OUT = path.join(ROOT, 'report', 'layout');
fs.mkdirSync(OUT, { recursive: true });
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.json': 'application/json' };

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu', '--no-sandbox'] });

async function run(withScript, tag) {
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 760 }, locale: 'zh-CN' });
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
  page.on('pageerror', e => errors.push(String(e)));
  if (withScript) await page.addInitScript(USERJS);
  await page.goto('https://www.cathc-idle.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(3500);
  const clickText = (label) => page.evaluate((l) => {
    const b = [...document.querySelectorAll('button')]
      .filter(e => e.offsetParent !== null && !e.disabled)
      .find(e => (e.textContent || '').trim().toLowerCase() === l.toLowerCase());
    if (b) { b.click(); return true; } return false;
  }, label);
  for (const l of ['Dismiss', 'Accept All', 'Acknowledge & Proceed', '关闭', '全部接受', '确认并继续']) {
    if (await clickText(l)) await page.waitForTimeout(250);
  }
  // remove attribute points like the user did (- on Strength & Constitution)
  for (let i = 0; i < 3; i++) {
    const ok = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find(e => /Decrease Strength|减少力量/.test(e.getAttribute('aria-label') || ''));
      if (b) { b.click(); return true; } return false;
    });
    if (!ok) break;
    await page.waitForTimeout(150);
  }
  const info = await page.evaluate(() => {
    const labels = ['Str', 'Dex', 'Int', 'Wis', 'Con', 'Cha', '力量', '敏捷', '智力', '感知', '体质', '魅力'];
    const nodes = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && labels.includes((e.textContent || '').trim()));
    return {
      labelCount: nodes.length,
      labels: nodes.map(e => {
        const r = e.getBoundingClientRect();
        const parent = e.parentElement;
        return { txt: e.textContent.trim(), x: Math.round(r.x), y: Math.round(r.y),
          w: Math.round(r.width), h: Math.round(r.height),
          parentTag: parent.tagName, parentChildCount: parent.childNodes.length,
          parentTextNodes: [...parent.childNodes].filter(n => n.nodeType === 3).length };
      }),
      // count total text nodes inside the attributes section
      bodyTextNodes: (() => {
        let c = 0; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        while (w.nextNode()) c++; return c;
      })(),
    };
  });
  await page.screenshot({ path: path.join(OUT, tag + '.png') });
  await ctx.close();
  return { ...info, errors };
}

const en = await run(false, 'en');
const zh = await run(true, 'zh');
fs.writeFileSync(path.join(OUT, 'ab.json'), JSON.stringify({ en, zh }, null, 2), 'utf8');
console.log('EN labels', en.labelCount, 'textNodes', en.bodyTextNodes, 'errors', en.errors.length);
console.log('ZH labels', zh.labelCount, 'textNodes', zh.bodyTextNodes, 'errors', zh.errors.length);
console.log('EN sample', JSON.stringify(en.labels.slice(0, 6)));
console.log('ZH sample', JSON.stringify(zh.labels.slice(0, 6)));
await browser.close();
