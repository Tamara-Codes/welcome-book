const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const D = __dirname;
(async () => {
  const qr = fs.readFileSync(path.join(D,'qr.svg'), 'utf8');
  fs.writeFileSync(path.join(D,'build.html'), fs.readFileSync(path.join(D,'flyer.html'),'utf8').split('%%QR%%').join(qr));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 582, height: 816 }, deviceScaleFactor: 2 });
  await p.goto('file://'+path.join(D,'build.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  console.log(await p.evaluate(() => [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+f.weight).join(',')));
  // overflow check
  console.log(await p.evaluate(() => [...document.querySelectorAll('.page')].map(pg => { const r = pg.getBoundingClientRect(); const els=[...pg.querySelectorAll('*')].filter(e=>!e.classList.contains('wash')&&!e.classList.contains('waves')&&!e.closest('.waves')); let maxB=0; els.forEach(e=>{maxB=Math.max(maxB,e.getBoundingClientRect().bottom-r.top)}); return {h:r.height, maxBottom:maxB}; })));
  await p.pdf({ path: path.join(D,'out.pdf'), preferCSSPageSize: true, printBackground: true });
  const pages = await p.$$('.page');
  for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(D,`page${i+1}.png`) });
  await b.close();
})();
