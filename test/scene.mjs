// Проверка сцен «универсальная женщина / мужчина» одним прогоном: все экраны, весь круг, без ожиданий (время подставляется).
//   node test/scene.mjs                      — все экраны; одна строка «OK» или список пересечений
//   node test/scene.mjs --shot girl 390x844 75 out.png [запрос]  — кадр сцены на 75-й секунде
//   node test/scene.mjs --tl girl 390x844    — когда какая реплика видна
//   node test/scene.mjs --eval 1024x900 'выражение'  — выполнить в странице
import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';import {spawn} from 'child_process';
const ROOT=path.resolve(import.meta.dirname,'..'),CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.m4a':'audio/mp4'};
const srv=http.createServer((q,r)=>{let p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
  fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(p)]||'application/octet-stream'});r.end(b)})});
await new Promise(r=>srv.listen(0,r));const port=srv.address().port,dir=fs.mkdtempSync(path.join(os.tmpdir(),'scene-'));
const ch=spawn(CH,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--mute-audio','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:['ignore','ignore','pipe']});
const done=c=>{ch.kill();srv.close();setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true})}catch(e){}process.exit(c)},300)};
const wsu=await new Promise(r=>{let s='';ch.stderr.on('data',d=>{s+=d;const m=s.match(/ws:\/\/\S+/);if(m)r(m[0])})});
const http0=wsu.replace('ws:','http:').replace(/\/devtools.*/,''),tab=(await (await fetch(http0+'/json')).json()).find(t=>t.type==='page');
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait={},errs=new Set();
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&wait[m.id]){wait[m.id](m);delete wait[m.id]}
  if(m.method==='Runtime.exceptionThrown')errs.add((m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,200))};
const cdp=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});
const ev=async x=>{const r=await cdp('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description);return r.result.result.value};
await cdp('Runtime.enable');await cdp('Page.enable');
// подставное время: кадр рисуется только по __step(секунда)
await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{let q=[],n=0;const r0=performance.now.bind(performance);window.__now=null;window.__snd=[];const s0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){__snd.push([(window.__now-window.__base)/1000,this.buffer.duration]);return s0.call(this)};performance.now=()=>window.__now==null?r0():window.__now;
  window.requestAnimationFrame=f=>{q.push(f);return ++n};window.cancelAnimationFrame=()=>{q=[]};window.__step=s=>{window.__now=__base+s*1000;const c=q;q=[];c.forEach(f=>f(window.__now))};
  window.__open=h=>{document.querySelector('.uwbar .back')?.click();window.__now=window.__base=1e6;uwOpen('#'+h);if(innerWidth<520)window.scrollTo({top:document.querySelector('.uwsv').closest('.arena').getBoundingClientRect().top+scrollY,behavior:'instant'});const st=document.createElement('style');st.textContent='.uwsv .uwfi{opacity:1!important;transition:none!important}';document.head.append(st)}})()`});
const load=async(sz,query='')=>{const [width,height]=sz.split('x').map(Number);await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  await cdp('Page.navigate',{url:`http://localhost:${port}/?t=${Date.now()}${query}`});await new Promise(r=>setTimeout(r,1800))};
const CHK=`window.__chk=()=>{const sv=document.querySelector('.uwsv'),R=sv.getBoundingClientRect(),k=R.width/sv.viewBox.baseVal.width,op=e=>{let o=1;for(;e&&e!==sv;e=e.parentNode){const a=e.getAttribute('opacity');if(a!=null)o*=+a}return o};
  const r=e=>e.getBoundingClientRect(),B=[...sv.querySelectorAll('.uwbub')].filter(g=>op(g)>.5).map(g=>({n:'«'+[...g.querySelectorAll('text')].map(t=>t.textContent).join(' ').slice(0,26)+'»',r:r(g.querySelector('rect'))}));
  const F=[...sv.querySelectorAll('circle')].filter(c=>['22','16'].includes(c.getAttribute('r'))&&op(c)>.5).map(c=>({n:c.getAttribute('r')==='22'?'голова':'герой',r:r(c)}));
  const T=[...sv.querySelectorAll('.lab,.em,.bah')].filter(t=>op(t)>.5&&!t.closest('.uwbub')&&!t.closest('[data-nar]')&&t.textContent).map(t=>({n:t.textContent,r:r(t)}));
  const X=[...sv.querySelectorAll('g.uwfi>rect')].map(t=>({n:'рамка точки',r:r(t)}));const bar=document.querySelector('.uwbar');if(bar)[...bar.children].forEach(b=>X.push({n:'кнопка '+b.textContent.slice(0,6),r:r(b)}));
  const hit=(a,b,m)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>m&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>m,out=[];
  B.forEach((a,i)=>{B.slice(i+1).forEach(b=>hit(a.r,b.r,-1)&&out.push(a.n+' × '+b.n));[...F,...X].forEach(b=>hit(a.r,b.r,1)&&out.push(a.n+' × '+b.n));T.forEach(b=>hit(a.r,b.r,4)&&out.push(a.n+' × '+b.n));
    if(a.r.left<R.left-1||a.r.right>R.right+1||a.r.top<0||a.r.bottom>innerHeight+scrollY*0+1&&innerWidth<600)out.push(a.n+' за краем')});return out}`;
const A=process.argv.slice(2);
try{
if(A[0]==='--shot'){const [,who,sz,t,out,q]=A;await load(sz,q||'');await ev(`__open('${who}');for(let s=0;s<${t};s+=.25)__step(s);__step(${t});0`);await new Promise(r=>setTimeout(r,250));
  const s=await cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out,Buffer.from(s.result.data,'base64'));console.log(out)}
else if(A[0]==='--eval'){await load(A[1]);console.log(await ev(A[2]))}
else if(A[0]==='--tl'){await load(A[2]);console.log(await ev(`(async()=>{__open('${A[1]}');await new Promise(r=>setTimeout(r,700));const sv=document.querySelector('.uwsv'),last=new Map(),o=[];const op=e=>{let o=1;for(;e&&e!==sv;e=e.parentNode){const a=e.getAttribute('opacity');if(a!=null)o*=+a}return o};
  const T=uwT()+3;for(let t=0;t<T;t+=.1){__step(t);const s=new Set();sv.querySelectorAll('.uwbub').forEach((g,i)=>{if(op(g)>.5)s.add(i+'|'+[...g.querySelectorAll('text')].map(x=>x.textContent).join(' ').slice(0,34))});s.forEach(x=>last.has(x)||last.set(x,t));[...last].forEach(([x,a])=>{if(!s.has(x)){if(t-a>.6)o.push([a,t,x.split('|')[1]]);last.delete(x)}})}
  __snd.forEach(([a,d])=>o.push([a,a+d,'♪ звук']));return o.sort((a,b)=>a[0]-b[0]).map(([a,b,x])=>a.toFixed(1)+'–'+b.toFixed(1)+' ('+(b-a).toFixed(1)+'с) '+x).join('\\n')})()`))}
else{const SZ=['1024x900','1440x900','393x760','390x844','375x667','375x560'],bad=new Map();let n=0;
  for(const sz of SZ){await load(sz);for(const who of ['girl','boy']){const L=await ev(`(()=>{${CHK};__open('${who}');const o=[];for(let t=0;t<(uwT()+3)*(uwN()>1?uwN():1);t+=.25){__step(t);__chk().forEach(x=>o.push([t,x]))}return o})()`);n++;
    L.forEach(([t,x])=>{const k=who+' '+sz+': '+x,v=bad.get(k);if(v)v[1]=t;else bad.set(k,[t,t])})}}
  if(errs.size)console.log('ОШИБКИ JS:\n'+[...errs].slice(0,3).join('\n'));
  if(!bad.size&&!errs.size)console.log(`OK: ${n} прогонов, пересечений нет`);else{const l=[...bad];l.slice(0,14).forEach(([k,[a,b]])=>console.log(k,`${a}–${b}с`));if(l.length>14)console.log('… ещё',l.length-14)}
  done(bad.size||errs.size?1:0)}
}catch(e){console.log('СБОЙ',e.message.slice(0,400),[...errs].slice(0,2).join('\n'))}
done(0);
