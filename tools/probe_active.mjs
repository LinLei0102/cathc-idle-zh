import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const html = `<!doctype html><html><head><title>CathcIdle</title></head><body>
<div id="quest-tab"><span>Active</span><span>4/10</span></div>
<div id="buff"><span>Active</span></div>
<div id="quest-label">Active Quests</div>
<div id="tasks-label">Active Tasks</div>
</body></html>`;

const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
const p = await b.newPage();
await p.route('http://127.0.0.1:9998/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await p.addInitScript(USERJS);
await p.goto('http://127.0.0.1:9998/', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(400);
console.log(JSON.stringify(await p.evaluate(() => ({
  questTab: document.getElementById('quest-tab').textContent,
  buff: document.getElementById('buff').textContent,
  questLabel: document.getElementById('quest-label').textContent,
  tasksLabel: document.getElementById('tasks-label').textContent,
  version: window.__cathcZH.version,
})), null, 2));
await b.close();
