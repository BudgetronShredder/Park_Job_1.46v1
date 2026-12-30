// GAME: saving, sound, turns, throwing, putting, scoring, the HUD.
const $ = q => document.querySelector(q),
  esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'),
  cv = $('#c'),
  g = cv.getContext('2d'),
  V = new View(),
  LOOKS = ['Oregon', 'Sk8r', 'Ace'],
  COLS = [
    '#ff3040',
    '#ff8a2e',
    '#ffe04a',
    '#7be04a',
    '#1f9a55',
    '#22c8c0',
    '#2f7bff',
    '#8a4ae0',
    '#ff5cb0',
    '#ffffff',
    '#b9c0de',
    '#2a1a2e'
  ];
const VER = '1.51'; // shown on the home page. Change it with every update.
const COURSES = [
    {
      id: 'meadows',
      name: 'Hoss Meadows',
      say: "A sunny warm-up loop through Hoss's home park. Mostly par 3s you can reach, then a par 4 and a par 5 that make you think. Best place to learn the meters.",
      map: 'meadows',
      holes: HOLES
    },
    ...['west', 'east'].map((k, j) => ({
      id: k,
      name: 'Riverbend ' + (j ? 'East' : 'West'),
      say: '18 long holes along the river.',
      map: k,
      holes: RIVERBEND[k].map((c, i) => fromMap(c, i, j))
    })),
    {
      id: 'barfield',
      name: 'Barfield Crescent',
      say: '18 par 3s. Open field holes, then tight woods.',
      map: 'barfield',
      holes: BARFIELD.barfield.map((c, i) => fromMap(c, i, 2, BARFIELD))
    },
    {
      id: 'steel',
      name: 'The Steelworks',
      say: 'An old steel mill turned disc golf course. Concrete walls block the direct route, so you ricochet off the yellow BANK panels. Containers and walls kill your speed.',
      map: 'steel',
      holes: STEEL
    },
    {
      id: 'moon',
      name: 'The Moon',
      say: 'Real moon physics: one sixth gravity and no air. Discs fly in a pure arc, so power and height are everything. The last hole is exactly a quarter mile.',
      map: 'moon',
      holes: MOON
    },
    {
      id: 'long',
      name: 'Big Drive',
      say: 'Six long holes for big arms. Every one gives you a choice: the blue SAFE zone, or the gold GO zone with water or out of bounds if you miss.',
      map: 'long',
      holes: LONG
    },
    {
      id: 'champ',
      name: 'Moon Champoeg',
      say: '18 real Champoeg holes, moved to the Moon. Low gravity, thin air, stone oaks.',
      map: 'champ',
      holes: CHAMP.champ.map(champHole)
    },
    {
      id: 'pier',
      name: 'Pier Park',
      say: '18 par 3s under giant Douglas firs in Portland. Throw low, between the trunks.',
      map: 'pier',
      holes: PIER.pier.map(pierHole)
    },
    {
      id: 'whb',
      name: "Whistler's Bend",
      say: '18 holes traced from the 2015 course map, near Roseburg on the North Umpqua. Woods on the west side, open holes and park roads on the east. Roads are out of bounds. The map leaves out 9 more holes, including the top-of-the-world climb.',
      map: 'whb',
      holes: WHBH
    },
    {
      id: 'dex',
      name: 'Dexter Park',
      say: '18 par 3s traced from the Oregon State Parks map, above Dexter Reservoir. Open on top, down into the trees, then back up. Park roads are out of bounds.',
      map: 'dex',
      holes: DEXH
    },
    {
      id: 'hhh',
      name: "Horning's Highland",
      say: "18 short par 3s at Horning's Hideout, North Plains, traced from the satellite layout. Meadow holes by the barns, then tight fir woods on the west side. Hills from USGS elevation data.",
      map: 'hhh',
      holes: HHHH
    },
    {
      id: 'tmb',
      name: 'Timber Park',
      say: "21 par 3s at PGE's Timber Park in Estacada, traced from the park's course map. Mostly flat woods and fields, a creek on 12, the road beside 19 and 20, and a hill on 21.",
      map: 'tmb',
      holes: TMBH
    },
    {
      id: 'abk',
      name: 'Alton Baker',
      say: "18 holes in Eugene's Alton Baker Park, traced from the course map. Flat, a mix of open fields and trees, by the Willamette River. Paved paths are safe.",
      map: 'abk',
      holes: ABKH
    },
    {
      id: 'cse',
      name: 'Camp Serene',
      say: '18 holes at Camp Serene near Noti, traced from the carved course map. Forest, a pond, creeks with bridges and the Long Tom River.',
      map: 'cse',
      holes: CSEH
    },
    {
      id: 'isle',
      name: 'Palm Isles',
      say: '9 tropical island holes, all par 4s and 5s. Big carries from island to island over open sea. Miss and you take 1 and play from the drop zone on the island you threw from. Placement matters.',
      map: 'isle',
      sea: 1,
      holes: ISLE.H
    },
    {
      id: 'wml',
      name: 'Westmoreland',
      say: "9 holes in Westmoreland Park, west Eugene, placed from UDisc's GPS. An open city park with scattered trees and gentle slopes. A Eugene classic since 1988.",
      map: 'wml',
      holes: UDH.wml
    },
    {
      id: 'brw',
      name: 'Brewster Ridge',
      say: "18 holes at Smugglers' Notch, Vermont, from UDisc's GPS (White tees, par 62). Tight Vermont woods, old rock walls and real hills. One of the best-rated courses in the world.",
      map: 'brw',
      holes: UDH.brw
    },
    {
      id: 'fox',
      name: 'Fox Run Meadows',
      say: "18 holes at Smugglers' Notch, Vermont, from UDisc's GPS (Gold tees, par 63, 9,690 ft). Huge rolling mountain meadows with OB stakes. Hole 7 is a 1,265 ft par 5.",
      map: 'fox',
      holes: UDH.fox
    },
    {
      id: 'farm',
      name: "Old McDonald's Farm",
      say: '9 holes through a working farm: red barns, silos, hay bales and fences. The farmer skeet-shoots discs that fly high near him. Keep it low or hide behind the barn. If he hits it, take 1 and play it from where it fell.',
      map: 'farm',
      holes: FARM
    },
    {
      id: 'bch1',
      name: 'Boardwalk Beach',
      say: '6 short obstacle holes on the beach: driftwood screens, buoys, a lifeguard tower, a surfboard rack to bank off and a swinging gate. Fly through the gold hoops for bonus stars.',
      map: null,
      holes: BEACH1
    },
    {
      id: 'bch2',
      name: 'Breakwater Beach',
      say: '6 harder beach holes: narrow gaps, a pier to throw under, a turnstile, a sliding screen and the sea. Gold hoops are bonus stars.',
      map: null,
      holes: BEACH2
    },
    {
      id: 'bch3',
      name: 'Riptide Gauntlet',
      say: '6 long, busy beach holes with moving gates, two turnstiles, sliding doors, a pier and the sea. Small hoops, big stars.',
      map: null,
      holes: BEACH3
    }
  ],
  course = i =>
    i == 99 ? ISLC : i == 98 && typeof TRNC != 'undefined' ? TRNC : COURSES[i || 0] || COURSES[0],
  HS = () => course(R.course).holes,
  seed = (c, i) => course(c).holes[i].seedk || i + 1;
realFix();
COURSES.forEach((C, c) => {
  C.yard = pickYard(C.holes, c);
});
// PLAN step 1: only these courses are shown. The others stay in COURSES so old rounds, links and saves still open.
const KEEP = ['meadows', 'wml', 'cse', 'abk', 'dex'],
  KEPT = i => KEEP.includes(COURSES[i]?.id);
// Harder holes: Alton Baker 4, 10 and 13 get a tighter fairway and trees in the landing area. Delete this block to undo.
for (const i of [3, 9, 12]) {
  const h = COURSES.find(c => c.id == 'abk').holes[i];
  h.hard = 1;
  h.w = Math.round(h.w * 0.7);
}
// Four golfers, one small strength each. each has their own art (june.js, tess.js, theo.js).
const GOLF = [
    { n: 'Max Fade', look: 0, art: 'max-art/portrait.png', sk: 'far', s: 'Distance: throws a little farther' },
    { n: 'Theo Dialed', look: 5, art: 'theo-art/portrait.png', sk: 'mid', s: 'Mid field: approach throws stray and drift a little less' },
    { n: 'Tess Scramble', look: 4, art: 'tess-art/portrait.png', sk: 'trb', s: 'Trouble: loses less out of bushes, sand and trees' },
    { n: 'June Tapin', look: 3, art: 'june-art/portrait.png', sk: 'put', s: 'Putting: a slightly bigger make zone' }
  ],
  gOf = q => (GOLF[q?.g] && !GOLF[q.g].soon ? q.g : 0),
  skOf = q => GOLF[gOf(q)].sk;
// choosing a golfer. A player still named after a golfer takes the new golfer's name; typed names stay.
function pickGolfer(q, i) {
  if (GOLF.some(G => G.n == q.name)) q.name = GOLF[i].n;
  q.g = i;
  q.look = GOLF[i].look;
}
// only Hoss and Bleu are offered; any other saved caddie shows as Hoss and keeps its name
const cadOf = p => {
    const c = p?.cad;
    return c && dogOf(parseC(c.l)) == 1 ? c : { l: 'C0', n: c?.n || 'Hoss', v: c?.v || 'bark' };
  }, // The bag holds 8 discs. Older 4-disc bags keep their discs and get the missing slots filled from the default bag.
  BAGN = 8,
  BAG0 = () =>
    [
      'eight-under', 'roller-strut', 'paisley-par', 'mandola', 'late-fade', 'gap-vortex', 'big-dome', 'lotus-layup'
    ].map(m => ({ m, c: mold(m).c, g: 'Plain', gc: '#ffffff', t: '' })),
  bagOf = p => {
    for (const d of p.bag || []) if (d.tr == 11) delete d.tr; // the picnic trail is gone
    if (!Array.isArray(p.bag) || !p.bag.length) p.bag = BAG0();
    else {
      const sw = [],
        used = new Set(p.bag.map(d => d.m));
      for (const d of p.bag) {
        const r = retiredSwap(d.m, used);
        if (r) {
          sw.push(r.from.name + ' → ' + r.to.name);
          used.add((d.m = r.to.id));
          Object.assign(d, { c: r.to.c, g: 'Plain', t: '' });
          delete d.v;
          delete d.op;
        }
      }
      if (sw.length)
        setTimeout(() => {
          save();
          tip(
            `${p.name}'s bag: ${sw.length == 1 ? 'a disc was' : sw.length + ' discs were'} retired`,
            `Park Job has a new line of 12 discs. Swapped for the closest flyer: ${sw.join(', ')}.`
          );
        }, 900);
      if (p.bag.length != BAGN) {
        const D = BAG0().filter(d => !p.bag.some(b => b.m == d.m));
        p.bag = [...p.bag, ...D].slice(0, BAGN);
      }
    }
    if (S.pl.includes(p)) {
      careerBag(p);
      for (const d of p.bag)
        if (p.stm?.[d.m]) d.mk = p.stm[d.m];
        else delete d.mk;
    }
    return p.bag;
  };
let S = {
  v: 1,
  t: 0,
  pl: [
    { id: 'p1', name: 'Max Fade', look: 0, hand: 1, on: 1, st: {} },
    { id: 'p2', name: 'Sk8r', look: 1, hand: 1, on: 0, st: {} },
    { id: 'p3', name: 'Ace', look: 2, hand: -1, on: 0, st: {} }
  ],
  clips: [],
  round: null,
  snd: 1
};
let R = null,
  mode = 'home',
  shot = null,
  t0 = 0,
  clock = 0,
  last = 0,
  aim = { yaw: 0, loft: 0.14, tilt: 0, pow: 0, disc: 0 },
  drag = null,
  wind = { x: 0, z: 0 },
  lastShot = null,
  viewFresh = 0,
  charge = 0,
  lab = null,
  demo = 0,
  db = null,
  dbDoc = null,
  dl = null;
// ---------- saving: this browser first, then the account so phone and PC match
const save = () => {
  S.t = Date.now();
  if (R?.ev && !lab && R.st?.length)
    S.evr = { ...S.evr, [R.ev]: { k: R.k, hole: R.hole, st: R.st, pens: R.pens } };
  if (R?.day && !lab && R.st?.length) S.dyr = { k: R.id + R.pv[0].uid, st: R.st, pens: R.pens };
  S.round =
    R && !lab && !R.prac && !R.live && !R.ev && !R.day
      ? {
          wx: R.wx || 0,
          pd: R.pd || 0,
          sk: R.sk || 0,
          pt: R.pt || 0,
          lose: R.lose || 0,
          tw: R.tw || [],
          id: R.id,
          hc: R.hc,
          course: R.course || 0,
          players: R.players,
          hole: R.hole,
          st: R.st,
          scores: R.scores,
          pens: R.pens,
          order: R.order,
          wind: R.wind
        }
      : R
        ? S.round
        : null;
  try {
    localStorage.setItem('parkjob', JSON.stringify(S));
  } catch {}
  push();
  pcSoon();
};
let busy = 0,
  again = 0;
const push = async () => {
  if (!dbDoc) return;
  if (busy) {
    again = 1;
    return;
  }
  busy = 1;
  try {
    await dbDoc.set({ json: JSON.stringify(S), t: S.t });
  } catch {}
  busy = 0;
  if (again) {
    again = 0;
    push();
  }
};
try {
  const o = JSON.parse(localStorage.getItem('parkjob'));
  if (o && o.pl) S = o;
} catch {}
// v1.43: the character builder is retired. A saved custom golfer becomes the closest of the three Blender presets:
// longer hair or lashes -> Ace (2), a skater hat or top -> Sk8r (1), anyone else -> Oregon (0).
const presetOf = l => {
  try {
    const r = JSON.parse(l.slice(1));
    return [2, 3, 6, 7, 8].includes(r.hair) || r.la
      ? 2
      : [2, 3].includes(r.hat) || [3, 4, 5].includes(r.top)
        ? 1
        : 0;
  } catch {
    return 0;
  }
};
for (const q of S.pl) if (typeof q.look == 'string' && q.look[0] == 'A') q.look = presetOf(q.look);
const loadT = S.t;
(async () => {
  if (!window.claude?.use) return;
  claude
    .use('downloads')
    .then(d => (dl = d))
    .catch(() => {});
  try {
    db = await claude.use('db');
    const u = await claude.use('user');
    LG.db = db;
    if (db)
      LG.can =
        ((await u?.can?.('data.write').catch(() => null)) ??
        (await u?.isOwner?.().catch(() => false)))
          ? 1
          : 0;
    const id = u && (await u.id());
    if (!db || !id) return;
    const D = db.doc('data/users/' + id + '/save');
    const s = await D.get();
    const o = s && (typeof s.data == 'function' ? s.data() : s.data || s);
    dbDoc = D;
    if (o?.json && o.t > loadT) {
      S = JSON.parse(o.json);
      R = lab = shot = null;
      if (MUS.trk != trkV(S)) {
        MUS.trk = S.trk || 0;
        if (MUS.on) {
          MUS.stop();
          music();
        }
      }
      audioUI();
      mode = 'home';
      home();
    } else if (S.t) push();
  } catch {}
})();
// ---------- sound
let A = null;
const snd = k => {
  if (!S.snd) return;
  try {
    A = A || new (window.AudioContext || webkitAudioContext)();
    A.resume?.();
    const n = A.currentTime,
      env = (v, d, at = 0) => {
        const q = A.createGain();
        q.gain.setValueAtTime(v, n + at);
        q.gain.exponentialRampToValueAtTime(0.001, n + at + d);
        q.connect(A.destination);
        return q;
      },
      osc = (f, f2, d, v, ty = 'sine', at = 0) => {
        const o = A.createOscillator();
        o.type = ty;
        o.frequency.setValueAtTime(f, n + at);
        o.frequency.exponentialRampToValueAtTime(f2, n + at + d);
        o.connect(env(v, d, at));
        o.start(n + at);
        o.stop(n + at + d);
      },
      noise = (f, d, v) => {
        const b = A.createBuffer(1, A.sampleRate * d, A.sampleRate),
          x = b.getChannelData(0);
        for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
        const s = A.createBufferSource(),
          q = A.createBiquadFilter();
        q.type = 'bandpass';
        q.frequency.value = f;
        s.buffer = b;
        s.connect(q);
        q.connect(env(v, d));
        s.start();
      };
    if (k == 'throw') noise(900, 0.4, 0.5);
    if (k == 'clang') {
      osc(620, 590, 0.5, 0.22, 'triangle');
      osc(1490, 1440, 0.35, 0.12, 'triangle');
      osc(2330, 2300, 0.22, 0.07, 'sine');
      noise(3000, 0.05, 0.3);
    }
    if (k == 'land') {
      osc(110, 50, 0.18, 0.5);
      noise(500, 0.15, 0.3);
    }
    if (k == 'thud') {
      osc(95, 48, 0.12, 0.22);
      noise(420, 0.08, 0.12);
    }
    if (k == 'crunch') {
      noise(2600, 0.12, 0.18);
      noise(900, 0.1, 0.12);
    }
    if (k == 'splash') {
      noise(1300, 0.32, 0.28);
      osc(420, 130, 0.2, 0.1);
    }
    if (k == 'leaves') {
      noise(4200, 0.28, 0.1);
      noise(2400, 0.2, 0.06);
    }
    if (k == 'chains')
      for (let i = 0; i < 16; i++)
        osc(1800 + 2600 * hash(i), 1500 + 1800 * hash(i), 0.25, 0.09, 'triangle', i * 0.028);
    if (k == 'dog')
      for (const a of [0, 0.2, 0.4]) {
        osc(210, 85, 0.15, 0.5, 'sawtooth', a);
        noise(300, 0.12, 0.3);
      }
    if (k == 'boom') {
      noise(180, 0.6, 0.9);
      osc(90, 30, 0.5, 0.6, 'sawtooth');
      noise(1400, 0.25, 0.4);
    }
    if (k == 'fizz') {
      noise(5000, 0.35, 0.25);
      osc(300, 900, 0.08, 0.12, 'square');
    }
    if (k == 'squeak') {
      osc(1300, 2300, 0.1, 0.25, 'square');
      osc(2100, 1200, 0.16, 0.22, 'square', 0.12);
    }
    if (k == 'bark') {
      const v = R ? cadOf(P(R.cur)).v : 'bark';
      if (v == 'mew')
        for (const a of [0, 0.2]) {
          osc(700, 1150, 0.09, 0.16, 'triangle', a);
          osc(1150, 620, 0.12, 0.14, 'triangle', a + 0.08);
        }
      else if (v == 'growl') {
        osc(95, 62, 0.55, 0.5, 'sawtooth');
        noise(220, 0.5, 0.35);
      } else if (v == 'blip')
        for (let i = 0; i < 5; i++)
          osc(500 + 260 * ((i * 3) % 5), 640 + 260 * ((i * 3) % 5), 0.07, 0.13, 'square', i * 0.08);
      else for (const a of [0, 0.24]) osc(420, 170, 0.13, 0.35, 'sawtooth', a);
    }
  } catch {}
};
// ---------- round flow (PDGA order: best score tees first, then farthest out)
const H = () => (lab ? lab.h : HS()[R.hole]),
  pOf = (r, i) => (r.pv ? r.pv[i] : S.pl.find(p => p.id == r.players[i])),
  P = i => pOf(R, i) || S.pl[0],
  me = () => R.st[R.cur],
  toB = (h, l) => Math.hypot(h.bx - l.x, h.len - l.z),
  ft = x => Math.round(x);
function newRound(c = S.course || 0, prac) {
  if (prac != null && !newRound.ch && dayLock(c, prac)) return dayPan();
  if (typeof c != 'number') c = S.course || 0;
  const on = S.pl.filter(p => p.on);
  if (!on.length) return;
  if (typeof roundMix == 'function') roundMix();
  if (typeof pcStamp == 'function') pcStamp(c);
  const fm = prac != null ? 0 : S.fm || 0,
    rw = S.wx === 'r' && course(c).geo ? RWX[course(c).id] : null;
  R = {
    wx: wxPick(),
    ...(rw && Date.now() - rw.at < 36e5
      ? { real: { mph: rw.mph, gust: rw.gust, from: rw.from } }
      : {}),
    pd: S.pd ? 1 : 0,
    sk: fm == 1 && on.length > 1 ? 1 : 0,
    pt: fm == 2 ? 1 : 0,
    tw: [],
    id: 'r' + Date.now().toString(36) + ((Math.random() * 1296) | 0).toString(36),
    hc: on.map(hcp),
    course: c,
    prac: prac != null ? 1 : 0,
    players: on.map(p => p.id),
    hole: prac || 0,
    scores: on.map(() => []),
    pens: on.map(() => []),
    order: on.map((_, i) => i)
  };
  lab = null;
  if (R.real) R.wx = rw.w;
  if (newRound.duel) {
    R.duel = newRound.duel;
    R.wx = R.duel.wx;
    R.pd = R.duel.pd;
  }
  if (newRound.car) R.car = newRound.car;
  startHole();
}
const teeOf = q => TEES[(R?.duel ? R.duel.tee : R?.car ? R.car.tee : q?.tee) || 0] || TEES[0],
  teeLie = i => {
    const h = HS()[R.hole],
      z = teeZ(h, teeOf(P(i)).f);
    return { x: mid(h, z), z };
  },
  hcp = q =>
    q.st.holes >= 9 ? Math.max(0, Math.round((q.st.over / q.st.holes) * 18 * 0.8)) : null;
function startHole(quiet) {
  const a = Math.random() * 6.28,
    m = HS()[R.hole].wind * (0.4 + 0.6 * Math.random()) * 1.467 * WEATHER[R.wx || 0].wind;
  setSky();
  R.wind = { x: Math.sin(a) * m, z: Math.cos(a) * m };
  if (R.real && HS()[R.hole].hd != null) {
    const q = R.real,
      b = ((q.from + 180) * Math.PI) / 180 - HS()[R.hole].hd,
      v = Math.min(30, q.mph + (q.gust - q.mph) * 0.3 * Math.random()) * 0.7 * 1.467;
    R.wind = { x: Math.sin(b) * v, z: Math.cos(b) * v };
  }
  if (R.duel?.w?.[R.hole]) {
    const w = R.duel.w[R.hole];
    R.wind = { x: w[0], z: w[1] };
  }
  (R.hw = R.hw || [])[R.hole] = [
    Math.round(R.wind.x * 100) / 100,
    Math.round(R.wind.z * 100) / 100
  ];
  if (typeof duelBadge == 'function') setTimeout(duelBadge, 0);
  R.st = R.players.map((_, i) => ({
    lie: teeLie(i),
    thr: 0,
    pen: 0,
    tee: 1,
    done: 0,
    drv: '',
    max: 0,
    ...(R.pt
      ? { pw: powFor(R.live ? lvSeed(20 + i) : Math.random(), R.players.length, HS()[R.hole].moon) }
      : {})
  }));
  R.cur = R.order[0];
  if (R.ev || R.day) R.wind = lvWind();
  if (R.live) {
    R.wind = lvWind();
    R.out.forEach((x, i) => {
      if (x) {
        R.st[i].done = 1;
        R.scores[i][R.hole] = HS()[R.hole].par + 4;
        R.pens[i][R.hole] = 0;
      }
    });
  }
  save();
  if (quiet !== 1) flyover();
}
const setSky = () => {
  PDON = R && !lab && R.pd ? 1 : 0;
  if (R && !lab && H().moon) R.wx = 0;
  if (R && !lab && H().sea && R.wx == 4) R.wx = 0;
  SKY = lab ? lab.sky || 0 : R?.wx || 0;
};
let hold = 0;
function turn() {
  setSky();
  if (R?.live && lvNext()) return;
  shot = null;
  const h = setup(H(), lab ? 99 : seed(R.course, R.hole));
  wind = lab ? { x: lab.wx * 1.467, z: lab.wz * 1.467 } : R.wind || (R.wind = { x: 0, z: 0 });
  if (!lab) {
    const left = R.order.filter(i => !R.st[i].done);
    if (!left.length) return holeDone();
    const tee = left.filter(i => R.st[i].tee);
    if (hold && !me().done);
    else
      R.cur = tee.length
        ? tee[0]
        : left.sort((a, b) => toB(h, R.st[b].lie) - toB(h, R.st[a].lie))[0];
    hold = 0;
    findSpot(h);
    if (h.yd) ensureCad(GDOG);
  }
  if (!lab && R.pt && me().fx == 3) {
    const a = Math.atan2(h.bx - me().lie.x, h.len - me().lie.z),
      q = me().thr % 2 ? 36 : -36;
    wind = { x: Math.cos(a) * q, z: -Math.sin(a) * q };
  }
  const s = me(),
    D = toB(h, s.lie),
    B = BAG(),
    sp = B.map(d => d.n[0]),
    slow = sp.indexOf(Math.min(...sp)),
    Dp =
      (!lab && s.tee && h.at
        ? Math.hypot(h.at[0], h.at[1] - s.lie.z) + Math.hypot(h.at[0] - h.bx, h.at[1] - h.len)
        : D) + (lab ? 0 : (h.by - elev(h, s.lie.x, s.lie.z)) * 2.5),
    ok = B.map((d, i) => [reach(d.n) > Dp * 0.97 ? reach(d.n) : 9e3 - reach(d.n), i]).sort(
      (a, b) => a[0] - b[0]
    )[0][1];
  let putt = !lab && D <= 66;
  aim = { yaw: 0, loft: 0.14, tilt: 0, pow: 0, disc: putt ? slow : lab ? aim.disc : ok, putt };
  if (putt) {
    solve = pSolve(h, s.lie, B[slow].n, P(R.cur).hand, wind);
    if (!solve) aim.putt = putt = false;
    else aim.loft = solve.loft;
  }
  climb = lab ? 0 : h.by - elev(h, s.lie.x, s.lie.z);
  slope = Math.atan2(climb, Math.max(D, 120));
  setLoft();
  const tz = s.lie.z + 270;
  base = lab
    ? 0
    : !putt && D > 300 && tz < h.len - 30
      ? Math.atan2(mid(h, tz) - s.lie.x, 270)
      : Math.atan2(h.bx - s.lie.x, h.len - s.lie.z);
  if (!lab && s.tee && h.at) base = Math.atan2(h.at[0] - s.lie.x, h.at[1] - s.lie.z);
  meter.on = 0;
  meter.v = 0;
  drv = null;
  clock = 0;
  mode = 'aim';
  if (R.live && R.players[R.cur] != LV?.me.uid) {
    mode = 'wait';
    aim.putt = false;
    LV && (LV.ask = 0);
  } else if (R.live) {
    LV.auto = 0;
    snd('bark');
  }
  viewFresh = 1;
  viewFresh = 1;
  $('#msg').textContent = '';
  $('#act').innerHTML = '';
  RL = null;
  pan();
  hud();
  rlAsk();
  ckNew();
  if (mode == 'aim' && !lab && R.pt && FXSAY[s.fx]) say2s(...FXSAY[s.fx]);
  if (
    mode == 'aim' &&
    !lab &&
    s.tee &&
    !h.range &&
    !h.isl &&
    !(R.live && R.players[R.cur] != LV?.me.uid)
  ) {
    const md = PDON && h.md;
    if (!md && goalsOn(h)) goalFlash();
    if (md) $('#msg').textContent = `Mando: pass ${mdSide(h)} of the yellow arrow`;
    const cc = () =>
      caddieCard(h, s.lie, P(R.cur).hand, md ? 1 : 0, cadOf(P(R.cur)).n, {
        bag: BAG(),
        use: (i, fh) => {
          if (meter.on) return;
          aim.disc = i;
          sty.fh = fh;
          sty.rl = sty.tm = 0;
          hud();
        }
      });
    $('#act').innerHTML = '<button class="p cadb">Caddie lines</button>';
    $('#act .cadb').onclick = cc;
    if (H().farm && !R.bark && !R.live) {
      const b = document.createElement('button');
      b.className = 'p brk';
      b.textContent = `${cadOf(P(R.cur)).n || 'Hoss'}: bark`;
      b.title = 'Once per round: the farmer will not shoot this throw';
      b.onclick = () => {
        R.bark = 1;
        R.barkNow = 1;
        b.remove();
        snd('bark');
        tip(
          `${cadOf(P(R.cur)).n || 'Hoss'} barks at the farmer`,
          'He is looking the other way. He will not shoot at this throw. Once per round.'
        );
      };
      $('#act').append(b);
    }
    // closed until the Caddie lines button, unless the player turned the pop-up on from the card
    const k = R.course + '_' + R.hole + '_' + R.cur;
    if (S.cadPop && R.mcd != k && (!navigator.webdriver || window.CADPOP)) {
      R.mcd = k;
      cc();
    }
  }
}
// ---------- drone flyover of each new hole
let dr = null,
  buzz = null;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches,
  hum = v => {
    try {
      if (!v) {
        if (buzz) {
          buzz.g.gain.linearRampToValueAtTime(0.0001, A.currentTime + 0.2);
          const b = buzz;
          buzz = null;
          setTimeout(() => b.o.forEach(x => x.stop()), 300);
        }
        return;
      }
      if (!S.snd || !A) return;
      const g = A.createGain(),
        f = A.createBiquadFilter(),
        o = [92, 97, 184].map(h => {
          const x = A.createOscillator();
          x.type = 'sawtooth';
          x.frequency.value = h;
          x.connect(f);
          x.start();
          return x;
        });
      f.type = 'lowpass';
      f.frequency.value = 620;
      f.connect(g);
      g.gain.setValueAtTime(0.0001, A.currentTime);
      g.gain.linearRampToValueAtTime(0.045, A.currentTime + 0.4);
      g.connect(A.destination);
      buzz = { g, o };
    } catch {}
  };
let lastFly = '';
function flyover() {
  nextShuf();
  const k = R.course + '_' + R.hole,
    same = R.prac && k == lastFly;
  lastFly = k;
  if (S.dr === 0 || still || same) return turn();
  const h = setup(H(), seed(R.course, R.hole)),
    b = Math.max(...(h.cp || [[0, 0]]).map(c => Math.abs(c[0]))),
    bx = (h.cp || []).reduce((a, c) => (Math.abs(c[0]) > Math.abs(a) ? c[0] : a), 0),
    wet =
      h.pond.length ||
      (h.polys &&
        [0.3, 0.5, 0.7, 0.9].some(u =>
          [-1, 1].some(q =>
            [60, 100, 140].some(d => feature(h, mid(h, h.len * u) + q * d, h.len * u) == 'river')
          )
        ));
  const tip = [
    h.cp && b > 45
      ? `BENDS ${bx > 0 ? 'RIGHT' : 'LEFT'}`
      : h.bend && Math.abs(h.bend) > 30
        ? `BASKET IS ${h.bend > 0 ? 'RIGHT' : 'LEFT'}`
        : '',
    Math.abs(h.by) > 6
      ? (h.by > 0 ? 'UPHILL ' : 'DOWNHILL ') + Math.round(Math.abs(h.by)) + ' FT'
      : '',
    h.md && R.pd ? 'MANDO ' + mdSide(h).toUpperCase() : '',
    h.isl ? 'ISLAND: MISS IT AND THROW AGAIN' : wet ? 'WATER' : '',
    h.yd ? `DOG YARD ${h.yd.s > 0 ? 'RIGHT' : 'LEFT'}` : '',
    SKY ? WEATHER[SKY].n.toUpperCase() : ''
  ]
    .filter(Boolean)
    .slice(0, 4)
    .join(', ');
  shot = null;
  wind = R.wind;
  pan();
  dr = {
    h,
    v: new View(),
    t: 0,
    z0: teeZ(h, teeOf(P(R.cur)).f),
    i: { hole: R.hole + 1, ft: Math.round((h.ft || h.len) * teeOf(P(R.cur)).f), tip }
  };
  mode = 'drone';
  $('#msg').textContent = '';
  hud();
  acts([['Skip flyover', droneEnd]]);
  hum(1);
}
const droneEnd = () => {
  if (mode != 'drone') return;
  dr = null;
  hum(0);
  turn();
};
// ---------- replay
let rp = null;
// opens on the golfer (chase cam): you see the throw, then the camera follows the disc
function replay(o, c = 2, au = rp?.au) {
  if (!rp) {
    $('#msg').hidden = $('#act').hidden = true;
  }
  rp = {
    s: o,
    c,
    t: WIND - (c == 2 && !o.putt ? 0.9 : 0.35),
    v: o.putt ? null : camInit(o, c),
    slow: rp ? rp.slow : 0,
    hold: 0,
    au
  };
  mode = 'replay';
  const R_ = $('#rp');
  R_.hidden = false;
  btns(
    R_,
    au
      ? [
          ['Exit replay', replayEnd, 'y'],
          [
            'GIF this',
            () => {
              replayEnd();
              gif(o);
            }
          ],
          [
            'Turn off auto replays',
            () => {
              S.ar = 0;
              save();
              replayEnd();
            }
          ]
        ]
      : [
          ...(o.putt ? [] : [[CAMS[(c + 1) % 3], () => replay(o, (c + 1) % 3)]]),
          [
            rp.slow ? 'Normal speed' : 'Slow-mo',
            () => {
              rp.slow = rp.slow ? 0 : 1;
              replay(o, c);
            }
          ],
          [
            'GIF this angle',
            () => {
              const k = o.putt ? null : c;
              replayEnd();
              gif(o, k);
            }
          ],
          ['Done', replayEnd, 'y']
        ]
  );
}
function replayEnd() {
  if (!rp) return;
  rp = null;
  mode = 'after';
  $('#rp').hidden = true;
  $('#msg').hidden = $('#act').hidden = false;
}
function replayTick(dt, W, H_) {
  const q = rp,
    s = q.s,
    F = flightT(s),
    was = q.t,
    near = q.c == 0 && !s.putt && q.t > F - 1.1 && q.t < F ? 0.45 : 1;
  const ff = q.au ? Math.max(1, (F - WIND) / 6.5) : 1;
  if (q.au && LV?.q.length) {
    replayEnd();
    return;
  }
  q.t = Math.min(F + 0.5, q.t + dt * ff * (q.slow ? 0.35 : 1) * near);
  if (s.putt) drawPutt(g, W, H_, s, q.t, 'fly');
  else {
    q.ac = (q.ac || 0) + dt * ff * (q.slow ? 0.35 : 1) * near;
    while (q.ac > 1 / 60) {
      q.ac -= 1 / 60;
      camStep(s, q.v, q.t, 0);
    }
    drawThrow(g, q.v.size(W, H_), s, q.t);
  }
  if (was < F && q.t >= F) snd(s.made ? 'chains' : 'land');
  const f = clamp(W * 0.05, 20, 38);
  g.textAlign = 'center';
  g.font = `italic 700 ${f}px Poppins,sans-serif`;
  if (q.au) {
    const z = Math.min(f * 1.25, ((W - 30) / q.au[0].length) * 1.45);
    g.font = `italic 700 ${z}px Poppins,sans-serif`;
    const ay = Math.max(
      H_ * 0.36,
      (H_ < 480 ? 40 : W < 520 ? 180 : 120) + Math.max(40, f * 1.45) + f * 1.7
    );
    say(g, q.au[0], W / 2, ay, PAL.yel);
    g.font = `italic 700 ${Math.max(16, f * 0.6)}px Poppins,sans-serif`;
    q.au[1].forEach((t, i) => say(g, t, W / 2, ay + (i + 1) * Math.max(24, f * 0.85)));
    g.font = `italic 700 ${f}px Poppins,sans-serif`;
  }
  if ((q.t * 1.5) % 1 < 0.72) say(g, 'REPLAY', W / 2, H_ < 480 ? 40 : W < 520 ? 180 : 120, PAL.yel);
  g.font = `italic 700 ${Math.max(16, f * 0.55)}px Poppins,sans-serif`;
  say(
    g,
    (s.putt ? 'Putt' : CAMS[q.c]) + (q.slow ? ', slow-mo' : ''),
    W / 2,
    (H_ < 480 ? 40 : W < 520 ? 180 : 120) + Math.max(19, f * 0.75)
  );
  say(
    g,
    (s.hole ? `Hole ${s.hole}, ` : '') + shotAt(s),
    W / 2,
    (H_ < 480 ? 40 : W < 520 ? 180 : 120) + Math.max(40, f * 1.45),
    '#9fd8ff'
  );
  if (q.t >= F + 0.5 && (q.hold += dt) > 1.1) replayEnd();
}
const LOAN = { m: 'paisley-par', c: '#b9c0de', g: 'Plain', gc: '#2a1a2e', t: 'LOANER' };
let base = 0,
  solve = null,
  climb = 0;
const sty = { fh: 0, rl: 0, tm: 0 };
// in-round bag: a disc's one-line description (flipped for lefties) and a small top-down drawing of its full-power flight
const discSay = (d, hand) => {
    const m = mold(d.d?.m || d.m) || {},
      t = m.say || '';
    return hand > 0 ? t : t.replace(/left|right/g, w => (w == 'left' ? 'right' : 'left'));
  },
  MFC = {},
  miniFlight = (n, hand) => {
    const k = n.join() + '|' + hand;
    if (!MFC[k]) {
      const c = document.createElement('canvas');
      c.width = 60;
      c.height = 88;
      const g = c.getContext('2d'),
        o = fly(
          setup(RANGE, 99),
          { x: 0, z: 0 },
          { d: n, pow: 1, aim: 0, loft: 0.14, tilt: 0, hand, wx: 0, wz: 0 }
        ),
        s = 80 / 520,
        X = x => 30 + x * s * 4.2,
        Y = z => 84 - z * s;
      g.fillStyle = '#4aa542';
      g.fillRect(0, 0, 60, 88);
      g.strokeStyle = 'rgba(255,255,255,.4)';
      g.setLineDash([3, 4]);
      g.beginPath();
      g.moveTo(30, 84);
      g.lineTo(30, 0);
      g.stroke();
      g.setLineDash([]);
      g.lineCap = g.lineJoin = 'round';
      for (const [w, cc] of [
        [6, PAL.ink],
        [3.2, '#ffe04a']
      ]) {
        g.lineWidth = w;
        g.strokeStyle = cc;
        g.beginPath();
        for (const p of o.path) g.lineTo(X(p[0]), Y(p[2]));
        g.stroke();
      }
      MFC[k] = c;
    }
    const c = document.createElement('canvas');
    c.width = 60;
    c.height = 88;
    c.getContext('2d').drawImage(MFC[k], 0, 0);
    c.setAttribute('aria-hidden', 'true');
    return c;
  };
const meter = { on: 0, t: 0, v: 0 },
  bagR = () => {
    const B = bagOf(P(R.cur)),
      L = !lab && R.lose?.[R.cur];
    return L?.length ? B.map((d, i) => (L.includes(i) ? LOAN : d)) : B;
  },
  BAG = () =>
    bagR().map((d, i) => {
      const m = mold(d.m);
      return {
        ...m,
        ...(d == LOAN ? { name: 'Loaner' } : {}),
        n: (lab && lab.n[i]) || numsOf(d),
        d
      };
    });
const gone = () => ({
  h: H(),
  hole: lab ? 0 : R.hole + 1,
  lie: me().lie,
  look: P(R.cur).look,
  hand: P(R.cur).hand,
  name: P(R.cur).name,
  cad: cadOf(P(R.cur)).l,
  cadn: cadOf(P(R.cur)).n,
  fh: sty.fh,
  rl: sty.rl,
  tm: !aim.putt && sty.tm ? 1 : 0,
  putt: aim.putt,
  course: lab ? 0 : R.course || 0,
  wx: SKY,
  d: { ...bagR()[aim.disc] },
  di: aim.disc
});
const nums = () => (aim.putt ? [2, 3, 0, 1] : BAG()[aim.disc].n);
const midApp = () => !lab && !aim.putt && !me()?.tee && skOf(P(R.cur)) == 'mid';
const thr = (pow, err = 0) => ({
  fh: !aim.putt && sty.fh,
  roll: !aim.putt && sty.rl && !sty.tm && !H().moon,
  tom: !aim.putt && sty.tm && !H().moon,
  d: nums(),
  pow,
  aim: base + aim.yaw + err,
  loft: aim.loft,
  tilt: aim.tilt,
  hand: P(R.cur).hand,
  putt: aim.putt,
  sk: skOf(P(R.cur)),
  wx: wind.x * (midApp() ? 0.9 : 1),
  wz: wind.z * (midApp() ? 0.9 : 1)
});
function go(pow, pe, dm) {
  findOff();
  if (!lab) me().tm = bagR()[aim.disc].m; // a stamp goes on the disc last thrown
  const h = H(),
    s = me(),
    Q = WEATHER[SKY],
    w0 = wind,
    pt = !lab && R.pt,
    mg = pt && s.bf == 5;
  let e = dm
    ? pe + (pe ? (Math.random() - 0.5) * 2 * Q.err : 0)
    : aim.putt
      ? lab
        ? 0
        : (pe ?? 0)
      : (Math.random() - 0.5) * (lab ? 0 : 0.022) + (Math.random() - 0.5) * 2 * Q.err;
  if (midApp()) e *= 0.9;
  if (Q.gust && !aim.putt) {
    const k = 1 + (Math.random() - 0.5) * 2 * Q.gust,
      a = (Math.random() - 0.5) * Q.gust * 1.6,
      c = Math.cos(a) * k,
      d = Math.sin(a) * k;
    wind = { x: w0.x * c + w0.z * d, z: w0.z * c - w0.x * d };
  }
  if (pt) {
    if (!aim.putt) {
      if (s.fx == 4) pow *= 0.75;
      if (s.fx == 2 && !s.tee) e += (Math.random() < 0.5 ? -1 : 1) * (0.05 + 0.09 * Math.random());
      if (s.bf == 6) {
        pow *= 1.15;
        s.bf = 0;
      }
    }
    if (mg) s.bf = 0;
    s.fx = 0;
  }
  const o = fly(h, s.lie, thr(pow, e));
  wind = w0;
  if (PDON && mandoMiss(h, s.lie, o.path)) {
    o.mm = 1;
    o.ob = '';
    o.res = 'rest';
  }
  if (mg && o.res == 'rest' && !o.mm && toB(h, o) <= 15) magnet(h, o);
  if (o.ob && !lab && inYard(h, o.x, o.z)) o.yd = 1;
  shot = Object.assign(gone(), o, {
    see: !lab && !s.tee,
    made: o.res == 'in',
    len: ft(toB(h, s.lie)),
    tiltd: aim.tilt,
    pow
  });
  if (typeof inkWind == 'function') inkWind();
  shot.lie = { ...s.lie };
  shot.fire = !aim.putt && pow > 0.93;
  RL = null;
  rlOff();
  CK = null;
  ckShow();
  $('#pwb').hidden = true;
  $('#pwx')?.remove();
  mode = 'fly';
  clock = 0;
  shot.cues = {};
  viewFresh = 0;
  $('#act').innerHTML = '';
  $('#bagb').hidden = $('#bagw').hidden = $('#putt').hidden = true;
  snd('throw');
}
// ---------- putting: hold the button, let go in the green. From Circle 2 your aim sways too.
// ---------- drive meter: off the tee, letting go of the pull arms the shot, then hold and release in the zone. Gold = pure, green = good.
let drv = null;
const drvSet = () => {
    const n = nums(),
      w =
        (((0.34 - 0.011 * n[0]) * (1 - 0.15 * aim.pow) * (1 - WEATHER[SKY].err * 6)) / 2) *
        (R?.pt && me()?.fx == 2 ? 0.45 : 1),
      c = 0.74;
    Object.assign(drv, {
      c,
      w,
      g0: c - w,
      g1: c + w,
      s0: c - w * 0.45,
      s1: c + w * 0.45,
      rise: 1.25 - 0.35 * aim.pow
    });
  },
  arm = p => {
    if (lab || !me()?.tee) return go(p);
    aim.pow = p;
    drv = {};
    meter.on = 0;
    meter.v = 0;
    hud();
  },
  disarm = () => {
    if (!drv || meter.on) return;
    drv = null;
    meter.v = 0;
    aim.pow = aim.tilt = 0;
    hud();
  },
  drive = m => {
    const D = drv,
      d = (m - D.c) / D.w,
      sd = P(R.cur).hand * (sty.fh ? -1 : 1),
      p = aim.pow;
    let k, r;
    if (Math.abs(d) <= 0.45) {
      r = [p > 0.93 ? p * 1.035 : p, 0, 'Pure!', p > 0.93 ? 'Extra distance' : 'Right on line'];
    } else if (Math.abs(d) <= 1)
      r = [p * 0.985, (Math.random() - 0.5) * 0.03, 'Good release', 'Close to your line'];
    else if (d < 0) {
      k = 1 - m / D.g0;
      r = [
        p * (0.95 - 0.45 * k),
        -sd * (0.025 + 0.12 * k),
        'Early release',
        `Weak and ${sd > 0 ? 'left' : 'right'}`
      ];
    } else {
      k = (m - D.g1) / (1 - D.g1);
      r = [
        p * 0.97,
        sd * (0.05 + 0.17 * k),
        'Grip lock!',
        `Held on too long, going ${sd > 0 ? 'right' : 'left'}`
      ];
    }
    drv = null;
    go(r[0], r[1], 1);
    say1(r[2], r[3]);
  };
const sway = t => solve.mid * (solve.D < 33 ? 0 : 1) + solve.sway * Math.sin(t * 2.3 + 1),
  puttDown = () => {
    if (mode != 'aim' || !(aim.putt || drv) || meter.on) return;
    if (aim.putt && clock < PIN) clock = PIN;
    meter.on = 1;
    meter.t = 0;
    $('#pb').classList.add('on');
  },
  puttUp = () => {
    if (!meter.on) return;
    meter.on = 0;
    $('#pb').classList.remove('on');
    if (mode != 'aim' || !(aim.putt || drv)) return;
    if (meter.t < 0.06) {
      meter.v = 0;
      return;
    }
    const m = meter.v;
    if (drv) return drive(m);
    shotHigh = 0;
    {
      const a = sway(clock);
      shotHigh = a > solve.hi ? 1 : a < solve.lo ? -1 : 0;
    }
    shotMeter = m < solve.g0 ? 'short' : m > solve.g1 ? 'long' : 'good';
    aim.loft = solve.loft + sway(clock);
    go(puttPow(solve, m), solve.off);
  };
let shotMeter = '',
  shotHigh = 0,
  slope = 0;
const setLoft = () => {
  if (!aim.putt)
    aim.loft =
      !lab && H().moon
        ? H().moon == 2
          ? 0.36
          : 0.6
        : sty.tm
          ? 0.42
          : sty.rl
            ? clamp(0.03 + slope, -0.1, 0.3)
            : clamp(0.14 + slope * 0.7, 0.03, 0.4);
};
function puttTick(dt) {
  if (meter.on) {
    meter.t += dt;
    const u = (meter.t / (drv || solve).rise) % 2;
    meter.v = u < 1 ? u : 2 - u;
  }
  $('#nd').style.left = meter.v * 100 + '%';
  $('#fl').style.width = meter.v * 100 + '%';
}
const bump = (p, k, n = 1) => {
    if (!R?.prac && !R?.pt) p.st[k] = (p.st[k] || 0) + n;
  },
  best = (p, k, v) => {
    if (!R?.prac && !R?.pt) p.st[k] = Math.max(p.st[k] || 0, v);
  };
const NAMES = {
  '-4': 'Condor',
  '-3': 'Albatross',
  '-2': 'Eagle',
  '-1': 'Birdie',
  0: 'Par',
  1: 'Bogey',
  2: 'Double bogey',
  3: 'Triple bogey'
};
// Three goals on every hole, saved with the player as st['gl_course_hole_goal'].
const GOALS = [
    ['bird', 'Birdie'],
    ['gap', 'Hit the gap'],
    ['c15', 'Inside 15 ft']
  ],
  goalsOn = h => !lab && R.tut == null && !R.prac && !R.pt && !h.range && KEPT(R.course),
  goalKey = g => `gl_${COURSES[R.course].id}_${R.hole}_${g}`,
  goalLine = p => GOALS.map(([g, n]) => `${p.st?.[goalKey(g)] ? '✓' : '○'} ${n}`).join(' · ');
// The full line shows for a few seconds, then tucks into a button under the name card.
let goalT = 0;
const goalHTML = () => `<span id="gl" style="font-size:13px">${goalLine(P(R.cur))}</span>`;
function goalFlash() {
  const m = $('#msg'),
    was = m.querySelector('#gl') ? '' : m.innerHTML;
  m.innerHTML = goalHTML();
  clearTimeout(goalT);
  goalT = setTimeout(() => {
    if (m.querySelector('#gl')) m.innerHTML = was;
  }, 3000);
}
function goalTick() {
  const b = $('#gp'),
    m = $('#msg'),
    show = mode == 'aim' && !!R && !m.hidden && !m.querySelector('#gl') && goalsOn(H());
  if (mode != 'aim') m.querySelector('#gl')?.remove();
  b.hidden = !show;
  if (!show) return;
  const n = GOALS.filter(([g]) => P(R.cur).st?.[goalKey(g)]).length,
    t = `Goals ${n}/${GOALS.length}`,
    r = $('#who').parentElement.getBoundingClientRect();
  if (b.textContent != t) b.textContent = t;
  // on small phones the throw style buttons sit under the name card, so drop below them
  const s = $('#sty').getBoundingClientRect(),
    under = s.height && s.left < r.left + b.offsetWidth && s.top < r.bottom + 8 + b.offsetHeight;
  b.style.left = r.left + 'px';
  b.style.top = (under && s.bottom > r.bottom ? s.bottom : r.bottom) + 8 + 'px';
}
function goalCheck(h, s, p, o, tee, D1) {
  if (!goalsOn(h)) return;
  const hit = {
      bird: o.made && s.thr + s.pen <= h.par - 1,
      gap: tee && !o.tree && !o.ob && (o.made || onFairway(h, o.x, o.z)),
      c15: !aim.putt && !o.ob && D1 <= 15
    },
    got = GOALS.filter(([g]) => hit[g] && !p.st[goalKey(g)]);
  if (!got.length) return;
  for (const [g] of got) p.st[goalKey(g)] = 1;
  save();
  setTimeout(() =>
    $('#msg').insertAdjacentHTML('beforeend', `<span>Goal: ${got.map(x => x[1]).join(', ')} ✓</span>`)
  );
}
function landed() {
  const h = H(),
    s = me(),
    p = P(R.cur),
    o = shot,
    tee = s.tee,
    D0 = toB(h, s.lie),
    st0 = { ...s.lie };
  if (R.les != null) return lesEnd(o);
  if (R.trn && typeof trnEnd == 'function') return trnEnd(o);
  if (!lab && R.chal) return chalLanded(o, h, s, D0);
  mode = 'after';
  lastShot = o;
  if (lab) {
    say1(
      ft(o.dist) + ' ft',
      `${Math.abs(ft(o.x))} ft ${o.x < 0 ? 'left' : 'right'}, peak ${ft(o.top)} ft`
    );
    acts([
      ['Throw again', turn, 'y'],
      ['Replay', () => replay(o)],
      ['GIF this', () => gif(o)]
    ]);
    return;
  }
  s.thr++;
  s.tee = 0;
  if (R.day) {
    const d = toB(h, o);
    s.em =
      (s.em || '') +
      (o.mm
        ? 'R'
        : o.made
          ? 'C'
          : o.ob
            ? o.ob == 'field' || o.ob == 'road'
              ? 'R'
              : 'B'
            : d <= 33
              ? 'G'
              : d <= 66 || onFairway(h, o.x, o.z)
                ? 'Y'
                : 'N');
    if (s.f1 == null) s.f1 = o.made ? 0 : o.ob ? 999 : Math.round(d);
  }
  bump(p, 'throws');
  const ol = p.st.long || 0,
    op = p.st.putt || 0;
  if (!o.ob) best(p, o.made && aim.putt ? 'putt' : 'long', ft(o.made && aim.putt ? D0 : o.dist));
  if (!aim.putt) {
    if (sty.fh) bump(p, 'fhs');
    if (o.rollT && !o.ob) {
      bump(p, 'rls');
      best(p, 'rlong', ft(o.dist));
    }
  }
  if (D0 <= 66 && aim.putt) {
    const k = D0 <= 11 ? 'tap' : D0 <= 33 ? 'c1x' : 'c2';
    bump(p, k + 'a');
    if (o.made) bump(p, k + 'm');
  }
  if (o.mm) {
    if (tee) {
      bump(p, 'drives');
      s.drv = 'off';
    }
    s.pen++;
    s.lie = { ...h.md.dz };
    o.cap = '';
    say1('Missed the mando', `Pass ${mdSide(h)} of the arrow. +1, drop zone.`);
    keep(o, 0);
    save();
    if (s.thr + s.pen >= 14) {
      s.done = 1;
      const n = s.thr + s.pen + 1;
      R.scores[R.cur][R.hole] = n;
      R.pens[R.cur][R.hole] = s.pen;
      bump(p, 'holes');
      bump(p, 'over', n - h.par);
      bump(p, 'bogey');
      bump(p, 'dbl');
      bump(p, 'pens', s.pen);
    }
    if (R.live) {
      lvPub(o);
      LV && (LV.auto = 6);
    }
    acts([
      [R.st.every(x => x.done) ? 'Scorecard' : 'Next throw', turn, 'y'],
      ['Replay', () => replay(o)],
      ['GIF this', () => gif(o)]
    ]);
    hud();
    return;
  }
  R.barkNow = 0;
  // Old McDonald blew it up: one penalty throw, and you throw again from the same spot (stroke and distance)
  if (o.shot && !o.made && !aim.putt) {
    s.pen++;
    bump(p, 'farm');
    o.cap = 'KA-BLAM';
    s.tee = tee;
    if (tee) {
      bump(p, 'drives');
      s.drv = 'off';
    }
    keep(o, 0);
    const fl = FARM_SAY[(s.thr + R.hole + (p.st?.farm || 0)) % FARM_SAY.length];
    if (s.thr + s.pen >= 14) {
      s.done = 1;
      R.scores[R.cur][R.hole] = s.thr + s.pen + 1;
      R.pens[R.cur][R.hole] = s.pen;
      bump(p, 'holes');
      bump(p, 'over', s.thr + s.pen + 1 - h.par);
      bump(p, 'dbl');
      save();
      say1('Ka-blam!', 'That is 14. You pick up.');
      acts([
        ['Scorecard', turn, 'y'],
        ['Replay', () => replay(o)]
      ]);
      hud();
      return;
    }
    save();
    say1(
      'Ka-blam!',
      `Old McDonald blew your disc to bits. “${fl}” One penalty throw. Throw again from the same spot.`
    );
    if (R.live) {
      lvPub(o);
      LV && (LV.auto = 6);
    }
    acts([
      ['Throw again', turn, 'y'],
      ['Replay', () => replay(o)],
      ['GIF this', () => gif(o)]
    ]);
    hud();
    return;
  }
  const D1 = o.made ? 0 : toB(h, o),
    hzp = PDON && !o.made && !o.ob && inSand(h, o.x, o.z) ? 1 : 0,
    par = h.par,
    reg = s.thr + s.pen <= par - 2 && !o.ob;
  goalCheck(h, s, p, o, tee, D1);
  if (tee) {
    bump(p, 'drives');
    s.drv = o.ob ? 'ob' : o.made || D1 <= 66 || onFairway(h, o.x, o.z) ? 'fw' : 'off';
    if (s.drv == 'fw') bump(p, 'fw');
  }
  if (reg && !s.c1 && D1 <= 33) {
    s.c1 = 1;
    bump(p, 'c1r');
  }
  if (reg && !s.c2 && D1 <= 66) {
    s.c2 = 1;
    bump(p, 'c2r');
  }
  if (reg && !s.pk && D1 <= 11) {
    s.pk = 1;
    bump(p, 'park');
    if (isDog(h)) bump(p, 'dpk');
  }
  if (!aim.putt && !o.ob && !o.made) {
    if (tee && o.dist > 350) bump(p, 'd350');
    if (isS(o.path) && onFairway(h, o.x, o.z)) bump(p, 'scv');
  } else if (tee && o.made && o.dist > 350) bump(p, 'd350');
  let good = 0;
  if (o.made) {
    s.done = 1;
    const n = s.thr + s.pen,
      d = n - par;
    R.scores[R.cur][R.hole] = n;
    R.pens[R.cur][R.hole] = s.pen;
    bump(p, 'holes');
    bump(p, 'over', d);
    bump(
      p,
      s.thr == 1 ? 'ace' : d <= -2 ? 'eagle' : d == -1 ? 'birdie' : d == 0 ? 'parc' : 'bogey'
    );
    if (d > 1) bump(p, 'dbl');
    if (s.pen) bump(p, 'pens', s.pen);
    if (aim.putt) bump(p, 'pty', ft(D0));
    else if (!tee && D0 > 66) bump(p, 'tin');
    if (!s.c2 && s.thr > 1) {
      bump(p, 'scra');
      if (d <= 0) bump(p, 'scrm');
    }
    const nm = s.thr == 1 ? 'ACE!' : NAMES[d] || '+' + d;
    good = d < 0 || D0 > 33;
    o.cap =
      o.bk?.some(x => x[1] == 'bank') && D0 > 66
        ? 'BANK SHOT ' + nm.toUpperCase().replace(/!$/, '')
        : nm.toUpperCase().replace(/!$/, '');
    say1(
      nm,
      `${n} throw${n > 1 ? 's' : ''}${s.pen ? `, ${s.pen} of them penalty` : ''}. Made from ${ft(D0)} ft.`
    );
  } else if (o.ob && h.sea) {
    s.pen++;
    bump(p, 'obc');
    o.cap = 'SPLASH';
    keep(o, 0);
    if (typeof quip == 'function') quip('water', p);
    const I = isleOf(h, s.lie),
      dz = { x: I.dz[0], z: I.dz[1] };
    save();
    say1(
      'Splash!',
      `In the sea. One penalty throw. Play from the drop zone on ${I.tee ? 'the tee island' : 'the island you threw from'}.`
    );
    acts([
      [
        'Play from the drop zone',
        () => {
          s.lie = dz;
          s.tee = 0;
          save();
          lvPub(o);
          turn();
        },
        'y'
      ],
      ['Replay', () => replay(o)],
      ['GIF this', () => gif(o)]
    ]);
    hud();
    return;
  } else if (o.ob && h.isl) {
    s.pen++;
    bump(p, 'obc');
    o.cap = '';
    keep(o, 0);
    if (typeof quip == 'function') quip('water', p);
    if (s.thr + s.pen >= 14) {
      s.done = 1;
      R.scores[R.cur][R.hole] = s.thr + s.pen + 1;
      R.pens[R.cur][R.hole] = s.pen;
      bump(p, 'holes');
      bump(p, 'over', s.thr + s.pen + 1 - par);
      bump(p, 'dbl');
      save();
      say1('Missed the island', 'That is 14. You pick up.');
      acts([
        ['Scorecard', turn, 'y'],
        ['Replay', () => replay(o)]
      ]);
      hud();
      return;
    }
    save();
    say1(
      'Missed the island',
      `${o.ob == 'pond' ? 'In the water' : 'Short of the water'}. One penalty throw. Throw again from the same spot.`
    );
    acts([
      [
        'Throw again',
        () => {
          s.tee = tee;
          save();
          turn();
        },
        'y'
      ],
      ['Replay', () => replay(o)],
      ['GIF this', () => gif(o)]
    ]);
    hud();
    return;
  } else if (o.ob) {
    s.pen++;
    bump(p, 'obc');
    o.cap = cadOf(p).n.toUpperCase() + ' TO THE RESCUE';
    const lost = hunt?.state == 'lost',
      tm = hunt?.state == 'found' && !hunt.auto ? 30 - hunt.left : 0;
    o.lost = lost && !R.pd;
    const bit = lost && o.yd;
    if (o.yd && !R.prac) p.st[lost ? 'bit' : 'sneak'] = (p.st[lost ? 'bit' : 'sneak'] || 0) + 1;
    if (bit && !R.prac) {
      R.lose = R.lose || {};
      (R.lose[R.cur] = R.lose[R.cur] || []).push(o.di);
    }
    if (!lost && !o.yd) bump(p, 'fetch');
    if (tm && !R.prac) p.st.nose = Math.min(p.st.nose || 99, +tm.toFixed(1));
    hunt = null;
    save();
    if (typeof quip == 'function') quip(quipKind(o, h, s, D0, 0), p);
    say1(
      lost ? 'Lost disc' : 'Out of bounds',
      o.yd
        ? lost
          ? `Brutus keeps your ${mold(o.d.m).name}.${R.prac ? '' : ' You get a loaner in that slot for the rest of the round.'} One penalty throw${R.pd ? '. Where do you want to play from?' : ', and you re-throw.'}`
          : 'You got out with your disc. One penalty throw. Where do you want to play from?'
        : lost
          ? R.pd
            ? 'Not found, but everyone saw where it went out. One penalty throw. Where do you want to play from?'
            : 'Time ran out. One penalty throw, and you re-throw from the same spot.'
          : `${cadOf(p).n} found it${tm ? ` in ${tm.toFixed(1)} seconds` : ''}. One penalty throw. Where do you want to play from?`
    );
    const l = { ...o.last },
      c = mid(h, l.z);
    if (o.ob == 'field') l.x += Math.sign(c - l.x) * 3.3;
    else {
      const v = Math.hypot(s.lie.x - l.x, s.lie.z - l.z) || 1;
      l.x += ((s.lie.x - l.x) / v) * 3.3;
      l.z += ((s.lie.z - l.z) / v) * 3.3;
    }
    acts([
      ...(lost && !R.pd
        ? []
        : [
            [
              `Where it went out (${ft(toB(h, l))} ft left)`,
              () => {
                s.lie = l;
                save();
                lvPub(o);
                turn();
              },
              'y'
            ]
          ]),
      [
        `Re-throw (${ft(D0)} ft left)`,
        () => {
          s.tee = tee;
          save();
          lvPub(o);
          turn();
        }
      ],
      ['Replay', () => replay(o)],
      ['GIF this', () => gif(o)]
    ]);
    if (R.live && LV) LV.due = o;
    keep(o, 0);
    hud();
    ulCheck(p);
    return;
  } else {
    s.lie = { x: o.x, z: o.z };
    s.pen += hzp;
    const pk = D1 <= 11 && D0 > 66;
    const rr = o.rollT && o.rollD > 170;
    good = pk || o.dist > 350 || rr;
    const bs = o.bk?.some(x => x[1] == 'bank') && D1 <= 33 && D0 > 66;
    good = good || bs;
    const qm = h.moon && o.dist >= 1320,
      z9 = h.lg && inLz(h, o.x, o.z);
    good = good || qm;
    o.cap = qm
      ? 'QUARTER MILE'
      : bs
        ? 'BANK SHOT'
        : pk
          ? 'PARK JOB'
          : rr
            ? 'ROLLER'
            : o.dist > 350
              ? 'BOMB'
              : '';
    const why =
      shotMeter == 'good'
        ? shotHigh > 0
          ? 'Good power, aimed too high'
          : shotHigh < 0
            ? 'Good power, aimed too low'
            : 'Just missed'
        : shotMeter == 'short'
          ? 'Too soft'
          : 'Too hard';
    if (aim.putt) say1('Missed', `${why}. ${ft(D1)} ft left.${hzp ? ' Hazard, 1 stroke.' : ''}`);
    else
      say1(
        qm
          ? 'Quarter mile!'
          : bs
            ? 'Bank shot!'
            : pk
              ? 'Park job!'
              : D1 > 66 && z9
                ? z9[4]
                  ? 'GO zone!'
                  : 'Safe zone'
                : o.shot && !aim.putt
                  ? 'Shot down! +1'
                  : D1 <= 33
                      ? 'Circle 1'
                      : D1 <= 66
                        ? 'Circle 2'
                        : inSand(h, o.x, o.z)
                          ? h.moon
                            ? 'Dust pit'
                            : h.ind == 1
                              ? 'In the slag'
                              : 'Sand trap'
                          : onFairway(h, o.x, o.z)
                            ? 'Fairway'
                            : 'In the rough',
        `${ft(o.dist)} ft ${o.rollT ? `throw, rolled ${ft(o.rollD)}` : sty.fh ? 'forehand' : 'throw'}${o.tree ? ', off a tree' : ''}${o.bk?.length ? `, ${o.bk.length} bounce${o.bk.length > 1 ? 's' : ''}` : ''}. ${ft(D1)} ft left.${hzp ? ' Hazard: 1 stroke, play it here.' : inCas(h, o.x, o.z) ? ' In a puddle.' : ''}`
      );
  }
  if (R.tut != null) return tutEnd(o);
  keep(o, good);
  save();
  if (!o.made && s.thr + s.pen >= 14) {
    s.done = 1;
    const n = s.thr + s.pen + 1;
    R.scores[R.cur][R.hole] = n;
    R.pens[R.cur][R.hole] = s.pen;
    bump(p, 'holes');
    bump(p, 'over', n - par);
    bump(p, 'bogey');
    bump(p, 'dbl');
    if (s.pen) bump(p, 'pens', s.pen);
    save();
  }
  if (R.live) {
    lvPub(o);
    LV && (LV.auto = 6);
  }
  acts([
    [R.st.every(x => x.done) ? 'Scorecard' : 'Next throw', turn, 'y'],
    ['Replay', () => replay(o)],
    [good ? 'Save this GIF' : 'GIF this', () => gif(o), good ? 'r' : ''],
  ]);
  hud();
  if (typeof quip == 'function') quip(quipKind(o, h, s, D0, D1), p);
  bigShot(o, p, s, par, D0, D1, ol, op);
}
const pack = o => ({
  wx: o.wx || 0,
  cad: o.cad,
  cadn: o.cadn,
  fh: o.fh,
  rl: o.rl,
  tm: o.tm,
  course: o.course || 0,
  d: o.d,
  hole: o.hole,
  lie: o.lie,
  look: o.look,
  hand: o.hand,
  name: o.name,
  putt: o.putt,
  col: o.col,
  made: o.made,
  ob: o.ob,
  fire: o.fire,
  cap: o.cap,
  len: o.len,
  dist: o.dist,
  hl: 1,
  when: Date.now(),
  n: o.path.length,
  pk: o.path
    .filter((_, i) => i % 4 == 0 || i == o.path.length - 1)
    .map(p => p.map(v => Math.round(v * 100) / 100))
});
const keep = (o, good) => {
  if (good) {
    S.clips.unshift(pack(o));
    S.clips.length = Math.min(S.clips.length, 12);
  }
};
const lift = (h, P) => {
    for (const p of P) p[1] += elev(h, p[0], p[2]);
  },
  unpack = c => {
    if (c.path) return c;
    const path = [];
    for (let i = 0; i < c.n; i++) {
      const a = c.pk[(i / 4) | 0],
        b = c.pk[Math.min(c.pk.length - 1, ((i / 4) | 0) + 1)],
        u = (i % 4) / 4;
      path.push(a.map((v, k) => v + (b[k] - v) * u));
    }
    const h = setup(course(c.course).holes[c.hole - 1], seed(c.course, c.hole - 1));
    if (!c.hl) lift(h, path);
    return { ...c, path, h };
  };
function holeDone() {
  if (R.day) return dayEnd();
  if (R.ev) evHole(R);
  if (R.live) {
    mode = 'after';
    LV && (LV.auto = 0);
  }
  const prev = R.order.slice();
  R.order.sort(
    (a, b) => R.scores[a][R.hole] - R.scores[b][R.hole] || prev.indexOf(a) - prev.indexOf(b)
  );
  const end = R.hole == HS().length - 1;
  if (R.prac && R.car) {
    const r = R,
      c = R.course,
      k = R.hole,
      L = carEnd(r);
    say1('Career event', L.join(' ') || `${r.scores[0][k]} on the hole.`);
    acts([
      ['Career', career, 'y'],
      ['Again', () => carGo(r.car.ti, r.car.ei)],
      ['Home', home]
    ]);
    mode = 'after';
    return;
  }
  if (R.prac) {
    const c = R.course,
      k = R.hole,
      r = R;
    say1('Practice', r.players.map((_, i) => P(i).name + ': ' + r.scores[i][k]).join(', '));
    acts([
      ['Again', () => newRound(c, k), 'y'],
      [
        'Course map',
        () => {
          leave();
          courses(c, k);
        }
      ],
      ['Home', home]
    ]);
    mode = 'after';
    return;
  }
  if (end) {
    for (let i = 0; i < R.players.length; i++) {
      if (R.live && (R.players[i] != LV?.me.uid || R.out[i])) continue;
      const p = P(i),
        t = R.scores[i].reduce((a, b) => a + b, 0);
      bump(p, 'rounds');
      const bk = (R.course ? 'best' + R.course : 'best') + (p.tee ? 't' + p.tee : '');
      const was = p.st[bk];
      if (!R.pt && was && t < was)
        (R.nw = R.nw || []).push(
          `${p.name}: new best at ${course(R.course).name}, ${t} (was ${was})`
        );
      if (!R.pt) p.st[bk] = p.st[bk] ? Math.min(p.st[bk], t) : t;
      if (R.wx == 7 && !HS()[0].moon) p.st.glow = (p.st.glow || 0) + 1;
      if (R.sk) p.st.skw = (p.st.skw || 0) + skins(R.scores, HS()).won[i];
      if (R.pt && R.players.length > 1) {
        const T = R.scores.map(sumA);
        if (T[i] == Math.min(...T) && T.filter(x => x == T[i]).length == 1)
          p.st.ptw = (p.st.ptw || 0) + 1;
      }
    }
    const r = R;
    post(r);
    for (let i = 0; i < r.players.length; i++)
      if (!r.live || r.players[i] == LV?.me.uid) {
        const U = ulCheck(P(i), 1);
        if (U.length) {
          (r.nw = r.nw || []).push(`${P(i).name} unlocked: ${U.map(x => x[1]).join(', ')}`);
          r.ut = r.ut || [P(i), U];
        }
      }
    if (r.ev && S.evr) delete S.evr[r.ev];
    if (r.live) {
      S.live = null;
      setTimeout(lvClose, 0);
    }
    S.cards = [snap(r), ...(S.cards || [])].slice(0, 10);
    if (r.duel) (r.nw = r.nw || []).unshift(duelRes(r));
    if (r.car)
      (r.nw = r.nw || []).unshift(
        ...(r.car.tour ? (typeof tourEnd == 'function' ? tourEnd(r) : []) : carEnd(r))
      );
    const fin = () => {
      if (r.ev)
        card(r, [
          ['Event scores', () => evBoard(r.ev), 'y'],
          ['Home', home]
        ]);
      else
        card(r, [
          ...(r.pt
            ? []
            : r.players.length > 1
              ? [['Bag tags', () => ranks(4), 'y']]
              : [['Rankings', () => ranks(0), 'y']]),
          ...(r.car?.tour
            ? [['Weekend Tour', tourPan, 'y']]
            : r.car
              ? [['Career', career, 'y']]
              : []),
          ['New round', () => (r.live ? liveMenu() : newRound(r.course))],
          ['Home', home]
        ]);
    };
    if (!reel(r, fin)) fin();
    R = r.live || r.ev ? S.round : null;
    save();
    R = null;
    mode = 'home';
    return;
  }
  if (R.sk) {
    const q = skins(R.scores, HS()),
      l = q.log[q.log.length - 1];
    if (l)
      tip(
        l[1] < 0 ? 'Skin carries over' : `${P(l[1]).name} wins ${l[2]} skin${l[2] > 1 ? 's' : ''}`,
        l[1] < 0 ? `Hole ${R.hole + 2} is worth ${l[2] + 1}.` : `Hole ${R.hole + 2} is worth 1.`
      );
  }
  R.hole++;
  R.st = [];
  const w = R;
  card(R, [
    [`Hole ${R.hole + 1}`, () => cutGo(startHole), 'y'],
    ...(R.live
      ? []
      : [
          [
            'Save and quit',
            () => {
              startHole();
              home();
            }
          ]
        ])
  ]);
  R = w;
}
// between holes: straight on to the next one (the v1.36 bench cutaway was removed in v1.43)
const cutGo = f => f();
// ---------- HUD
const say1 = (a, b) => {
    $('#msg').innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span>`;
  },
  acts = L => btns($('#act'), L);
function btns(el, L) {
  el.innerHTML = '';
  for (const [t, f, c] of L) {
    const b = document.createElement('button');
    b.textContent = t;
    if (c) b.className = c;
    b.onclick = f;
    el.append(b);
  }
}
function hud() {
  const on = mode != 'home' && R;
  $('#hud').hidden = !on;
  if (!on) {
    $('#pwb').hidden = true;
    return;
  }
  pwBtn();
  const h = H(),
    s = me(),
    w = Math.hypot(wind.x, wind.z) / 1.467;
  $('#who').textContent = lab ? 'Throw Lab' : P(R.cur).name;
  $('#bcard').textContent = lab ? 'Dials' : 'Card';
  $('#sub').textContent = lab
    ? 'No score. Just throws.'
    : `${R.prac ? 'Practice, hole' : 'Hole'} ${R.hole + 1}, par ${h.par}, throw ${Math.max(1, s.thr + s.pen + (mode == 'aim' ? 1 : 0))}`;
  if (PDON)
    $('#sub').textContent +=
      `${H().md && mode == 'aim' && me().lie.z < H().md.z ? `. Mando ${mdSide(H())}` : ', PDGA'}`;
  $('#dist').textContent = lab ? 'Range' : s.done ? 'In!' : ft(toB(h, s.lie)) + ' ft';
  $('#wind').innerHTML =
    w < 0.5
      ? 'No wind'
      : `<i style="transform:rotate(${Math.atan2(wind.x, wind.z) - base}rad)">↑</i> ${w.toFixed(0)} mph wind`;
  if (SKY) $('#wind').innerHTML += '<br>' + WEATHER[SKY].n;
  {
    const c = Math.round(climb);
    if (!lab && !s.done && Math.abs(c) > 2 && mode == 'aim')
      $('#wind').innerHTML += `<br>${c > 0 ? 'Uphill' : 'Downhill'} ${Math.abs(c)} ft`;
  }
  $('#hb').hidden = mode != 'hunt';
  {
    const y = $('#sty');
    y.hidden = mode != 'aim' || !!aim.putt || !!drv;
    btns(y, [
      [
        'Backhand',
        () => {
          sty.fh = 0;
          hud();
        },
        sty.fh ? '' : 'y'
      ],
      [
        'Forehand',
        () => {
          sty.fh = 1;
          hud();
        },
        sty.fh ? 'y' : ''
      ],
      ...(RL && mode == 'aim' ? [[RL.to.free ? 'Free relief' : 'Relief +1', rlCard]] : []),
      ...(R && H().moon
        ? []
        : [
            [
              sty.rl ? 'Roller on' : 'Roller',
              () => {
                sty.rl = sty.rl ? 0 : 1;
                if (sty.rl) sty.tm = 0;
                setLoft();
                hud();
              },
              sty.rl ? 'r' : ''
            ],
            [
              sty.tm ? 'Tomahawk on' : 'Tomahawk',
              () => {
                sty.tm = sty.tm ? 0 : 1;
                if (sty.tm) sty.rl = 0;
                setLoft();
                hud();
              },
              sty.tm ? 'r' : ''
            ]
          ])
    ]);
    [0, 1, 2].forEach(i => {
      const e = i < 2 ? y.children[i] : [...y.children].find(q => /^Roller/.test(q.textContent));
      e?.setAttribute('aria-pressed', !!(i == 0 ? !sty.fh : i == 1 ? sty.fh : sty.rl));
    });
  }
  const b = $('#bagl');
  {
    const bb = $('#bagb'),
      on = mode == 'aim';
    bb.hidden = !on;
    if (!on) $('#bagw').hidden = true;
    if (on) {
      const d = BAG()[aim.disc];
      bb.innerHTML = `<img alt=""><span>${esc(d.name)}${fnChips(d.n)}</span>`;
      bb.firstChild.src = artOf(d.d).toDataURL();
      bb.setAttribute('aria-label', `Open the bag. Throwing ${d.name}, ${d.n.join(' ')}`);
      $('#bagt').textContent = `${cadOf(P(R.cur)).n}'s bag`;
    }
  }
  const pz = $('#putt');
  pz.hidden = mode != 'aim' || !(aim.putt || drv);
  if (mode == 'aim' && drv) drvSet();
  $('#dr').hidden = $('#sz').hidden = !drv;
  if (!pz.hidden) {
    const z = drv || solve,
      ho = drv ? 'Hold<br>to drive' : 'Hold<br>to putt';
    if ($('#pb').innerHTML != ho) $('#pb').innerHTML = ho;
    if (drv) {
      $('#sz').style.cssText = `left:${z.s0 * 100}%;width:${(z.s1 - z.s0) * 100}%`;
      const de = Math.round(Math.abs(aim.tilt) * 57.3);
      $('#dl').textContent =
        `${Math.round(aim.pow * 100)}% power${de ? `, ${aim.tilt * P(R.cur).hand * (sty.fh ? -1 : 1) < 0 ? 'hyzer' : 'anhyzer'} ${de}°` : ''}. Let go in the gold`;
    }
    $('#gz').style.cssText = `left:${z.g0 * 100}%;width:${(z.g1 - z.g0) * 100}%`;
    puttTick(0);
  }
  if (mode == 'aim') {
    b.innerHTML = '';
    BAG().forEach((d, i) => {
      const e = document.createElement('button'),
        n = d.n,
        hd = P(R.cur).hand,
        sy = discSay(d, hd);
      e.innerHTML = `<span>${esc(d.name)}${aim.putt ? `<small>${(x => (x >= 0.98 ? 'Easy putter' : x > 0.85 ? 'OK putter' : 'Hard to putt'))(puttEase(n))}</small>` : sy ? `<small class="dsay">${esc(sy)}</small>` : ''}</span>${fnChips(n)}`;
      const im = new Image();
      im.src = artOf(d.d).toDataURL();
      im.alt = '';
      e.prepend(im);
      if (!aim.putt) {
        const mf = miniFlight(n, hd);
        mf.className = 'mfl';
        e.querySelector('span').after(mf);
      }
      e.className = 'bd';
      e.setAttribute('aria-pressed', i == aim.disc);
      e.setAttribute('aria-label', `${d.name}, ${d.kind}, ${n.join(' ')}`);
      e.onclick = () => {
        if (meter.on) return;
        aim.disc = i;
        $('#bagw').hidden = true;
        if (aim.putt) solve = pSolve(h, s.lie, n, P(R.cur).hand, wind) || solve;
        hud();
        if (lab) labPan();
      };
      b.append(e);
    });
  }
}
$('#gp').onclick = e => {
  e.currentTarget.blur();
  goalFlash();
};
$('#bcard').onclick = () => {
  if (lab) return labPan();
  const m = mode;
  card(R, [
    [
      'Back to the hole',
      () => {
        pan();
        hud();
      },
      'y'
    ]
  ]);
};
$('#bx').onclick = () => {
  if (mode == 'replay') return replayEnd();
  if (mode == 'home' && $('#go')) exitGame();
  else home();
};
$('#bsnd').onclick = e => {
  S.snd = S.snd ? 0 : 1;
  audioUI();
  save();
};
const SONGS = () => MUS.TR.map(t => t.name),
  nowT = () => (S.mus === 0 ? -1 : MUS.trk);
$('#bmus').onclick = () => {
  const n = nowT() + 1;
  setSong(n >= MUS.TR.length ? -1 : n);
};
const setSong = n => {
    S.mus = n < 0 ? 0 : 1;
    S.shuf = 0;
    if (n >= 0) S.trk = MUS.trk = n;
    MUS.stop();
    audioUI();
    music();
    save();
  },
  nextShuf = () => {
    if (!S.shuf || S.mus === 0) return;
    let n;
    do n = (Math.random() * MUS.TR.length) | 0;
    while (n == MUS.trk || n == MUS.HOLD);
    MUS.trk = n;
    if (MUS.on) {
      MUS.stop();
      music();
    }
    audioUI();
  };
MUS.trk = trkV(S);
// a new random track at the start of every round while music is on (v1.43)
const roundMix = () => {
  if (S.mus === 0 || MUS.TR.length < 2) return;
  let n;
  do n = (Math.random() * MUS.TR.length) | 0;
  while (n == MUS.trk || n == MUS.HOLD);
  MUS.trk = n;
  if (MUS.on) {
    MUS.stop();
    music();
  }
  audioUI();
};
const audioUI = () => {
    for (const [q, l, v] of [
      ['#bsnd', 'Sound', S.snd],
      ['#bmus', 'Music', S.mus !== 0]
    ]) {
      const b = $(q);
      b.textContent =
        q == '#bmus' && v
          ? [
              'D&B',
              'Trap',
              'Squelch',
              'Detroit',
              'Minimal',
              'Warehouse',
              'Rave',
              'Slap',
              'Hold',
              'Hyzer',
              'Turnover',
              'Skip'
            ][MUS.trk]
          : l;
      b.setAttribute('aria-pressed', !!v);
      b.setAttribute(
        'aria-label',
        l +
          (v
            ? ' on' + (q == '#bmus' ? ', ' + MUS.TR[MUS.trk].name + '. Tap for the next track' : '')
            : ' off')
      );
    }
  },
  holdMusic = on => {
    const k = on ? MUS.HOLD : null;
    if (MUS.over === k) return;
    MUS.over = k;
    if (S.mus !== 0) {
      MUS.stop();
      music();
    }
  },
  music = () => {
    try {
      if (S.mus === 0 || document.hidden) return MUS.stop();
      A = A || new (window.AudioContext || webkitAudioContext)();
      A.resume?.();
      MUS.start(A);
    } catch {}
  };
audioUI();
addEventListener('pointerup', () => {
  if (!MUS.on && !gone_) music();
});
addEventListener('keydown', () => {
  if (!MUS.on && !gone_) music();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) MUS.stop();
  else if (A && !gone_) music();
});

// v1.44: G-Funk and Zef Tee Box were removed, so a saved track number from before moves to the same song's new number
// (G-Funk plays Drum & Bass, Zef plays Hyzer Flip). S.tv marks a save already on the new numbers.
function trkV(S) {
  if (!S.tv) {
    if (S.trk != null) S.trk = [0, 0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 9, 10, 11][S.trk] ?? 0;
    S.tv = 1;
  }
  return S.trk || 0;
}
