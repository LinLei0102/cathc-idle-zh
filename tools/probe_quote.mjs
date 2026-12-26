import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const USERJS = fs.readFileSync(path.join(ROOT, '卡塞尔放置-简中汉化.user.js'), 'utf8');
const S = '"He hammers away at hot iron. Good for sturdy weapons and heavy armor."';

const html = `<!doctype html><html><head><title>CathcIdle</title></head><body>
<div id="plain">${S}</div>
<div id="padded-quote"> ${S} </div>
<div id="padded-decor"> ◆Garviwg </div>
<div id="nl">"He hammers away at hot iron.\nGood for sturdy weapons and heavy armor."</div>
<div id="nbsp">"He hammers away at hot&nbsp;iron. Good for sturdy weapons and heavy armor."</div>
<div id="zw">"He hammers away at hot\u200Biron. Good for sturdy weapons and heavy armor."</div>
<div id="span">"He hammers away at <span>hot iron.</span> Good for sturdy weapons and heavy armor."</div>
<div id="pre" style="white-space:pre-wrap">"He hammers away at hot iron.\nGood for sturdy weapons and heavy armor."</div>
<div data-cathc-zh-ui="1"><div id="ui">${S}</div></div>
<div id="attr" title="${S}">title-only</div>
</body></html>`;

const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
const p = await b.newPage();
await p.route('http://127.0.0.1:9999/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await p.addInitScript(USERJS);
await p.goto('http://127.0.0.1:9999/', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(500);
const res = await p.evaluate(() => {
  const out = {};
  for (const id of ['plain', 'padded-quote', 'padded-decor', 'nl', 'nbsp', 'zw', 'span', 'pre', 'ui']) {
    const e = document.getElementById(id);
    out[id] = e.textContent;
  }
  out.attr = document.getElementById('attr').getAttribute('title');
  out.version = window.__cathcZH.version;
  return out;
});
console.log(JSON.stringify(res, null, 2));
await b.close();
