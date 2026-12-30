// Each frame owns a snapshot so learners can step backwards without rerunning a method.
export function lift(requests, sweep) {
  let floor = 4, distance = 0;
  const waiting = [...requests], visited = [];
  const frames = [];
  function record(text) {
    frames.push({floor, waiting:[...waiting], visited:[...visited], distance, text});
  }
  record('Start on floor 4. All calls are already waiting. Which floor should we visit first?');
  while (waiting.length) {
    const above = waiting.filter(n => n > floor);
    const next = !sweep ? waiting[0] : above.length ? Math.min(...above) : Math.max(...waiting);
    const reason = !sweep ? 'It was called first.' : above.length ? 'It is the next call above us.' : 'No calls remain above us. Go down.';
    record('Head to floor ' + next + '. ' + reason);
    const direction = Math.sign(next - floor);
    while (floor !== next) {
      floor += direction;
      distance++;
      if (floor !== next) record('Pass floor ' + floor + ' on the way to ' + next + '.');
    }
    waiting.splice(waiting.indexOf(next),1);
    visited.push(next);
    record('Stop at ' + floor + '. ' + (waiting.length ? waiting.length + ' calls left.' : 'All calls served!'));
  }
  return frames;
}

export function sortSteps(numbers, insertion) {
  const values = [...numbers], frames = [];
  let comparisons = 0, swaps = 0;
  function record(text, pair = [], fixed = []) {
    frames.push({text, pair, fixed, values:[...values], comparisons, swaps});
  }
  function compare(i, fixed) {
    const a = values[i], b = values[i+1];
    comparisons++;
    record('Compare ' + a + ' and ' + b + '. ' + (a > b ? 'The larger one belongs on the right.' : 'They are in order.'), [i,i+1],fixed);
    if (a <= b) return false;
    [values[i],values[i+1]] = [b,a];
    swaps++;
    record('Swap them. Now ' + b + ' comes before ' + a + '.', [i,i+1],fixed);
    return true;
  }
  const indices = values.map((_,i)=>i);
  record('The goal is smallest to largest. Which two bars will we compare first?');
  if (insertion) {
    for (let end=1; end<values.length; end++) {
      for (let j=end-1; j>=0; j--) {
        if (!compare(j,[])) break;
      }
      record('The first ' + (end+1) + ' bars are in order. Later bars can still slide in.',[],indices.slice(0,end+1));
    }
  } else {
    for (let end=values.length-1; end>0; end--) {
      let changed = false;
      for (let i=0; i<end; i++) {
        if (compare(i,indices.slice(end+1))) changed = true;
      }
      if (!changed) break;
      record(values[end] + ' has reached its final spot.',[],indices.slice(end));
    }
  }
  record('Sorted! Count how many comparisons it took.',[],indices);
  return frames;
}

export function searchSteps(values, target, binary) {
  const frames = [];
  let low = 0, high = values.length-1, checks = 0;
  function record(text, current = -1, found = false) {
    frames.push({text, current, found, low, high, checks, values});
  }
  record('Find ' + target + '. The numbers are already sorted. Which one would you check first?');
  while (low <= high) {
    const index = binary ? Math.floor((low+high)/2) : low;
    const value = values[index];
    checks++;
    if (value === target) {
      record('Found ' + target + ' in position ' + (index+1) + '!',index,true);
      return frames;
    }
    const reason = !binary ? 'Move one place right.' : value < target ?
      'Everything to the left is also too small.' : 'Everything to the right is also too big.';
    record(value + ' is ' + (value < target ? 'too small. ' : 'too big. ') + reason,index);
    if (!binary || value < target) low = index+1;
    else high = index-1;
  }
  record('No candidates remain. ' + target + ' is missing.');
  return frames;
}

export function tourSteps(points, exact) {
  const distance = (a,b) => Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1]);
  const cities = points.map((_,i)=>i).slice(1);
  const frames = [];
  let best = Infinity, route = [], checked = 0;
  function record(text,path,length) {
    frames.push({text, path:[...path], length, checked});
  }
  record('Start at A. Visit every other city once, then return to A. Which road looks shortest?', [0],0);
  if (exact) {
    function tryRoutes(path,remaining,length) {
      const from = path.at(-1);
      if (!remaining.length) {
        checked++;
        const total = length + distance(from,0);
        if (total < best - 1e-8) {
          best = total;
          route = [...path,0];
          record('Tour ' + checked + ' is the shortest seen so far. Keep it and test the rest.',route,best);
        }
        return;
      }
      for (const next of remaining) {
        tryRoutes([...path,next],remaining.filter(n=>n!==next),length+distance(from,next));
      }
    }
    tryRoutes([0],cities,0);
    record('Checked all ' + checked + ' orders, including reverse trips. No shorter tour exists.',route,best);
  } else {
    route = [0];
    let length = 0;
    while (cities.length) {
      const from = route.at(-1);
      cities.sort((a,b)=>distance(from,a)-distance(from,b) || a-b);
      const next = cities.shift();
      length += distance(from,next);
      route.push(next);
      record('Go to ' + String.fromCharCode(65+next) + ', the closest unvisited city. This choice ignores the trip home.',route,length);
    }
    length += distance(route.at(-1),0);
    record('Return to A. A short next step can leave a long last road.',[...route,0],length);
  }
  return frames;
}
