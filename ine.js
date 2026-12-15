// SHAKY HANDS: a round setup option (v1.43; it replaced v1.41's Inebriation). Steady or Shaky hands.
// Shaky hands: every throw and putt leaves your hand a little off the line you aimed (up to about 2 degrees on a
// throw, 1 on a putt). The aim preview always shows the steady line. A shaky round is not rated (no stats, bests or rankings).
// Saves and rounds from v1.41 that hold beer, weed or cocaine play as Steady.
const INE=[{k:0,n:'Steady'},{k:'shaky',n:'Shaky hands'}],
 INE_SAY={0:'Plays it straight.',shaky:'Every throw and putt leaves your hand a little off your line. The preview shows the steady line. Not rated.'},
 INE_ART={
  0:'<svg viewBox="0 0 40 40"><path d="M8 26c0-9 5-16 12-16s12 7 12 16" fill="none" stroke="#1a1a2e" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="26" r="5" fill="#9fd8ff" stroke="#1a1a2e" stroke-width="2.5"/></svg>',
  shaky:'<svg viewBox="0 0 40 40"><path d="M5 22l5-6 5 10 5-12 5 12 5-10 5 6" fill="none" stroke="#1a1a2e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
// the round's setting: only 'shaky' counts (an old beer, weed or cocaine round plays steady)
const ineOn=()=>typeof R=='object'&&R&&!lab&&R.ine=='shaky'?'shaky':0,
 // the game clock always runs at normal speed now (Weed and Cocaine used to change it)
 ineK=()=>1;
// every flight in a shaky round goes through here (previews and the Throw Lab stay steady)
{const fly1=fly;fly=function(h,l,th){if(!ineOn()||th.q)return fly1(h,l,th);return fly1(h,l,{...th,aim:th.aim+(Math.random()-.5)*(th.putt?.03:.07)})}}
// the setup row on the course picker
function ineRow(el){if(S.ine&&S.ine!='shaky')S.ine=0;
 el.innerHTML=`<div class="stp"><span>Hands</span><div class="row inr">${INE.map(x=>`<button class="${(S.ine||0)==x.k?'y':'p'}" data-k="${x.k}" aria-label="${x.n}"><span class="ini">${INE_ART[x.k]}</span>${x.n}</button>`).join('')}</div></div><p class="ws"></p>`;
 el.querySelector('.ws').textContent=INE_SAY[S.ine||0];el.querySelectorAll('.inr button').forEach(b=>b.onclick=()=>{S.ine=b.dataset.k=='0'?0:b.dataset.k;save();ineRow(el)})}
// at each tee: a small badge while a shaky round is on
function ineHole(){let b=$('#ineb');const k=ineOn();if(!k||mode=='home'){b?.remove();return}if(!b){b=document.createElement('div');b.id='ineb';($('#hud')||document.body).appendChild(b)}
 b.innerHTML=`<span class="ini">${INE_ART[k]}</span>Shaky hands`}
