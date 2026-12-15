// HAZARD: trouble on every hole. Placed from the hole's own seed, so everyone plays the same layout.
// Fairway trees to shape around, bushes that eat low throws (t.b), sand traps (h.sand) that stop the disc dead and cost power, and lakes on some holes.
// The Moon gets stone oaks, rock piles, dust pits and glowing pools. The Steelworks gets barrels, slag and sludge.
const SANDP=.82; // power you keep when throwing out of sand
const inSand=(h,x,z)=>!!h.sand&&h.sand.some(p=>((x-mid(h,p[1])-p[0])/p[2])**2+((z-p[1])/p[3])**2<1);
// runs before the hole's own trees: lakes and sand
function dressGround(h,seed){h.sand=[];h.cas=[];if(h.range||h.isl||h.real||h.sea||h.beach)return;const r=n=>hash(seed*3.77+n*5.91+h.len*.013),L=h.len,tee0=h===HOLES[0],tz=TEES.map(t=>teeZ(h,t.f)),
 // straight legs a good shot needs kept dry: tee to bank panel to basket
 leg=h.at?[[0,0],h.at,[h.bo||0,L]]:null,nearLeg=(x,z,d)=>leg&&leg.slice(1).some((b,i)=>{const a=leg[i],dx=b[0]-a[0],dz=b[1]-a[1],u=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(a[0]+dx*u-x,a[1]+dz*u-z)<d}),
 free=(x,z,rx,rz)=>{const X=mid(h,z)+x;return tz.every(t=>Math.hypot(X-mid(h,t),z-t)>Math.max(rx,rz)+26)&&!nearLeg(X,z,Math.max(rx,rz)+9)&&!h.pond.some(p=>Math.abs(p[0]-x)<p[2]+rx+6&&Math.abs(p[1]-z)<p[3]+rz+6)&&!(h.lz||[]).some(o=>Math.hypot((X-o[0])/(o[2]+rx),(z-o[1])/(o[3]+rz))<1)&&!(h.obz||[]).some(o=>X>o[0]-rx&&X<o[1]+rx&&z>o[2]-rz&&z<o[3]+rz)&&!(h.walls||[]).some(o=>Math.hypot(o.x-X,o.z-z)<o.w+rx)&&!h.sand.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+rx+8)},
 river=h.polys&&[.3,.5,.7,.9].some(u=>[-1,1].some(q=>[50,90].some(d=>feature(h,mid0(h,L*u)+q*d,L*u)=='river')));
 if(!h.pond.length&&!river&&!tee0&&L>225&&r(1)<.5)for(let k=0;k<5;k++){const s=r(2+k)<.5?-1:1,g=r(9+k)<.45,rx=24+16*r(16+k),rz=20+14*r(23+k),x=g?s*(rx+22+8*r(30+k))+(h.bo||0):s*(h.w*.35+rx),z=g?L-18+26*r(37+k):L*(.45+.3*r(44+k));if(free(x,z,rx,rz)){h.pond=[...h.pond,[x,z,rx,rz]];break}}
 const add=(n,f)=>{for(let k=0;k<6;k++){const[x,z,rx,rz]=f(n+k*3.3);if(free(x,z,rx,rz)){h.sand.push([x,z,rx,rz]);return}}};
 if(!tee0)add(50,n=>{const a=r(n)*6.28,d=27+11*r(n+1);return[(h.bo||0)+Math.sin(a)*d,L-Math.cos(a)*d*(Math.cos(a)<0?.8:1),8+6*r(n+2),7+5*r(n+.5)]});
 if(L>240)add(80,n=>[(r(n)-.5)*h.w*1.1,Math.min(L-85,210+130*r(n+1)),10+7*r(n+2),11+8*r(n+.5)]);
 for(let z=520;z<L-120;z+=270)add(110+z,n=>[(r(n)-.5)*h.w*1.2,z+60*r(n+1),11+8*r(n+2),12+8*r(n+.5)]);
 // puddles: small, in the fairway, on some holes
 if(!h.ind&&!tee0&&L>210&&r(200)<.42){const keep=h.sand.slice();add(210,n=>[(r(n)-.5)*h.w*1.3,90+(L-150)*r(n+1),7+4*r(n+2),6+4*r(n+.5)]);h.cas=h.sand.filter(q=>!keep.includes(q));h.sand=keep}}
// runs with the hole's trees: extra trees and bushes
function dressTrees(h,seed){if(h.range||h.isl||h.sea||h.beach)return;const r=n=>hash(seed*6.13+n*2.71+h.len*.017),L=h.len,tee0=h===HOLES[0],bx=mid(h,L)+(h.bo||0),tz=TEES.map(t=>teeZ(h,t.f)),
 ok=(x,z,m,b)=>tz.every(t=>Math.hypot(x-mid(h,t),z-t)>(b?17:48))&&Math.hypot(x-bx,z-L)>m&&!(tee0&&Math.hypot(x-bx,z-L)<75)&&!h.pond.some(p=>((x-mid(h,p[1])-p[0])/(p[2]+4))**2+((z-p[1])/(p[3]+4))**2<1)&&!inSand(h,x,z)&&!inCas(h,x,z)&&!(h.lz||[]).some(o=>((x-o[0])/(o[2]+6))**2+((z-o[1])/(o[3]+8))**2<1)&&!(h.obz||[]).some(o=>x>o[0]-4&&x<o[1]+4&&z>o[2]-4&&z<o[3]+4)&&!(h.walls||[]).some(o=>{const c=Math.cos(o.a),s=Math.sin(o.a),X=x-o.x,Z=z-o.z;return o.k=='silo'||o.k=='rock'||o.k=='hay'?Math.hypot(X,Z)<o.w+6:Math.abs(X*c+Z*s)<o.w+6&&Math.abs(Z*c-X*s)<o.d+6})&&!h.trees.some(t=>Math.hypot(t.x-x,t.z-z)<(b||t.b?5:12))&&(b||!feature(h,x,z)),
 put=(x,z,s,k,m)=>{if(ok(x,z,m))h.trees.push({x,z,s,k,hz:1})},bush=(x,z,s)=>{if(ok(x,z,13,1))h.trees.push({x,z,s,k:1,b:1})},kind=q=>q<.45?0:1;
 if(h.ind!=1){ // trees: one near the middle, the rest working both sides of the fairway, two guarding the green
  // line blockers: stand on the straight line from the tee to where a plain throw wants to go, so you have to shape it, go under or go over
  if(L>130&&!h.lg&&!h.at){const tz_=L>430?Math.min(400,L-60):L,tx=L>430?mid(h,tz_):bx,n=h.fir?1:L>300?3:L>190?2:1;for(let i=0;i<n;i++){const u=(i+1)/(n+1)+(r(i+1)-.5)*.1,m=h.fir?2:h.w<27?2:i==1&&n>2?2:3,c=tx*u+(i?(i%2?-1:1)*(r(i+4)<.5?1:-1)*h.w*.22:(r(i+5)-.5)*5),q=r(i+13);for(let j=0;j<m;j++)put(c+(j-(m-1)/2)*(13.2+1.5*r(i*5+j+20)),tz_*u+(r(i*5+j+40)-.5)*9,1.1+.3*r(i*5+j+60),q<.25?0:1,42)}}
  const st=h.lg?150:h.fir?190:h.moon==1?170:78;for(let z=h.lg?250:95,n=0;z<L-48;z+=st,n++){const s=(n+(seed|0))%2?1:-1;put(mid(h,z)+s*(h.w*(.28+.5*r(n*4+10))),z+30*r(n*4+11),.95+.3*r(n*4+12),kind(r(n*4+13)),40)}
  for(let n=0;n<(h.moon?4:2);n++){const a=(r(n+70)-.5)*2.6,d=24+20*r(n+75);put(bx+Math.sin(a)*d,L-Math.cos(a)*d,.9+.2*r(n+80),h.moon?1:kind(r(n+85)),21)}}
 // bushes: fairway edges, some in the way, a few by the basket
 for(let z=70,n=0;z<L-20;z+=h.ind==1?34:26,n++){const q=r(n*3+100),s=q<.5?-1:1;bush(mid(h,z)+s*h.w*(r(n*3+101)<.3?.1+.5*r(n*3+102):.75+.5*r(n*3+102)),z+20*r(n*3+103),.85+.5*q)}
 for(let n=0;n<4;n++){const a=r(n+300)*6.28,d=15+16*r(n+310);bush(bx+Math.sin(a)*d,L-Math.cos(a)*d,.8+.4*r(n+320))}}
// ---- pictures. Same 200x340 canvas as the trees, sitting on the bottom edge.
const BUSH=[];function paintBush(){for(let k=0;k<3;k++){BUSH[k]=[];for(let z=0;z<3;z++){const[c,g]=mk(200,340),C=v=>css(mx(rgb(v),rgb(k==2?0x85858f:0xe0a878),[0,.2,.42][z]));g.lineJoin='round';g.lineWidth=7;g.strokeStyle=C(0x1a1a2e);
 if(k==1)for(const[x,y,w,v]of[[18,232,66,0x2f6fb0],[112,232,66,0xd87a2e],[64,232,70,0xc23a30]]){g.beginPath();g.roundRect(x,y,w,102,9);g.stroke();g.fillStyle=C(v);g.fill();g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+9,y+6,9,90);g.fillStyle='rgba(20,10,30,.35)';for(const d of[28,64])g.fillRect(x,y+d,w,6)}
 else{const B=k?[[46,296,40],[150,298,38],[98,282,54]]:[[40,290,38],[160,292,36],[72,262,42],[130,264,42],[100,294,46]];for(const[x,y,q]of B){g.beginPath();g.ellipse(x,y,q,q*(k?.8:.95),0,0,7);g.stroke()}for(const[x,y,q]of B){const G=g.createRadialGradient(x-q*.35,y-q*.45,q*.1,x,y,q*1.05);G.addColorStop(0,C(k?0xe4e4ec:0x8fd055));G.addColorStop(.5,C(k?0x9a9aa6:0x3f9a48));G.addColorStop(1,C(k?0x4a4a58:0x17604a));g.fillStyle=G;g.beginPath();g.ellipse(x,y,q,q*(k?.8:.95),0,0,7);g.fill()}if(!k)for(let i=0;i<26;i++)dab(g,24+hash(i*3)*152,238+hash(i*7)*84,4,3,hash(i)*3,C(i%5?i%2?0xa9dc62:0x1f6f48:0xff7ab0))}
 BUSH[k][z]=c}}}
// which picture a tree uses, and how many feet tall 330 of its pixels are
// PICNIC: two people on a checkered blanket with a basket. Drawn on the same 200x340 canvas as trees and bushes,
// in the same ink-outline style, with 3 shades for distance like the bushes. One fairway bush per hole becomes a picnic.
const PICNIC=[];function paintPicnic(){if(PICNIC.length)return;for(let z=0;z<3;z++){const[c,g]=mk(200,340),fade=[0,.18,.36][z],C=v=>css(mx(rgb(v),rgb(0xe0a878),fade)),ink=C(0x1a1a2e);g.lineJoin='round';g.lineCap='round';
 // blanket in perspective
 const bl=[[18,334],[182,334],[160,292],[40,292]];g.fillStyle=C(0xf6f1e6);g.strokeStyle=ink;g.lineWidth=6;g.beginPath();bl.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke();
 g.save();g.clip();g.fillStyle=C(0xe23a3a);for(let r=0;r<4;r++)for(let k=0;k<8;k++)if((r+k)%2==0){const y0=292+r*10.5,y1=y0+10.5,w0=(120+(y0-292)/42*44)/8,w1=(120+(y1-292)/42*44)/8,x0=40-(y0-292)/42*22,x1=40-(y1-292)/42*22;g.beginPath();g.moveTo(x0+k*w0,y0);g.lineTo(x0+(k+1)*w0,y0);g.lineTo(x1+(k+1)*w1,y1);g.lineTo(x1+k*w1,y1);g.fill()}g.restore();
 g.strokeStyle=ink;g.lineWidth=6;g.beginPath();bl.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.stroke();
 // a seated person: legs out on the blanket, torso, arms, head, hair
 const person=(x,shirt,pants,skin,hair,hat,face)=>{g.lineWidth=6;g.strokeStyle=ink;
  g.fillStyle=C(pants);g.beginPath();g.roundRect(x-4+face*2,300,30*face,13,6);g.fill();g.stroke();g.beginPath();g.ellipse(x+31*face,307,6,7,0,0,7);g.fillStyle=C(0x3a2a22);g.fill();g.stroke();
  g.fillStyle=C(shirt);g.beginPath();g.roundRect(x-13,254,26,52,11);g.fill();g.stroke();
  g.fillStyle=C(skin);g.beginPath();g.arc(x,238,15,0,7);g.fill();g.stroke();
  g.fillStyle=C(hair);g.beginPath();g.arc(x,234,15,Math.PI*1.05,Math.PI*1.95);g.lineTo(x+15*face*-1,238);g.closePath();g.fill();g.stroke();
  if(hat){g.fillStyle=C(0xf2d16b);g.beginPath();g.ellipse(x,226,23,6,0,0,7);g.fill();g.stroke();g.beginPath();g.roundRect(x-11,212,22,14,6);g.fill();g.stroke()}
  g.fillStyle=ink;g.beginPath();g.arc(x+6*face,238,2.2,0,7);g.fill();
  g.strokeStyle=C(skin);g.lineWidth=7;g.beginPath();g.moveTo(x+9*face,266);g.lineTo(x+24*face,282);g.stroke();g.strokeStyle=ink;g.lineWidth=2.5;g.stroke()};
 person(66,0x2f6fe0,0x3b3b55,0xf0c39a,0x6a3b1f,0,1);person(134,0xff8a2e,0x2a6a3a,0x8a5a3a,0x1a1a1a,1,-1);
 // basket between them, with a baguette
 g.lineWidth=6;g.strokeStyle=ink;g.fillStyle=C(0xc98a3c);g.beginPath();g.roundRect(86,286,28,20,5);g.fill();g.stroke();g.beginPath();g.arc(100,288,11,Math.PI,0);g.stroke();g.fillStyle=C(0xe9b765);g.beginPath();g.ellipse(106,282,4,11,.5,0,7);g.fill();g.lineWidth=3;g.stroke();
 PICNIC[z]=c}}
// one picnic per hole: the fairway bush nearest the middle of the fairway, away from tee and basket
function picnicPlace(h){if(h.sea||h.beach||h.range||h.moon||h.isl||h.yd||!h.trees)return;const L=h.len,B=h.trees.slice(0,h.nHit).filter(t=>t.b&&t.z>L*.22&&t.z<L*.85);if(!B.length)return;
 const t=B.map(t=>[Math.abs(t.x-mid(h,t.z))-h.w,t]).sort((a,b)=>a[0]-b[0])[0];if(t[0]>30)return;t[1].pic=1;t[1].s=1;h.pic=t[1]}
const treeArt=(h,t)=>t.fm?(paintFarmer(),t.dir<0?FARMERL:FARMER):t.pic?(paintPicnic(),PICNIC):(h.sea||h.beach)&&!t.b?(paintPalms(),PALMS):t.b?BUSH[h.ind==1?1:h.moon?2:0]:t.f?FIRS:h.moon?OAKS:(h.ind==1?INDS:TREES)[t.k],treeFt=t=>t.fm?26:t.pic?24:t.b?17*t.s:t.f?112:(t.k?32:36)*t.s;
