// BOARD: the meter board left of the tee. Your setup while aiming, live readings in flight, a recap after it lands.
const FN=['Speed','Glide','Turn','Fade'],fnChips=n=>`<span class="fn">${n.map((v,i)=>`<i><b>${v}</b><u>${FN[i]}</u></i>`).join('')}</span>`;
// seconds between two points of a recorded path
const pathDt=s=>(s.h.moon==1?s.putt?4:8:s.h.moon==2&&!s.putt?3:2)/120;
function shotStats(s){if(s._st)return s._st;const P=s.path,dt=pathDt(s),a=P[0],b=P[Math.min(2,P.length-1)],dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1,u=[dx/L,dz/L],n=P.length,v=[],up=[],lat=[],ds=[];let land=n-1;
 for(let i=0;i<n;i++){const p=P[i],q=P[Math.max(0,i-1)],r=P[Math.min(n-1,i+1)],k=(Math.min(n-1,i+1)-Math.max(0,i-1))*dt||1;v.push(Math.hypot(r[0]-q[0],r[1]-q[1],r[2]-q[2])/k/1.467);up.push(Math.max(0,p[1]-elev(s.h,p[0],p[2])));ds.push(Math.hypot(p[0]-a[0],p[2]-a[2]));lat.push((p[0]-a[0])*u[1]-(p[2]-a[2])*u[0])}
 if(s.made)for(let i=Math.max(0,n-18);i<n;i++)v[i]=v[Math.max(0,n-19)]||v[i];
 for(let i=6;i<n;i++)if(up[i]<.3){land=i;break}
 // turn = farthest it moved one way, fade = how far it came back (or kept going) by the landing
 const sg=(s.hand||1)*(s.fh?-1:1);let m=0,mi=0;for(let i=0;i<=land;i++)if(lat[i]*sg>m){m=lat[i]*sg;mi=i}
 return s._st={v,up,lat,ds,land,v0:Math.max(...v.slice(1,8)),top:Math.max(...up),carry:ds[land],total:ds[n-1],air:land*dt,turn:m*sg,fade:lat[land]-m*sg,off:lat[n-1]}}
const lr=x=>{const r=Math.round(Math.abs(x));return r?`${r} ft ${x>0?'R':'L'}`:'0 ft'};
// rows: [label, text, fill 0..1 or null, color, from center?]
function drawBoard(g,W,H,title,rows){const sm=W<520,ls=H<430,w=sm?126:ls?132:176,f=sm||ls?11.5:14,rh=sm?25:ls?20:30,rc=rows.length>4,x=ls&&!rc?122:10,y=sm?rc?298:200:ls?146:206,h=f*2+rows.length*rh+10;g.save();g.lineJoin='round';
 if(!ls){for(const q of[.2,.8]){g.fillStyle=PAL.ink;g.fillRect(x+w*q-5,y+h-2,10,sm?26:44);g.fillStyle='#8f5a34';g.fillRect(x+w*q-3,y+h-2,6,(sm?26:44)-2)}}
 g.beginPath();g.roundRect(x,y,w,h,9);g.fillStyle='rgba(13,27,74,.84)';g.fill();g.lineWidth=4;g.strokeStyle='#8f5a34';g.stroke();g.lineWidth=1.5;g.strokeStyle=PAL.ink;g.beginPath();g.roundRect(x-2.5,y-2.5,w+5,h+5,11);g.stroke();
 g.textAlign='left';g.font=`italic 700 ${f+1}px Poppins,sans-serif`;g.fillStyle=PAL.yel;g.fillText(title,x+9,y+f+5);
 rows.forEach(([a,b,v,c='#4fd06a',mid],i)=>{const Y=y+f*2+i*rh+(ls?10:13);g.font=`600 ${f}px Poppins,sans-serif`;g.textAlign='left';g.fillStyle='#cfc3ee';g.fillText(a,x+9,Y);g.textAlign='right';g.fillStyle='#fff';g.font=`700 ${f}px Poppins,sans-serif`;g.fillText(b,x+w-9,Y);if(v==null)return;const bw=w-18,by=Y+(ls?2.5:4),bh=ls?3:sm?4:5;g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x+9,by,bw,bh);g.fillStyle=c;if(mid){const q=clamp(v,-1,1)*bw/2;g.fillRect(x+9+bw/2+Math.min(0,q),by,Math.abs(q),bh);g.fillStyle='#fff';g.fillRect(x+8.5+bw/2,by-1,1.5,bh+2)}else g.fillRect(x+9,by,bw*clamp(v,0,1),bh)});g.restore()}
const bColor=v=>v>.85?'#ff5a4a':v>.5?'#ffd02a':'#4fd06a';
function boardAim(g,W,H,s,pow,tilt,loft,last){const de=Math.round(Math.abs(tilt)*57.3),hy=tilt*s.hand*(s.fh?-1:1)<0;drawBoard(g,W,H,inCas(s.h,s.lie.x,s.lie.z)?'Puddle: -18%':!PDON&&inSand(s.h,s.lie.x,s.lie.z)?s.h.moon?'Dust: -18%':s.h.ind==1?'Slag: -18%':'Sand: -18%':'Your setup',[['Power',pow?Math.round(pow*100)+'%':'–',pow,bColor(pow)],[de?hy?'Hyzer':'Anhyzer':'Angle',de?de+'°':'Flat',tilt/.95,'#9fd8ff',1],['Height',Math.round(loft*57.3)+'°',loft/(s.h.moon?1.2:.75),'#ffb04a'],['Last throw',last?Math.round(last)+' ft':'–',null]])}
function boardFly(g,W,H,s,t){const S=shotStats(s),n=clamp(Math.floor((t-WIND)*60),0,s.path.length-1),D=s.h.moon?1400:500;
 if(t<flightT(s)-.02)return drawBoard(g,W,H,'Live',[['Speed',t<WIND?'–':Math.round(S.v[n])+' mph',t<WIND?0:S.v[n]/75,bColor(S.v[n]/75)],['Height',Math.round(S.up[n])+' ft',S.up[n]/(s.h.moon?350:80),'#ffb04a'],['Distance',Math.round(S.ds[n])+' ft',S.ds[n]/D,'#4fd06a'],['Drift',lr(S.lat[n]),S.lat[n]/70,'#9fd8ff',1]]);
 drawBoard(g,W,H,'Shot recap',[['Launch',Math.round(S.v0)+' mph',S.v0/75,bColor(S.v0/75)],['Peak',Math.round(S.top)+' ft',S.top/(s.h.moon?350:80),'#ffb04a'],['Air time',S.air.toFixed(1)+' s',S.air/(s.h.moon==1?24:s.h.moon?14:7),'#c9a0ff'],['Carry',Math.round(S.carry)+' ft',S.carry/D,'#4fd06a'],['Skip, roll',Math.max(0,Math.round(S.total-S.carry))+' ft',(S.total-S.carry)/90,'#4fd06a'],['Turn',lr(S.turn),S.turn/70,'#9fd8ff',1],['Fade',lr(S.fade),S.fade/70,'#9fd8ff',1]])}
