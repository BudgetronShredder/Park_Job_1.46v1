// CHALLENGES: "see this, you can't beat it". A great throw becomes a link. Whoever opens it gets the same hole, the same spot,
// the same weather and wind, a replay of the throw, and three tries. No database needed: everything travels in the link.
const CHT={far:'drive',close:'closest to the pin',putt:'putt',ace:'ace'},CHN=3,
 siteURL=()=>/(^|\.)github\.io$|(^|\.)netlify\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)?location.origin+location.pathname:'https://budgetronshredder.github.io/Park_Job_1.42v1/'; // the game's home from v1.42 (GitHub Pages)
// is this throw worth a challenge? start = where it was thrown from
function chalOf(o,h,tee,D0,start){if(o.ob||o.mm||!R||R.live||R.day||R.chal||R.tut!=null||R.les!=null||h.isl)return null;const D1=o.made?0:toB(h,o),dist=ft(o.dist);let k=null,v=0;
 if(tee&&o.made)k='ace';else if(tee&&D1<=60&&D0>120){k='close';v=ft(D1)}else if(tee&&dist>=250){k='far';v=dist}else if(o.made&&o.putt&&D0>=25){k='putt';v=ft(D0)}
 if(!k)return null;const p=P(R.cur);return{v:1,k,val:v,c:R.course,h:R.hole,wx:R.wx||0,wd:{x:Math.round(R.wind.x*100)/100,z:Math.round(R.wind.z*100)/100},lie:{x:Math.round(start.x*10)/10,z:Math.round(start.z*10)/10},tee:tee?1:0,n:p.name,t:Date.now(),sh:chalPack(o)}}
// a small replay: path and looks only
const chalPack=o=>{const q=pack(o),k=q.pk.filter((_,i)=>i%3==0||i==q.pk.length-1).map(p=>p.map((v,j)=>j==3?Math.round(v*100)/100:Math.round(v*10)/10));return{course:q.course,hole:q.hole,wx:q.wx,lie:{x:Math.round(q.lie.x*10)/10,z:Math.round(q.lie.z*10)/10},d:{c:q.d?.c,tr:q.d?.tr|0},rl:q.rl?1:0,look:q.look,hand:q.hand,cad:q.cad,cadn:q.cadn,putt:q.putt?1:0,made:q.made?1:0,col:q.col,fh:q.fh?1:0,len:Math.round(q.len||0),dist:Math.round(q.dist||0),n:q.n,sd:3,pk:k}};
// everything from a link is cleaned before use
function chalOk(o){if(!o||o.v!==1||!CHT[o.k])return null;const c=cI(o.c),H=course(c).holes,h=num(o.h,0,H.length-1)|0,f=v=>typeof v=='number'&&isFinite(v);if(!f(o.wd?.x)||!f(o.wd?.z)||!f(o.lie?.x)||!f(o.lie?.z))return null;
 const r={v:1,k:o.k,val:num(o.val,0,3000)|0,c,h,wx:num(o.wx,0,WEATHER.length-1)|0,wd:{x:num(o.wd.x,-60,60),z:num(o.wd.z,-60,60)},lie:{x:num(o.lie.x,-400,400),z:num(o.lie.z,-200,H[h].len+200)},tee:o.tee?1:0,n:txt(o.n,14)||'A friend',t:num(o.t,0,Date.now()+864e5)};
 const s=o.sh;if(s&&Array.isArray(s.pk)&&s.pk.length>1&&s.pk.length<=600&&s.pk.every(p=>Array.isArray(p)&&p.length>=3&&p.length<=5&&p.every(f))&&Number.isInteger(s.n)&&s.n<=2400){const sd=num(s.sd,1,6,1)|0,pk=[];for(let i=0;i<s.pk.length-1;i++)for(let j=0;j<sd;j++)pk.push(s.pk[i].map((v,k)=>v+((s.pk[i+1][k]??v)-v)*j/sd));pk.push(s.pk[s.pk.length-1]);r.sh={course:c,hole:h+1,wx:r.wx,lie:{x:num(s.lie?.x,-400,400),z:num(s.lie?.z,-200,H[h].len+200)},d:{c:/^#[0-9a-f]{6}$/i.test(s.d?.c||'')?s.d.c:'#ff5a3c',tr:num(s.d?.tr,0,40)|0},rl:s.rl?1:0,look:okLook(s.look,'A'),hand:s.hand<0?-1:1,name:r.n,cad:okLook(s.cad,'C'),cadn:txt(s.cadn,14)||'Hoss',putt:s.putt?1:0,made:s.made?1:0,col:/^#[0-9a-f]{6}$/i.test(s.col||'')?s.col:'#ff5a3c',fh:s.fh?1:0,cap:txt(s.cap,24),len:num(s.len,0,9999),dist:num(s.dist,0,9999),hl:1,n:Math.min(s.n,(pk.length-1)*4+1),pk:pk.map(p=>p.map(v=>num(v,-5000,5000)))}}
 return r}
const u8b=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},b8u=s=>{const t=atob(s.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(t,c=>c.charCodeAt(0))},
 zio=async(bytes,C)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new C('deflate-raw'))).arrayBuffer()),
 chalCode=async o=>{const j=JSON.stringify(o);try{if(window.CompressionStream)return 'z'+u8b(await zio(new TextEncoder().encode(j),CompressionStream))}catch{}return 'j'+b64(j)},
 chalRead=async s=>{try{s=String(s);const j=s[0]=='z'?new TextDecoder().decode(await zio(b8u(s.slice(1)),DecompressionStream)):un64(s[0]=='j'?s.slice(1):s);return chalOk(JSON.parse(j))}catch{return null}},
 chalWhat=(o,who=o.n)=>{const C=course(o.c).name,H=`${C} hole ${o.h+1}`;return o.k=='far'?`${who} threw a ${o.val} ft drive on ${H}`:o.k=='close'?`${who} landed ${o.val} ft from the basket off the tee on ${H}`:o.k=='putt'?`${who} made a ${o.val} ft putt on ${H}`:`${who} aced ${H}`},
 chalBeat=o=>o.k=='far'?`Throw farther than ${o.val} ft (in bounds)`:o.k=='close'?`Land closer than ${o.val} ft from the basket`:o.k=='putt'?`Make the same ${o.val} ft putt`:'Ace it too',
 chalWind=o=>{const m=Math.hypot(o.wd.x,o.wd.z)/1.467;return m<1?'no wind':`${Math.round(m)} mph wind ${Math.abs(o.wd.z)>Math.abs(o.wd.x)?o.wd.z>0?'behind you':'in your face':o.wd.x>0?'blowing right':'blowing left'}`};
// the thrower shares it
async function chalShare(ch,back_){const link=siteURL()+'?ch='+await chalCode(ch),msg=`${chalWhat(ch)}. Think you can beat it? ${CHN} tries, same spot, same wind. ${link}`,p=pan(`<h2>Challenge a friend</h2><p></p><p class="ws"></p><p id="rm" aria-live="polite"></p><div class="row"></div>`);
 p.querySelector('p').textContent=`${chalWhat(ch,'You')}. Send the link and whoever opens it gets the same hole, the same spot, ${WEATHER[ch.wx].n.toLowerCase()} weather and the same wind, a replay of your throw, and ${CHN} tries to beat it.`;p.querySelector('.ws').textContent='Paste it in the Discord channel or send it to one person. Anyone with the link can play it.';
 const m=p.querySelector('#rm');btns(p.querySelector('.row'),[['Copy for Discord',()=>copyT(msg,m),'y'],['Back',back_||(()=>{pan();hud()})]])}
// someone opened a challenge link
async function chalOpen(code){const ch=await chalRead(code),p=pan(`<h2></h2><p class="cw1"></p><p class="ws"></p><div class="row"></div>`),T=p.querySelector('h2');
 if(!ch){T.textContent='Challenge link not readable';p.querySelector('.cw1').textContent='The link may have been cut off when it was copied. Ask for it again.';btns(p.querySelector('.row'),[['Home',home,'y']]);return}
 T.textContent=`${ch.n} challenges you`;p.querySelector('.cw1').textContent=`${chalWhat(ch)}. ${chalBeat(ch)}.`;p.querySelector('.ws').textContent=`${WEATHER[ch.wx].n}, ${chalWind(ch)}. You get ${CHN} tries from the same spot. Practice rules: nothing here changes your ratings.`;
 btns(p.querySelector('.row'),[['Take the challenge',()=>chalGo(ch),'y'],...(ch.sh?[[`Watch ${ch.n}'s throw`,()=>gif(unpack({...ch.sh}),null,()=>chalOpen(code))]]:[]),['Not now',home]])}
function chalGo(ch){const q=meQ();for(const x of S.pl)x.on=x==q?1:0;save();S.wx=ch.wx;newRound.ch=1;newRound(ch.c,ch.h);newRound.ch=0;if(!R||R.course!=ch.c)return;
 R.chal={...ch,tries:0,best:null,res:[]};R.wx=ch.wx;R.wind={...ch.wd};const s=R.st[0];s.lie={...ch.lie};s.tee=ch.tee;setSky();if(mode!='drone')turn()}
// one try is done
function chalLanded(o,h,s,D0){const ch=R.chal,start={...ch.lie};hunt=null;mode='after';lastShot=o;ch.tries++;
 const val=ch.k=='far'?(o.ob?0:ft(o.dist)):ch.k=='close'?(o.made?0:o.ob?9999:ft(toB(h,o))):o.made?1:0,win=ch.k=='far'?val>ch.val:ch.k=='close'?val<ch.val:val==1,txtv=ch.k=='far'?(o.ob?'Out of bounds':`${val} ft`):ch.k=='close'?(o.made?'In the basket!':o.ob?'Out of bounds':`${val} ft from the basket`):(o.made?'Made it!':'Missed');
 const better=ch.best==null||(ch.k=='close'?val<ch.best.val:val>ch.best.val);if(better)ch.best={val,o,win};ch.res.push(val);
 const left=CHN-ch.tries,again=()=>{s.lie={...start};s.tee=ch.tee;s.thr=0;s.pen=0;s.done=0;shot=null;R.wind={...ch.wd};turn()};
 say1(win?'You beat it!':txtv,`${win?txtv+'. ':''}Try ${ch.tries} of ${CHN}. ${ch.n}: ${ch.k=='far'?ch.val+' ft':ch.k=='close'?ch.val+' ft from the basket':ch.k=='putt'?'made it from '+ch.val+' ft':'ace'}.`);
 acts([...(left>0?[[`Try again (${left} left)`,again,'y']]:[]),[left>0?'Finish':'See the result',chalEnd,left>0?'':'y'],['Replay',()=>replay(o)]]);hud()}
function chalEnd(){const ch=R.chal,b=ch.best,me_=P(0),won=!!b?.win,p=pan(`<h2></h2><p class="cw1"></p><p id="rm" aria-live="polite"></p><div class="row"></div>`),m=p.querySelector('#rm');
 const mine=b?ch.k=='far'?`${b.val} ft`:ch.k=='close'?(b.val==0?'an ace':`${b.val} ft from the basket`):b.val?'made it':'missed':'no throw';
 p.querySelector('h2').textContent=won?'Challenge beaten!':`${ch.n} holds on`;p.querySelector('.cw1').textContent=`${chalWhat(ch)}. Your best: ${mine}, in ${ch.tries} tr${ch.tries>1?'ies':'y'}.`;
 const base={v:1,k:ch.k,c:ch.c,h:ch.h,wx:ch.wx,wd:ch.wd,lie:ch.lie,tee:ch.tee},back=won?{...base,n:me_.name,val:ch.k=='putt'?ch.val:ch.k=='ace'?0:b.val,t:Date.now(),sh:chalPack(b.o)}:null,
  reply0=`I took ${ch.n}'s challenge (${chalWhat(ch)}). ${won?`Beat it with ${mine}.`:`Best I got was ${mine}.`}`;
 const done=()=>{R.chal=null;leave();home()};
 btns(p.querySelector('.row'),[['Copy reply for Discord',async()=>copyT(reply0+(back?` Your turn: ${siteURL()}?ch=${await chalCode(back)}`:''),m),'y'],...(back?[['Challenge back',()=>chalShare(back,()=>chalEnd())]]:[]),['Try it again',()=>{const c={...ch,tries:0,best:null,res:[]};R.chal=null;leave();chalGo(c)}],['Home',done]])}
