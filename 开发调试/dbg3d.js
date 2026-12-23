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
  '  o.three=typeof THREE!==\'undefined\';',
  '  o.g3=typeof G3!==\'undefined\'&&!!G3;',
  '  if(typeof G3!==\'undefined\'&&G3){',
  '    o.children=G3.scene.children.length;',
  '    o.camPos=G3.cam.position.toArray().map(function(v){return Math.round(v*10)/10});',
  '    o.tris=G3.r.info?G3.r.info.render.triangles:\'?\';',
  '    o.calls=G3.r.info?G3.r.info.render.calls:\'?\';',
  '    o.geoms=G3.r.info&&G3.r.info.memory?G3.r.info.memory.geometries:\'?\';',
  '    var m=MAP[3].mesh; o.tilePos=m.position.toArray().map(function(v){return Math.round(v*10)/10});',
  '    o.tileVis=m.visible; o.tileParent=!!m.parent;',
  '    o.pawns=G3.pawns.length;o.pawnPos=G3.pawns.map(function(p){return [Math.round(p.position.x*10)/10,Math.round(p.position.z*10)/10];});o.cam=G3.cam.position.toArray().map(function(v){return Math.round(v);});o.tris=G3.r.info.render.triangles;',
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
