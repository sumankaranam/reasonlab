import assert from 'node:assert/strict';
const {chromium}=await import('../../work/browser-check/node_modules/playwright/index.mjs');
const base=process.env.FR_BASE||'http://127.0.0.1:5188';
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH});
try{
 const page=await browser.newPage({viewport:{width:320,height:810}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/');
 await page.locator('.maths-home a').click();
 for(const topic of ['sphere','square','circle','pythagoras']){
  await page.locator('#topics a[href="#'+topic+'"]').click();
  await page.locator('#topics a[href="#'+topic+'"][aria-current]').waitFor();
  const result=page.locator('#result');
  const before=await result.innerText();
  await page.locator('#v0').press('End');
  assert.notEqual(await result.innerText(),before);
  await page.locator('#v1').press('End');
  await page.locator('#v2').press('End');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator('#reset').click();
  assert.equal(await result.innerText(),before);
  await page.locator('#play').click();
  await page.locator('#play').filter({hasText:'Pause'}).waitFor();
  await page.locator('#play').click();
  await page.locator('#reset').click();
  if(topic==='circle')await page.locator('#v2').press('End');
  await page.locator('.board').screenshot({path:'work/'+topic+'.png'});
 }
 assert.deepEqual(errors,[]);
 console.log('PASS all four visual maths topics and controls at 320px');
}finally{await browser.close()}
