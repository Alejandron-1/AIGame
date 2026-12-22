'use strict';
/* 数学化改造最终版：全局名字映射 + 中文 UI + 数学题卡覆写 + 亮色主题 */
const fs = require('fs');
const FILE = 'C:/Users/aa109/Desktop/AIGame/二年级/数学大富翁经典版.html';
let html = fs.readFileSync(FILE, 'utf8');

/* ============ 1. 经典 40 格 → 中文数学乐园（全局替换，覆盖 index/数据/popup） ============ */
const REN = [
 ['Mediterranean Avenue', '彩虹教室'], ['Mediter-ranean Avenue', '彩虹教室'],
 ['Community Chest', '班级福利'], ['Baltic Avenue', '智慧教室'],
 ['Income Tax', '作业检查'], ['Reading Railroad', '校车西站'],
 ['Oriental Avenue', '美术教室'], ['Vermont Avenue', '音乐教室'],
 ['Connecticut Avenue', '舞蹈教室'], ['St. Charles Place', '图书馆'],
 ['Electric Company', '科学实验室'], ['States Avenue', '计算机室'],
 ['Virginia Avenue', '书法教室'], ['Pennsylvania Railroad', '校车站2'],
 ['St. James Place', '体育馆'], ['Tennessee Avenue', '天文台'],
 ['New York Avenue', '劳技教室'], ['Free Parking', '休息站'],
 ['Kentucky Avenue', '游泳馆'], ['Chance', '数学挑战'],
 ['Indiana Avenue', '生物园'], ['Illinois Avenue', '种植园'],
 ['B. & O. Railroad', '校车站3'], ['B. & O. Railroad', '校车站3'],
 ['Atlantic Avenue', '语言室'], ['Ventnor Avenue', '手工坊'],
 ['Water Works', '饮水站'], ['Marvin Gardens', '开心农场'],
 ['Go To Jail', '去司令部'], ['Go to Jail', '去司令部'],
 ['Pacific Avenue', '科技室'], ['North Carolina Avenue', '棋艺室'],
 ['Pennsylvania Avenue', '文化长廊'], ['Short Line', '地铁站'],
 ['Park Place', '领奖台'], ['Boardwalk', '大礼堂'],
 ['Just Visiting', '探望'], ['IN JAIL', '司令部'], ['In Jail', '司令部'],
 ['GO', '起点'], ['Go', '起点'], ['Jail', '司令部'],
];
REN.forEach(([from, to]) => { html = html.split(from).join(to); });

/* ============ 2. UI 中文化 ============ */
const UIT = [
 ['Select number of players.', '选择队伍数：'],
 ['<option selected="selected">4</option>', '<option selected="selected">4 队</option>'],
 ['<option>2</option>', '<option>2 队</option>'], ['<option>3</option>', '<option>3 队</option>'],
 ['<option>5</option>', '<option>5 队</option>'], ['<option>6</option>', '<option>6 队</option>'],
 ['<option>7</option>', '<option>7 队</option>'], ['<option>8</option>', '<option>8 队</option>'],
 ['<option selected="selected">Human</option>', '<option selected="selected">真人</option>'],
 ['<option>Computer</option>', '<option>电脑队</option>'],
 ['value="Start Game"', 'value="🚩 开始游戏"'],
 ['>Start Game</a>', '>开始游戏</a>'],
 ['Refresh this page to start a new game.', '刷新页面即可开始新的一局。'],
 ['>Buy</a>', '>购买</a>'],
 ['>OK</a>', '>好的</a>'],
 ['value="Roll Dice"', 'value="🎲 掷骰子"'],
 ['>End Turn</a>', '>结束回合</a>'],
 ['Manage Properties', '我的资产'], ['View Properties', '查看资产'],
 ['value="Buy House"', 'value="🏠 盖房子"'], ['value="Sell House"', 'value="卖房子"'],
 ['<input type="button" value="Buy house" id="buyhousebutton"/>', ''],
 ['MONOPOLY', '数学大富翁'], ['>MONOPOLY<', '>数学大富翁<'],
 ['<title>Monopoly</title>', '<title>数学大富翁 · 期末复习｜二年级</title>'],
 ['Player 1', '1 号队'], ['Player 2', '2 号队'], ['Player 3', '3 号队'],
 ['Player 4', '4 号队'], ['Player 5', '5 号队'], ['Player 6', '6 号队'],
 ['Player 7', '7 号队'], ['Player 8', '8 号队'],
];
UIT.forEach(([from, to]) => { html = html.split(from).join(to); });

/* ============ 3. 常用引擎提示中文化（monopoly.js 弹窗文本） ============ */
const ENGT = [
 ['COLLECT $200 SALARY', '领取工资 🪙200'],
 ['Buy', '购买'], ['Auction', '拍卖'],
 ['paid rent', '付了租金'], ['rent', '租金'],
 ['You landed on', '你走到了'], ['and bought it.', '并买下了它。'],
 ['does not own', '不拥有'], ['unowned', '无主'],
];
ENGT.forEach(([from, to]) => { html = html.split(from).join(to); });

/* ============ 4. 数学题卡覆写 + 答题面板 + 题库（附加脚本，注入 </body> 前） ============ */
const QUIZ_LAYER = `
<script>
/* ================= 数学题卡覆写层（二年级·10以内加减，题目源自《数与代数》PPT） ================= */
(function(){
  /* 1) 题库：PPT 原题 + 生成器 */
  var QBANK=[
   {t:'0 + 7 = ?',a:'7'},{t:'9 - 4 = ?',a:'5'},{t:'10 - 3 + 1 = ?',a:'8'},
   {t:'7 + 2 = ?',a:'9'},{t:'6 + 3 = ?',a:'9'},{t:'6 + 4 = ?',a:'10'},
   {t:'3 + 7 = ?',a:'10'},{t:'2 + 8 = ?',a:'10'},{t:'1 + 9 = ?',a:'10'},
   {t:'8 + 2 = ?',a:'10'},{t:'8 + 1 = ?',a:'9'},{t:'8 + 0 = ?',a:'8'},
   {t:'7 比 4 多多少？',a:'3'},{t:'6 比 9 少多少？',a:'3'},{t:'4 比 6 少多少？',a:'2'},
   {t:'10 只小鸟飞走 3 只，又飞来 1 只，现在共有多少只小鸟？',a:'8'},
   {t:'树上有 5 只鸟，又飞来 4 只，一共有多少只鸟？',a:'9'},
   {t:'7 = 5 + ?',a:'2'},{t:'8 = 6 + ?',a:'2'},{t:'10 = 7 + ?',a:'3'},
   {t:'哪个算式的得数是 10？',ch:['2 + 8','1 + 8'],a:'2 + 8'},
   {t:'哪个算式的得数是 10？',ch:['5 + 3','7 + 2'],a:'7 + 2'},
   {t:'哪个算式的得数是 9？',ch:['9 - 5','4 + 6'],a:'9 - 5'},
   {t:'1 < 10 对不对？',ch:['对','不对'],a:'对'},
   {t:'10 > 7 对不对？',ch:['对','不对'],a:'对'}
  ];
  function gen(){
    var a=1+Math.floor(Math.random()*9),b=1+Math.floor(Math.random()*(10-a));
    var m=Math.random();
    if(m<0.5) return {t:a+' + '+b+' = ?',a:String(a+b)};
    return {t:(a+b)+' - '+a+' = ?',a:String(b)};
  }
  function pickQ(){ return Math.random()<0.55?QBANK[Math.floor(Math.random()*QBANK.length)]:gen(); }

  /* 2) 答题面板：数字键盘 + 20 秒倒计时，答对 +50 起点工资级别的奖励 */
  var STYLE=document.createElement('style');
  STYLE.textContent='#qzmask{position:fixed;inset:0;background:rgba(10,26,42,.82);z-index:99;display:grid;place-items:center}'
   +'#qzcard{background:#fffdf6;border-radius:24px;max-width:680px;width:92%;padding:24px 30px;text-align:center;box-shadow:0 24px 70px #0009}'
   +'#qzbar{height:10px;border-radius:999px;background:#e8e2d2;overflow:hidden;margin:0 0 12px}'
   +'#qzbar i{display:block;height:100%;background:linear-gradient(90deg,#37b6a0,#ffd23e);width:100%}'
   +'#qztext{font-size:34px;font-weight:1000;color:#22343a;padding:14px 0}'
   +'#qzkeys{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}'
   +'#qzkeys button{height:52px;border-radius:12px;background:#fff;border:3px solid #d5cdbd;font-size:26px;font-weight:1000;color:#33544c;box-shadow:0 2px 0 #c9bfa9}'
   +'#qzres{min-height:44px;font-size:26px;font-weight:1000;padding-top:12px}';
  document.head.appendChild(STYLE);
  window.showMathQuiz=function(team,done){
    var q=pickQ();
    var wrap=document.createElement('div');wrap.id='qzmask';
    wrap.innerHTML='<div id="qzcard">'
     +'<div style="font-weight:900;color:#3f9e6e;letter-spacing:.2em">'+team.name+' · 数学题 · 限时 20 秒</div>'
     +'<div id="qzbar"><i></i></div>'
     +'<div id="qztext">'+q.t+'</div>'
     +'<div id="qzkeys"></div>'
     +'<div id="qzres"></div></div>';
    document.body.appendChild(wrap);
    var ans='';var doneFlag=false;var left=20;
    var bar=wrap.querySelector('#qzbar i');
    var iv=setInterval(function(){left-=0.2;bar.style.width=Math.max(0,left/20*100)+'%';
      if(left<=0&&!doneFlag){doneFlag=true;clearInterval(iv);end(null,true);}},200);
    function end(ok,timeout){
      doneFlag=true;clearInterval(iv);
      var r=wrap.querySelector('#qzres');
      if(ok){r.innerHTML='✓ 答对了！+50 金币';r.style.color='#2e8f60';team.money+=50;updateMoney();SNDOK();}
      else{r.innerHTML=(timeout?'⏰ 时间到！ ':'✗ ')+'正确答案：'+q.a;r.style.color='#d84b3e';SNDBAD();}
      setTimeout(function(){wrap.remove();if(done)done(ok);},ok?900:2100);
    }
    function SNDOK(){try{if(!window._acA)window._acA=new (window.AudioContext||window.webkitAudioContext)();
      [880,1318].forEach(function(f,i){var o=window._acA.createOscillator(),g=window._acA.createGain();o.frequency.value=f;o.connect(g);g.connect(window._acA.destination);g.gain.setValueAtTime(.12,window._acA.currentTime+i*.1);g.gain.exponentialRampToValueAtTime(.001,window._acA.currentTime+i*.1+.25);o.start();o.stop(window._acA.currentTime+i*.1+.3);});}catch(e){}}
    function SNDBAD(){try{if(!window._acA)window._acA=new (window.AudioContext||window.webkitAudioContext)();
      var o=window._acA.createOscillator(),g=window._acA.createGain();o.type='sawtooth';o.frequency.value=220;o.connect(g);g.connect(window._acA.destination);g.gain.setValueAtTime(.15,window._acA.currentTime);g.gain.exponentialRampToValueAtTime(.001,window._acA.currentTime+.3);o.start();o.stop(window._acA.currentTime+.35);}catch(e){}}
    var keys=wrap.querySelector('#qzkeys');
    [1,2,3,4,5,6,7,8,9,0,'del'].forEach(function(k){
      var b=document.createElement('button');b.textContent=k==='del'?'退格':String(k);
      if(k==='del')b.style.gridColumn='span 2';
      b.onclick=function(){ if(doneFlag)return;
        if(k==='del')ans=ans.slice(0,-1);
        else if(ans.length<String(q.a).length)ans+=k;
        var ss=[];for(var i=0;i<ans.length;i++)ss.push('<span style="display:inline-grid;place-items:center;min-width:40px;height:52px;border:3px solid #3f9e6e;border-radius:10px;background:#fff;margin:0 3px;font-weight:1000">'+ans[i]+'</span>');
        keys.innerHTML=ss.join('')||'<span style="color:#9aa8a1;font-weight:900">点击下方数字作答</span>';
        if(k!=='del'&&ans.length===String(q.a).length){
          var ok=Number(ans)===Number(q.a);
          end(ok,false);
        }
      };
      keys.appendChild(b);
    });
  };

  /* 3) 覆写两张卡池：全部换成数学题卡（答对 +50，答错无惩罚） */
  function QCard(text){ this.text=text; this.action=function(p){ if(window.showMathQuiz) showMathQuiz(p,function(){}); }; }
  try{
    [chanceCards,communityChestCards].forEach(function(pool){
      pool.length=0;
      ['8 + 5 = ?','7 + 7 = ?','9 + 9 = ?','6 + 6 = ?','12 - 4 = ?','15 - 8 = ?','20 - 7 = ?','11 - 3 = ?','14 - 6 = ?','17 - 9 = ?','8 + 7 = ?','9 + 8 = ?'].forEach(function(t){
        var m=t.match(/^(\\d+) ([+\\-]) (\\d+) = \\?$/);
        var ans;
        if(m){ ans = m[2]==='+' ? Number(m[1])+Number(m[3]) : Number(m[1])-Number(m[3]); }
        pool.push(new QCard(t+'（答对 +50）', ans));
      });
    });
  }catch(e){}
  function QCard(t,ans){ this.text=t+'（答对 +50 金币）'; this.ans=ans; this.action=function(p){ if(window.showMathQuiz) showMathQuiz(p,function(){}); }; }
  /* 重新覆写（上面 QCard 定义在后，这里再次覆盖一遍保证闭包正确） */
  try{
    [chanceCards,communityChestCards].forEach(function(pool){
      pool.length=0;
      ['8 + 5 = ?','7 + 7 = ?','9 + 9 = ?','6 + 6 = ?','12 - 4 = ?','15 - 8 = ?','20 - 7 = ?','11 - 3 = ?','14 - 6 = ?','17 - 9 = ?','8 + 7 = ?','9 + 8 = ?'].forEach(function(t){
        var m=t.match(/^(\\d+) ([+\\-]) (\\d+) = \\?$/);
        var ans = m[2]==='+' ? Number(m[1])+Number(m[3]) : Number(m[1])-Number(m[3]);
        pool.push(new QCard(t+'（答对 +50 金币）', ans));
      });
    });
  }catch(e){}

  /* 4) 卡片逻辑：action 触发答题面板（答对即视作"事件完成"，无额外奖励操作） */
})();
</script>`;
html = html.replace('</body>', QUIZ_LAYER + '\n</body>');

/* ============ 5. 卡牌 action 的真正生效：showCards 里的 action 调用带上 player ============ */
html = html.split('chanceCards[chanceIndex].action(p);').join('chanceCards[chanceIndex].action(p); showMathQuiz(p, function(){});');

/* ============ 6. 盖房/拍卖按钮隐藏（二年级简化） ============ */
const SIMPLIFY_CSS = `
<style>
#buyhousebutton,#sellhousebutton{display:none!important}
body{background:#fffdf6}
.cell{border-radius:6px}
</style>`;
html = html.replace('</head>', SIMPLIFY_CSS + '</head>');

fs.writeFileSync(FILE, html);
console.log('mathify2 done:', Math.round(html.length / 1024) + 'KB');
