// POSTCARDS (v1.43): one Blender-rendered card per course (postcards/<id>.webp, made by blender/make_postcards.py from
// the course's first hole). Opened from the Locker. A course's card turns from grey to colour the first time anyone on
// this device starts a round there; the stamp shows the course's Career tier and the postmark the date of that first round.
// Dates live in S.pc {courseId: 'YYYY-MM-DD'}. Courses played before v1.43 have no date, so their postmark has none.
const PCTC=['#7cc24a','#4aa3df','#e8a33a','#d0503c','#9b6be0'];// stamp colour per tier: Rec, Am, Advanced, Pro, Champion
function pcStamp(c){const id=COURSES[c]?.id;if(!id)return;S.pc=S.pc||{};if(!S.pc[id]){const d=new Date();S.pc[id]=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;save()}}
const pcHave=i=>!!(S.pc?.[COURSES[i].id])||(typeof crsPlayed=='function'&&crsPlayed(i));
function pcDate(s){if(!s)return'';const[y,m,d]=s.split('-');return`${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][m-1]} ${+d} ${y}`}
function pcCard(i,big){const C=COURSES[i],ok=pcHave(i),t=CTIER[C.id]??0,d=document.createElement('div');d.className='pcd'+(ok?'':' no')+(big?' big':'');
 d.innerHTML='<img alt=""><s><b></b><small></small></s><q><span></span><em></em></q>';d.querySelector('img').src=`postcards/${C.id}.webp`;
 const s=d.querySelector('s');s.style.background=PCTC[t];const sb=s.querySelector('b');sb.textContent=CAREER[t]?.n||'';if(sb.textContent.length>5)sb.className='l';s.querySelector('small').textContent='PARK JOB';
 d.querySelector('q span').textContent=C.name.toUpperCase();d.querySelector('q em').textContent=ok?pcDate(S.pc?.[C.id])||'★':'NOT YET';
 if(!ok)d.querySelector('q').hidden=true;return d}
function postcards(q){const n=COURSES.filter((_,i)=>pcHave(i)).length,p=pan(`<h2>Postcards</h2><p>${n} of ${COURSES.length} postmarked. Play a course to get its postmark.</p><div class="pcs"></div>`);
 COURSES.forEach((C,i)=>{const d=pcCard(i);d.onclick=()=>{const v=pan('<div class="pcv"></div>');v.querySelector('.pcv').append(pcCard(i,1));back(v,[['Postcards',()=>postcards(q),'y']])};p.querySelector('.pcs').append(d)});
 back(p,[['Locker',()=>locker(S.pl.indexOf(q)),'y']])}
