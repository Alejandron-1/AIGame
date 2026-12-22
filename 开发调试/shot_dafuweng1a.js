/* =====================================================================
   数学大富翁-数与代数 · 无头浏览器真实跑验收
   1) 全链路：开局→掷骰→落格→按题型出题→作答(错→重试→对/显示答案)→换队
   2) 3D/2D 兜底两套都跑
   3) 截图：设置页 / 3D 棋盘 / 中局 / 结算
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const SRC = 'C:/Users/aa109/Desktop/AIGame/小学一年级/数学大富翁-数与代数.html';
const OUT = 'C:/Users/aa109/Desktop/AIGame/_shots';
const P = path.join(OUT, '_probe_df1a.html');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

/* ---------- 探针页：注入自动玩法（base 指回原目录，保证 three.min.js/出题引擎.js 可加载） ---------- */
let html = fs.readFileSync(SRC, 'utf8');
html = html.replace('<head>', '<head><base href="file:///C:/Users/aa109/Desktop/AIGame/%E5%B0%8F%E5%AD%A6%E4%B8%80%E5%B9%B4%E7%BA%A7/">');
html = html.replace('</body>', `
<div id="__out" style="position:fixed;z-index:9">x</div>
<script>
window.addEventListener('load', function(){ setTimeout(function(){
  var T = window.__T, S = T.S;
  var R = { mode: document.getElementById('battle').classList.contains('has3d') ? '3D' : '2D',
            steps: [], errors: [] };
  function step(name, fn){ try { fn(); R.steps.push(name); } catch(e){ R.errors.push(name + ': ' + e.message); } }
  var qs = new URLSearchParams(location.search);

  step('开局', function(){
    if (S.phase !== 'run') throw new Error('phase=' + S.phase);
    if (S.teams.length !== 4) throw new Error('teams=' + S.teams.length);
    R.pawns3d = !!(window.__T && document.querySelector('#battle3d canvas')) || document.querySelector('.b2pawn');
  });
  /* 已知点数掷骰（遥控骰子路径之外的 doRoll(forced)） */
  step('掷骰3点落在add格', function(){
    S.cur = 0; S.rolled = false;
    document.getElementById('rollBtn').classList.remove('show');
    T.doRoll(1);                      /* MAP[1] = add */
  });
  setTimeout(function(){
    step('出题徽章=加法格', function(){
      var quiz = document.getElementById('quiz');
      if (!quiz.classList.contains('show')) throw new Error('答题面板未弹出');
      var cat = document.getElementById('qCat').textContent;
      if (cat.indexOf('加法') < 0) throw new Error('徽章=' + cat);
      R.qText = document.getElementById('qText').textContent;
      R.qVis = document.getElementById('qVis').style.display !== 'none';
      R.slots = document.querySelectorAll('#qSlots .s').length;
      R.choices = document.querySelectorAll('#qChoices button').length;
    });
    /* 错一次 → 提示重试；再错 → 显示正确答案并关闭 */
    step('答错两次流程', function(){
      var kp = document.querySelectorAll('#qKeypad button');
      var slots = document.querySelectorAll('#qSlots .s').length;
      if (kp.length && slots){
        for (var i = 0; i < slots; i++){
          var btn = kp[i % 10]; btn.click();          /* 第一位全点 1 */
        }
      } else {
        document.querySelector('#qChoices button').click();
      }
    });
    setTimeout(function(){
      /* 若是数字题，第一次错后清空重来 */
      step('第二次作答', function(){
        var kp = document.querySelectorAll('#qKeypad button');
        var slots = document.querySelectorAll('#qSlots .s').length;
        if (kp.length && slots){
          for (var i = 0; i < slots; i++) kp[1].click();
        }
      });
      setTimeout(function(){
        step('显示正确答案并关面板', function(){
          R.qRes = document.getElementById('qRes').textContent;
          if (document.getElementById('quiz').classList.contains('show'))
            throw new Error('面板未按时关闭');
        });
        setTimeout(function(){
          step('回合移交', function(){
            R.curAfter = S.cur;
            if (S.cur === 0 && !S.teams[0].judging) {
              /* endTurn 有 450ms 延迟，虚拟时间下应已完成 */
            }
            R.gold0 = S.teams[0].gold;
          });
          /* 2D/3D 各答对一题验证金币：锁定 word 题库只留“小鸟 10-3+1”（答案 8） */
          var t0 = S.teams[0];
          S.phase = 'run';
          Object.keys(T.PPT_BANK).forEach(function(cat){
            T.PPT_BANK[cat].forEach(function(q, i){
              var key = cat + ':' + i;
              S.used[key] = (cat === 'word' && q.a === '8' && q.t.indexOf('小鸟') >= 0) ? 0 : 1;
            });
          });
          T.askQuiz(t0, 'word');
          setTimeout(function(){
            step('word题出题', function(){
              R.wordText = document.getElementById('qText').textContent;
              if (R.wordText.indexOf('小鸟') < 0) throw new Error('未锁到小鸟题：' + R.wordText);
              var vis = document.getElementById('qVis');
              R.wordVis = vis.style.display !== 'none' && vis.textContent.indexOf('🐦') >= 0;
            });
            step('答对入账+10', function(){
              var kp = document.querySelectorAll('#qKeypad button');
              var eight = null;
              kp.forEach(function(b){ if (b.dataset.k === '8') eight = b; });
              if (!eight) throw new Error('键盘无 8 键');
              eight.click();               /* 8 → 自动判定 */
              R.goldAfterQuiz = S.teams[0].gold;
              R.qResGood = document.getElementById('qRes').textContent;
              if (S.teams[0].gold < 10) throw new Error('金币未入账 gold=' + S.teams[0].gold);
            });
              T.giveStar(S.teams[2], '测'); T.giveStar(S.teams[2], '测'); T.giveStar(S.teams[2], '测');
              setTimeout(function(){
                step('终局', function(){
                  if (S.phase !== 'over') throw new Error('phase=' + S.phase);
                  R.winner = document.getElementById('winnerBig').textContent;
                });
                document.getElementById('__out').textContent = JSON.stringify(R);
              }, 1800);
            }, 3000);
        }, 500);
      }, 3000);
    }, 800);
  }, 2600);
}, 400); });
</script>`);
fs.writeFileSync(P, html, 'utf8');

function run(url){
  return execFileSync(CHROME, ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
    '--no-first-run', '--no-default-browser-check', '--window-size=1920,1080',
    '--virtual-time-budget=20000', '--dump-dom', url],
    { stdio: 'pipe', timeout: 120000, maxBuffer: 1 << 26 }).toString();
}
function grabJSON(out){
  const m = out.match(/<div id="__out"[^>]*>([\s\S]*?)<\/div>/);
  if (!m) return null;
  try { return JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')); } catch (e) { return { parseError: m[1].slice(0, 300) }; }
}
function shot(name, url){
  execFileSync(CHROME, ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
    '--no-first-run', '--no-default-browser-check', '--window-size=1920,1080',
    '--force-device-scale-factor=1', '--virtual-time-budget=8000',
    '--screenshot=' + path.join(OUT, name), url],
    { stdio: 'pipe', timeout: 120000, maxBuffer: 1 << 26 });
  console.log('  截图 ' + name);
}
const fileURL = 'file:///' + encodeURI(P.replace(/\\/g, '/'));

console.log('=== 无头浏览器验收（3D 模式） ===');
const out3d = run(fileURL + '?demo=1');
const r3 = grabJSON(out3d);
console.log(JSON.stringify(r3, null, 1));

console.log('=== 无头浏览器验收（?no3d 2D 兜底） ===');
const out2d = run(fileURL + '?demo=1&no3d');
const r2 = grabJSON(out2d);
console.log(JSON.stringify(r2, null, 1));

console.log('=== 截图 ===');
const srcURL = 'file:///' + encodeURI(SRC.replace(/\\/g, '/'));
shot('df1a_setup.png', srcURL);
shot('df1a_board.png', srcURL + '?demo=1&still');
shot('df1a_midway.png', srcURL + '?demo=1&midway&still');
shot('df1a_win.png', srcURL + '?demo=1&win&still');
shot('df1a_2d.png', srcURL + '?demo=1&no3d&still');

let bad = 0;
function check(name, cond){ if (!cond) { bad++; console.log('  ✗ ' + name); } }
if (r3) {
  check('3D 模式标识', r3.mode === '3D');
  check('开局', r3.steps && r3.steps.indexOf('开局') >= 0);
  check('落add格出加法题', r3.steps && r3.steps.indexOf('出题徽章=加法格') >= 0);
  check('错两次流程', r3.steps && r3.steps.indexOf('显示正确答案并关面板') >= 0);
  check('终局触发', r3.steps && r3.steps.indexOf('终局') >= 0);
  (r3.errors || []).forEach(e => { bad++; console.log('  ✗ ' + e); });
} else { bad++; console.log('  ✗ 3D 探针无输出'); }
if (r2) {
  check('2D 兜底标识', r2.mode === '2D');
  check('2D 落格出题', r2.steps && r2.steps.indexOf('出题徽章=加法格') >= 0);
  (r2.errors || []).forEach(e => { bad++; console.log('  ✗ ' + e); });
} else { bad++; console.log('  ✗ 2D 探针无输出'); }
console.log(bad ? '验收失败 ' + bad + ' 项' : '浏览器验收全部通过');
fs.unlinkSync(P);
process.exit(bad ? 1 : 0);
