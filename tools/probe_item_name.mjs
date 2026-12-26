import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const html = `<!doctype html><html><head><title>CathcIdle</title></head><body>
<div id="slot" style="text-transform:uppercase;overflow:hidden;white-space:nowrap;width:90px">Simple Flute of Haste</div>
<div id="slotUpper">SIMPLE FLUTE OF HASTE</div>
<div id="slotPrefix">Mighty Simple Flute of Haste</div>
<div id="tooltip"><span>简易长笛</span><span>之急速</span></div>
</body></html>`;

const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
const p = await b.newPage();
await p.route('http://127.0.0.1:9998/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await p.addInitScript(USERJS);
await p.goto('http://127.0.0.1:9998/', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(400);
console.log(JSON.stringify(await p.evaluate(() => ({
  slot: document.getElementById('slot').textContent,
  slotUpper: document.getElementById('slotUpper').textContent,
  slotPrefix: document.getElementById('slotPrefix').textContent,
  tooltip: document.getElementById('tooltip').textContent,
  version: window.__cathcZH.version,
})), null, 2));
await b.close();
