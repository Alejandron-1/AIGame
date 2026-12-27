/* =====================================================================
   数学大富翁-数与代数 · 我的世界版 同步逻辑回归测试
   覆盖：方块地图结构 / 课件 15 页题库忠实性 / 页序翻题 / 对错判定加分 /
        无键盘无计时 / 15 页答完自然结算
   ===================================================================== */
'use strict';
const fs = require('fs');
const vm = require('vm');

const HTML = 'C:/Users/aa109/Desktop/AIGame/小学一年级/数学大富翁-数与代数暖色版.html';
const OUT = 'C:/Users/aa109/Desktop/AIGame/test_dafuweng_nuan_result.txt';

let pass = 0, fail = 0;
const fails = [];
function ok(cond, name, extra) {
  if (cond) { pass++; }
  else { fail++; fails.push(name + (extra ? '  [' + extra + ']' : '')); console.log('FAIL ' + name + (extra ? '  ' + extra : '')); }
}

/* ---------------- DOM 桩（与 test_dafuweng.js 同款） ---------------- */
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
  documentElement: mkEl('html'), body: mkEl('body'), head: mkEl('head'), fullscreenElement: undefined,
  getElementById(id) {
    if (registry.has(id)) return registry.get(id);
    const find = (root) => { if (root.id === id) return root; for (const c of root._children) { const f = find(c); if (f) return f; } return null; };
    const found = find(doc.body) || find(doc.documentElement);
    if (found) { registry.set(id, found); return found; }
    const e = mkEl('div'); e.id = id; registry.set(id, e); return e;
  },
  createElement(t) { return mkEl(t); },
  addEventListener() {}
};
const windowStub = {
  document: doc, addEventListener() {}, AudioContext: undefined,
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
sandbox.__okT = (cond, name, extra) => ok(!!cond, name, extra);

vm.createContext(sandbox);
let err = null;
try {
  const code = fs.readFileSync(HTML, 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
  const TEST = `
const T = window.__T;
const $ = id => document.getElementById(id);

/* 1. 方块地图结构 */
__okT(T.MAP.length === 40, '1 地图 40 格', String(T.MAP.length));
__okT([0,10,20,30].every(i => T.MAP[i].block === 'gold'), '1b 四角为金块',
  [0,10,20,30].map(i => T.MAP[i].block).join(','));
__okT(T.MAP.every(t => t.block === 'gold' || ['grass','dirt','sand','planks','cobble','log','lapis','brick'].includes(t.block)), '1c 方块类型合法');
const gc = [T.gridOf(0), T.gridOf(10), T.gridOf(20), T.gridOf(30), T.gridOf(5), T.gridOf(39)];
__okT(gc[0].gx === 10 && gc[0].gy === 10 && gc[1].gx === 0 && gc[1].gy === 10 &&
  gc[2].gx === 0 && gc[2].gy === 0 && gc[3].gx === 10 && gc[3].gy === 0 &&
  gc[4].gx === 5 && gc[4].gy === 10 && gc[5].gx === 10 && gc[5].gy === 9,
  '1d 网格坐标(右下角起点顺时针)', JSON.stringify(gc));
__okT(T.edgeOf(T.MAP[0]) === 'C' && T.edgeOf(T.MAP[5]) === 'S' && T.edgeOf(T.MAP[15]) === 'W' &&
  T.edgeOf(T.MAP[25]) === 'N' && T.edgeOf(T.MAP[35]) === 'E', '1e 边条方位正确');

/* 2. 课件 15 页题库（忠实页序） */
const P = T.PAGES;
__okT(P.length === 15, '2 课件 15 页', String(P.length));
const cnts = P.map(pg => pg.qs.length).join(',');
__okT(cnts === '3,2,2,3,1,1,1,2,2,2,1,1,4,12,1', '2b 每页题数与课件一致', cnts);
__okT(P.every(pg => pg.ref && pg.ref.length), '2c 每页都有老师参考答案');
__okT(P[0].qs[0].indexOf('8 ○ 10') >= 0 && P[0].qs[1].indexOf('6 ○ 6') >= 0 && P[0].qs[2].indexOf('9 ○ 3') >= 0, '2d 第1页三道比大小');
__okT(P[3].qs[0] === '0 + 7 = ?' && P[3].qs[1] === '9 − 4 = ?' && P[3].qs[2] === '10 − 3 + 1 = ?', '2e 第4页三道口算');
__okT(P[4].qs[0].indexOf('10 只小鸟飞走 3 只') >= 0 && P[4].vis.indexOf('🐦') >= 0, '2f 第5页小鸟应用题+图示');
__okT(P[7].qs[0].indexOf('5、□、7') >= 0 && P[7].qs[1].indexOf('10、8、□') >= 0, '2g 第8页毛毛虫');
__okT(P[11].qs[0].indexOf('连一连') >= 0 && P[11].qs[0].indexOf('2＋8') >= 0, '2h 第12页连线');
__okT(P[12].qs.length === 4 && P[12].qs[0].indexOf('1 ＜ □') >= 0, '2i 第13页填一填4题');
__okT(P[13].qs.length === 12 && P[13].qs[0] === '6＋2＝' && P[13].qs[11] === '1＋9＝', '2j 第14页12道口算');
__okT(P[14].qs[0].indexOf('小女孩喂鸟') >= 0, '2k 第15页看图提问');

/* 3. 人物与开局 */
T.startGame();
__okT(T.S.phase === 'run' && T.S.teams.length === 4 && T.S.page === 0, '3 开局 4 队从第 1 页开始');
__okT(T.CHARS.length === 4 && ['steve','villager','alex','creeper'].every(k => T.CHARS.some(c => c.kind === k)), '3b 四款我的世界人物');

/* 4. 翻页答题：对/错判定（无键盘无计时） */
T.askPage(T.S.teams[0]);
__okT($('quiz').classList.contains('show'), '4a 翻开答题面板');
__okT($('qPg').textContent.indexOf('第 1 / 15 页') >= 0, '4b 页码=第1页', $('qPg').textContent);
__okT($('qPages').querySelectorAll('.qp').length === 3, '4c 第1页展示全部3题');
__okT($('qRef').textContent.indexOf('8＜10') >= 0, '4d 老师参考答案显示');
__okT(!$('qPages').querySelector('button'), '4e 题目区无按钮/键盘');
$('jBad').onclick();
__okT(T.S.teams[0].score === 0 && T.S.page === 1, '4f 判错不加分、翻到第2页',
  'score=' + T.S.teams[0].score + ' page=' + T.S.page);
T.askPage(T.S.teams[1]);
$('jGood').onclick();
__okT(T.S.teams[1].score === 1 && T.S.page === 2, '4g 判对+1分、翻到第3页',
  'score=' + T.S.teams[1].score + ' page=' + T.S.page);
__okT(T.S.teams[0].pos === 0 && T.S.teams[1].pos === 0, '4h 判定不移动棋子（掷骰才移动）');

/* 5. 15 页答完自然结算 */
T.S.phase = 'run'; T.S.page = 14;
T.askPage(T.S.teams[2]);
__okT($('qPg').textContent.indexOf('第 15 / 15 页') >= 0, '5a 最后一页页码');
$('jGood').onclick();
__okT(T.S.teams[2].score === 1 && T.S.phase === 'over', '5b 答完第15页自动结算');
__okT($('winnerBig').textContent.length > 1, '5c 胜者展示', $('winnerBig').textContent);
`;
  vm.runInContext(code + '\n;(function(){\n' + TEST + '\n})();', sandbox, { filename: 'game.js' });
} catch (e) {
  err = e;
  console.log('脚本异常: ' + (e && e.stack ? e.stack.split('\n').slice(0, 6).join('\n') : e));
}

const lines = [];
lines.push('数学大富翁-数与代数(我的世界版) 逻辑回归：' + pass + ' 通过 / ' + fail + ' 失败');
if (err) lines.push('脚本异常: ' + err.message);
fails.forEach(f => lines.push('  FAIL ' + f));
lines.push('');
const report = lines.join('\n');
console.log(report);
fs.writeFileSync(OUT, report + '\n', 'utf8');
process.exit(fail || err ? 1 : 0);
