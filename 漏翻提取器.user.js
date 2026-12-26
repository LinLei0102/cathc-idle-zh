// ==UserScript==
// @name         卡塞尔放置 - 漏翻提取器
// @namespace    https://www.cathc-idle.com/
// @version      0.3.8.49
// @description  扫描卡塞尔放置当前界面残留英文，便于反馈给汉化维护者
// @author       WorkBuddy 汉化组
// @match        https://www.cathc-idle.com/*
// @match        https://cathc-idle.com/*
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';
  const KEEP = /(?:Google|Discord|Reddit|Beta v0\.3\.8|\[PROD\]|Ctrl\+|Alt\+|Shift\+|Tailwind v4|Game-Icons\.net|Firefox|Chrome|Edge|IP|ID|ALT|URL|UID|NPC|\[Space\]|Mozilla\/5\.0)/gi;

  function scan() {
    const skip = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };
    const out = new Set();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    let n;
    while ((n = w.nextNode())) {
      let el = n.parentElement, bad = false;
      while (el) { if (skip[el.tagName] || el.hasAttribute('data-cathc-zh-ui')) { bad = true; break; } el = el.parentElement; }
      if (bad) continue;
      const t = (n.nodeValue || '').trim();
      if (!t || !/[A-Za-z]{2,}/.test(t)) continue;
      const rest = t.replace(KEEP, '').replace(/\{[A-Za-z0-9_ -]+\}/g, '');
      if (/[A-Za-z]{2,}/.test(rest) && !/^[IVX]{1,5}$/.test(rest.trim())) out.add(t.slice(0, 300));
    }
    for (const e of document.querySelectorAll('[title],[placeholder],[alt],[aria-label]')) {
      if (e.closest('[data-cathc-zh-ui]')) continue;
      for (const a of ['title', 'placeholder', 'alt', 'aria-label']) {
        const v = e.getAttribute(a);
        if (!v || !/[A-Za-z]{2,}/.test(v)) continue;
        const rest = v.replace(KEEP, '');
        if (/[A-Za-z]{2,}/.test(rest) && !/^[IVX]{1,5}$/.test(rest.trim())) out.add('[' + a + '] ' + v.slice(0, 300));
      }
    }
    return [...out].sort();
  }

  function report() {
    const list = scan();
    console.log('[卡塞尔放置漏翻] 共 ' + list.length + ' 条：\n' + list.join('\n'));
    if (typeof GM_setClipboard === 'function' && list.length) {
      GM_setClipboard(list.join('\n'), 'text');
      console.log('[卡塞尔放置漏翻] 已复制到剪贴板');
    }
    return list;
  }
  window.__cathcMissingZh = report;
  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('扫描当前界面漏翻并复制', report);
  }
})();
