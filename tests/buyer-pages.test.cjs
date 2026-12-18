const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = path.resolve(__dirname,'..');
const markets = ['swampscott','marblehead','north-shore'];
(async () => {
  const server = http.createServer((req,res) => {
    const pathname = new URL(req.url,'http://localhost').pathname;
    const file = path.join(root,pathname==='/'?'index.html':pathname);
    if (!file.startsWith(root+path.sep) || !fs.existsSync(file)) {res.writeHead(404);return res.end();}
    res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});
  try {
    for (const market of markets) {
      const page=await browser.newPage();
      let accept=false, calls=0, captured;
      await page.route('**/*',async route=>{
        const u=route.request().url();
        if(u=== 'https://api.web3forms.com/submit'){
          calls++;captured=route.request().postData();
          return route.fulfill({status:accept?200:400,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({success:accept})});
        }
        if(u.startsWith(base))return route.continue();
        return route.abort();
      });
      await page.setViewportSize({width:1440,height:1000});
      await page.goto(base+'/'+market+'-buyers-agent.html');
      assert.equal(await page.locator('h1').count(),1);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://avrealtymanagement.com/'+market+'-buyers-agent.html');
      assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'index,follow,max-image-preview:large');
      assert.equal(JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'].length,5);
      assert(await page.locator('figure img').evaluate(img=>img.complete&&img.naturalWidth>0));
      for (const width of [1440,375,320]) {
        await page.setViewportSize({width,height:900});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), market+' overflow at '+width);
      }
      for(const href of await page.locator('a[href^="/"]').evaluateAll(links=>links.map(a=>a.getAttribute('href')))){
        assert(fs.existsSync(path.join(root,href==='/'?'index.html':href)),href);
      }
      await page.locator('[data-buyer-action="consultation"]').click();
      await page.locator('button[type=submit]').click();
      assert.equal(calls,0,'required name and email must block submission');
      await page.locator('[name=name]').fill('Mock Test');
      await page.locator('[name=email]').fill('test@example.com');
      await page.locator('button[type=submit]').click();
      await page.locator('#buyer-status').waitFor({state:'visible'});
      assert.equal(calls,1);assert.equal(await page.locator('[name=name]').inputValue(),'Mock Test');
      assert(captured.includes(market+'-buyers-agent'));
      assert.equal(await page.evaluate(()=>dataLayer.filter(x=>x[0]==='event'&&x[1]==='generate_lead').length),0);
      accept=true;
      await page.evaluate(()=>{window.gtag=(...args)=>{if(args[1]==='generate_lead')sessionStorage.setItem('test_event',JSON.stringify(args));};});
      await Promise.all([page.waitForURL('**/thankyou.html?buyer_confirmation=1'),page.locator('button[type=submit]').click()]);
      assert.equal(calls,2);
      const event=JSON.parse(await page.evaluate(()=>sessionStorage.getItem('test_event')));
      assert.equal(event[2].buyer_market,market);
      assert(!JSON.stringify(event).includes('test@example.com'));
      assert.equal(await page.evaluate(()=>dataLayer.filter(x=>x[0]==='event'&&x[1]==='generate_lead').length),0,'thank-you must not duplicate conversion');
      await page.close();
      console.log('PASS',market,'desktop + mobile layout, metadata, internal links, form validation, rejected/successful mocked submissions, conversion deduplication');
    }
  } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
