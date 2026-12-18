/* «Предыстория» Галины и Бориса: комикс в тетради поверх сцены (кнопка рядом со звуком).
   Всё сидит на треке audio/predyst.m4a (32,5 с): кадры листаются сами на сильных долях (AT), финал кончается с музыкой.
   Стрелки, свайп и касание — по желанию: вперёд — музыка не прыгает, автолистание ждёт, пока она догонит;
   назад — музыка затихает и ждёт, пока человек снова долистает до того места, где она остановилась.
   Звук выключен на сцене — листается так же, только молча. После «произошло расщепление» финал идёт сам:
   круг поворачивается по часовой, растёт, ангел уменьшается и встаёт на место героя — и сцена начинается сначала.
   PREDYST.open({g:'m'|'f', ac:AudioContext|null, mute:bool, hero:()=>DOMRect головы героя, restart(), resume()}); PREDYST.kill() — убрать молча. */
window.PREDYST=(()=>{
const NS='http://www.w3.org/2000/svg',I='#2b2b33',MU='#6b6b78',BAD=['😁','😎','🤪','🤬','😭'],P='🧑🏼',M='👩🏻',K='😇';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,C=x=>Math.max(0,Math.min(1,x)),L=(a,b,k)=>a+(b-a)*k,E=x=>{x=C(x);return x*x*(3-2*x)};
const css=`.pq{position:fixed;inset:0;z-index:600;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.pq .bg{position:absolute;inset:0;background:#fdfcf8 repeating-linear-gradient(#0000 0 31px,#e3ebf8 31px 32px)}
.pq svg{position:absolute;left:50%;top:calc(50% - 30px);transform:translate(-50%,-50%);width:min(100vw - 16px,900px);height:calc(100% - 92px);overflow:visible}
.pq text{font-family:Neucha,Inter,sans-serif}.pq .src{font-family:Inter,system-ui,sans-serif;font-weight:500}
.pq .fig text{font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.pq nav{position:absolute;left:0;right:0;bottom:calc(12px + env(safe-area-inset-bottom));display:flex;justify-content:center;align-items:center;gap:16px}
.pq button{width:44px;height:44px;padding:0;border:2px solid ${I};border-radius:50%;background:#fff;color:${I};display:grid;place-items:center;cursor:pointer}
.pq button:hover{background:#eeebf6}.pq button:focus-visible{outline:3px solid #8b7fd0;outline-offset:2px}.pq button:disabled{opacity:.3;cursor:default;background:#fff}
.pq button svg{position:static;transform:none;width:20px;height:20px}.pq .x{position:absolute;right:12px;top:calc(12px + env(safe-area-inset-top))}
.pq .dots{display:flex;gap:8px}.pq .dots i{width:6px;height:6px;border-radius:50%;background:${I};opacity:.25}.pq .dots i.on{opacity:1;transform:scale(1.4)}
.pq .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
// рисунки: круг — в координатах радиуса 100
const man=(e,x,y,s)=>`<g class="fig"><path d="M${x} ${y+s*.52}V${y+s*1.5}M${x-s*.34} ${y+s*.92}H${x+s*.34}M${x-s*.28} ${y+s*1.5}H${x+s*.28}" stroke="${I}" stroke-width="${Math.max(1.5,s*.075).toFixed(1)}" stroke-linecap="round" fill="none"/><text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central">${e}</text></g>`;
const kids={1:[0],2:[-17,17],3:[-32,0,32],5:[-54,-27,0,27,54]};
const fam=n=>man(P,-34,-48,38)+man(M,34,-48,38)+kids[n].map(x=>man(K,x,34,n>4?20:24)).join('');
const DA=`stroke="${I}" stroke-width="2" stroke-dasharray="7 6"`;
const real=v=>`<rect x="-100" y="-100" width="200" height="100" fill="#eeebf6"/><path d="M-100 0H100" ${DA}/>`+(v<3?man(v===1?P:M,-42,-57,30)+BAD.map((e,i)=>man(e,-9+i*18.5,-46,13)).join('')+man(K,-20,42,22)+man(v===1?M:P,20,30,30)
  :BAD.map((e,i)=>man(e,(i-2)*26,-55,19)).join('')+man(P,-37,30,29)+man(K,0,42,22)+man(M,37,30,29))+`<g class="pq-lb" font-size="14" fill="${MU}"><text x="91" y="-5" text-anchor="end">плохо</text><text x="-94" y="14">хорошо</text></g>`;
const shade=`<g class="pq-sh"><rect x="-100" y="-100" width="100" height="200" fill="#dcd9e4"/><rect x="-100" y="-100" width="100" height="200" fill="url(#pqhat)"/><path d="M0 -100V100" ${DA}/></g>`;
const DISC={f1:fam(1),f2:fam(2),f3:fam(3),f5:fam(5),r1:real(1),r2:real(2),r3:real(3),
  one:shade+man('😃',0,-18,40)+'<rect x="-100" y="-100" width="100" height="200" fill="#55506a" opacity=".45"/>',
  two:shade+`<g class="pq-dv">${man('😈',0,0,30)}</g>`};  // ангел — отдельным слоем: в финале он выходит из круга
const tx=(t,x,y,fs,c=I,cl='')=>t.split('|').map((l,i)=>`<text class="${cl}" x="${x}" y="${(y+i*fs*1.15).toFixed(1)}" text-anchor="middle" font-size="${fs}" fill="${c}">${l}</text>`).join('');
const or=(x,y)=>tx('или',x,y,20,MU),arr=(x,y,a=0)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${a?.75:1})" d="M-20 0h40m-12 -10l12 10l-12 10" stroke="${I}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const card=(x,y,w,t,a)=>`<rect x="${x-w/2}" y="${y}" width="${w}" height="78" rx="10" fill="#fff" stroke="${I}" stroke-width="2"/>`+tx(t,x,y+24,17)+tx(a,x,y+66,13,MU,'src');
const T1=['Синдром родительского|отчуждения','Гарднер, 1985'],T2=['Эпистемическое|насилие','Гаятри Спивак, 1983'],T3='стокгольмский синдром / травматическая|привязанность / кПТСР';
const c1=(x,y)=>tx('Расщепление',x,y,17)+tx('Кернберг, 1975',x,y+16,12,MU,'src'),c2=(x,y)=>tx('Истинное и ложное Я',x,y,17)+tx('Винникотт, 1960',x,y+16,12,MU,'src');
const ln=d=>`<path d="${d}" stroke="${I}" stroke-width="2.4" stroke-linecap="round"/>`;
// раскладки: d — широкий экран, m — телефон стоймя; круги [ключ, x, y, радиус], дальше — всё остальное
const LAY={
 d:{W:440,H:268,fs:24,ty:30,mid:[220,162,86],F:[
  [[['f1',220,162,88]]],[[['f1',121,158,82],['f2',319,158,82]],or(220,164)],
  [[['f1',98,102,46],['f2',98,202,46],['f3',292,154,94]],or(172,160)],
  [[['f1',84,102,43],['f2',174,102,43],['f3',84,200,43],['f5',312,156,92]],or(174,206)],
  [[['r1',220,162,92]]],[[['r1',121,166,83],['r2',319,166,83]],or(220,172)],
  [[['r1',98,118,45],['r2',98,214,45],['r3',292,166,93]],or(172,172)],
  [[],card(118,80,176,...T1)+card(322,80,176,...T2)+ln('M150 166L196 186M290 166L244 186')+man(K,220,182,26)+tx(T3,220,240,16)],
  [[['one',116,148,70],['two',324,148,70]],arr(220,148)+c1(116,238)+c2(324,238)]]},
 m:{W:360,H:515,fs:25,ty:34,mid:[180,280,135],F:[
  [[['f1',180,280,140]]],[[['f1',180,164,100],['f2',180,408,100]],or(180,292)],
  [[['f1',105,126,60],['f2',255,126,60],['f3',180,368,134]],or(180,216)],
  [[['f1',62,116,54],['f2',180,116,54],['f3',298,116,54],['f5',180,354,140]],or(180,198)],
  [[['r1',180,280,145]]],[[['r1',180,178,97],['r2',180,412,97]],or(180,301)],
  [[['r1',105,176,55],['r2',255,176,55],['r3',180,382,124]],or(180,250)],
  [[],card(180,92,230,...T1)+card(180,184,230,...T2)+ln('M180 272V296')+man(K,180,328,44)+tx(T3,180,436,18)],
  [[['one',180,160,76],['two',180,398,76]],arr(180,297,90)+c1(180,254)+c2(180,492)]]}};
const TXT=m=>{const g=(a,b)=>m?b:a,N=g('Галина','Борис'),G=g('Галины','Бориса'),D=g('Галине','Борису'),T=g('Галиной','Борисом'),s=a=>[a,a];return [
 s(`По сказкам семья ${G}|была вот такой`),s('А может, такой'),s('Или даже такой'),s('А может, и вовсе такой'),s('Но в реальности всё было|немного иначе'),s(`Но в реальности ${D}|запретили сепарироваться`),
 [`Так ${N} ${g('узнала','узнал')}, что такое хорошо|и что бывает с теми, кто делает плохо`,`Так ${N} ${g('узнала','узнал')},|что такое хорошо и что бывает|с теми, кто делает плохо`],
 s(`Так ${N} ${g('узнала, какой','узнал, каким')} нужно быть,|чтобы ${g('её','его')} любили`),s(`В итоге с ${T}|произошло расщепление`),
 s(`У ${G} появились части,|которые ${g('она начала','он начал')} отвергать`),s(`Так ${N} ${g('выросла и|вышла','вырос и|вышел')} во взрослую жизнь`)]};
const LAST=8,TR=.6,FIN={cap:.35,rot:[.3,2.2],cap2:2.55,zoom:[4.15,5.11],fly:[5.11,6.11],end:7};
// начала кадров и финала на треке, с: смены — на сильных долях (темп ~188, «но в реальности» — на ударе 10,2 с, финал — до конца трека)
const AT=[0,2.57,4.49,6.9,10.25,12.81,15.37,19.33,22.59],FIN0=25.29,TRACK='audio/predyst.m4a?v=1';
// звук: свой источник на AudioContext сцены; позиция трека считается по часам страницы
const snd={buf:null,src:null,g:null,
  play(q,at){this.stop(0);if(!q.o.ac||q.o.mute||!this.buf||at>=this.buf.duration-.05)return;const ac=q.o.ac,g=ac.createGain(),s=ac.createBufferSource();s.buffer=this.buf;s.connect(g);g.connect(ac.destination);
    g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(.8,ac.currentTime+(at>.1?.6:.05));s.start(0,at);this.src=s;this.g=g},
  stop(f){const s=this.src,g=this.g;if(!s)return;this.src=null;const ac=g.context;try{g.gain.cancelScheduledValues(ac.currentTime);g.gain.setValueAtTime(g.gain.value,ac.currentTime);g.gain.linearRampToValueAtTime(0,ac.currentTime+f);s.stop(ac.currentTime+f+.05)}catch(e){}}};
const clk=q=>q.run?q.p0+(now()-q.c0):q.p0;
const play=(q,p)=>{q.p0=p;q.c0=now();q.run=true;q.auto=true;snd.play(q,p)};
const hush=q=>{if(!q.run)return;q.p0=clk(q);q.run=false;q.auto=false;snd.stop(1.2)};
let Q=null;
const el=(p,t,a={},h)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(h!=null)e.innerHTML=h;p.append(e);return e};
const now=()=>performance.now()/1000;
// нарисовать все круги и подписи под текущий размер экрана
const build=q=>{const m=innerWidth<innerHeight*.9,Y=q.Y=m?LAY.m:LAY.d,t=TXT(q.o.g==='m');q.sv.setAttribute('viewBox',`0 0 ${Y.W} ${Y.H}`);
  q.sv.innerHTML='<defs><pattern id="pqhat" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="#8b86a0" stroke-width="2"/></pattern></defs>';
  q.D={};for(const k in DISC){const g=el(q.sv,'g',{opacity:0}),c=el(g,'clipPath',{id:'pq-'+k});el(c,'circle',{r:100});el(g,'circle',{r:100,fill:'#fff'});const b=el(g,'g',{'clip-path':`url(#pq-${k})`},DISC[k]),r=el(g,'circle',{r:100,fill:'none',stroke:I});q.D[k]={g,b,r,lb:b.querySelector('.pq-lb'),v:null}}
  q.an=el(q.sv,'g',{opacity:0},man(K,0,0,30));
  q.X=Y.F.map(f=>el(q.sv,'g',{opacity:0},f[1]||''));q.H=t.map(a=>el(q.sv,'g',{opacity:0},tx(a[+m],Y.W/2,Y.ty,Y.fs)));q.say=t.map(a=>a[0].replace(/\|/g,' '))};
const put=(d,x,y,r,op)=>{d.v=[x,y,r,op];d.g.setAttribute('opacity',op.toFixed(3));if(op<=0)return;d.g.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(r/100).toFixed(4)})`);d.r.setAttribute('stroke-width',(240/r).toFixed(2));if(d.lb)d.lb.setAttribute('opacity',C((r-65)/15))};
// круг «истинное и ложное Я», повёрнутый на a градусов; ang — ангел вместе с ним
const turn=(q,a)=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r),D=q.D.two,k=(34-4*s)/30;D.b.querySelector('.pq-sh').setAttribute('transform',`rotate(${a})`);
  D.b.querySelector('.pq-dv').setAttribute('transform',`translate(${-46*c} ${-16*c-64*s}) scale(${k})`);return [46*c,-16*c+28*s,k]};
const angel=(q,x,y,s,op)=>{q.an.setAttribute('opacity',op.toFixed(3));if(op>0)q.an.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})`)};
const withTwo=(q,a)=>{const p=turn(q,a),v=q.D.two.v;angel(q,v[0]+p[0]*v[2]/100,v[1]+p[1]*v[2]/100,p[2]*v[2]/100,v[3])};
const go=(q,i)=>{if(i<0)return;q.i=i;q.t=now();q.from={};for(const k in q.D)q.from[k]=q.D[k].v||[0,0,0,0];q.fin=i>LAST?q.t:null;q.nB=0;
  q.dots.forEach((d,j)=>d.classList.toggle('on',j===Math.min(i,LAST)));q.prev.disabled=i===0;q.live.textContent=q.say[Math.min(i,LAST+1)]};
const next=()=>{const q=Q;if(!q)return;if(q.fin==null){go(q,q.i+1);if(!q.run&&q.i>=frameAt(q.p0))play(q,Math.max(q.p0,AT[Math.min(q.i,LAST)]));return}const u=now()-q.fin;if(u<FIN.cap2)q.fin-=FIN.cap2-u;else if(u<FIN.zoom[0])q.fin-=FIN.zoom[0]-u};
const back=()=>{const q=Q;if(!q||q.i===0)return;hush(q);if(q.fin==null)return go(q,q.i-1);if(now()-q.fin<FIN.zoom[0])go(q,LAST)};
const frameAt=p=>{let i=0;while(i<LAST&&AT[i+1]<=p)i++;return i};
const draw=q=>{
  // само: музыка дошла до следующего кадра — листаем (если человек не убежал вперёд); дошла до финала — финал в такт
  if(q.auto&&q.fin==null){const p=clk(q),f=frameAt(p);if(p>=FIN0&&q.i>=LAST){go(q,LAST+1);q.fin=now()-(p-FIN0)}else if(f>q.i)go(q,f)}
  const k=RM?1:E((now()-q.t)/TR),F=q.Y.F[Math.min(q.i,LAST)];
  if(q.fin!=null)return finale(q);
  for(const id in q.D){const to=F[0].find(a=>a[0]===id),f=q.from[id];
    if(to){const n=f[3]>0?f:[to[1],to[2],to[3]*.55,0];put(q.D[id],L(n[0],to[1],k),L(n[1],to[2],k),L(n[2],to[3],k),L(n[3],1,k))}
    else put(q.D[id],f[0],f[1],f[2]*(1-.25*k),f[3]*(1-k))}
  withTwo(q,0);fade(q.X,q.i,k);fade(q.H,q.i,k)};
const fade=(A,i,k)=>A.forEach((g,j)=>{const o=+g.getAttribute('opacity'),v=j===i?k:Math.min(o,C(1-k*2.5));if(v!==o)g.setAttribute('opacity',v.toFixed(3))});
const finale=q=>{const u=now()-q.fin,[mx,my,mr]=q.Y.mid,k=RM?1:E(u/FIN.rot[0]),f=q.from;
  for(const id in q.D)if(id!=='two')put(q.D[id],f[id][0],f[id][1],f[id][2],f[id][3]*(1-k));
  const z=RM?0:E((u-FIN.zoom[0])/(FIN.zoom[1]-FIN.zoom[0])),a=RM?(u>FIN.rot[0]?90:0):90*E((u-FIN.rot[0])/(FIN.rot[1]-FIN.rot[0]));
  fade(q.X,-1,C(u/.4));const h=u<FIN.cap?-1:u<FIN.cap2?LAST+1:u<FIN.zoom[0]?LAST+2:-1,hk=C((u-(h===LAST+2?FIN.cap2:h<0?(u<1?0:FIN.zoom[0]):FIN.cap))/.5);fade(q.H,h,hk);
  if(h===LAST+2&&q.nB<1){q.nB=1;q.live.textContent=q.say[h]}
  if(u<FIN.zoom[0]){put(q.D.two,L(f.two[0],mx,k),L(f.two[1],my,k),L(f.two[2],mr,k),1);withTwo(q,a);return}
  q.nav.style.opacity=q.x.style.opacity=1-C((u-FIN.zoom[0])/.4);q.nav.style.pointerEvents=q.x.style.pointerEvents='none';
  // рост: круг раздувается вокруг ангела, пока светлая половина не займёт весь экран
  const cm=q.sv.getScreenCTM(),R1=Math.hypot(innerWidth,innerHeight)/cm.a*2,r=mr*Math.pow(R1/mr,z),ay=my+28*mr/100,ak=L(1,1.7,z)*mr/100,fl=RM?1:E((u-FIN.fly[0])/(FIN.fly[1]-FIN.fly[0]));
  const out=C((u-FIN.fly[0]-.1)/(FIN.fly[1]-FIN.fly[0]-.1));
  put(q.D.two,mx,ay-.28*r,r,1-out);q.bg.style.opacity=1-out;
  if(u>=FIN.fly[0]&&q.nB<2){q.nB=2;q.done=true;q.o.restart()}
  let X=mx,Y=ay,S=ak;if(q.nB===2){const b=q.o.hero();if(b&&b.width){X=L(mx,(b.left+b.width/2-cm.e)/cm.a,fl);Y=L(ay,(b.top+b.height/2-cm.f)/cm.d,fl);S=L(ak,b.width/cm.a/34,fl)}}
  angel(q,X,Y,S,RM?1-out:1-C((u-FIN.fly[1])/(FIN.end-FIN.fly[1])));
  if(u>=FIN.end-1.2&&!q.fo){q.fo=1;snd.stop(1.2)}if(u>=FIN.end)kill()};
const loop=()=>{const q=Q;if(!q)return;draw(q);if(Q)q.raf=requestAnimationFrame(loop)};
const key=e=>{const q=Q;if(!q)return;const k=e.key;
  if(k==='Escape'){e.preventDefault();close()}else if(k==='ArrowRight'){e.preventDefault();next()}else if(k==='ArrowLeft'){e.preventDefault();back()}
  else if(k==='Tab'){const b=[q.x,q.prev,q.nx].filter(n=>!n.disabled),i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}else if(k!=='Enter'&&k!==' ')return;
  e.stopPropagation()};
const size=()=>{const q=Q;if(!q||q.fin!=null)return;build(q);q.from={};for(const k in q.D)q.from[k]=[0,0,0,0];q.t=-9};
const kill=()=>{const q=Q;if(!q)return;Q=null;snd.stop(.4);removeEventListener('keydown',key,true);removeEventListener('resize',size);q.box.remove();if(q.o.btn)q.o.btn.focus({preventScroll:true})};
const close=()=>{const q=Q;if(!q)return;const d=q.done;kill();if(!d)q.o.resume()};
const open=o=>{if(Q)return;if(!document.getElementById('pqcss')){const s=document.createElement('style');s.id='pqcss';s.textContent=css;document.head.append(s)}
  const box=document.createElement('div');box.className='pq';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Предыстория');
  const ic=d=>`<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  box.innerHTML=`<div class="bg"></div><svg class="st" aria-hidden="true"></svg><p class="sr" aria-live="polite"></p><button type="button" class="x" aria-label="Закрыть предысторию">${ic('M-6 -6L6 6M6 -6L-6 6')}</button><nav><button type="button" class="pv" aria-label="Назад">${ic('M3 -7L-4 0L3 7')}</button><div class="dots" aria-hidden="true">${'<i></i>'.repeat(LAST+1)}</div><button type="button" class="nx" aria-label="Дальше">${ic('M-3 -7L4 0L-3 7')}</button></nav>`;
  const $=s=>box.querySelector(s),q=Q={o,box,sv:$('.st'),bg:$('.bg'),live:$('.sr'),x:$('.x'),nav:$('nav'),prev:$('.pv'),nx:$('.nx'),dots:[...box.querySelectorAll('.dots i')],fin:null};
  document.body.append(box);build(q);go(q,0);q.x.onclick=close;q.prev.onclick=back;q.nx.onclick=next;
  let x0=null;box.onpointerdown=e=>{x0=e.target.closest('button')?null:e.clientX};box.onpointerup=e=>{if(x0==null)return;const d=e.clientX-x0;x0=null;if(d<-40)next();else if(d>40)back();else if(Math.abs(d)<8&&q.fin==null)next()};
  addEventListener('keydown',key,true);addEventListener('resize',size);q.nx.focus({preventScroll:true});
  // трек грузится только тут; не успел за 1,5 с — листаем по часам, музыка вступит с нужного места
  q.p0=0;q.run=false;let st=false;const start=()=>{if(st||Q!==q)return;st=true;play(q,0)};setTimeout(start,1500);
  if(o.ac&&!o.mute)(snd.buf?Promise.resolve(snd.buf):fetch(TRACK).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(a=>new Promise((y,n)=>o.ac.decodeAudioData(a,y,n))).then(b=>snd.buf=b))
    .then(()=>{if(Q!==q)return;if(!st)start();else if(q.run)snd.play(q,clk(q))}).catch(()=>{});else start();
  loop()};
return {open,kill}})();
