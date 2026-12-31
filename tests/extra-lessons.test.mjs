import {test} from 'node:test';
import assert from 'node:assert/strict';
import {extras} from '../public/extra-lessons.js';

for(const [name,lesson] of Object.entries(extras)) test(name+' examples and traces',()=>{
  for(const [n,input] of lesson.examples.entries()) {
    for(const method of [false,true]) {
      const frames=lesson.run(input,method);
      for(const f of frames) {
        assert.ok(f.text && lesson.draw(f).length);
        if(name==='coins') {
          assert.equal(f.used.reduce((a,b)=>a+b,0),f.amount);
          assert.ok(f.used.every(c=>input.slice(1).includes(c)));
        } else {
          assert.equal(f.path[0],0);
          assert.equal(f.path.slice(1).reduce((sum,i,k)=>{
            const j=f.path[k];
            assert.equal(Math.abs(i%6-j%6)+Math.abs(Math.floor(i/6)-Math.floor(j/6)),1);
            assert.ok(+input[i]);
            return sum+Number(input[i]);
          },0),f.cost);
        }
      }
      const last=frames.at(-1);
      if(name==='coins') {
        assert.equal(last.amount,input[0]);
        assert.equal(last.used.length,(method?[2,2,3]:[3,5,3])[n]);
      } else {
        assert.equal(last.path.at(-1),29);
        if(name==='route') assert.equal(last.cost,[11,9,9][n]);
        else if(!method) assert.equal(last.cost,9);
        else if(n===0) assert.equal(last.cost,13);
      }
    }
  }
});
