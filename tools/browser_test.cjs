// Optional test suite. Requires Playwright and Edge. No new image downloads.
// With a folder argument, print top matches for the JPEG, PNG and WebP files there.
const { chromium } = require('playwright');
const path = require('node:path'), fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const url = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
(async()=>{
  const browser = await chromium.launch({channel:'msedge',headless:true,
    args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
  const errors=[], external=[];
  try{
    const p = await browser.newPage({geolocation:{latitude:28.63,longitude:77.218},permissions:['geolocation','camera']});
    p.on('pageerror',err=>errors.push(err.message));
    p.on('request',req=>{ if(req.url().startsWith('http'))external.push(req.url()); });
    p.setDefaultTimeout(15000);
    const click = selector => p.locator(selector).first().click();
    const wait = selector => p.locator(selector).first().waitFor({timeout:85000});
    await p.goto(url);
    for(const key of ['phone','laptop','charger','battery','audio','microwave']){
      await click('nav [data-go="scan"]');
      await click('[data-action="samples"]');
      await click('[data-sample="'+key+'"]');
      await wait('.review h1');
      assert.equal(await p.locator('[data-confirm]').first().getAttribute('data-confirm'),key);
    }
    await click('[data-action="change"]');
    await p.selectOption('#correction','battery');
    await click('[data-action="correct"]');
    await click('[data-action="route"]');
    assert.equal(await p.locator('.branch').count(),0);
    await p.selectOption('#deviceSelect','charger');
    await click('.more');
    assert.equal(await p.locator('.branch').count(),12);
    await click('[data-action="location"]');
    await p.fill('#cityQuery','110001');
    await click('[data-city="New Delhi"]');
    assert.match(await p.locator('.branch-title').first().innerText(),/Odeon/);
    await click('[data-action="geo"]');
    await wait('.branch-title small');
    assert.match(await p.locator('.branch-title').first().innerText(),/Odeon/);
    await click('nav [data-go="scan"]');
    await click('[data-action="camera"]');
    await wait('#shutter:enabled');
    await click('#shutter');
    await wait('.review h1');
    for(const width of [320,360,390,768,960,1280,1440]){
      await p.setViewportSize({width,height:840});
      for(const page of ['scan','centres','guide']){
        await click('nav [data-go="'+page+'"]');
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow on '+page+' at '+width);
      }
    }
    await p.fill('#query','macbook');
    await click('[data-item="laptop"]');
    await wait('.steps');
    await p.setInputFiles('#upload',{name:'bad.jpg',mimeType:'image/jpeg',buffer:Buffer.from('invalid')});
    await wait('.review h1');
    assert.match(await p.locator('.review').innerText(),/could not be opened/);
    await p.evaluate(async()=>{
      const c=document.createElement('canvas');
      c.width=200;c.height=360;
      c.getContext('2d').fillRect(0,0,200,360);
      const file=await new Promise(ok=>c.toBlob(ok));
      await scan(file);
    });
    assert.match(await p.locator('.review').innerText(),/too dark/);
    const denied=await browser.newPage({permissions:[]});
    await denied.goto(url);
    await denied.evaluate(()=>Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:(_,fail)=>fail()}}));
    await denied.click('[data-action="location"]');
    await denied.click('[data-action="geo"]');
    await denied.waitForSelector('.error');
    await denied.fill('#cityQuery','Gurgaon');
    await denied.click('[data-city="Gurugram"]');
    assert.equal(await denied.locator('#city').innerText(),'Gurugram');
    await denied.close();
    if(process.argv[2]){
      const dir=path.resolve(process.argv[2]);
      for(const file of fs.readdirSync(dir).filter(f=>/\.(jpe?g|webp|png)$/i.test(f))){
        await p.setInputFiles('#upload',path.join(dir,file));
        await wait('.review h1');
        console.log(file,await p.locator('.review h1').innerText(),await p.locator('[data-confirm]').evaluateAll(bs=>bs.map(b=>b.dataset.confirm)));
      }
    }
    assert.deepEqual(external,[]);
    assert.deepEqual(errors,[]);
    console.log('PASS. Samples, camera, correction, location, guide, file errors and responsive layout. No external HTTP requests.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

