'use strict';
/* 组装 intrepidcoder/monopoly 原版单文件基线（全部用 split/join 注入，避免 $ 模式展开） */
const fs = require('fs');
const rd = f => fs.readFileSync('C:/Users/aa109/Desktop/AIGame/_rd_mono_' + f, 'utf8');
const OUT = 'C:/Users/aa109/Desktop/AIGame/二年级/数学大富翁经典版.html';
const inject = (html, marker, content) => {
  const tag = '<script>' + marker + '</script>';
  if (!html.includes(tag)) { console.error('FAIL marker ' + marker); process.exit(1); }
  return html.split(tag).join('<script>\n' + content + '\n</script>');
};

let html = rd('index.html');
html = html.split('<script src="https://ajax.googleapis.com/ajax/libs/jquery/1.11.1/jquery.min.js">').join('<script>/*__JQUERY__*/</script>');
html = inject(html, '/*__JQUERY__*/', fs.readFileSync('C:/Users/aa109/Desktop/AIGame/_tmp_jquery.js', 'utf8'));
html = html.split('<script type="text/javascript" src="classicedition.js">').join('<script>/*__CLASSIC__*/</script>');
html = inject(html, '/*__CLASSIC__*/', rd('classicedition.js'));
html = html.split('<script type="text/javascript" src="newyorkcityedition.js">').join('');
html = html.split('<script type="text/javascript" src="ai.js">').join('<script>/*__AI__*/</script>');
html = inject(html, '/*__AI__*/', rd('ai.js'));
html = html.split('<script type="text/javascript" src="monopoly.js">').join('<script>/*__MONOPOLY__*/</script>');
html = inject(html, '/*__MONOPOLY__*/', rd('monopoly.js'));
/* 图片引用替换（纯文本替换值，无 $ 风险） */
html = html.replace('<img id="statsclose" src="images/close.png" title="Close" alt="x" />',
  '<span id="statsclose" title="Close" style="cursor:pointer;font-weight:900;color:#fff;font-size:20px;padding:4px 10px">✕</span>');
for (let i = 1; i <= 8; i++) {
  html = html.split('<img src="images/arrow.png" id="p' + i + 'arrow" class="money-bar-arrow" alt=">" />')
    .join('<span class="money-bar-arrow" id="p' + i + 'arrow">▶</span>');
  html = html.split('<img src="images/arrow.png" id="p' + i + 'arrow" class="money-bar-arrow" alt=">"/>')
    .join('<span class="money-bar-arrow" id="p' + i + 'arrow">▶</span>');
}

/* CSS 内联（menu 背景 png → 渐变） */
const css = rd('styles.css')
  .replace('background-image: url(images/menu_background.png);', 'background: linear-gradient(180deg,#3a5a7a,#2c465e);')
  .replace('background-image: url(images/menu_background_hover.png);', 'background: linear-gradient(180deg,#4a6a8a,#3a5a7a);');
html = html.split('<link rel="stylesheet" type="text/css" href="styles.css" />').join('<style>\n' + css + '\n</style>');

fs.writeFileSync(OUT, html);
console.log('baseline written:', Math.round(html.length / 1024) + 'KB');
