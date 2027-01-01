import {ownerStats,onAccountChange} from './auth-client.js';
import {catalog} from './catalog.js';
const el=id=>document.getElementById(id);
let data,serial=0;
function table(id,headers,rows){
 const t=document.createElement('table');
 [headers,...rows].forEach((row,i)=>{
  const tr=t.insertRow();
  for(const value of row){
   const c=document.createElement(i?'td':'th');
   c.textContent=value;tr.append(c);
  }
 });
 el(id).replaceChildren(rows.length?t:'No recorded activity in this period.');
}
function render(){
 if(!data)return;
 const days=Array.from({length:+el('range').value},(_,i)=>new Date(Date.parse(data.today)-86400000*i).toISOString().slice(0,10)).reverse();
 const keys=new Set(['hub','kids','french','tamil','kannada','account','classic','discovery','maths','algorithms','science']);
 const sums={},daily=Object.fromEntries(days.map(d=>[d,[0,0]]));
 let views=0,visits=0;
 for(const {day,page,page_views:v,visits:n} of data.rows){
  if(!Object.hasOwn(daily,day))continue;
  sums[page]=(sums[page]||0)+v;
  if(keys.has(page)){
   daily[day][0]+=v;daily[day][1]+=n;views+=v;visits+=n;
  }
 }
 const byDay=days.map(d=>[d,...daily[d]]);
 const max=Math.max(1,...Object.values(daily).flat());
 el('trend').innerHTML=byDay.map(([d,v,n])=>`<div title="${d} · ${v} views · ${n} visits"><i style="height:${v/max*100}%"></i><i style="height:${n/max*100}%"></i></div>`).join('');
 el('dates').innerHTML='<small>'+days[0]+'</small><small>'+data.today+' IST</small>';
 table('daily',['Date','Views','Visits'],byDay.reverse());
 const lessons=catalog.map(([id,,name])=>{
  const [o,s,f,t]=['open','start','finish','seconds'].map(k=>sums[k+'.'+id]||0);
  return [name,o,s,f,o?Math.round(t/o)+'s':'—'];
 }).filter(row=>row[1]||row[2]||row[3]).sort((a,b)=>b[1]-a[1]);
 el('totals').innerHTML=[['Page views',views],['Tab visits',visits],['Views / visit',visits?(views/visits).toFixed(1):'—'],['Simulation starts',lessons.reduce((s,r)=>s+r[2],0)]].map(([k,v])=>'<div class="tile">'+k+'<b>'+v+'</b></div>').join('');
 table('sections',['Section','Views'],[...keys].map(k=>[({hub:'Homepage',kids:'Reasoning',discovery:'Personality'})[k]||k,sums[k]||0]).sort((a,b)=>b[1]-a[1]));
 table('lessons',['Lesson','Opens','Starts','Ends','Avg visible'],lessons);
 table('sources',['Source or visit type','Visits'],[['Search','search-engine'],['Referral','referral'],['Direct / unknown','direct'],['First seen','first'],['Earlier day','return'],['Same day','same-day']].map(([name,k])=>[name,sums[k]||0]));
}
function hide(){
 serial++;data=null;el('report').hidden=true;
 for(const key of ['totals','sections','daily','trend','dates','lessons','sources'])el(key).replaceChildren();
 el('message').textContent='Sign in with the owner Google account under Adult account, then return to /stats in this tab.';
}
async function load(){
 hide();const id=serial;
 try{
  const res=await ownerStats();
  if(id!==serial||res.status===401)return;
  if(res.status===403){el('message').textContent='Only the site owner can view usage.';return}
  if(!res.ok)throw Error();
  const payload=await res.json();
  if(id!==serial)return;
  data=payload;render();el('message').textContent='Owner dashboard · Aggregate counts only';
  el('report').hidden=false;
  el('exclude').checked=localStorage.getItem('reasonlab-usage-optout')==='true';
 }catch{if(id===serial)el('message').textContent='Unable to load statistics. Reload to retry.'}
}
el('exclude').onchange=e=>{
 localStorage.setItem('reasonlab-usage-optout',String(e.target.checked));
 if(e.target.checked)localStorage.removeItem('rl-visit-day');
};
el('refresh').onclick=load;
el('range').onchange=render;
onAccountChange(event=>{if(['SIGNED_OUT','SIGNED_IN','USER_UPDATED'].includes(event))hide()});
window.addEventListener('pagehide',hide);
window.addEventListener('pageshow',e=>{if(e.persisted)load()});
load();
