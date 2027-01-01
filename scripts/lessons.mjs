import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {catalog,area,urlFor} from '../public/catalog.js';
const host='https://reasonlab.simstart.workers.dev';
const routes=['/','/maths','/algorithms','/lessons','/adventures','/kids','/french','/tamil','/kannada','/discover'];
const pages={};
let links='';
for(const [id,slug,title,description,question,answer] of catalog){
 const group=area(id),url=urlFor(id);
 routes.push(url);
 links+='<article><a href="'+url+'">'+title+'</a><p>'+description+'</p></article>';
 if(group==='science')continue;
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
<meta name="description" content="Try 18 free visual lessons with experiments, worked examples and practice questions.">
<link rel="canonical" href="${host}/lessons"><link rel="stylesheet" href="/style.css">
<style>main{max-width:1050px;padding:24px;margin:auto}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:15px}article{background:white;border:1px solid #b7d8cd;padding:20px;border-radius:16px}a{color:#126557;font-weight:bold}p{line-height:1.5}h1{font-size:clamp(30px,5vw,50px)}</style>
<main><a href="/">← ReasonLab</a><h1>Explore simulations</h1><section>${links}</section></main></html>`);
writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(url=>'<url><loc>'+host+url+'</loc></url>').join('')+'</urlset>');
