import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {catalog,area,urlFor} from '../public/catalog.js';
const host='https://reasonlab.simstart.workers.dev';
const routes=['/science','/','/maths','/algorithms','/lessons','/adventures','/kids','/french','/tamil','/kannada','/discover'];
const pages={};
let links='';
for(const [id,slug,title,description,question,answer] of catalog){
 const group=area(id),url=urlFor(id);
 routes.push(url);
 links+='<article><a href="'+url+'">'+title+'</a><p>'+description+'</p></article>';
 if(group==='science'){
  mkdirSync('public/science',{recursive:true});
  const html=id==='gravity'?readFileSync('scripts/gravity.html','utf8'):`<!doctype html>
<html lang="en" data-theme="classic"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Interactive science | ReasonLab</title><meta name="description" content="${description}"><link rel="canonical" href="${host+url}">
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/themes.css"><link rel="stylesheet" href="/maths.css">
<style>.board{background:#132f40;color:white}#caption{background:transparent}#theme-dock .language-choice{display:none}#formula{font-size:22px}main{margin:auto}#more-lessons{margin-top:18px}.board svg{width:100%}</style></head>
<body data-topic="${id}"><header><a class="brand" href="/">ReasonLab</a><a href="/science">← All experiments</a></header>
<main><h1>${title}</h1><p>${description}</p>
<section class="studio"><div class="board"><h2>${question}</h2><svg id="scene" role="img" aria-label="${description}" viewBox="0 0 420 315"></svg><div id="caption"></div></div>
<div class="panel"><div class="kicker">THE FORMULA</div><div id="formula"></div><div id="controls"></div>
<div class="buttons"><button id="play">Play</button><button id="reset">Reset</button></div><div id="result"></div></div></section>
<section class="proof"><h2>Why it works</h2><ol id="why"></ol></section><details><summary>Check your prediction</summary><p>${answer}</p></details>
<noscript>Enable JavaScript to run this experiment.</noscript></main><footer><a href="/science">More science</a><a href="/usage-privacy">Usage and privacy</a></footer>
<script type="module" src="/experiment-player.js"></script></body></html>`;
  writeFileSync('public'+url+'.html',html);
  continue;
 }
 if(!pages[group]){
  mkdirSync('public/'+group,{recursive:true});
  pages[group]=readFileSync('public/'+group+'.html','utf8')
   .replace(/<section id="examples">[\s\S]*?<div id="interactive"/,'<section id="examples">Enable JavaScript for playback.</section><div id="interactive"')
   .replace(/(href|src)="([a-z][^":]*?\.(?:css|svg|js|html))"/g,'$1="/$2"');
 }
 const html=pages[group].replace(/<title>.*?<\/title>/,
  '<title>'+title+' · Interactive lesson | ReasonLab</title><meta name="description" content="'+description+'"><link rel="canonical" href="'+host+url+'">')
  .replace('<body>','<body data-topic="'+id+'">')
  .replace(/<h1>.*?<\/h1>/,'<a href="/lessons">All simulations</a><h1>'+title+'</h1><p>'+description+'</p>')
  .replace('</main>','<section><h2>Try it yourself</h2><p>'+question+'</p><details><summary>Check your answer</summary><p>'+answer+'</p></details></section></main>');
 writeFileSync('public'+url+'.html',html);
}
writeFileSync('public/lessons.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Interactive maths, algorithm and science lessons | ReasonLab</title>
<meta name="description" content="Try 26 free visual lessons with experiments, worked examples and practice questions.">
<link rel="canonical" href="${host}/lessons"><link rel="stylesheet" href="/style.css">
<style>main{max-width:1050px;padding:24px;margin:auto}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:15px}article{background:white;border:1px solid #b7d8cd;padding:20px;border-radius:16px}a{color:#126557;font-weight:bold}p{line-height:1.5}h1{font-size:clamp(30px,5vw,50px)}</style>
<main><a href="/">← ReasonLab</a><h1>Explore simulations</h1><section>${links}</section></main></html>`);
writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(url=>'<url><loc>'+host+url+'</loc></url>').join('')+'</urlset>');
