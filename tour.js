// WEEKEND TOUR (v1.43): every Saturday and Sunday a three-course tour opens. The courses, tees and weather come from
// the weekend's date, so every device gets the same tour. One round on each course counts (the first one you finish);
// your score is the total against par. The leaderboard mixes a computer field of 20 tour players (their scores also
// come from the date) with the players on this device. The tour closes when Monday starts.
// Winning outright or tied for first (all three rounds in) counts as a tour win; the first opens the Tour trail (t13).
// Saved in S.tour = {w: weekend id, r: {uid: {courseId: strokes vs par}}}; wins in q.st.tw.
const TOUR_FIRST=['Dana','Rico','Mae','Juno','Ollie','Priya','Theo','Kit','Rosa','Ike','Wren','Bo','Lulu','Cass','Nico','Vee','Hank','Isla','Moss','Tilly','Gus','Remy','Pip','Zed'],
 TOUR_LAST=['Fairway','Hyzer','Chainz','Birdsall','Glide','Annie','Plastic','Rollins','Skipp','Mando','Turnover','Putterson','Overstable','Flick','Ringer','Tee','Basketti','Drivewell','Hollow','Pine'];
// local calendar day number (1 = 1 Jan 1970) and weekday; window.TOURDAY = a day number pretends it is that day (tests)
const tourToday=()=>{if(window.TOURDAY!=null)return window.TOURDAY;const n=new Date();return Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)},
 tourDow=d=>(d+4)%7,// 0 Sunday .. 6 Saturday
 tourOpen=d=>tourDow(d)==6||tourDow(d)==0,
 tourWeek=d=>d-((tourDow(d)+1)%7),// the Saturday that starts this tour (or the last one)
 tourNext=d=>tourOpen(d)?tourWeek(d):d+(6-tourDow(d));
function tourOf(w){const r=k=>hash(w*5.17+k*2.39),pool=COURSES.map((c,i)=>i).filter(i=>KEPT(i)&&!COURSES[i].sea&&!COURSES[i].holes.some(h=>h.hoops?.length)).sort((a,b)=>r(a)-r(b)).slice(0,3);
 return{w,ev:pool.map((ci,n)=>({ci,c:COURSES[ci].id,tee:Math.floor(r(20+n)*3),wx:[0,0,1,1,2][Math.floor(r(30+n)*5)]}))}}
const tourPar=ci=>COURSES[ci].holes.reduce((a,h)=>a+h.par,0),tourRel=v=>v>0?'+'+v:v<0?''+v:'E';
// the computer field: 20 players, each with a skill, and a round on each course
function tourField(T){const r=k=>hash(T.w*3.31+k*1.77),used=new Set();return Array.from({length:20},(_,i)=>{let n;for(let j=0;;j++){n=TOUR_FIRST[Math.floor(r(i*9+j)*TOUR_FIRST.length)]+' '+TOUR_LAST[Math.floor(r(i*13+j+50)*TOUR_LAST.length)];if(!used.has(n)||j>20)break}used.add(n);
 const sk=-5+r(i+300)*11;return{n,cpu:1,s:T.ev.map((e,k)=>{const sc=COURSES[e.ci].holes.length/18,g=(r(i*31+k+700)+r(i*17+k+900)+r(i*7+k+1100)-1.5)*4;return Math.round((sk+g+(e.wx?1.5:0)+(2-e.tee)*.8)*sc)})}})}
function tourS(){const T=tourOf(tourNext(tourToday()));if(!S.tour||S.tour.w!==T.w)S.tour={w:T.w,r:{}};return S.tour}
// the board: field plus device players who have a round in, best total first; unfinished players sit below finished ones
function tourBoard(T){const st=tourS(),L=tourField(T);for(const q of S.pl){const m=st.r[q.uid];if(m&&Object.keys(m).length)L.push({n:q.name,me:q===meQ(),s:T.ev.map(e=>m[e.c])})}
 for(const x of L){x.thru=x.s.filter(v=>v!=null).length;x.tot=x.s.reduce((a,v)=>a+(v||0),0)}return L.sort((a,b)=>(b.thru==3)-(a.thru==3)||a.tot-b.tot||b.thru-a.thru)}
function tourPan(){const d=tourToday(),open=tourOpen(d),T=tourOf(tourNext(d)),st=tourS(),q=meQ(),m=st.r[q.uid]||{},sat=new Date(T.w*864e5),when=sat.toLocaleDateString(undefined,{timeZone:'UTC',month:'long',day:'numeric'});
 const p=pan(`<h2>Weekend Tour</h2><p class="ws">${open?'Open now, until Monday.':`Opens Saturday, ${when}.`} Three courses, one round each, with set tees and weather. Your first finished round on each course counts. Beat the tour field.</p><div id="tev"></div><h3>Leaderboard</h3><div id="tbd"></div><div class="row"></div>`);
 T.ev.forEach((e,k)=>{const C=COURSES[e.ci],v=m[e.c],x=document.createElement('div');x.className='wni';x.innerHTML='<b></b><p></p><button></button>';x.querySelector('b').textContent=`${k+1}. ${C.name}${v!=null?` · ${tourRel(v)}`:''}`;
  x.querySelector('p').textContent=`${C.holes.length} holes, par ${tourPar(e.ci)}, ${TEES[e.tee].n} tees, ${WEATHER[e.wx].n.toLowerCase()}.`;const b=x.querySelector('button');b.className=v==null&&open?'y':'p';b.textContent=v!=null?'Done':open?'Play':'Saturday';b.disabled=v!=null||!open;b.onclick=()=>tourGo(k);p.querySelector('#tev').append(x)});
 const B=tourBoard(T),rows=B.map((x,i)=>{const pos=B.findIndex(y=>y.thru==x.thru&&y.tot==x.tot)+1;return`<tr class="${x.me?'me':x.cpu?'':'dv'}"><td>${x.thru==3?pos:'–'}</td><td>${esc(x.n)}</td>${x.s.map(v=>`<td>${v==null?'·':tourRel(v)}</td>`).join('')}<td><b>${x.thru?tourRel(x.tot):'–'}</b></td></tr>`}).join('');
 p.querySelector('#tbd').innerHTML=`<div class="scroll"><table class="tbt"><thead><tr><th>#</th><th>Player</th>${T.ev.map((_,k)=>`<th>R${k+1}</th>`).join('')}<th>Total</th></tr></thead><tbody>${rows}</tbody></table></div>`;
 btns(p.querySelector('.row'),[['Home',home,'y']])}
function tourGo(k){const T=tourOf(tourNext(tourToday())),e=T.ev[k],q=meQ();if(!tourOpen(tourToday())||tourS().r[q.uid]?.[e.c]!=null)return tourPan();for(const x of S.pl)x.on=x==q?1:0;const keep=[S.wx,S.pd];S.wx=e.wx;S.pd=0;newRound.car={tee:e.tee,tour:{w:T.w,k}};newRound(e.ci);newRound.car=null;[S.wx,S.pd]=keep;save();if(R&&R.course==e.ci){R.wx=e.wx;setSky()}}
// end of a tour round: record it once, and check for a win. Returns lines for the end-of-round list.
function tourEnd(r){const t=r.car?.tour;if(!t)return[];const T=tourOf(t.w),e=T.ev[t.k],st=tourS(),q=S.pl.find(x=>x.id==r.players[0])||meQ();if(st.w!==t.w||!e||r.course!==e.ci||r.scores[0].filter(x=>x>0).length<COURSES[e.ci].holes.length)return[];
 const m=st.r[q.uid]=st.r[q.uid]||{};if(m[e.c]!=null)return[];m[e.c]=sumA(r.scores[0])-tourPar(e.ci);const L=[`Weekend Tour round ${t.k+1}: ${tourRel(m[e.c])} at ${COURSES[e.ci].name}.`];
 if(T.ev.every(x=>m[x.c]!=null)){const B=tourBoard(T).filter(x=>x.thru==3),me=B.find(x=>x.n==q.name&&!x.cpu),pos=B.findIndex(x=>x.tot==me.tot)+1;
  L.push(pos==1?`You won the Weekend Tour at ${tourRel(me.tot)}!`:`Tour done: ${tourRel(me.tot)}, ${pos}${pos%10==1&&pos!=11?'st':pos%10==2&&pos!=12?'nd':pos%10==3&&pos!=13?'rd':'th'} of ${B.length}.`);
  if(pos==1){q.st=q.st||{};q.st.tw=(q.st.tw||0)+1;const U=ulCheck(q,1);if(U?.length)L.push(`Unlocked: ${U.map(x=>x[1]).join(', ')}`)}}
 save();return L}
