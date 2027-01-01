// Aggregate page counts only. Never send account identity, child data or URL queries.
const pages={'/adventures':'kids','/adventures.html':'kids','/tamil':'tamil','/tamil.html':'tamil','/kannada':'kannada','/kannada.html':'kannada','/':'hub','/index':'hub','/index.html':'hub','/kids':'kids','/kids.html':'kids','/french':'french','/french.html':'french','/discover':'discovery','/discover.html':'discovery','/account':'account','/account.html':'account','/classic':'classic','/classic.html':'classic'};
if(typeof location!=='undefined'&&['/review','/review.html'].includes(location.pathname)){pages[location.pathname]=({fr:'french',ta:'tamil',kn:'kannada'})[new URL(location.href).searchParams.get('lang')]||'french';}
const section=typeof location==="undefined"?"":location.pathname.split('/')[1].replace(/\.html$/,'');
if(['maths','algorithms','science'].includes(section))pages[location.pathname]=section;
function permitted(){
 try{return localStorage.getItem('reasonlab-usage-optout')!=='true'&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&!navigator.webdriver}
 catch{return false}
}
function send(metric,count=1){
 if(!permitted())return;
 fetch('/api/usage',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:JSON.stringify({metric,count})}).catch(()=>{});
}
function arrival(now){
 const day=new Date(now+19800000).toISOString().slice(0,10);
 const last=localStorage.getItem('rl-visit-day');
 send(!last||Date.parse(day)-Date.parse(last)>90*86400000?'first':last===day?'same-day':'return');
 localStorage.setItem('rl-visit-day',day);
 const ref=document.referrer?new URL(document.referrer):null;
 send(!ref||ref.origin===location.origin?'direct':/(^|\.)(google|bing|duckduckgo|yahoo)\./.test(ref.hostname)?'search-engine':'referral');
}
let attempted=false;
export async function recordUsage(){
  if(attempted||document.visibilityState!=='visible'||!pages[location.pathname]||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
  attempted=true;
  try{
    if(!permitted())return;
    const now=Date.now(),last=Number(sessionStorage.getItem('reasonlab-last-visit')||0);
    const response=await fetch('/api/usage',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({page:pages[location.pathname],visit:!last||now-last>=30*60*1000}),keepalive:true});
    if(response.ok){
     sessionStorage.setItem('reasonlab-last-visit',String(now));
     if(!last||now-last>=1800000)arrival(now);
    }
  }catch{/* Learning must work even when analytics or storage is unavailable. */}
}
if(typeof document!=='undefined'){void recordUsage();document.addEventListener('visibilitychange',()=>{void recordUsage();});}

let active,started,finished,since,elapsed,opened;
function visible(){
 if(!active||!permitted())return;
 if(!opened){send('open.'+active);opened=true}
 since=performance.now();
}
function flush(){
 if(!active||since==null)return;
 const seconds=Math.min(1800-elapsed,Math.floor((performance.now()-since)/1000));
 if(seconds>0){send('seconds.'+active,seconds);elapsed+=seconds}
 since=null;
}
export function lessonOpen(id){
 if(active===id)return;
 flush();active=id;started=finished=false;elapsed=0;
 opened=false;since=null;
 if(document.visibilityState==='visible')visible();
}
export function lessonStart(){
 if(active&&opened&&!started){started=true;send('start.'+active)}
}
export function lessonEnd(){
 if(active&&opened&&started&&!finished){finished=true;send('finish.'+active)}
}
if(typeof window!=='undefined'){
 window.addEventListener('pagehide',flush);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)flush();
  else visible();
 });
}
