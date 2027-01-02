import assert from 'node:assert/strict';
const {chromium}=await import('../../work/browser-check/node_modules/playwright/index.mjs');
const base=process.env.FR_BASE||'http://127.0.0.1:5188';
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH});
try{
 const p=await browser.newPage({viewport:{width:320,height:780}});
 p.setDefaultTimeout(4000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'/lessons');
 const urls=await p.locator('article a').evaluateAll(links=>links.map(a=>a.href));
 assert.equal(urls.length,26);
 for(const url of urls){
  await p.goto(url);
  await p.locator('#play').waitFor();
  assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://reasonlab.simstart.workers.dev'+new URL(url).pathname);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),url);
  await p.locator('#play').click();
  if(url.endsWith('/science/gravity')){
   await p.locator('#time').press('End');
   assert.equal(await p.getByText('Landed',{exact:true}).count(),3);
  }
 }
 await p.goto(base+'/stats');
 await p.getByText(/Sign in with the owner/).waitFor();
 assert.equal(await p.locator('#report').isVisible(),false);
 await p.route('**/auth-client.js',r=>r.fulfill({contentType:'text/javascript',body:"export const onAccountChange=()=>{},ownerStats=async()=>Response.json({today:'2027-01-01',rows:[{day:'2027-01-01',page:'hub',visits:2,page_views:3},{day:'2026-12-29',page:'maths',visits:3,page_views:4},{day:'2027-01-01',page:'start.sphere',visits:0,page_views:1}]})"}));
 await p.reload();
 await p.locator('#report').waitFor();
 assert.equal(await p.locator('.tile b').first().innerText(),'7');
 await p.selectOption('#range','1');
 assert.equal(await p.locator('.tile b').first().innerText(),'3');
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 console.log('PASS 26 simulation pages and owner dashboard with simulated sign-in');
}finally{await browser.close()}
