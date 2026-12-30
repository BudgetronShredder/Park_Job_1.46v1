// Found discs and owner stamps. A lost disc can turn up by the fairway on the way to your next throw, at most one a round
// and about 1 round in 3, whatever you threw. With a number you call the owner and earn their stamp; with none it goes in
// the lost-and-found box, and every 3 drop-offs earn a stamp. A stamp goes on the disc you last threw and only changes its look.
const OWNERS = [{"id": "dusty", "owner": "Dusty", "discName": "Lucky 7", "stampText": "LUCKY SEVEN", "phone": "555-0142", "line": "No way, my Lucky 7! I had given up on it.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"220\" height=\"220\" viewBox=\"-55 -55 110 110\"><defs><linearGradient id=\"gdusty\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6c0\"/><stop offset=\".45\" stop-color=\"#f3c33c\"/><stop offset=\".65\" stop-color=\"#ffeda0\"/><stop offset=\"1\" stop-color=\"#c8890f\"/></linearGradient></defs>\n<circle r=\"52\" fill=\"url(#gdusty)\" stroke=\"#3b1d05\" stroke-width=\"4\"/><circle r=\"47\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/><g transform=\"translate(0 -5) scale(.95)\"><path d=\"M-15 -19H17V-12L2 19H-10L5 -10H-8V-5H-15Z\" fill=\"#3b1d05\"/></g>\n<path id=\"pdusty\" d=\"M-40 0A40 40 0 0 0 40 0\" fill=\"none\"/><text font-family=\"Arial\" font-size=\"10.5\" font-weight=\"900\" fill=\"#3b1d05\"><textPath href=\"#pdusty\" startOffset=\"50%\" text-anchor=\"middle\">LUCKY SEVEN</textPath></text></svg>"}, {"id": "moe", "owner": "Moe", "discName": "Reward: one taco", "stampText": "TACO DEBT", "phone": "555-0143", "line": "You found it! I owe you one taco.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"220\" height=\"220\" viewBox=\"-55 -55 110 110\"><defs><linearGradient id=\"gmoe\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6c0\"/><stop offset=\".45\" stop-color=\"#f3c33c\"/><stop offset=\".65\" stop-color=\"#ffeda0\"/><stop offset=\"1\" stop-color=\"#c8890f\"/></linearGradient></defs>\n<circle r=\"52\" fill=\"url(#gmoe)\" stroke=\"#3b1d05\" stroke-width=\"4\"/><circle r=\"47\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/><g transform=\"translate(0 -5) scale(.95)\"><path d=\"M-22 12A22 24 0 0 1 22 12Z\" fill=\"#3b1d05\"/><path d=\"M-20 -4l5-6 6 4 6-8 7 7 7-5 6 6 4 4\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g>\n<path id=\"pmoe\" d=\"M-40 0A40 40 0 0 0 40 0\" fill=\"none\"/><text font-family=\"Arial\" font-size=\"10.5\" font-weight=\"900\" fill=\"#3b1d05\"><textPath href=\"#pmoe\" startOffset=\"50%\" text-anchor=\"middle\">TACO DEBT</textPath></text></svg>"}, {"id": "tilly", "owner": "Tilly", "discName": "Found by a duck", "stampText": "DUCK APPROVED", "phone": "555-0144", "line": "A duck had it last time. You are a big step up.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"220\" height=\"220\" viewBox=\"-55 -55 110 110\"><defs><linearGradient id=\"gtilly\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6c0\"/><stop offset=\".45\" stop-color=\"#f3c33c\"/><stop offset=\".65\" stop-color=\"#ffeda0\"/><stop offset=\"1\" stop-color=\"#c8890f\"/></linearGradient></defs>\n<circle r=\"52\" fill=\"url(#gtilly)\" stroke=\"#3b1d05\" stroke-width=\"4\"/><circle r=\"47\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/><g transform=\"translate(0 -5) scale(.95)\"><path d=\"M-20 4C-12 18 14 18 20 -2L8 2C8 -4 14 -4 14 -12A9 9 0 0 0 -4 -11C-4 -4 0 -3 -2 2C-8 2 -14 0 -20 4Z\" fill=\"#3b1d05\"/><path d=\"M13 -14l10 2-9 5z\" fill=\"#3b1d05\"/></g>\n<path id=\"ptilly\" d=\"M-40 0A40 40 0 0 0 40 0\" fill=\"none\"/><text font-family=\"Arial\" font-size=\"9.5\" font-weight=\"900\" fill=\"#3b1d05\"><textPath href=\"#ptilly\" startOffset=\"50%\" text-anchor=\"middle\">DUCK APPROVED</textPath></text></svg>"}, {"id": "gus", "owner": "Gus", "discName": "Last seen in tree", "stampText": "TREE SURVIVOR", "phone": "555-0145", "line": "It came out of the tree? I waited an hour.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"220\" height=\"220\" viewBox=\"-55 -55 110 110\"><defs><linearGradient id=\"ggus\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6c0\"/><stop offset=\".45\" stop-color=\"#f3c33c\"/><stop offset=\".65\" stop-color=\"#ffeda0\"/><stop offset=\"1\" stop-color=\"#c8890f\"/></linearGradient></defs>\n<circle r=\"52\" fill=\"url(#ggus)\" stroke=\"#3b1d05\" stroke-width=\"4\"/><circle r=\"47\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/><g transform=\"translate(0 -5) scale(.95)\"><path d=\"M-4 20L-3 2H3L4 20Z\" fill=\"#3b1d05\"/><path d=\"M0 -22L16 -3H8L20 10H-20L-8 -3H-16Z\" fill=\"#3b1d05\"/></g>\n<path id=\"pgus\" d=\"M-40 0A40 40 0 0 0 40 0\" fill=\"none\"/><text font-family=\"Arial\" font-size=\"9.5\" font-weight=\"900\" fill=\"#3b1d05\"><textPath href=\"#pgus\" startOffset=\"50%\" text-anchor=\"middle\">TREE SURVIVOR</textPath></text></svg>"}, {"id": "rosa", "owner": "Rosa", "discName": "Mom said I could", "stampText": "MOM APPROVED", "phone": "555-0146", "line": "Thank you! My mom says you seem nice.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"220\" height=\"220\" viewBox=\"-55 -55 110 110\"><defs><linearGradient id=\"grosa\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6c0\"/><stop offset=\".45\" stop-color=\"#f3c33c\"/><stop offset=\".65\" stop-color=\"#ffeda0\"/><stop offset=\"1\" stop-color=\"#c8890f\"/></linearGradient></defs>\n<circle r=\"52\" fill=\"url(#grosa)\" stroke=\"#3b1d05\" stroke-width=\"4\"/><circle r=\"47\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/><g transform=\"translate(0 -5) scale(.95)\"><path d=\"M0 18C-30 -2 -18 -24 0 -10C18 -24 30 -2 0 18Z\" fill=\"#3b1d05\"/></g>\n<path id=\"prosa\" d=\"M-40 0A40 40 0 0 0 40 0\" fill=\"none\"/><text font-family=\"Arial\" font-size=\"10.5\" font-weight=\"900\" fill=\"#3b1d05\"><textPath href=\"#prosa\" startOffset=\"50%\" text-anchor=\"middle\">MOM APPROVED</textPath></text></svg>"}, {"id": "benny", "owner": "Benny", "discName": "Too much hyzer", "stampText": "HYZER CLUB", "phone": "555-0147", "line": "Let me guess. Hard left, into the weeds?", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"220\" height=\"220\" viewBox=\"-55 -55 110 110\"><defs><linearGradient id=\"gbenny\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6c0\"/><stop offset=\".45\" stop-color=\"#f3c33c\"/><stop offset=\".65\" stop-color=\"#ffeda0\"/><stop offset=\"1\" stop-color=\"#c8890f\"/></linearGradient></defs>\n<circle r=\"52\" fill=\"url(#gbenny)\" stroke=\"#3b1d05\" stroke-width=\"4\"/><circle r=\"47\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/><g transform=\"translate(0 -5) scale(.95)\"><path d=\"M5 -23L-15 4H-2L-7 22L16 -7H2Z\" fill=\"#3b1d05\"/></g>\n<path id=\"pbenny\" d=\"M-40 0A40 40 0 0 0 40 0\" fill=\"none\"/><text font-family=\"Arial\" font-size=\"10.5\" font-weight=\"900\" fill=\"#3b1d05\"><textPath href=\"#pbenny\" startOffset=\"50%\" text-anchor=\"middle\">HYZER CLUB</textPath></text></svg>"}, {"id": "pearl", "owner": "Pearl", "discName": "Return to pond", "stampText": "POND PATROL", "phone": "555-0148", "line": "Dry? It has never come back to me dry.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"220\" height=\"220\" viewBox=\"-55 -55 110 110\"><defs><linearGradient id=\"gpearl\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6c0\"/><stop offset=\".45\" stop-color=\"#f3c33c\"/><stop offset=\".65\" stop-color=\"#ffeda0\"/><stop offset=\"1\" stop-color=\"#c8890f\"/></linearGradient></defs>\n<circle r=\"52\" fill=\"url(#gpearl)\" stroke=\"#3b1d05\" stroke-width=\"4\"/><circle r=\"47\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/><g transform=\"translate(0 -5) scale(.95)\"><path d=\"M-20 0C-8 -16 8 -14 14 0C8 14 -8 16 -20 0Z\" fill=\"#3b1d05\"/><path d=\"M12 0L23 -11V11Z\" fill=\"#3b1d05\"/><circle cx=\"-9\" cy=\"-3\" r=\"2.6\" fill=\"#ffe9a0\"/></g>\n<path id=\"ppearl\" d=\"M-40 0A40 40 0 0 0 40 0\" fill=\"none\"/><text font-family=\"Arial\" font-size=\"10.5\" font-weight=\"900\" fill=\"#3b1d05\"><textPath href=\"#ppearl\" startOffset=\"50%\" text-anchor=\"middle\">POND PATROL</textPath></text></svg>"}, {"id": "walt", "owner": "Walt", "discName": "World champ (2nd card)", "stampText": "SECOND CARD", "phone": "555-0149", "line": "The champ thanks you. Second card, but still.", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"220\" height=\"220\" viewBox=\"-55 -55 110 110\"><defs><linearGradient id=\"gwalt\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6c0\"/><stop offset=\".45\" stop-color=\"#f3c33c\"/><stop offset=\".65\" stop-color=\"#ffeda0\"/><stop offset=\"1\" stop-color=\"#c8890f\"/></linearGradient></defs>\n<circle r=\"52\" fill=\"url(#gwalt)\" stroke=\"#3b1d05\" stroke-width=\"4\"/><circle r=\"47\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/><g transform=\"translate(0 -5) scale(.95)\"><path d=\"M-21 14L-24 -14L-10 -2L0 -21L10 -2L24 -14L21 14Z\" fill=\"#3b1d05\"/><path d=\"M-20 20H20\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g>\n<path id=\"pwalt\" d=\"M-40 0A40 40 0 0 0 40 0\" fill=\"none\"/><text font-family=\"Arial\" font-size=\"10.5\" font-weight=\"900\" fill=\"#3b1d05\"><textPath href=\"#pwalt\" startOffset=\"50%\" text-anchor=\"middle\">SECOND CARD</textPath></text></svg>"}, {"id": "box", "owner": "Lost & Found", "discName": "3 numberless discs", "stampText": "LOST AND FOUND", "phone": null, "line": "", "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"220\" height=\"220\" viewBox=\"-55 -55 110 110\"><defs><linearGradient id=\"gbox\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6c0\"/><stop offset=\".45\" stop-color=\"#f3c33c\"/><stop offset=\".65\" stop-color=\"#ffeda0\"/><stop offset=\"1\" stop-color=\"#c8890f\"/></linearGradient></defs>\n<circle r=\"52\" fill=\"url(#gbox)\" stroke=\"#3b1d05\" stroke-width=\"4\"/><circle r=\"47\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/><g transform=\"translate(0 -5) scale(.95)\"><path d=\"M-20 -6L0 -15L20 -6V13L0 22L-20 13ZM-20 -6L0 3L20 -6M0 3V22\" fill=\"none\" stroke=\"#3b1d05\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g>\n<path id=\"pbox\" d=\"M-40 0A40 40 0 0 0 40 0\" fill=\"none\"/><text font-family=\"Arial\" font-size=\"9.5\" font-weight=\"900\" fill=\"#3b1d05\"><textPath href=\"#pbox\" startOffset=\"50%\" text-anchor=\"middle\">LOST AND FOUND</textPath></text></svg>"}];
const RANSOM_ART = `<svg viewBox="0 0 320 610" width="320" height="610" style="position:absolute;left:0;top:0">
<defs><filter id="rnw" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence baseFrequency=".045" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
<g opacity=".34"><image href="DISCSRC" x="14" y="112" width="292" height="292"/></g>
<g opacity=".8" filter="url(#rnw)" stroke="#33261f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
 <path fill="#c18d6b" d="M150 396L112 398L98 406L97 417L107 424L146 424Z"/>
 <path fill="#c18d6b" d="M148 423L108 424L94 433L95 445L106 452L148 450Z"/>
 <path fill="#c18d6b" d="M152 450L118 452L107 461L109 472L122 478L162 470Z"/>
 <path fill="#d9a681" d="M132 396L188 386L226 402L246 436L252 492L268 548L196 570L178 512L150 484L126 452L118 420Z"/>
 <path fill="#dfae89" d="M188 440L172 420L150 392L132 362L126 342L132 330L146 327L157 335L172 358L196 382L222 402L238 432L230 462Z"/>
 <path fill="#c48d6a" stroke="none" opacity=".7" d="M188 440C206 458 218 462 232 456L246 440L252 492L268 548L240 556L222 500Z"/>
 <path fill="#f0cdb4" stroke-width="1.5" d="M133 336L143 332L152 339L157 352L148 356L138 346Z"/>
 <path fill="none" stroke-width="1.6" d="M152 372L164 366M156 378L166 373M186 440C196 446 204 446 212 442M101 408L108 410M98 436L106 438M206 486L220 520M214 482L228 514M224 480L234 506"/>
 <path fill="#3f4247" d="M186 546L274 522L312 610L220 632Z"/>
 <path fill="#565a60" d="M186 546L274 522L282 540L192 566Z"/>
 <path fill="none" stroke-width="1.5" d="M204 544L210 558M222 539L228 553M240 534L247 548M258 529L265 543M234 580L250 608"/>
</g></svg>`;
const FIND_ODDS = 1 / 3,
  ownerOf = id => OWNERS.find(o => o.id == id),
  STIMG = {};
for (const o of OWNERS) {
  const i = (STIMG[o.id] = new Image());
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.svg);
}
// the foil mark sits near the bottom of the disc. Draws onto a copy of the disc picture, s pixels wide.
function stamped(base, id, s) {
  const [c, g] = mk(s, s),
    w = s * 0.25;
  g.drawImage(base, 0, 0, s, s);
  g.drawImage(STIMG[id], s / 2 - w / 2, s * 0.785 - w / 2, w, w);
  return c;
}
const stReady = id => STIMG[id]?.complete && STIMG[id].naturalWidth;
// the close-up picture on the disc bag screen
function closeUp(img, d) {
  if (!d.mk || !stReady(d.mk)) return;
  const i = new Image();
  i.onload = () => (img.src = stamped(i, d.mk, 512).toDataURL());
  i.src = `discs/${d.m}-512.png`;
}
const findOn = () =>
  R && !lab && !R.prac && !R.live && !R.duel && !R.day && R.les == null && R.tut == null && course(R.course).id != 'meadows';
// called once the next throw is set up: decides the round's find, lays the disc by the lie, and offers to pick it up
function findSpot(h) {
  h.ld = null;
  findOff();
  if (!findOn()) return;
  if (R.find === undefined) {
    const n = HS().length;
    R.find =
      Math.random() < FIND_ODDS
        ? { h: R.hole + ((Math.random() * Math.max(1, n - R.hole - 1)) | 0), num: Math.random() < 0.5 ? 1 : 0, m: MOLDS[(Math.random() * MOLDS.length) | 0].id }
        : 0;
  }
  const f = R.find,
    s = me();
  if (!f || f.done || R.hole < f.h || s.tee || s.done || !s.tm) return;
  const a = Math.atan2(h.bx - s.lie.x, h.len - s.lie.z),
    fwd = 14,
    side = 7;
  h.ld = {
    x: s.lie.x + Math.sin(a) * fwd + Math.cos(a) * side,
    z: s.lie.z + Math.cos(a) * fwd - Math.sin(a) * side,
    n: 0,
    d: { m: f.m, c: mold(f.m).c, g: 'Plain', gc: '#ffffff', t: '' }
  };
  setTimeout(findCard, 60);
}
function findOff() {
  $('#fnd')?.remove();
}
function findCard() {
  findOff();
  if (mode != 'aim' || !findOn() || !R.find || R.find.done || !H().ld || !$('#pan').hidden || $('#rlf')) return;
  const d = document.createElement('div');
  d.id = 'fnd';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-label', 'Lost disc');
  d.innerHTML = `<b>A disc by the fairway!</b><p></p><button class="y">Pick it up</button>`;
  d.querySelector('p').textContent = `${cadOf(P(R.cur)).n} spotted somebody's lost disc.`;
  d.querySelector('button').onclick = () => {
    findOff();
    snd('bark');
    findScreen();
  };
  document.body.append(d);
}
// put a stamp on the disc last thrown, and remember it was earned
function earnStamp(q, id, m) {
  (q.stm = q.stm || {})[m] = id;
  q.st['own_' + id] = 1;
}
function findDone(q) {
  R.find.done = 1;
  H().ld = null;
  bagOf(q);
  save();
  pan();
  hud();
  ulCheck(q);
}
function findResult(q, m, id, html) {
  const o = ownerOf(id),
    p = pan(
      `<div class="fnd">${html}<div class="got"><img alt="" src="${STIMG[id].src}"><p></p></div><div class="row"></div></div>`
    );
  p.querySelector('.got p').textContent =
    id == 'box'
      ? `That makes 3 drop-offs. The Lost and Found stamp is now on your ${mold(m).name}.`
      : `${o.owner}'s "${o.stampText}" stamp is now on your ${mold(m).name}.`;
  btns(p.querySelector('.row'), [['Back to the round', () => findDone(q), 'y']]);
}
function findScreen() {
  const q = P(R.cur),
    f = R.find,
    m = me().tm;
  if (!f.num) {
    const p = pan(
      `<div class="fnd"><h2>No number on it</h2><img class="fdisc" alt="" src="discs/${f.m}-512.png"><p>It goes in the course lost-and-found box.</p><div class="row"></div></div>`
    );
    btns(p.querySelector('.row'), [
      [
        'Drop it in the box',
        () => {
          const n = (q.st.lfb = (q.st.lfb || 0) + 1);
          q.st.ret = (q.st.ret || 0) + 1;
          f.done = 1;
          if (n % 3 == 0) {
            earnStamp(q, 'box', m);
            save();
            findResult(q, m, 'box', '<h2>Dropped off</h2>');
          } else {
            findDone(q);
            tip('Dropped off', `${n % 3} of 3 toward the Lost and Found stamp.`);
          }
        },
        'y'
      ]
    ]);
    return;
  }
  if (!f.owner) {
    const all = OWNERS.filter(o => o.id != 'box'),
      left = all.filter(o => !q.st['own_' + o.id]),
      L = left.length ? left : all;
    f.owner = L[(Math.random() * L.length) | 0].id;
    save();
  }
  const o = ownerOf(f.owner),
    p = pan(
      `<div class="fnd"><div class="phone"><small>Calling ${o.phone}</small><img class="fdisc" alt="" src="discs/${f.m}-512.png"><small class="ink"></small><h2></h2><p class="say"></p><div class="row"></div></div></div>`
    );
  p.querySelector('.ink').textContent = `The back says "${o.discName}"`;
  p.querySelector('h2').textContent = o.owner;
  p.querySelector('.say').textContent = `"${o.line}"`;
  const reply = html => {
    // both replies return the disc
    f.done = 1;
    q.st.ret = (q.st.ret || 0) + 1;
    earnStamp(q, o.id, m);
    save();
    findResult(q, m, o.id, html);
  };
  btns(p.querySelector('.row'), [
    ['I found your disc', () => reply(`<h2>Returned to ${o.owner}</h2>`), 'y'],
    ['Send the ransom note', () => reply(ransomNote(f.m)), 'p']
  ]);
}
const RANSOM = ['I HAVE YOUR', 'FRISBEE.', 'IF YOU EVER', 'WANT TO SEE', 'IT AGAIN,', 'CALL OR TEXT', 'ME BACK', 'NO POLICE'];
function ransomNote(m) {
  const col = [['#fbf3df', '#1c1a18'], ['#1c1a18', '#fbf3df'], ['#fbf3df', '#1c1a18'], ['#a8322a', '#fff7e8']],
    font = ['Georgia,serif', 'Arial,sans-serif', 'serif'],
    tilt = [-1.4, 0.8, 1.6, -0.6, 1.1, -1.8, 0.4];
  let k = 0;
  const lines = RANSOM.map(
    (l, n) =>
      '<p>' +
      l
        .split(' ')
        .map((w, i) => {
          const [b, f] = col[(n + i) % 4];
          return `<i style="background:${b};color:${f};font-family:${font[(n * 2 + i) % 3]};transform:rotate(${tilt[k++ % 7]}deg)">${w}</i>`;
        })
        .join('') +
      '</p>'
  ).join('');
  const z = Math.max(0.45, Math.min(1, (innerHeight - 250) / 610));
  return `<div class="note" style="zoom:${z.toFixed(2)}">${RANSOM_ART.replace('DISCSRC', `discs/${m}-512.png`)}<div>${lines}</div></div>`;
}
// the stamp collection, shown in the Locker
function stampShelf(q) {
  const d = document.createElement('div');
  d.className = 'shelf';
  d.innerHTML =
    `<h3>Stamps: ${OWNERS.filter(o => q.st?.['own_' + o.id]).length} of ${OWNERS.length}</h3>` +
    OWNERS.map(o => {
      const has = q.st?.['own_' + o.id];
      return `<figure class="${has ? '' : 'no'}"><img alt="" src="${STIMG[o.id].src}"><figcaption>${has ? o.owner : '?'}</figcaption></figure>`;
    }).join('');
  return d;
}
