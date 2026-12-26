import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const html = `<!doctype html><html><head><title>CathcIdle</title></head><body>
<div id="affix1"><div class="flex">
  <div class="icon"><svg></svg></div><span>Attacks</span><span> can never miss and bypass Evasion.</span>
</div></div>
<div id="affix2"><div class="flex">
  <div class="icon"><svg></svg></div><span>Weight</span><span> over Burden limit instead </span>
  <div class="icon"><svg></svg></div><span>Defense Rating</span><span> and +1% </span>
  <div class="icon"><svg></svg></div><span>Stun Chance.</span>
</div></div>
<div id="attrs"><div>Strength</div><div>Dexterity</div><div>Constitution</div></div>
</body></html>`;

const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
const p = await b.newPage();
await p.route('http://127.0.0.1:9997/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await p.addInitScript(USERJS);
await p.goto('http://127.0.0.1:9997/', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(400);
console.log(JSON.stringify(await p.evaluate(() => ({
  affix1: document.getElementById('affix1').textContent,
  affix2: document.getElementById('affix2').textContent,
  attrs: [...document.getElementById('attrs').children].map(e => e.textContent),
  version: window.__cathcZH.version,
})), null, 2));
await b.close();
