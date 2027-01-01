import {solid,equivalent,dice,unit,roots,slopes} from './maths-model.js';

export function moreLessons({ink,mint,blue,gold,rose,label,poly,line,box,fmt}){
 const oval=(x,y,r,c)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.25}" fill="${c}" stroke="${ink}" stroke-width="1.6"/>`;
 const dot=(x,y,c,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="1.6"/>`;
 const path=(points,c,w=3)=>`<polyline points="${points.join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
 return {
  solids:{
   title:'Why do these two solids hold the same amount?',formula:'V = base area × height ÷ 3',
   controls:[['Cone radius',1,8,4],['Height',2,12,9],['Distance from tip (%)',0,100,50]],animate:2,
   why:['Match the square base to the circle by setting its side to √π times the radius. Give both solids the same height.',
    'Halfway down, all widths are halved. Each slice has a quarter of its base area. At every level the two slices match, so the volumes match too.',
    'Join the centre of a cube to its eight corners. This makes six equal pyramids, each with the height of half the cube. Each occupies one third of a box with its base and height. Stretching the box preserves that fraction.'],
   draw([r,h,p]){
    const {base,side,volume,section}=solid(r,h,p),s=Math.min(76/r,190/h);
    const a=s*r,b=s*side/2,t=p/100,y=244-h*s,z=y+t*h*s;
    const tile=(v,w,c)=>poly([[310-w,v-w*.24],[310+w*.72,v-w*.24],[310+w,v+w*.24],[310-w*.72,v+w*.24]],c);
    let art=label(104,24,'Cone',21)+label(310,24,'Pyramid',21);
    art+=poly([[104-a,244],[104,y],[104+a,244]],mint)+oval(104,244,a,mint);
    art+=poly([[310-b,244-b*.24],[310,y],[310+b,244+b*.24],[310-b*.72,244+b*.24]],blue);
    art+=line(310,y,310-b*.72,244+b*.24)+tile(244,b,blue);
    art+=oval(104,z,a*t,gold)+tile(z,b*t,gold);
    art+=label(104,289,'Radius '+r)+label(310,289,'Side ≈ '+fmt(side));
    return [art,'At '+p+'% of the way down, both slices cover '+fmt(t*t*100)+'% of their base area.',
     [['Each base',fmt(base)],['Each slice',fmt(section)],['Each volume',fmt(volume)]]];
   }
  },
  fractions:{
   title:'Can more pieces mean the same amount?',formula:'n/d = (n × k)/(d × k)',
   controls:[['Shaded pieces',0,4,3],['Equal pieces',1,10,4],['Split each into',1,5,2]],animate:2,
   why:['Start with two strips of the same length. The top strip shows how many equal pieces you shaded.',
    'Cut every piece into the same number of smaller pieces. Keep the shaded part exactly where it was.',
    'The count of shaded pieces and the total count grow by the same factor. Their ratio stays the same.'],
   draw([n,d,k]){
    const [a,b]=equivalent(n,d,k);
    function strip(x,y,count,total,c){
     let art=label(210,y-25,count+' / '+total,24);
     for(let i=0;i<total;i++)art+=box(x+i*360/total,y,360/total,55,i<count?c:'white');
     return art;
    }
    const end=30+360*n/d;
    return [strip(30,65,n,d,mint)+strip(30,204,a,b,blue)+
     `<path d="M${end} 46V274" stroke="#ab5013" stroke-width="3" stroke-dasharray="5 5"/>`,
     'The dotted line marks the same share of both strips. Change the number of cuts and watch it stay put.',
     [['Original',n+'/'+d],['After splitting',a+'/'+b],['Shaded',fmt(100*n/d)+'%']]];
   }
  },
  probability:{
   title:'Why is 7 more likely than 12?',formula:'P = matching pairs ÷ 36',
   controls:[['Target sum',2,12,7]],animate:0,
   why:['Roll two fair, independent six-sided dice. Read the first die across the top and the second down the left.',
    'Each cell shows the sum of one ordered pair. A 2 followed by a 5 and a 5 followed by a 2 are different outcomes.',
    'Count the gold cells and divide by 36. Compare the six ways to make 7 with the single way to make 12.'],
   draw([target]){
    const pairs=dice(target);
    let art=label(210,15,'First die',18)+'<g transform="translate(36 173) rotate(-90)">'+label(0,0,'Second die',18)+'</g>';
    for(let i=1;i<=6;i++){
     art+=label(87+i*39,44,i)+label(86,44+i*39,i);
     for(let j=1;j<=6;j++){
      const x=87+i*39,y=44+j*39;
      art+=box(x-18,y-18,36,36,i+j===target?gold:'white')+label(x,y,i+j,19);
     }
    }
    return [art,'Ways to make '+target+'  ·  '+pairs.map(([a,b])=>a+' + '+b).join('  ·  '),
     [['Matching pairs',pairs.length+' / 36'],['Probability',fmt(100*pairs.length/36)+'%']]];
   }
  },
  trig:{
   title:'How does an angle become two numbers?',formula:'(x, y) = (cos θ, sin θ)',
   controls:[['Angle (degrees)',0,360,45]],animate:0,
   why:['Start at the rightmost point of a circle with radius 1. Turn counterclockwise through the chosen angle.',
    'The blue horizontal distance gives cosine, negative to the left. The orange vertical distance gives sine, negative below the centre.',
    'The radius is always 1. Pythagoras tells us that the squares of the two coordinates always add up to 1.'],
   draw([a]){
    const [x,y]=unit(a),u=210+x*119,v=160-y*119;
    const arc=Array.from({length:a+1},(_,i)=>{const [c,s]=unit(i);return [210+c*34,160-s*34]});
    let art=dot(210,160,'#fff',119)+line(58,160,362,160)+line(210,24,210,296);
    art+=label(210,15,'1')+label(210,306,'−1')+label(48,160,'−1')+label(375,160,'1');
    art+=path(arc,'#19856d',4)+path([[210,160],[u,160]],'#2867be',8)+path([[u,160],[u,v]],'#cb610e',8);
    art+=line(210,160,u,v)+dot(u,v,gold,8)+label(53,35,a+'°',23);
    return [art,'The gold point is at ('+fmt(x)+', '+fmt(y)+'). Try 90°, 180° and 270° to see which coordinate becomes zero.',
     [['Cosine · x',fmt(x)],['Sine · y',fmt(y)],['cos² θ + sin² θ',fmt(x*x+y*y)]]];
   }
  },
  quadratics:{
   title:'Where does the curve cross zero?',formula:'y = (x − h)² + k',
   controls:[['Shift right (h)',-3,3,1],['Shift up (k)',-9,4,-4]],animate:1,
   why:['A solution to (x − h)² + k = 0 is an x value where the graph meets the horizontal axis.',
    'The lowest point is (h, k). Below zero, the curve crosses twice. At zero it touches once. Above zero there are no real roots.',
    'Move k to the other side and take both square roots. For k ≤ 0 the answers are h − √(−k) and h + √(−k).'],
   draw([h,k]){
    const answers=roots(h,k);
    const pt=(x,y)=>[210+27*x,134-17*y];
    let art=graph(pt,-7,7,-10,7,x=>(x-h)**2+k);
    art+=dot(...pt(h,k),blue,8);
    for(const x of answers)art+=dot(...pt(x,0),gold);
    return [art,'The lowest point is ('+h+', '+k+'). '+['The curve stays above zero.','The curve just touches zero.','The gold dots mark the two crossings.'][answers.length],
     [['Vertex','('+h+', '+k+')'],['Real roots',answers.length],['Solutions',answers.map(fmt).join(', ')||'No real roots']]];
   }
  },
  calculus:{
   title:'How steep is a curve at one point?',formula:'y = x²,   dy/dx = 2x',
   controls:[['Starting x',-2,2,1],['Gap in hundredths',0,200,100]],animate:1,reverse:true,
   why:['The gold point is at (x, x²). Move a second point a distance d to the right along the x-axis and find its height on the curve.',
    'The orange line joins the points. Its slope is rise divided by run. For d > 0, ((x + d)² − x²) ÷ d simplifies to 2x + d.',
    'Shrink d towards zero. The slope approaches 2x, the slope of the green tangent. At zero we use this limit because division by zero is undefined.'],
   draw([x,gap]){
    const d=gap/100,{secant,tangent}=slopes(x,d);
    const pt=(a,b)=>[210+a*44,250-b*220/16];
    const top=16;
    let art=graph(pt,-4,4,-top/4,top,a=>a*a);
    const slopeLine=(m,c)=>path([-5,5].map(a=>pt(a,x*x+m*(a-x))),c,4);
    art+='<g clip-path="url(#plot)">'+slopeLine(tangent,'#088260');
    if(d)art+=slopeLine(secant,'#c35711')+dot(...pt(x+d,(x+d)**2),rose,7);
    art+='</g>'+dot(...pt(x,x*x),gold,7);
    return [art,d?'The orange line joins two points. Shrink the gap to see it approach the green tangent.':'The points coincide. The green line shows the limiting slope at x = '+x+'.',
     [['Gap d',fmt(d)],['Joining slope',d?fmt(secant):'Undefined'],['Tangent slope',tangent]]];
   }
  }
 };
 function graph(pt,left,right,bottom,top,f){
  let art='<defs><clipPath id="plot"><rect x="12" y="10" width="396" height="300"/></clipPath></defs>';
  for(let i=left;i<=right;i++){
   const [x,y]=pt(i,0);
   art+=line(x,y-4,x,y+4);
   if(i%2===0)art+=label(x,y+19,i,15);
  }
  for(let j=bottom;j<=top;j++){
   if(!j||j%4)continue;
   const [x,y]=pt(0,j);
   art+=line(x-4,y,x+4,y)+label(x-18,y,j,15);
  }
  art+=line(...pt(left,0),...pt(right,0))+line(...pt(0,bottom),...pt(0,top));
  const curve=Array.from({length:281},(_,i)=>{
   const x=left+i*(right-left)/280;
   return pt(x,f(x));
  });
  return art+'<g clip-path="url(#plot)">'+path(curve,ink,3)+'</g>';
 }
}
