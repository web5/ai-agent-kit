#!/usr/bin/env node
// 通用多状态 UI 一致性检查：状态高度 / 组内锚点位置 / 控件尺寸 / 聚焦线 / 禁用提示 / 禁动画锚点 / 移动端 / 标签来源。
// 仅依赖 config 里的选择器与预期值，不绑定具体页面；多状态原型需提供一个全局 show(id) 切换函数（可用 checks.show 改名）。
//
// 用法：node skills/ux-prototype-designer/scripts/check-ui-consistency.mjs <config.json> [--html <file>]
// 依赖：Playwright。可 require('playwright') 时直接用；否则设置 PLAYWRIGHT_MODULE=/path/to/node_modules/playwright。
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const require = createRequire(import.meta.url);
const loadPlaywright = () => {
  const candidates = [process.env.PLAYWRIGHT_MODULE, 'playwright', path.join(process.cwd(), 'node_modules/playwright')].filter(Boolean);
  for (const id of candidates) {
    try { return require(id); } catch { /* next */ }
  }
  throw new Error("Playwright 未找到；请设置 PLAYWRIGHT_MODULE（例：PLAYWRIGHT_MODULE=/path/to/node_modules/playwright）");
};

const configPath = process.argv[2];
if (!configPath) {
  console.error('用法: node check-ui-consistency.mjs <config.json> [--html <file>]');
  process.exit(2);
}
const configAbs = path.resolve(configPath);
const spec = JSON.parse(fs.readFileSync(configAbs, 'utf8'));
const checks = spec.checks || spec;
const htmlArgIndex = process.argv.indexOf('--html');
const html = htmlArgIndex > -1 ? path.resolve(process.argv[htmlArgIndex + 1]) : path.resolve(path.dirname(configAbs), checks.html);
const url = 'file://' + html;
const near = (a, b, t = 1) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= t;
const passed = [];
const failed = [];
const ok = (name, cond, detail = '') => {
  if (cond) passed.push(name);
  else failed.push(`${name}${detail ? ' — ' + detail : ''}`);
};

const { chromium } = loadPlaywright();

(async () => {
  const browser = await chromium.launch({ headless: true });
  const desktopViewport = spec.viewports?.desktop || { width: 1280, height: 900 };
  const ctx = await browser.newContext({ viewport: desktopViewport });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const showName = checks.show || 'show';
  const show = (id) => page.evaluate(({ fn, id }) => window[fn](id), { fn: showName, id });
  const states = checks.states || [];
  const sel = checks.selectors || {};
  const expect = checks.expect || {};
  const settle = checks.settleMs || 350;
  const metrics = {};
  for (const id of states) {
    await show(id);
    await page.waitForTimeout(settle);
    metrics[id] = await page.evaluate(({ sel }) => {
      const screen = document.querySelector(sel.screen + '.active') || document.querySelector(sel.screen);
      const rect = (el) => el ? { x: +el.getBoundingClientRect().x.toFixed(1), y: +el.getBoundingClientRect().y.toFixed(1), w: +el.getBoundingClientRect().width.toFixed(1), h: +el.getBoundingClientRect().height.toFixed(1) } : null;
      const q = (s) => screen && s ? screen.querySelector(s) : null;
      const primary = q(sel.primary);
      const link = q(sel.link);
      const anchor = q(sel.anchor);
      const size = q(sel.size);
      return {
        containerH: sel.container ? +document.querySelector(sel.container).getBoundingClientRect().height.toFixed(1) : null,
        screen: rect(screen), primary: rect(primary), link: rect(link),
        linkGap: primary && link ? +(link.getBoundingClientRect().y - primary.getBoundingClientRect().bottom).toFixed(1) : null,
        anchor: rect(anchor),
        anchorAria: anchor ? (anchor.getAttribute('aria-label') || '').length : 0,
        anchorInScreen: anchor && screen ? anchor.offsetParent === screen : null,
        size: rect(size),
        forbidden: (sel.forbidden || []).reduce((n, s) => n + document.querySelectorAll(s).length, 0),
        anchors: Object.fromEntries([...document.querySelectorAll('[data-check-anchor]')].map((el) => [el.getAttribute('data-check-anchor'), +el.getBoundingClientRect().y.toFixed(1)])),
        // 允许按选择器读取任意锚点（组定义里用 selector）
        anchorTops: (window.__checkSelectors || []).map((s) => { const el = document.querySelector(s); return el ? +el.getBoundingClientRect().y.toFixed(1) : null; }),
      };
    }, { sel });
    // group 里的任意选择器单独测量
    if (expect.groups) {
      metrics[id].groupTops = {};
      for (const g of expect.groups) {
        if (!g.ids.includes(id)) continue;
        for (const a of g.anchors) metrics[id].groupTops[a.selector] = await page.evaluate((selector) => { const el = document.querySelector('.screen.active ' + selector) || document.querySelector(selector); return el ? +el.getBoundingClientRect().y.toFixed(1) : null; }, a.selector);
      }
    }
  }

  if (expect.containerHeight != null) {
    for (const id of states) ok(`容器高度 ${expect.containerHeight}（${id}）`, near(metrics[id].containerH, expect.containerHeight), `实际 ${metrics[id].containerH}`);
  }
  for (const g of expect.groups || []) {
    for (const a of g.anchors) {
      for (const id of g.ids) {
        ok(`锚点 ${a.selector} 顶 = ${a.top}（${id}）`, near(metrics[id].groupTops?.[a.selector], a.top), `实际 ${metrics[id].groupTops?.[a.selector]}`);
      }
    }
  }
  for (const id of states) {
    if (expect.anchorSize != null && metrics[id].anchor) ok(`锚点尺寸 ${expect.anchorSize}（${id}）`, near(metrics[id].anchor.w, expect.anchorSize) && near(metrics[id].anchor.h, expect.anchorSize), `${metrics[id].anchor.w}×${metrics[id].anchor.h}`);
    if (expect.anchorAria) ok(`锚点 aria-label（${id}）`, metrics[id].anchorAria > 0 || !metrics[id].anchor);
    if (expect.anchorInScreen && metrics[id].anchor) ok(`锚点锚定在 state（${id}）`, metrics[id].anchorInScreen === true);
  }
  if (expect.switchGap != null) {
    for (const id of expect.switchStates || states) {
      if (metrics[id]?.linkGap != null) ok(`切换链接距主按钮 ${expect.switchGap}（${id}）`, near(metrics[id].linkGap, expect.switchGap, 1.2), `实际 ${metrics[id].linkGap}`);
    }
  }
  if (expect.size) {
    for (const id of states) {
      if (metrics[id].size) ok(`尺寸 ${expect.size.width}×${expect.size.height}（${id}）`, near(metrics[id].size.w, expect.size.width) && near(metrics[id].size.h, expect.size.height), `${metrics[id].size.w}×${metrics[id].size.h}`);
    }
  }
  if (expect.forbiddenCount != null) {
    for (const id of states) ok(`禁用元素数为 ${expect.forbiddenCount}（${id}）`, metrics[id].forbidden === expect.forbiddenCount, `实际 ${metrics[id].forbidden}`);
  }

  if (expect.focus) {
    const f = expect.focus;
    await page.evaluate(({ fn, st }) => window[fn](st), { fn: showName, st: expect.focus.state || 'login-phone' }).catch(() => {});
    await page.waitForTimeout(settle);
    if (f.field) {
      await page.focus(f.field);
      await page.waitForTimeout(450);
      const got = await page.evaluate(({ lineSel, brandVar }) => {
        const el = document.querySelector(lineSel);
        const cs = getComputedStyle(el);
        const probe = document.createElement('span');
        probe.style.color = `var(${brandVar})`;
        document.body.appendChild(probe);
        const brand = getComputedStyle(probe).color;
        probe.remove();
        return { width: cs.borderBottomWidth, color: cs.borderBottomColor, shadow: cs.boxShadow, brand };
      }, { lineSel: sel.focusLine, brandVar: f.brandVar || '--brand' });
      ok(`聚焦线宽 ${f.borderWidthPx}px`, got.width === `${f.borderWidthPx}px`, `实际 ${got.width}`);
      ok('聚焦线品牌色', got.color === got.brand, `${got.color} vs ${got.brand}`);
      if (f.noBoxShadow) ok('聚焦无叠加阴影', got.shadow === 'none', got.shadow);
    }
  }

  if (expect.animation) {
    await show(expect.animation.state);
    await page.waitForTimeout(settle);
    await page.addStyleTag({ content: '*{animation:none !important}' });
    await page.waitForTimeout(120);
    const top = await page.evaluate(({ selector }) => { const el = document.querySelector('.screen.active ' + selector) || document.querySelector(selector); return el ? +el.getBoundingClientRect().y.toFixed(1) : null; }, { selector: sel.anchor });
    ok('禁用动画后锚点位置不变', near(top, expect.animation.anchorTop), `实际 ${top}`);
  }

  if (expect.label) {
    for (const rel of expect.label.files || []) {
      const p = path.resolve(path.dirname(configAbs), rel);
      if (!fs.existsSync(p)) { ok(`标签来源存在（${rel}）`, false, '文件不存在'); continue; }
      const src = fs.readFileSync(p, 'utf8');
      for (const token of expect.label.mustInclude || []) {
        ok(`标签来源固定（${rel} 含 ${token}）`, src.includes(token));
      }
    }
  }
  await ctx.close();

  if (expect.mobile) {
    const mctx = await browser.newContext({ viewport: spec.viewports?.mobile || { width: 390, height: 844 } });
    const mp = await mctx.newPage();
    await mp.goto(url, { waitUntil: 'load' });
    await mp.waitForTimeout(500);
    const m = await mp.evaluate(({ anchorSel }) => {
      const el = document.querySelector(anchorSel);
      return { display: el ? getComputedStyle(el).display : null, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth };
    }, { anchorSel: expect.mobile.anchorSelector || sel.anchor });
    if (expect.mobile.anchorHidden) ok('移动端隐藏锚点入口', m.display === 'none', m.display);
    if (expect.mobile.noHorizontalOverflow) ok('移动端无横向溢出', m.scrollW <= m.innerW + 1, `${m.scrollW}/${m.innerW}`);
    await mctx.close();
  }

  await browser.close();
  console.log(`PASS ${passed.length} · FAIL ${failed.length}`);
  if (failed.length) {
    console.log('FAILED:');
    for (const f of failed) console.log(' -', f);
    process.exit(1);
  }
  console.log('ALL PASS');
})().catch((e) => { console.error('CHECK ERROR:', e.message); process.exit(1); });
