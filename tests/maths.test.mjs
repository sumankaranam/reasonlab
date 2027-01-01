import test from 'node:test';
import assert from 'node:assert/strict';
import {slices,square,sectors,corners} from '../public/maths-model.js';
test('disc symmetry, midpoint volume and convergence',()=>{
 for(const R of [1,5,10]){
  let error=Infinity;
  for(let n=2;n<=80;n++){
   const discs=slices(R,n);
   assert.ok(Math.abs(discs[0].area-discs.at(-1).area)<1e-9);
   const e=discs.reduce((v,d)=>v+d.volume,0)-4*Math.PI*R**3/3;
   assert.ok(e>0&&e<error);
   error=e;
  }
 }
});
test('four pieces cover the square and corner triangles enclose a square',()=>{
 for(let x=1;x<=9;x++)for(let y=1;y<=9;y++){
  assert.equal(square(x,y).reduce((a,b)=>a+b),(x+y)**2);
  const p=corners(x,y);
  p.forEach(([u,v],i)=>{
   const [a,b]=p[(i+1)%4], [c,d]=p[(i+3)%4];
   assert.equal((a-u)**2+(b-v)**2,x*x+y*y);
   assert.equal((a-u)*(c-u)+(b-v)*(d-v),0);
  });
 }
});
test('rearranged sectors retain area and approach rectangle dimensions',()=>{
 let last=0;
 for(let n=4;n<=64;n+=2){
  const {halfWidth:w,height:h,angle}=sectors(5,n);
  assert.ok(Math.abs(n*angle*25-25*Math.PI)<1e-9);
  assert.ok(Math.abs(w*w+h*h-25)<1e-9);
  assert.ok(n*w>last && n*w<Math.PI*5);
  last=n*w;
 }
});

import {solid,equivalent,dice,unit,roots,slopes} from '../public/maths-model.js';

test('cone and square pyramid share slice areas and volume',()=>{
 const {base,side,section,volume}=solid(3,5,50);
 assert.ok(Math.abs(side**2-9*Math.PI)<1e-10);
 assert.equal(section,base/4);
 assert.ok(Math.abs(volume-15*Math.PI)<1e-10);
 assert.equal(solid(3,5,0).section,0);
 assert.equal(solid(3,5,100).section,base);
});
test('splitting a strip preserves every allowed fraction',()=>{
 for(let d=1;d<=10;d++)for(let n=0;n<=d;n++)for(let k=1;k<=5;k++){
  const [a,b]=equivalent(n,d,k);
  assert.equal(b,k*d);
  assert.equal(a*d,n*b);
 }
});
test('dice totals partition the 36 equally likely ordered outcomes',()=>{
 const rows=Array.from({length:11},(_,i)=>dice(i+2));
 assert.deepEqual(rows.map(r=>r.length),[1,2,3,4,5,6,5,4,3,2,1]);
 assert.equal(new Set(rows.flat().map(String)).size,36);
});
test('unit circle coordinates agree at all four cardinal angles',()=>{
 [[1,0],[0,1],[-1,0],[0,-1],[1,0]].forEach(([x,y],i)=>{
  const [u,v]=unit(i*90);
  assert.ok(Math.hypot(u-x,v-y)<1e-10);
 });
});
test('quadratic solutions include both, repeated and absent roots',()=>{
 assert.deepEqual(roots(1,-4),[-1,3]);
 assert.deepEqual(roots(-2,0),[-2]);
 assert.deepEqual(roots(0,1),[]);
});
test('secant slopes approach the tangent from positive gaps',()=>{
 for(let x=-2;x<=2;x++){
  for(const d of [2,1,.01]){
   const {secant,tangent}=slopes(x,d);
   assert.ok(Math.abs(secant-((x+d)**2-x*x)/d)<1e-10);
   assert.ok(Math.abs(secant-tangent-d)<1e-10);
  }
  assert.equal(slopes(x,0).tangent,2*x);
 }
});
