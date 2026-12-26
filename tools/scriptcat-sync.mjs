#!/usr/bin/env node
/**
 * 脚本猫同步脚本：比对远程版本，落后则 PUT 更新代码。
 * 凭据读取顺序：环境变量 SCRIPT_CAT_KEY -> 本机 game-localization Skill 发布手册。
 * 密钥绝不写入仓库或 .user.js；日志一律打码。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT_PATH = process.env.SCRIPT_PATH || path.join(root, 'cathc-idle-zh.user.js');
const CONTENT_PATH = process.env.CONTENT_PATH || path.join(root, 'tools', 'scriptcat-content.md');
const API = 'https://scriptcat.org/api/v2';
const ID = process.env.SCRIPT_CAT_ID || '__SCRIPT_CAT_ID__';

function readKeyFromSkill() {
  const doc = path.join(os.homedir(), '.workbuddy', 'skills', 'game-localization', 'references', 'scriptcat-publish.md');
  const candidates = [doc, 'C:/Users/Administrator/.workbuddy/skills/game-localization/references/scriptcat-publish.md'];
  for (const candidate of candidates) {
    try {
      const raw = fs.readFileSync(candidate, 'utf8');
      const marker = '上传用 Key（API Key / PAT）：';
      const at = raw.indexOf(marker);
      const m = at >= 0 ? /^(sc_pat_[A-Za-z0-9_-]+)/.exec(raw.slice(at + marker.length).trimStart()) : null;
      if (m) return m[1];
    } catch (e) { /* 文件不存在就试下一个候选 */ }
  }
  return '';
}
const key = process.env.SCRIPT_CAT_KEY || readKeyFromSkill();
if (!key) {
  console.error('[scriptcat-sync] 缺少 SCRIPT_CAT_KEY：环境变量未设置且 Skill 发布文档读不到固定 Key');
  process.exit(1);
}
if (!/^\d+$/.test(ID)) {
  console.error('[scriptcat-sync] 未配置脚本猫脚本 ID（请设置 SCRIPT_CAT_ID 或替换本文件的占位符）');
  process.exit(1);
}
const code = fs.readFileSync(SCRIPT_PATH, 'utf8');
const version = (/^\/\/ @version\s+(\d+\.\d+\.\d+)/m.exec(code) || [])[1];
if (!version) { console.error('[scriptcat-sync] 成品脚本找不到 @version'); process.exit(1); }

const redact = (s) => String(s).replace(/sc_pat_[A-Za-z0-9_-]+/g, '[redacted]');
const authHeaders = () => ({ Authorization: 'Bearer ' + key, accept: 'application/json' });

async function sync() {
  const endpoint = API + '/scripts/' + ID;
  const remoteRes = await fetch(endpoint, { headers: authHeaders() });
  if (!remoteRes.ok) {
    console.error('[scriptcat-sync] 读取远程脚本失败: HTTP ' + remoteRes.status);
    process.exitCode = 1;
    return;
  }
  const remote = await remoteRes.json();
  const remoteVersion = remote && remote.data && remote.data.script && remote.data.script.version;
  if (remoteVersion === version) {
    console.log('[scriptcat-sync] ScriptCat 已是 v' + version + '（id ' + ID + '），跳过');
    return;
  }
  const content = fs.readFileSync(CONTENT_PATH, 'utf8');
  const fd = new FormData();
  fd.set('code', code);
  fd.set('version', version);
  fd.set('content', content);
  fd.set('changelog', process.env.SCRIPT_CAT_CHANGELOG || ('v' + version + '：自动同步'));
  const res = await fetch(endpoint + '/code', { method: 'PUT', headers: authHeaders(), body: fd });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* 非 JSON 响应 */ }
  if (!res.ok || !data || data.code !== 0) {
    console.error('[scriptcat-sync] 发布失败: HTTP ' + res.status + ' ' +
      (data ? JSON.stringify({ code: data.code, msg: redact(data.msg) }) : redact(text.slice(0, 200))));
    if (text.includes('1800')) console.error('[scriptcat-sync] 命中频次限制：攒批发布或改用 GitHub Webhook 同步');
    process.exitCode = 1;
    return;
  }
  console.log('[scriptcat-sync] 已发布 v' + version + '（原 v' + remoteVersion + '）到脚本猫脚本 ' + ID);
}
sync().catch((e) => { console.error('[scriptcat-sync] ' + redact(e && e.message ? e.message : e)); process.exitCode = 1; });
