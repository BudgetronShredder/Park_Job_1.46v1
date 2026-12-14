// Small QR code maker (byte mode, error level M, versions 1-9). No libraries.
const QR=(()=>{
const EC=[0,10,16,26,18,24,16,18,22,22],NB=[0,1,1,1,2,2,4,4,4,5];
const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
const dcw=v=>Math.floor(raw(v)/8)-EC[v]*NB[v];
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&255};
const gen=d=>{const r=Array(d).fill(0);r[d-1]=1;let root=1;for(let i=0;i<d;i++){for(let j=0;j<d;j++){r[j]=mul(r[j],root);if(j+1<d)r[j]^=r[j+1]}root=mul(root,2)}return r};
const rem=(data,g)=>{const r=g.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);g.forEach((c,i)=>r[i]^=mul(c,f))}return r};
const MK=[(x,y)=>(x+y)%2==0,(x,y)=>y%2==0,(x,y)=>x%3==0,(x,y)=>(x+y)%3==0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2==0,(x,y)=>x*y%2+x*y%3==0,(x,y)=>(x*y%2+x*y%3)%2==0,(x,y)=>((x+y)%2+x*y%3)%2==0];
function make(text){
 const by=[...new TextEncoder().encode(text)];let v=1;while(v<=9&&12+by.length*8>dcw(v)*8)v++;if(v>9)return null;
 const bb=[],ap=(x,n)=>{for(let i=n-1;i>=0;i--)bb.push((x>>>i)&1)};ap(4,4);ap(by.length,8);for(const b of by)ap(b,8);
 const cap=dcw(v)*8;ap(0,Math.min(4,cap-bb.length));ap(0,(8-bb.length%8)%8);for(let p=0xEC;bb.length<cap;p^=0xEC^0x11)ap(p,8);
 const dc=[];for(let i=0;i<bb.length;i+=8){let x=0;for(let j=0;j<8;j++)x=x<<1|bb[i+j];dc.push(x)}
 const nb=NB[v],ec=EC[v],rw=Math.floor(raw(v)/8),ns=nb-rw%nb,sl=Math.floor(rw/nb),g=gen(ec),bl=[];
 for(let i=0,k=0;i<nb;i++){const d=dc.slice(k,k+sl-ec+(i<ns?0:1));k+=d.length;const e=rem(d,g);if(i<ns)d.push(0);bl.push(d.concat(e))}
 const all=[];for(let i=0;i<bl[0].length;i++)bl.forEach((b,j)=>{if(i!=sl-ec||j>=ns)all.push(b[i])});
 const N=v*4+17,M=[...Array(N)].map(()=>Array(N).fill(0)),F=[...Array(N)].map(()=>Array(N).fill(0)),set=(x,y,b)=>{M[y][x]=b?1:0;F[y][x]=1};
 for(let i=0;i<N;i++){set(6,i,i%2==0);set(i,6,i%2==0)}
 for(const[cx,cy]of[[3,3],[N-4,3],[3,N-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const x=cx+dx,y=cy+dy,d=Math.max(Math.abs(dx),Math.abs(dy));if(x>=0&&x<N&&y>=0&&y<N)set(x,y,d!=2&&d!=4)}
 if(v>1){const n=Math.floor(v/7)+2,st=Math.ceil((v*4+4)/(n*2-2))*2,P=[6];for(let p=N-7;P.length<n;p-=st)P.splice(1,0,p);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){if((i==0&&j==0)||(i==0&&j==n-1)||(i==n-1&&j==0))continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(P[i]+dx,P[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!=1)}}
 const fmt=m=>{const d=m;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,g=i=>(b>>>i)&1;
  for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
  for(let i=0;i<8;i++)set(N-1-i,8,g(i));for(let i=8;i<15;i++)set(8,N-15+i,g(i));set(8,N-8,1)};
 fmt(0);
 if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;for(let i=0;i<18;i++){const t=(b>>>i)&1,a=N-11+i%3,c=Math.floor(i/3);set(a,c,t);set(c,a,t)}}
 let i=0;for(let rt=N-1;rt>=1;rt-=2){if(rt==6)rt=5;for(let vt=0;vt<N;vt++)for(let j=0;j<2;j++){const x=rt-j,y=((rt+1)&2)==0?N-1-vt:vt;if(!F[y][x]&&i<all.length*8){M[y][x]=(all[i>>>3]>>>(7-(i&7)))&1;i++}}}
 const pen=A=>{let s=0;for(let k=0;k<2;k++)for(let a=0;a<N;a++){let run=1;for(let b=1;b<N;b++){const c=k?A[b][a]:A[a][b],p=k?A[b-1][a]:A[a][b-1];if(c==p)run++;else{if(run>=5)s+=run-2;run=1}}if(run>=5)s+=run-2}
  let dk=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){dk+=A[y][x];if(x<N-1&&y<N-1&&A[y][x]==A[y][x+1]&&A[y][x]==A[y+1][x]&&A[y][x]==A[y+1][x+1])s+=3}
  return s+Math.floor(Math.abs(dk*20-N*N*10)/(N*N))*10};
 let best=null,bs=1e9;for(let m=0;m<8;m++){const A=M.map(r=>r.slice());for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[y][x]&&MK[m](x,y))A[y][x]^=1;
  const keep=M.map(r=>r.slice());M.splice(0,N,...A);fmt(m);const s=pen(M);if(s<bs){bs=s;best=M.map(r=>r.slice())}M.splice(0,N,...keep.map(r=>r))}
 return best}
function draw(cv,text,px){const m=make(text);if(!m)return false;const N=m.length,q=4,s=Math.max(2,Math.floor((px||220)/(N+q*2)));cv.width=cv.height=s*(N+q*2);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#000';for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(m[y][x])g.fillRect((x+q)*s,(y+q)*s,s,s);return true}
return{make,draw}})();
if(typeof module!='undefined')module.exports=QR;
