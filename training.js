// TRAINING: Shot Shape Training, a tab in the Career screen (v1.43).
// Four groups of throw shapes. Each shape: a short lesson, then 5 stages on a park training field:
//   1-3 a target ring that shrinks (30, 20, 12 ft), 4 the ring behind an obstacle, 5 through a hoop to the ring.
// Each group ends with a boss stage (moving ring plus obstacles). 3 tries a stage; 1-3 stars by how close you land.
// Three stars in a row builds a streak that multiplies your points. Time Attack: 60 seconds of mixed targets.
// Mastering a group (2+ stars on every stage, boss included) opens that group's discs early, like a shot challenge:
//   Backhand m4 (Tug and the MVP putters), Forehand m3 (Zoomies and the MVP midranges),
//   Rollers m2 (the MVP fairways and drivers to speed 11), Specialty m1 (Big Dawg and the fastest MVP drivers).
// Every ring sits where a model throw of that shape really lands (worked out with fly() when the stage is built),
// so every stage can be done. Lefties get the mirror image.
// c: the model throw for a right-hander: pow 0..1, aim (radians, + = right), tilt (+ = right edge down), loft.
const TRN=[
 {k:'bh',n:'Backhand shapes',ul:'m4',boss:'hyzer',sh:[
  {k:'straight',n:'Straight',m:'paisley-par',sty:{},c:{pow:.7,aim:0,tilt:0,loft:.12},how:'Backhand, flat (no tilt), aimed right at the ring. A straight disc like Paisley Par holds the line.'},
  {k:'hyzer',n:'Hyzer',m:'eight-under',sty:{},c:{pow:.75,aim:.16,tilt:-.5,loft:.14},how:'Tilt the LEFT edge down (A key, or pull to the left). Aim a little RIGHT of the ring: it curves back left onto it.'},
  {k:'anhyzer',n:'Anhyzer',m:'big-dome',sty:{},c:{pow:.75,aim:-.16,tilt:.5,loft:.14},how:'Tilt the RIGHT edge down (D key, or pull to the right). Aim LEFT of the ring: it curves right onto it.'},
  {k:'scurve',n:'S-curve',m:'endless-glide',sty:{},c:{pow:.95,aim:-.04,tilt:0,loft:.13},how:'Flat, full power, with a disc that has lots of turn (Endless Glide). It turns RIGHT first, then fades back LEFT at the end.'}]},
 {k:'fh',n:'Forehand shapes',ul:'m3',boss:'flex',sh:[
  {k:'fhflat',n:'Forehand flat',m:'late-fade',sty:{fh:1},c:{pow:.7,aim:0,tilt:0,loft:.12},how:'Tap Forehand. Flat, aimed at the ring. A forehand fades RIGHT at the end, so aim a touch left.'},
  {k:'fhhyzer',n:'Forehand hyzer',m:'late-fade',sty:{fh:1},c:{pow:.72,aim:-.16,tilt:.5,loft:.14},how:'Tap Forehand. Tilt the RIGHT edge down (D key). Aim LEFT of the ring: it curves right onto it.'},
  {k:'flex',n:'Forehand flex',m:'wax-line',sty:{fh:1},c:{pow:.8,aim:.12,tilt:-.4,loft:.13},how:'Tap Forehand. Tilt the LEFT edge down (A key) and aim right. It holds left, then flexes back right at the end.'}]},
 {k:'rl',n:'Rollers',ul:'m2',boss:'bhroll',sh:[
  {k:'bhroll',n:'Backhand roller',m:'endless-glide',sty:{rl:1},c:{pow:.9,aim:0,tilt:0,loft:.04},how:'Tap Roller. Pull hard and keep it low. It lands on its edge and rolls along the ground.'},
  {k:'fhroll',n:'Forehand roller',m:'roller-strut',sty:{rl:1,fh:1},c:{pow:.9,aim:0,tilt:0,loft:.04},how:'Tap Forehand and Roller. Pull hard and low. A forehand roller curves the other way.'}]},
 {k:'sp',n:'Specialty',ul:'m1',boss:'tom',sh:[
  {k:'tom',n:'Tomahawk',m:'eight-under',sty:{tm:1},c:{pow:.85,aim:.1,tilt:0,loft:.5},how:'Tap Tomahawk. Thrown overhand, it goes up high, curves LEFT and dives. Aim a little right. Great over tall trouble.'},
  {k:'skip',n:'Skip shot',m:'late-fade',sty:{},c:{pow:.8,aim:.1,tilt:-.55,loft:.02},need:'skip',how:'Backhand, low and hard with the LEFT edge down. It hits the ground early and skips left. It must skip to count.'}]}];
const TRN_R=[30,20,12,15,15],TRNT=3; // ring size by stage, tries per stage
const trnMir=(c,hand)=>hand>0?c:{...c,aim:-c.aim,tilt:-c.tilt};
const trnShape=k=>{for(const G of TRN)for(const s of G.sh)if(s.k==k)return s};
// stage list of a group: 5 per shape, then the boss
const trnStages=G=>[...G.sh.flatMap(s=>[0,1,2,3,4].map(i=>({s,i}))),{s:trnShape(G.boss),i:5}];
const trnField=o=>({len:400,par:3,bend:0,w:70,ob:200,mid:[],pond:[],wind:0,dens:1,range:1,trn:1,walls:[],hoops:[],...o});
const ply=(x1,z1,x2,z2,h=6)=>seg(x1,z1,x2,z2,h,'ply',.8),cone=(x,z)=>({x,z,w:1.6,d:1.6,a:0,h:3,k:'cone'}),
 bar=(x,z,w,b=2.6,h=5)=>({x,z,w,d:.8,a:0,h:h-b,b,k:'bar'});
const trnPathAt=(P,z)=>{for(let i=1;i<P.length;i++)if(P[i][2]>=z)return P[i];return P[P.length-1]};
// the model throw on a hole
const trnFly=(h,s,hand,t0=0)=>{const c=trnMir(s.c,hand);return fly(h,{x:0,z:0},{fh:!!s.sty.fh,roll:!!s.sty.rl,tom:!!s.sty.tm,d:mold(s.m).n,pow:c.pow,aim:c.aim,loft:c.loft,tilt:c.tilt,hand,putt:false,wx:0,wz:0,t0})};
// build (once) the hole for group gi, stage si and this hand
const TRC={};
function trnHole(gi,si,hand){const key=gi+'-'+si+'-'+hand;if(TRC[key])return TRC[key];const G=TRN[gi],{s,i}=trnStages(G)[si],plain=setup(trnField({}),77),o=trnFly(plain,s,hand),L={x:o.x,z:o.z},len=L.z;
 const h=trnField({len,bo:L.x,tg:{x:L.x,z:L.z,r:i<5?TRN_R[i]:18},at:[L.x,L.z],name:i<5?`${s.n}: stage ${i+1}`:`${G.n} boss`,say:''});
 const z0=L.z*.5,pt=trnPathAt(o.path,z0),lx=L.x*.5;
 const block=()=>{if(s.sty.tm)return[ply(lx-24,z0,lx+24,z0,9)];if(s.sty.rl)return[bar(pt[0],z0,26)];
  if(Math.abs(pt[0]-lx)<10)return[ply(pt[0]-52,z0,pt[0]-9,z0),ply(pt[0]+9,z0,pt[0]+52,z0)];const sd=Math.sign(lx-pt[0]),e=pt[0]+sd*9;return[ply(e,z0,e+sd*44,z0),cone(e+sd*48,z0)]};
 const ok=H=>{const q=trnFly(setup(H,77),s,hand);return!q.ob&&!q.bk.length&&Math.hypot(q.x-L.x,q.z-L.z)<10};
 if(i>=3){const w=block(),H=trnField({len,walls:w});h.walls=ok(H)?w:[ply(pt[0]-52,z0,pt[0]-10,z0),ply(pt[0]+10,z0,pt[0]+52,z0)]}
 if(i==4||i==5&&G.k=='fh'){const n=o.path.length,P=o.path.slice(0,Math.floor(n*.6)).filter(p=>p[1]-elev(plain,p[0],p[2])>2.2),p=P[Math.floor(P.length*.7)]||o.path[Math.floor(n*.3)];h.hoops=[{x:p[0],z:p[2],y:Math.max(2.4,p[1]-elev(plain,p[0],p[2])),r:5}]}
 if(i==5){h.tg.mv={amp:G.k=='rl'?14:16,p:G.k=='fh'?5:6};if(G.k=='rl')h.walls.push(bar(trnPathAt(o.path,L.z*.3)[0],L.z*.3,26));if(G.k=='bh')h.walls.push(cone(L.x+22,L.z-30),cone(L.x-22,L.z-30))}
 return TRC[key]=setup(h,77)}
// where the ring is at time t (boss rings slide side to side)
const trnTgX=(tg,t)=>tg.mv?tg.x+tg.mv.amp*Math.sin(2*Math.PI*t/tg.mv.p):tg.x;
// ---------- progress: S.trn = {bh:[stars per stage], ..., ta: best Time Attack score}
const trnS=()=>S.trn||(S.trn={}),trnStars=(gk,si)=>(trnS()[gk]||[])[si]||0,
 trnMastered=G=>trnStages(G).every((_,si)=>trnStars(G.k,si)>=2);
let TRNC={id:'trn',name:'Shot Shape Training',say:'',map:null,holes:[]};
// ---------- play a stage
function trnGo(gi,si,keep){const q=meQ(),G=TRN[gi],{s,i}=trnStages(G)[si],h=trnHole(gi,si,q.hand),D=bagOf(q).find(d=>d.m==s.m)||{m:s.m,c:'#ff8a2e',g:'Paw',gc:'#2a1a2e',t:''},d={...D};delete d.v;
 lab=null;shot=null;hunt=null;pan();TRNC={...TRNC,holes:[h]};const T=keep||{g:gi,s:si,n:0,best:0,pts:0,streak:0};
 R={wx:0,prac:1,trn:T,id:'t',hc:[null],course:98,pv:[{...q,tee:0,bag:[d,d,d,d]}],players:[q.id],hole:0,scores:[[]],pens:[[]],order:[0]};startHole(1);R.wind={x:0,z:0};
 sty.fh=s.sty.fh?1:0;sty.rl=s.sty.rl?1:0;sty.tm=s.sty.tm?1:0;turn();aim.disc=0;setLoft();hud();if(!keep&&(i==0||i==5))trnLesson(gi,si)}
function trnShow(){const T=R?.trn;if(!T||T.ta)return;const G=TRN[T.g],{s}=trnStages(G)[T.s],c=trnMir(s.c,P(R.cur).hand);sty.fh=s.sty.fh?1:0;sty.rl=s.sty.rl?1:0;sty.tm=s.sty.tm?1:0;aim.yaw=c.aim-base;aim.tilt=c.tilt;aim.loft=c.loft;hud();tip('Set up for you',`Now pull to about ${Math.round(c.pow*100)}% power and let go.`)}
function trnLesson(gi,si){const G=TRN[gi],{s,i}=trnStages(G)[si],q=meQ(),how=q.hand>0?s.how:s.how.replace(/\b(LEFT|RIGHT)\b/g,w=>w=='LEFT'?'RIGHT':'LEFT');
 const p=pan(`<h2>${i==5?esc(G.n)+' boss':'Lesson: '+esc(s.n)}</h2><p class="trh"></p><p class="ws">${i==5?'The ring slides side to side. Time it, and get past the obstacles.':'Land inside the ring. Three tries. Closer to the middle means more stars: ⭐ outer ring, ⭐⭐ middle, ⭐⭐⭐ the gold centre.'}</p><div class="row"></div>`);p.querySelector('.trh').textContent=how;
 btns(p.querySelector('.row'),[['Got it',()=>pan(),'y'],['Show me',()=>{pan();trnShow()}]])}
const trnGoal=()=>{const T=R.trn;if(T.ta)return`Time Attack: ${Math.max(0,Math.ceil((T.ta-performance.now())/1000))} s left · ${T.pts.toLocaleString()} pts${T.streak>1?` · streak x${trnMult(T.streak)}`:''}`;const G=TRN[T.g],{s,i}=trnStages(G)[T.s];if(T.ds)return`Daily Shape ${T.ds.k+1} of 3, ${s.n}: ${i==4?'through the hoop, then ':''}land in the ${HS()[0].tg.r} ft ring. One try.`;return`${s.n}, ${i==5?'boss':'stage '+(i+1)}: ${i==4?'through the hoop, then ':''}land in the ${HS()[0].tg.r} ft ring. Try ${Math.min(TRNT,T.n+1)} of ${TRNT}.`};
const trnMult=k=>1+.5*Math.min(Math.max(0,k-1),4);
// grade a throw: stars and why
function trnGrade(o,h,s,i){const need=s.sty;if(!!o.fh!=!!need.fh)return[0,need.fh?'Tap Forehand first.':'That was a forehand. Tap Backhand.'];if(need.rl&&!(o.rollD>8))return[0,'It has to roll. Tap Roller and keep it low.'];if(need.tm&&!o.tm)return[0,'Tap Tomahawk first.'];if(s.need=='skip'&&!(o.skips>0))return[0,'It has to skip off the ground. Lower, with the left edge down.'];
 if(o.ob)return[0,'Out of bounds.'];if(h.hoops?.length&&!(o.hoops||[]).includes(0))return[0,'You missed the hoop.'];const t=(o.t0||0)+o.path.length/60,tg=h.tg,d=Math.hypot(o.x-trnTgX(tg,t),o.z-tg.z),r=tg.r;
 return d<=r/3?[3,'Dead centre!']:d<=r*2/3?[2,`${Math.round(d)} ft from the middle.`]:d<=r?[1,`In the ring, ${Math.round(d)} ft out.`]:[0,`${Math.round(d)} ft from the middle. Outside the ring.`]}
function trnEnd(o){const T=R.trn,h=HS()[0];mode='after';
 if(T.ta){const sh=trnShape(TRN_TA[T.k].k),[st]=trnGrade(o,h,sh,1);T.streak=st==3?T.streak+1:0;const pt=st*100*trnMult(T.streak);T.pts+=pt;
  if(performance.now()>=T.ta)return trnTAEnd();say1(st?`${'⭐'.repeat(st)} +${pt}`:'Miss',`${T.pts.toLocaleString()} points.`);setTimeout(()=>{if(R?.trn===T)trnTANext(T)},900);return}
 const G=TRN[T.g],L=trnStages(G),{s,i}=L[T.s],[st,why]=trnGrade(o,h,s,i);T.n++;T.best=Math.max(T.best,st);T.streak=st==3?T.streak+1:0;const pt=st*100*trnMult(T.streak);T.pts+=pt;
 const A=trnS()[G.k]=trnS()[G.k]||[],was=trnMastered(G);A[T.s]=Math.max(A[T.s]||0,st);save();if(!was&&trnMastered(G))trnMaster(G);
 const left=TRNT-T.n,nx=T.s+1<L.length;say1(st?`${'⭐'.repeat(st)}${T.streak>1?` Streak x${trnMult(T.streak)}`:''}`:'No stars',`${why} ${left?`${left} ${left>1?'tries':'try'} left.`:`Best: ${'⭐'.repeat(T.best)||'none'}.`}`);
 acts([...(left?[['Next try',()=>trnGo(T.g,T.s,T),'y']]:[]),...(nx&&(!left||T.best)?[['Next stage',()=>trnGo(T.g,T.s+1),left?'':'y']]:[]),...(left?[]:[['Try again',()=>trnGo(T.g,T.s)]]),['Show me',()=>{trnGo(T.g,T.s,left?T:null);if(!left)return;trnShow()}],['Replay',()=>replay(o)],['Training',()=>career('trn')]]);hud()}
// a group mastered: note it on the player and open its discs early
function trnMaster(G){const q=meQ();q.st=q.st||{};q.st['tm_'+G.k]=1;save();tip(`${G.n} mastered!`,'Nice work.');try{ulCheck(q)}catch(e){}}
// ---------- Time Attack: 60 seconds, a new shape and ring after every throw
const TRN_TA=TRN.flatMap((G,gi)=>G.sh.map(s=>({k:s.k,gi,si:trnStages(G).findIndex(x=>x.s===s&&x.i==1)})));
function trnTA(){const q=meQ();trnTANext({ta:performance.now()+60000,pts:0,streak:0,n:0,k:0,first:1})}
function trnTANext(T){if(performance.now()>=T.ta)return trnTAEnd(T);T.k=Math.floor(Math.random()*TRN_TA.length);const e=TRN_TA[T.k],keep={...T};trnGo(e.gi,e.si,keep);R.trn=keep;const s=trnShape(e.k);tip(s.n,trnHint(s))}
const trnHint=s=>s.sty.tm?'Tomahawk':s.sty.rl?(s.sty.fh?'Forehand roller':'Roller'):s.sty.fh?'Forehand':'Backhand';
function trnTAEnd(T=R?.trn){const b=trnS().ta||0,nb=T.pts>b;if(nb){trnS().ta=T.pts;save()}mode='after';R.trn=null;say1('Time!',`${T.pts.toLocaleString()} points.${nb?' New best!':` Best: ${b.toLocaleString()}.`}`);acts([['Go again',trnTA,'y'],['Training',()=>career('trn')],['Home',home]]);hud()}
// the goal line above the tee (shares the lesson banner)
{const t0=tutTick;tutTick=function(){const el=$('#tu');if(R?.trn&&mode=='aim'){el.hidden=false;el.classList.add('les','trnb');const a=R.trn.ta?'Time Attack':R.trn.ds?'Daily Shape':'Shot Shape Training',t=trnGoal();if(el.firstChild.textContent!=a)el.firstChild.textContent=a;if(el.lastChild.textContent!=t)el.lastChild.textContent=t;if(R.trn.ta&&performance.now()>=R.trn.ta&&!meter.on&&!drv){trnTAEnd()}return}el.classList.remove('trnb');return t0.apply(this,arguments)}}
// ---------- the Training tab in the Career screen
{const c0=career;career=function(tab){c0();const p=$('#pan'),h2=p.querySelector('h2'),t=document.createElement('div');t.className='row tabs';h2.after(t);btns(t,[['Career events',()=>career(),tab=='trn'?'p':'y'],['Shot Shape Training',()=>career('trn'),tab=='trn'?'y':'p']]);if(tab!='trn')return;
 p.querySelector('.ws').textContent='Learn each throw shape. A lesson, then stages with shrinking rings, an obstacle, a hoop and a boss. Get 2 stars or more on every stage to master a group.';const W=p.querySelector('#car');W.innerHTML='';
 TRN.forEach((G,gi)=>{const L=trnStages(G),got=L.reduce((a,_,si)=>a+trnStars(G.k,si),0),m=trnMastered(G),d=document.createElement('details');d.className='mk car';d.innerHTML=`<summary>${m?'✓ ':''}${esc(G.n)} <small>${got} of ${L.length*3} ⭐${m?', mastered':''}</small></summary><p class="ws">Master it to open ${UNL.find(u=>u[0]==G.ul)?.[1]||'discs'} early.</p><div class="cev"></div>`;
  const C=d.querySelector('.cev');G.sh.forEach(s=>{const x=document.createElement('div');x.className='wni trw';x.innerHTML=`<b>${esc(s.n)}</b><div class="row"></div>`;btns(x.querySelector('.row'),[0,1,2,3,4].map(i=>{const si=L.findIndex(y=>y.s===s&&y.i==i),n=trnStars(G.k,si);return[`${['Ring 30','Ring 20','Ring 12','Obstacle','Hoop'][i]} ${n?'⭐'.repeat(n):'·'}`,()=>trnGo(gi,si),n?'p':'y']}));C.append(x)});
  const bs=L.length-1,x=document.createElement('div');x.className='wni';x.innerHTML='<b>Boss stage</b><div class="row"></div>';btns(x.querySelector('.row'),[[`${trnShape(G.boss).n} boss ${trnStars(G.k,bs)?'⭐'.repeat(trnStars(G.k,bs)):'·'}`,()=>trnGo(gi,bs),'y']]);C.append(x);W.append(d)});
 const x=document.createElement('div');x.className='wni';x.innerHTML=`<b>⏱ Time Attack</b><p>60 seconds of mixed shapes. Every throw gets a new ring. Three-star streaks multiply your points.${trnS().ta?` Best: ${trnS().ta.toLocaleString()}.`:''}</p><div class="row"></div>`;btns(x.querySelector('.row'),[['Play Time Attack',trnTA,'y']]);W.append(x)}}
// ---------- drawing the target ring on the ground: white (1 star), blue (2), gold centre (3)
function drawTarget(g,V,h){const tg=h.tg,x=trnTgX(tg,mvNow()),y=elev(h,x,tg.z)+.15;for(const[f,c]of[[1,'rgba(255,255,255,.75)'],[2/3,'rgba(80,140,230,.8)'],[1/3,'rgba(255,201,40,.92)']]){const P=[];for(let i=0;i<=36;i++){const a=i/36*Math.PI*2,p=V.p(x+Math.cos(a)*tg.r*f,y,tg.z+Math.sin(a)*tg.r*f);if(p)P.push(p)}if(P.length<8)return;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=c;g.fill();g.lineWidth=clamp(P[0][2]*.4,1,2.5);g.strokeStyle=PAL.ink;g.stroke()}
 const b=V.p(x,y,tg.z),t=V.p(x,y+16,tg.z),f=V.p(x+5,y+14,tg.z);if(b&&t&&f){g.lineCap='round';g.lineWidth=clamp(b[2]*.5,1.5,4);g.strokeStyle=PAL.ink;g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(t[0],t[1]);g.stroke();const k=t[1]-f[1]+(f[0]-t[0])*.15;g.beginPath();g.moveTo(t[0],t[1]);g.lineTo(f[0],t[1]+(b[1]-t[1])*.08);g.lineTo(t[0],t[1]+(b[1]-t[1])*.16);g.closePath();g.fillStyle='#ffc928';g.fill();g.lineWidth=clamp(b[2]*.3,1,2.5);g.stroke()}}
