import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'../../work/browser-check/node_modules/playwright/index.mjs');
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH});
try{
 const p=await browser.newPage({viewport:{width:320,height:780}});
 p.setDefaultTimeout(8000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const base=process.env.FR_BASE||'http://127.0.0.1:5188';
 await p.goto(base+'/science');
 await p.waitForSelector('[data-lab="orbit"] circle');
 const urls=await p.locator('.labs a').evaluateAll(list=>list.map(a=>a.href));
 assert.equal(new Set(urls).size,9);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'gallery width');
 for(const url of urls){
  await p.goto(url);
  await p.waitForSelector('#more-lessons');
  const button=p.locator('#play');
  await button.click();
  await p.waitForFunction(()=>document.querySelector('#play').textContent==='Pause');
  await button.click();
  for(const slider of await p.locator('#controls input').all())await slider.press('End');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),url);
  assert.doesNotMatch(await p.locator('.board').innerHTML(),/NaN|Infinity/);
  await p.locator('#reset').click();
  assert.equal(await p.locator('#controls input').last().inputValue(),'0');
  console.log('PASS',url);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
