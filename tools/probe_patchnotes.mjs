import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const html = `<!doctype html><html><head><title>CathcIdle</title></head><body>
<div id="p1"><p>Added the <strong>Riposte</strong> keystone: parrying an attack immediately triggers a main-hand counterattack using normal weapon damage that can critically strike, does not reset your attack timer, and cannot be parried.</p></div>
<div id="p2"><ul><li>Removed the <strong>Auto-Advance</strong> and <strong>Auto-Continue</strong> fighting automation options.</li></ul></div>
<div id="p3"><p>Next Sync: 27:42</p></div>
<div id="p4"><p>If you choose to link or sign in with Google, CathcIdle only uses your basic email and profile via Firebase Authentication to secure and restore your cloud save across devices. Google user data is never sold or shared with third parties.</p></div>
<div id="p5"><p><strong>Void Enchanted</strong> gear.</p></div>
</body></html>`;

const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
const p = await b.newPage();
await p.route('http://127.0.0.1:9996/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await p.addInitScript(USERJS);
await p.goto('http://127.0.0.1:9996/', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(400);
console.log(JSON.stringify(await p.evaluate(() => ({
  p1: document.querySelector('#p1 p').textContent,
  p2: document.querySelector('#p2 li').textContent,
  p3: document.querySelector('#p3 p').textContent,
  p4: document.querySelector('#p4 p').textContent,
  p5: document.querySelector('#p5 p').textContent,
  version: window.__cathcZH.version,
})), null, 2));
await b.close();
