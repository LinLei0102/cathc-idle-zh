import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const html = `<!doctype html><html><head><title>CathcIdle</title></head><body>
<div id="lastSync"><span>Last Sync: </span><span>13m ago</span></div>
<div id="buyback" style="text-transform:uppercase"><span>1h 47m left</span></div>
<div id="buyback2">1h 53m left</div>
<div id="dungeon">Dungeon Cooldown (2m 30s remaining)</div>
</body></html>`;

const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
const p = await b.newPage();
await p.route('http://127.0.0.1:9999/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await p.addInitScript(USERJS);
await p.goto('http://127.0.0.1:9999/', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(400);
console.log(JSON.stringify(await p.evaluate(() => ({
  lastSync: document.getElementById('lastSync').textContent,
  buyback: document.getElementById('buyback').textContent,
  buyback2: document.getElementById('buyback2').textContent,
  dungeon: document.getElementById('dungeon').textContent,
  version: window.__cathcZH.version,
})), null, 2));
await b.close();
