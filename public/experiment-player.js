import {experiments} from './experiments.js';
import {visit,lessonStart,lessonEnd} from './lesson-nav.js';
const el=id=>document.getElementById(id);
const key=document.body.dataset.topic;
const defaults=lab=>lab.controls.map(c=>c[3]);
if(!key){
 for(const svg of document.querySelectorAll('[data-lab]')){
  const lab=experiments[svg.dataset.lab];
  svg.innerHTML=lab?lab.draw(defaults(lab),.36)[0]:[80,210,340].map((x,i)=>
   `<path d="M${x} 25V260" stroke="#8db6d3" stroke-dasharray="5 6" stroke-width="3"/><circle cx="${x}" cy="${238-i*80}" r="18" fill="#ffcf69"/><circle cx="${x}" cy="320" r="64" fill="${['#65cda7','#ee8065','#bccde5'][i]}"/>`).join('');
 }
}else{
 const lab=experiments[key],values=defaults(lab);
 el('formula').textContent=lab.formula;
 el('why').innerHTML=lab.why.map(s=>'<li>'+s+'</li>').join('');
 const controls=[...lab.controls,['Playback (%)',0,100,0]];
 el('controls').innerHTML=controls.map(([label,min,max,value,step=1],i)=>
  `<label for="v${i}">${label}<output id="out${i}"></output></label><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" id="v${i}">`).join('');
 const index=values.length;
 let p=0,frame,origin,duration;
 function draw(){
  const [svg,stats,time]=lab.draw(values,p);
  duration=time*1000;
  el('scene').innerHTML=svg;
  el('result').innerHTML=stats.map(([k,v])=>'<div class="stat"><span>'+k+'</span><b>'+v+'</b></div>').join('');
  el('caption').textContent=({light:'Slow motion · angles measured from vertical',sound:'Slow motion · one vibration',floating:'Illustrative settling · no time scale',circuit:values[0]?'Dots show conventional current':'No voltage · no current',orbit:'One orbit · sizes exaggerated',force:'Two seconds · no friction',projectile:'No air resistance · scale fits each flight',pendulum:'One complete swing · small angles'})[key];
  [...values,Math.round(p*100)].forEach((v,i)=>{el('v'+i).value=v;el('out'+i).textContent=v});
 }
 function pause(){
  cancelAnimationFrame(frame);frame=null;
  el('play').textContent=p===1?'Replay':p?'Resume':'Play';
 }
 function tick(now){
  p=Math.max(0,Math.min(1,(now-origin)/duration));draw();
  if(p===1){pause();lessonEnd()}else frame=requestAnimationFrame(tick);
 }
 el('play').onclick=()=>{
  if(frame)return pause();
  if(p===1)p=0;
  lessonStart();el('play').textContent='Pause';origin=performance.now()-p*duration;
  frame=requestAnimationFrame(tick);
 };
 controls.forEach((_,i)=>el('v'+i).oninput=e=>{
  lessonStart();
  if(i===index)p=+e.target.value/100;
  else values[i]=+e.target.value;
  pause();draw();if(p===1)lessonEnd();
 });
 el('reset').onclick=()=>{p=0;values.splice(0,index,...defaults(lab));pause();draw()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 draw();visit(key);
}
import('./themes.js').then(({mountTheme})=>{mountTheme();document.querySelector('main').after(el('theme-dock'))}).catch(()=>{});
