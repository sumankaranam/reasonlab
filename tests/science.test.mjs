import test from 'node:test';
import assert from 'node:assert/strict';
import {experiments} from '../public/experiments.js';
import {area,urlFor,catalog} from '../public/catalog.js';
import {readFileSync} from 'node:fs';
const draw=(key,values,t=1)=>experiments[key].draw(values,t);
test('gallery links all nine science labs exactly once',()=>{
 const html=readFileSync('public/science.html','utf8');
 const rows=catalog.filter(([id])=>area(id)==='science');
 assert.equal(rows.length,9);
 for(const [id] of rows)assert.equal(html.split('href="'+urlFor(id)+'"').length,2);
});
test('all slider extremes and intermediate frames produce finite drawings',()=>{
 for(const lab of Object.values(experiments)){
  let combos=[[]];
  for(const [,lo,hi,d] of lab.controls)combos=combos.flatMap(v=>[lo,hi,d].map(x=>[...v,x]));
  for(const values of combos)for(const p of [0,.1,.25,.5,.75,1]){
   const [svg,stats,time]=lab.draw(values,p);
   assert.doesNotMatch(svg+JSON.stringify(stats),/NaN|Infinity|undefined/);
   assert.ok(time>0&&Number.isFinite(time));
  }
 }
});
test('period, launch symmetry and orbital scaling',()=>{
 assert.equal(draw('pendulum',[100,10])[2],2*draw('pendulum',[25,10])[2]);
 assert.equal(draw('projectile',[20,30])[1][0][1],draw('projectile',[20,60])[1][0][1]);
 assert.equal(draw('orbit',[2])[1][0][1],'2.83 years');
});
test('optics, waves, current, floating and balanced forces',()=>{
 assert.equal(draw('light',[30,1])[1][0][1],'30°');
 assert.equal(draw('sound',[100,20])[1][0][1],'3.43 m');
 assert.equal(draw('circuit',[6,10])[1][0][1],'0.6 A');
 assert.equal(draw('floating',[500,1000])[1][1][1],'50%');
 assert.equal(draw('force',[10,10,5])[1][1][1],'0 m/s²');
});
