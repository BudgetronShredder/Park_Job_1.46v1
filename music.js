// MUSIC: original chiptunes, made live from square, triangle and noise channels like an old console.
// 0 G-funk (92 bpm, F minor), 1 drum and bass (174, D minor), 2 trap (140 half-time, E minor). 3 to 7 techno: acid, Detroit, minimal, warehouse, rave. 8 French-house funk (Night Glow Slap). All written for this game.
const MUS={on:0,trk:0,step:0,TR:[]};
{const BPM=92,S16=60/BPM/4,SW=.17;
 // bass: [step, midi, length in 16ths, slide-to midi]. One bar each.
 const B={f:[[0,29,3],[3,29,1],[6,41,1.6],[8,36,1.6],[10,39,1,41],[13,32,1.4],[14.5,34,1.4]],f2:[[0,29,3],[4,41,1],[6,29,1.6],[9,32,1],[10,34,1.8],[12,36,1.8,29],[15,27,.9]],d:[[0,37,3.2],[5,37,1],[6,44,1.6],[9,41,1.4],[11,37,2.6],[14,39,1.7]],c:[[0,36,2.6],[3,36,1],[6,43,1.6],[8,40,2],[11,36,1],[12,34,1.6],[14,28,1.8,29]],b:[[0,34,3],[4,34,1],[6,46,1.4],[8,41,1.8],[11,37,1.6],[13,36,2.6]]};
 const CH={f:[60,63,68],f2:[60,63,68],d:[60,65,68],c:[58,64,67],b:[61,65,70]};
 // the high whistle: long notes, lazy slides
 const L={1:[[2,84,3],[5,80,1.6],[7,82,4,80],[12,77,3.6]],2:[[2,75,1.6],[4,77,5],[10,80,1.6],[12,79,3.6,77]],3:[[1,80,2.6],[4,82,1.6],[6,84,6,87],[13,85,2.6]],4:[[0,84,3],[4,82,1.6],[6,79,3.4],[10,76,5.6,77]],5:[[0,89,5,87],[6,84,1.6],[8,87,3],[12,84,3.6,82]],6:[[0,80,2],[3,82,1],[4,84,4],[9,80,1.4],[11,77,4.6]],7:[[2,77,1],[3,80,1],[4,82,1],[5,84,5,82],[11,80,4.4]],8:[[0,79,3],[4,80,1.5],[6,82,1.5],[8,76,7,77]]};
 // pluck riff, two bars
 const A1=[[0,72],[2,68],[3,72],[6,75],[8,74],[11,72],[14,67]],A2=[[0,68],[3,67],[4,68],[7,72],[10,70],[12,67],[13,65]];
 const prog=['f','f2','d','c','f','f2','b','c'];
 const parts=[{lead:0,pl:1,ch:0,dr:1},{lead:[1,2,3,4,1,2,7,8],pl:0,ch:1,dr:2},{lead:[5,6,3,4,5,6,7,8],pl:1,ch:1,dr:2},{lead:[0,0,0,0,1,6,7,4],pl:1,ch:1,dr:3}];
 const hz=m=>440*2**((m-69)/12);let PW={},NB;
 const pulse=(ac,d)=>PW[d]||(PW[d]=(()=>{const n=24,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++){re[k]=Math.sin(2*Math.PI*k*d)/(k*Math.PI);im[k]=(1-Math.cos(2*Math.PI*k*d))/(k*Math.PI)}return ac.createPeriodicWave(re,im)})());
 const tone=(ac,out,t,m,d,v,o={})=>{const s=ac.createOscillator(),g=ac.createGain();if(o.duty)s.setPeriodicWave(pulse(ac,o.duty));else s.type=o.type||'triangle';s.frequency.setValueAtTime(hz(o.from??m),t);if(o.from!=null)s.frequency.exponentialRampToValueAtTime(hz(m),t+.07);if(o.to!=null){s.frequency.setValueAtTime(hz(m),t+d*.6);s.frequency.exponentialRampToValueAtTime(hz(o.to),t+d*.92)}
  if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(o.vib,t+Math.min(.35,d));l.connect(lg);lg.connect(s.detune);l.start(t);l.stop(t+d+.05)}
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.at||.006));if(o.pluck)g.gain.exponentialRampToValueAtTime(v*.08,t+d);else g.gain.setValueAtTime(v*.82,t+Math.max(.01,d-.03));g.gain.linearRampToValueAtTime(.0001,t+d+.03);s.connect(g);g.connect(out);s.start(t);s.stop(t+d+.05)};
 const noise=(ac,out,t,d,v,f,q=.8,ty='bandpass')=>{if(!NB||NB.sampleRate!=ac.sampleRate){NB=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const x=NB.getChannelData(0);let r=1,c=0;for(let i=0;i<x.length;i++){if(i%3==0){r=(r>>1)^(-(r&1)&0xB400);c=(r&1)*2-1}x[i]=c*.7}}const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=NB;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,(t*7%1)*.2);s.stop(t+d+.02)};
 const kick=(ac,o,t,v=1)=>{const s=ac.createOscillator(),g=ac.createGain();s.type='triangle';s.frequency.setValueAtTime(170,t);s.frequency.exponentialRampToValueAtTime(46,t+.11);g.gain.setValueAtTime(.62*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.26);s.connect(g);g.connect(o);s.start(t);s.stop(t+.28)};
 MUS.TR[0]={name:'G-Funk',bar:S16*16,bars:32,vol:.55,play:(ac,out,n,t)=>{const P=parts[(n>>3)%4],k=n%8,p=prog[k],at=s=>t+(s+(Math.floor(s)%2?SW*2:0))*S16,last=k==7;
  for(const[s,m,d,to]of B[p])tone(ac,out,at(s),m+12,d*S16*.92,.20,{duty:.5,to:to!=null?to+12:null}),tone(ac,out,at(s),m,d*S16*.92,.26,{to});
  if(P.ch)for(const s of p=='c'?[4,10,12]:[4,7,12])CH[p].forEach((m,i)=>tone(ac,out,at(s),m,S16*1.3,.034,{duty:.25,pluck:1}));
  if(P.pl)for(const[s,m]of k%2?A2:A1)tone(ac,out,at(s),p=='c'&&m==68?67:p=='c'&&m==75?76:m,S16*1.7,.052,{duty:.125,pluck:1});
  if(P.lead&&P.lead[k]){let pr=null;for(const[s,m,d,to]of L[P.lead[k]]){tone(ac,out,at(s),m,d*S16*.96,.062,{type:'square',from:pr??m-2,to,vib:22,at:.02});tone(ac,out,at(s)+S16*3,m,d*S16*.8,.016,{type:'square',to,vib:22,at:.02});pr=to??m}}
  if(P.dr==1&&n<2&&!MUS.looped)return;const thin=P.dr==3&&k<4;
  for(const s of thin?[0,10]:last?[0,3,7,10]:k%2?[0,7,10]:[0,3,10])kick(ac,out,at(s),s?.85:1);
  for(const s of[4,12]){noise(ac,out,at(s),.16,.34,1700,.7);noise(ac,out,at(s)+.012,.10,.20,2600,.7);noise(ac,out,at(s)+.026,.13,.16,1500,.7)}
  if(!thin)for(let s=0;s<16;s++)if(s%2==0||s==7||s==15)noise(ac,out,at(s),s==14?.14:.035,s%4==2?.10:.06,8200,.5,'highpass');
  if(last)for(const s of[13,14,15])noise(ac,out,at(s),.07,.12+.04*(s-13),1900,.8)}};
 // ---- drum and bass
 {const s16=60/174/4,R=[[26,26,29,24],[22,22,24,21]],PAD={26:[62,65,69,72],29:[60,65,69,72],24:[60,64,67,74],22:[58,65,70,74],21:[61,64,69,76]};
  const reese=(ac,out,t,m,d,v,wob)=>{const f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(wob,t+d*.45);f.frequency.linearRampToValueAtTime(240,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.setValueAtTime(v,t+d-.03);g.gain.linearRampToValueAtTime(.0001,t+d);f.connect(g);g.connect(out);for(const c of[-13,0,14]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=hz(m+12);o.detune.value=c;o.connect(f);o.start(t);o.stop(t+d+.02)}tone(ac,out,t,m,d*.96,v*1.15)};
  // bar patterns: bass [step,len,octave/offset], melody arps
  const BL=[[[0,3,0],[3,2,0],[6,1,12],[7,3,0],[11,2,-2],[14,2,0]],[[0,2,0],[2,1,12],[4,4,0],[10,2,3],[12,1,0],[13,3,-2]]],AR=[[0,1,2,3,2,1,3,2],[3,2,1,0,1,2,0,1]],ML=[[[0,81,3],[4,79,1],[6,77,4],[12,74,3]],[[0,76,3],[4,77,1],[6,79,6]],[[0,81,2],[3,84,2],[6,86,5],[12,84,3]],[[0,82,4],[5,81,2],[8,76,7]]];
  MUS.TR[1]={name:'Drum & Bass',bar:s16*16,bars:64,vol:.86,play:(ac,out,n,t)=>{const at=x=>t+x*s16,P=n>>3,k=n%8,r=R[(n>>4)%2][(n>>1)%4],ch=PAD[r],intro=P==0&&!MUS.looped,brk=P==4,drop=!intro&&!brk,last=k==7;
   if(n%2==0)ch.forEach(m=>tone(ac,out,t,m,s16*31,brk||intro?.022:.012,{duty:.5,at:.25,vib:8}));
   if(!brk||k>3)for(let i=0;i<8;i++)tone(ac,out,at(i*2),ch[AR[n%2][i]]+12,s16*1.6,.034,{duty:.125,pluck:1});
   if(drop)for(const[x,l,o]of BL[n%2])reese(ac,out,at(x),r+o,l*s16*.95,.085,P%2?900:1500);else if(brk)tone(ac,out,t,r,s16*15,.22);
   if(P==2||P==3||P==6||P==7)for(const[x,m,l]of ML[(n>>1)%4&3].filter(()=>n%2==0))tone(ac,out,at(x*2),m,l*2*s16*.9,.045,{type:'square',vib:16,at:.015});
   const K=brk?[]:last?[0,6,10,11]:n%2?[0,10]:[0,2,10],SN=brk?(k>5?[0,2,4,6,8,10,11,12,13,14,15].slice(k==6?6:0):[]):last?[4,7,9,12,14,15]:[4,12];
   if(!intro||k>3){for(const x of K)kick(ac,out,at(x),.95);for(const x of SN){noise(ac,out,at(x),.13,.34,1900,.6);tone(ac,out,at(x),57,.07,.12,{pluck:1})}if(drop)for(const x of n%2?[7,9,15]:[6,9])noise(ac,out,at(x),.05,.09,2200,.8)}
   if(!brk)for(let x=0;x<16;x+=n%4==3?1:2)noise(ac,out,at(x),x%4==2?.09:.03,x%4==2?.11:.06,8600,.5,'highpass');if(drop&&k==0)noise(ac,out,t,1.1,.16,6000,.4,'highpass')}}}
 // ---- trap
 {const s16=60/140/4,RT=[28,28,24,27,28,31,24,23],BELL=[[[0,76],[3,79],[6,83],[10,82],[14,79]],[[0,78],[4,76],[8,71],[11,74]],[[0,72],[3,76],[6,79],[10,78],[14,76]],[[0,75],[4,78],[7,81],[12,78]],[[0,83],[3,79],[6,76],[8,78],[12,79]],[[0,86],[6,83],[10,79]],[[0,84],[3,83],[6,79],[11,76]],[[0,75],[3,78],[6,81],[8,83],[12,87]]];
  const sub=(ac,out,t,m,d,to)=>{const o=ac.createOscillator(),g=ac.createGain(),w=ac.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*2.6);w.curve=c;o.type='triangle';o.frequency.setValueAtTime(hz(m+12)*1.9,t);o.frequency.exponentialRampToValueAtTime(hz(m+12),t+.045);if(to!=null){o.frequency.setValueAtTime(hz(m+12),t+d*.55);o.frequency.exponentialRampToValueAtTime(hz(to+12),t+d*.8)}g.gain.setValueAtTime(.40,t);g.gain.exponentialRampToValueAtTime(.06,t+d);g.gain.linearRampToValueAtTime(.0001,t+d+.03);o.connect(w);w.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)};
  const B8=[[[0,6],[7,2],[10,5.5]],[[0,4],[6,3],[11,2],[14,2]],[[0,7,5],[10,5.5]],[[0,3],[3,3],[6,2],[10,3],[13,3]]];
  MUS.TR[2]={name:'Trap',bar:s16*16,bars:48,vol:.70,play:(ac,out,n,t)=>{const at=x=>t+x*s16,P=n>>3,k=n%8,r=RT[k],intro=P==0&&!MUS.looped,brk=P==4,hit=(x,v=.07,d=.028)=>noise(ac,out,at(x),d,v,9000,.5,'highpass');
   for(const[x,m]of BELL[k]){tone(ac,out,at(x),m,s16*5,.05,{type:'triangle',pluck:1});tone(ac,out,at(x),m+12,s16*2.5,.018,{duty:.25,pluck:1});if(P!=1)tone(ac,out,at(x)+s16*3,m,s16*3,.014,{duty:.25,pluck:1})}
   if(P>1&&k%2==0)[r+24,r+31,r+36].forEach(m=>tone(ac,out,t,m,s16*30,.016,{duty:.5,at:.3,vib:10}));
   if(P==3||P==5)for(const x of[0,2,3,6,8,10,11,14])tone(ac,out,at(x),r+(x%4?43:36),s16*.9,.022,{duty:.125,pluck:1});
   if(intro&&k<4)return;
   if(!brk)for(const[x,l,u]of B8[n%4]){sub(ac,out,at(x),r,l*s16,u?r+u:null);kick(ac,out,at(x),.55)}else if(k%2==0)sub(ac,out,t,r,s16*14);
   noise(ac,out,at(8),.19,.40,1600,.6);noise(ac,out,at(8)+.014,.11,.22,2500,.7);if(k==7)for(const x of[13,14,15])noise(ac,out,at(x),.08,.16,1800,.7);
   if(brk&&k<6){for(let x=0;x<16;x+=4)hit(x,.05);return}
   for(let x=0;x<16;x+=2){const roll=(n%4==1&&x==6)||(n%4==3&&(x==10||x==14)),tri=n%4==2&&x==12;if(roll)for(let j=0;j<4;j++)hit(x+j*.5,.045+.014*j,.02);else if(tri)for(let j=0;j<6;j++)hit(x+j*2/3,.05+.008*(j%3),.02);else if(!(n%4==2&&x==14))hit(x,x%4?.06:.08)}if(n%2)hit(15,.06);noise(ac,out,at(n%2?10:6),.15,.05,7500,.5,'highpass')}}}
 // ---- five techno tracks. Four on the floor, filtered saws, all original.
 {const voice=(ac,out,t,m,d,v,o={})=>{const f=ac.createBiquadFilter(),g=ac.createGain();f.type=o.ft||'lowpass';f.Q.value=o.q??6;f.frequency.setValueAtTime(o.a||900,t);f.frequency.exponentialRampToValueAtTime(o.b||300,t+(o.sw||d));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.at||.005));if(o.pluck)g.gain.exponentialRampToValueAtTime(v*.05,t+d);else g.gain.setValueAtTime(v,t+Math.max((o.at||.005)+.001,d-.03));g.gain.linearRampToValueAtTime(.0001,t+d+.02);f.connect(g);g.connect(out);for(const c of o.det||[0]){const s=ac.createOscillator();s.type=o.type||'sawtooth';s.frequency.setValueAtTime(hz(o.from??m),t);if(o.from!=null)s.frequency.exponentialRampToValueAtTime(hz(m),t+(o.gl||.06));s.detune.value=c;s.connect(f);s.start(t);s.stop(t+d+.04)}};
  const boom=(ac,out,t,v=1,lo=47,d=.24)=>{const s=ac.createOscillator(),g=ac.createGain();s.type='sine';s.frequency.setValueAtTime(230,t);s.frequency.exponentialRampToValueAtTime(lo,t+.07);g.gain.setValueAtTime(.8*v,t);g.gain.setValueAtTime(.8*v,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(g);g.connect(out);s.start(t);s.stop(t+d+.02);noise(ac,out,t,.012,.12*v,3500,.5)};
  const hat=(ac,o,t,v=.08,d=.03)=>noise(ac,o,t,d,v,8800,.5,'highpass'),open=(ac,o,t,v=.10)=>noise(ac,o,t,.13,v,7600,.5,'highpass'),clap=(ac,o,t,v=.3)=>{for(const[x,k]of[[0,.7],[.011,.6],[.023,1]])noise(ac,o,t+x,x==.023?.15:.03,v*k,1500,.9)},rise=(ac,o,t,d,v=.09)=>{for(let i=0;i<12;i++)noise(ac,o,t+d*i/12,d/10,v*(i+2)/13,900+i*620,1.2)};
  // track: bpm, bars, play(ctx). c.at = time of a 16th, c.P = 8-bar section, c.k = bar in section
  const TK=(name,bpm,bars,vol,f)=>MUS.TR.push({name,bar:60/bpm*4,bars,vol,play:(ac,out,n,t)=>{const s=60/bpm/4;f({ac,out,n,t,s,at:x=>t+x*s,P:n>>3,k:n%8,fresh:!MUS.looped})}});
  // 3 Acid: one squelchy line that keeps opening up. A minor.
  {const L=[[[0,33,1],[2,33,0],[3,45,1,1],[4,36,0],[6,33,0],[7,40,1,1],[8,33,0],[10,43,1],[11,45,0,1],[13,33,0],[14,31,1],[15,32,0,1]],[[0,33,1],[1,33,0],[3,48,1,1],[5,33,0],[6,45,1],[8,33,0],[9,40,0,1],[11,39,1],[12,38,0,1],[14,36,1],[15,33,0]]];
   TK('Acid Basket',130,48,.62,({ac,out,n,t,s,at,P,k,fresh})=>{const brk=P==3,op=[.35,.6,1,.25,.8,1.25][P];let pr=33;for(const[x,m,ac_,sl]of L[n&1]){const q=m+(P==4&&k>3?3:0),w=op*(.55+.45*Math.sin((n%16)/16*6.28-1.2)**2);voice(ac,out,at(x),q+12,s*(sl?1.5:.85),ac_?.15:.10,{from:sl?pr+12:null,a:500+3400*w*(ac_?1.2:.8),b:190+260*w,q:15,sw:s*1.3});pr=q}
    if(!(brk&&k<6))for(let x=0;x<16;x+=4)boom(ac,out,at(x));if(P>0||k>3){for(let x=2;x<16;x+=4)open(ac,out,at(x),.085);if(!brk)for(let x=0;x<16;x++)hat(ac,out,at(x),x%4==2?.02:.04)}if(P!=0&&!brk)for(const x of[4,12])clap(ac,out,at(x),.22);if(k==7)rise(ac,out,at(8),s*8,.06);if((P==2||P==5)&&k%2==0)[57,60,64,67].forEach(m=>tone(ac,out,at(6),m,s*2,.022,{duty:.25,pluck:1}))})}
  // 4 Detroit: warm minor-ninth stabs, strings and a walking bass. C minor.
  {const C=[[60,63,67,70,74],[56,60,63,67,70],[58,62,65,69,72],[55,58,62,65,70]],B=[36,32,34,31],ST=[[0,3,6,10],[2,5,8,11,14]];
   TK('Motor City Midnight',124,64,.66,({ac,out,n,t,s,at,P,k})=>{const c=C[(n>>1)%4],b=B[(n>>1)%4],brk=P==4,full=P>1&&!brk;for(const x of ST[n&1])c.forEach((m,i)=>voice(ac,out,at(x),m,s*2.4,.026,{a:700+(P%4)*500+900*Math.sin(n*.39)**2,b:320,q:2,pluck:1,type:i%2?'square':'sawtooth'}));for(const x of ST[n&1])voice(ac,out,at(x+3),c[2]+12,s*2,.010,{a:1400,b:500,q:1,pluck:1});
    if((P>2||brk)&&n%2==0)c.slice(1,4).forEach(m=>voice(ac,out,t,m+12,s*31,.013,{a:900,b:2300,q:.7,at:.5,det:[-8,8]}));if(P>0&&!(brk&&k<4))for(const[x,o]of[[2,0],[3,0],[6,12],[7,0],[10,0],[11,7],[14,12],[15,10]])tone(ac,out,at(x),b+o,s*.9,.24,{type:'triangle'}),voice(ac,out,at(x),b+o+12,s*.8,.045,{a:700,b:200,q:4,pluck:1});
    if(!brk||k>5)for(let x=0;x<16;x+=4)boom(ac,out,at(x),.95,50);if(P>0)for(let x=2;x<16;x+=4)open(ac,out,at(x),.075);if(full){for(const x of[4,12])clap(ac,out,at(x),.22);for(const x of[3,7,9,15])hat(ac,out,at(x),.055)}
    if(P==3||P==6||P==7){const M=[[[0,79,5],[6,77,2],[8,75,6]],[[0,74,3],[4,75,3],[8,70,7]],[[0,77,5],[6,79,2],[8,82,6]],[[0,81,4],[6,79,2],[8,74,7]]][(n>>1)%4];if(n%2==0)for(const[x,m,l]of M)tone(ac,out,at(x*2),m,l*2*s*.9,.035,{duty:.25,vib:14,at:.03})}})}
  // 5 Minimal: clicks, blips and space. F# minor.
  TK('Tiny Chains',126,48,.82,({ac,out,n,t,s,at,P,k})=>{const brk=P==3,h=x=>hash(n%4*17+x*3.1),N=[42,42,45,40];for(let x=0;x<16;x+=4)if(!(brk&&k<7))boom(ac,out,at(x),.9,44,.2);for(const x of n&1?[3,6,11]:[3,6,10,14])tone(ac,out,at(x),N[(n>>2)%4]-6-(x==11?2:0),s*1.1,.30,{type:'sine',pluck:1});
   for(let x=0;x<16;x++){if(P>0&&h(x)>.62)tone(ac,out,at(x),[78,81,85,88,90][h(x+40)*5|0]-(x%3?12:0),s*.5,.055,{duty:.125,pluck:1});if(h(x+90)>.5)noise(ac,out,at(x),.012,.10,[3200,5200,7400][x%3],4);if(x%4==2)hat(ac,out,at(x),.10,.05)}
   if(P>0)for(const x of[4,12])noise(ac,out,at(x),.07,.30,2300,1.6);if(P>1)for(const[x,m]of n%2?[[7,66]]:[[2,73],[5,69]])for(let e=0;e<4;e++)voice(ac,out,at(x+e*3),m,s*1.4,.055*.55**e,{a:1300-e*240,b:420,q:7,pluck:1,type:'square'});if((brk||P==5)&&n%4==0)[54,57,61,68].forEach(m=>voice(ac,out,t,m,s*62,.017,{a:300,b:1500,q:1,at:1.2,det:[-6,6]}))});
  // 6 Warehouse: fast, dark, rumbling. D minor, almost one note.
  TK('Warehouse Ace',142,64,.50,({ac,out,n,t,s,at,P,k})=>{const brk=P==2||P==5,drop=brk&&k>5;if(!brk)for(let x=0;x<16;x++){if(x%4==0)boom(ac,out,at(x),1.1,43,.2);else voice(ac,out,at(x),26+(n%8==7&&x>11?1:0),s*.95,[0,.13,.21,.17][x%4],{a:210,b:90,q:3,type:'sawtooth'})}else if(drop)for(let x=0;x<16;x+=k==7?1:2)boom(ac,out,at(x),.35+.045*x,60,.09);
   if(P>0&&!brk){for(let x=2;x<16;x+=4)open(ac,out,at(x),.14);for(let x=0;x<16;x++)hat(ac,out,at(x),x%2?.05:.03)}if((P==3||P==4||P>5))for(const x of[4,12])clap(ac,out,at(x),.34);
   const hit=n%4<2?[[3,62],[6,62],[11,63]]:[[3,62],[6,65],[9,63],[14,62]];if(P>0)for(const[x,m]of hit)voice(ac,out,at(x),m-(brk?0:12),s*1.6,brk?.2:.11,{a:brk?500+k*420:2600,b:350,q:9,pluck:1,type:'square',det:[0,700]});if(brk&&n%2==0)[50,57,62,63].forEach(m=>voice(ac,out,t,m,s*31,.06,{a:300+k*160,b:700+k*420,q:3,at:.1,det:[-14,14]}));if(brk)rise(ac,out,t,s*16,.03+.012*k);if(P%2&&k==3)voice(ac,out,at(8),74,s*8,.05,{from:86,gl:s*8,a:3000,b:900,q:5,type:'square'})});
  // 7 Rave: big saw chords, piano-style stabs and a hands-up arp. F major into D minor.
  {const C=[[57,62,65,69],[58,62,65,70],[60,65,69,72],[60,64,67,72]],B=[38,34,41,36],S3=[0,3,6,8,11,14];
   TK('Sunrise Rave',136,64,.56,({ac,out,n,t,s,at,P,k})=>{const i=(n>>1)%4,c=C[i],b=B[i],brk=P==1||P==4,big=P==2||P==3||P>4;if(P!=1)for(const x of S3)c.forEach(m=>{tone(ac,out,at(x),m,s*1.9,.030,{duty:.25,pluck:1});tone(ac,out,at(x),m+12,s*1.5,.014,{type:'triangle',pluck:1})});
    if((brk||P==3||P==7)&&n%2==0)c.forEach(m=>voice(ac,out,t,m+12,s*31,brk?.045:.017,{a:brk?500+k*200:3800,b:brk?1200+k*560:4200,q:1,at:.08,det:[-16,-6,7,17]}));if(P!=0)for(let x=0;x<16;x++){const q=[0,2,1,3,2,0,3,1][x%8];voice(ac,out,at(x),c[q]+(x%8>5?24:12),s*.8,brk?.085:.042,{a:(brk?900+k*330:3200),b:700,q:5,pluck:1})}
    if(big)for(let x=0;x<16;x++)if(x%4)voice(ac,out,at(x),b+(x%4==2?12:0),s*.85,.15,{a:900,b:260,q:3,pluck:1});if(big||P==0){for(let x=0;x<16;x+=4)boom(ac,out,at(x),1,48);for(let x=2;x<16;x+=4)open(ac,out,at(x),.12)}if(big)for(const x of[4,12])clap(ac,out,at(x),.28);if(brk&&k>5)for(let x=0;x<16;x+=k==7?1:2)noise(ac,out,at(x),.06,.10+.012*x,1700,.8);
    if(P==3||P==7){const M=[[0,81,3],[3,79,1],[4,77,3],[8,81,2],[10,84,5]],M2=[[0,82,3],[3,81,1],[4,79,3],[8,77,2],[10,74,5]],M3=[[0,81,3],[3,84,1],[4,86,3],[8,84,2],[10,81,5]],M4=[[0,79,3],[3,81,1],[4,84,3],[8,79,2],[10,76,5]];if(n%2==0)for(const[x,m,l]of[M,M2,M3,M4][i])tone(ac,out,at(x*2),m,l*2*s*.9,.05,{type:'square',vib:16,at:.012})}})}
   // 9 Night Glow Slap: French-house funk. Slap bass with thumb, pops and ghost notes, muted guitar chops, a plucked riff and a talkbox answer. E minor (dorian), 112 bpm.
   {const R=[40,40,45,47],SL=[[0,0,1.5,'T'],[2,12,.6,'P'],[3,0,.4,'g'],[4,0,1,'T'],[5,10,.6,'P'],[6,12,.6,'P'],[8,0,1,'T'],[9,0,.4,'g'],[10,3,.8,'T'],[11,5,1,'T'],[12,7,.6,'P'],[14,10,.6,'P'],[15,12,.6,'P']],SE=[[12,7,.6,'P'],[13,5,.5,'g'],[14,3,.6,'T'],[15,2,1,'T']],
     RF=[[[0,76],[3,79],[6,76],[8,74],[10,71],[11,74],[14,76]],[[0,79],[2,81],[4,79],[7,76],[10,74],[13,71]]],TB=[[0,71,4,450,1100],[6,74,2,1100,2000],[8,76,6,2000,600]];
    TK('Night Glow Slap',112,48,.68,({ac,out,n,t,s,at,P,k,fresh})=>{const r=R[n%4],up=r-40,brk=P==4,intro=P==0&&fresh;const pat=n%4==3?SL.slice(0,-3).concat(SE):SL;
     for(const[x,iv,l,kd]of pat){const m=r+iv;if(kd=='T'){voice(ac,out,at(x),m,s*l,.17,{a:800,b:240,q:3,pluck:1});tone(ac,out,at(x),m,s*l,.16,{type:'triangle'})}else if(kd=='P')voice(ac,out,at(x),m,s*l,.12,{a:2800,b:700,q:8,pluck:1,type:'square'});else{voice(ac,out,at(x),m,s*l,.05,{a:450,b:200,q:2,pluck:1});noise(ac,out,at(x),.02,.05,700,1)}}
     if(!(brk&&k<6))for(let x=0;x<16;x+=4)boom(ac,out,at(x),.9,48);if(!intro){for(let x=2;x<16;x+=4)open(ac,out,at(x),.06);for(let x=1;x<16;x+=2)hat(ac,out,at(x),x%4==3?.05:.03)}if(P>0)for(const x of[4,12])clap(ac,out,at(x),brk?.16:.22);
     if(P>0&&!brk)for(let x=0;x<16;x++)if(x%4==1||x%4==3||x==6||x==14)noise(ac,out,at(x),.05,x==6||x==14?.13:.08,2600,2.5);
     if(P>=2&&!brk)for(const[x,m]of RF[n&1])voice(ac,out,at(x),m+up,s*2,.05,{a:5200,b:900,q:2,pluck:1,det:[-6,6]});
     if((P==3||P==5)&&n%2==0)for(const[x,m,l,a,b]of TB)voice(ac,out,at(x),m-12+up,s*l*.95,.09,{ft:'bandpass',q:5,a,b,sw:s*l*.8,at:.02,det:[-7,7]});
     if(k==7&&P!=5)for(const x of[13,14,15])clap(ac,out,at(x),.13)})}
   // 10 Zef Tee Box: zef rave. Hard kick, rubbery off-beat bass, hoover call and answer, a squeaky creepy lead and shouted hits. C# minor, 128 bpm.
   {const RT=[37,37,33,35],HV=[[[0,61,3],[3,64,1],[4,61,2],[7,68,3],[11,66,2],[14,64,2]],[[0,59,2],[3,61,1],[6,56,4],[11,57,2],[13,59,3]]],SQ=[[[0,73,2],[2,76,2],[4,73,1],[5,71,1],[6,68,4],[12,69,2],[14,71,2]],[[0,73,3],[4,76,1],[5,78,1],[6,76,2],[8,73,6]]],
     hey=(ac,o,t,v=.2)=>{for(const[f,g]of[[750,1],[1250,.7],[2600,.3]])noise(ac,o,t,.2,v*g,f,6)};
    TK('Zef Tee Box',128,48,.62,({ac,out,n,t,s,at,P,k,fresh})=>{const r=RT[(n>>1)%4],up=r-37,brk=P==3,drop=P>=4,intro=P==0&&fresh;
     if(!intro&&!brk)for(let x=0;x<16;x+=4)boom(ac,out,at(x),1.15,42,.32);if(!intro){for(let x=2;x<16;x+=4)open(ac,out,at(x),brk?.05:.08);if(!brk)for(let x=1;x<16;x+=2)hat(ac,out,at(x),.045)}if(P>=1&&!brk)for(const x of[4,12])clap(ac,out,at(x),.24);
     if(!(intro&&k<2))for(const[x,o,l]of[[2,0,1.2],[6,0,1.2],[10,0,1.2],[14,0,.8],[15,12,.7]])voice(ac,out,at(x),r+o,s*l,brk?.11:.16,{type:'square',a:x==15?2200:900,b:220,q:12,pluck:1});
     if(drop&&!brk)tone(ac,out,at(0),r-12,s*3,.22,{type:'sine'});
     if((P==2||drop)&&!brk)for(const[x,m,l]of HV[n&1])voice(ac,out,at(x),m+up,s*l,.075,{from:m+up+12,gl:.09,a:3200,b:900,q:3,det:[-22,0,22]});
     if(P>=1||k>3)for(const[x,m,l]of SQ[n&1])voice(ac,out,at(x),m,s*l*.95,brk?.12:drop?.06:.09,{ft:'bandpass',q:9,a:2300,b:x%4?2700:900,sw:s*l*.8,at:.01,type:'square'});
     if((P==2||P==4)&&k==0)hey(ac,out,at(0),.22);if(P==5&&n%2==0)hey(ac,out,at(14),.12);if(k==7)for(let x=8;x<16;x++)clap(ac,out,at(x),.06+.012*(x-8))})}
   // 11 Please Hold: late-80s hold music. Glassy electric piano, soft pad, fretless-style bass, gentle drum machine. D major, 98 bpm. Plays on the live-round lobby and the pause screen.
   {const PC=[[38,[62,66,69,73,76]],[35,[62,66,69,74]],[43,[62,66,71,74]],[45,[62,67,69,72]],[40,[62,66,67,71,74]],[42,[61,64,69,73]],[43,[62,66,69,71]],[45,[61,66,67,71]]],
     TUNE=[[[2,74,4],[6,76,2],[8,78,6],[14,81,2]],[[0,79,6,81],[6,78,2],[8,76,4],[12,74,4]],[[2,71,4],[6,74,2],[8,76,4],[12,78,4]],[[0,76,10,74],[12,69,2],[14,73,2]]],
     SOLO=[[[0,81],[3,79],[4,78],[7,76],[10,74],[12,73]],[[2,76],[4,78],[6,81],[9,83],[12,81],[14,78]]],
     ep=(ac,o,t,m,d,v)=>{tone(ac,o,t,m,d,v,{type:'sine',pluck:1,at:.003});tone(ac,o,t,m+12,d*.35,v*.22,{type:'triangle',pluck:1,at:.002})};
    MUS.HOLD=MUS.TR.length;TK('Please Hold',98,28,.7,({ac,out,n,t,s,at,fresh})=>{const sec=n<4?0:n<12?1:n<20?2:1,i=n%4+(sec==2?4:0),[r,ch]=PC[i],nx=PC[(n+1)%4+(sec==2?4:0)][0];
     if(n%2==0)ch.slice(0,4).forEach(m=>voice(ac,out,t,m,s*31,.012,{a:1000,b:1400,q:.7,at:.7,det:[-9,9]}));
     for(const[x,v]of n>=1?[[0,1],[6,.7],[10,.8],[14,.6]]:[[0,.9]])ch.forEach((m,j)=>ep(ac,out,at(x)+j*.008,m,s*5,.035*v));
     if(n>=4){for(let x=0;x<16;x++){if(x==0||x==10||(x==7&&n%2))boom(ac,out,at(x),.55,52,.2);if(x==4||x==12)noise(ac,out,at(x),.05,.13,1900,4);if(x%2==0)hat(ac,out,at(x),.028);noise(ac,out,at(x)+.01,.04,.018,5200,1.2)}
      for(const[x,iv,l,sl]of[[0,0,5],[6,7,2],[8,12,3,7],[12,0,2],[14,nx-r-1,2]])tone(ac,out,at(x),r+iv,s*l,.26,{type:'triangle',from:sl!=null?r+sl:null,vib:6})}
     if(sec==1&&(n>=4))for(const[x,m,l,b]of TUNE[n%4])tone(ac,out,at(x),m,s*l*.95,.07,{type:'sine',from:b??null,vib:14,at:.03});
     if(sec==2)for(const[x,m]of SOLO[n%2])ep(ac,out,at(x),m,s*4,.06)})}
   // 12 Hyzer Flip: uptempo electronic bass, 140 bpm, F minor. Built around its transitions: risers, impacts, downlifters,
   // reverse swells, clap stutters, laser zaps and a tape stop into the break. Sections of 8 bars: intro, build, drop, drop+hook,
   // break, drop, drop+hook, outro build back to the top.
   {const fx=(ac,o,t,d,v,f0,f1,q=2,rev=0)=>{noise(ac,o,t,.001,.0001,1000);const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=NB;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);if(rev){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.97);g.gain.linearRampToValueAtTime(.0001,t+d)}else{g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)}s.connect(b);b.connect(g);g.connect(o);s.start(t);s.stop(t+d+.02)},
     impact=(ac,o,t,v=1)=>{boom(ac,o,t,1.3*v,32,.9);fx(ac,o,t,1.6,.16*v,6000,300,.6)},
     zap=(ac,o,t,v=.05)=>tone(ac,o,t,40,.18,v,{type:'square',from:96}),
     PR=[41,41,37,39],CH={41:[65,68,72],37:[61,65,68],39:[63,67,70]},
     RIFF=[[0,0,2],[3,0,1],[4,12,1],[6,0,1.5],[8,0,1],[10,3,1],[11,0,1],[12,7,1],[14,5,1.5]],
     HOOK=[[[0,77,2],[2,80,2],[4,84,1],[6,82,2],[8,80,3],[12,77,4]],[[0,75,2],[2,77,2],[4,80,2],[6,82,1],[8,84,4,85],[12,80,4]]],
     ARP=[0,7,12,15,19,15,12,7];
    TK('Hyzer Flip',140,64,.4,({ac,out,n,t,s,at,P,k})=>{const r=PR[(n>>1)%4],brk=P==4,drop=P==2||P==3||P==5||P==6,last=k==7,stop=P==3&&last,cut=x=>stop&&x>=8;
     // transitions
     if(k==0&&n>0&&!brk)impact(ac,out,t,drop?1:.6);
     if(k==0&&brk)fx(ac,out,t,s*16,.12,5000,200,1.2);
     if(last&&!stop){fx(ac,out,t,s*16,.10,400,7000,1.4,1);for(let x=8;x<16;x++)clap(ac,out,at(x),.05+.02*(x-8));if(P==1||brk||P==7)rise(ac,out,t,s*16,.05)}
     if(stop){tone(ac,out,at(8),r,s*8,.22,{type:'square',to:r-24});tone(ac,out,at(8),r-12,s*8,.25,{type:'sine',to:r-36})}
     if(drop&&k==3)for(let x=12;x<16;x+=.5)clap(ac,out,at(x),.12);
     if(drop&&(k==1||k==5))zap(ac,out,at(15));
     // drums
     const kick=!brk&&!(P==0&&k<4);
     for(let x=0;x<16;x+=4)if(kick&&!cut(x))boom(ac,out,at(x),1.1,40,.28);
     if(P>0&&!brk)for(let x=2;x<16;x+=4)if(!cut(x))open(ac,out,at(x),.08);
     if(drop)for(let x=0;x<16;x++)if(!cut(x))hat(ac,out,at(x),x%4==2?.02:.045);
     if((drop||P==7||(P==1&&k>3))&&!last)for(const x of[4,12])clap(ac,out,at(x),.24);
     if(brk&&k>3)for(let x=0;x<16;x+=2)hat(ac,out,at(x),.03);
     // bass: closed in the intro, opening through the build, a wobbling detuned saw in the drops, sub underneath
     if(!brk||k>5)for(const[x,o,l]of RIFF){if(cut(x))continue;const wob=drop?(x%4<2?2600:900):P==1?400+180*k:P==7?500+200*k:300+40*k;
      voice(ac,out,at(x),r+o-12,s*l*.92,drop?.13:.10,{det:drop?[-14,0,14]:[0],a:wob,b:drop?160:200,q:drop?9:5,sw:s*l});
      if(drop||P==7)tone(ac,out,at(x),r-24,s*l*.9,.22,{type:'sine'})}
     // pads in the break and under the hook
     if((brk||P==3||P==6)&&n%2==0)CH[r].forEach(m=>voice(ac,out,t,m-12,s*31,brk?.02:.012,{a:700,b:1800,q:.7,at:.6,det:[-9,9]}));
     // arp in the build, break and drops
     if((P==1&&k>3)||brk||P==2||P==5)for(let x=0;x<16;x++)if(!cut(x))voice(ac,out,at(x),CH[r][0]+ARP[x%8]-(x>7?12:0),s*.9,brk?.05:.035,{type:'square',a:brk?1200+300*k:3000,b:500,q:4,pluck:1});
     // the hook
     if(P==3||P==6)for(const[x,m,l,to]of HOOK[n&1])if(!cut(x))tone(ac,out,at(x),m,s*l*.95,.06,{duty:.25,vib:10,at:.01,to:to??null})});
    // 13 Turnover: electro breaks, 150 bpm, A minor. Broken kick, gliding 808 bass, robot chord stabs. Its transitions:
    // gated stutter builds, a rewind, sub drops and reverse cymbals. Sections: intro, groove, drop A, drop B, break, drop A, drop B+hook, groove.
    {const snare=(ac,o,t,v=.25)=>{noise(ac,o,t,.13,v,1800,.8);tone(ac,o,t,55,.07,v*.5,{type:'triangle'})},
      subdrop=(ac,o,t,d)=>tone(ac,o,t,45,d,.35,{type:'sine',to:21}),
      rewind=(ac,o,t,d)=>{fx(ac,o,t,d,.14,7000,150,1.5);tone(ac,o,t,88,d,.06,{type:'sawtooth',to:40})},
      cym=(ac,o,t,d)=>fx(ac,o,t,d,.09,9000,9000,.5,1),
      RT=[33,33,36,31],KICK=[0,6,10],BL=[[0,0,3],[3,0,1],[6,12,2,0],[10,0,2],[13,3,1],[14,5,2,7]],
      STAB=[[[0,57,60,64],[3,57,60,64],[8,55,60,64],[11,57,60,64]],[[0,53,57,60],[3,53,57,60],[6,55,59,62],[12,57,60,64]]],
      HK=[[0,81,3],[4,79,1],[6,76,2],[8,79,2],[10,81,4,83],[14,76,2]];
     TK('Turnover',150,64,.42,({ac,out,n,t,s,at,P,k})=>{const r=RT[(n>>1)%4],brk=P==4,drop=P==2||P==3||P==5||P==6,last=k==7,gate=last&&(P==0||brk),rw=last&&(P==3||P==7);
      // transitions
      if(k==0&&n>0&&(drop||P==1))subdrop(ac,out,t,s*8);
      if(k==0&&drop)impact(ac,out,t,.8);
      if(brk&&k%2==1)cym(ac,out,at(8),s*8);
      if(rw)rewind(ac,out,at(8),s*8);
      if(gate)for(let x=0;x<16;x+=.5)voice(ac,out,at(x),r+(x>=8?12:0),s*.4,.04+.008*x,{type:'square',a:500+250*x,b:300,q:8,pluck:1});
      if(drop&&k==3)for(let x=8;x<16;x+=.5)snare(ac,out,at(x),.05+.015*(x-8));
      // drums: broken electro pattern, half time in the break
      const play=x=>!(rw&&x>=8)&&!gate;
      if(!brk&&(P>0||k>3))for(const x of KICK)if(play(x))boom(ac,out,at(x),1.05,44,.3);if(n%2&&!brk&&P>0&&play(13))boom(ac,out,at(13),.8,44,.2);
      if(P>0&&!brk)for(const x of[4,12])if(play(x))snare(ac,out,at(x));
      if(brk&&k<6){boom(ac,out,at(0),.8,44,.3);snare(ac,out,at(8),.18)}
      for(let x=0;x<16;x+=2)if(play(x))hat(ac,out,at(x),x%4?.06:.03);if(drop)for(const x of[3,7,11,15])if(play(x))hat(ac,out,at(x),.035);
      if(P==0&&!gate)for(const x of[4,12])noise(ac,out,at(x),.03,.10,3000,6);
      // 808 bass: gliding sine with a growl on top in the drops
      if(!(brk&&k<6)&&P>0)for(const[x,o,l,from]of BL){if(!play(x))continue;tone(ac,out,at(x),r+o-12,s*l*.95,.30,{type:'sine',from:from!=null?r+from-12:null});if(drop)voice(ac,out,at(x),r+o,s*l*.9,.06,{type:'sawtooth',a:1800,b:250,q:10,sw:s*l})}
      // robot chord stabs
      if((drop||P==7)&&!rw)for(const[x,...c]of STAB[n&1])c.forEach(m=>voice(ac,out,at(x),m,s*1.2,.035,{ft:'bandpass',type:'square',a:900+600*(x%4),b:2400,q:7,pluck:1}));
      // pads in the break, hook in drop B
      if(brk&&n%2==0)[57,60,64,67].forEach(m=>voice(ac,out,t,m,s*31,.016,{a:600,b:1600,q:.7,at:.8,det:[-10,10]}));
      if(P==6||(P==3&&n%2))for(const[x,m,l,to]of HK)if(play(x))tone(ac,out,at(x),m,s*l*.9,.055,{duty:.125,vib:8,to:to??null})});
    // 14 Skip Shot: UK garage / 2-step bass, 134 bpm, G minor. Swung shuffle, formant "vocal" chops, wobbling reese bass.
    // Its transitions: noise washes, a chop riser that speeds up from quarters to 32nds, and a beat-repeat stutter.
    {const VOW=[[730,1090],[300,2300],[570,840],[440,1020]],
      chop=(ac,o,t,m,d,v,w=0)=>VOW[w%4].forEach((f,i)=>voice(ac,o,t,m,d,v*(i?.6:1),{ft:'bandpass',type:'sawtooth',a:f,b:f*.92,q:9,pluck:1,det:[-6,6]})),
      wash=(ac,o,t,d,v=.1)=>fx(ac,o,t,d,v,1200,1200,.3,1),
      RT=[43,43,39,41],BR=[[0,0,1.5],[3,0,.8],[5,12,1],[7,0,1.5],[10,3,1],[12,7,1.5],[14,5,1.8]],
      CHP=[[[2,74,1,0],[5,74,1,1],[7,77,2,0],[11,70,1,2]],[[2,79,1,3],[4,77,1,0],[7,74,2,1],[12,72,2,2]]];
     TK('Skip Shot',134,64,.42,({ac,out,n,t,s,at,P,k})=>{const r=RT[(n>>1)%4],brk=P==4,drop=P==2||P==3||P==5||P==6,last=k==7,rep=last&&(P==2||P==5||P==7),sw=x=>at(x+(x%2?.33:0)),
      cut=x=>rep&&x>=8;
      // transitions
      if(k==0&&n>0&&drop)impact(ac,out,t,.75);
      if(last&&(P==1||P==3||P==6))wash(ac,out,t,s*16,.11);
      if(brk&&k>=4){const st=[4,2,1,.5][k-4];for(let x=0;x<16;x+=st)chop(ac,out,at(x),74+(k>5?(x/16*5|0):0),s*Math.min(st,1)*.8,.018+.003*x,x/st|0)}
      if(rep)for(const[x,l]of[[8,2],[10,2],[12,1],[13,1],[14,.5],[14.5,.5],[15,.25],[15.25,.25],[15.5,.25],[15.75,.25]]){boom(ac,out,at(x),.6,44,.08);chop(ac,out,at(x),74,s*l*.7,.02,0)}
      if(P==0&&last)zap(ac,out,at(14),.04);
      // drums: 2-step, kick 0 and 10 (and 7 on odd bars), snare 4 and 12, swung hats
      if(!brk&&(P>0||k>3)){for(const x of n%2?[0,7,10]:[0,10])if(!cut(x))boom(ac,out,at(x),1,46,.26);for(const x of[4,12])if(!cut(x))clap(ac,out,at(x),.2)}
      for(let x=0;x<16;x++)if(!cut(x)&&(x%2||drop))hat(ac,out,sw(x),x%4==2?.06:x%2?.05:.025);
      if(P>0&&!brk)for(const x of[6,14])if(!cut(x))open(ac,out,sw(x),.05);
      if(brk&&k<4)for(const x of[0,8])boom(ac,out,at(x),.6,46,.3);
      // reese bass, wobbling in the drops; sub under it
      if(P>0&&!(brk&&k<6))for(const[x,o,l]of BR){if(cut(x))continue;const wob=drop?[2400,700,1600,500][(x*2|0)%4]:600+100*k;voice(ac,out,sw(x),r+o-12,s*l,drop?.12:.08,{det:[-16,-4,8],a:wob,b:180,q:7,sw:s*l*.7});tone(ac,out,sw(x),r+o-24,s*l*.9,.24,{type:'sine'})}
      // vocal chops: intro, drops and the hook sections
      if((P==0&&k>1)||drop||P==7)for(const[x,m,l,w]of CHP[n&1])if(!cut(x))chop(ac,out,sw(x),m+(r-43),s*l,P==3||P==6?.03:.022,w);
      // pads
      if((brk||P==0)&&n%2==0)[r+19,r+22,r+26].forEach(m=>voice(ac,out,t,m,s*31,.014,{a:700,b:1500,q:.7,at:.7,det:[-9,9]}))})}}}}
 const chain=(ac,dest)=>{const g=ac.createGain(),lp=ac.createBiquadFilter(),c=ac.createDynamicsCompressor();lp.type='lowpass';lp.frequency.value=MUS.q?520:9500;lp.Q.value=.5;c.threshold.value=-14;c.ratio.value=4;g.connect(lp);lp.connect(c);c.connect(dest);return{g,lp,c}};
 let cur=null;
 MUS.start=ac=>{if(MUS.on||!ac)return;MUS.on=1;const K=MUS.over??MUS.trk,T=MUS.TR[K]||MUS.TR[0],C=chain(ac,ac.destination),now=ac.currentTime;cur={ac,T,...C,next:now+.12};MUS.lp=C.lp;MUS.ac=ac;if(MUS.was!=K){MUS.step=0;MUS.looped=0;MUS.was=K}C.g.gain.setValueAtTime(.0001,now);C.g.gain.linearRampToValueAtTime(T.vol,now+.4);const me=cur,go=()=>{if(me.next<ac.currentTime-.3)me.next=ac.currentTime+.1;while(me.next<ac.currentTime+1.2){T.play(ac,me.g,MUS.step,me.next);me.next+=T.bar;if(++MUS.step>=T.bars){MUS.step=0;MUS.looped=1}}};go();me.timer=setInterval(go,250)};
 MUS.stop=()=>{if(!MUS.on)return;MUS.on=0;const c=cur,t=c.ac.currentTime;cur=null;clearInterval(c.timer);c.g.gain.cancelScheduledValues(0);c.g.gain.setValueAtTime(c.T.vol,t);c.g.gain.linearRampToValueAtTime(.0001,t+.22);setTimeout(()=>{c.g.disconnect();c.c.disconnect()},350)};
 // muffle the beat while a pressure putt is on the line
 MUS.mood=q=>{q=!!q;if(MUS.q==q)return;MUS.q=q;if(MUS.lp&&MUS.ac)MUS.lp.frequency.setTargetAtTime(q?520:9500,MUS.ac.currentTime,.18)};
 MUS.render=async(k=0,bars)=>{const T=MUS.TR[k],n=bars||T.bars,ac=new OfflineAudioContext(1,Math.ceil(44100*(n*T.bar+.5)),44100),{g}=chain(ac,ac.destination);PW={};g.gain.value=T.vol;for(let i=0;i<n;i++)T.play(ac,g,i,.05+i*T.bar);const b=await ac.startRendering();PW={};return b};}
