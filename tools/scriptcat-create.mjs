#!/usr/bin/env node
/** 脚本猫首次创建脚本（仅用于首次上架；之后用 tools/scriptcat-sync.mjs 同步）。 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://scriptcat.org/api/v2';
const NAME = '卡塞尔放置（CathcIdle）简体中文汉化';
const SCRIPT_PATH = path.join(root, 'cathc-idle-zh.user.js');
const CONTENT_PATH = path.join(root, 'tools', 'scriptcat-content.md');

function readKeyFromSkill() {
  const doc = path.join(os.homedir(), '.workbuddy', 'skills', 'game-localization', 'references', 'scriptcat-publish.md');
  for (const c of [doc, 'C:/Users/Administrator/.workbuddy/skills/game-localization/references/scriptcat-publish.md']) {
    try {
      const raw = fs.readFileSync(c, 'utf8');
      const marker = '上传用 Key（API Key / PAT）：';
      const at = raw.indexOf(marker);
      const m = at >= 0 ? /^(sc_pat_[A-Za-z0-9_-]+)/.exec(raw.slice(at + marker.length).trimStart()) : null;
      if (m) return m[1];
    } catch (e) { /* try next */ }
  }
  return '';
}
const key = process.env.SCRIPT_CAT_KEY || readKeyFromSkill();
if (!key) { console.error('[scriptcat-create] 缺少 SCRIPT_CAT_KEY'); process.exit(1); }
const redact = s => String(s).replace(/sc_pat_[A-Za-z0-9_-]+/g, '[redacted]');

const code = fs.readFileSync(SCRIPT_PATH, 'utf8');
const content = fs.readFileSync(CONTENT_PATH, 'utf8');
const version = (/^\/\/ @version\s+(\d+\.\d+\.\d+)/m.exec(code) || [])[1];
if (!version) { console.error('[scriptcat-create] 找不到 @version'); process.exit(1); }

const fd = new FormData();
fd.set('name', NAME);
fd.set('code', code);       // 普通字段，不能是文件块
fd.set('content', content);
fd.set('type', '1');
fd.set('public', '1');
fd.set('unwell', '2');

try {
  const r = await fetch(API + '/scripts', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, accept: 'application/json' },
    body: fd,
  });
  console.log('create v' + version + ' -> HTTP ' + r.status + ' ' + redact(await r.text()));
} catch (e) {
  console.error('[scriptcat-create] ' + redact(e.message));
  process.exit(1);
}
