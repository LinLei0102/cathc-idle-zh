import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const OUT = path.join(ROOT, 'report');
fs.mkdirSync(OUT, { recursive: true });
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
};

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, locale: 'zh-CN' });

// Map live origin to local full mirror (no local HTTP server needed)
await ctx.route('**/*', async route => {
  const u = new URL(route.request().url());
  if (u.hostname !== 'www.cathc-idle.com' && u.hostname !== 'cathc-idle.com') {
    return route.fulfill({ status: 204, body: '' });
  }
  let p = decodeURIComponent(u.pathname);
  if (p === '/' || p === '') p = '/index.html';
  const f = path.join(SITE, p.replace(/^\/+/, '').replace(/[\\/]/g, path.sep));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) {
    return route.fulfill({ status: 404, body: '' });
  }
  return route.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream',
    body: fs.readFileSync(f) });
});

const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.addInitScript(USERJS);

const residualProbe = () => page.evaluate(() => {
  const skip = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };
  const KEEP = /(?:Google|Discord|Reddit|Beta v0\.3\.8|\[PROD\]|Ctrl\+|Alt\+|Shift\+|Tailwind|offlineProgressModal|TavernRankDef|seasonId|SL\b|CC\b|:[a-z_]+:|Game-Icons\.net|Firefox|Chrome|Edge|IP|ID|ALT|URL|UID|EV|WC|EUR\d|EQUIPMENT|SET|PROD|NA|OK|\[Space\]|Mozilla\/5\.0|AppleWebKit|HeadlessChrome|Safari|Edg\/)/gi;
  const bad = [], all = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = w.nextNode())) {
    let el = n.parentElement, sk = false;
    while (el) { if (skip[el.tagName] || el.hasAttribute('data-cathc-zh-ui')) { sk = true; break; } el = el.parentElement; }
    if (sk) continue;
    const t = (n.nodeValue || '').trim();
    if (!t) continue;
    all.push(t);
    if (!/[A-Za-z]{2,}/.test(t)) continue;
    const rest = t.replace(KEEP, '').replace(/\{[A-Za-z0-9_ -]+\}/g, '');
    if (/[A-Za-z]{2,}/.test(rest) && !/^[IVX]{1,5}$/.test(rest.trim())) bad.push(t.slice(0, 180));
  }
  for (const e of document.querySelectorAll('[title],[placeholder],[alt],[aria-label]')) {
    if (e.closest('[data-cathc-zh-ui]')) continue;
    for (const a of ['title', 'placeholder', 'alt', 'aria-label']) {
      const v = e.getAttribute(a);
      if (!v || !/[A-Za-z]{2,}/.test(v)) continue;
      const rest = v.replace(KEEP, '').replace(/\{[A-Za-z0-9_ -]+\}/g, '');
      if (/[A-Za-z]{2,}/.test(rest) && !/^[IVX]{1,5}$/.test(rest.trim())) bad.push('[' + a + '] ' + v.slice(0, 180));
    }
  }
  return { bad, allCount: all.length, title: document.title,
    api: window.__cathcZH ? { version: window.__cathcZH.version, lang: window.__cathcZH.lang,
      dictSize: window.__cathcZH.dictSize, bootAt: window.__cathcZH.bootAt } : null };
});

const clickText = (label, exact = false) => page.evaluate(([l, ex]) => {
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

const results = {};
await page.goto('https://www.cathc-idle.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(4000);
results.creation = await residualProbe();
await page.screenshot({ path: path.join(OUT, 'zh_01_creation.png') });

for (const l of ['关闭', '全部接受', '确认并继续']) {
  const r = await clickText(l, true);
  if (r) await page.waitForTimeout(350);
}
results.afterDialogs = await residualProbe();
await page.screenshot({ path: path.join(OUT, 'zh_02_creation_clean.png') });

// Distribute points and sign in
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
  await page.waitForTimeout(100);
}
await page.locator('input[placeholder]').first().fill('Hero');
await clickText('进入', true);
await page.waitForTimeout(3500);
results.intro = await residualProbe();
await page.screenshot({ path: path.join(OUT, 'zh_03_intro.png') });

// Skip intro typewriter by clicking center, then Begin My Legend
await page.mouse.click(720, 420);
await page.waitForTimeout(1800);
await clickText('开启我的传奇', true);
await page.waitForTimeout(1800);
results.main = await residualProbe();
await page.screenshot({ path: path.join(OUT, 'zh_04_main.png') });

// Open settings (Report) and check language switch injection
await clickText('报告', true);
await page.waitForTimeout(1000);
results.settings = await residualProbe();
results.settings.langSwitchInjected = await page.evaluate(() => !!document.querySelector('[data-cathc-zh-ui="lang"]'));
await page.screenshot({ path: path.join(OUT, 'zh_05_settings.png') });

// Toggle to English via Alt+L
await page.keyboard.press('Alt+L');
await page.waitForTimeout(2500);
results.english = await residualProbe();
results.english.cjkCount = await page.evaluate(() =>
  ((document.body.innerText || '').match(/[\u4e00-\u9fff]/g) || []).length);
await page.screenshot({ path: path.join(OUT, 'en_01_settings.png') });

results.errors = errors;
fs.writeFileSync(path.join(OUT, 'verify.json'), JSON.stringify(results, null, 2), 'utf8');
for (const [k, v] of Object.entries(results)) {
  if (v && typeof v === 'object' && 'bad' in v) {
    console.log(k, 'nodes', v.allCount, 'residual', v.bad.length, 'title', v.title,
      'langSwitch', v.langSwitchInjected, 'cjk', v.cjkCount, 'api', JSON.stringify(v.api));
    console.log('  sample', JSON.stringify(v.bad.slice(0, 8), null, 0).slice(0, 500));
  }
}
console.log('ERRORS', errors.length, errors.slice(0, 6));
await browser.close();
