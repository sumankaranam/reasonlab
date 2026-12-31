// Each cell stores its entry cost. Zero is a wall. Start at the top left.
const mazes = [
  '110111010101111101001101111111',
  '111111101101111101100101111111',
  '111011101010101111101001111111'
];
const terrain = [
  '111111551555111111515555111111',
  '151111151551111111115551111111',
  '111115155515111115155515111111'
];
const distance = i => 5-i%6 + 4-Math.floor(i/6);
export function explore(board, weighted, second) {
  const stack = !weighted && second;
  const cost = Array(30).fill(Infinity), parent = [], seen = [], todo = [0], frames = [];
  cost[0] = 0;
  const score = i => cost[i] + (second ? distance(i) : 0);
  function record(i,text) {
    const path = [];
    for(let p=i;p!==undefined;p=parent[p]) path.unshift(p);
    frames.push({board,seen:[...seen],todo:[...todo],path,cost:cost[i],text});
  }
  record(0,'Start at S. Can you trace a route to the finish at F?');
  while(todo.length) {
    if(weighted) todo.sort((a,b)=>score(a)-score(b) || distance(a)-distance(b));
    const i = stack ? todo.pop() : todo.shift();
    seen.push(i);
    if(i===29) {
      record(i,'Reached F! Follow the blue line from S. '+(stack?'Could a shorter path exist?':weighted?'This route has the lowest travel time.':'This path takes the fewest moves.'));
      break;
    }
    for(const j of [i+6,i+1,i-6,i-1]) {
      if(!Number(board[j]) || Math.abs(j%6-i%6)>1 || seen.includes(j)) continue;
      const next = cost[i]+Number(board[j]);
      if(next>=cost[j]) continue;
      cost[j]=next;
      parent[j]=i;
      if(!todo.includes(j)) todo.push(j);
    }
    record(i,weighted ? (second ? cost[i]+' minutes so far + at least '+distance(i)+' more. Choose the smallest estimated total next.' :
      'It takes '+cost[i]+' minutes to reach this tile. Next, pick the waiting tile with the lowest travel time so far.') :
      stack ? 'Take the newest waiting tile next. At a dead end, return to an earlier fork.' :
      'Take the oldest waiting tile next. All tiles this far away get a turn before the next layer.');
  }
  return frames;
}
function grid(f) {
  const x=i=>i%6*44+22, y=i=>Math.floor(i/6)*44+22;
  const cells=[...f.board].map((v,i)=>{
    const fill=v==='0'?'#34465c':f.path.at(-1)===i?'#ffc854':f.seen.includes(i)?'#bae5da':f.todo.includes(i)?'#c5dafa':'#eef2f7';
    return '<rect x="'+(x(i)-20)+'" y="'+(y(i)-20)+'" width="40" height="40" rx="7" fill="'+fill+'"/>';
  }).join('');
  const labels=[...f.board].map((v,i)=>{
    const t=i===0?'S':i===29?'F':v==='5'?'5':'';
    return t?'<text x="'+x(i)+'" y="'+(y(i)+6)+'" text-anchor="middle" fill="#142c44" stroke="white" stroke-width="3" paint-order="stroke">'+t+'</text>':'';
  }).join('');
  return '<svg viewBox="0 0 264 220" role="img" aria-label="Route from S to row '+(1+Math.floor(f.path.at(-1)/6))+', column '+(1+f.path.at(-1)%6)+'">'+cells+
    '<polyline points="'+f.path.map(i=>x(i)+','+y(i)).join(' ')+'" fill="none" stroke="#2456af" stroke-width="5" stroke-linejoin="round"/>'+labels+'</svg><small>Gold = current · Mint = explored · Blue tiles = waiting</small>';
}
function route(weighted) {
  return {
    title:weighted?'Fastest route':'Maze escape',
    question:weighted?'Can a longer walk be faster?':'Which path gets you out first?',
    goal:weighted?'Move from S to F. Entering a 5 costs five minutes. Every other tile costs one minute.':'Go from S to F without crossing dark walls. Move one square at a time, never diagonally.',
    methods:weighted?['Dijkstra','A* search']:['Breadth-first search','Depth-first search'],
    rules:weighted?['Choose the cheapest trip so far.','Add the minimum remaining steps to the time already spent. Head toward the smallest estimate.']:
      ['Explore in growing rings around S.','Follow one branch as far as possible before trying another.'],
    examples:weighted?terrain:mazes, draw:grid,
    run:(board,second)=>explore(board,weighted,second),
    measure:f=>f.seen.length+' explored · '+f.cost+(weighted?' min':' moves'),
    takeaway:weighted?'Both find the fastest route. Compare how many tiles they explore when A* uses a lower bound on the time left.':
      'Breadth-first search guarantees the fewest moves here. Depth-first search can reach the exit sooner but take a longer route.'
  };
}

export function change([target,...coins],optimal) {
  const best=[[]], frames=[];
  const emit=(amount,used,text)=>frames.push({amount,used,target,coins,text});
  emit(0,[],'You can reuse each coin. Which would you take first?');
  if(optimal) {
    for(let n=1;n<=target;n++) {
      const options=coins.filter(c=>c<=n).map(c=>[c,...best[n-c]]);
      best[n]=options.sort((a,b)=>a.length-b.length)[0];
      emit(n,best[n],'To make '+n+', try each coin that fits and use the best solution for the remainder. Keep the shortest list.');
    }
  } else {
    let left=target;
    const used=[];
    while(left) {
      const c=coins.find(v=>v<=left);
      used.push(c);
      left-=c;
      emit(target-left,[...used],'Take '+c+', the largest coin that fits. '+left+' left to pay.');
    }
  }
  const last=frames.at(-1);
  last.text+=' Total paid: '+target+' with '+last.used.length+' coins.';
  return frames;
}
export const extras={
  maze:route(false), route:route(true),
  coins:{
    title:'Coin change',question:'Can you pay with fewer coins?',
    goal:'Make the target exactly. Try both strategies with the same coins.',
    methods:['Greedy','Dynamic programming'],
    rules:['Always take the biggest coin that fits.','Solve every smaller amount first. Reuse those answers to build the cheapest combination.'],
    examples:[[6,4,3,1],[10,6,5,1],[12,5,2,1]],run:change,
    draw:f=>'<strong>Target '+f.target+' · Coins available: '+f.coins.join(', ')+'</strong><div class="payment">'+
      f.used.map(c=>'<span>'+c+'</span>').join('')+'</div><progress max="'+f.target+'" value="'+f.amount+'"></progress><small>Amount built: '+f.amount+' of '+f.target+'</small>',
    measure:f=>f.used.length+' coins · total '+f.amount,
    takeaway:'For 6 with coins 4, 3 and 1, taking 4 leaves two singles. Two 3s do better. Try New example to see when the methods agree.'
  }
};
