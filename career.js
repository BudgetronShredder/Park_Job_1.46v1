// CAREER: climb from Rec to Champion. Each tier has three events on real courses with set tees, weather and rules, and a
// target score. Beat the target to win the event; win two of a tier's three events to move up. Events are normal solo
// rounds, so they count for stats and ratings like any other round. Progress is saved in S.car.
// tee: 0 Blue, 1 White, 2 Red. wx: index into WEATHER. pd: PDGA rules (mandos, casual relief). t: target, strokes vs par.
// hole: a one-hole event (played as a single-hole round that does not touch ratings or bests).
// reaching a tier also opens discs (see the m1-m4 challenges in fun.js) and courses (CTIER below)
const CARUL=['','Tug and the MVP putters','Zoomies and the MVP midranges','the MVP fairways and drivers up to speed 11','Big Dawg and the fastest MVP drivers'];
// the course ladder (v1.43): each course opens at a Career tier. A course anyone on this device has already played stays open.
// Daily challenges, events, duels and challenge links play any course.
const CTIER={meadows:0,wml:0,steel:0,barfield:0,west:1,cse:1,isle:1,abk:1,east:2,pier:2,brw:2,long:2,whb:3,dex:3,fox:3,moon:3,tmb:4,champ:4,hhh:4,farm:4,bch1:0,bch2:2,bch3:4},
 carT=()=>(S.car?.tier||0)+(S.car?.done?1:0),crsTier=i=>CTIER[COURSES[i]?.id]??0,
 crsPlayed=i=>S.pl.some(q=>Object.keys(q.st||{}).some(k=>{const m=/^best(\d*)(t\d)?$/.exec(k);return m&&+(m[1]||0)==i})),
 crsOpen=i=>crsTier(i)<=carT()||crsPlayed(i),
 crsBadge=i=>`<span class="tbadge t${crsTier(i)}">${CAREER[crsTier(i)].n}</span>`;
const CAREER=[
 {n:'Rec',say:'Short tees, nice weather. Just get round.',ev:[{c:'meadows',tee:2,wx:0,pd:0,t:5},{c:'wml',tee:2,wx:0,pd:0,t:5},{c:'steel',tee:2,wx:0,pd:0,t:6}]},
 {n:'Am',say:'White tees and some wind.',ev:[{c:'west',tee:1,wx:1,pd:0,t:6},{c:'cse',tee:1,wx:0,pd:0,t:3},{c:'isle',tee:1,wx:0,pd:0,t:5}]},
 {n:'Advanced',say:'Blue tees and PDGA rules: mandos count.',ev:[{c:'east',tee:0,wx:0,pd:1,t:3},{c:'pier',tee:0,wx:2,pd:1,t:4},{c:'brw',tee:0,wx:1,pd:1,t:4}]},
 {n:'Pro',say:'Tour conditions. Par is the cut line.',ev:[{c:'whb',tee:0,wx:1,pd:1,t:0},{c:'dex',tee:0,wx:2,pd:1,t:0},{c:'fox',tee:0,wx:0,pd:1,t:2}]},
 {n:'Champion',say:'Storms, the Moon, the big woods and the farmer. Go low.',ev:[{c:'tmb',tee:0,wx:3,pd:1,t:-1},{c:'champ',tee:0,wx:0,pd:1,t:-2},{c:'hhh',tee:0,wx:1,pd:1,t:-2},{c:'farm',hole:8,tee:0,wx:1,pd:1,t:0}]}];
const carC=e=>COURSES.findIndex(c=>c.id==e.c),carS=()=>S.car||(S.car={tier:0,best:{}}),carKey=(ti,ei)=>ti+'-'+ei,
 carPar=e=>e.hole!=null?COURSES[carC(e)].holes[e.hole].par:COURSES[carC(e)].holes.reduce((a,h)=>a+h.par,0),carRel=v=>v>0?'+'+v:v<0?''+v:'E',
 carWon=(ti,ei)=>{const b=carS().best[carKey(ti,ei)];return b!=null&&b<=CAREER[ti].ev[ei].t},carWins=ti=>CAREER[ti].ev.filter((_,ei)=>carWon(ti,ei)).length,
 carTitle=q=>{const c=(q||meQ())===meQ()?carS():null;return c?CAREER[Math.min(c.tier,CAREER.length-1)].n+(c.done?' (Champion done)':''):''};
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
 if(!was&&carWon(k.ti,k.ei)&&k.ti==c.tier&&carWins(k.ti)>=2){if(c.tier<CAREER.length-1){c.tier++;L.push(`Moved up to ${CAREER[c.tier].n}!`)}else if(!c.done){c.done=1;L.push('Career complete: you are a Park Job Champion!')}const U=ulCheck(meQ(),1);if(U.length)L.push(`Unlocked: ${U.map(x=>x[1]).join(', ')}`)}
 save();return L}
