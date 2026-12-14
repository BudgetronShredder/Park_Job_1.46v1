// GIF: turns any clip into a looping GIF that fits Discord's free limit.
function lzw(px,bits,out){let cs=bits+1,cl=1<<bits,next=cl+2,cur=0,nb=0,blk=[];const tab=new Int32Array(1<<21).fill(-1);let gen=[];
 const put=c=>{cur|=c<<nb;nb+=cs;while(nb>=8){blk.push(cur&255);cur>>>=8;nb-=8;if(blk.length==255){out.push(255,...blk);blk=[]}}};
 out.push(bits);put(cl);let p=px[0];for(let i=1;i<px.length;i++){const k=px[i],key=p<<8|k,c=tab[key];if(c>=0){p=c;continue}put(p);if(next<4096){tab[key]=next;gen.push(key);if(next==1<<cs)cs++;next++}else{put(cl);for(const q of gen)tab[q]=-1;gen=[];next=cl+2;cs=bits+1}p=k}
 put(p);put(cl+1);if(nb>0)blk.push(cur&255);if(blk.length)out.push(blk.length,...blk);out.push(0)}
function cut(H,n){let B=[[...H.keys()]];const st=b=>{let r=[99,99,99],R=[0,0,0],w=0;for(const k of b){w+=H.get(k);const c=[k>>10,k>>5&31,k&31];for(let i=0;i<3;i++){r[i]=Math.min(r[i],c[i]);R[i]=Math.max(R[i],c[i])}}const d=R.map((x,i)=>x-r[i]),a=d.indexOf(Math.max(...d));return{b,a,s:d[a]*Math.pow(w,.45)}};
 B=B.map(st);while(B.length<n){B.sort((x,y)=>y.s-x.s);const t=B[0];if(t.b.length<2||!t.s)break;B.shift();const sh=10-5*t.a;t.b.sort((x,y)=>(x>>sh&31)-(y>>sh&31));let w=0,h=0;for(const k of t.b)w+=H.get(k);let i=0;while(i<t.b.length-1&&(h+=H.get(t.b[i++]))<w/2);B.push(st(t.b.slice(0,i)),st(t.b.slice(i)))}
 return B.map(({b})=>{let s=[0,0,0],w=0;for(const k of b){const q=H.get(k);w+=q;s[0]+=q*(k>>10);s[1]+=q*(k>>5&31);s[2]+=q*(k&31)}return s.map(x=>Math.round(x/w*255/31))})}
// draw(g,W,H,t) must be callable in time order. Returns a Blob.
async function makeGif(draw,dur,onp,W=640,H=360,fps=12.5,maxB=9.4e6,redo){const[c,g]=mk(W,H),n=Math.ceil(dur*fps),fr=[],hist=new Map();g.imageSmoothingQuality='high';
 for(let i=0;i<n;i++){draw(g,W,H,i/fps);const d=g.getImageData(0,0,W,H).data,f=new Uint16Array(W*H);for(let j=0;j<f.length;j++){f[j]=(d[j*4]>>3)<<10|(d[j*4+1]>>3)<<5|d[j*4+2]>>3}if(i%3==0)for(let j=0;j<f.length;j+=7)hist.set(f[j],(hist.get(f[j])||0)+1);fr.push(f);if(i%3==0){onp(i/n*.6);await new Promise(r=>setTimeout(r))}}
 const pal=cut(hist,128),lut=new Int16Array(32768).fill(-1),near=k=>{let b=1e9,m=0;const r=(k>>10)*8.23,G=(k>>5&31)*8.23,B=(k&31)*8.23;for(let i=0;i<pal.length;i++){const p=pal[i],e=(p[0]-r)**2*2+(p[1]-G)**2*4+(p[2]-B)**2*3;if(e<b){b=e;m=i}}return lut[k]=m};
 const s=a=>[a&255,a>>8],parts=[];let o=[...'GIF89a'].map(x=>x.charCodeAt());o.push(...s(W),...s(H),0xf6,0,0);for(let i=0;i<128;i++)o.push(...(pal[i]||[0,0,0]));o.push(0x21,0xff,11,...[...'NETSCAPE2.0'].map(x=>x.charCodeAt()),3,1,0,0,0);let size=0;
 const flush=()=>{const u=new Uint8Array(o);size+=u.length;parts.push(u);o=[]};
 for(let i=0;i<n;i++){const f=fr[i],px=new Uint8Array(f.length);for(let j=0;j<f.length;j++){const q=lut[f[j]];px[j]=q<0?near(f[j]):q}fr[i]=null;o.push(0x21,0xf9,4,0,...s(Math.round((i==n-1?.6:0)*100+100/fps)),0,0,0x2c,0,0,0,0,...s(W),...s(H),0);lzw(px,7,o);flush();if(i%2==0){onp(.6+i/n*.4);await new Promise(r=>setTimeout(r))}}
 o.push(0x3b);flush();if(size>maxB&&W>400)return makeGif(redo(),dur,onp,W>500?500:400,W>500?282:226,W>500?12.5:10,maxB,redo);return new Blob(parts,{type:'image/gif'})}
