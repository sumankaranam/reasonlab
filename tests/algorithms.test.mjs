import test from 'node:test';
import assert from 'node:assert/strict';
import {lift,sortSteps,searchSteps,tourSteps} from '../public/algorithm-core.js';

test('lift traces preserve calls, distance and every intermediate floor',()=>{
  const calls = [8,2,6,1,5];
  for (const sweep of [false,true]) {
    const frames = lift(calls,sweep);
    assert.deepEqual(frames[0].waiting,calls);
    assert.deepEqual(frames.at(-1).visited,sweep ? [5,6,8,2,1] : calls);
    assert.equal(frames.at(-1).distance,sweep ? 11 : 23);
    assert.ok(frames.slice(1).every((frame,i)=>Math.abs(frame.floor-frames[i].floor)<=1));
  }
  assert.deepEqual(lift([1,3],true).at(-1).visited,[3,1]);
});

test('both sorts handle ties and reverse order without changing the input',()=>{
  for (const input of [[2,2,1],[1,2,3],[4,3,2,1]]) {
    for (const insertion of [false,true]) {
      const frames = sortSteps(input,insertion);
      assert.deepEqual(frames.at(-1).values,[...input].sort((a,b)=>a-b));
      assert.deepEqual(frames[0].values,input);
      const inversions = input.reduce((n,x,i)=>n+input.slice(i+1).filter(y=>y<x).length,0);
      assert.equal(frames.at(-1).swaps,inversions);
    }
  }
});

test('search finds both ends and terminates for absent values',()=>{
  const values = [2,5,8,11,14,17,20,23,26,29,32,35];
  for (let target=1;target<=40;target++) {
    for (const binary of [false,true]) {
      const end = searchSteps(values,target,binary).at(-1);
      assert.equal(end.found,values.includes(target));
      assert.equal(end.current,values.indexOf(target));
      assert.ok(end.checks <= (binary ? 4 : 12));
    }
  }
});

test('exact tour tests every order and beats greedy on the first map',()=>{
  const points = [[52,186],[78,38],[184,185],[278,95],[390,45],[411,204],[178,46]];
  const exact = tourSteps(points,true).at(-1);
  const greedy = tourSteps(points,false).at(-1);
  assert.equal(exact.checked,720);
  assert.ok(exact.length<greedy.length);
  for (const {path} of [exact,greedy]) {
    assert.deepEqual(path.slice(0,-1).sort(),[0,1,2,3,4,5,6]);
    assert.equal(path.at(-1),0);
  }
  assert.equal(tourSteps([[0,0],[1,0],[1,1],[0,1]],true).at(-1).length,4);
});
