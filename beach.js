// BEACH: three 6-hole obstacle courses on an invented beach and boardwalk (v1.43). All made up.
//   Boardwalk Beach (Rec): short holes, one or two obstacles, wide gaps.
//   Breakwater Beach (Advanced): longer, narrower gaps, a pier to throw under, a turnstile and sliding screens.
//   Riptide Gauntlet (Champion): long, narrow and busy, with moving obstacles on most holes.
// Obstacles use the Steelworks wall format {x,z,w,d,a,h,k} (see steel.js). New kinds here:
//   drift: driftwood screen. tower: lifeguard tower. buoy: round marker buoy (w = radius). pier: a deck on legs,
//   o.b = how high its underside is, so you can throw under it.
// Moving walls carry o.mv: {k:'swing', hx,hz hinge, amp radians, p seconds} a gate on a hinge;
//   {k:'spin', p} a turnstile; {k:'slide', amp ft, p, ax/az direction}. They move on MVT, the hole clock.
// Hoops: h.hoops [{x,z,y,r,a}] = centre, height of the centre above the ground, radius, facing (0 = faces the tee).
//   Fly through one for a bonus star. Stars never change your score; each course keeps your best star count.
let MVT=0,WALLT=0; // MVT: seconds on the hole clock. WALLT: the time fly() is checking walls at.
const mvNow=()=>typeof mode!='undefined'&&mode=='fly'&&shot?.t0!=null?shot.t0+clock:MVT;
// where a moving wall is at time t
const wallPose=(o,t)=>{const m=o.mv;if(!m)return o;const w=2*Math.PI*t/m.p+(m.ph||0);
 if(m.k=='spin')return{...o,a:o.a+w};
 if(m.k=='slide'){const s=Math.sin(w)*m.amp;return{...o,x:o.x+s*(m.ax??1),z:o.z+s*(m.az??0)}}
 const a=o.a+m.amp*(.5-.5*Math.cos(w));return{...o,a,x:m.hx+Math.cos(a)*o.w,z:m.hz+Math.sin(a)*o.w}};
const drift=(x1,z1,x2,z2,h=9)=>seg(x1,z1,x2,z2,h,'drift',1),
 tower=(x1,z1,x2,z2,h=16)=>seg(x1,z1,x2,z2,h,'tower',6),
 buoy=(x,z,r=2.6,h=8)=>({x,z,w:r,d:r,a:0,h,k:'buoy'}),
 pier=(z,w,deep,b=8,top=28)=>({x:0,z,w,d:deep/2,a:0,h:top-b,b,k:'pier'}),
 gate=(hx,hz,len,amp,p,ph=0,h=10)=>({x:hx+len/2,z:hz,w:len/2,d:.8,a:0,h,k:'drift',mv:{k:'swing',hx,hz,amp,p,ph}}),
 turnst=(x,z,len,p,ph=0,h=12)=>[0,Math.PI/2].map(a=>({x,z,w:len/2,d:.9,a,h,k:'drift',mv:{k:'spin',p,ph}})),
 slider=(x,z,len,amp,p,ph=0,h=10)=>({x,z,w:len/2,d:.9,a:0,h,k:'drift',mv:{k:'slide',amp,p,ph}}),
 hoop=(x,z,y=7,r=6,a=0)=>({x,z,y,r,a});
const BH=(name,say,len,par,bo,walls,hoops,o={})=>({name,say,len,par,bo,walls,hoops,bend:0,w:34,ob:105,mid:[],pond:[],wind:5,hk:0,dens:1,beach:1,...o});
const BEACH1=[
 BH('Low Tide','Fly the hoop, then thread the gap in the driftwood',170,3,0,[drift(-58,95,-12,95,8),drift(12,95,58,95,8)],[hoop(0,58)]),
 BH('Buoy Line','Three buoys on the line. Bend it past them',200,3,18,[buoy(1,70),buoy(11,122),buoy(4,165)],[hoop(-14,112,8)]),
 BH('Lifeguard Stand','The tower blocks the straight line. Go round it',190,3,-28,[tower(-24,104,0,104)],[hoop(16,98,9)]),
 BH('Surf Rack','Bank it off the surfboard rack into the cove',150,3,58,[bank(-26,128,T0,[58,150]),drift(12,52,24,150,12)],[hoop(-13,64,9,6,-.2)],{at:[-26,128]}),
 BH('Swing Gate','Time it: the gate swings open and shut',210,3,0,[drift(-60,112,-10,112,10),drift(10,112,60,112,10),gate(-10,112,20,1.25,3.2)],[hoop(0,152,6)]),
 BH('Boardwalk','Down the boardwalk between the low rails',250,3,0,[drift(-24,40,-24,212,5),drift(24,40,24,212,5)],[hoop(0,80,6),hoop(0,172,6)],{w:22})];
const BEACH2=[
 BH('The Jetty','A 16 ft gap, then a buoy guarding the basket',280,3,0,[drift(-72,140,-8,140,12),drift(8,140,72,140,12),buoy(0,194,2.6,9)],[hoop(0,98,7,5),hoop(-13,232,8,5)]),
 BH('Riptide','The sea is right. The tower and a sliding screen are in the way',310,3,-45,[tower(-22,170,4,170),slider(-4,242,26,24,4)],[hoop(18,150,9,5)],{pond:[[96,160,44,190]]}),
 BH('Under the Pier','Keep it low under the pier (a roller works), or loft it over the deck',240,3,0,[pier(140,64,30)],[hoop(0,112,4.4,3.4)]),
 BH('Turnstile','Time your throw past the turning arms',300,3,0,[...turnst(0,160,40,5)],[hoop(-22,222,8,5)]),
 BH('Buoy Bend','The buoys block the straight line. Go left of them and turn right',270,3,50,[buoy(11,60),buoy(20,110),buoy(30,160),buoy(39,210)],[hoop(-6,160,8,5)]),
 BH('Breakwater','Par 4. Through the gap in the breakwater, then past the gate',380,4,0,[drift(-80,200,-12,200,12),drift(12,200,80,200,12),gate(-12,200,24,1.2,3.6),buoy(-12,330),buoy(14,346)],[hoop(0,150,8,5),hoop(0,262,7,5)],{pond:[[94,200,40,240]]})];
const BEACH3=[
 BH('Pier Run','Under the pier, then a 16 ft gap',340,3,0,[pier(120,70,28),drift(-80,262,-8,262,12),drift(8,262,80,262,12)],[hoop(0,98,4.4,3.4),hoop(0,296,6,4.5)]),
 BH('Slalom','Five buoys, sea down the left',380,3,0,[buoy(-14,80),buoy(14,140),buoy(-14,200),buoy(14,260),buoy(-10,320)],[hoop(20,110,8,4.5),hoop(-20,230,8,4.5)],{pond:[[-88,190,40,230]],w:28}),
 BH('Twin Turnstiles','Two turning gates, out of step',320,3,0,[...turnst(-12,120,34,4.4),...turnst(12,222,34,3.6,1.3)],[hoop(0,170,8,4.5)]),
 BH('Bank Shot','The tower wall hides the basket. Bank it in',230,3,70,[bank(-30,140,T0,[70,230],22),tower(24,60,40,214,20)],[hoop(-16,76,9,5,-.2)],{at:[-30,140]}),
 BH('Sliding Doors','Two gaps, each with a sliding door',360,3,0,[drift(-80,130,-10,130,12),drift(10,130,80,130,12),slider(0,130,20,14,3.4),drift(-80,250,-10,250,12),drift(10,250,80,250,12),slider(0,250,20,14,3,1.6)],[hoop(0,190,7,4.5)]),
 BH('Last Wave','Par 4. Pier, gate, buoys and the sea on the left',480,4,-30,[pier(140,70,26),drift(-80,300,-10,300,12),drift(10,300,80,300,12),gate(-10,300,20,1.2,3.4),buoy(-42,440),buoy(-14,452)],[hoop(0,118,4.4,3.4),hoop(0,340,7,4.5),hoop(-30,420,8,4.5)],{pond:[[-96,250,42,300]]})];
// ---------- hoops: which ones a flight passed through (path points are [x, y, z, roll])
function hoopPass(h,path){const out=[];(h.hoops||[]).forEach((o,i)=>{const nx=Math.sin(o.a||0),nz=Math.cos(o.a||0),gy=elev(h,o.x,o.z);
 for(let j=1;j<path.length;j++){const p=path[j-1],q=path[j],dp=(p[0]-o.x)*nx+(p[2]-o.z)*nz,dq=(q[0]-o.x)*nx+(q[2]-o.z)*nz;if(dp<0==dq<0)continue;
  const u=dp/((dp-dq)||1e-9),x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u,z=p[2]+(q[2]-p[2])*u,lat=(x-o.x)*nz-(z-o.z)*nx,up=y-gy-o.y;
  if(lat*lat+up*up<o.r*o.r){out.push(i);break}}});return out}
// every flight on a beach hole: start the wall clock at the release, and note the hoops it went through
{const f0=fly;fly=function(h,l,th){if(!h.beach&&!h.trn)return f0(h,l,th);const t0=th.t0??MVT,o=f0(h,l,{...th,t0});o.t0=t0;if(!th.q&&!th.putt)o.hoops=hoopPass(h,o.path);return o}}
// stars: count each hoop once per player per hole
const starBest=c=>'stars'+c;
function hoopScore(){if(!shot?.hoops?.length||!R||lab||mode=='home')return;const s=R.st?.[R.cur];if(!s)return;s.hp=s.hp||[];const nw=shot.hoops.filter(i=>!s.hp.includes(i));if(!nw.length)return;
 s.hp.push(...nw);R.stars=R.stars||{};R.stars[R.cur]=(R.stars[R.cur]||0)+nw.length;const p=P(R.cur),tot=R.stars[R.cur],all=course(R.course).holes.reduce((a,h)=>a+(h.hoops?.length||0),0);
 if(!R.prac&&p?.st){const k=starBest(R.course);p.st[k]=Math.max(p.st[k]||0,tot)}snd('chains');tip(nw.length>1?`${nw.length} hoops!`:'Through the hoop!',`⭐ ${tot} of ${all} stars this round.`)}
addEventListener('DOMContentLoaded',()=>{const l0=landed;landed=function(...a){try{hoopScore()}catch(e){}return l0.apply(this,a)}});
// ---------- drawing a hoop in the throw view: a gold ring on a post. Grey once you have it on this hole.
function drawHoop(g,V,h,o,got){const gy=elev(h,o.x,o.z),ux=Math.cos(o.a||0),uz=-Math.sin(o.a||0),P=[];for(let i=0;i<=28;i++){const t=i/28*Math.PI*2,p=V.p(o.x+ux*o.r*Math.cos(t),gy+o.y+o.r*Math.sin(t),o.z+uz*o.r*Math.cos(t));if(!p)return;P.push(p)}
 const b=V.p(o.x,gy,o.z),m=V.p(o.x,gy+o.y-o.r,o.z);if(!b||!m)return;const k=Math.max(1,b[2]);g.save();g.lineCap='round';
 g.strokeStyle=PAL.ink;g.lineWidth=k*.9+2;g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(m[0],m[1]);g.stroke();g.strokeStyle=got?'#b9b2a6':'#e8e0d0';g.lineWidth=k*.5+1;g.stroke();
 g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle=PAL.ink;g.lineWidth=k*1.3+3;g.stroke();g.strokeStyle=got?'#a89f92':'#ffc928';g.lineWidth=k*.85+1.5;g.stroke();
 if(!got&&k>1.2){g.font=`700 ${clamp(k*5,11,22)}px Poppins,sans-serif`;g.textAlign='center';say(g,'⭐',m[0],m[1]-o.r*2*k-4,'#ffc928')}g.restore()}
// the hoops this player already has on this hole
const hoopGot=()=>(typeof R=='object'&&R?.st?.[R.cur]?.hp)||[];
