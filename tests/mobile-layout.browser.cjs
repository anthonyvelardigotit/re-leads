// Optional real-browser verification: npm install playwright; npx playwright install chromium;
// node tests/mobile-layout.browser.cjs
// All external requests are blocked. No production analytics, email, or real submissions.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const types = {'.html':'text/html','.css':'text/css','.js':'application/javascript',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.mp4':'video/mp4'};
const server = http.createServer((req,res) => {
  const url = new URL(req.url,'http://localhost');
  const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);res.end();return;
  }
  res.setHeader('Content-Type',types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
const pages = ['index','swampscott-buyers-agent','marblehead-buyers-agent','north-shore-buyers-agent',
  'marblehead-property-management','danvers-property-management','nahant-property-management',
  'beverly-property-management','salem-property-management','north-shore-real-estate',
  'north-shore-property-management','free-rent-analysis','calculator','property-management-fee-calculator',
  'rent-or-sell-calculator','marblehead-homes-for-sale','about','thankyou'];
(async () => {
  let browser;
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:'+server.address().port;
  try {
    browser=await chromium.launch({headless:true});
    for (const width of [320,390,768,1440]) {
      const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
      await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
      const page=await context.newPage();
      for (const slug of pages) {
        const label=slug+' at '+width;
        await page.goto(base+'/'+slug+'.html',{waitUntil:'domcontentloaded'});
        const logo=page.locator('.av-mobile-logo img').first();
        await logo.waitFor({state:'visible'});
        assert((await logo.evaluate(el=>el.currentSrc)).endsWith(width<=900?'/logo-mobile.webp':'/logo.png'),label+' responsive logo');
        if (width<=900) {
          const field=page.locator('form input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):visible, form select:visible, form textarea:visible').first();
          if (await field.count()) {
            assert((await field.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)))>=16,label+' field font');
            assert((await field.boundingBox()).height>=44,label+' field height');
          }
          const menu=page.locator('button.hamburger:visible,button.menu:visible,button.menu-button:visible').first();
          if (await menu.count()) {
            assert.equal(await menu.getAttribute('aria-expanded'),'false',label+' menu starts closed');
            await menu.click();
            assert.equal(await menu.getAttribute('aria-expanded'),'true',label+' menu opens');
            const links=page.locator('.nav-links').first();
            assert(await links.isVisible(),label+' visible links');
            assert((await links.locator('a').first().boundingBox()).height>=44,label+' link target');
            await page.keyboard.press('Escape');
            assert.equal(await menu.getAttribute('aria-expanded'),'false',label+' Escape closes menu');
          }
          // The page-level document should not scroll horizontally; tables have their own wrappers.
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' horizontal overflow');
        }
        if (width<=600 && await page.locator('.mobile-contact').count() && await page.locator('form').count()) {
          const bar=page.locator('.mobile-contact');
          const firstForm=page.locator('form').first();
          await firstForm.scrollIntoViewIfNeeded();
          await page.waitForFunction(()=>document.querySelector('.mobile-contact').classList.contains('av-contact-out-of-way'));
          assert(!(await bar.isVisible()),label+' contact bar clears form');
          await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});
          // Short pages may show a form at the top; only require a bar for pages where forms are offscreen.
          await page.waitForTimeout(250);
          if (await page.evaluate(()=>[...document.forms].every(f=>f.getBoundingClientRect().top>=innerHeight-72))) {
            assert(await bar.isVisible(),label+' contact bar returns');
          }
        }
        console.log('PASS',label);
      }
      await context.close();
    }
  } finally {if(browser)await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
