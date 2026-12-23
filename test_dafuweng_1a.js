/* =====================================================================
   数学大富翁-数与代数（一年级上）· 同步逻辑回归测试
   覆盖：地图结构 / 题型格映射（跳到加法格出加法题）/ 课件题库忠实性 /
        生成器合法性（无负数、≤10）/ 落地出题徽章 / 星星胜利
   3D 与回合全链路由无头浏览器真实跑验收
   ===================================================================== */
'use strict';
const fs = require('fs');
const vm = require('vm');

const HTML = 'C:/Users/aa109/Desktop/AIGame/小学一年级/数学大富翁-数与代数.html';
const ENG = 'C:/Users/aa109/Desktop/AIGame/小学一年级/出题引擎.js';
const OUT = 'C:/Users/aa109/Desktop/AIGame/test_dafuweng_1a_result.txt';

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

vm.createContext(sandbox);
sandbox.__okT = (cond, name, extra) => ok(!!cond, name, extra);
let err = null;
try {
  vm.runInContext(fs.readFileSync(ENG, 'utf8'), sandbox, { filename: '出题引擎.js' });
  const code = fs.readFileSync(HTML, 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
  const TEST = `
const T = window.__T;
const $ = id => document.getElementById(id);
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : NaN; };
const evalCalc = t => {           /* “a + b − c = ?”安全求值（仅数字和 + − ） */
  const m = t.replace(/=/g,'').replace(/\\?/g,'').trim().replace(/\\s+/g,' ');
  if (!/^[0-9 ]+[+−-][0-9 ]+([+−-][0-9 ]+)?$/.test(m)) return NaN;
  return Function('return ' + m.replace(/−/g,'-'))();
};

/* 1. 地图结构（经典方形棋盘：四角大格 + 边条题型格） */
__okT(T.MAP.length === 40, '1 地图 40 格', String(T.MAP.length));
const cnt = {};
T.MAP.forEach(t => cnt[t.type] = (cnt[t.type] || 0) + 1);
__okT(JSON.stringify(cnt) === JSON.stringify({g:1,add:6,sub:5,word:6,c:2,gt:3,seq:3,mix:3,t:2,cmp:2,pair:3,s:2,z:1,b:1}),
  '1b 题型格分布', JSON.stringify(cnt));
__okT(T.MAP[0].type === 'g' && T.MAP[10].type === 't' && T.MAP[20].type === 't' && T.MAP[30].type === 'b',
  '1c 四角为固定大格(起点/星星/星星/金币雨)',
  [0,10,20,30].map(i => i + ':' + T.MAP[i].type).join(' '));
const gc = [T.gridOf(0), T.gridOf(10), T.gridOf(20), T.gridOf(30), T.gridOf(5), T.gridOf(39)];
__okT(gc[0].gx === 10 && gc[0].gy === 10 && gc[1].gx === 0 && gc[1].gy === 10 &&
  gc[2].gx === 0 && gc[2].gy === 0 && gc[3].gx === 10 && gc[3].gy === 0 &&
  gc[4].gx === 5 && gc[4].gy === 10 && gc[5].gx === 10 && gc[5].gy === 9,
  '1d 网格坐标(右下角起点顺时针)', JSON.stringify(gc));
__okT(T.edgeOf(T.MAP[0]) === 'C' && T.edgeOf(T.MAP[5]) === 'S' && T.edgeOf(T.MAP[15]) === 'W' &&
  T.edgeOf(T.MAP[25]) === 'N' && T.edgeOf(T.MAP[35]) === 'E', '1e 边条方位正确',
  [0,5,15,25,35].map(i => T.edgeOf(T.MAP[i])).join('/'));
let adj = null;
for (let i = 0; i < T.MAP.length; i++) if (T.MAP[i].type === T.MAP[(i+1)%T.MAP.length].type) { adj = i; break; }
__okT(adj === null, '1f 无相邻同类格', 'idx ' + adj);
__okT(T.MAP.every(t => t.type === 'g' || ['c','s','t','b','z'].includes(t.type) || T.CATS[t.type]), '1g 格子类型全部合法');
Object.keys(T.CATS).forEach(k => __okT(cnt[k] >= 2, '1h 题型 ' + k + ' 至少 2 格', String(cnt[k])));

/* 2. 课件题库忠实性（数与代数.pptx 15 页 43 题） */
const B = T.PPT_BANK;
const has = (arr, t, a) => arr.some(q => q.t === t && q.a === a);
__okT(B.add.length === 17, '2 add 课件 17 题', String(B.add.length));
__okT(has(B.add, '0 + 7 = ?', '7') && has(B.add, '1 + 9 = ?', '10') && has(B.add, '4 + 6 = ?', '10'), '2b add 锚点题');
__okT(B.sub.length === 3 && has(B.sub, '9 − 4 = ?', '5'), '2c sub 课件 3 题');
__okT(has(B.mix, '10 − 3 + 1 = ?', '8'), '2d mix 连加减课件原题');
__okT(has(B.cmp, '7 比 4 多多少？', '3') && has(B.cmp, '6 比 9 少多少？', '3'), '2e cmp 比多少课件原题');
__okT(has(B.cmp, '图上有 4 只松鼠，画的 ○ 要比松鼠多，○ 至少要画几个？', '5'), '2f 画一画松鼠题');
__okT(has(B.gt, '8 ○ 10，○ 里填 >、< 还是 =？', '<') && has(B.gt, '6 ○ 6，○ 里填 >、< 还是 =？', '=') && has(B.gt, '9 ○ 3，○ 里填 >、< 还是 =？', '>'), '2g S1 三道比大小');
__okT(has(B.gt, '7 = 5 + □，□ 里是几？', '2') && has(B.gt, '1 ＜ □，□ 最小能填几？', '2') && has(B.gt, '10 ＞ □，□ 最大能填几？', '9'), '2h S13 填一填');
__okT(has(B.word, '10 只小鸟飞走 3 只，又飞来 1 只，现在共有多少只小鸟？', '8'), '2i S5 小鸟应用题');
__okT(has(B.word, '草地上左边有 6 只小猴，右边有 4 只，一共有几只小猴？', '10'), '2j S9 看图列式');
__okT(has(B.word, '一共拔了 10 棵白菜，篮子外面放着 2 棵，篮子里有几棵？', '8'), '2k S9 白菜');
__okT(B.word.some(q => q.a === '拿水桶的多' && q.ch && q.ch.includes('拿水桶的多')), '2l S7 看图比多少');
__okT(has(B.seq, '毛毛虫按顺序数数：5、□、7、□、9、□……从前往后第一个 □ 是几？', '6'), '2m S8 毛毛虫');
__okT(has(B.seq, '饮水机前有 9 个小朋友排队，从前往后数，第 5 个小朋友前面有几人？', '4'), '2n S11 排队');
__okT(B.pair.length === 7 && has(B.pair, '哪个算式和 2 + 8 得数相同（是好朋友）？', '10 + 0'), '2o S12 连线找朋友');

/* 3. 题型映射：跳到加法格必出加法题 */
T.startGame();
__okT(T.S.phase === 'run' && T.S.teams.length === 4, '3 开局 4 队运行');
const probe = {};
['add','sub','mix','cmp','gt','word','pair','seq'].forEach(cat => {
  T.S.used = {};
  for (let i = 0; i < 40; i++) {
    const q = T.drawQuestion(cat, '标准');
    if (q.cat !== cat) { probe[cat] = 'cat=' + q.cat; break; }
    if (q.ch) {
      if (!q.ch.includes(q.a)) { probe[cat] = '答案不在选项:' + q.t; break; }
      if (q.ch.filter(c => c === q.a).length !== 1) { probe[cat] = '答案不唯一:' + q.t; break; }
    } else {
      const n = num(q.a);
      if (!(n >= 0 && n <= 10)) { probe[cat] = '答案超界(' + q.a + '):' + q.t; break; }
    }
    const v = evalCalc(q.t);
    if (!isNaN(v) && v !== num(q.a)) { probe[cat] = '算式与答案不符:' + q.t + '=' + q.a; break; }
  }
});
__okT(!Object.keys(probe).length, '3b 各题型 40 抽样全合法', JSON.stringify(probe));

/* 3c. 课件题抽完自动落生成器 */
T.S.used = {};
Object.keys(T.PPT_BANK).forEach(cat => T.PPT_BANK[cat].forEach((q, i) => { T.S.used[cat + ':' + i] = 1; }));
let genBad = null, genCnt = 0;
['add','sub','mix','cmp','gt','word','pair','seq'].forEach(cat => {
  for (let i = 0; i < 200; i++) {
    const q = T.drawQuestion(cat, '挑战');
    genCnt++;
    if (q.src !== '生成') { genBad = cat + ' 未走生成器'; break; }
    if (q.ch) { if (!q.ch.includes(q.a)) { genBad = cat + ' 选项缺答案 ' + q.t; break; } }
    else { const n = num(q.a); if (!(n >= 0 && n <= 10)) { genBad = cat + ' 越界 ' + q.a + ' ' + q.t; break; }
      const v = evalCalc(q.t); if (!isNaN(v) && v !== n) { genBad = cat + ' 算式不符 ' + q.t; break; } }
  }
});
__okT(!genBad, '3c 生成器 1600 抽样无负数无超纲', genBad || (genCnt + ' 题'));

/* 4. 落地出题徽章（跳到加法格 → 面板显示加法格 + 加法题） */
const catTile = c => T.MAP.findIndex(t => t.type === c);
const badge = {};
['add','sub','mix','cmp','gt','word','pair','seq'].forEach(cat => {
  T.S.phase = 'run'; T.S.ended = false; T.S.teams[0].pos = catTile(cat);
  T.S.teams[0].judging = false;
  T.askQuiz(T.S.teams[0], cat);          /* 挂起 Promise（等点击），无妨 */
  const name = T.CATS[cat].nm;
  const okBadge = $('qCat').textContent.includes(name) && $('qText').textContent.length > 3;
  if (!okBadge) badge[cat] = $('qCat').textContent + '|' + $('qText').textContent;
  T.S.teams[0].judging = false;
});
__okT(!Object.keys(badge).length, '4 落格出题徽章与题面一致', JSON.stringify(badge));

/* 5. 星星胜利 */
T.S.phase = 'run'; T.S.ended = false;
T.giveStar(T.S.teams[1], '测试'); T.giveStar(T.S.teams[1], '测试'); T.giveStar(T.S.teams[1], '测试');
__okT(T.S.teams[1].stars === 3 && T.S.ended, '5 集齐 3 星触发终局');
__okT($('winnerBig').textContent.includes('蓝队'), '5b 胜者展示', $('winnerBig').textContent);
`;
  vm.runInContext(code + '\n;(function(){\n' + TEST + '\n})();', sandbox, { filename: 'game.js' });
} catch (e) {
  err = e;
  console.log('脚本异常: ' + (e && e.stack ? e.stack.split('\n').slice(0, 6).join('\n') : e));
}

const lines = [];
lines.push('数学大富翁-数与代数 逻辑回归：' + pass + ' 通过 / ' + fail + ' 失败');
if (err) lines.push('脚本异常: ' + err.message);
fails.forEach(f => lines.push('  FAIL ' + f));
lines.push('');
const report = lines.join('\n');
console.log(report);
fs.writeFileSync(OUT, report + '\n', 'utf8');
process.exit(fail || err ? 1 : 0);
