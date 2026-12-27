/* =====================================================================
   数学大富翁-数与代数 · 我的世界版 无头浏览器真实跑验收
   1) 全链路：开局→掷骰→落格→按课件页序翻题→老师判定(对+1/错不加分)→换队→15页结算
   2) 3D/2D 兜底两套都跑
   3) 截图：设置页 / 3D 棋盘 / 答题页 / 中局 / 结算 / 2D
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const SRC = 'C:/Users/aa109/Desktop/AIGame/小学一年级/数学大富翁-数与代数暖色版.html';
const OUT = 'C:/Users/aa109/Desktop/AIGame/_shots';
const P = path.join(OUT, '_probe_dfnu.html');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

/* ---------- 探针页：注入自动玩法（base 指回原目录，保证 three.min.js 可加载） ---------- */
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

  step('开局', function(){
    if (S.phase !== 'run') throw new Error('phase=' + S.phase);
    if (S.teams.length !== 4) throw new Error('teams=' + S.teams.length);
    if (S.page !== 0) throw new Error('page=' + S.page);
    R.pawns3d = !!(document.querySelector('#battle3d canvas')) || !!document.querySelector('.b2pawn');
  });
  step('掷骰1点走一格', function(){
    S.cur = 0; S.rolled = false;
    document.getElementById('rollBtn').classList.remove('show');
    T.doRoll(1);
  });
  setTimeout(function(){
    step('翻开第1页全部3题', function(){
      var quiz = document.getElementById('quiz');
      if (!quiz.classList.contains('show')) throw new Error('答题面板未弹出');
      var pg = document.getElementById('qPg').textContent;
      if (pg.indexOf('第 1 / 15 页') < 0) throw new Error('页码=' + pg);
      R.qCount = document.querySelectorAll('#qPages .qp').length;
      if (R.qCount !== 3) throw new Error('第1页应3题，实际' + R.qCount);
      R.qRef = document.getElementById('qRef').textContent;
      R.noKeypad = !document.querySelector('#qKeypad');
      R.judgeBtns = document.querySelectorAll('#quiz .judge button').length;
    });
    step('判错不加分', function(){
      document.getElementById('jBad').click();
      R.score0 = S.teams[0].score;
      R.pageAfterBad = S.page;
      if (S.teams[0].score !== 0 || S.page !== 1) throw new Error('score=' + S.teams[0].score + ' page=' + S.page);
      R.pos0 = S.teams[0].pos;      /* 人停在落格处，判定不动 */
    });
    setTimeout(function(){
      step('面板关闭并换队', function(){
        if (document.getElementById('quiz').classList.contains('show'))
          throw new Error('面板未按时关闭');
        R.curAfter = S.cur;
      });
      /* 直接翻到第14页（12题）验证多题页与判对加分 */
      S.phase = 'run';
      S.page = 13;
      T.askPage(S.teams[1]);
      setTimeout(function(){
        step('第14页12题+判对+1', function(){
          var pg = document.getElementById('qPg').textContent;
          if (pg.indexOf('第 14 / 15 页') < 0) throw new Error('页码=' + pg);
          R.q14Count = document.querySelectorAll('#qPages .qp').length;
          if (R.q14Count !== 12) throw new Error('第14页应12题，实际' + R.q14Count);
          document.getElementById('jGood').click();
          R.score1 = S.teams[1].score;
          if (S.teams[1].score !== 1) throw new Error('score=' + S.teams[1].score);
        });
        setTimeout(function(){
          /* 翻到第15页判对 → 应自然结算 */
          S.phase = 'run';
          T.askPage(S.teams[2]);
          setTimeout(function(){
            step('第15页判对自然结算', function(){
              document.getElementById('jGood').click();
            });
            setTimeout(function(){
              step('终局', function(){
                if (S.phase !== 'over') throw new Error('phase=' + S.phase);
                R.winner = document.getElementById('winnerBig').textContent;
                R.scores = S.teams.map(function(t){ return t.score; }).join(',');
              });
              document.getElementById('__out').textContent = JSON.stringify(R);
            }, 1600);
          }, 400);
        }, 900);
      }, 600);
    }, 1200);
  }, 4200);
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
const r3 = grabJSON(run(fileURL + '?demo=1'));
console.log(JSON.stringify(r3, null, 1));

console.log('=== 无头浏览器验收（?no3d 2D 兜底） ===');
const r2 = grabJSON(run(fileURL + '?demo=1&no3d'));
console.log(JSON.stringify(r2, null, 1));

console.log('=== 截图 ===');
const srcURL = 'file:///' + encodeURI(SRC.replace(/\\/g, '/'));
shot('dfnu_setup.png', srcURL);
shot('dfnu_board.png', srcURL + '?demo=1&still');
shot('dfnu_quiz5.png', srcURL + '?demo=1&quiz=5&still');
shot('dfnu_quiz14.png', srcURL + '?demo=1&quiz=14&still');
shot('dfnu_midway.png', srcURL + '?demo=1&midway&still');
shot('dfnu_win.png', srcURL + '?demo=1&win&still');
shot('dfnu_2d.png', srcURL + '?demo=1&no3d&still');

let bad = 0;
function check(name, cond){ if (!cond) { bad++; console.log('  ✗ ' + name); } }
function checkRun(tag, r){
  if (!r) { bad++; console.log('  ✗ ' + tag + ' 探针无输出'); return; }
  check(tag + ' 模式标识', r.mode === (tag === '3D 探针' ? '3D' : '2D'));
  check(tag + ' 开局', r.steps && r.steps.indexOf('开局') >= 0);
  check(tag + ' 翻开第1页3题', r.steps && r.steps.indexOf('翻开第1页全部3题') >= 0);
  check(tag + ' 判错不加分', r.steps && r.steps.indexOf('判错不加分') >= 0);
  check(tag + ' 第14页12题判对', r.steps && r.steps.indexOf('第14页12题+判对+1') >= 0);
  check(tag + ' 终局', r.steps && r.steps.indexOf('终局') >= 0);
  check(tag + ' 无数字键盘', r.noKeypad === true);
  check(tag + ' 对错两按钮', r.judgeBtns === 2);
  (r.errors || []).forEach(e => { bad++; console.log('  ✗ ' + e); });
}
checkRun('3D 探针', r3);
checkRun('2D 探针', r2);
console.log(bad ? '验收失败 ' + bad + ' 项' : '浏览器验收全部通过');
fs.unlinkSync(P);
process.exit(bad ? 1 : 0);
