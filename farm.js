// FARM: Old McDonald's Farm (course id 'farm'), 9 invented holes through a working farm: red barns, silos, hay bales and wooden fences.
// The farmer (a made-up character, not anyone real) stands beside each hole with a cartoon shotgun and skeet-shoots
// discs that fly high through his range. Low throws, and throws that hide behind the barn or a silo, get past him.
// A disc he hits drops straight down: one penalty throw, play it from where it fell.
// Walls use the Steelworks format {x,z,w,d,a,h,k}; new kinds: barn (red), fence (low wood rail), hay (round bale, w = radius).
const fSeg=(x1,z1,x2,z2,h,k,d)=>({x:(x1+x2)/2,z:(z1+z2)/2,w:Math.hypot(x2-x1,z2-z1)/2,d,a:Math.atan2(z2-z1,x2-x1),h,k}),
 barn=(x,z,w=26,d=18,h=26,a=0)=>({x,z,w,d,a,h,k:'barn'}),fence=(x1,z1,x2,z2)=>fSeg(x1,z1,x2,z2,4,'fence',.6),
 hay=(x,z,r=4)=>({x,z,w:r,d:r,a:0,h:6,k:'hay'}),fsilo=(x,z,r=9,h=46)=>({x,z,w:r,d:r,a:0,h,k:'silo'}),
 hays=(x,z0,z1,step=30)=>{const L=[];for(let z=z0;z<=z1;z+=step)L.push(hay(x+(hash(z*.37+x)-.5)*6,z));return L};
// one hole: name, length, par, basket offset, walls, the farmer's side (-1 left, 1 right) and spot down the hole (0..1)
const FH=(name,len,par,bo,walls,side,at,o={})=>({name,len,par,bo,walls,bend:0,w:32,ob:120,mid:[],pond:[],wind:4,hk:0,dens:.5,farm:1,fm:{side,at},...o});
const FARM=[
 FH('Front Gate',330,3,0,[fence(-70,40,-70,300),fence(70,40,70,300),...hays(-24,150,200,25)],1,.55),
 FH('The Big Red Barn',430,4,25,[barn(-18,215,30,20,28),fence(-110,60,-110,400)],-1,.5,{w:30}),
 FH('Silo Row',350,3,0,[fsilo(-30,150),fsilo(28,205,10,50),fsilo(-22,265,8,40)],1,.5),
 FH('Cow Pasture',480,4,-30,[fence(-90,120,90,120),fence(-90,120,-90,330),fence(90,120,90,330),fence(-90,330,-20,330),fence(20,330,90,330)],-1,.45,{w:34}),
 FH('Hayfield',620,5,20,[...hays(-30,120,520,40),...hays(32,160,540,40)],1,.5,{w:30,wind:6}),
 FH('Pond Hollow',400,4,0,[barn(60,330,18,14,22,.3)],-1,.55,{pond:[[0,210,48,40]]}),
 FH('Tractor Path',300,3,-20,[fence(-40,90,40,90),hay(-10,200,5),hay(14,206,5)],1,.5,{w:26}),
 FH('The Orchard',450,4,0,[fence(-100,80,-100,420),fence(100,80,100,420)],-1,.5,{mid:[[-28,170],[24,230],[-18,300],[30,340]],dens:.9}),
 FH('Farmhouse Porch',560,5,-15,[barn(40,300,24,18,24,-.2),fsilo(-40,360,9,44),...hays(0,180,240,30)],1,.82,{w:30})];
// course map: holes laid around a ring, like Palm Isles
const FARMM=(()=>{const M={river:[],road:[],farm:[]};let o=[0,0],th=0;const turn=[.7,.6,.8,.65,.75,.6,.7,.65,0];
 FARM.forEach((h,i)=>{const c=Math.cos(th),s=Math.sin(th),T=([x,z])=>[o[0]+z*s+x*c,o[1]-(z*c-x*s)];M.farm.push({p:[[0,0],[h.bo||0,h.len]].map(T),ft:h.len,par:h.par});const g=T([h.bo||0,h.len]);th+=turn[i];o=[g[0]+Math.cos(th)*80,g[1]+Math.sin(th)*80]});return M})();
MAPS.farm=FARMM;
// where the farmer stands on a hole (after setup, so mid() knows the fairway)
// He drives his tractor back and forth across his own field, off to one side of the fairway, about one lap every 22 seconds.
// ms is a clock time (performance.now), so the flight check can ask where he will be when the disc gets there.
const FARM_LAP=22000,farmerAt=(h,ms=performance.now())=>{if(!h.farm||!h.fm)return null;const z=h.len*h.fm.at,ph=ms/FARM_LAP*Math.PI*2+h.fm.at*9,x=mid(h,z)+h.fm.side*(h.w+46+28*Math.sin(ph));return{x,z,dir:Math.sign(h.fm.side*Math.cos(ph))||1}};
// ---------- the art: Old McDonald up on his red tractor with a cartoon shotgun. 200x340 like trees, drawn facing right; FARMERL faces left.
const FARMER=[],FARMERL=[];function paintFarmer(){if(FARMER.length)return;for(let z=0;z<3;z++){const[c,g]=mk(200,340),fade=[0,.18,.36][z],C=v=>css(mx(rgb(v),rgb(0xe0a878),fade)),ink=C(0x1a1a2e);g.lineJoin='round';g.lineCap='round';g.strokeStyle=ink;g.lineWidth=5;
 g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(100,332,90,8,0,0,7);g.fill();
 // exhaust stack and a puff of smoke
 g.fillStyle=C(0x3a3a44);g.beginPath();g.roundRect(150,196,9,56,3);g.fill();g.stroke();g.fillStyle='rgba(120,120,130,.35)';for(const[x,y,r]of[[158,184,9],[166,168,12],[178,150,15]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 // body: seat and fender over the back wheel, long hood to the front
 g.fillStyle=C(0xc8322a);g.beginPath();g.roundRect(92,246,98,40,10);g.fill();g.stroke();g.strokeStyle=C(0x7a1a14);g.lineWidth=3;for(let x=150;x<184;x+=8){g.beginPath();g.moveTo(x,254);g.lineTo(x,278);g.stroke()}g.strokeStyle=ink;g.lineWidth=5;
 g.fillStyle=C(0xc8322a);g.beginPath();g.moveTo(14,290);g.quadraticCurveTo(14,226,64,222);g.quadraticCurveTo(112,226,114,290);g.closePath();g.fill();g.stroke();
 g.fillStyle=C(0x2a2a30);g.beginPath();g.roundRect(46,210,40,12,4);g.fill();g.stroke();
 g.fillStyle=C(0xfff4b0);g.beginPath();g.arc(186,262,6,0,7);g.fill();g.stroke();
 // wheels: big back, small front, yellow hubs
 for(const[x,y,r]of[[64,292,40],[164,308,24]]){g.fillStyle=C(0x2a2a30);g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.strokeStyle=C(0x55555e);g.lineWidth=3;for(let a=0;a<12;a++){const q=a/12*Math.PI*2;g.beginPath();g.moveTo(x+Math.cos(q)*r*.78,y+Math.sin(q)*r*.78);g.lineTo(x+Math.cos(q)*r*.96,y+Math.sin(q)*r*.96);g.stroke()}g.strokeStyle=ink;g.lineWidth=5;g.fillStyle=C(0xffd02a);g.beginPath();g.arc(x,y,r*.42,0,7);g.fill();g.stroke()}
 // the farmer sitting on the seat: overalls, plaid shirt, beard, straw hat
 g.fillStyle=C(0x2f5fb0);g.beginPath();g.roundRect(56,196,46,22,8);g.fill();g.stroke();g.beginPath();g.roundRect(92,200,14,44,6);g.fill();g.stroke();g.fillStyle=C(0x3a2a1a);g.beginPath();g.roundRect(94,238,20,12,5);g.fill();g.stroke();
 g.fillStyle=C(0xc8322a);g.beginPath();g.roundRect(46,134,40,70,14);g.fill();g.stroke();g.save();g.clip();g.strokeStyle=C(0x7a1a14);g.lineWidth=3;for(let i=0;i<5;i++){g.beginPath();g.moveTo(46+i*10,134);g.lineTo(46+i*10,204);g.stroke();g.beginPath();g.moveTo(46,144+i*12);g.lineTo(86,144+i*12);g.stroke()}g.restore();g.strokeStyle=ink;g.lineWidth=5;
 g.fillStyle=C(0x2f5fb0);g.beginPath();g.roundRect(52,164,30,40,6);g.fill();g.stroke();g.fillStyle=C(0xffd02a);for(const x of[57,77]){g.beginPath();g.arc(x,170,3,0,7);g.fill()}
 // shotgun, pointed up and forward, and the arms holding it
 g.lineWidth=7;g.beginPath();g.moveTo(60,190);g.lineTo(140,92);g.stroke();g.lineWidth=4;g.strokeStyle=C(0x5a5a66);g.stroke();g.fillStyle=C(0x7a4a22);g.strokeStyle=ink;g.lineWidth=5;g.beginPath();g.roundRect(48,178,24,15,5);g.fill();g.stroke();
 for(const[a,b,cx,cy]of[[54,150,68,182],[82,150,104,130]]){g.strokeStyle=ink;g.lineWidth=12;g.beginPath();g.moveTo(a,b);g.lineTo(cx,cy);g.stroke();g.strokeStyle=C(0xc8322a);g.lineWidth=7;g.stroke()}g.strokeStyle=ink;g.lineWidth=5;
 g.fillStyle=C(0xf0c39a);g.beginPath();g.arc(66,112,21,0,7);g.fill();g.stroke();
 g.fillStyle=C(0xd8d8d8);g.beginPath();g.moveTo(47,114);g.quadraticCurveTo(66,154,85,114);g.quadraticCurveTo(66,128,47,114);g.fill();g.stroke();
 g.fillStyle=ink;for(const x of[60,74]){g.beginPath();g.arc(x,108,2.5,0,7);g.fill()}
 g.fillStyle=C(0xe9c46a);g.beginPath();g.ellipse(66,95,40,9,0,0,7);g.fill();g.stroke();g.beginPath();g.roundRect(49,68,34,27,10);g.fill();g.stroke();g.fillStyle=C(0xc8322a);g.fillRect(51,85,30,6);
 FARMER[z]=c;const[c2,g2]=mk(200,340);g2.translate(200,0);g2.scale(-1,1);g2.drawImage(c,0,0);FARMERL[z]=c2}}
// put the farmer on each farm hole as a tree-like object that discs do not collide with (added after h.nHit)
function farmPlace(h){const f=farmerAt(h);if(!f||h.trees.some(t=>t.fm))return;h.trees.push({x:f.x,z:f.z,y:elev(h,f.x,f.z),s:1,k:0,fm:1,dir:f.dir})}
// each frame: move the tractor to where it is now
function farmMove(h){if(!h?.farm)return;const t=h.trees.find(t=>t.fm),f=t&&farmerAt(h);if(!f)return;t.x=f.x;t.z=f.z;t.y=elev(h,f.x,f.z);t.dir=f.dir}
// ---------- the shot. Runs on each real flight on a farm hole (not putts, not quick previews).
const FARM_R=135,FARM_LOW=5,FARM_P=.3;
// is the farmer's view of the disc blocked by a barn, silo or anything taller than the disc at that spot?
const farmCover=(h,f,x,y,z)=>{const g0=elev(h,f.x,f.z)+6;for(const o of h.walls||[]){if(o.k=='fence'||o.k=='hay')continue;for(let u=.15;u<=.95;u+=.1){const px=f.x+(x-f.x)*u,pz=f.z+(z-f.z)*u,py=g0+(y-g0)*u-elev(h,px,pz);if(py>o.h)continue;const dx=px-o.x,dz=pz-o.z;if(o.k=='silo'){if(Math.hypot(dx,dz)<o.w)return 1}else{const c=Math.cos(o.a),s=Math.sin(o.a);if(Math.abs(dx*c+dz*s)<o.w&&Math.abs(dz*c-dx*s)<o.d)return 1}}}return 0};
function farmShot(h,lie,o,th){if(!h.farm||th.putt||th.q||o.made||(typeof R=='object'&&R?.barkNow))return o;if(!farmerAt(h)||!o.path?.length)return o;const P=o.path,t0=performance.now()+WIND*1000,k=typeof ineK=='function'?ineK():1;let seen=-1;
 for(let i=8;i<P.length;i++){const[x,y,z]=P[i],f=farmerAt(h,t0+i/60*1000/k),ht=y-elev(h,x,z),d=Math.hypot(x-f.x,z-f.z);const ok=d<FARM_R&&ht>FARM_LOW&&!farmCover(h,f,x,y,z);
  if(ok&&seen<0)seen=i;if(seen>=0&&i>=seen+20){if(!ok)return o;// he takes a third of a second to swing on to it
   const r=hash(lie.x*1.7+lie.z*.31+(th.pow||0)*91.3+(th.aim||0)*57.1+(th.loft||0)*13.7);
   if(r>FARM_P&&!window.FARM_FORCE)return{...o,farmMiss:{i,x,y,z}};// FARM_FORCE: test switch so preview GIFs always show a hit
   // hit: the disc blows up right there. The path holds still for a second so the explosion plays, then you throw again from the same spot.
   const Q=P.slice(0,i+1);for(let j=0;j<66;j++)Q.push(P[i]);
   return{...o,path:Q,x,z,res:'rest',ob:0,last:o.last,tree:0,bk:[],rollT:0,rollD:0,dist:0,shot:{i,x,y,z},boom:1,top:Math.max(...Q.map(q=>q[1]-elev(h,q[0],q[2])))}}}
 return o}
// the farmer's lines when he gets one
const FARM_SAY=['Git off my land!','Pull!','Not over my corn!','E-I-E-I-NO!','Thanks for the target practice!','With a BLAM BLAM here!'];
// a cartoon BLAM puff where the disc got hit, drawn over the flight for a second
function farmPuff(g,V,s,t,col){const a=V.p(s.x,s.y,s.z);if(!a)return;const k=Math.max(.6,Math.min(2.4,a[2]*6)),r=(10+t*40)*k;g.save();
 if(t<.12){g.globalAlpha=1-t/.12;g.fillStyle='#fff8d0';g.beginPath();g.arc(a[0],a[1],(24+t*200)*k,0,7);g.fill()}
 g.globalAlpha=Math.max(0,1-t/1.1);for(let i=0;i<9;i++){const an=i/9*Math.PI*2;dab(g,a[0]+Math.cos(an)*r*.8,a[1]+Math.sin(an)*r*.6,r*.5,r*.5,0,i%2?'#fff4d0':i%3?'#ffd02a':'#ff8a2a')}
 // shards of the disc: they fly out and drop
 g.globalAlpha=Math.max(0,1-t/1.3);g.fillStyle=col||'#ff7a1e';g.strokeStyle=PAL.ink;g.lineWidth=1.5*k;for(let i=0;i<10;i++){const an=i/10*Math.PI*2+.3,sp=(26+(i*37%19))*k,x=a[0]+Math.cos(an)*sp*t*2.2,y=a[1]+Math.sin(an)*sp*t*1.6+90*k*t*t,q=t*9+i;g.save();g.translate(x,y);g.rotate(q);g.beginPath();g.moveTo(-5*k,-3*k);g.lineTo(5*k,-1*k);g.lineTo(1*k,4*k);g.closePath();g.fill();g.stroke();g.restore()}
 g.globalAlpha=Math.max(0,1-t/1.1);g.fillStyle='#ff3040';g.font=`900 ${24*k}px Poppins,sans-serif`;g.textAlign='center';g.lineWidth=5*k;g.strokeStyle=PAL.ink;g.strokeText('KA-BLAM!',a[0],a[1]-r-6*k);g.fillText('KA-BLAM!',a[0],a[1]-r-6*k);g.restore()}

// every flight goes through the farmer on farm holes
const fly0=fly;fly=function(h,l,th){return farmShot(h,l,fly0(h,l,th),th)};
