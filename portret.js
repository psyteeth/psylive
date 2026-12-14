/* Живой портрет зуба: картинка, которая меняется вместе с наполненностью зуба.
   Пустой зуб — точка А (отвержение точки Б 100%), полный — точка Б. Схема — по эскизу владельца (12.12.2026).
   Тексты берутся из карточки и калибровок человека; только ники и роли, без имён.
   Показывается в карточке, когда у зуба пройдены все 7 элементов (см. cardRender в index.html).
   Паспорт зуба подсвечивается вместе с картинкой: READ = [начало строки, от, до] по наполненности зуба.
   PORTRET.has(ник) · PORTRET.open(ник, куда, {soft, onclose, text: блок с фразами .psn}) · PORTRET.close() */
window.PORTRET=(()=>{
const DATA={'Сантьяго':{tooth:'43',
  b:['охуенный успешный красавчик','большой и свободный как моя мошонка'],a:['уебище, ничтожество','маленькое и игривое'],
  free:['успешные, гибкие, охуенные','переобувалы, говорят, что хотят'],freeSay:['😈 я хуже, чем ты думаешь,','я теперь только так и буду,','смазывай пердуху'],

  // что кричат ему те, кого он отвергает: пустой зуб, по дороге, полный
  shout:['лошара!',['лошара','конченый'],'о, идёт!',['ну наконец-то','ты!'],'здорово!'],
  // три лица человека при пустом зубе: 🙃 🤥 😇
  others:['успешные, гибкие, охуенные','переобувалы, которые говорят,','что хотят, – плохие'],
  good:['я не такой,','я хороший: игривый,','маленький,','непутёвый сынок'],goodT:['я не такой,','я хороший:','игривый,','маленький,','непутёвый','сынок'],
  life:['но с деньгами,','реализацией,','отношениями –','ГОВНО'],
  praise:[['ты самый','лучший сынок'],['ты правильный','и хороший']],
  kin:['близкие злятся и недовольны,','когда я улыбаюсь; не любят,','когда высовываюсь'],kinSay:[['ты какой-то','не такой'],['знай своё место!'],['не уходи,','будь хорошим']],
  chief:'Батя',threat:['«Усмирись! Ты должен','думать своей головой!»'],threatT:['«Усмирись!','Ты должен думать','своей головой!»']},
 // @kazakovaw, 21: карточка и калибровки 57, 62, 63, 66, 144, 149, 161, 175, 195, 211
 'Габриэлла':{tooth:'21',g:'f',
  b:['ржущая, открытая, юморная','похуистичная, обнаглевшая в х10'],a:['жалкая, унылая, ненужная бомжа','целостная, правильная, такая как надо'],
  free:['я и довольный мужчина,','который ржёт и радуется без дела'],freeSay:['капец, ты тёмная','и жалкая, мам'],
  shout:['лошара!',['лошара','бомжиха'],'о, идёт!',['ну наконец-то','ты!'],'здорово!'],
  others:['довольный мужчина, который','ржёт без дела, – бесит:','щелчок ему по носу'],
  good:['я не такая,','я правильная:','знаю меру,','хорошая девочка'],goodT:['я не такая,','я правильная:','знаю меру,','хорошая','девочка'],
  life:['но ни клиентов,','ни денег,','ни видео –','НИЧЕГО НЕТ'],
  praise:[['ой, ты такая','молодец'],['ты такая','классная']],
  kin:['мама, начальник, подруга, сестра,','дядя – знают, как правильно;','на их фоне я хуже'],kinSay:[['фу, какая','ты'],['ужасно!'],['молчи – за умную','сойдёшь!']],
  chief:'Мама',face:'мамины глаза',threat:['«Доченька моя,','что же ты делаешь?»'],threatT:['«Доченька моя,','что же ты','делаешь?»']},
 // @annabozhko18, все зубы: карточка и калибровки 164, 171, 176, 200, 214
 'Сучандресса':{tooth:'все',g:'f',
  b:['свободная, в своей жизни','чуть сексуальная стриптизёрша'],a:['беспомощная, растерянная','важная, как павлин'],
  free:['весёлые, умеющие кайфовать','свободные люди'],freeSay:['чё те надо,','мам?'],
  shout:['лошара!',['лошара','виноватая'],'о, идёт!',['ну наконец-то','ты!'],'здорово!'],
  others:['все весёлые, кайфующие,','свободные: «ну как так можно,','куда вас это приведёт?»'],
  good:['я не такая,','я важная: руки в боки,','грудь вперёд,','как павлин'],goodT:['я не такая,','я важная:','руки в боки,','грудь вперёд,','как павлин'],
  life:['но я тяжёлая','и привязанная,','чтобы не чувствовать','вину, а меня вдобавок','НИКТО НЕ СЛЫШИТ'],
  praise:[['я люблю тебя','любой'],['ты моя опора,','соберись']],
  kin:['мы зубастые: своей жизни','не хватает, следим за твоей,','хотим значимости, внимания'],kinSay:[['я не могу тебя','любить любой'],['маму бросать','нельзя!'],['я покажу тебе,','как мне плохо']],
  chief:'Мама',face:'мамины глаза',threat:['«Ты должна быть рядом,','маму бросать нельзя!»'],threatT:['«Ты должна','быть рядом, маму','бросать нельзя!»']},
 // @ianina_n, 13: карточка и калибровки 56, 102, 123, 141, 153, 169, 185, 196, 216, 218
 'Божья милость':{tooth:'13',g:'f',
  b:['расслабленная, секси','развязная, горячая, жаркая женщина'],a:['скукоженная','правильная, не выпячиваюсь'],
  free:['я и лёгкие, весёлые мужчины,','самоироничные, легко переобуваются'],freeSay:['пошёл нахуй,','гондон!'],
  shout:['лошара!',['ссышь!','засиделась'],'о, идёт!',['ну наконец-то','ты!'],'здорово!'],
  others:['въебистые павлины','критикуют: «ссышь»,','а я срусь'],
  good:['я правильная:','собранная,','не выпячиваюсь,','светлая барышня'],goodT:['я правильная:','собранная,','не выпячиваюсь,','светлая','барышня'],
  life:['но меня','придавили плитой:','лежу распластанная –','МНЕ ХУЁВО'],
  praise:[['ты такая','светлая'],['ты такая','хорошая']],
  kin:['властные, подавляющие старшие','с тяжестью жизни: злимся,','что ты о себе возомнила'],kinSay:[['ебать, мы так не','хотели её видеть'],['грубиянка!'],['мы тебя чем-то','обидели?']],
  chief:'Папа',threat:['«Девица, ты что','о себе возомнила?»'],threatT:['«Девица,','ты что о себе','возомнила?»']},
 // @ania_ha, 32: карточка и калибровки 148, 151, 158, 165, 193, 205, 206, 207, 226; мама-дракон «что ты себе позволяешь?» — из стычки 28.11 (мама, свекровь, муж)
 'Хуанита':{tooth:'32',g:'f',
  b:['охуенная, уверенная, похуистичная','радостная нептунианка, голова кружится'],a:['никчёмная, уязвимая, боящаяся','образцовая: понятно и радостно'],
  free:['я и кайфари:','«о, пошли попиздим»'],freeSay:['ты так злишься, потому что','мне счастья не желаешь'],
  shout:['лошара!',['зануда!','напряжённая'],'о, идёт!',['ну наконец-то','ты!'],'здорово!'],
  others:['…а вот эти кайфари все –','просто слишком расслабленные','и тупые люди'],
  good:['я не хочу быть обузой,','я буду самостоятельной','и всем буду помогать'],goodT:['я не хочу','быть обузой,','я буду','самостоятельной','и всем помогать'],
  life:['жаль только,','что жизнь меня','в жопу ебёт,','а не их'],
  praise:[['ты молодец,','предприимчивая'],['умная,','самостоятельная']],
  kin:['напряжённые: «давай делай,','вот это делай, то делай» –','все с напряжением в жопе'],kinSay:[['ты что, живёшь','свою жизнь?'],['всё для тебя, а','тебе всё мало!'],['ты такая-сякая,','а мы…']],
  chief:'Мама',threat:['«Что ты себе позволяешь?','Мы всем должны помогать!»'],threatT:['«Что ты себе','позволяешь? Мы всем','должны помогать!»']}};
/* Две раскладки: wide — рядом с карточкой, tall — телефон. Пара чисел = [пустой зуб, полный зуб] */
const LAY={
 wide:{W:800,H:600,gk:[.42,1],fz:1,ttx:400,atx:386,sB:[13,29],sA:[29,13],gx:[250,560],gy:[104,156],dx:[548,528],dy:[388,408],hx:226,hy:350,hp:2.2,hb:0,
  lab:(gx,gy,k)=>[gx+118*k+96,gy-6],oth:[226,270],good:[88,372],life:[354,372],pr:[[482,290],[646,290]],kin:[[422,352],[630,342],[400,420]],
  sh:[[112,84],[104,140],(gx,gy,k)=>[gx-112*k-62,gy-34*k],[730,112],[724,166]],dr:[378,516],ba:[134,396,1],bl:[112,508],cl:[130,262,134,330],fs:[318,138,0],fire:[-17,.93],tt:[690,448,1.3],
  nar:[[70,70,262,530],[728,71,512,534],[60,205,290,560],[748,216,486,560],[330,221,238,556],[716,348,540,558],[52,508,246,500],[560,205,528,506],[300,416,212,530],[640,475,560,530],[420,454,470,506]]},
 tall:{W:400,H:640,ttx:172,atx:158,sB:[12,16.4],sA:[16.4,12],gk:[.42,.85],fz:.92,gx:[200,272],gy:[92,162],dx:[178,286],dy:[498,492],hx:200,hy:305,hp:3,hb:500,
  lab:(gx,gy,k,f)=>[Math.min(gx+Math.min(f/.5,1)*100,300),gy+120*k+22],oth:[200,226],good:[86,329],life:[322,321],pr:[[104,417],[290,417]],kin:[[196,438],[322,398],[146,508]],
  sh:[[78,84],[324,88],(gx,gy,k)=>[Math.min(gx+112*k+46,340),gy-84*k],[314,88],[346,130]],dr:[40,575],ba:[92,404,.74],bl:[40,490],cl:[100,266,98,342],fs:[112,98,1],fire:[-22,.72],tt:[342,574,.86],
  nar:[[40,136,22,612],[362,89,290,604],[30,197,64,618],[366,204,284,626],[28,381,18,632],[372,408,256,612],[30,476,110,577],[366,320,250,630],[40,524,60,634],[350,503,308,590],[130,507,160,577]]}};
const C=t=>Math.max(0,Math.min(1,t)),ez=t=>t*t*(3-2*t),L=(a,b,t)=>a+(b-a)*t,M=(p,t)=>L(p[0],p[1],t),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T="M10 8C18 2 26 6 30 9C34 6 42 2 50 8C58 15 56 30 52 40C49 48 49 58 46 66C44 71 39 70 38 64C36 56 35 48 30 48C25 48 24 56 22 64C21 70 16 71 14 66C11 58 11 48 8 40C4 30 2 15 10 8Z";
const em=(c,x,y,s,o=1,rot=0)=>o<=.01||s<1?'':`<text class="e" opacity="${o}" font-size="${s}" transform="translate(${x} ${y}) rotate(${rot})">${c}</text>`;
const tx=(lines,x,y,s,o=1,b=0)=>o<=.01?'':`<text opacity="${o}" font-size="${s}" font-weight="${b?700:400}">${[].concat(lines).map((l,i)=>`<tspan x="${x}" y="${y+i*s*1.22}">${say(l)}</tspan>`).join('')}</text>`;
let say=t=>t;
const cx=document.createElement('canvas').getContext('2d'),wd=(t,s)=>{cx.font=`400 ${s}px Inter,system-ui,sans-serif`;return cx.measureText(t).width};
const bub=(x,y,px,py,lines,s,o=1,kind='')=>{if(o<=.01)return '';lines=[].concat(lines);const n=lines.length,lh=s*1.25,tw=Math.max(...lines.map(l=>wd(say(l),s)));
 const cloud=kind=='туча',th=kind=='мысль',w=th?112:tw+(cloud?46:30),h=th?76:n*lh+(cloud?26:17),R=Math.min(h/2,19);let sh;
 if(cloud){const m=12,q=i=>{const t=(i+.5)*2*Math.PI/m;return [x+w/2*Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.8,y+h/2*Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**.8]};let d='M'+q(0).join(' ');for(let i=1;i<=m;i++){const A=q(i-1),B=q(i),k=Math.hypot(A[0]-B[0],A[1]-B[1])*.6;d+=`A${k} ${k} 0 0 1 ${B.join(' ')}`}sh=`<path d="${d}Z"/>`}
 else sh=`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${th?38:R}"/>`;
 if(th)sh+=`<circle cx="${L(x,px,.74)}" cy="${L(y,py,.74)}" r="6"/><circle cx="${L(x,px,.93)}" cy="${L(y,py,.93)}" r="3.5"/>`;
 else{ // ножка: короткий изогнутый язычок из ближайшего края, не длиннее 24
  const dx=px-x,dy=py-y,side=Math.abs(dx)-w/2>Math.abs(dy)-h/2,cl=(t,m)=>Math.max(-Math.max(m,0),Math.min(Math.max(m,0),t)),g=7;
  const bx=side?x+Math.sign(dx)*(w/2-1.5):x+cl(dx,w/2-R-g),by=side?y+cl(dy,h/2-R*.7-g):y+Math.sign(dy)*(h/2+(cloud?6:-1.5));
  const D=Math.hypot(px-bx,py-by)||1,l=Math.min(D,24)/D,tX=bx+(px-bx)*l,tY=by+(py-by)*l,ux=side?0:g,uy=side?g:0;
  const nx=side?Math.sign(dx):0,ny=side?0:Math.sign(dy),mx=bx+nx*10,my=by+ny*10;
  sh+=`<path d="M${bx-ux} ${by-uy}Q${mx-ux*.45} ${my-uy*.45} ${tX} ${tY}Q${mx+ux*.75} ${my+uy*.75} ${bx+ux} ${by+uy}Z"/>`}
 // тень, общий контур, заливка: ножка и облачко сливаются в одну фигуру
 return `<g opacity="${o}"><g fill="#26262e" opacity=".1" transform="translate(2 3)">${sh}</g><g fill="#fff" stroke="#26262e" stroke-width="3" stroke-linejoin="round">${sh}</g><g fill="#fff">${sh}</g>${tx(lines,x,y-(n-1)*s*1.22/2+s*.35,s)}</g>`};
// трёхголовый: начало координат — грудь; у каждой шеи своя голова
const dog=`<path class="ln" d="M0 0L-13 -12M0 0L14 -14M0 0L-17 9M0 0V20H42L62 2M5 20V35H0M13 20V35H8M33 20V35H28M41 20V35H36"/>`;
const H=[[-19,-25],[22,-27],[-28,12]],sweet=['💗','😇','🙂'],real=['🦊','🐲','🥺'];
const heads=m=>H.map(([x,y],i)=>{const t=C(m*2-i*.5);return em(sweet[i],x,y+16*t,27*(1-.35*t),1-t)+em(real[i],x,y,27*(.7+.3*t),t)}).join('');
const beast=(x,y,k,m,o=1)=>o<=.01?'':`<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}">${dog}${heads(m)}</g>`;
const rainbow=(x,y,s,o)=>`<g transform="translate(${x} ${y+s*.25}) scale(${s/40})" opacity="${o}" fill="none" stroke-width="3.2">${['#e8604c','#f2a33a','#f5d547','#6cbf6b','#4f9be0','#9a6fd0'].map((c,i)=>`<path stroke="${c}" d="M${-20+i*2.9} 0A${20-i*2.9} ${20-i*2.9} 0 0 1 ${20-i*2.9} 0"/>`).join('')}</g>`;
const NAR=['🌈','🦄','✨','👑','⭐','🏆','💎','✨','🦄','⭐','🌈'];
// грозный батя в профиль: смотрит вправо, пасть в (58,6); огонь растёт от пасти
const fire=(k,rot,len)=>k<.02?'':`<g transform="translate(50 6) rotate(${rot}) scale(${k*len} ${.45+.55*k})"><g class="fl"><path fill="#e8472b" d="M0 -7C40 -20 70 -46 112 -44C104 -36 106 -32 112 -30C150 -50 182 -42 214 -52C200 -36 206 -28 232 -24C214 -16 212 -8 246 0C214 4 210 14 230 26C204 24 196 32 206 48C176 36 150 48 110 34C104 38 102 42 108 48C70 46 40 22 0 9Z"/><path fill="#f98b24" d="M4 -4C50 -14 78 -32 116 -28C112 -22 118 -20 126 -20C152 -32 172 -28 190 -34C182 -22 188 -14 206 -12C194 -6 196 0 214 4C190 8 188 16 198 26C170 18 146 30 112 22C76 28 46 14 4 6Z"/><path fill="#ffd34d" d="M8 -2C50 -8 84 -18 118 -13C136 -18 148 -15 162 -19C156 -9 162 -4 178 0C160 4 158 9 164 15C142 10 130 15 112 11C80 14 46 7 8 3Z"/><path fill="#fff6cf" d="M12 -1C50 -4 80 -7 110 -4C120 -2 120 2 110 4C80 6 46 4 12 2Z"/></g></g>`;
const DR=`<g stroke="#26262e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
<path fill="#f2b544" d="M-20 -38C-34 -62 -58 -70 -84 -66C-66 -60 -52 -46 -42 -24Z"/><path fill="#f2b544" d="M-4 -44C-10 -66 -28 -82 -52 -86C-38 -74 -30 -58 -26 -38Z"/>
<path fill="#e2513f" d="M-46 -26L-70 -20L-54 -6L-76 6L-56 18L-74 34L-54 42L-64 62H-40Z"/>
<path fill="#7a1f1f" d="M4 -2L70 -10L52 34L10 28Z"/><path fill="#ee7f86" d="M10 20C24 10 38 14 50 24L44 32L14 28Z"/>
<path fill="#fff" stroke-width="1.6" d="M66 -10L63 6L56 -8ZM52 -8L48 5L42 -6ZM38 -5L34 6L28 -4ZM48 32L46 18L40 31ZM34 32L31 20L26 31Z"/>
<path fill="#3f9a5a" d="M-56 64C-62 26 -60 -18 -34 -38C-22 -48 -6 -50 8 -40C18 -34 30 -32 42 -32C50 -44 66 -42 72 -30C77 -22 77 -14 71 -8C50 -10 26 -6 6 0C2 8 4 18 14 26C28 32 42 30 55 27C58 34 54 42 44 45C28 49 10 48 -2 42C-8 48 -8 56 -8 64Z"/>
<path fill="#bfe08a" stroke="none" d="M-9 63C-9 55 -8 47 -2 41C-10 36 -14 28 -15 20C-24 34 -26 50 -25 63Z"/>
<path fill="none" d="M-16 4C-22 10 -22 20 -16 26M-30 8C-36 14 -36 22 -30 28" stroke-width="1.8"/>
<path fill="#f2b544" d="M-30 -14C-50 -22 -62 -14 -72 -4C-58 -6 -50 2 -34 4Z"/>
<path fill="#fff3b0" d="M2 -24C12 -26 22 -22 26 -16C18 -10 8 -10 0 -14Z"/><path d="M13 -22L14 -12" stroke-width="4"/>BROW
<path fill="#26262e" stroke="none" d="M60 -30C66 -30 68 -26 66 -23C62 -23 59 -26 60 -30Z"/></g>`;
// брови: злые (по умолчанию) или грустные — домиком, со слезой
const dragon=sad=>DR.replace('BROW',sad?'<path fill="none" stroke-width="5" d="M-4 -24L27 -33"/><path fill="#7cc8f0" stroke-width="1.6" d="M9 -6C9 -6 4 2 4 5C4 8 6 10 9 10C12 10 14 8 14 5C14 2 9 -6 9 -6Z"/>':'<path fill="none" stroke-width="5.5" d="M-6 -31L29 -19"/>');

// строки паспорта зуба и когда они подсвечиваются: [начало строки, от, до] по наполненности зуба
const READ=[[/^зуб:/,0,.12],[/^точка А/,0,.2],[/^идеализируемые/,.15,.4],[/^очерняемые/,.2,.42],[/^что важнее/,.4,.58],[/^как\S* себя подавляет/,.58,.78],
 [/^(что триггерит|триггеры деструкции)/,.64,.84],[/^для общения/,.78,.92],[/^как\S* быть нельзя/,.84,.95],[/^точка Б/,.92,1],[/^Главная подсказка/,.985,1]];
const STOP=[0,60,100];let TX=null,el=null,S=null,D=null,Y=LAY.wide,who='',v=0,raf=0,tm=0,play=false,drag=false,onclose=null;
const q=c=>el.querySelector(c);
const B=(x,y,px,py,l,fs,o,k)=>bub(x,y,px,py,l,fs*Y.fz,o,k);
const draw=()=>{const f=v/100,t=Y===LAY.tall,r=(a,b)=>C((f-a)/(b-a)),rej=Math.round(100-v);let o='';
 // нарциссический нарратив: при пустом зубе разбросан по всему листу, потом сжимается к маленькой точке А
 NAR.forEach((e,i)=>{const [x0,y0,x1,y1]=Y.nar[i],x=L(x0,x1,f),y=L(y0,y1,C(f*1.6)),s=L(i%3?30:40,i%3?13:18,f),a=L(.24,.5,f);o+=e=='🌈'?rainbow(x,y,s,a):em(e,x,y,s,a)});
 // т.Б и т.А — зеркало: на сколько выросла одна, на столько уменьшилась другая
 const sB=M(Y.sB,f),sA=M(Y.sA,f),Bt=[...D.b],At=[...D.a];Bt[0]='т.Б: '+Bt[0];At[0]='т.А: '+At[0];
 o+=tx(Bt,Y.ttx,14+sB,sB)+tx(At,Y.atx,Y.H-20-1.22*sA*(At.length-1),sA);
 // спарринг-партнёры растут, знак бледнеет ровно на столько, на сколько упало отвержение
 const gk=M(Y.gk,f),gx=M(Y.gx,f),gy=M(Y.gy,f)+(t?0:72*f*(1-f));
 o+=`<g transform="translate(${gx} ${gy}) scale(${gk})">`+['😁','😎','🤪','🤬','😭'].map((e,i)=>{const x=(i-2)*44;return `<path class="ln" d="M${x} 18V48M${x-9} 28H${x+9}M${x-10} 48H${x+10}"/>`+em(e,x,0,36)}).join('')+tx(D.free,0,70,15,r(.4,.7))+'</g>';
 if(rej)o+=`<g opacity="${rej/100}" fill="none" stroke-linecap="round" transform="translate(${gx} ${gy+14*gk}) scale(${gk})"><path d="M-74 -74L74 74" stroke="#b93c33" stroke-width="17"/><path d="M-76 -72L72 76" stroke="#e2513f" stroke-width="12"/><circle r="106" stroke="#b93c33" stroke-width="18"/><circle cx="-1.6" r="105" stroke="#e2513f" stroke-width="13"/><path d="M-98 -38A105 105 0 0 1 -38 -98" stroke="#f3958a" stroke-width="5"/></g>`;
 const [lx,ly]=Y.lab(gx,gy,gk,f),lo=1-r(.74,.86),ps=L(14,32,1-f);o+=t?tx(`ОТВЕРЖЕНИЕ т.Б: ${rej}%`,lx,ly,L(15,17,1-f),lo,1):tx(['УРОВЕНЬ ОТВЕРЖЕНИЯ','точки Б'],lx,ly,13.5,lo,1)+tx(rej+'%',lx,ly+26+ps,ps,lo,1);
 // желанный авторитет мельчает, маски сходят — остаются злые близкие
 const dx=M(Y.dx,f),dy=M(Y.dy,f),dk=L(t?1.2:1.35,.95,f),cy=dy+35*dk+19;
 o+=beast(dx,dy,dk,r(.15,.55))+tx('ЖЕЛАННЫЙ АВТОРИТЕТ',dx+10,cy,14,1-r(.12,.3),1)+tx(D.kin,Math.min(dx+14,Y.W-104),cy,13*Y.fz,r(.42,.58));
 const s0=1-r(.05,.22),b1=r(.86,1),K=Y.kin,R=Y.pr;
 o+=B(...R[0],dx-24*dk,dy-41*dk,D.praise[0],14,s0)+B(...R[1],dx+26*dk,dy-43*dk,D.praise[1],14,s0);
 o+=B(...K[0],dx-38*dk,dy-25*dk,D.kinSay[0],13,b1)+B(...K[1],dx+30*dk,dy-40*dk,D.kinSay[1],13,b1)+B(...K[2],dx-45*dk,dy+12*dk,D.kinSay[2],13,b1);
 // те, кого он отвергает, обзывают издалека; чем он ближе, тем больше ему рады
 const Q=Y.sh,W=D.shout,q0=1-r(.2,.34),q1=r(.34,.42)*(1-r(.76,.82)),q2=r(.84,.95),R0=106*gk,m=Q[2](gx,gy,gk);
 o+=B(...Q[0],gx+Math.sign(Q[0][0]-gx)*R0,gy+8*gk,W[0],15,q0)+B(...Q[1],gx+Math.sign(Q[1][0]-gx)*R0,gy+24*gk,W[1],13,q0)
  +B(...m,gx+Math.sign(m[0]-gx)*74*gk,gy-20*gk,W[2],13,q1)+(t?'':B(...Q[3],gx+92,gy-18,W[3],14,q2)+B(...Q[4],gx+108,gy+2,W[4],14,q2)); // на телефоне «ну наконец-то»/«здорово» не влезают: СП уходят вправо, слева место туче
 // сам: остаётся трёхголовым, пока отвержение не упадёт до 15%; боковые лица и облачка медленно уменьшаются
 const c=r(.04,.85),z=1-c,u=f**Y.hp,bs=L(1,.32,c),hx=Math.max(L(Y.hx,gx-88*gk,u)-Y.hb*u*(1-u),t?166*bs+4:0),hy=L(Y.hy,gy,u),ho=1-r(.93,1);
 if(ho>.01){const hs=26*z**.6;o+=`<g opacity="${ho}" transform="translate(${hx} ${hy})"><path class="ln" d="M0 16V${L(74,50,c)}M-9 ${L(60,29,c)}H9M-11 ${L(74,50,c)}H11"/><path class="ln" opacity="${C(z*3)}" d="M-25 ${16+hs/2}Q-18 44 0 48Q18 44 25 ${16+hs/2}"/>${em('😇',-27,16,hs,C(z*5))}${em('🤥',27,16,hs,C(z*5))}${em('🙂',0,0,L(28,36,c),1,180*z)}</g>`}
 const X=Y.hx,Z=Y.hy,bo=1-r(.76,.85),say3=(b,px,py,l)=>B(b[0]-X,b[1]-Z,px,py,l,13,1);
 if(bo>.01)o+=`<g opacity="${bo}" transform="translate(${hx} ${hy}) scale(${bs})">${say3(Y.oth,0,-20,D.others)+say3(Y.good,-42,17,t?D.goodT:D.good)+say3(Y.life,42,17,D.life)}</g>`;
 // хороший авторитет отделяется от злых близких и опускается к маленькой точке А
 const dn=ez(r(.6,1));o+=beast(L(dx,Y.dr[0],dn),L(dy,Y.dr[1],dn),L(dk*.6,.5,dn),0,r(.82,.92));
 // грозный родитель вылетает из средней головы и дышит огнём на свободных
 const p=r(.64,1),e=ez(p),[bx,by,bk]=Y.ba,ax=L(dx+22*dk,bx,e),ay=L(dy-27*dk,by,e),as=L(27*dk,88*bk,e);
 // у кого родитель-триггер не дракон, а лицо из карточки (FACE из index.html): большое лицо вместо головы дракона, без огня;
 // зрачки сдвинуты вправо-вверх — смотрит на неё в точке Б
 const mf=D.face&&window.FACE&&FACE[D.face];
 if(p>0)o+=em(mf?'🥺':'🐲',ax,ay,as,C(p*8)*(1-r(.74,.84)))+(mf?`<g opacity="${r(.74,.84)}" transform="translate(${ax} ${ay}) scale(${as/88*4.2})"><g transform="translate(-20 -14)"><circle cx="20" cy="14" r="12" fill="#ffd95a" stroke="#d4537e" stroke-width="2"/><g class="face">${mf.replace('<g class="pu">','<g class="pu" style="transform:translate(1.7px,-1.4px)">')}</g></g></g>`
  :`<g opacity="${r(.74,.84)}" transform="translate(${ax} ${ay}) rotate(-20) scale(${as/88*1.08})">${fire(r(.8,1),...Y.fire)}${dragon(D.sad)}</g>`);
 o+=tx(D.chief,...Y.bl,20,r(.86,1),1)+B(...Y.cl,t?D.threatT:D.threat,14,r(.86,1),'туча');
 const [fx,fy,up]=Y.fs;o+=up?B(fx,fy,gx-88,gy-21,D.freeSay,13,r(.88,1)):B(fx,fy,gx-109,gy-1,D.freeSay,13,r(.88,1));
 const y=70-67*f,[zx,zy,zk]=Y.tt;o+=`<g class="ptt" transform="translate(${zx} ${zy}) scale(${zk})"><rect width="60" height="72" fill="transparent"/><clipPath id="prtc"><path d="${T}"/></clipPath><path d="${T}" fill="#fff"/><path clip-path="url(#prtc)" fill="${f<.34?'#9FE1CB':f<.75?'#7cc3a8':'#4b9c7b'}" d="M0 ${y}Q15 ${y-2} 30 ${y}T60 ${y}V72H0Z"/><path d="${T}" fill="none" stroke="#26262e" stroke-width="2.2"/></g>`;
 // фраза портрета про то, что сейчас на картинке
 if(TX)TX.querySelectorAll('.psn').forEach(e=>{const w=READ.find(w=>w[0].test(e.textContent)),on=!!w&&f>=w[1]&&(f<w[2]||w[2]==1);e.classList.toggle('on',on)});
 S.innerHTML=o;const g=q('input');g.value=v;g.setAttribute('aria-valuetext',`зуб полон на ${Math.round(v)}%, отвержение точки Б ${rej}%`)};
const set=x=>{v=C(x/100)*100;draw()};
const run=(a,b,ms,then)=>{const t0=performance.now(),s=t=>{if(!el)return;const p=C((t-t0)/ms);set(L(a,b,ez(p)));if(p<1)raf=requestAnimationFrame(s);else then&&then()};raf=requestAnimationFrame(s)};
const stop=()=>{play=false;cancelAnimationFrame(raf);clearTimeout(tm);if(el)q('.pgo').textContent='Само ходит'};
const go=to=>{stop();RM?set(to):run(v,to,Math.max(700,Math.abs(to-v)*28))};
const SEQ=[60,100,60,0],auto=i=>{if(!play||!el)return;run(v,SEQ[i],Math.max(900,Math.abs(SEQ[i]-v)*110),()=>tm=setTimeout(()=>auto((i+1)%4),3500))};
const lay=()=>{if(!el||!el.clientWidth)return;Y=el.clientWidth<560?LAY.tall:LAY.wide;el.classList.toggle('tall',Y===LAY.tall);if(play&&Y===LAY.tall)stop();S.setAttribute('viewBox',`0 0 ${Y.W} ${Y.H}`);draw()};
const ro=new ResizeObserver(()=>lay());
const build=()=>{el=document.createElement('div');el.className='prt';el.innerHTML=`<button class="prx" type="button" aria-label="Закрыть картинку">×</button><svg role="img"></svg><div class="prc"><button class="pgo" type="button">Само ходит</button><button class="pmi" type="button" aria-label="Убавить зуб">−</button><input type="range" min="0" max="100" step="1" aria-label="Наполненность зуба"><button class="ppl" type="button" aria-label="Наполнить зуб">+</button></div>`;
 S=q('svg');q('.prx').onclick=()=>close();q('.pgo').onclick=()=>{if(play)return stop();stop();play=true;q('.pgo').textContent='Пауза';auto(v<59?0:v<99?1:2)};
 q('input').oninput=e=>{stop();set(+e.target.value)};q('.ppl').onclick=()=>go(STOP.find(x=>x>v+1)??100);q('.pmi').onclick=()=>go([...STOP].reverse().find(x=>x<v-1)??0);
 // уровень можно тянуть прямо на зубе
 const at=e=>{const b=S.getBoundingClientRect(),y=(e.clientY-b.top)/b.height*Y.H;set(100-((y-Y.tt[1])/Y.tt[2]-3)/67*100)};
 S.onpointerdown=e=>{if(e.target.closest('.ptt')){stop();drag=true;S.setPointerCapture(e.pointerId);at(e)}};S.onpointermove=e=>drag&&at(e);S.onpointerup=S.onpointercancel=()=>drag=false};
const close=quiet=>{if(!el)return;stop();ro.disconnect();el.remove();el=null;who='';if(TX)TX.querySelectorAll('.psn.on').forEach(e=>e.classList.remove('on'));TX=null;const f=onclose;onclose=null;if(f&&!quiet)f()};
const open=(name,host,o={})=>{if(!DATA[name])return;if(el&&who!==name)close(true);say=o.soft||(t=>t);D=DATA[name];
 if(!el){v=0;build();who=name;S.setAttribute('aria-label',`${name}, ${D.tooth=='все'?'все зубы':D.tooth+'-й зуб'}: как меняются ${D.g=='f'?'она и её':'он и его'} окружение, когда ${D.tooth=='все'?'зубы наполняются':'зуб наполняется'}`);ro.observe(el)}
 onclose=o.onclose||null;TX=o.text||null;if(el.parentNode!==host)host.append(el);lay();document.fonts&&document.fonts.ready.then(()=>el&&draw())};
return {has:n=>!!DATA[n],open,close,get who(){return who},get el(){return el},set}})();
