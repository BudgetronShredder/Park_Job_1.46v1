// ISLE: Palm Isles, 9 island holes in open sea, all par 4s and 5s.
// Every hole is a chain of islands: tee island, one or two landing islands, then the green island.
// Water is everywhere else: +1 and play from the drop zone on the island you threw from.
// Island shapes are organic, not circles: kidneys, crescents, long sandbars, stars, blobs and small island chains.
// Speed: island outlines are built once at load (36 points each), point-in-island tests check a bounding box first,
// and the palms are ordinary trees, so nothing new runs per frame.
const ISLE=(()=>{
 const PI2=Math.PI*2,rnd=s=>hash(s*12.9898+.31);
 // an island outline in hole coords (x right, z down the hole). rx, rz in feet, rot in radians.
 const shape=(t,cx,cz,rx,rz,rot,sd)=>{const P=[],c=Math.cos(rot),s=Math.sin(rot),ph=[rnd(sd)*PI2,rnd(sd+1)*PI2,rnd(sd+2)*PI2],N=36;
  for(let i=0;i<N;i++){const a=i/N*PI2;let r=1+.13*Math.sin(2*a+ph[0])+.09*Math.sin(3*a+ph[1])+.05*Math.sin(5*a+ph[2]);
   if(t=='kidney')r*=1-.38*Math.max(0,Math.cos(a-ph[0]))**3;
   else if(t=='star')r*=1+.22*Math.cos(5*a+ph[1]);
   else if(t=='crescent'){const d=Math.cos(a-Math.PI/2);r*=d>0?Math.max(.42,1-.9*d**2):1}
   else if(t=='bar')r*=1+.08*Math.sin(7*a+ph[2]);
   const x=Math.cos(a)*rx*r,z=Math.sin(a)*rz*r;P.push([cx+x*c-z*s,cz+x*s+z*c])}return P};
 const box=a=>[Math.min(...a.map(p=>p[0])),Math.max(...a.map(p=>p[0])),Math.min(...a.map(p=>p[1])),Math.max(...a.map(p=>p[1]))];
 // [type, x, z, rx, rz, rot]. First is the tee island (tee at 0,0), last holds the basket (at 0,len).
 const D=[
  [4,430,'Welcome Ashore','Carry the reef to a kidney-shaped island, then pitch to the green',[['blob',0,10,50,40,0],['kidney',-35,265,75,58,.4],['blob',0,430,58,50,0]]],
  [5,650,'Sandbar Run','A long sandbar angles across the line. Land on its far end for a short third',[['blob',0,10,48,38,0],['bar',45,300,125,34,.55],['crescent',-40,490,62,56,-.3],['star',0,650,55,52,0]]],
  [4,390,'Starfish','Hit the starfish island, then thread the green between the palms',[['blob',0,8,44,36,0],['star',38,235,66,62,.2],['crescent',0,390,56,52,3.14]]],
  [5,710,'Stepping Stones','Three little islets in the middle. Pick one and commit',[['blob',0,10,50,40,0],['blob',-55,290,78,56,.2],['blob',-10,470,34,30,0],['blob',45,500,30,26,0],['blob',15,535,32,28,0],['kidney',0,710,62,55,-.6]]],
  [4,460,'Half Moon','A crescent landing. The inside of the curve leaves the shortest carry',[['blob',0,10,46,38,0],['crescent',65,265,80,64,.9],['bar',0,460,82,40,-.35]]],
  [4,410,'Hook Bay','Big dogleg left over open water. Cut it if you dare',[['blob',0,10,48,40,0],['kidney',-95,250,72,60,1.1],['blob',-10,410,52,48,0]]],
  [5,680,'The Long Haul','Star, then a sandbar, then a crescent green. Three good throws',[['blob',0,10,48,40,0],['star',0,300,72,68,.5],['bar',-55,480,95,34,1],['crescent',0,680,58,55,.2]]],
  [4,440,'Island Hopper','Two small islands side by side. The left one is safer, the right one is closer',[['blob',0,10,46,38,0],['blob',-60,255,44,40,0],['star',60,285,40,38,.3],['kidney',0,440,60,54,2.6]]],
  [5,730,'Paradise Finish','One last carry over the deep blue to a big green island with a beach',[['blob',0,10,52,42,0],['kidney',55,300,80,62,-.4],['blob',-45,520,48,40,.3],['blob',0,730,74,62,0]]]];
 const H=D.map(([par,len,name,say,L],i)=>{
  const isles=L.map((q,j)=>{const a=shape(...q,40+i*11+j);return{a,b:box(a),c:[q[1],q[2]],tee:j==0,green:j==L.length-1}});
  // drop zones: on each island, 12 ft inside its edge on the side facing the next island
  isles.forEach((p,j)=>{const n=isles.find((q,k)=>k>j&&!q.tee)||p,dx=n.c[0]-p.c[0],dz=n.c[1]-p.c[1],d=Math.hypot(dx,dz)||1;let x=p.c[0],z=p.c[1];if(p.green){p.dz=[0,len-22];return}for(let k=0;k<400&&inPoly(p.a,x+dx/d*2,z+dz/d*2);k++){x+=dx/d*2;z+=dz/d*2}p.dz=[x-dx/d*12,z-dz/d*12]});
  const cp=[[0,0]];for(const q of L.slice(1,-1)){if(q[2]>cp[cp.length-1][1]+30&&q[2]<len-30)cp.push([q[1],q[2]])}cp.push([0,len]);
  const h={len,ft:len,par,bend:0,cp,hd:0,w:40,ob:900,mid:[],pond:[],wind:9,seedk:700+i,dens:1,hk:0,el:[[0,0],[1,0]],low:-3,tl:0,sea:1,isles,name,say,real:1};
  // palms: a few per island, kept off the tee, the basket and the drop zones
  isles.forEach((p,j)=>{const n=p.green?4:p.tee?3:Math.max(2,Math.round((p.b[1]-p.b[0])*(p.b[3]-p.b[2])/2600));for(let k=0,m=0;k<40&&m<n;k++){const x=p.b[0]+rnd(i*97+j*13+k)*(p.b[1]-p.b[0]),z=p.b[2]+rnd(i*53+j*7+k+.5)*(p.b[3]-p.b[2]);
   if(!inPoly(p.a,x,z)||Math.hypot(x,z)<22||Math.hypot(x,z-len)<30||Math.hypot(x-p.dz[0],z-p.dz[1])<16)continue;let e=1e9;for(let v=0;v<p.a.length;v++)e=Math.min(e,Math.hypot(p.a[v][0]-x,p.a[v][1]-z));if(e<8)continue;h.mid.push([x-mid0(h,z),z]);m++}});
  return h});
 // the course map: holes laid out as an archipelago, 1 map pixel = 1 ft
 const M={sea:1,river:[],road:[],isles:[],isle:[]};let o=[0,0],th=0;const turn=[.62,.75,.55,.8,.6,.75,.62,.7,0];
 H.forEach((h,i)=>{const c=Math.cos(th),s=Math.sin(th),T=([x,z])=>[o[0]+z*s+x*c,o[1]-(z*c-x*s)];M.isle.push({p:[[0,0],...h.cp.slice(1,-1),[0,h.len]].map(T),ft:h.len,par:h.par});for(const p of h.isles)M.isles.push(p.a.map(T));
  const g=T([0,h.len]);th+=turn[i];o=[g[0]+Math.cos(th)*90,g[1]+Math.sin(th)*90]});
 return{H,M}})();
const onIsle=(h,x,z,m=0)=>{for(const p of h.isles){const b=p.b;if(x>b[0]-m&&x<b[1]+m&&z>b[2]-m&&z<b[3]+m&&inPoly(p.a,x,z))return p}return null};
// the island a lie is on (or the nearest one, for safety)
const isleOf=(h,l)=>onIsle(h,l.x,l.z)||h.isles.reduce((a,p)=>Math.hypot(p.c[0]-l.x,p.c[1]-l.z)<Math.hypot(a.c[0]-l.x,a.c[1]-l.z)?p:a);
// outline grown or shrunk by d feet, for the beach ring and the grass
const isleRing=(a,d)=>{let cx=0,cz=0;for(const p of a){cx+=p[0]/a.length;cz+=p[1]/a.length}return a.map(([x,z])=>{const r=Math.hypot(x-cx,z-cz)||1,k=Math.max(.2,(r+d)/r);return[cx+(x-cx)*k,cz+(z-cz)*k]})};
// palm art for the 3D view: three haze levels, same size as the other trees (200 x 340)
const PALMS=[];function paintPalms(){if(PALMS.length)return;const hz=rgb(0xe09a78);for(let z=0;z<3;z++){const[c,g]=mk(200,340),H=[0,.28,.55][z],C=v=>css(mx(rgb(v),hz,H));
 g.lineCap='round';g.strokeStyle=C(0x4a2c34);g.lineWidth=16;g.beginPath();g.moveTo(100,338);g.quadraticCurveTo(112,210,92,96);g.stroke();g.strokeStyle=C(0xa8743e);g.lineWidth=11;g.stroke();
 for(let i=0;i<7;i++){const a=-Math.PI+i*Math.PI/6,L=70+(i%2)*16,ex=92+Math.cos(a)*L,ey=96+Math.sin(a)*L*.5+26;g.fillStyle=C(i%2?0x2f9e4a:0x3fbf5a);g.strokeStyle=C(0x1d5a34);g.lineWidth=3;g.beginPath();g.moveTo(92,96);g.quadraticCurveTo((92+ex)/2,96+Math.sin(a)*L*.4-22,ex,ey);g.quadraticCurveTo((92+ex)/2,104+Math.sin(a)*L*.3,92,104);g.closePath();g.fill();g.stroke()}
 g.fillStyle=C(0x6b3f1d);for(const[x,y]of[[-7,8],[6,10],[0,16]]){g.beginPath();g.arc(92+x,96+y,6,0,7);g.fill()}PALMS.push(c)}}
MAPS.isle=ISLE.M;
