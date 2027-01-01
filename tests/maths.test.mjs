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
