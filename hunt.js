// HUNT: you steer Hoss to the disc. Field, or water when the disc went swimming.
class Hunt{constructor(where,col,cl){this.cl=cl;this.w=1500;this.h=1000;this.x=170;this.y=this.h-140;this.col=col;this.wet=where=='river'||where=='pond';this.t=0;this.left=30;this.vx=0;this.vy=0;this.f=0;this.ph=0;this.state='run';this.e=0;this.trail=[];this.stun=0;this.saw=0;this.seed=Math.random()*99;
  do{this.dx=120+Math.random()*(this.w-240);this.dy=110+Math.random()*(this.h-220)}while(Math.hypot(this.dx-this.x,this.dy-this.y)<560);
  this.sq={x:this.w*.55,y:this.h*.5,tx:this.w*.3,ty:this.h*.3,f:0};this.wa=Math.random()*6.28;this.puff=[]}
 heat(){return clamp(1-(Math.hypot(this.dx-this.x,(this.dy-this.y))-34)/720,0,1)}
 // inp: {x,y} direction, length 0..1
 step(dt,inp){this.t+=dt;if(this.state!='run'){this.e+=dt;return}this.left-=dt;if(this.left<=0){this.left=0;this.state='lost';this.e=0;return}
  let ix=inp.x,iy=inp.y;const sp=this.wet?185:235,s=this.sq;
  if(!this.wet){const d=Math.hypot(s.x-this.x,s.y-this.y);if(this.stun>0){this.stun-=dt;const a=Math.atan2(s.y-this.y,s.x-this.x);ix=Math.cos(a)*.8;iy=Math.sin(a)*.8;this.saw=5}else if(this.saw>0)this.saw-=dt;else if(d<95)this.stun=1.15;
   const run=d<190;let a=run?Math.atan2(s.y-this.y,s.x-this.x):Math.atan2(s.ty-s.y,s.tx-s.x);if(!run&&Math.hypot(s.tx-s.x,s.ty-s.y)<20){s.tx=80+Math.random()*(this.w-160);s.ty=80+Math.random()*(this.h-160)}const v=run?250:70;s.x=clamp(s.x+Math.cos(a)*v*dt,40,this.w-40);s.y=clamp(s.y+Math.sin(a)*v*dt,40,this.h-40);s.f=Math.cos(a)<0}
  const k=Math.min(1,dt*7);this.vx+=(ix*sp-this.vx)*k;this.vy+=(iy*sp-this.vy)*k;this.x=clamp(this.x+this.vx*dt,30,this.w-30);this.y=clamp(this.y+this.vy*dt,30,this.h-20);const v=Math.hypot(this.vx,this.vy);this.ph+=v*dt*.055;if(Math.abs(this.vx)>14)this.f=this.vx<0;
  const l=this.trail[this.trail.length-1];if(!l||Math.hypot(l[0]-this.x,l[1]-this.y)>22){this.trail.push([this.x,this.y]);if(this.trail.length>400)this.trail.shift()}
  if(Math.hypot(this.dx-this.x,this.dy-this.y)<40){this.state='found';this.e=0}
  if(this.t%.35<dt)this.puff.push({x:this.dx,y:this.dy,a:0,r:Math.random()*6});for(const p of this.puff){p.a+=dt;p.x+=Math.cos(this.wa)*62*dt;p.y+=Math.sin(this.wa)*62*dt}if(this.puff[0]?.a>5)this.puff.shift()}
 draw(g,W,H){const s=clamp(Math.min(W/760,H/560),.62,1.5),vw=W/s,vh=H/s,Cx=this.w<vw?(this.w-vw)/2:clamp(this.x-vw/2,0,this.w-vw),pad=170,vy=.74,wh=this.h*vy,bot=90,Cy=clamp(this.y*vy-vh*.52,-pad,Math.max(-pad,wh+bot-vh));this.view={s,Cx,Cy,vy};const X=x=>(x-Cx)*s,Y=y=>(y*vy-Cy)*s,wet=this.wet;
  let q=g.createLinearGradient(0,Y(0),0,Math.max(Y(0)+1,H));q.addColorStop(0,wet?'#a48ae6':'#dcae5c');q.addColorStop(1,wet?'#4450b4':'#a88838');g.fillStyle=q;g.fillRect(0,0,W,H);
  if(Y(0)>0){const pw=2400*s,o=((Cx*.1+600)*s)%pw;g.save();g.beginPath();g.rect(0,0,W,Y(0));g.clip();g.fillStyle='#24105c';g.fillRect(0,0,W,H);for(let x=-o;x<W;x+=pw)g.drawImage(PANO,x,Y(0)-pw*440/3000,pw+1,pw*520/3000);g.restore()}
  for(let i=0;i<this.w/52+2;i++){const z=s*(.42+.2*hash(i*3+this.seed)),x=X(i*52-30+20*hash(i));if(x>-99*z&&x<W+99*z)g.drawImage(TREES[hash(i*7)<.75?0:1][1],x-100*z,Y(4)-332*z,200*z,340*z)}
  if(wet)for(let i=0;i<150;i++){const x=hash(i*1.9+this.seed)*this.w,y=hash(i*4.3)*this.h,a=(this.t*.4+hash(i)*9)%1;g.strokeStyle=`rgba(240,220,255,${.5*(1-a)})`;g.lineWidth=2.5*s;g.beginPath();g.ellipse(X(x),Y(y),(12+26*a)*s,(3+6*a)*s,0,Math.PI,6.28);g.stroke()}
  const L=[],sx=44,sy=34,nr=this.trail;const flat=new Set(nr.map(p=>(p[0]/sx|0)+'_'+(p[1]/sy|0)));
  for(let j=Math.max(0,Math.floor(Cy/vy/sy)-1);j<(Cy+vh)/vy/sy+2;j++)for(let i=Math.max(0,Math.floor(Cx/sx)-1);i<(Cx+vw)/sx+1;i++){const r=hash(i*7.3+j*3.1+this.seed);if(wet&&r<.94)continue;const r2=wet?hash(i*5.1+j*9.7):r;L.push([(j+.5+r2*.9)*sy,0,(i+r2*.9)*sx,r2,flat.has(i+'_'+j)])}
  L.push([this.y+4,1]);if(!wet)L.push([this.sq.y,2]);if(this.state=='lost'||wet&&Math.hypot(this.dx-this.x,this.dy-this.y)<150)L.push([this.dy,3]);L.sort((a,b)=>a[0]-b[0]);
  for(const[y,k,x,r,fl]of L){if(k==0){const near=Math.hypot(x-this.x,y-this.y)<46&&this.state=='run',z=s*(wet?1:1.02)*(.75+.45*r)*(fl?.5:1),w=near?Math.sin(this.t*30+x)*4*s:Math.sin(this.t*1.6+x*.02)*2*s;g.drawImage(TUFT[wet?0:1],X(x)-32*z+w,Y(y)-(fl?30:54)*z,64*z,(fl?32:56)*z)}
   else if(k==1)this.hoss(g,X(this.x),Y(this.y),s);else if(k==2)this.squirrel(g,X(this.sq.x),Y(this.sq.y),s*1.25,this.sq.f);else{const b=Math.sin(this.t*4)*3*s;g.save();g.translate(X(this.dx),Y(this.dy)-8*s+b);g.scale(1,.5);g.beginPath();g.arc(0,0,20*s,0,7);g.lineWidth=5*s;g.strokeStyle=PAL.ink;g.stroke();g.drawImage(artOf(this.col),-20*s,-20*s,40*s,40*s);g.restore()}}
  gray(g,W,H);
  // scent drifting downwind from the disc, only visible once Hoss is in range of it
  for(const p of this.puff){const d=Math.hypot(p.x-this.x,p.y-this.y),a=clamp(1-d/330,0,1)*(1-p.a/5);if(a<.04)continue;g.strokeStyle=`rgba(255,110,40,${a*.95})`;g.lineWidth=5*s;g.lineCap='round';g.beginPath();for(let i=0;i<9;i++)g.lineTo(X(p.x)+(i-4)*5*s,Y(p.y)-34*s+Math.sin(i*1.1+p.r+this.t*5)*5*s);g.stroke()}
  g.textAlign='center';const f=Math.min(H*.1,W*.1);if(this.state=='found'){g.font=`italic 700 ${f*1.15}px Poppins,sans-serif`;say(g,parseC(this.cl).q?'GOOD BOY!':'GOT IT!',W/2,H*.78,PAL.yel)}else if(this.state=='lost'){g.font=`italic 700 ${f}px Poppins,sans-serif`;say(g,'LOST DISC',W/2,H*.78,'#ff9a5e')}else if(this.stun>0){g.font=`italic 700 ${f*.75}px Poppins,sans-serif`;say(g,'SQUIRREL!',X(this.x),Y(this.y)-120*s)}}
 hoss(g,x,y,s){const v=Math.hypot(this.vx,this.vy),z=s*.92,wet=this.wet;g.save();if(wet){g.beginPath();g.rect(x-200*s,y-200*s,400*s,168*s);g.clip()}else dab(g,x,y,56*z,11*z,0,'rgba(60,50,20,.4)');
  if(this.state=='found')cad(g,this.cl,10+(this.t*9&3),x,y-Math.abs(Math.sin(this.e*8))*12*s*Math.exp(-this.e)+(wet?20*s:0),z*1.2,false,this.col.c);
  else if(v<25)cad(g,this.cl,this.heat()>.8?6+(this.t*8&3):24+(this.t*(3+9*this.heat())&1),x,y,z,this.f);
  else cad(g,this.cl,(this.heat()>.8&&v<170?6+(this.ph*1.2&3):this.ph%6|0),x,y-(wet?0:Math.abs(Math.sin(this.ph))*7*s),z,this.f);g.restore();
  if(wet){g.strokeStyle='rgba(255,240,255,.8)';g.lineWidth=4*s;g.beginPath();g.ellipse(x,y-32*s,62*s,9*s,0,0,7);g.stroke()}}
 squirrel(g,x,y,s,f){g.save();g.translate(x,y-Math.abs(Math.sin(this.t*12))*5*s);g.scale(f?-s:s,s);const E=(a,b,c,d,r,k)=>{g.beginPath();g.ellipse(a,b,c,d,r,0,7);g.fillStyle=k;g.fill()};for(const o of[2.6,0]){const c=o?PAL.ink:'#c8642e',l=o?PAL.ink:'#e89a58';E(-17,-19,8+o,17+o,-.25,l);E(-21,-33,9+o,8+o,0,l);E(-2,-11,13+o,10+o,-.2,c);E(11,-21,8.5+o,7.5+o,0,c);E(7,-30,3+o,5+o,0,c);E(6,-2,6+o,3+o,0,c);E(-7,-2,6+o,3+o,0,c)}E(2,-9,6,6,0,'#f6d2a4');E(14,-23,2,2.4,0,PAL.ink);g.restore()}}
