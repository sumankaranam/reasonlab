import assert from 'node:assert/strict';
const {chromium}=await import('../../work/browser-check/node_modules/playwright/index.mjs');
const base=process.env.FR_BASE||'http://127.0.0.1:5188';const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH});
try{
const context=await browser.newContext({viewport:{width:390,height:844}});await context.addInitScript(()=>localStorage.setItem('reasonlab-usage-optout','true'));const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(base+'/');await page.locator('#explore-guest').waitFor();assert.equal(await page.locator('.path-card').count(),6);assert.equal(await page.locator('#account-link').count(),1);await page.screenshot({path:'work/landing-welcome-mobile.png',fullPage:true});
assert.deepEqual(await page.locator('.home-grid a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),['/adventures.html','#languages','/discover.html','/algorithms.html','/maths.html','/science']);
await page.locator('#explore-guest').click();
await page.locator('#today-title').waitFor();await page.locator('.path-grid').waitFor();assert.equal(await page.locator('.path-grid .path-card').count(),6);await page.reload();await page.locator('.path-grid').waitFor();
await page.locator('a[href="/algorithms.html"]').click();
await page.locator('#next').click();
assert.match(await page.locator('#counter').innerText(),/Step 2 of/);
await page.locator('#back').click();
await page.setViewportSize({width:320,height:800});
for (const topic of ['lift','tour','sort','search','maze','route','coins']) {
  await page.locator('#topics a[href="#'+topic+'"]').click();
  await page.locator('#topics a[aria-current="page"][href="#'+topic+'"]').waitFor();
  const methods = page.locator('#method button');
  assert.equal(await methods.count(),2);
  await methods.nth(1).click();
  assert.equal(await methods.nth(1).getAttribute('aria-pressed'),'true');
  await page.locator('#timeline').press('End');
  assert.equal(await page.locator('#next').isDisabled(),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
}
await page.locator('a[data-hub]').click();
await page.locator('.path-grid').waitFor();
await page.setViewportSize({width:390,height:844});
await page.locator('a[href="#languages"]').click();await page.locator('.language-grid').waitFor();assert.equal(await page.locator('.coming-soon').count(),4);assert.equal(await page.locator('.language-path').count(),3);assert.equal(await page.locator('a[href="/tamil.html"]').count(),1);assert.equal(await page.locator('a[href="/kannada.html"]').count(),1);assert.equal(await page.locator('.coming-soon a,.coming-soon button').count(),0);await page.locator('.language-grid a[href="/french.html"]').click();await page.locator('[data-lesson="sound-hello"]').first().click();await page.locator('[data-cards="sound-hello"]').first().click();await page.locator('a[data-hub]').click();await page.locator('#exit[open]').waitFor();await page.locator('#leave').click();await page.waitForURL(/#explore/);await page.locator('.path-grid').waitFor();
await page.locator('.path-card a[href="/adventures.html"]').click();await page.locator('a[href="/kids.html"]').first().click();await page.locator('[data-setup="daily"]').click();await page.locator('#begin').click();await page.locator('a[data-hub]').click();await page.locator('#leave[open]').waitFor();await page.locator('#stay').click();assert.match(page.url(),/kids/);await page.locator('a[data-hub]').click();await page.locator('#discard').click();await page.locator('.path-grid').waitFor();
await page.locator('.path-card a[href="/discover.html"]').click();await page.locator('[data-start="preferences"]').click();assert.equal(await page.locator('#begin').isDisabled(),true);assert.equal(await page.locator('#self16').count(),1);await page.locator('a[data-hub]').click();await page.locator('.path-grid').waitFor();
await page.setViewportSize({width:320,height:844});for(const theme of ['classic','unicorn','racing','fairytale','space','ocean']){await page.locator('#learning-theme').selectOption(theme);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}await page.screenshot({path:'work/landing-hub-mobile.png',fullPage:true});
await context.route('**/auth-client.js',r=>r.fulfill({contentType:'text/javascript',body:`export const authConfig={googleEnabled:true,emailEnabled:false},configured=true,initializationError=null;export const service={user:async()=>({id:'11111111-1111-4111-8111-111111111111',email:'adult@example.test'}),signOut:async()=>{}};export const onAccountChange=()=>{};`}));await page.evaluate(()=>sessionStorage.removeItem('reasonlab-explore'));await page.goto(base+'/');await page.getByText('YOUR LEARNING HOME',{exact:true}).waitFor();assert.equal(await page.locator('#explore-guest').count(),0);assert.equal(await page.locator('#child-signout').count(),1);
const blocked=await browser.newContext();await blocked.addInitScript(()=>{Storage.prototype.getItem=()=>{throw Error('blocked')};Storage.prototype.setItem=()=>{throw Error('blocked')};});const p=await blocked.newPage();await p.goto(base+'/');await p.locator('#explore-guest').click();await p.locator('.path-grid').waitFor();await blocked.close();
assert.deepEqual(errors,[]);console.log('PASS welcome/guest return, six activity paths, language availability, French resume exit, reasoning discard guard, age gate, signed-in hub, storage failure and all-theme 320px layouts. Auth mocked.');
}finally{await browser.close();}
