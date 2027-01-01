import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,urlFor} from '../public/catalog.js';
import {worlds,landing,fallen} from '../public/gravity.js';
import {dashboard,validSignal,increment} from '../worker/stats.js';
import {DatabaseSync} from 'node:sqlite';

test('18 distinct readable simulation URLs',()=>{
 const urls=catalog.map(([id])=>urlFor(id));
 assert.equal(new Set(urls).size,18);
 assert.ok(urls.every(s=>/^\/[a-z/-]+$/.test(s)));
});
test('fall times obey square law and stop at ground',()=>{
 for(const [,g] of worlds){
  const t=landing(5,g);
  assert.equal(landing(20,g),2*t);
  assert.ok(Math.abs(fallen(5,g,t/2)-1.25)<1e-8);
  assert.equal(fallen(5,g,t*2),5);
 }
});
test('only bounded simulation counters allowed',()=>{
 for(const [id] of catalog)assert.ok(validSignal({metric:'open.'+id,count:1}));
 for(const bad of [{metric:'open.random',count:1},{metric:'seconds.lift',count:1801},{metric:'finish.gravity',count:2},{metric:'return',count:1,person:42}])assert.ok(!validSignal(bad));
});
test('stats require a verified Google owner before any database call',async()=>{
 const url='https://example.org/api/stats';
 const req=new Request(url,{headers:{Authorization:'Bearer example'}});
 const env={get USAGE_DB(){throw Error('unexpected database access')}};
 assert.equal((await dashboard(new Request(url),env)).status,401);
 for(const email of ['other@example.org','sumanmighty@gmail.com']){
  const user={email,email_confirmed_at:'date',identities:[{provider:'google',identity_data:{email,email_verified:email.startsWith('other')}}]};
  assert.equal((await dashboard(req,env,async()=>Response.json(user))).status,403);
 }
});
test('aggregate updates preserve old counts and the dashboard is uncached',async()=>{
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec('CREATE TABLE usage_totals(day text,page text,page_views integer,visits integer)');
 const db={prepare(sql){return {bind(...args){const stmt=sqlite.prepare(sql);return {run:()=>stmt.run(...args),all:()=>({results:stmt.all(...args)})}}}}};
 await increment(db,{page:'maths',visit:true});
 await increment(db,{page:'maths',visit:false});
 await increment(db,{metric:'start.sphere',count:1});
 const email='sumanmighty@gmail.com';
 const res=await dashboard(new Request('https://example.org/api/stats',{headers:{Authorization:'Bearer fixture'}}),{USAGE_DB:db},async()=>Response.json({email,email_confirmed_at:'date',identities:[{provider:'google',identity_data:{email,email_verified:true}}]}));
 assert.equal(res.status,200);
 assert.match(res.headers.get('cache-control'),/no-store/);
 const {rows}=await res.json();
 assert.equal(rows.length,2);
 assert.equal(rows.find(r=>r.page==='maths').page_views,2);
 assert.equal(rows.find(r=>r.page==='maths').visits,1);
 sqlite.close();
});
