// CAREER: climb from Rec to Champion. Each tier has three events on real courses with set tees, weather and rules, and a
// target score. Beat the target to win the event; win two of a tier's three events to move up. Events are normal solo
// rounds, so they count for stats and ratings like any other round. Progress is saved in S.car.
// tee: 0 Blue, 1 White, 2 Red. wx: index into WEATHER. pd: PDGA rules (mandos, casual relief). t: target, strokes vs par.
// hole: a one-hole event (played as a single-hole round that does not touch ratings or bests).
// reaching a tier also opens courses (CTIER below)
const CARUL=['','the fairway drivers (Roller Strut, Gap Vortex, Wax Line)','the distance drivers (Endless Glide, Eight Under, Late Fade)'];
// the course ladder (v1.43): each course opens at a Career tier. A course anyone on this device has already played stays open.
// Daily challenges, events, duels and challenge links play any course.
const CTIER={meadows:0,wml:0,cse:0,abk:1,dex:2},
 carT=()=>Math.min(S.car?.tier||0,2)+(S.car?.done?1:0),crsTier=i=>CTIER[COURSES[i]?.id]??0,
 crsPlayed=i=>S.pl.some(q=>Object.keys(q.st||{}).some(k=>{const m=/^best(\d*)(t\d)?$/.exec(k);return m&&+(m[1]||0)==i})),
 crsOpen=i=>crsTier(i)<=carT()||crsPlayed(i),
 crsBadge=i=>`<span class="tbadge t${crsTier(i)}">${CAREER[crsTier(i)].n}</span>`;
const CAREER=[
 {n:'Rec',say:'Short tees, nice weather. Just get round.',ev:[{c:'meadows',tee:2,wx:0,pd:0,t:5},{c:'wml',tee:2,wx:0,pd:0,t:5},{c:'cse',tee:2,wx:0,pd:0,t:4}]},
 {n:'Am',say:'White tees and some wind.',ev:[{c:'abk',tee:1,wx:1,pd:0,t:4},{c:'cse',tee:1,wx:0,pd:0,t:3},{c:'wml',tee:0,wx:1,pd:0,t:3}]},
 {n:'Pro',say:'Blue tees, real weather and PDGA rules: mandos count.',ev:[{c:'dex',tee:0,wx:2,pd:1,t:0},{c:'abk',tee:0,wx:1,pd:1,t:2},{c:'cse',tee:0,wx:2,pd:1,t:2}]}];
const carC=e=>COURSES.findIndex(c=>c.id==e.c),carS=()=>{const c=S.car||(S.car={tier:0,best:{}});c.tier=Math.min(c.tier,CAREER.length-1);return c},carKey=(ti,ei)=>'k'+ti+'-'+ei,
 carPar=e=>e.hole!=null?COURSES[carC(e)].holes[e.hole].par:COURSES[carC(e)].holes.reduce((a,h)=>a+h.par,0),carRel=v=>v>0?'+'+v:v<0?''+v:'E',
 carWon=(ti,ei)=>{const b=carS().best[carKey(ti,ei)];return b!=null&&b<=CAREER[ti].ev[ei].t},carWins=ti=>CAREER[ti].ev.filter((_,ei)=>carWon(ti,ei)).length,
 carTitle=q=>{const c=(q||meQ())===meQ()?carS():null;return c?CAREER[Math.min(c.tier,CAREER.length-1)].n+(c.done?' (Career done)':''):''};
// the career screen
function career(){const c=carS(),p=pan(`<h2>Career</h2><p class="ws">Win 2 of a tier's events to move up. Each event is a solo round, or a single hole. Beat the target score to win it.</p><div id="car"></div><div class="row"></div>`),W=p.querySelector('#car');
 CAREER.forEach((T,ti)=>{const open=ti<=c.tier,d=document.createElement('details');d.className='mk car';if(ti==Math.min(c.tier,CAREER.length-1))d.open=true;
  d.innerHTML=`<summary>${open?'':'🔒 '}${T.n} <small>${carWins(ti)} of ${T.ev.length} won${ti<c.tier?', done':''}</small></summary><p class="ws">${T.say}${CARUL[ti]?` Getting here opens ${CARUL[ti]}${ti?` and ${COURSES.filter(c=>CTIER[c.id]==ti).map(c=>c.name).join(', ')}`:''}.`:''}</p><div class="cev"></div>`;
  T.ev.forEach((e,ei)=>{const ci=carC(e),b=c.best[carKey(ti,ei)],x=document.createElement('div');x.className='wni';if(ci<0)return;
   x.innerHTML=`<b></b><p></p><button class="${carWon(ti,ei)?'p':'y'}"></button>`;x.querySelector('b').textContent=`${carWon(ti,ei)?'✓ ':''}${COURSES[ci].name}${e.hole!=null?`: ${COURSES[ci].holes[e.hole].name}`:''}`;
   x.querySelector('p').textContent=`${e.hole!=null?`Hole ${e.hole+1} only (par ${carPar(e)})`:`${COURSES[ci].holes.length} holes`}, ${TEES[e.tee].n} tees, ${WEATHER[e.wx].n.toLowerCase()}${e.pd?', PDGA rules':''}. Target: ${carRel(e.t)} (${carPar(e)+e.t} or better).${b!=null?` Your best: ${carRel(b)}.`:''}`;
   const k=x.querySelector('button');k.textContent=!open?'Locked':carWon(ti,ei)?'Play again':'Play';k.disabled=!open;k.onclick=()=>carGo(ti,ei);d.querySelector('.cev').append(x)});W.append(d)});
 btns(p.querySelector('.row'),[['Home',home,'y']])}
function carGo(ti,ei){const e=CAREER[ti].ev[ei],ci=carC(e),q=meQ();if(ci<0||ti>carS().tier)return;for(const x of S.pl)x.on=x==q?1:0;const keep=[S.wx,S.pd];S.wx=e.wx;S.pd=e.pd;newRound.car={ti,ei,tee:e.tee};if(e.hole!=null)newRound(ci,e.hole);else newRound(ci);newRound.car=null;[S.wx,S.pd]=keep;save();if(R&&R.course==ci){R.wx=e.wx;setSky()}}
// end of a career round: record it, say how it went, move up if earned. Returns the lines for the end-of-round list.
function carEnd(r){const k=r.car,e=CAREER[k.ti]?.ev[k.ei];if(!e||(e.hole!=null?!(r.scores[0][e.hole]>0):r.scores[0].filter(x=>x>0).length<COURSES[r.course].holes.length))return[];const c=carS(),v=(e.hole!=null?r.scores[0][e.hole]:sumA(r.scores[0]))-carPar(e),key=carKey(k.ti,k.ei),was=carWon(k.ti,k.ei),L=[];
 c.best[key]=c.best[key]==null?v:Math.min(c.best[key],v);
 L.push(v<=e.t?`Career: you won the ${CAREER[k.ti].n} event at ${COURSES[r.course].name}${e.hole!=null?`, hole ${e.hole+1}`:''}, ${carRel(v)} (target ${carRel(e.t)})`:`Career: ${carRel(v)} at ${COURSES[r.course].name}. The target was ${carRel(e.t)}. Try it again.`);
 if(!was&&carWon(k.ti,k.ei)&&k.ti==c.tier&&carWins(k.ti)>=2){if(c.tier<CAREER.length-1){c.tier++;L.push(`Moved up to ${CAREER[c.tier].n}!`)}else if(!c.done){c.done=1;L.push('Career complete: you finished Pro!')}const U=ulCheck(meQ(),1);if(U.length)L.push(`Unlocked: ${U.map(x=>x[1]).join(', ')}`)}
 save();return L}
