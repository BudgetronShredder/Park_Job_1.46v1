// CADDIE QUIPS (v1.43): now and then the caddie says one short line after a good or a bad shot. One shared pool for
// every caddie; the bubble carries the caddie's name. About 1 in 6 moments (aces always). Teasing stays gentle.
// Off with the "Caddie quips" button in the home menu (S.cq===0).
const QUIPS={
 ace:['I am framing that.','Did that just happen? That just happened.','Somebody call the local paper.','Chains are still ringing.','You owe everyone a round.'],
 birdie:['Birdie! Write it in pen.','Smooth. Do that again.','That is how it is done.','Under par looks good on you.','Nice and tidy.'],
 longputt:['From way downtown!','I did not even look. Okay, I looked.','Chains never saw it coming.','Long-range specialist.'],
 park:['Parked it. Tap-in time.','You could hand it to the basket from there.','That is a park job.','Beautiful. Barely need a putter.'],
 bomb:['That one had a passport.','Send it! And it sent.','Big arm today.','The birds are filing a complaint.'],
 ob:['I will go get it. Again.','Out of bounds, but full marks for distance.','That disc wanted to explore.','Let us call that a scouting throw.'],
 water:['It wanted a swim.','Fish say thanks.','Splash. I am not going in there.','Water hazard, meet disc.'],
 sand:['Beach day.','It wanted a sandcastle.','Sand in the disc again.'],
 miss:['Rattled out. Rude.','The chains were not home.','So close I could taste it.','Next one drops.'],
 picnic:['Sorry, folks!','Can we at least get a sandwich out of this?','Wrong kind of lunch break.'],
};
let QLAST='';
function quipKind(o,h,s,D0,D1){if(o.made)return s.thr==1&&!aim.putt?'ace':D0>40?'longputt':s.thr+s.pen<h.par?'birdie':'';
 if(o.ob)return o.ob=='pond'||o.ob=='river'||h.sea||h.isl?'water':'ob';if(o.pic)return'picnic';if(aim.putt)return D0<=33&&D1<=11?'miss':'';
 if(D1<=11&&D0>66)return'park';if(o.dist>350)return'bomb';if(o.tree)return'';if(inSand(h,o.x,o.z))return'sand';return''}
function quip(k,p){if(!k||S.cq===0||lab||!QUIPS[k])return;if(k!='ace'&&Math.random()>1/6)return;const L=QUIPS[k].filter(x=>x!=QLAST),t=L[Math.random()*L.length|0];QLAST=t;
 setTimeout(()=>qPop(cadOf(p).n,t),1100)}
function qPop(n,t){$('#quip')?.remove();const d=document.createElement('div');d.id='quip';d.setAttribute('role','status');const b=document.createElement('b');b.textContent=n;d.append(b,document.createTextNode(t));document.body.append(d);setTimeout(()=>d.classList.add('out'),2900);setTimeout(()=>d.remove(),3400)}
// the golfer grumbles the moment the disc first hits a tree (live throws only; the caddie stays quiet on trees). Called from field.js.
function treeSay(name){qPop(name||'You','Those Darn Trees!')}
