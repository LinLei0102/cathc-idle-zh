import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAME_URL = process.env.GAME_URL || 'http://127.0.0.1:8765/';
const OUT = path.join(ROOT, 'build');
fs.mkdirSync(OUT, { recursive: true });

const proxy = process.env.HTTPS_PROXY || process.env.HTTP_PROXY;
const browser = await chromium.launch({
  channel: 'msedge', headless: true, args: ['--disable-gpu', '--no-sandbox'],
  ...(proxy ? { proxy: { server: proxy } } : {}),
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const urls = new Set();
const responses = [];
const errors = [];
page.on('response', async (r) => {
  const u = r.url();
  if (u.startsWith('http://127.0.0.1:8765/') || u.startsWith('https://www.cathc-idle.com/') || u.startsWith('https://cathc-idle.com/')) {
    const p = new URL(u).pathname;
    urls.add(p);
    responses.push({ url: p, status: r.status(), type: r.request().resourceType() });
  }
});
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.goto(GAME_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(6000);
const snap = async (tag) => {
  const info = await page.evaluate(() => ({
    title: document.title,
    url: location.href,
    text: (document.body.innerText || '').slice(0, 12000),
    buttons: [...document.querySelectorAll('button,[role=button],a,[tabindex]')]
      .filter(e => e.offsetParent !== null)
      .map(e => ({ tag: e.tagName, txt: (e.innerText || '').trim().slice(0, 80),
        aria: e.getAttribute('aria-label') || '', title: e.getAttribute('title') || '',
        id: e.id || '', cls: (e.className || '').toString().slice(0, 80) })),
    inputs: [...document.querySelectorAll('input,select')].map(e => ({
      type: e.type, placeholder: e.placeholder || '', aria: e.getAttribute('aria-label') || '' })),
    htmlLen: document.body.innerHTML.length,
  }));
  fs.writeFileSync(path.join(OUT, `recon_${tag}.json`), JSON.stringify(info, null, 2), 'utf8');
  await page.screenshot({ path: path.join(OUT, `recon_${tag}.png`), fullPage: false });
  console.log('==', tag, 'url=', info.url, 'buttons=', info.buttons.length, 'text=', info.text.slice(0, 700).replace(/\n/g, ' | '));
};
await snap('initial');

// Try to click through loading screen / start buttons
const startLabels = ['Play', 'Start', 'Continue', 'Enter', 'New Game', 'Guest'];
for (const label of startLabels) {
  const clicked = await page.evaluate((l) => {
    const b = [...document.querySelectorAll('button,[role=button],a')]
      .find(e => e.offsetParent !== null && (e.innerText || '').toLowerCase().includes(l.toLowerCase()));
    if (b) { b.click(); return (b.innerText || '').trim(); }
    return null;
  }, label);
  if (clicked) {
    await page.waitForTimeout(3000);
    await snap('after_' + label.replace(/\W/g, ''));
    break;
  }
}

fs.writeFileSync(path.join(OUT, 'runtime_urls.json'), JSON.stringify([...urls].sort(), null, 2), 'utf8');
fs.writeFileSync(path.join(OUT, 'responses.json'), JSON.stringify(responses, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT, 'recon_errors.json'), JSON.stringify(errors, null, 2), 'utf8');
console.log('TOTAL urls', urls.size, 'errors', errors.length);
console.log('JS:', [...urls].filter(u => u.endsWith('.js')).join('\n'));
console.log('ERRORS:', errors.slice(0, 10).join('\n'));
await browser.close();
