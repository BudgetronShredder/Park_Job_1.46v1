// CAMS: drone flyover before each hole, and the replay cameras.
const look=(V,x,y,z,k=1)=>{const dx=x-V.x,dz=z-V.z,d=Math.hypot(dx,dz);let a=Math.atan2(dx,dz)-V.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));V.yaw+=a*k;V.pit+=(clamp(Math.atan2(V.y-y,Math.max(d,1)),-.55,1.1)-V.pit)*k};
const droneT=h=>clamp(3.4+h.len/130,5,9.5);
// t runs 0..droneT. Lift off behind the tee, fly the fairway, then swing around the basket.
function droneCam(V,h,z0,t){const T=droneT(h),A=T-2.1,u=clamp(t/A,0,1),e=u*u*(3-2*u)*.65+u*.35,z=z0-32+(h.len-44-z0+32)*e,g=(x,z)=>elev(h,x,z);
 if(t<A){const x=mid(h,z)+6*Math.sin(t*.9),al=8+(h.fir?20:38+Math.min(30,h.len*.04))*smooth(0,.28,u)*(1-.72*smooth(.72,1,u));V.x=x;V.z=z;V.y=g(x,z)+al;const q=Math.min(h.len,z+95+60*(1-u)),lx=mid(h,q)+(h.bx-mid(h,q))*smooth(.75,1,u);V.yaw=Math.atan2(lx-x,q-z);V.pit=clamp(Math.atan2(V.y-g(lx,q)-3,Math.max(30,q-z)),-.2,.62)}
 else{const w=(t-A)/2.1,a=w*w*(3-2*w)*2.2,r=44-16*w,x=h.bx+Math.sin(a)*r*-1,zz=h.len-Math.cos(a)*r;V.x=x;V.z=zz;V.y=g(h.bx,h.len)+Math.max(g(x,zz)-g(h.bx,h.len),0)+19-8*w;V.yaw=Math.atan2(h.bx-x,h.len-zz);V.pit=Math.atan2(V.y-h.by-3.5,r)}
 const e2=.12,y1=V._y??V.yaw;let d=V.yaw-y1;d=Math.atan2(Math.sin(d),Math.cos(d));V.bank=(V.bank||0)*.9+clamp(d*5,-.2,.2)*.1;V._y=V.yaw;return V}
function drawDrone(g,W,H,h,V,t,info){const T=droneT(h);g.save();g.translate(W/2,H/2);g.rotate(V.bank||0);g.scale(1.09,1.09);g.translate(-W/2,-H/2);const ex=[];ex.num=String(info.hole);DSKY=SKY;world(g,V.size(W,H),h,ex);const ng=DSKY==7&&!h.moon;if(ng){night(g,W,H,[W/2,H*.62,Math.max(W,H)*.5]);glowBasket(g,V,h,ex.num)}g.restore();if(!ng)wxDraw(g,W,H,DSKY,t);
 // a thin yellow line shows the fairway's route
 // viewfinder
 const m=Math.min(W,H)*.05,c=Math.min(W,H)*.07,top=W<520?150:Math.max(m,H<480?52:118),bot=H-(H<480?20:m*1.2);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;for(const[x,y,a,b]of[[m,top,1,1],[W-m,top,-1,1],[m,bot,1,-1],[W-m,bot,-1,-1]]){g.beginPath();g.moveTo(x+a*c,y);g.lineTo(x,y);g.lineTo(x,y+b*c);g.stroke()}
 g.beginPath();g.moveTo(W/2-12,H/2);g.lineTo(W/2+12,H/2);g.moveTo(W/2,H/2-12);g.lineTo(W/2,H/2+12);g.lineWidth=2;g.stroke();
 const f=clamp(Math.min(W,H)*.032,14,22);g.textAlign='left';g.font=`italic 700 ${f}px Poppins,sans-serif`;if(t*1.6%1<.6)dab(g,m+c*.25+6,top+c*.45,6,6,0,'#ff3040');say(g,'CADDIE CAM',m+c*.25+20,top+c*.45+f*.36);
 const al=Math.max(0,Math.round(V.y-elev(h,V.x,V.z))),to=Math.round(Math.hypot(h.bx-V.x,h.len-V.z));g.textAlign='right';say(g,`${al} ft up`,W-m-c*.25,bot-c*.3);say(g,`${to} ft to basket`,W-m-c*.25,bot-c*.3-f*1.4);
 const a=smooth(.15,.6,t)*(1-smooth(T-.5,T-.1,t));if(a>0){g.globalAlpha=a;const F=Math.min(H*.12,W*.135);g.textAlign='center';const y=H<480?H*.5:H*.33;g.font=`italic 700 ${F}px Poppins,sans-serif`;if(t<3)say(g,'HOLE '+info.hole,W/2,y,PAL.yel);g.font=`italic 700 ${F*.42}px Poppins,sans-serif`;if(t<3)say(g,`${info.ft} FT, PAR ${h.par}`,W/2,y+F*.62);else if(t<T-2.1&&info.tip)say(g,info.tip,W/2,y);g.globalAlpha=1}}
// ---- replay cameras. 0 landing cam, 1 side cam, 2 chase
const CAMS=['Landing cam','Side cam','Chase cam'];
function camInit(s,c){const v=new View(),P=s.path,e=P[P.length-1],dx=e[0]-s.lie.x,dz=e[2]-s.lie.z,D=Math.hypot(dx,dz)||1,u=[dx/D,dz/D];v.cam=c;v.u=u;
 if(c==0){const b0=Math.min(26,10+D*.08);let best=1e9; // pick the spot with the fewest trees in the way
  for(const b of[b0,b0*.7,b0*1.3])for(const o of[7,-7,15,-15,24,-24]){const x=e[0]+u[0]*b+u[1]*o,z=e[2]+u[1]*b-u[0]*o,mx_=e[0]-u[0]*Math.min(D,60),mz=e[2]-u[1]*Math.min(D,60);let n=Math.abs(o)*.02+Math.abs(b-b0)*.03;for(const t of s.h.trees){if(t.b||Math.abs(t.x-x)>95||Math.abs(t.z-z)>95)continue;for(const[X,Z,w]of[[e[0],e[2],1],[mx_,mz,.4]]){const dx=X-x,dz=Z-z,q=clamp(((t.x-x)*dx+(t.z-z)*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x+dx*q-t.x,z+dz*q-t.z);if(d<8)n+=w*(9-d)/4}}const ob=isOB(s.h,x,z);if(n<best){best=n;v.x=x;v.z=z}}
  v.y=elev(s.h,v.x,v.z)+6.5;v.y=Math.max(v.y,elev(s.h,e[0],e[2])+4.5);v.yaw=Math.atan2(-u[0],-u[1]);v.pit=0;look(v,s.lie.x,v.y,s.lie.z)}
 else if(c==1){camStep(s,v,0,1)}else{const y=Math.atan2(s.h.bx-s.lie.x,s.h.len-s.lie.z);v.tee(s.lie,y,s.putt,s.h);v.want=y}return v}
function camStep(s,v,t,k){const p=s.path[clamp(Math.floor((t-WIND)*60),0,s.path.length-1)];if(v.cam==0)look(v,p[0],p[1],p[2],k==1?1:.22);
 else if(v.cam==1){const u=v.u,q=k==1?1:.10,x=p[0]+u[1]*38-u[0]*16,z=p[2]-u[0]*38-u[1]*16;v.x+=(x-v.x)*q;v.z+=(z-v.z)*q;const y=Math.max(elev(s.h,v.x,v.z)+7,p[1]+6);v.y+=(y-v.y)*q;look(v,p[0]+u[0]*8,p[1],p[2]+u[1]*8,k==1?1:.3)}
 else if(t>WIND+.28)v.chase(p,s.h,1/60)}
