// FX: small ink-style effects where the disc touches down (v1.43). Subtle and quick, about half a second.
// Read from the finished flight path, so the physics are untouched:
//   a touchdown (high in the air, then at the ground), the final stop, and a sudden stop near a tree (falling leaves).
// Surfaces: grass (blade flicks), dust (roads, moon, farm yard), sand (beach, bunkers), water (rings).
// Sounds come from the game's synth in snd() (thud, crunch, splash, leaves); the final stop keeps its usual 'land' thud.
const FXT=.5,FXL=.9; // effect length; leaves fall a little longer
const fxSurf=(h,x,z)=>{const o=isOB(h,x,z);if(o=='pond'||o=='river')return'water';if(h.beach||inSand(h,x,z))return'sand';if(h.moon||(typeof inCas=='function'&&inCas(h,x,z))||h.polys&&feature(h,x,z)=='road')return'dust';return'grass'};
function fxOf(s){if(s.fx)return s.fx;const P=s.path||[],h=s.h,E=[];if(!P.length||!h)return s.fx=E;const up=i=>P[i][1]-elev(h,P[i][0],P[i][2]),bk=new Set((s.bk||[]).map(b=>b[0]));
 let hi=0,lastT=-99;const add=(i,k)=>{if(i-lastT<6&&k!='tree')return;lastT=i;const p=P[i];E.push({i,k,x:p[0],y:k=='tree'?p[1]:elev(h,p[0],p[2]),z:p[2]})};
 for(let i=1;i<P.length;i++){const u=up(i);if(u>.8)hi=1;else if(hi&&u<.35){hi=0;if(i<P.length-4)add(i,fxSurf(h,P[i][0],P[i][2]))}
  if(i>1&&u>1.2&&![...bk].some(b=>Math.abs(b-i)<4)){const v0=Math.hypot(P[i-1][0]-P[i-2][0],P[i-1][2]-P[i-2][2]),v1=Math.hypot(P[i][0]-P[i-1][0],P[i][2]-P[i-1][2]);if(v0>.4&&v1<v0*.45&&(h.trees||[]).some(t=>!t.pic&&Math.hypot(t.x-P[i][0],t.z-P[i][2])<14))add(i,'tree')}}
 if(!s.made){const L=P.length-1;add(L,fxSurf(h,P[L][0],P[L][2]));E[E.length-1].end=1}
 return s.fx=E}
// a few world points around the spot, projected; each effect is drawn from them
function fxDraw(g,V,s,t){if(!s.path||t<WIND)return;const E=fxOf(s);if(!E.length)return;g.save();g.lineCap='round';
 for(const e of E){const age=t-(WIND+e.i/60),len=e.k=='tree'?FXL:FXT;if(age<0||age>len)continue;const u=age/len,a=V.p(e.x,e.y,e.z);if(!a)continue;const px=clamp(a[2]*.22,1,5),fade=1-u*u;g.globalAlpha=fade;
  const P=(dx,dy,dz)=>V.p(e.x+dx,e.y+dy,e.z+dz),R=j=>hash(e.i*13.1+j*7.7);
  if(e.k=='grass')for(let j=0;j<6;j++){const ang=R(j)*6.28,d=.4+R(j+9)*1.1*u,b=P(Math.cos(ang)*d,0,Math.sin(ang)*d),q=P(Math.cos(ang)*(d+.5),.5+1.4*Math.sin(Math.PI*Math.min(1,u*1.6))*R(j+3),Math.sin(ang)*(d+.5));if(!b||!q)continue;for(const[w,c]of[[px*1.1,PAL.ink],[px*.55,'#7cc24a']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(q[0],q[1]);g.stroke()}}
  else if(e.k=='dust'||e.k=='sand')for(let j=0;j<(e.k=='sand'?7:5);j++){const ang=R(j)*6.28,d=(.3+R(j+5)*1.6)*Math.sqrt(u)*(e.k=='sand'?1.3:1),hy=e.k=='sand'?1.2*Math.sin(Math.PI*u)*R(j+2):.25+u*.8,q=P(Math.cos(ang)*d,hy,Math.sin(ang)*d);if(!q)continue;const r=e.k=='sand'?px*.7:px*(1.1+u*2.2);g.fillStyle=e.k=='sand'?'#e8cf8e':h2dust(s.h);g.strokeStyle=PAL.ink;g.lineWidth=Math.max(.6,px*.3);g.beginPath();g.arc(q[0],q[1],r,0,7);g.fill();if(e.k=='sand'||u<.5)g.stroke()}
  else if(e.k=='water')for(const[k0,c]of[[0,'rgba(255,255,255,.95)'],[.25,'rgba(200,232,255,.85)']]){const v=u-k0;if(v<0)continue;const r=.6+v*3.2,L=[];for(let j=0;j<=20;j++){const q=P(Math.cos(j/20*6.28)*r,.05,Math.sin(j/20*6.28)*r);if(q)L.push(q)}if(L.length<6)continue;g.lineWidth=Math.max(1,px*.5);g.strokeStyle=c;g.beginPath();L.forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
  else if(e.k=='tree')for(let j=0;j<5;j++){const dx=(R(j)-.5)*2.4+Math.sin(u*6+j)*.5,dz=(R(j+4)-.5)*1.5,q=P(dx,Math.max(.2,(R(j+8)-.2)*1.5-u*u*Math.max(2,e.y-elev(s.h,e.x,e.z))),dz);if(!q)continue;g.save();g.translate(q[0],q[1]);g.rotate(u*5+j);g.fillStyle=j%2?'#5aa84a':'#8ccf5a';g.strokeStyle=PAL.ink;g.lineWidth=Math.max(.6,px*.3);g.beginPath();g.ellipse(0,0,px*2,px*.9,0,0,7);g.fill();g.stroke();g.restore()}}
 g.restore()}
const h2dust=h=>h.moon?'#b8b4c4':'#cdb48a';
// sounds as each effect starts (live throws only). The final stop already makes the 'land' thud, so only water and sand add to it.
function fxCue(s,clock){const E=fxOf(s);s.fxp=s.fxp||0;while(s.fxp<E.length&&clock>=WIND+E[s.fxp].i/60){const e=E[s.fxp++];if(e.end&&(e.k=='grass'||e.k=='dust'))continue;snd({grass:'thud',dust:'thud',sand:'crunch',water:'splash',tree:'leaves'}[e.k])}}
