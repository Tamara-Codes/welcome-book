const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 720 }, deviceScaleFactor: 4 });
  await ctx.addInitScript(() => { localStorage.setItem('guestbook.lang', 'hr'); });
  const p = await ctx.newPage();
  await p.goto('http://localhost:5181/mila', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const hdr = document.querySelector('header > div');
    const tag = hdr.querySelector('span.rounded-full'); const cta = hdr.querySelector('a[href="/#kontakt"]');
    const h1 = document.createElement('h1');
    h1.className = 'min-w-0 flex-1 truncate font-display text-base font-bold text-white';
    h1.textContent = 'Apartmani Mila';
    tag.replaceWith(h1); cta.remove();
    const el=[...document.querySelectorAll('section,div')].filter(e=>e.innerText&&e.innerText.trim().startsWith('Je li vam se svidio')).pop();
    if (el) { let t=el; while (t.parentElement && t.parentElement.innerText.trim().startsWith('Je li vam se svidio')) t=t.parentElement; t.style.visibility='hidden'; }
    window.scrollTo(0, 300);
  });
  await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelectorAll('body *').forEach(el => { const cs = getComputedStyle(el); if ((cs.position==='fixed'||cs.position==='sticky') && !el.closest('header') && !el.closest('nav') && el.tagName!=='HEADER' && el.tagName!=='NAV') { const r=el.getBoundingClientRect(); if (r.width < 120) el.style.display='none'; } }); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: require('path').join(__dirname,'phone-raw.png') });
  await b.close();
})();
