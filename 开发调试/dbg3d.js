'use strict';
const fs = require('fs');
const { execFileSync } = require('child_process');
let html = fs.readFileSync('C:/Users/aa109/Desktop/AIGame/小学一年级/数学大富翁-数与代数.html', 'utf8');
html = html.replace('<head>', '<head><base href="file:///C:/Users/aa109/Desktop/AIGame/%E5%B0%8F%E5%AD%A6%E4%B8%80%E5%B9%B4%E7%BA%A7/">');
html = html.replace('</body>', [
  '<div id="__dbg">?</div>',
  '<script>',
  'window.addEventListener(\'load\',function(){setTimeout(function(){',
  '  try{',
  '  var o={};',
  '  o.mode=document.getElementById(\'battle\').classList.contains(\'has3d\')?\'3D\':\'2D\';',
  '  var cv=document.querySelector(\'#battle3d canvas\');',
  '  o.cvW=cv.clientWidth;o.cvH=cv.clientHeight;',
  '  if(typeof G3!==\'undefined\'&&G3&&G3.pawns.length===4){',
  '    function px(v){var p=v.clone().project(G3.cam);return {x:(p.x+1)/2*o.cvW,y:(1-p.y)/2*o.cvH,z:p.z};}',
  '    var P=G3.pawns.map(function(p){return px(p.position);});',
  '    o.pts=P.map(function(p){return [Math.round(p.x),Math.round(p.y)];});',
  '    o.pair=[];for(var i=0;i<4;i++)for(var j=i+1;j<4;j++){var dx=P[i].x-P[j].x,dy=P[i].y-P[j].y;o.pair.push(i+\'-\'+j+\':\'+Math.round(Math.hypot(dx,dy))+\'px\');}',
  '    /* 棋子头顶(局部y≈2.55)到脚 的投影像素高，身宽≈高*0.5 */',
  '    var p0=G3.pawns[0];',
  '    var top=p0.position.clone();top.y+=2.55;var foot=p0.position.clone();foot.y+=.1;',
  '    var a=px(top),b2=px(foot);o.pawnH=Math.round(Math.hypot(a.x-b2.x,a.y-b2.y));',
  '    o.pawnW=Math.round(o.pawnH*.5);',
  '  }',
  '  document.getElementById(\'__dbg\').textContent=JSON.stringify(o);',
  '  }catch(e){document.getElementById(\'__dbg\').textContent=\'ERR \'+(e.stack||e);}',
  '},2500);});',
  '</script>'
].join('\n'));
fs.writeFileSync('C:/Users/aa109/Desktop/AIGame/_shots/_dbg3d.html', html);
const out = execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-first-run',
   '--window-size=1920,1080', '--virtual-time-budget=6000', '--dump-dom',
   'file:///C:/Users/aa109/Desktop/AIGame/_shots/_dbg3d.html?demo=1&still'],
  { stdio: 'pipe', timeout: 120000, maxBuffer: 1 << 26 }).toString();
const m = out.match(/<div id="__dbg">([^<]*)<\/div>/);
console.log(m ? m[1] : 'no dbg output');
