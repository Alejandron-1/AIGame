'use strict';
const { execFileSync } = require('child_process');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FILE = 'C:/Users/aa109/Desktop/AIGame/二年级/数学大富翁经典版.html';
const url = q => 'file:///' + encodeURI(FILE.split('\\').join('/')) + (q || '');
const shots = [
  ['dm-01-setup', '?still=1'],
  ['dm-02-board', '?still=1&autostart=1'],
];
for (const [nm, q] of shots) {
  execFileSync(CHROME, ['--headless=new', '--enable-unsafe-swiftshader', '--hide-scrollbars',
    '--window-size=1600,900', '--virtual-time-budget=6000',
    '--screenshot=C:/Users/aa109/Desktop/AIGame/_shots/' + nm + '.png', url(q)], { stdio: 'pipe', timeout: 120000 });
  console.log('OK', nm);
}
