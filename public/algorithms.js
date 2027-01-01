import {extras} from './extra-lessons.js';
import {lift,sortSteps,searchSteps,tourSteps} from './algorithm-core.js';


const el = id => document.getElementById(id);
const numbers = [2,5,8,11,14,17,20,23,26,29,32,35];
const maps = [
  [[52,186],[78,38],[184,185],[278,95],[390,45],[411,204],[178,46]],
  [[47,55],[170,38],[360,46],[276,118],[65,210],[405,209],[188,190]],
  [[43,130],[100,45],[210,110],[300,39],[405,112],[290,210],[114,205]]
];
const lessons = {
  lift:{
    title:'Lift scheduling', question:'Which floor comes next?',
    goal:'One lift starts at floor 4. Pick up everyone while travelling as few floors as you can.',
    methods:['First come, first served','Sweep up, then down (LOOK)'],
    rules:['Serve calls in the order they arrived, even if the lift passes a waiting floor.',
      'Serve floors above you in order. Turn at the last call and collect the remaining passengers on the way down.'],
    prompt:'Call order · distinct floors 1–8 except 4',
    examples:[[8,2,6,1,5],[1,2,3,5,8],[7,3,8,2]],
    run:lift, measure:f=>f.distance + ' floors travelled',
    takeaway:'A sweep can save travel, but the first caller might wait longer. Try calling only floors below 4.'
  },
  tour:{
    title:'Travelling salesman', question:'Can you find the shortest round trip?',
    goal:'Visit all seven cities and return to A. Straight roads cost their length in map units.',
    methods:['Nearest neighbour','Try every order'],
    rules:['Always visit the nearest city you have yet to see. Ties go in alphabetical order.',
      'Test every possible order. The animation shows each new shortest tour and the final result.'],
    examples:maps, run:tourSteps,
    measure:f=>f.length.toFixed(1) + ' units' + (f.checked ? ' · ' + f.checked + ' tours' : ''),
    takeaway:'With six stops after A there are 6 × 5 × 4 × 3 × 2 × 1 = 720 orders. One extra stop would multiply that work by seven.'
  },
  sort:{
    title:'Sorting', question:'How can we put these bars in order?',
    goal:'Arrange the bars from shortest to tallest. Watch the highlighted pair before each swap.',
    methods:['Bubble sort','Insertion sort'],
    rules:['Compare neighbours from left to right. Each pass pushes a large bar to the right. Stop if nothing swaps.',
      'Grow an ordered group on the left. Slide each new bar left until it fits, like sorting cards in your hand.'],
    prompt:'Enter 3–9 numbers from 1 to 99',
    examples:[[6,2,5,1,4,3],[1,2,3,4,5,6],[6,5,4,3,2,1],[3,3,7,2,6]],
    run:sortSteps, measure:f=>f.comparisons + ' comparisons · ' + f.swaps + ' swaps',
    takeaway:'Try a nearly sorted list. Insertion sort can stop moving each new bar as soon as it fits. Both methods can take many steps in reverse order.'
  },
  search:{
    title:'Searching', question:'Where is the hidden number?',
    goal:'Look for a number in the ordered tiles. Faded tiles have been ruled out.',
    methods:['Linear search','Binary search'],
    rules:['Check one tile at a time, starting on the left. Stop at a match or the end.',
      'Check the middle tile. Because the list is sorted, one comparison can rule out half the remaining tiles.'],
    prompt:'Number to find · 1–40',examples:[[32],[2],[19],[23]],
    run:(input,binary)=>searchSteps(numbers,input[0],binary),
    measure:f=>f.checks + (f.checks === 1 ? ' check' : ' checks'),
    takeaway:'Binary search needs sorted data. Linear search can work on any list and wins when the first tile is the target.'
  }
};
Object.assign(lessons,extras);
let topic, lesson, example, input, steps, index, timer;
const buttons = el('method').querySelectorAll('button');
let method = 0;
const city = n => String.fromCharCode(65+n);
function draw(frame) {
  if (lesson.draw) return lesson.draw(frame);
  if (topic === 'lift') {
    const floors = Array.from({length:8},(_,i)=>8-i);
    return '<div class="building">' + floors.map(n=>'<div class="floor"><b>' + n + '</b><span>' +
      (n === frame.floor ? 'Lift' : '') + '</span>' +
      (frame.waiting.includes(n) ? '<em>Call ' + (input.indexOf(n)+1) + '</em>' : frame.visited.includes(n) ? 'Picked up' : '') +
      '</div>').join('') + '</div><div>Stops: ' + [4,...frame.visited].join(' → ') + '</div>';
  }
  if (topic === 'tour') {
    const route = frame.path.map(city).join(' → ');
    return '<svg viewBox="0 0 460 250" role="img" aria-label="Route ' + route + '">' +
      '<polyline points="' + frame.path.map(i=>input[i].join(',')).join(' ') + '" fill="none" stroke="currentColor" stroke-width="4"/>' +
      input.map(([x,y],i)=>'<g transform="translate(' + x + ',' + y + ')"><circle r="19" fill="' +
        (frame.path.at(-1) === i ? '#ffcf68' : frame.path.includes(i) ? '#b6e3ca' : 'white') +
        '" stroke="currentColor" stroke-width="2"/><text text-anchor="middle" y="7">' + city(i) + '</text></g>').join('') +
      '</svg><strong>' + route + '</strong>';
  }
  if (topic === 'sort') {
    const max = Math.max(...frame.values);
    return '<div class="bars">' + frame.values.map((n,i)=>'<span class="' +
      (frame.pair.includes(i) ? 'active' : frame.fixed.includes(i) ? 'done' : '') +
      '" style="height:' + (18+80*n/max) + '%">' + n + '</span>').join('') + '</div><span>Gold = comparing · Green = in order</span>';
  }
  return '<strong>Find ' + input[0] + '</strong><div class="tiles">' + numbers.map((n,i)=>
    '<span class="' + (i === frame.current ? (frame.found ? 'done' : 'active') : i < frame.low || i > frame.high ? 'out' : '') +
    '">' + n + '</span>').join('') + '</div>';
}
function pause() {
  clearInterval(timer);
  timer = null;
  el('play').textContent = index === steps?.length-1 ? 'Replay' : 'Play';
}
function show(step) {
  index = step;
  if(index>0)lessonStart();
  if(index>0&&index===steps.length-1)lessonEnd();
  const frame = steps[index];
  el('scene').innerHTML = draw(frame);
  el('counter').textContent = 'Step ' + (index+1) + ' of ' + steps.length;
  el('measure').textContent = lesson.measure(frame);
  el('timeline').value = index;
  el('explanation').textContent = frame.text;
  el('back').disabled = index === 0;
  el('next').disabled = index === steps.length-1;
  if (el('next').disabled) pause();
  else el('play').textContent = timer ? 'Pause' : 'Play';
}
function start() {
  pause();
  if (lesson.prompt) el('data').value = input.join(', ');
  el('error').textContent = '';
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i === method)));
  const runs = lesson.methods.map((_,i)=>lesson.run(input,i===1));
  steps = runs[method];
  el('rule').textContent = lesson.rules[method];
  el('timeline').max = steps.length-1;
  el('results').innerHTML = runs.map((run,i)=>{
    const last = run.at(-1);
    const path = topic === 'tour' ? last.path.map(city) : topic === 'lift' ? [4,...last.visited] : [];
    return '<p><strong>' + lesson.methods[i] + '</strong> · ' + lesson.measure(last) +
      (path.length ? '<br>' + path.join(' → ') : '') + '</p>';
  }).join('') + '<p>' + lesson.takeaway + '</p>';
  show(0);
}
function loadExample(n) {
  example = n % lesson.examples.length;
  input = lesson.examples[example];
  el('data').value = lesson.prompt ? input.join(', ') : '';
  start();
}
function choose() {
  const key = chosen();
  topic = Object.hasOwn(lessons,key) ? key : 'lift';
  lesson = lessons[topic];
  for (const link of el('topics').children) link.setAttribute('aria-current',link.hash === '#'+topic ? 'page' : 'false');
  el('question').textContent = lesson.question;
  el('goal').textContent = lesson.goal;
  method = 0;
  buttons.forEach((button,i)=>{button.textContent = lesson.methods[i];});
  el('prompt').textContent = lesson.prompt || '';
  el('input-label').hidden = el('apply').hidden = !lesson.prompt;
  el('compare').open = false;
  loadExample(0);
  visit(topic);
}
function apply() {
  pause();
  const parts = el('data').value.trim().split(/\s*,\s*|\s+/);
  const values = parts.map(Number);
  const valid = parts.every(n=>/^\d{1,2}$/.test(n)) && values.every(n=>n>=1) &&
    (topic === 'lift' ? values.length === new Set(values).size && values.every(n=>n<=8 && n!==4) :
      topic === 'sort' ? values.length>=3 && values.length<=9 : values.length===1 && values[0]<=40);
  if (!valid) {
    el('error').textContent = lesson.prompt + '. Use whole numbers separated by commas.';
    return;
  }
  input = values;
  start();
}
el('topics').innerHTML = Object.entries(lessons).map(([key,item])=>'<a href="#'+key+'">'+item.title+'</a>').join('');
buttons.forEach((button,i)=>{
  button.onclick = ()=>{
    lessonStart();method = i;
    start();
  };
});
el('example').onclick = ()=>{lessonStart();loadExample(example+1)};
el('apply').onclick = apply;
el('data').oninput = ()=>{
  pause();
  el('error').textContent = 'Choose Use input to update the example.';
};
el('data').onkeydown = event=>{if (event.key === 'Enter') apply();};
el('reset').onclick = ()=>{pause();show(0);};
el('back').onclick = ()=>{pause();show(index-1);};
el('next').onclick = ()=>{pause();show(index+1);};
el('timeline').oninput = event=>{pause();show(Number(event.target.value));};
el('play').onclick = ()=>{
  if (timer) return pause();
  lessonStart();
  if (index === steps.length-1) show(0);
  el('play').textContent = 'Pause';
  timer = setInterval(()=>show(index+1),1150);
};
window.addEventListener('hashchange',choose);
document.addEventListener('visibilitychange',()=>{if (document.hidden) pause();});
choose();
el('interactive').hidden = false;
el('examples').hidden = true;

// A theme or analytics loading failure should never disable the player.
import('./themes.js').then(({mountTheme})=>mountTheme()).catch(()=>{
  document.documentElement.dataset.theme = 'classic';
});

import {visit,chosen,lessonStart,lessonEnd} from './lesson-nav.js';
