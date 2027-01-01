import {worlds,landing,fallen} from './gravity.js';
import {visit,lessonStart,lessonEnd} from './lesson-nav.js';
import {mountTheme} from './themes.js';
const el=id=>document.getElementById(id);
let h,t=0,duration,frame,base;
function draw(){
 el('time').value=Math.round(t/duration*1000);
 el('elapsed').textContent=t.toFixed(2)+' s';
 el('race').innerHTML=worlds.map(([name,g,c],i)=>{
  const d=fallen(h,g,t),y=61+178*d/h;
  return `<g transform="translate(${70+140*i} 0)" text-anchor="middle" fill="white">
  <text y="29" font-size="22">${name}</text><path d="M0 61V239" stroke="#91acbd" stroke-dasharray="4 7"/>
  <path d="M0 61V${y}" stroke="${c}" stroke-width="4"/>
  <path d="M-60 276Q0 229 60 276V310H-60Z" fill="${c}" opacity=".25"/>
  <path d="M-60 276Q0 229 60 276" stroke="${c}" stroke-width="3" fill="none"/>
  <circle cy="${y}" r="14" fill="${c}"/><circle cx="-4" cy="${y-5}" r="4" fill="white" opacity=".8"/>
  <text y="298">${t>=landing(h,g)?'Landed':(h-d).toFixed(1)+' m left'}</text></g>`;
 }).join('');
}
function stop(){cancelAnimationFrame(frame);frame=null;el('play').textContent=t>=duration?'Replay':t?'Resume':'Drop balls'}
function reset(){
 t=0;h=+el('height').value;duration=landing(h,1.62);stop();
 el('meters').textContent=h+' m';
 el('result').innerHTML=worlds.map(([name,g])=>'<div class="stat"><span>'+name+' · '+g+' m/s²</span><b>'+landing(h,g).toFixed(2)+' s</b></div>').join('');
 draw();
}
function tick(now){
 t=Math.max(0,Math.min(duration,(now-base)/1000));draw();
 if(t>=duration){stop();lessonEnd()}else frame=requestAnimationFrame(tick);
}
el('play').onclick=()=>{
 if(frame)return stop();
 lessonStart();if(t>=duration)t=0;
 base=performance.now()-t*1000;el('play').textContent='Pause';frame=requestAnimationFrame(tick);
};
el('height').oninput=()=>{lessonStart();reset()};
el('time').oninput=e=>{lessonStart();t=duration*(+e.target.value/1000);stop();draw();if(t===duration)lessonEnd()};
el('reset').onclick=()=>{el('height').value=20;reset()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
reset();visit('gravity');mountTheme();
document.querySelector('main').after(el('theme-dock'));
