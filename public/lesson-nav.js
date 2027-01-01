import {catalog,urlFor,area} from './catalog.js';
import {lessonOpen,lessonStart,lessonEnd} from './usage.js';
export {lessonStart,lessonEnd};
export function chosen(){
 return location.hash.slice(1)||document.body.dataset.topic;
}
export function visit(id){
 const row=catalog.find(r=>r[0]===id);
 if(!row)return;
 lessonOpen(id);
 const route=urlFor(id);
 if(document.body.dataset.topic&&document.body.dataset.topic!==id){
  location.replace(route);return;
 }
 let footer=document.getElementById('more-lessons');
 if(!footer){
  footer=document.createElement('section');
  footer.id='more-lessons';
  document.querySelector('main').append(footer);
 }
 footer.innerHTML='<p><a href="'+route+'">Lesson permalink</a> · <button type="button">Copy lesson link</button></p><details><summary>Browse all simulations</summary>'+
 catalog.map(([key,,title])=>'<p><a href="'+urlFor(key)+'">'+title+'</a></p>').join('')+'</details>';
 footer.querySelector('button').onclick=async e=>{
  const b=e.currentTarget;
  try{await navigator.clipboard.writeText(location.origin+route);b.textContent='Link copied'}
  catch{b.textContent='Copy the lesson page address above'}
 };
 if(!document.body.dataset.topic)return;
 if(area(id)==='maths'){
  const menu=document.getElementById('lesson');
  menu.onchange=()=>location.assign(urlFor(menu.value));
 }
 for(const link of document.querySelectorAll('#topics a[href^="#"]'))link.href=urlFor(link.hash.slice(1));
}
