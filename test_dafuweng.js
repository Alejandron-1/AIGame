/* =====================================================================
   数学大富翁期末复习（二年级）· 同步逻辑回归测试
   覆盖：地图结构 / 题库合法性 / 判定规则表 / 星星与胜利 / 排名
   回合全链路（掷骰-走路-落地-答题）由无头浏览器真实跑验收
   ===================================================================== */
'use strict';
const fs = require('fs');
const vm = require('vm');

const HTML = 'C:/Users/aa109/Desktop/AIGame/二年级/数学大富翁期末复习.html';
const OUT = 'C:/Users/aa109/Desktop/AIGame/test_dafuweng_result.txt';

let pass = 0, fail = 0;
const fails = [];
function ok(cond, name, extra) {
  if (cond) { pass++; }
  else { fail++; fails.push(name + (extra ? '  [' + extra + ']' : '')); console.log('FAIL ' + name + (extra ? '  ' + extra : '')); }
}

/* ---------------- DOM 桩 ---------------- */
const registry = new Map();
function mkEl(tag) {
  const el = {
    tagName: String(tag || 'div').toUpperCase(), _cls: new Set(), _children: [], _parent: null,
    _html: '', dataset: {}, _text: '', disabled: false, id: '', _ev: {},
    style: { _p: {}, setProperty(k, v) { this._p[k] = v; }, removeProperty() {} },
    classList: {
      add(...c) { c.forEach(x => el._cls.add(x)); }, remove(...c) { c.forEach(x => el._cls.delete(x)); },
      contains(c) { return el._cls.has(c); },
      toggle(c, force) { const on = force === undefined ? !el._cls.has(c) : !!force; if (on) el._cls.add(c); else el._cls.delete(c); return on; }
    },
    get className() { return [...el._cls].join(' '); },
    set className(v) { el._cls = new Set(String(v || '').split(/\s+/).filter(Boolean)); },
    get children() { return el._children; }, get parentNode() { return el._parent; },
    get parentElement() { return el._parent; },
    get textContent() { return el._text; }, set textContent(v) { el._text = String(v); },
    get innerHTML() { return el._html; },
    set innerHTML(v) { el._html = String(v); el._children = []; parseHTML(el, el._html); },
    appendChild(c) { c._parent = el; el._children.push(c); if (c.id) registry.set(c.id, c); return c; },
    prepend(c) { c._parent = el; el._children.unshift(c); return c; },
    removeChild(c) { const i = el._children.indexOf(c); if (i >= 0) el._children.splice(i, 1); },
    remove() { if (el._parent) el._parent.removeChild(el); if (el.id) registry.delete(el.id); },
    setAttribute(k, v) { if (k === 'class') el.className = v; else if (k === 'id') { el.id = v; registry.set(v, el); } else el.dataset[k.replace(/^data-/, '')] = v; },
    addEventListener(t, fn) { (el._ev[t] = el._ev[t] || []).push(fn); }, removeEventListener() {},
    querySelector(sel) { return queryAll(el, sel)[0] || null; },
    querySelectorAll(sel) { return queryAll(el, sel); },
    click() { (el._ev.click || []).forEach(fn => fn({ target: el, stopPropagation() {} })); },
    getBoundingClientRect() { return { left: 0, top: 0, width: 800, height: 400 }; }
  };
  return el;
}
function parseHTML(root, html) {
  const re = /<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g;
  let m, stack = [root], textBuf = '', last = 0;
  const flush = () => { if (textBuf.trim() && stack.length) stack[stack.length - 1]._text += textBuf.trim(); textBuf = ''; };
  while ((m = re.exec(html))) {
    const txt = html.slice(last, m.index);
    if (txt && txt.trim()) textBuf += txt.trim();
    last = re.lastIndex; flush();
    const closing = m[1] === '/', tag = m[2], attrs = m[3] || '';
    if (closing) { if (stack.length > 1) stack.pop(); continue; }
    const child = mkEl(tag);
    const cm = attrs.match(/class="([^"]*)"/); if (cm) child.className = cm[1];
    const im = attrs.match(/id="([^"]*)"/); if (im) { child.id = im[1]; registry.set(im[1], child); }
    [...attrs.matchAll(/data-([\w-]+)="([^"]*)"/g)].forEach(d => { child.dataset[d[1]] = d[2]; });
    if (/\bdisabled\b/.test(attrs)) child.disabled = true;
    stack[stack.length - 1].appendChild(child);
    if (!m[4] && !/^(br|img|input|hr|meta|link|circle|ellipse|line|path|polygon|rect|stop|use)$/i.test(tag)) stack.push(child);
  }
  const tail = html.slice(last);
  if (tail && tail.trim()) textBuf += tail.trim();
  flush();
}
function matches(el, sel) {
  sel = sel.trim(); if (!sel) return false;
  const re = /([.#]?)([^.#]+)/g; let m;
  while ((m = re.exec(sel))) {
    const mark = m[1], name = m[2];
    if (mark === '.') { if (!el._cls.has(name)) return false; }
    else if (mark === '#') { if (el.id !== name) return false; }
    else { if (el.tagName !== name.toUpperCase()) return false; }
  }
  return true;
}
function queryAll(root, selector) {
  const parts = selector.split(',').map(s => s.trim()).filter(Boolean);
  const out = [];
  const walk = (n) => { n._children.forEach(c => { if (parts.some(p => matches(c, p))) out.push(c); walk(c); }); };
  walk(root); return out;
}
const doc = {
  documentElement: mkEl('html'), body: mkEl('body'), head: mkEl('head'), fullscreenElement: undefined, _keyHandlers: [],
  getElementById(id) {
    if (registry.has(id)) return registry.get(id);
    const find = (root) => { if (root.id === id) return root; for (const c of root._children) { const f = find(c); if (f) return f; } return null; };
    const found = find(doc.body) || find(doc.documentElement);
    if (found) { registry.set(id, found); return found; }
    const e = mkEl('div'); e.id = id; registry.set(id, e); return e;
  },
  createElement(t) { return mkEl(t); },
  addEventListener(t, fn) { if (t === 'keydown') doc._keyHandlers.push(fn); }
};
const windowStub = {
  document: doc, addEventListener() {}, AudioContext: undefined, speechSynthesis: undefined,
  prompt: () => 3,
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} }
};
const sandbox = {
  console, document: doc, window: windowStub, navigator: { userAgent: 'node' },
  location: { search: '' }, URLSearchParams, innerWidth: 1920, innerHeight: 1080, alert: () => {},
  setTimeout(fn) { if (typeof fn === "function") { try { fn(); } catch (e) {} } return 0; }, clearTimeout() {}, setInterval(fn) { if (typeof fn === "function") { try { fn(); } catch (e) {} } return 0; }, clearInterval() {},
  requestAnimationFrame() { return 0; },
  performance: { now: () => Date.now() }, Date,
  Math, JSON, Number, String, Array, Object, Boolean, RegExp, Error
};
sandbox.globalThis = sandbox; sandbox.self = sandbox;
sandbox.window.THREE = undefined;

const code = fs.readFileSync(HTML, 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];

const TEST = `
const T = window.__T;
const S = T.S;
const $ = id => document.getElementById(id);

/* 1. 地图结构与防歧义画法 */
__okT(T.MAP.length === 40, '1 地图 40 格', String(T.MAP.length));
const cnt = {};
T.MAP.forEach(t => cnt[t.type] = (cnt[t.type] || 0) + 1);
__okT(cnt.g === 1 && cnt.q === 24 && cnt.q2 === 3 && cnt.c === 3 && cnt.s === 3 && cnt.t === 2 && cnt.b === 2 && cnt.z === 2,
  '1 格子类型分布正确', JSON.stringify(cnt));

/* 2. 题库抽样合法性 */
{
  let bad = 0;
  for (let i = 0; i < 80; i++) {
    const q = T.drawQuestion();
    if (q.ch) {
      if (!Array.isArray(q.ch) || !q.ch.includes(q.a) || new Set(q.ch).size !== q.ch.length) bad++;
    } else {
      if (!/^-?\\d+$/.test(String(q.a))) bad++;
      if (!(Number(q.a) >= 0 && Number(q.a) <= 10000)) bad++;
    }
    if (!q.t || !q.cat || !(q.lv >= 1 && q.lv <= 3)) bad++;
  }
  __okT(bad === 0, '2 题库抽样 80 题全部合法', String(bad));
}

/* 3. 开局（同步部分） */
T.startGame();
__okT(S.phase === 'run' && S.teams.length === S.teamN, '3 开局队伍数正确');
__okT(S.teams.every(t => t.gold === 0 && t.stars === 0 && t.pos === 0), '3 初始金币星星位置为 0');
__okT($('hud')._html.indexOf('红队') >= 0, '3 HUD 渲染');

/* 4. 判定规则表（与需求文档 20 号一致） */
{
  const qa = { kind:'add', arity:2, op:'+', nums:[2,3], res:5 };
  __okT(T.eqJudge(qa, {n0:2,n1:3,res:5}, ['+']).ok === true, '4 加法判对');
  __okT(T.eqJudge(qa, {n0:2,n1:3,res:5}, ['-']).ok === false, '4 运算符错判错');
  __okT(T.eqJudge(qa, {n0:2,n1:3,res:6}, ['+']).ok === false, '4 结果错判错');
  const qp = { kind:'part', arity:2, op:'-', nums:[8,3], res:5 };
  __okT(T.eqJudge(qp, {n0:8,n1:3,res:5}, ['-']).ok === true, '4 part 标准减法对');
  __okT(T.eqJudge(qp, {n0:5,n1:3,res:8}, ['+']).ok === true, '4 part 想加算减对（宽容）');
  __okT(T.eqJudge(qp, {n0:3,n1:5,res:8}, ['+']).ok === true, '4 part 交换加数也对');
  __okT(T.eqJudge(qp, {n0:8,n1:3,res:8}, ['+']).ok === false, '4 part 抄总数判错');
  const q3 = { kind:'add3', arity:3, op:'+', nums:[2,2,2], res:6 };
  __okT(T.eqJudge(q3, {n0:2,n1:2,n2:2,res:6}, ['+','+']).ok === true, '4 连加判对');
  __okT(T.eqJudge(q3, {n0:2,n1:2,n2:2,res:6}, ['+','-']).ok === false, '4 连加混减判错');
  const qs = { kind:'sub3', arity:3, op:'-', nums:[10,3,2], res:5 };
  __okT(T.eqJudge(qs, {n0:10,n1:3,n2:2,res:5}, ['-','-']).ok === true, '4 连减判对');
  __okT(T.eqJudge(qs, {n0:10,n1:3,n2:2,res:5}, ['-','+']).ok === false, '4 连减混加判错');
}

/* 5. 星星与胜利 */
{
  const t = S.teams[0];
  T.giveStar(t, '测试');
  T.giveStar(t, '测试');
  __okT(t.stars === 2 && S.phase === 'run', '5 两颗星未结束');
  T.giveStar(t, '测试');
  __okT(t.stars === 3 && S.phase === 'over', '5 集齐 3 星获胜');
  __okT($('winnerBig')._text.indexOf('红队') >= 0, '5 红队获胜标语');
}

/* 6. 时间到 → 星多者胜 */
T.startGame();
S.teams[0].stars = 1; S.teams[1].stars = 2;
T.endGame(null, '时间到');
__okT(S.phase === 'over', '6 时间到结算');
__okT($('winnerBig')._text.indexOf('蓝队') >= 0, '6 星多者蓝队胜');
`;

sandbox.__okT = (cond, name, extra) => ok(!!cond, name, extra);

vm.createContext(sandbox);
let err = null;
try {
  vm.runInContext(code + '\n;(function(){\n' + TEST + '\n})();', sandbox, { filename: 'game.js' });
} catch (e) {
  err = e;
  console.log('脚本异常: ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join('\n') : e));
}

const lines = [];
lines.push('数学大富翁期末复习 逻辑回归：' + pass + ' 通过 / ' + fail + ' 失败');
if (err) lines.push('脚本异常: ' + err.message);
fails.forEach(f => lines.push('  FAIL ' + f));
lines.push('');
const report = lines.join('\n');
console.log(report);
fs.writeFileSync(OUT, report + '\n', 'utf8');
process.exit(fail || err ? 1 : 0);
