import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.GAME_URL || 'http://127.0.0.1:8765/';
const OUT = path.join(ROOT, 'build', 'crawl');
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

const clickText = async (label, exact = false) => page.evaluate(([l, ex]) => {
  const els = [...document.querySelectorAll('button,[role=button],a,[tabindex]')]
    .filter(e => e.offsetParent !== null && !e.disabled);
  const norm = s => (s || '').trim().toLowerCase();
  const b = els.find(e => {
    const t = norm(e.innerText || e.textContent);
    const a = norm(e.getAttribute('aria-label') || e.getAttribute('title'));
    return ex ? (t === l.toLowerCase() || a === l.toLowerCase())
              : (t.includes(l.toLowerCase()) || a.includes(l.toLowerCase()));
  });
  if (b) { b.click(); return (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 60); }
  return null;
}, [label, exact]);

const snap = async (tag) => {
  const data = await page.evaluate(() => {
    const skip = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1 };
    const texts = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    let n;
    while ((n = w.nextNode())) {
      let p = n.parentElement, bad = false;
      while (p) { if (skip[p.tagName]) { bad = true; break; } p = p.parentElement; }
      if (bad) continue;
      const t = (n.nodeValue || '').trim();
      if (t) texts.push(t);
    }
    const attrs = [];
    for (const el of document.querySelectorAll('[aria-label],[title],[placeholder],[alt]')) {
      for (const a of ['aria-label', 'title', 'placeholder', 'alt']) {
        const v = el.getAttribute(a);
        if (v && v.trim()) attrs.push(a + '=' + v.trim());
      }
    }
    const btns = [...document.querySelectorAll('button,[role=button],a,[tabindex]')]
      .filter(e => e.offsetParent !== null)
      .map(e => (e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || '').trim().slice(0, 80))
      .filter(Boolean);
    return { url: location.href, texts, attrs, btns };
  });
  fs.writeFileSync(path.join(OUT, `${tag}.json`), JSON.stringify(data, null, 1), 'utf8');
  await page.screenshot({ path: path.join(OUT, `${tag}.png`), fullPage: false });
  console.log('SNAP', tag, 'texts', data.texts.length, 'btns', data.btns.length,
    'sample', data.btns.slice(0, 16).join(' | ').slice(0, 220));
  return data;
};

await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(4000);
await snap('00_initial');

for (const label of ['Dismiss', 'Accept All', 'Acknowledge & Proceed', 'Close']) {
  const r = await clickText(label, true);
  if (r) { console.log('DISMISS', label); await page.waitForTimeout(500); }
}
await snap('01_creation');

// Distribute attribute points until Sign enables
for (let i = 0; i < 40; i++) {
  const st = await page.evaluate(() => {
    const sign = [...document.querySelectorAll('button')].find(e => (e.textContent || '').trim().toLowerCase() === 'sign');
    const texts = (document.body.innerText || '').split('\n');
    const idx = texts.findIndex(x => x.trim().toLowerCase() === 'points');
    const pts = idx >= 0 ? Number(texts[idx + 1]) : 0;
    const inc = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label') || '').startsWith('Increase'));
    const dec = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label') || '').startsWith('Decrease'));
    return { signEnabled: !!(sign && !sign.disabled), pts, hasInc: !!inc, hasDec: !!dec };
  });
  if (st.signEnabled) break;
  const target = st.pts > 0 && st.hasInc ? 'Increase' : 'Decrease';
  const ok = await page.evaluate((t) => {
    const b = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label') || '').startsWith(t));
    if (b) { b.click(); return true; }
    return false;
  }, target);
  if (!ok) break;
  await page.waitForTimeout(120);
}
const nameField = page.locator('input[placeholder]').first();
if (await nameField.count()) await nameField.fill('Hero');
await page.waitForTimeout(300);
const sign = await clickText('Sign', true);
console.log('SIGN', sign);
await page.waitForTimeout(2500);
await snap('02_intro');
await clickText('BEGIN MY LEGEND', true);
await page.waitForTimeout(2500);
await snap('03_game');

// Collect navigation items from the game screen
const navButtons = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],a,[tabindex]')]
  .filter(e => e.offsetParent !== null && !e.disabled)
  .map((e, i) => ({ i, txt: (e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || '').trim().slice(0, 60) }))
  .filter(x => x.txt));
console.log('NAV COUNT', navButtons.length, JSON.stringify(navButtons.map(x => x.txt).slice(0, 60)));
const skip = /google|recover|privacy|discord|reddit|necessary|accept|acknowledge|dismiss/i;
const seen = new Set();
for (let k = 0; k < navButtons.length; k++) {
  const label = navButtons[k].txt.split('\n')[0];
  if (!label || seen.has(label) || skip.test(label)) continue;
  seen.add(label);
  const ok = await clickText(label, true);
  if (!ok) continue;
  await page.waitForTimeout(600);
  await snap('nav_' + String(k).padStart(2, '0') + '_' + label.replace(/[^\w\u4e00-\u9fff-]/g, '').slice(0, 24));
}
fs.writeFileSync(path.join(OUT, 'errors.json'), JSON.stringify(errors, null, 1), 'utf8');
console.log('DONE errors', errors.length, 'screens', seen.size);
await browser.close();
