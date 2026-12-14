// DUELS: async 1v1 rounds. After a solo round you can send a link. Whoever opens it plays the same course from the same tees,
// in the same weather, with the same wind on every hole, against your hole-by-hole scores. When they finish they can send
// their round straight back. No database needed: everything travels in the link, like the throw challenges.
const DUELN=60; // wind values are clipped to +-60 ft/s
// can this finished round be sent as a duel?
const duelOK=r=>r&&!r.prac&&!r.live&&!r.ev&&!r.day&&!r.pt&&!r.chal&&r.tut==null&&r.les==null&&r.players.length==1&&r.scores[0].filter(x=>x>0).length==course(r.course).holes.length;
// what travels in the link
function duelOf(r){const q=S.pl.find(x=>x.id==r.players[0])||meQ(),H=course(r.course).holes.length;return{v:1,n:q.name,c:r.course,tee:q.tee||0,wx:r.wx||0,pd:r.pd?1:0,w:[...Array(H)].map((_,i)=>r.hw?.[i]||[0,0]),s:r.scores[0].slice(0,H),t:Date.now(),...(r.duel?{vs:r.duel.n,vt:sumA(r.duel.s)}:{})}}
// never trust a link: rebuild it from checked values
function duelChk(o){try{const c=o.c|0;if(!COURSES[c]||!Array.isArray(o.s)||!Array.isArray(o.w))return null;const H=COURSES[c].holes.length;if(o.s.length!=H||o.w.length!=H)return null;
 const n=(v,a,b)=>Math.max(a,Math.min(b,+v||0));return{v:1,n:txt(o.n,16)||'A friend',c,tee:n(o.tee,0,2)|0,wx:n(o.wx,0,WEATHER.length-1)|0,pd:o.pd?1:0,w:o.w.map(p=>[n(p?.[0],-DUELN,DUELN),n(p?.[1],-DUELN,DUELN)]),s:o.s.map(x=>n(x,1,15)|0),t:n(o.t,0,9e15),...(o.vs?{vs:txt(o.vs,16),vt:n(o.vt,1,300)|0}:{})}}catch{return null}}
const duelPar=d=>COURSES[d.c].holes.reduce((a,h)=>a+h.par,0),duelTot=d=>sumA(d.s),
 duelSay=(d,who=d.n)=>{const t=duelTot(d),p=duelPar(d),o=t-p;return `${who} shot ${t} (${o>0?'+'+o:o<0?o:'even'}) on ${COURSES[d.c].name}`};
// the sender shares it
async function duelShare(r,back_){const d=duelOf(r),link=siteURL()+'?duel='+await chalCode(d),beat=r.duel?` Back at you, ${r.duel.n}.`:'',msg=`${duelSay(d,'I')}.${beat} Same course, same tees, same weather, same wind on every hole. Beat me: ${link}`,
 p=pan(`<h2>Duel a friend</h2><p></p><p class="ws"></p><p id="rm" aria-live="polite"></p><div class="row"></div>`);
 p.querySelector('p').textContent=`${duelSay(d,'You')}. Whoever opens the link plays the same ${COURSES[d.c].holes.length} holes from the same tees, in ${WEATHER[d.wx].n.toLowerCase()} weather with the same wind on every hole, against your score hole by hole.`;
 p.querySelector('.ws').textContent='Paste it in the Discord channel or send it to one person. When they finish, they can send their round back to you.';
 btns(p.querySelector('.row'),[['Copy for Discord',()=>copyT(msg,p.querySelector('#rm')),'y'],['Back',back_||home]])}
// someone opened a duel link
// same decoding as challenge links, but checked as a duel
const duelRead=async s=>{try{s=String(s);const j=s[0]=='z'?new TextDecoder().decode(await zio(b8u(s.slice(1)),DecompressionStream)):un64(s[0]=='j'?s.slice(1):s);return duelChk(JSON.parse(j))}catch{return null}};
async function duelOpen(code){const d=await duelRead(code),p=pan(`<h2></h2><p class="cw1"></p><p class="ws"></p><div class="row"></div>`),T=p.querySelector('h2');
 if(!d){T.textContent='Duel link not readable';p.querySelector('.cw1').textContent='The link may have been cut off when it was copied. Ask for it again.';btns(p.querySelector('.row'),[['Home',home,'y']]);return}
 T.textContent=`${d.n} wants a duel`;p.querySelector('.cw1').textContent=`${duelSay(d)}${d.vs?`, answering your ${d.vt}`:''}. Beat ${duelTot(d)}.`;
 p.querySelector('.ws').textContent=`${COURSES[d.c].holes.length} holes from the ${TEES[d.tee]?.n||'same'} tees, ${WEATHER[d.wx].n.toLowerCase()}, the same wind as ${d.n} had on every hole${d.pd?', PDGA rules':''}. It counts like any round you play.`;
 btns(p.querySelector('.row'),[['Play the duel',()=>duelGo(d),'y'],['Not now',home]])}
function duelGo(d){const q=meQ();for(const x of S.pl)x.on=x==q?1:0;const keep=[S.wx,S.pd];S.wx=d.wx;S.pd=d.pd;newRound.duel=d;newRound(d.c);newRound.duel=null;[S.wx,S.pd]=keep;save();if(!R||R.course!=d.c)return;R.wx=d.wx;setSky();duelBadge()}
// standing after the holes both have played
function duelStand(r){const d=r?.duel;if(!d)return null;let me=0,th=0,n=0;r.scores[0].forEach((x,i)=>{if(x>0){me+=x;th+=d.s[i];n++}});return{n,me,th,diff:me-th}}
function duelBadge(){let b=$('#duelb');const r=R,S_=duelStand(r);if(!S_||mode=='home'){b?.remove();return}if(!b){b=document.createElement('div');b.id='duelb';b.setAttribute('aria-live','polite');($('#hud')||document.body).appendChild(b)}
 b.textContent=S_.n?`vs ${r.duel.n}: ${S_.diff<0?`${-S_.diff} up`:S_.diff>0?`${S_.diff} down`:'all square'} after ${S_.n}`:`vs ${r.duel.n}: beat ${duelTot(r.duel)}`}
// the result line for the end of the round
function duelRes(r){const S_=duelStand(r);if(!S_)return '';$('#duelb')?.remove();return S_.diff<0?`You beat ${r.duel.n} by ${-S_.diff} (${S_.me} to ${S_.th})`:S_.diff>0?`${r.duel.n} won by ${S_.diff} (${S_.th} to ${S_.me})`:`Tied with ${r.duel.n} at ${S_.me}`}
// the line under the course name on the scorecard
function duelLine(r){const S_=duelStand(r);if(!S_)return '';const H=COURSES[r.course].holes.length;if(S_.n<H)return S_.n?`Duel with ${r.duel.n}: ${S_.diff<0?`${-S_.diff} up`:S_.diff>0?`${S_.diff} down`:'all square'} after ${S_.n}. ${r.duel.n} shot ${duelTot(r.duel)}.`:`Duel with ${r.duel.n}: beat ${duelTot(r.duel)}.`;
 return S_.diff<0?`You beat ${r.duel.n} by ${-S_.diff}, ${S_.me} to ${S_.th}.`:S_.diff>0?`${r.duel.n} won by ${S_.diff}, ${S_.th} to ${S_.me}.`:`Tied with ${r.duel.n} at ${S_.me}.`}
