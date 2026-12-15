// DAILY SHAPE (v1.43): a card at the top of the Training tab. Each day picks three Shot Shape Training stages (the
// same three on every device, from the day number), one from each of three different groups. One try at each,
// 0-3 stars a throw, 9 at most. Any stage can come up, unlocked or not; a short tip names the throw.
// A stage counts as tried the moment it starts, so leaving and coming back does not give a second try.
// Per player: q.ds = {d: day, st: [stars or 0 or null]}, q.st.dsr = run of days in a row (all three thrown),
// q.st.dsl = last day finished, q.st.dsb = best run. Seven days in a row opens the Shape Shifter trail (t12).
const DS_N=3;
function dsPick(d){const r=k=>hash(d*7.13+k*3.71),gs=TRN.map((_,gi)=>gi).sort((a,b)=>r(a)-r(b)).slice(0,DS_N);
 return gs.map((gi,n)=>{const L=trnStages(TRN[gi]),C=L.map((x,si)=>[x,si]).filter(([x])=>x.i>=1&&x.i<=4);return{gi,si:C[Math.floor(r(10+n)*C.length)%C.length][1]}})}
const dsDay=()=>dayN(Date.now());
function dsMine(q=meQ()){const d=dsDay();if(q.ds?.d!==d)q.ds={d,st:Array(DS_N).fill(null)};return q.ds}
function dsGo(k){const q=meQ(),M=dsMine(q),P=dsPick(M.d)[k];if(M.st[k]==null){M.st[k]=0;save()}else return dsCard();
 trnGo(P.gi,P.si,{g:P.gi,s:P.si,n:0,best:0,pts:0,streak:0,ds:{k}});const{s}=trnStages(TRN[P.gi])[P.si];tip(`Daily Shape ${k+1} of ${DS_N}: ${s.n}`,`${trnHint(s)}. One try.`)}
function dsEnd(o){const T=R.trn,h=HS()[0],q=meQ(),M=dsMine(q),k=T.ds.k,{s,i}=trnStages(TRN[T.g])[T.s],[st,why]=trnGrade(o,h,s,i);mode='after';M.st[k]=st;
 const done=M.st.every(x=>x!=null),tot=M.st.reduce((a,x)=>a+(x||0),0);q.st=q.st||{};
 if(done&&q.st.dsl!==M.d){q.st.dsr=q.st.dsl===M.d-1?(q.st.dsr||0)+1:1;q.st.dsl=M.d;q.st.dsb=Math.max(q.st.dsb||0,q.st.dsr)}save();try{ulCheck(q)}catch(e){}
 const nx=M.st.findIndex(x=>x==null);say1(st?'⭐'.repeat(st):'No stars',`${why}${done?` Today: ${tot} of ${DS_N*3} stars.`:''}`);
 acts([...(nx>=0?[[`Shape ${nx+1} of ${DS_N}`,()=>dsGo(nx),'y']]:[['Daily Shape',dsCard,'y']]),['Replay',()=>replay(o)],['Training',()=>career('trn')]]);hud()}
// the card: today's three shapes, your stars, and the run of days
function dsBox(){const q=meQ(),M=dsMine(q),P=dsPick(M.d),run=q.st?.dsl>=M.d-1?q.st?.dsr||0:0,x=document.createElement('div');x.className='wni dsc';
 const tot=M.st.reduce((a,v)=>a+(v||0),0),done=M.st.every(v=>v!=null);
 x.innerHTML=`<b>📅 Daily Shape</b><p>Three shapes, one try each. New ones every day.${done?` Today: <span style="font-weight:800;color:#ffd84a">${tot} of ${DS_N*3} ⭐</span>.`:''}${run?` ${run} day${run>1?'s':''} in a row.`:''}${(q.st?.dsb||0)<7?' Play 7 days in a row for the Shape Shifter trail.':''}</p><div class="row"></div>`;
 btns(x.querySelector('.row'),P.map((p,k)=>{const{s,i}=trnStages(TRN[p.gi])[p.si],v=M.st[k];return[`${s.n}, ${['','Ring 20','Ring 12','Obstacle','Hoop'][i]} ${v==null?'·':v?'⭐'.repeat(v):'✗'}`,()=>dsGo(k),v==null?'y':'p']}));return x}
function dsCard(){career('trn')}
{const e0=trnEnd;trnEnd=function(o){if(R?.trn?.ds)return dsEnd(o);return e0.apply(this,arguments)}}
{const c0=career;career=function(tab){c0.apply(this,arguments);if(tab!='trn')return;const W=$('#pan #car');if(W)W.prepend(dsBox())}}
