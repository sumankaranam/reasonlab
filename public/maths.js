import {slices,square,sectors,corners} from './maths-model.js';
const el=id=>document.getElementById(id);
const ink='#123f3e', mint='#91d6bd', blue='#a9cdf9', gold='#ffcb70', rose='#f8ac99';
const fmt=n=>Number(n.toFixed(3)).toString();
const label=(x,y,t,size=17)=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="${size}" fill="${ink}">${t}</text>`;
const poly=(p,c)=>`<polygon points="${p}" fill="${c}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>`;
const line=(x,y,u,v)=>`<path d="M${x} ${y} L${u} ${v}" fill="none" stroke="${ink}" stroke-width="2"/>`;
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${ink}" stroke-width="1.5"/>`;
import {moreLessons} from './maths-more.js';
const topics={
 ...moreLessons({ink,mint,blue,gold,rose,label,poly,line,box,fmt}),
 sphere:{
  title:'How do circles build a sphere?',formula:'V = ⁴⁄₃ πR³',
  controls:[['Sphere radius R',1,10,5],['Number of slices',2,80,12],['Highlighted slice',1,12,6]],animate:2,
  why:['Cut across a sphere. At height z from the centre, the slice radius r forms a right triangle with z and R. So r² = R² − z².',
  'Each thin disc has volume about π(R² − z²) × thickness. We measure each disc at its middle. Increase the slice count and watch the error shrink.',
  'Imagine a cylinder of radius R and height 2R. Remove two cones whose tips meet at its centre. At each height z the ring left has area πR² - πz², exactly matching the sphere slice. Equal slices give equal volumes, so V = 2πR³ - 2πR³/3 = 4πR³/3.'],
  draw([R,n,k]){
   const discs=slices(R,n), selected=discs[k-1], scale=8+37/R;
   const V=4*Math.PI*R**3/3, estimate=discs.reduce((sum,d)=>sum+d.volume,0);
   const cx=146, cy=155, r=R*scale;
   let svg=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e2f3ed" stroke="#519183" stroke-dasharray="5 4"/>`;
   for(const [i,d] of discs.entries()){
    const y=cy-d.z*scale*.97,w=d.radius*scale,h=w*.23,b=2*r*.97/n;
    const c=i===k-1?gold:i%2?mint:'#bce6d8';
    svg+=`<g opacity="${i>=k?.24:1}" fill="${c}" stroke="#287461" stroke-width=".9">
     <path d="M${cx-w} ${y-b/2}v${b}a${w} ${h} 0 0 0 ${2*w} 0v${-b}Z"/>
     <ellipse cx="${cx}" cy="${y-b/2}" rx="${w}" ry="${h}"/></g>`;
   }
   const w=selected.radius*scale, y=cy-selected.z*scale*.97-r*.97/n;
   const small=selected.radius/R*49;
   svg+=`<ellipse cx="${cx}" cy="${y}" rx="${w}" ry="${w*.23}" fill="#ffcd70" stroke="#9a590b" stroke-width="2"/>
    <path d="M${cx+w} ${y} L285 ${y} 333 137" stroke="#a35b10" stroke-dasharray="4 4" fill="none"/>
    <circle cx="348" cy="137" r="${small}" fill="${gold}" stroke="#a35b10" stroke-width="2"/>`;
   svg+=line(348,137,348+small,137)+label(348,67,'Top view',16)+label(348,211,'r ≈ '+fmt(selected.radius),15)+label(348,236,'Area ≈ '+fmt(selected.area),14)+label(146,302,'Slice '+k+' of '+n);
   return [svg,'Each disc is about '+fmt(2*R/n)+' units thick. The gold circle is the selected cross-section.',[['Stack volume',fmt(estimate)],['Sphere volume',fmt(V)],['Error',fmt(100*(estimate/V-1))+'%']]];
  }
 },
 square:{
  title:'Where does the 2xy come from?',formula:'(x + y)² = x² + 2xy + y²',
  controls:[['Side x',1,9,5],['Side y',1,9,3],['Separate the pieces',0,100,60]],animate:2,
  why:['A square with side x + y has area (x + y)². Split both edges at x.',
  'Two pieces are squares, with areas x² and y². The other two are rectangles, each x by y.',
  'Slide the pieces apart. The gap is only for viewing. Add the original four areas to get x² + 2xy + y².'],
  draw([x,y,t]){
   const a=236*x/(x+y),b=236-a,g=t*.28,l=210-(236+g)/2,u=170-(236+g)/2;
   let svg=label(l+a/2,u-19,'x')+label(l+a+g+b/2,u-19,'y')+label(l-18,u+a/2,'x')+label(l-18,u+a+g+b/2,'y');
   const areas=square(x,y);
   for(let i=0;i<4;i++){
    const w=i%2?b:a,h=i>1?b:a,X=l+(i%2)*(a+g),Y=u+(i>1?a+g:0);
    svg+=box(X,Y,w,h,[mint,gold,gold,blue][i])+label(X+w/2,Y+h/2,['x²','xy','xy','y²'][i],Math.min(23,w*.58,h*.7));
   }
   return [svg,'The two gold rectangles each cover '+x+' × '+y+' = '+x*y+' square units.',[['Side × side',(x+y)+' × '+(x+y)],['Four areas',areas.join(' + ')],['Total area',(x+y)**2]]];
  }
 },
 circle:{
  title:'Can a circle become a rectangle?',formula:'A = πr²',
  controls:[['Radius r',1,10,5],['Pairs of wedges',2,32,6],['Rearrange',0,100,100]],animate:2,
  why:['Cut the circle into equal wedges. Each green wedge has a matching blue wedge.',
   'Flip alternate wedges and fit them together. Each long edge contains half the curved boundary, with length πr.',
   'Try 32 pairs. As the wedges get thinner, the shape approaches a rectangle of width πr and height r. Its area is πr × r.'],
  draw([r,p,t]){
   const n=p*2,R=60+r*4,{halfWidth:w,height:h,angle:a}=sectors(R,n),f=t/100;
   let svg='';
   for(let i=0;i<n;i++){
    const flip=i%2, X=210+f*(i-(n-1)/2)*w,Y=156+f*(flip?1:-1)*h/2;
    const rot=((i*a*2-flip*Math.PI+3*Math.PI)%(2*Math.PI)*(1-f)-Math.PI*(1-f)+flip*Math.PI*f)*180/Math.PI;
    svg+=`<path transform="translate(${X} ${Y}) rotate(${rot})" d="M0 0 L${-w} ${h} A${R} ${R} 0 0 0 ${w} ${h}Z" fill="${flip?blue:mint}" stroke="#24575b" stroke-width="1"/>`;
   }
   svg+=label(210,27,n+' equal wedges')+label(210,292,t===100?'Half the circumference ≈ '+fmt(Math.PI*r):'Radius = '+r);
   return [svg,'Try more pairs with Rearrange at 100. Watch the curved edges flatten.',[['Half circumference',fmt(Math.PI*r)],['Radius',r],['Area',r*r+'π ≈ '+fmt(Math.PI*r*r)]]];
  }
 },
 pythagoras:{
  title:'What is left inside four triangles?',formula:'a² + b² = c²',
  controls:[['First leg a',1,9,3],['Other leg b',1,9,4],['Triangles placed',0,4,4]],animate:2,
  why:['Build a square with side a + b. Place one identical right triangle in each corner. Each covers ab/2.',
  'The four sloping sides have equal length c. The two acute angles of a right triangle add to 90°, so the middle shape is a square.',
  'Subtract the four triangles. The middle square has area c² = (a + b)² − 4(ab/2) = a² + b².'],
  draw([a,b,n]){
   const size=244,start=88,top=40,scale=size/(a+b);
   const points=corners(a,b).map(([x,y])=>[start+x*scale,top+y*scale]);
   let svg=box(start,top,size,size,'white')+label(start+a*scale/2,20,'a')+label(start+(a+b/2)*scale,20,'b');
   const edges=[[332,40],[332,284],[88,284],[88,40]];
   if(n===4)svg+=poly(points.join(' '),gold)+label(210,162,'c² = '+(a*a+b*b),23);
   for(let i=0;i<n;i++)svg+=poly([points[i],edges[i],points[(i+1)%4]].join(' '),i%2?mint:blue);
   return [svg,n===4?'Each side of the gold square is a hypotenuse of length c.':'Place all four triangles to reveal the inner square.',[['Outer area',(a+b)**2],['Area left',(a+b)**2-n*a*b/2],['Hypotenuse c',fmt(Math.hypot(a,b))]]];
  }
 }
};


let lesson,values,timer;
function pause(){
 clearInterval(timer);
 timer=null;
 el('play').textContent='▶ Play';
}
function update(){
 const [art,caption,stats]=lesson.draw(values);
 el('diagram').innerHTML=art;
 el('diagram').setAttribute('aria-label',lesson.title+' '+caption);
 el('caption').textContent=caption;
 el('result').innerHTML=stats.map(([key,value])=>'<div class="stat"><span>'+key+'</span><b>'+value+'</b></div>').join('');
 values.forEach((v,i)=>{
  el('v'+i).value=v;
  el('out'+i).textContent=v;
 });
}
function choose(){
 pause();
 const hash=chosen();
 const key=Object.hasOwn(topics,hash)?hash:'sphere';
 lesson=topics[key];
 const menu=el('lesson');
 menu.value=key;
 const i=menu.selectedIndex,n=menu.length;
 el('prev').href='#'+menu.options[(i+n-1)%n].value;
 el('next').href='#'+menu.options[(i+1)%n].value;
 el('position').textContent=(i+1)+' of '+n;
 el('question').textContent=lesson.title;
 el('formula').textContent=lesson.formula;
 el('why').innerHTML=lesson.why.map(t=>'<li>'+t+'</li>').join('');
 values=lesson.controls.map(c=>c[3]);
 el('controls').innerHTML=lesson.controls.map(([name,min,max],i)=>
  '<label for="v'+i+'">'+name+'<output id="out'+i+'"></output></label><input id="v'+i+'" type="range" min="'+min+'" max="'+max+'">').join('');
 values.forEach((_,i)=>el('v'+i).oninput=e=>{
  pause();
  lessonStart();values[i]=+e.target.value;
  if(key==='fractions'&&i===1){
   values[0]=Math.min(values[0],values[1]);
   el('v0').max=values[1];
  }
  if(key==='sphere'&&i===1){
   values[2]=Math.ceil(values[1]/2);
   el('v2').max=values[1];
  }
  update();
 });
 visit(key);
 el('buttons').hidden=false;
 update();
}
el('play').onclick=()=>{
 if(timer)return pause();
 lessonStart();
 const i=lesson.animate,lo=+el('v'+i).min,hi=+el('v'+i).max;
 const dir=lesson.reverse?-1:1;
 values[i]=dir===1?lo:hi;
 update();
 el('play').textContent='Ⅱ Pause';
 timer=setInterval(()=>{
  values[i]+=dir;
  update();
  if(values[i]===(dir===1?hi:lo)){lessonEnd();pause()}
 },Math.max(35,Math.floor(3600/(hi-lo))));
};
el('lesson').onchange=e=>{location.hash=e.target.value};
el('reset').onclick=choose;
window.addEventListener('hashchange',choose);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
choose();
import('./themes.js').then(({mountTheme})=>{
 mountTheme();
 const dock=el('theme-dock');
 if(dock)document.querySelector('main').after(dock);
}).catch(()=>{});

import {visit,chosen,lessonStart,lessonEnd} from './lesson-nav.js';
