// CUTAWAY: an 8 second breather between holes 3 and 4 on the front nine.
// The player walks to a bench among trees that match the course, sits, lights a pipe and puffs smoke, then play resumes.
// Everything is drawn from the time t, so any frame can be drawn on its own (the GIF maker uses that).
// Speed: the background (sky, ground, trees, bench) is drawn once per size into a spare canvas; each frame only draws
// the player, the dog and a few smoke puffs, and the canvas is capped at 2x pixel density.
const CUTFL=false,CUT_LEN=8,lerp=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
// scenery per course
const CUTSET={island:{sky:['#2ec4e6','#bff3ff'],far:'#1fa3b8',gr:'#f2d48a',gr2:'#e3bd6b',tree:'palm'},
 moon:{sky:['#05060f','#1d1f3a'],far:'#3b3b4c',gr:'#8b8b99',gr2:'#6f6f7e',tree:'moon'},champ:{sky:['#05060f','#1d1f3a'],far:'#3b3b4c',gr:'#8b8b99',gr2:'#6f6f7e',tree:'stoak'},
 steel:{sky:['#e9a46a','#ffe1b8'],far:'#7a6a86',gr:'#9a96a2',gr2:'#7f7b88',tree:'steel'},
 fir:{sky:['#7cc4ef','#e6f6ff'],far:'#2f6b55',gr:'#4f9e45',gr2:'#3f8a3a',tree:'fir'},
 park:{sky:['#86cdf5','#effaff'],far:'#5aa35c',gr:'#62b04f',gr2:'#4f9b43',tree:'park'}};
const cutSet=id=>CUTSET[id]||CUTSET[['pier','tmb','whb','dex','hhh','cse','west','east'].includes(id)?'fir':'park'];
// colors from the player's look; older looks fall back to their disc color
function cutLook(q){let r=null;try{r=isA(q?.look)?parseA(q.look):null}catch{}const c=q?.col||'#2f6fe0';
 return{sk:r?.sk||'#e0ac7e',top:r?.tc||c,leg:r?.lc||'#34405e',shoe:r?.sc||'#2a1a2e',hat:r?.ht||'#ffe04a',hair:r?.hc||'#4a2e1c'}}
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
// a palm tree, drawn once into its own canvas
const PALM=[];function palmImg(k){if(PALM[k])return PALM[k];const c=document.createElement('canvas');c.width=180;c.height=260;const g=c.getContext('2d'),lean=k?-.35:.3,top=[90+lean*150,46];
 g.lineCap='round';g.strokeStyle='#2a1a2e';g.lineWidth=20;g.beginPath();g.moveTo(90,258);g.quadraticCurveTo(90+lean*40,150,top[0],top[1]);g.stroke();g.strokeStyle='#9a6a3a';g.lineWidth=14;g.stroke();
 g.strokeStyle='#7a4f2a';g.lineWidth=3;for(let i=0;i<9;i++){const u=.12+i*.09,x=(1-u)*(1-u)*90+2*(1-u)*u*(90+lean*40)+u*u*top[0],y=(1-u)*(1-u)*258+2*(1-u)*u*150+u*u*top[1];g.beginPath();g.moveTo(x-7,y);g.lineTo(x+7,y-3);g.stroke()}
 for(let i=0;i<7;i++){const a=-Math.PI+i*Math.PI/6+(k?.1:-.1),L=62+(i%2)*14,ex=top[0]+Math.cos(a)*L,ey=top[1]+Math.sin(a)*L*.55+22;g.lineWidth=4;g.strokeStyle='#2a1a2e';g.fillStyle=i%2?'#2f9e4a':'#3fbf5a';
  g.beginPath();g.moveTo(top[0],top[1]);g.quadraticCurveTo((top[0]+ex)/2+Math.sin(a)*10,top[1]+Math.sin(a)*L*.4-18,ex,ey);g.quadraticCurveTo((top[0]+ex)/2,top[1]+Math.sin(a)*L*.4+6,top[0],top[1]+6);g.closePath();g.fill();g.stroke()}
 g.fillStyle='#6b3f1d';for(const[x,y]of[[-8,10],[6,12],[-1,18]]){g.beginPath();g.arc(top[0]+x,top[1]+y,7,0,7);g.fill();g.stroke()}return PALM[k]=c}
// the background: sky, far hills or water, trees, ground and the bench
function cutBG(id,W,H,r){const key=id+'|'+W+'|'+H+'|'+r;if(cutBG.c?.key==key)return cutBG.c.cv;const S=cutSet(id),cv=document.createElement('canvas');cv.width=W*r;cv.height=H*r;const g=cv.getContext('2d');g.scale(r,r);const u=H/270,gy=H*.8;
 let a=g.createLinearGradient(0,0,0,gy);a.addColorStop(0,S.sky[0]);a.addColorStop(1,S.sky[1]);g.fillStyle=a;g.fillRect(0,0,W,H);
 if(S.tree=='moon'||S.tree=='stoak'){for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(.3+.6*hash(i*3.3))+')';g.fillRect(hash(i*1.7)*W,hash(i*2.9)*gy*.8,1.6*u,1.6*u)}dab(g,W*.82,H*.18,22*u,22*u,0,'#3b7bd8');dab(g,W*.82-6*u,H*.18-5*u,9*u,6*u,0,'#3fbf5a')}
 else{dab(g,W*.15,H*.16,24*u,24*u,0,'rgba(255,240,170,.9)');for(let i=0;i<3;i++)dab(g,W*(.35+i*.22),H*(.14+.05*i),30*u,9*u,0,'rgba(255,255,255,.75)')}
 if(S.tree=='palm'){g.fillStyle=S.far;g.fillRect(0,gy-46*u,W,46*u);g.fillStyle='rgba(255,255,255,.45)';for(let i=0;i<12;i++)g.fillRect(hash(i*4.1)*W,gy-40*u+hash(i*2.3)*30*u,18*u,2*u);
  g.fillStyle='#3a9a6a';g.beginPath();g.ellipse(W*.18,gy-44*u,70*u,14*u,0,Math.PI,0);g.fill()}
 else{g.fillStyle=S.far;g.beginPath();g.moveTo(0,gy);for(let x=0;x<=W;x+=W/12)g.lineTo(x,gy-38*u-22*u*Math.sin(x/W*6+1));g.lineTo(W,gy);g.fill()}
 // trees behind the bench (back row first)
 const T=(x,y,z,k)=>{if(S.tree=='palm'){const im=palmImg(k);g.drawImage(im,x-z*.35,y-z,z*.7,z)}else if(S.tree=='fir'||S.tree=='park'){const im=TREES[S.tree=='fir'?0:1]?.[0]||TREES[0]?.[0];if(im)g.drawImage(im,x-z*.3,y-z,z*.6,z)}
  else if(S.tree=='stoak'){if(OAKS[0])g.drawImage(OAKS[0],x-z*.3,y-z,z*.6,z)}else if(S.tree=='steel'){g.fillStyle=k?'#c0573e':'#3e6fc0';g.fillRect(x-z*.4,y-z*.42,z*.8,z*.42);g.strokeStyle='#2a1a2e';g.lineWidth=2*u;g.strokeRect(x-z*.4,y-z*.42,z*.8,z*.42);for(let i=1;i<6;i++){g.beginPath();g.moveTo(x-z*.4+i*z*.133,y-z*.4);g.lineTo(x-z*.4+i*z*.133,y-2);g.stroke()}}
  else{g.fillStyle='#5a5a6a';g.beginPath();g.ellipse(x,y-z*.12,z*.3,z*.14,0,Math.PI,0);g.fill()}};
 for(const[x,z,k]of[[.08,150,0],[.3,120,1],[.52,165,0],[.9,140,1],[.72,110,0]])T(W*x,gy+2*u,z*u,k);
 g.fillStyle=S.gr;g.fillRect(0,gy,W,H-gy);g.fillStyle=S.gr2;for(let i=0;i<60;i++)g.fillRect(hash(i*5.1)*W,gy+hash(i*7.3)*(H-gy),(4+6*hash(i))*u,1.6*u);
 for(const[x,z,k]of[[.97,175,0],[.02,130,1]])T(W*x,H*1.02,z*u,k);
 // bench (side view, facing right)
 const bx=W*.62,bw=74*u,sy=gy-26*u;g.lineJoin='round';const box=(x,y,w,h,f)=>{g.fillStyle=f;g.strokeStyle='#2a1a2e';g.lineWidth=2.4*u;g.beginPath();g.roundRect(x,y,w,h,2*u);g.fill();g.stroke()};
 box(bx-bw/2+4*u,sy,5*u,26*u,'#6b4423');box(bx+bw/2-9*u,sy,5*u,26*u,'#6b4423');box(bx-bw/2-6*u,sy-38*u,5*u,40*u,'#6b4423');
 box(bx-bw/2,sy-5*u,bw,7*u,'#a8703c');box(bx-bw/2-8*u,sy-34*u,9*u,9*u,'#a8703c');box(bx-bw/2-8*u,sy-22*u,9*u,9*u,'#a8703c');
 cutBG.c={key,cv};return cv}
// the player, side view, facing right. pose: walk phase, sit amount 0..1, arm 0 down .. 1 hand at mouth
function cutGuy(g,x,y,u,L,walk,sit,arm,lit,t){const o='#2a1a2e',lim=(a,b,w,c)=>{g.lineCap='round';g.strokeStyle=o;g.lineWidth=w+3.4*u;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
 const th=24*u,sh=23*u,hip=[x,y-(th+sh)*(1-sit*.48)-(sit?0:Math.abs(Math.sin(walk))*2*u)],sw=Math.sin(walk)*(1-sit);
 const leg=(ph,back)=>{const a1=sit*1.5+ph*.55,kn=[hip[0]+Math.sin(a1)*th,hip[1]+Math.cos(a1)*th],a2=sit?0:Math.max(0,-ph)*.9,ft=[kn[0]+Math.sin(a2)*sh*(sit?0:1),kn[1]+Math.cos(a2)*sh];
  lim(hip,kn,9*u,back?shade(L.leg):L.leg);lim(kn,ft,8*u,back?shade(L.leg):L.leg);dab(g,ft[0]+4*u,ft[1]-1*u,7*u,3.6*u,0,L.shoe)};
 leg(-sw,1);const tl=34*u,lean=sit?-.08:.08,sh0=[hip[0]+Math.sin(lean)*tl,hip[1]-tl];
 // arm behind
 lim([sh0[0]-2*u,sh0[1]+4*u],[sh0[0]-2*u-sw*10*u,sh0[1]+20*u],6.5*u,shade(L.top));
 leg(sw,0);
 g.fillStyle=L.top;g.strokeStyle=o;g.lineWidth=3*u;g.beginPath();g.moveTo(hip[0]-12*u,hip[1]+3*u);g.lineTo(hip[0]+12*u,hip[1]+3*u);g.lineTo(sh0[0]+11*u,sh0[1]);g.quadraticCurveTo(sh0[0],sh0[1]-6*u,sh0[0]-11*u,sh0[1]);g.closePath();g.fill();g.stroke();
 const hc=[sh0[0]+3*u,sh0[1]-17*u];dab(g,hc[0]-3*u,hc[1]+2*u,15*u,15*u,0,o);dab(g,hc[0]-3*u,hc[1]+2*u,13*u,13*u,0,L.sk);dab(g,hc[0]+10*u,hc[1]+4*u,4*u,3.4*u,0,L.sk);
 g.fillStyle=o;g.beginPath();g.arc(hc[0]+4*u,hc[1]-1*u,1.8*u,0,7);g.fill();g.fillStyle=L.hair;g.beginPath();g.ellipse(hc[0]-12*u,hc[1]+2*u,5*u,8*u,0,0,7);g.fill();
 g.fillStyle=L.hat;g.strokeStyle=o;g.lineWidth=2.6*u;g.beginPath();g.arc(hc[0]-3*u,hc[1]-2*u,13.5*u,Math.PI,0);g.closePath();g.fill();g.stroke();g.beginPath();g.roundRect(hc[0]+4*u,hc[1]-4*u,15*u,4*u,2*u);g.fill();g.stroke();
 // pipe in the mouth once the hand has brought it up
 const mouth=[hc[0]+9*u,hc[1]+8*u],pipeOn=arm>.55,bowl=[mouth[0]+13*u,mouth[1]+5*u];
 if(pipeOn){g.strokeStyle=o;g.lineWidth=4*u;g.beginPath();g.moveTo(...mouth);g.lineTo(bowl[0]-3*u,bowl[1]);g.stroke();g.strokeStyle='#3b2412';g.lineWidth=2.2*u;g.stroke();
  g.fillStyle='#5a3418';g.strokeStyle=o;g.lineWidth=2*u;g.beginPath();g.roundRect(bowl[0]-4*u,bowl[1]-8*u,8*u,10*u,2.5*u);g.fill();g.stroke();
  if(lit){const p=.6+.4*Math.sin(t*9);g.fillStyle=`rgba(255,${120+80*p|0},40,${.6+.4*p})`;g.fillRect(bowl[0]-3*u,bowl[1]-8*u,6*u,2.6*u)}}
 // arm in front: swings when walking, lifts to the pipe when sitting
 const hand=arm>0?[sh0[0]+lerp(4,12,arm)*u,sh0[1]+lerp(20,-2,arm)*u]:[sh0[0]+sw*10*u,sh0[1]+20*u];lim([sh0[0]+2*u,sh0[1]+4*u],hand,7*u,L.top);dab(g,hand[0],hand[1],4*u,4*u,0,L.sk);
 return{bowl,mouth}}
// The player is drawn by the game's own avatar renderer (the same 3D toon look as on the tee), side view facing right.
// Frames: 0-7 walk cycle, 8 sitting down, 9 seated, 10 hand rising, 11 hand at the mouth. Rendered once per look, then cached.
const CUTP=[[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.06,0.0,0.0,0.0,0.8,1.1,0.4,-0.8,1.4,0.4,0.3,-0.18,0.0,-0.3,-0.73,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.06,0.0,0.0,0.0,0.8,1.1,0.082,-0.8,1.4,0.718,0.3,-0.18,0.424,-0.3,-0.569,-0.424,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.06,0.0,0.0,0.0,0.8,1.1,-0.05,-0.8,1.4,0.85,0.3,-0.18,0.6,-0.3,-0.18,-0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.06,0.0,0.0,0.0,0.8,1.1,0.082,-0.8,1.4,0.718,0.3,-0.569,0.424,-0.3,-0.18,-0.424,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.06,0.0,0.0,0.0,0.8,1.1,0.4,-0.8,1.4,0.4,0.3,-0.73,0.0,-0.3,-0.18,-0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.06,0.0,0.0,0.0,0.8,1.1,0.718,-0.8,1.4,0.082,0.3,-0.569,-0.424,-0.3,-0.18,0.424,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.06,0.0,0.0,0.0,0.8,1.1,0.85,-0.8,1.4,-0.05,0.3,-0.18,-0.6,-0.3,-0.18,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.06,0.0,0.0,0.0,0.8,1.1,0.718,-0.8,1.4,0.082,0.3,-0.18,-0.424,-0.3,-0.569,0.424,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.0,0.5,0.0,0.0,0.8,1.1,0.5,-0.8,1.4,0.5,0.3,-0.33,0.6,-0.3,-0.33,0.6,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.0,1.0,0.0,0.0,0.8,1.1,0.5,-0.8,1.5,0.5,0.3,-0.93,1.2,-0.3,-0.93,1.2,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.0,1.0,0.0,0.0,0.8,1.1,0.55,-0.8,1.7,0.5,0.3,-0.93,1.2,-0.3,-0.93,1.2,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[200.0,250,4.71,0.1,38,2.0,0.0,0.0,0.0,1.0,0.0,0.0,0.8,1.1,0.7,-0.8,2.1,0.5,0.3,-0.93,1.2,-0.3,-0.93,1.2,0.0,0.0,0.0,0.0,0.0,0.0,0.0]],CUTI={};
function cutPrep(q){const look=q?.look;if(!isA(look))return Promise.resolve(null);if(CUTI[look])return CUTI[look].p;const o=CUTI[look]={f:null};
 o.p=new Promise(res=>{const w=avWorker();if(!w)return res(null);const r=parseA(look),a=avArr(r),tx=avTxt(r),f=[];let n=0,t0=performance.now();
  const go=()=>{if(AV.bad)return res(null);if(!AV.ok)return performance.now()-t0>6000?res(null):setTimeout(go,60);
   CUTP.forEach((P,i)=>{const k='cut'+i+look;AV.job[k]=(_,p)=>{delete AV.job[k];const c=document.createElement('canvas');c.width=P[0];c.height=P[1];c.getContext('2d').putImageData(new ImageData(p,P[0],P[1]),0,0);f[i]=c;if(++n==CUTP.length){o.f=f;res(f)}};w.postMessage({f:P,a,t:tx,k,i,first:1})})};go()});return o.p}
// draw avatar frame i with its anchor (feet when standing, seat when sitting) at x,y
// anchors in frame pixels: feet when standing (0-7), feet while lowering (8), the seat when sitting (9-11)
const cutSpr=(g,F,i,x,y,s)=>{const[ax,ay]=i>=9?[85,205]:i==8?[100,221]:[106,208];g.drawImage(F[i],x-ax*s,y-ay*s,200*s,250*s)};
const shade=c=>{const n=parseInt((c||'#888888').slice(1),16),f=v=>Math.round(v*.72);return'#'+((f(n>>16&255)<<16)|(f(n>>8&255)<<8)|f(n&255)).toString(16).padStart(6,'0')};
// one frame of the cutaway at time t (seconds)
function cutFrame(g,W,H,t,id,q,r=1){const u=H/270,gy=H*.8,bx=W*.62,L=cutLook(q),dog=cadOf(q)?.l;g.drawImage(cutBG(id,W,H,r),0,0,W,H);
 // timeline: walk in 0-2.6, sit 2.6-3.3, pipe up 3.4-4.0, match 4.0-4.9, smoke 4.9-7.4, fade 7.4-8
 const wx=lerp(-30*u,bx+2*u,ease(t/2.6)),x=t<2.6?wx:bx+2*u,walk=t<2.6?t*9:0,sit=ease((t-2.6)/.7),arm=t<3.4?0:ease((t-3.4)/.6),lit=t>4.6;
 if(dog){try{const k=ease((t-.2)/2.4),dx=lerp(-80*u,bx-56*u,k),run=t>.2&&k<.98;cad(g,dog,run?(t*12|0)%6:22+((t*1.6|0)%3==2?1:0),dx,gy+14*u,u*.55,CUTFL)}catch{}}
 const F=CUTI[q?.look]?.f;let P;
 if(F){const s=.66*u,sy=gy-26*u,i=t<2.6?((t*7.5|0)%8):t<3.0?8:t<3.4?9:t<3.7?10:t<4.9?11:((t-4.9)%1.6<.9?10:11),sx=t<2.6?wx:bx+(i==8?0:-8*u);
  cutSpr(g,F,i,sx,t<2.6?gy+16*u:i==8?gy+2*u:sy+2*u,s);
  // the pipe sits in the mouth once the hand has brought it up (from 3.7 s)
  const mx=sx+(134-85)*s,my=sy+2*u+(129-205)*s,mouth=[mx,my],bowl=[mx+12*u,my+6*u];P={mouth,bowl};
  if(t>=3.7){const o='#2a1a2e';g.strokeStyle=o;g.lineCap='round';g.lineWidth=4*u;g.beginPath();g.moveTo(mx,my);g.lineTo(bowl[0]-3*u,bowl[1]);g.stroke();g.strokeStyle='#3b2412';g.lineWidth=2.2*u;g.stroke();
   g.fillStyle='#5a3418';g.strokeStyle=o;g.lineWidth=2*u;g.beginPath();g.roundRect(bowl[0]-4*u,bowl[1]-8*u,8*u,10*u,2.5*u);g.fill();g.stroke();
   if(lit){const p=.6+.4*Math.sin(t*9);g.fillStyle=`rgba(255,${120+80*p|0},40,${.6+.4*p})`;g.fillRect(bowl[0]-3*u,bowl[1]-8*u,6*u,2.6*u)}}}
 else P=cutGuy(g,x,t<2.6?gy+16*u:gy-1*u,u,L,walk,sit,arm,lit,t);
 // the match: a little flame next to the bowl
 if(t>4&&t<4.9){const f=Math.sin((t-4)*30)*.15+1;g.fillStyle='#ffe9a8';g.beginPath();g.ellipse(P.bowl[0]+6*u,P.bowl[1]-14*u,3*u*f,6*u*f,0,0,7);g.fill();g.fillStyle='#ff8a2e';g.beginPath();g.ellipse(P.bowl[0]+6*u,P.bowl[1]-12*u,2*u,3.6*u,0,0,7);g.fill();g.strokeStyle='#e8d0a0';g.lineWidth=1.6*u;g.beginPath();g.moveTo(P.bowl[0]+6*u,P.bowl[1]-9*u);g.lineTo(P.bowl[0]+14*u,P.bowl[1]+2*u);g.stroke()}
 // smoke: thin wisps from the bowl, and bigger puffs from the mouth
 if(t>4.6){for(let s=4.6;s<t;s+=.16){const a=t-s,k=Math.floor(s*10);if(a>2.2)continue;const x0=P.bowl[0]+Math.sin(a*3+k)*4*u*a+a*10*u,y0=P.bowl[1]-10*u-a*26*u,rr=(2.5+a*5)*u,al=.42*(1-a/2.2);g.fillStyle=`rgba(235,235,240,${al})`;g.beginPath();g.arc(x0,y0,rr,0,7);g.fill()}
  for(const s of[5.4,6.3,7.0]){const a=t-s;if(a<0||a>1.6)continue;for(let i=0;i<4;i++){const x0=P.mouth[0]+8*u+a*(24+i*5)*u,y0=P.mouth[1]-a*(16+i*4)*u,rr=(3+a*9+i*1.5)*u;g.fillStyle=`rgba(245,245,250,${.5*(1-a/1.6)})`;g.beginPath();g.arc(x0,y0,rr,0,7);g.fill()}}}
 // caption and fade
 const a=Math.min(1,t/.4)*(t>7.4?1-ease((t-7.4)/.5):1);g.globalAlpha=a;{const cn=(typeof COURSES=='object'&&COURSES.find(c=>c.id==id)?.name)||'',tx=cn?`${cn}: quick breather before hole 4`:'Quick breather before hole 4';g.font=`700 ${12*u}px Poppins,sans-serif`;const tw=Math.min(W-20*u,g.measureText(tx).width+28*u);g.fillStyle='rgba(20,12,24,.6)';g.beginPath();g.roundRect(W/2-tw/2,10*u,tw,24*u,12*u);g.fill();g.fillStyle='#fff';g.textAlign='center';g.fillText(tx,W/2,26.5*u)}g.globalAlpha=1;
 if(t>7.4){g.fillStyle=`rgba(20,12,24,${ease((t-7.4)/.6)})`;g.fillRect(0,0,W,H)}}
// play it full screen, then call done. Tap or Skip ends it early.
function cutaway(id,q,done){const d=document.createElement('div');d.className='cutaway';d.innerHTML='<canvas aria-label="Your player takes a breather on a bench"></canvas><button class="p">Skip</button>';document.body.appendChild(d);
 const cv=d.querySelector('canvas'),fit=()=>{const w=Math.min(innerWidth,innerHeight*16/9),h=w*9/16,r=Math.min(2,devicePixelRatio||1);cv.width=w*r;cv.height=h*r;cv.style.width=w+'px';cv.style.height=h+'px';return[w,h,r]};let[W,H,r]=fit();
 const g=cv.getContext('2d');let t0=performance.now()+1e9,end=0;const st=()=>{if(t0>performance.now()+1e8)t0=performance.now()};cutPrep(q).then(st,st);setTimeout(st,1500);const fin=()=>{if(end)return;end=1;d.remove();removeEventListener('resize',rs);done&&done()},rs=()=>{[W,H,r]=fit()};addEventListener('resize',rs);
 d.querySelector('button').onclick=e=>{e.stopPropagation();fin()};d.onclick=fin;
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches,step=n=>{if(end)return;const t=still?5.6:Math.max(0,Math.min(CUT_LEN,(n-t0)/1000));g.setTransform(r,0,0,r,0,0);cutFrame(g,W,H,t,id,q,r);if((n-t0)/1000>=(still?3:CUT_LEN))return fin();requestAnimationFrame(step)};requestAnimationFrame(step)}
