// INEBRIATION: a round setup option. Sober, Beer, Weed or Cocaine. Any of them makes the round unrated (no stats, bests or rankings).
// Beer: one beer at every tee. Each beer picks one flight number (speed, glide, turn or fade) at random and pushes it
//   25% further toward its opposite. Four beers on the same number flip it all the way: turn -3 becomes +3.
//   Opposites: speed s -> 15-s, glide g -> 8-g, turn t -> -t, fade f -> -f. Every disc in your bag gets the same change.
// Weed: the whole game runs slow (meter, flight, clock), throws fly a bit shorter and float a bit more.
// Cocaine: the whole game runs fast, throws go a bit harder, and your aim twitches.
// The aim preview line always shows the sober flight. That is the joke.
const INE=[{k:0,n:'Sober'},{k:'beer',n:'Beer'},{k:'weed',n:'Weed'},{k:'coke',n:'Cocaine'}],
 INE_SAY={0:'Plays it straight.',beer:'One beer at every tee. Each beer pushes one flight number (speed, glide, turn or fade) 25% further toward its opposite. Four on the same number flips it all the way. Not rated.',weed:'Everything slows down: the meter, the flight, the clock. Throws float a little and fly a little shorter. Not rated.',coke:'Everything speeds up: the meter, the flight, the clock. Throws go harder, but your aim twitches. Not rated.'},
 INE_NUM=['Speed','Glide','Turn','Fade'];
// small pictures for the setup buttons and the badge
const INE_ART={
 0:'<svg viewBox="0 0 40 40"><path d="M14 6h12l-2 10c4 2 6 6 6 10 0 6-5 9-10 9s-10-3-10-9c0-4 2-8 6-10z" fill="#9fd8ff" stroke="#1a1a2e" stroke-width="2.5" stroke-linejoin="round"/><path d="M11 26c3 2 15 2 18 0" fill="none" stroke="#fff" stroke-width="2"/></svg>',
 beer:'<svg viewBox="0 0 40 40"><path d="M27 14h4a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-4" fill="none" stroke="#1a1a2e" stroke-width="3"/><rect x="7" y="12" width="21" height="24" rx="3" fill="#ffb81e" stroke="#1a1a2e" stroke-width="2.5"/><path d="M12 17v14M17 17v14M22 17v14" stroke="#ffd86a" stroke-width="2"/><path d="M6 13c0-4 3-6 6-5 1-3 6-4 8-1 3-2 7 0 8 3 1 2-1 4-3 4H8c-2 0-2-1-2-1z" fill="#fff" stroke="#1a1a2e" stroke-width="2.5" stroke-linejoin="round"/></svg>',
 weed:'<svg viewBox="0 0 40 40"><g fill="#3fae3a" stroke="#1a1a2e" stroke-width="1.8" stroke-linejoin="round"><path d="M20 32C18 22 18 12 20 3c2 9 2 19 0 29z"/><path d="M20 32C14 25 9 18 6 10c7 5 11 13 14 22z"/><path d="M20 32c6-7 11-14 14-22-7 5-11 13-14 22z"/><path d="M20 32C13 29 7 26 2 21c7 0 13 5 18 11z"/><path d="M20 32c7-3 13-6 18-11-7 0-13 5-18 11z"/><path d="M20 32c-4 0-8 0-11 2 4 1 8 0 11-2z"/><path d="M20 32c4 0 8 0 11 2-4 1-8 0-11-2z"/></g><path d="M20 32v6" stroke="#1a1a2e" stroke-width="2.5" stroke-linecap="round"/></svg>',
 coke:'<svg viewBox="0 0 40 40"><rect x="3" y="22" width="34" height="14" rx="2" fill="#2a2a3a"/><path d="M6 29h12M22 29h11" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g transform="rotate(-14 16 12)"><rect x="4" y="6" width="24" height="12" rx="1.5" fill="#cfd6e0" stroke="#1a1a2e" stroke-width="2"/><path d="M4 16h24" stroke="#8a94a4" stroke-width="2"/><rect x="10" y="10" width="12" height="2.6" rx="1.3" fill="#1a1a2e"/></g><g transform="rotate(-38 30 16)"><rect x="18" y="13" width="24" height="5" rx="2.5" fill="#fff" stroke="#1a1a2e" stroke-width="1.8"/><path d="M22 13l2 5M28 13l2 5M34 13l2 5" stroke="#e23a3a" stroke-width="2"/></g></svg>'};
// the round's setting
const ineOn=()=>typeof R=='object'&&R&&!lab&&R.ine?R.ine:0,
 // how fast the game clock runs
 ineK=()=>({weed:.65,coke:1.45})[ineOn()]||1,
 // a fixed number for this round + player, so a replay or a resumed round gets the same beers
 ineSeed=i=>{let n=7;for(const c of String(R.id||''))n=(n*31+c.charCodeAt(0))%1000003;return n+i*101},
 // how many beers have landed on each flight number by this hole (the beer for this hole included)
 ineBeers=(i,hole)=>{const c=[0,0,0,0],z=ineSeed(i);for(let k=0;k<=hole;k++)c[Math.floor(hash(z*.013+k*7.31)*4)%4]++;return c},
 ineFlip=(d,c)=>{const f=c.map(x=>Math.min(1,x*.25)),o=[15-d[0],8-d[1],-d[2],-d[3]];return d.map((v,j)=>+(v+(o[j]-v)*f[j]).toFixed(2))};
// every flight in an inebriated round goes through here (previews, putts in the lab and practice: sober)
{const fly1=fly;fly=function(h,l,th){const k=ineOn();if(!k||th.q)return fly1(h,l,th);
 if(k=='beer'&&th.d)th={...th,d:ineFlip(th.d,ineBeers(R.cur,R.hole))};
 else if(k=='weed')th={...th,pow:th.pow*(th.putt?.97:.92),d:th.d?[th.d[0],th.d[1]+1,th.d[2],th.d[3]]:th.d};
 else if(k=='coke')th={...th,pow:th.pow*(th.putt?1.04:1.08),aim:th.aim+(Math.random()-.5)*(th.putt?.03:.07)};
 return fly1(h,l,th)}}
// the setup row on the course picker
function ineRow(el){el.innerHTML=`<div class="stp"><span>Inebriation</span><div class="row inr">${INE.map(x=>`<button class="${(S.ine||0)==x.k?'y':'p'}" data-k="${x.k}" aria-label="${x.n}"><span class="ini">${INE_ART[x.k]}</span>${x.n}</button>`).join('')}</div></div><p class="ws"></p>`;
 el.querySelector('.ws').textContent=INE_SAY[S.ine||0];el.querySelectorAll('.inr button').forEach(b=>b.onclick=()=>{S.ine=b.dataset.k=='0'?0:b.dataset.k;save();ineRow(el)})}
// at each tee: the badge, and on beer rounds a note about the new beer
function ineHole(){let b=$('#ineb');const k=ineOn();if(!k||mode=='home'){b?.remove();return}if(!b){b=document.createElement('div');b.id='ineb';($('#hud')||document.body).appendChild(b)}
 const i=R.cur,n=R.hole+1;b.innerHTML=`<span class="ini">${INE_ART[k]}</span>${k=='beer'?`${n} beer${n>1?'s':''}`:INE.find(x=>x.k==k).n}`;
 if(k=='beer'&&!R.st?.[i]?.thr){const now=ineBeers(i,R.hole),was=R.hole?ineBeers(i,R.hole-1):[0,0,0,0],j=now.findIndex((x,q)=>x!=was[q]),pct=Math.min(100,now[j]*25);snd('fizz');tip(`Beer ${n}`,`${INE_NUM[j]} is ${pct}% of the way to its opposite${pct>=100?'. Fully flipped':''}. ${now.map((x,q)=>x?`${INE_NUM[q]} ${Math.min(100,x*25)}%`:'').filter(Boolean).join(', ')}.`)}}
