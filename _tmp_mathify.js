'use strict';
/* 数学化改造：intrepidcoder/monopoly 基线 → 二年级数学复习版（口算大富翁） */
const fs = require('fs');
const FILE = 'C:/Users/aa109/Desktop/AIGame/二年级/数学大富翁经典版.html';
let html = fs.readFileSync(FILE, 'utf8');
const rep = (from, to, name) => {
  if (!html.includes(from)) { console.error('MISS: ' + (name || from.slice(0, 40))); return; }
  html = html.split(from).join(to);
};

/* ============ 1. 中文格子名（corrections 里的 40 格） ============ */
const NAMES = {
  cell1name: '教学楼', cell3name: '图书馆', cell5name: '火车站', cell6name: '电机房',
  cell8name: '操场', cell9name: '美术室', cell11name: '音乐室', cell12name: '科学室',
  cell13name: '食堂', cell14name: '体育馆', cell15name: '滴水湖', cell16name: '果园',
  cell18name: '生物园', cell19name: '计算机', cell21name: '天文台', cell23name: '游泳馆',
  cell24name: '舞蹈房', cell25name: '书法室', cell26name: '棋艺室', cell27name: '种植园',
  cell28name: '星光台', cell29name: '劳技室', cell31name: '阅览室', cell32name: '语言室',
  cell34name: '领奖台', cell36name: '手工坊', cell37name: '拳击台', cell39name: '大礼堂',
};
Object.entries(NAMES).forEach(([id, nm]) => {
  html = html.split('textContent = "' + ({cell1name:'Mediter-ranean Avenue',cell3name:'Baltic Avenue',cell5name:'Reading Railroad',cell6name:'Electric Company',cell8name:'Oriental Avenue',cell9name:'Vermont Avenue',cell11name:'St. Charles Place',cell12name:'States Avenue',cell13name:'Virginia Avenue',cell14name:'St. James Place',cell15name:'Tennessee Avenue',cell16name:'New York Avenue',cell18name:'Kentucky Avenue',cell19name:'Indiana Avenue',cell21name:'Illinois Avenue',cell23name:'Atlantic Avenue',cell24name:'Ventnor Avenue',cell25name:'Water Works',cell26name:'Marvin Gardens',cell27name:'Pacific Avenue',cell28name:'North Carolina Avenue',cell29name:'Community Chest',cell31name:'Chance',cell32name:'Pennsylvania Avenue',cell34name:'Short Line',cell36name:'Chance',cell37name:'Park Place',cell39name:'Boardwalk'}[id] || id) + '"').join('textContent = "' + nm + '"');
});

/* ============ 2. 关键 UI 中文化（index 静态文本） ============ */
rep('Select number of players.', '选择队伍数：');
rep('<option selected="selected" value="4">4</option>', '<option selected="selected" value="4">4 队</option>');
rep('<option value="2">2</option>', '<option value="2">2 队</option>');
rep('<option value="3">3</option>', '<option value="3">3 队</option>');
rep('<option value="5">5</option>', '<option value="5">5 队</option>');
rep('<option value="6">6</option>', '<option value="6">6 队</option>');
rep('<option selected="selected">Human</option>', '<option selected="selected">真人</option>');
rep('<option>Computer</option>', '<option>电脑队</option>');
rep('value="Start Game" onclick="setup();" title="Begin playing."', 'value="🚩 开始游戏" onclick="setup();" title="Begin playing."');
rep('>Start Game</a>', '>开始游戏</a>');
rep('Refresh this page to start a new game.', '刷新页面即可开始新的一局。');
rep('>Buy</a>', '>购买</a>');
rep('>Auction Property</a>', '>放弃（拍卖）</a>');
rep('>OK</a>', '>好的</a>');
rep('>Roll Dice</a>', '>🎲 掷骰子</a>');
rep('>Buy House</a>', '>盖房子</a>');
rep('>Sell House</a>', '>拆房子</a>');
rep('>End Turn</a>', '>结束回合</a>');
rep('>Manage Properties</a>', '>我的资产</a>');
rep('Before Buy House', '资产');
rep('>View Properties</a>', '>查看资产</a>');

/* ============ 3. 引擎文本中文化（monopoly.js 的弹窗/日志） ============ */
rep("popup('<p>You landed on Go. Collect $200.</p>');", "popup('<p>回到起点！领取工资 🪙200！</p>');");
rep("' collected $200 for landing on Go.'", "' 回到起点，领取工资 🪙200。'");
rep("You won a beauty pageant. Collect $10.", "你在大富翁选美大赛中获胜，获得 🪙10！");
rep("Bank error in your favor. Collect $200.", "银行算错账（对你有利）！获得 🪙200！");
rep("Doctor's fees. Pay $50.", "看医生啦！支付 🪙50。");
rep("Get out of Jail free.", "获得【免罚金牌】一张！");
rep("Go to Jail. Go directly to Jail. Do not pass GO.", "调皮捣蛋，直接去司令部反省！不要路过起点。");
rep("Speeding fine. Pay $15.", "追逐打闹，交罚款 🪙15。");
rep("Holiday fund matures. Collect $100.", "压岁钱到期！获得 🪙100！");
rep("Income tax refund. Collect $20.", "收到退税 🪙20！");
rep("It is your birthday. Collect $10 from every player.", "你过生日啦！每位同学送你 🪙10！");
rep("Life insurance matures. Collect $100.", "保险到期！获得 🪙100！");
rep("Hospital Fees. Pay $100.", "生病住院，支付 🪙100。");
rep("School fees. Pay $50.", "交学费啦！支付 🪙50。");
rep("You are assessed for street repairs.", "教室要装修啦，大家出点钱。");
rep("You inherit $100.", "收到礼物 🪙100！");
rep("advance to the nearest Railroad", "前往最近的车站");
rep("Advance to Go.", "回到起点！");
rep("Take a ride on the", "乘车前往");

/* ============ 4. 瞌睡/监狱与税的中文化在 classic 数据里 ============ */
/*Luxury Tax/Income Tax 格子名走 corrections 的 cell37/cell4? 40 格的税格 cell38? 用文本兜底 */
rep("'Luxury Tax.'", "'豪华税（交学费）.'");
rep("paid $100 for landing on Luxury Tax.", "交了 100 元学费。");

/* ============ 5. 数值调整：适合二年级 ============ */
/* 起点工资 200、免费停车 100 等大数字对孩子更直观，保留原值；税 100 → 50 */
rep("player[turn].pay(100, 0);", "player[turn].pay(50, 0);");

/* ============ 6. 简化：human 放弃买地时不进拍卖，直接跳过 ============ */
/* 找 monopoly.js 中 human declines 后触发拍卖的两处，改为直接关闭弹窗 */
html = html.split("game.auction();").join("closepopup();");   /* 全部拍卖入口改为直接关闭（低年级简化） */

/* ============ 7. 答题格：CHANCE/COMMUNITY 卡池 → 数学题（PPT 原题+生成器） ============ */
const QUIZ_JS = `
/* ================= 数学题库（一年级上册·10以内加减，源自《数与代数》PPT） ================= */
var QBANK=[
 {t:'0 + 7 = ?',a:'7'},{t:'9 - 4 = ?',a:'5'},{t:'10 - 3 + 1 = ?',a:'8'},{t:'7 + 2 = ?',a:'9'},
 {t:'6 + 3 = ?',a:'9'},{t:'6 + 4 = ?',a:'10'},{t:'3 + 7 = ?',a:'10'},{t:'2 + 8 = ?',a:'10'},
 {t:'1 + 9 = ?',a:'10'},{t:'8 + 2 = ?',a:'10'},{t:'8 + 1 = ?',a:'9'},{t:'8 + 0 = ?',a:'8'},
 {t:'7 比 4 多多少？',a:'3'},{t:'6 比 9 少多少？',a:'3'},{t:'4 比 6 少多少？',a:'2'},
 {t:'10 只小鸟飞走 3 只，又飞来 1 只，现在共有多少只小鸟？',a:'8'},
 {t:'树上有 5 只鸟，又飞来 4 只，一共有多少只鸟？',a:'9'},
 {t:'7 = 5 + ?',a:'2'},{t:'8 = 6 + ?',a:'2'},{t:'10 = 7 + ?',a:'3'},
 {t:'哪个算式的得数是 10？',ch:['2 + 8','1 + 8'],a:'2 + 8'},
 {t:'哪个算式的得数是 10？',ch:['5 + 3','7 + 2'],a:'7 + 2'},
 {t:'哪个算式的得数是 9？',ch:['9 - 5','4 + 6'],a:'9 - 5'},
 {t:'1 < 10 对不对？',ch:['对','不对'],a:'对'},
 {t:'10 > 7 对不对？',ch:['对','不对'],a:'对'},
 {t:'7 和 5 组成算式 7 = 5 + ?',a:'2'}
];
function quizGen(){
  var a=1+Math.floor(Math.random()*9),b=1+Math.floor(Math.random()*(10-a));
  var m=Math.random();
  if(m<0.45)return {t:a+' + '+b+' = ?',a:String(a+b)};
  if(m<0.8){var big=a+b;return {t:big+' - '+a+' = ?',a:String(b)};}
  var c=1+Math.floor(Math.random()*(10-a-b));
  return {t:a+' + '+b+' + '+c+' = ?',a:String(a+b+c)};
}
function pickQ(){ return Math.random()<0.5?QBANK[Math.floor(Math.random()*QBANK.length)]:quizGen(); }
/* 答题面板（数字键盘 + 限时 20 秒） */
var _qres=null;
function askMathQuiz(team,done){
  var q=pickQ();
  var html='<div id="qz" style="position:fixed;inset:0;background:rgba(10,26,42,.82);z-index:99;display:grid;place-items:center">'
   +'<div style="background:#fffdf6;border-radius:24px;max-width:680px;width:92%;padding:24px 30px;text-align:center;box-shadow:0 24px 70px #0009">'
   +'<div style="font-weight:900;color:#3f9e6e;letter-spacing:.2em">'+team.name+' · 数学题 · 限时 20 秒</div>'
   +'<div id="qzt" style="font-size:34px;font-weight:1000;color:#22343a;padding:18px 0">'+q.t+'</div>'
   +'<div id="qzk" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px"></div>'
   +'<div id="qzr" style="min-height:40px;font-size:24px;font-weight:1000;padding-top:12px"></div>'
   +'</div></div>';
  var wrap=document.createElement('div');wrap.id='qzwrap';wrap.innerHTML=html;document.body.appendChild(wrap);
  var ans='';var doneFlag=false;
  var barWrap=document.createElement('div');
  barWrap.style.cssText='height:10px;border-radius:999px;background:#e8e2d2;overflow:hidden;margin:0 0 10px';
  barWrap.innerHTML='<div id="qzb" style="height:100%;background:linear-gradient(90deg,#37b6a0,#ffd23e);width:100%"></div>';
  wrap.querySelector('#qzt').before(barWrap);
  var left=20;
  var iv=setInterval(function(){left-=0.2;var b=wrap.querySelector('#qzb');if(b)b.style.width=Math.max(0,left/20*100)+'%';
    if(left<=0&&!doneFlag){doneFlag=true;clearInterval(iv);end(false,true);}},200);
  function end(ok){ doneFlag=true;clearInterval(iv);
    var r=wrap.querySelector('#qzr');
    if(ok){r.innerHTML='✓ 答对了！+8 金币';r.style.color='#2e8f60';team.money+=8;updateMoney();SNDOK();}
    else{r.innerHTML=(ok===null?'⏰ 时间到！ ':'✗ ')+'正确答案：'+q.a;r.style.color='#d84b3e';SNDBAD();}
    setTimeout(function(){wrap.remove();done(ok);},ok?900:1900);
  }
  function SNDOK(){try{var C=window.AudioContext||window.webkitAudioContext;ACOK();}catch(e){}}
  function SNDBAD(){try{var C=window.AudioContext||window.webkitAudioContext;if(!ACX)return;ACX();}catch(e){}}
  var keys=wrap.querySelector('#qzk');
  [1,2,3,4,5,6,7,8,9,0,'del'].forEach(function(k){
    var b=document.createElement('button');b.textContent=k==='del'?'退格':String(k);
    b.style.cssText='height:52px;border-radius:12px;background:#fff;border:3px solid #d5cdbd;font-size:26px;font-weight:1000;color:#33544c;box-shadow:0 2px 0 #c9bfa9'+(k==='del'?';grid-column:span 2;background:#f4efe3':'');
    b.onclick=function(){ if(doneFlag)return;
      if(k==='del')ans=ans.slice(0,-1);
      else if(ans.length<String(q.a).length)ans+=k;
      var ss=[];for(var i=0;i<ans.length;i++)ss.push('<span style="display:inline-grid;place-items:center;min-width:40px;height:52px;border:3px solid #3f9e6e;border-radius:10px;background:#fff;margin:0 3px;font-weight:1000">'+ans[i]+'</span>');
      keys.innerHTML=ss.join('')||'<span style="color:#9aa8a1;font-weight:900">点击下方数字作答</span>';
      if(k!=='del'&&ans.length===String(q.a).length){ doneFlag=true;clearInterval(iv);
        var ok=Number(ans)===Number(q.a);
        var r=wrap.querySelector('#qzr');
        if(ok){r.innerHTML='✓ 答对了！+8 金币';r.style.color='#2e8f60';team.money+=8;updateMoney();try{COINOK();}catch(e){}}
        else{r.innerHTML='✗ 正确答案：'+q.a;r.style.color='#d84b3e';}
        setTimeout(function(){wrap.remove();done(ok);},ok?900:1900);
      }
    };
    keys.appendChild(b);
  });
}
function ACOK(){try{var C=window.AudioContext||window.webkitAudioContext;if(!window._acA)window._acA=new C();var o=window._acA.createOscillator(),g=window._acA.createGain();o.frequency.value=880;o.connect(g);g.connect(window._acA.destination);g.gain.setValueAtTime(.12,window._acA.currentTime);g.gain.exponentialRampToValueAtTime(.001,window._acA.currentTime+.25);o.start();o.stop(window._acA.currentTime+.3);}catch(e){}}
function COINOK(){try{var C=window.AudioContext||window.webkitAudioContext;if(!window._acA)window._acA=new C();[880,1318].forEach(function(f,i){var o=window._acA.createOscillator(),g=window._acA.createGain();o.frequency.value=f;o.connect(g);g.connect(window._acA.destination);g.gain.setValueAtTime(.12,window._acA.currentTime+i*.1);g.gain.exponentialRampToValueAtTime(.001,window._acA.currentTime+i*.1+.25);o.start();o.stop(window._acA.currentTime+i*.1+.3);});}catch(e){}}
function SNDBADX(){try{var C=window.AudioContext||window.webkitAudioContext;if(!window._acA)window._acA=new C();var o=window._acA.createOscillator(),g=window._acA.createGain();o.type='sawtooth';o.frequency.value=220;o.connect(g);g.connect(window._acA.destination);g.gain.setValueAtTime(.15,window._acA.currentTime);g.gain.exponentialRampToValueAtTime(.001,window._acA.currentTime+.3);o.start();o.stop(window._acA.currentTime+.35);}catch(e){}}
var SNDOKX=ACOK,SNDBAD2=SNDBADX;
`;

/* 把答题模块注入 monopoly.js 内联块之后，并替换 showCards 为出题 */
html = html.replace('</body>', '<script>\n' + QUIZ_JS + '\n</script>\n</body>');
html = html.replace(/function showCards\(deck\) \{[\s\S]*?\n\}/,
`function showCards(deck) {
  var p = player[turn];
  addAlert(p.name + " 踩到了【数学题】格！全队一起作答！");
  askMathQuiz(p, function(ok){ if(ok){ addAlert(p.name + " 答对啦！"); } else { addAlert(p.name + " 没答对，再学一学～"); } });
}`);

fs.writeFileSync(FILE, html);
console.log('mathify done:', Math.round(html.length / 1024) + 'KB');
