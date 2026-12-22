// GUIDE: everything in How to play. Parts hold sections: id, title, index words, html, and an optional draw(el,G). The page, contents, search and index are built in game.js.
// Pictures: <i data-s="tee"> is a screenshot from /guide with number tags, <i data-d="name"> is drawn live so it always matches the game.
const GSHOT = {
  tee: [
    'The tee screen, with numbered parts',
    585,
    1050,
    [
      [1, 42, 3],
      [2, 53, 3],
      [3, 81, 15],
      [4, 1, 22],
      [5, 1, 31],
      [6, 72, 31],
      [7, 53, 30],
      [8, 46, 47],
      [9, 44, 57],
      [10, 51, 73],
      [11, 84, 69],
      [12, 69, 89]
    ]
  ],
  drive: [
    'The drive meter after the pull',
    585,
    1050,
    [
      [1, 4, 74],
      [2, 86, 78],
      [3, 55, 85],
      [4, 95, 82]
    ]
  ],
  bag: ['The open disc bag', 585, 1050, []],
  after: [
    'The screen after a throw lands',
    585,
    1050,
    [
      [1, 78, 29],
      [2, 38, 46],
      [3, 50, 87]
    ]
  ],
  hunt: [
    'Steering the caddie to a lost disc',
    585,
    1050,
    [
      [1, 6, 27],
      [2, 91, 27],
      [3, 76, 31],
      [4, 76, 90]
    ]
  ],
  relief: ['The relief question on a tough lie', 585, 1050, []],
  party: ['Choosing a rival for a party power', 585, 1050, []],
  home: [
    'The home screen',
    585,
    1140,
    [
      [1, 6, 27],
      [2, 6, 40],
      [3, 6, 52],
      [4, 50, 52],
      [5, 6, 63],
      [6, 50, 63],
      [7, 6, 74],
      [8, 50, 74],
      [9, 6, 82],
      [10, 50, 82],
      [11, 6, 91]
    ]
  ],
  career: ['The Career screen', 585, 1140, []],
  design: ['The disc designer', 585, 1050, []],
  plastic: ['The Plastic slider and a Blank stamp', 585, 1050, []],
  caddie: ['The caddie card reading a headwind', 585, 1050, []],
  duel: ['A duel scorecard with the other player as a row', 585, 1050, []],
  picnic: ['A picnic in the fairway, and the picnickers after a hit', 585, 1050, []],
  farm: ['Old McDonald blows up a disc on his farm', 900, 560, []],
  build: ['The card builder', 585, 1140, []],
  setup: ['Course setup: weather, rules and format', 585, 1140, []],
  card: ['A scorecard', 585, 1050, []],
  yard: [
    'Sneaking past the dog in the fenced yard',
    900,
    840,
    [
      [1, 10, 27],
      [2, 93, 56],
      [3, 61, 59],
      [4, 5, 44],
      [5, 9, 80]
    ]
  ],
  league: ['The Putting League range', 585, 1050, []]
};
// top view of real flights from the Throw Lab range. L = [label, color, throw settings]
function gFlights(L, hand, o = {}) {
  const W = 460,
    H = o.h || 330,
    [c, g] = mk(W, H),
    h = setup(RANGE, 99),
    F = L.map(([t, cc, x]) => [
      t,
      cc,
      fly(
        h,
        { x: 0, z: 0 },
        { d: [5, 4, 0, 1], pow: 1, aim: 0, loft: 0.14, tilt: 0, hand, wx: 0, wz: 0, ...x }
      )
    ]),
    far = o.max || Math.max(...F.map(f => f[2].path.at(-1)[2])) + 45,
    s = (H - 34) / far,
    X = x => W / 2 + x * Math.min(s * 1.25, 2.2),
    Y = z => H - 18 - z * s;
  g.fillStyle = '#4aa542';
  g.fillRect(0, 0, W, H);
  for (let z = 0; z < far; z += 100) {
    g.fillStyle = z % 200 ? '#55b046' : '#4aa542';
    g.fillRect(0, Y(z + 100), W, 100 * s);
  }
  g.textAlign = 'left';
  g.font = '700 14px Poppins,sans-serif';
  for (let z = 100; z < far - 8; z += 100) say(g, z + ' ft', 6, Y(z) + 5);
  g.setLineDash([5, 7]);
  g.lineWidth = 2;
  g.strokeStyle = 'rgba(255,255,255,.5)';
  g.beginPath();
  g.moveTo(X(0), Y(0));
  g.lineTo(X(0), 0);
  g.stroke();
  g.setLineDash([]);
  g.lineCap = g.lineJoin = 'round';
  for (const [, cc, f] of F)
    for (const [w, k] of [
      [10, PAL.ink],
      [5.5, cc]
    ]) {
      g.lineWidth = w;
      g.strokeStyle = k;
      g.beginPath();
      for (const p of f.path) g.lineTo(X(p[0]), Y(p[2]));
      g.stroke();
    }
  dab(g, X(0), Y(0), 9, 9, 0, PAL.ink);
  dab(g, X(0), Y(0), 6, 6, 0, '#fff');
  const used = [];
  g.font = 'italic 700 17px Poppins,sans-serif';
  for (const [t, cc, f] of F) {
    const e = f.path.at(-1),
      w = g.measureText(t).width;
    let x = clamp(X(e[0]), w / 2 + 8, W - w / 2 - 8),
      y = clamp(Y(e[2]) - 14, 20, H - 30);
    while (used.some(u => Math.abs(u[1] - y) < 20 && Math.abs(u[0] - x) < (u[2] + w) / 2 + 8))
      y += 21;
    used.push([x, y, w]);
    dab(g, X(e[0]), Y(e[2]), 8, 8, 0, PAL.ink);
    dab(g, X(e[0]), Y(e[2]), 5.5, 5.5, 0, cc);
    g.textAlign = 'center';
    say(g, t, x, y, cc);
  }
  return c;
}
// side view of flight height
function gHeights(L, hand) {
  const W = 460,
    H = 210,
    [c, g] = mk(W, H),
    h = setup(RANGE, 99);
  g.fillStyle = '#7fb8e8';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#55b046';
  g.fillRect(0, H - 34, W, 34);
  const F = L.map(([t, cc, x]) => [
      t,
      cc,
      fly(
        h,
        { x: 0, z: 0 },
        { d: [7, 5, -2, 1], pow: 1, aim: 0, loft: 0.14, tilt: 0, hand, wx: 0, wz: 0, ...x }
      ).path
    ]),
    far = Math.max(...F.map(f => f[2].at(-1)[2])) + 20,
    s = (W - 40) / far,
    v = Math.min(2.2 * s, (H - 70) / Math.max(...F.flatMap(f => f[2].map(p => p[1]))));
  g.lineCap = g.lineJoin = 'round';
  F.forEach(([t, cc, P], i) => {
    for (const [w, k] of [
      [9, PAL.ink],
      [5, cc]
    ]) {
      g.lineWidth = w;
      g.strokeStyle = k;
      g.beginPath();
      for (const p of P) g.lineTo(16 + p[2] * s, H - 34 - p[1] * v);
      g.stroke();
    }
    g.font = 'italic 700 16px Poppins,sans-serif';
    g.textAlign = 'left';
    say(g, `${t}, ${Math.round(P.at(-1)[2])} ft`, 12, 22 + i * 21, cc);
  });
  return c;
}
// any hole, drawn by the game. lie and yaw are optional
function gScene(G, c, k, o = {}) {
  const W = o.w || 460,
    H = o.h || 250,
    [cv, g] = mk(W, H),
    h = setup(G.course(c).holes[k], G.seed(c, k)),
    l = o.lie ? o.lie(h) : { x: 0, z: 0 },
    v = new View(),
    keep = [CADXY, PDON, h.ld, SKY],
    q = G.q,
    D = h.len - l.z;
  PDON = o.pd ? 1 : 0;
  SKY = o.wx || 0;
  h.ld = o.ld || null;
  const yaw =
    o.yaw != null
      ? typeof o.yaw == 'function'
        ? o.yaw(h, l)
        : o.yaw
      : h.at && !o.lie
        ? Math.atan2(h.at[0], h.at[1])
        : Math.atan2(mid(h, l.z + Math.min(D, 250)) - l.x, Math.min(D, 250));
  v.tee(l, yaw, 0, h);
  drawThrow(
    g,
    v.size(W, H),
    {
      h,
      hole: k + 1,
      course: c,
      lie: l,
      look: q.look,
      hand: q.hand,
      cad: G.cad.l,
      d: G.bag[0],
      wx: h.moon ? 0 : o.wx || 0,
      see: o.lie ? 1 : 0
    },
    0.6,
    true
  );
  [CADXY, PDON, h.ld, SKY] = keep;
  return cv;
}
const gPad = hand => {
  const W = 460,
    H = 230,
    [c, g] = mk(W, H);
  g.fillStyle = '#3f8f44';
  g.fillRect(0, 0, W, H);
  [
    ['Flat', 0, 0.75],
    ['Hyzer', -hand, 0.8],
    ['Anhyzer', hand, 0.8],
    ['Full power', 0, 1]
  ].forEach(([t, s, p], i) => {
    const x = 62 + i * 112,
      y = 62,
      m = 110,
      T = s * 0.45,
      X = x + Math.sin(T) * m * 0.5,
      Y = y + m * p;
    g.lineCap = 'round';
    g.lineWidth = 14;
    g.strokeStyle = 'rgba(13,27,74,.8)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + m);
    g.stroke();
    g.lineWidth = 8;
    g.strokeStyle = p > 0.93 ? '#ff3040' : '#ffe04a';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
    g.save();
    g.translate(X, Y);
    g.rotate(T);
    g.scale(1, 0.5);
    g.beginPath();
    g.arc(0, 0, 33, 0, 7);
    g.lineWidth = 7;
    g.strokeStyle = PAL.ink;
    g.stroke();
    g.drawImage(artOf({ c: '#ff3040', g: 'Paw', gc: '#fff', t: '' }), -33, -33, 66, 66);
    g.restore();
    g.font = 'italic 700 16px Poppins,sans-serif';
    g.textAlign = 'center';
    say(g, t, x, 30, PAL.yel);
    g.font = '700 13px Poppins,sans-serif';
    say(g, s ? `Down and ${s < 0 ? 'left' : 'right'}` : 'Straight down', x, 48);
  });
  return c;
};
const gMeter = () => {
  const W = 460,
    H = 330,
    [c, g] = mk(W, H),
    c0 = 0.74,
    w = 0.1;
  g.fillStyle = '#1b1340';
  g.fillRect(0, 0, W, H);
  [
    ['Early: weak and off line', '#ff9a5e', 0.45],
    ['Green: close to your line', '#7be08a', c0 - w * 0.72],
    ['Gold: pure, right on your line', '#ffd02a', c0],
    ['Late: grip lock, misses the other way', '#ff9a5e', 0.93]
  ].forEach(([t, cc, v], i) => {
    const y = 34 + i * 78,
      x = 12,
      q = 436;
    g.fillStyle = PAL.ink;
    g.beginPath();
    g.roundRect(x - 4, y - 4, q + 8, 42, 11);
    g.fill();
    g.fillStyle = '#0d1b4a';
    g.fillRect(x, y, q, 34);
    g.fillStyle = '#4fd06a';
    g.fillRect(x + q * (c0 - w), y, q * w * 2, 34);
    g.fillStyle = '#ffd02a';
    g.fillRect(x + q * (c0 - w * 0.45), y, q * w * 0.9, 34);
    g.fillStyle = 'rgba(255,224,74,.35)';
    g.fillRect(x, y, q * v, 34);
    g.fillStyle = PAL.ink;
    g.fillRect(x + q * v - 5, y - 3, 10, 40);
    g.fillStyle = '#fff';
    g.fillRect(x + q * v - 3, y - 3, 6, 40);
    g.fillStyle = cc;
    g.font = '700 17px Poppins,sans-serif';
    g.textAlign = 'left';
    g.fillText(t, 8, y - 10);
  });
  return c;
};
const gWind = () => {
  const [c, g] = mk(460, 130);
  g.fillStyle = '#2a1f4a';
  g.fillRect(0, 0, 460, 130);
  [
    ['Headwind', 3.14, 'More turn, shorter'],
    ['Tailwind', 0, 'Less turn, drops'],
    ['From left', 1.57, 'Pushed right'],
    ['From right', -1.57, 'Pushed left']
  ].forEach(([t, a, s], i) => {
    const x = 58 + i * 115;
    g.save();
    g.translate(x, 66);
    g.rotate(a);
    g.strokeStyle = '#9fd8ff';
    g.fillStyle = '#9fd8ff';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 18);
    g.lineTo(0, -8);
    g.stroke();
    g.beginPath();
    g.moveTo(-12, -6);
    g.lineTo(12, -6);
    g.lineTo(0, -24);
    g.fill();
    g.restore();
    g.textAlign = 'center';
    g.font = 'italic 700 15px Poppins,sans-serif';
    say(g, t, x, 26, PAL.yel);
    g.font = '700 12px Poppins,sans-serif';
    g.fillStyle = '#fff';
    g.fillText(s, x, 118);
  });
  return c;
};
const gSkins = () =>
  `<div class="scroll"><table><thead><tr><th>Hole</th><th>Marc</th><th>Sam</th><th>Worth</th><th>Result</th></tr></thead><tbody><tr><td>1</td><td>3</td><td>3</td><td>1</td><td>Tie, carries over</td></tr><tr><td>2</td><td>4</td><td>4</td><td>2</td><td>Tie, carries over</td></tr><tr><td>3</td><td>2</td><td>3</td><td>3</td><td>Marc wins 3 skins</td></tr><tr><td>4</td><td>3</td><td>2</td><td>1</td><td>Sam wins 1 skin</td></tr></tbody></table></div>`;
const gTab = (h, R) =>
    `<div class="scroll"><table class="gt"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  gOl = L => `<ol>${L.map(x => `<li>${x}</li>`).join('')}</ol>`,
  gUl = L => `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>`;
// hands-on throwing lessons: title, what to do, setup, goal check. s = the player's hand, 1 right, -1 left. off = feet right of the starting line
const LES = [
  [
    'First throw',
    'Pull the big disc straight down, let go, then hold Drive and let go in the gold.',
    { m: 'goodboy' },
    (o, k) =>
      o.ob
        ? [0, 'That went out of bounds. Pull straight down and wait for the gold.']
        : k.dist < 150
          ? [0, `Only ${Math.round(k.dist)} ft. Pull farther down for more power.`]
          : Math.abs(k.off) > 45
            ? [0, 'Plenty of power, but off line. Let go of Drive in the gold.']
            : [1, `${Math.round(k.dist)} ft, right down the middle.`]
  ],
  [
    'Hyzer',
    'Pull down and to the LEFT, then drive. Make it finish at least 20 ft left.',
    { m: 'hoss' },
    (o, k) =>
      k.off * k.s < -20
        ? [1, 'That is a hyzer. Use it to bend around trees.']
        : [0, 'Not enough curve. Pull farther sideways before you let go.'],
    'LEFT',
    'left'
  ],
  [
    'Anhyzer',
    'Pull down and to the RIGHT, then drive. Make it finish at least 20 ft right.',
    { m: 'bellyrub' },
    (o, k) =>
      k.off * k.s > 20
        ? [1, 'That is an anhyzer. It bends the other way.']
        : [0, 'Not enough curve. Pull farther to the other side.'],
    'RIGHT',
    'right'
  ],
  [
    'Forehand',
    'Tap Forehand, pull straight down, then drive. It should finish right.',
    { m: 'mailman' },
    (o, k) =>
      !o.fh
        ? [0, 'That was a backhand. Tap the Forehand button first.']
        : k.off * k.s > 3 || o.tree
          ? [1, 'A forehand fades the opposite way from a backhand.']
          : [0, 'Keep the pull straight down so the disc can fade.'],
    '',
    'right'
  ],
  [
    'Roller',
    'Tap Roller, pull straight down hard, then drive. Roll it at least 60 ft.',
    { m: 'zoomies' },
    (o, k) =>
      !o.rl
        ? [0, 'That one flew. Tap the Roller button first.']
        : o.rollD >= 60
          ? [1, `It rolled ${Math.round(o.rollD)} ft. Great under low branches.`]
          : [0, 'It did not roll far enough. Use more power.']
  ],
  [
    'Approach',
    'No meter on this one. Pull, let go, and land inside 33 ft of the basket.',
    { m: 'goodboy', D: 150 },
    (o, k) =>
      o.made || k.left <= 33
        ? [1, o.made ? 'You threw it in!' : `${Math.round(k.left)} ft left. That is Circle 1.`]
        : [0, `${Math.round(k.left)} ft away. Watch the dots: they show where the disc is heading.`]
  ]
];
const lesSay = (i, s) =>
  s > 0
    ? LES[i][1]
    : LES[i][1].replace(
        /\b(LEFT|RIGHT|left|right)\b/g,
        w => ({ LEFT: 'RIGHT', RIGHT: 'LEFT', left: 'right', right: 'left' })[w]
      );
function guide(G) {
  const s = G.q.hand,
    L = s > 0 ? 'left' : 'right',
    Rt = s > 0 ? 'right' : 'left',
    hn = s > 0 ? 'right-handed' : 'left-handed',
    cn = G.esc(G.cad.n),
    fl = (L, o) => gFlights(L, s, o),
    D = n => ({ d: n }),
    C = G.COURSES,
    nH = C.reduce((a, c) => a + c.holes.length, 0);
  const num = (...a) => `<ol class="gn">${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
  return [
    [
      'Start here',
      [
        [
          'first',
          'Your first round in 5 steps',
          'beginner, new player, start, quick start',
          `${gOl(['On the home screen, tap <b>Play a round</b>. Pick <b>Hoss Meadows</b>. It is the easiest course.', '<b>Aim.</b> Drag the top half of the screen left or right. The dots show the start of the flight.', '<b>Pull.</b> Drag the big disc straight down, then let go. Farther down is more power.', '<b>Drive.</b> Hold the red button and let go when the needle is in the gold.', '<b>Putt.</b> Within 66 ft the view turns sideways. Hold the red button and let go in the green.'])}<p>Lowest number of throws wins. That is the whole game. Everything below makes you better at it.</p>`
        ],
        [
          'lessons',
          'Hands-on lessons',
          'tutorial, practice, training, coach',
          `<p>Nine short lessons with a coach on screen. Nothing is scored. They are set up for you as a ${hn} player.</p><div id="gles"></div>`
        ],
        [
          'home',
          'The home screen',
          'menu, home',
          `<i data-s="home"></i>${num('<b>Who’s playing.</b> Switch players on or off, or tap Edit for name, character, caddie, bag and tees.', '<b>Daily hole.</b> One try a day, same hole for everyone.', '<b>Play a round.</b> Pick a course and go.', '<b>Career.</b> Climb from Rec to Champion. The button shows your tier. Each step up opens locked discs.', '<b>Weekend Tour.</b> Three courses every Saturday and Sunday against a computer field.', '<b>Play with friends.</b> Build a card for players on this device, or send a duel link.', '<b>Rankings.</b> Ratings, weekly course and seasons, records, bag tags, group stats.', '<b>Putting League.</b> A weekly putting contest.', '<b>Locker.</b> Trails, plastics, locked discs and lost discs.', '<b>How to play.</b> This guide, with lessons and tutorials.', '<b>Stats, Clips, Help, Settings.</b> Stats and past cards; clips and the Throw Lab; this guide, rules and What’s new; flyover, replays, caddie quips, ink style and music.')}`
        ],
        [
          'screen',
          'What is on the screen',
          'HUD, buttons, map, meter board, setup board',
          `<i data-s="tee"></i>${num('Your name, the hole, par, and which throw this is.', 'Distance to the basket, wind arrow and speed, weather, and uphill or downhill feet.', 'Pause, scorecard, sound and music. Tap the music button for the next track.', 'Throw type: backhand, forehand, roller or tomahawk.', 'Meter board: power, angle, height and your last throw.', 'Hole map. Yellow is the basket, red is you, blue or purple is water, tan is sand.', 'The yellow arrow floats over the basket.', 'The dots show the first part of the flight, not the finish.', 'You. The stripe on the tee pad is your tee color.', 'Your caddie and disc tag. Tap either one to open the bag.', 'The pull disc. Drag it down to throw.', 'Caddie lines. Opens the caddie card with three ways to play the hole.')}<p>The red X at the top goes home. Your round is saved.</p>`
        ],
        [
          'controls',
          'Controls',
          'keyboard, mouse, touch, phone, keys, space bar',
          gTab(
            ['Do this', 'Phone or mouse', 'Keyboard'],
            [
              ['Aim', 'Drag the top half of the screen', 'Left and right arrows'],
              ['Height', 'Drag up or down', 'Up and down arrows'],
              ['Power', 'Pull the big disc down', 'Hold Space, let go'],
              ['Tilt', 'Pull it sideways', 'A and D'],
              ['Drive or putt', 'Hold the red button, let go', 'Hold Space, let go'],
              ['Redo a pull', 'Tap Redo', 'Escape'],
              ['Open the bag', `Tap ${cn} or the disc tag`, 'B, then 1 to 4'],
              ['Skip a flyover or flight', 'Tap the screen', 'Space'],
              ['Steer the caddie', 'Hold where they should run', 'Arrows or W A S D']
            ]
          ) +
            `<p>Changed your mind halfway through a pull? Slide the disc back up to the middle to cancel.</p>`
        ]
      ]
    ],
    [
      'Throwing',
      [
        [
          'aim',
          'Aiming',
          'aim, dots, line, flight dots',
          `<p>Drag anywhere in the top half. The view turns with you. The dots show how the throw starts, using the disc, power and tilt you have right now.</p>${gUl(['Off the tee you see a bit under half of the flight. You have to judge the finish yourself.', 'Inside 66 ft, when a putt is blocked, you see all of it.', 'On holes with walls, the dots show the first bounces.', 'A yellow arrow always floats over the basket, even behind trees.'])}`
        ],
        [
          'pull',
          'Power and the pull',
          'power, pull, slingshot, cancel',
          '<i data-d="pad"></i><p>It works like a slingshot. Down is power. Sideways tilts the disc. At 94% or more the line turns red: that is full power, and a pure release there flies even farther.</p><p>More power makes the drive meter harder, and high-turn discs turn more. Often 80% with a slower disc beats 100% with a fast one.</p>'
        ],
        [
          'drive',
          'The drive meter',
          'drive, meter, gold, sweet spot, grip lock, release',
          `<i data-s="drive"></i>${num('<b>Redo.</b> Not happy with the pull? Start over for free.', 'Your locked-in power and angle.', 'The green and gold zones. The needle moves right, then bounces back.', 'Hold this, and let go in the gold.')}<i data-d="meter"></i><p>You only drive with the meter off the tee. These shrink the zone: faster discs, more power, rain and storms, and Butterfingers in a party round.</p>`
        ],
        [
          'tilt',
          'Hyzer, flat and anhyzer',
          'hyzer, anhyzer, tilt, angle, curve, flat',
          `<i data-d="tilt"></i><p>The angle you release on decides the curve. This is drawn with Good Boy for a ${hn} backhand.</p>${gTab(
            ['Release', 'Pull', 'Flight'],
            [
              ['Hyzer', `Down and ${L}`, `Curves ${L}. Safe and easy to repeat`],
              ['Flat', 'Straight down', `Mostly straight, small fade ${L}`],
              ['Anhyzer', `Down and ${Rt}`, `Curves ${Rt}, then may come back`]
            ]
          )}<p>Try the hyzer flip: throw Fetch or Squirrel hard with a little hyzer. It stands up to flat and flies straight a long way.</p>`,
          'hyz'
        ],
        [
          'forehand',
          'Forehand',
          'forehand, sidearm, flick, backhand',
          `<i data-d="fh"></i><p>Tap <b>Forehand</b> and every curve flips. A ${hn} forehand fades ${Rt}. It has about 5% less arm speed. Use it when the hole bends ${Rt} and you want a reliable finish that way.</p>`
        ],
        [
          'roller',
          'Roller',
          'roller, roll, ground shot',
          `<i data-d="roll"></i><p>Tap <b>Roller</b> and the disc lands on its edge and rolls. Great under branches and into wind.</p>${gUl([`Discs with lots of turn, like Zoomies and Fetch, stand up and curl ${Rt}.`, `Discs with lots of fade, like Mailman, dive ${L}.`, 'Pull sideways to change how upright it lands. Upright drivers roll farthest.', 'Tall grass, snow, sand and bushes kill a roller. Baked ground in a heat wave helps it.', 'Rollers follow the slope of the ground.', 'There are no rollers on the Moon courses.'])}`
        ],
        [
          'height',
          'Throw height',
          'height, loft, nose angle, low, high',
          '<i data-d="height"></i><p>Drag up for more height and down for less. The board shows the angle in degrees. The game starts you at a good height for the slope, so change it only when you need to.</p>' +
            gTab(
              ['Throw it', 'When'],
              [
                ['Low', 'Under branches, into the wind, at Pier Park'],
                ['Normal', 'Most drives'],
                ['High', 'Over bushes and walls, or to land soft near the basket']
              ]
            )
        ],
        [
          'approach',
          'Approach shots',
          'approach, second shot, upshot, park, parked',
          '<p>After the tee there is no drive meter. Pull, let go, and it flies, with a tiny bit of random error. So pick the right disc and power:</p>' +
            gUl([
              'Use a midrange or putter. They stop closer to where they land.',
              'The game picks a disc that can reach. You can change it.',
              'Aim to finish inside 33 ft. That is Circle 1, where putts are easy.',
              'Landing inside 11 ft from far away is a <b>park job</b>. It goes in your clips.',
              'Trees and walls between you and the basket turn see-through so you can plan.'
            ])
        ],
        [
          'board',
          'Reading the shot recap',
          'recap, launch, carry, turn, fade, meter board, replay',
          `<i data-s="after"></i>${num('Where it landed, how far it went and how far is left.', 'The recap board.', 'Next throw, replay it from other cameras, or make a GIF.')}${gTab(
            ['Reading', 'Meaning'],
            [
              ['Launch', 'Speed as it left your hand'],
              ['Peak', 'Highest point above the ground'],
              ['Air time', 'Seconds in the air'],
              ['Carry', 'Distance in the air'],
              ['Skip, roll', 'Extra distance on the ground'],
              ['Turn', 'How far it moved early in the flight'],
              ['Fade', 'How far it moved at the end']
            ]
          )}`
        ]
      ]
    ],
    [
      'Discs and your bag',
      [
        [
          'numbers',
          'The four flight numbers',
          'speed, glide, turn, fade, flight numbers, stable, overstable, understable',
          `<p>Every disc has four numbers, like Hoss 11 / 5 / -1 / 3.</p><h4>Speed: how fast it has to fly</h4><i data-d="sp"></i><p>1 to 13. Faster discs go farther, but the drive meter gets smaller.</p><h4>Glide: how long it stays up</h4><i data-d="gl"></i><p>2 to 5 here. More glide is more distance, and more time for the wind to push it.</p><h4>Turn: what it does early</h4><i data-d="tu"></i><p>0 stays straight. -3 moves ${Rt} a lot at high speed.</p><h4>Fade: what it does at the end</h4><i data-d="fa"></i><p>0 finishes straight. 4 hooks ${L}. The higher and slower the throw, the more it hooks.</p><p>Low turn and high fade is called <b>overstable</b>: it fights the wind and always finishes ${L}. High turn and low fade is <b>understable</b>: easy distance, but the wind can flip it.</p>`
        ],
        [
          'which',
          'Which disc should I throw?',
          'disc choice, caddie advice, distance chart',
          gTab(
            ['Situation', 'Good pick'],
            [
              ['Long open hole', 'Big Dawg or Hoss, full power'],
              ['Straight tunnel, 250 to 330 ft', 'Fetch on a little hyzer, or Leash'],
              [`Hole bends ${L}`, 'Tug or Mailman'],
              [`Hole bends ${Rt}`, 'Squirrel or Belly Rub, or a forehand Tug'],
              ['Strong wind', 'Mailman or Bulldog, kept low'],
              ['Around 200 ft', 'Good Boy or Heel'],
              ['Under 150 ft', 'Biscuit or Treat'],
              ['Putting', 'Sit, Nap or Treat'],
              ['Roller', 'Zoomies']
            ]
          ) +
            '<p>Keep one putter in your bag. Putting with a driver cuts the green zone almost in half.</p>'
        ],
        [
          'bag',
          'Building and designing your bag',
          'bag, design, stamp, color, graphic, plastic, beat-in, firm, brand, MVP, clear, translucent, blank stamp, eight discs',
          `<i data-s="bag"></i><p>Your bag holds <b>8 discs</b>. During a hole, tap ${cn} to switch between them. The numbers are on every disc.</p><p><b>To change your bag:</b></p>${gOl(['Home screen, <b>Who’s playing</b>, <b>Edit</b>, <b>Disc bag</b>.', 'Tap a slot at the top to pick which disc to change.', 'Open Drivers, Fairways, Midranges or Putters and tap a disc. A lock means you have not earned it yet.', 'MVP discs are marked <b>MVP</b>. Or tap <b>Load the MVP bag</b> for a ready-made bag: 2 drivers, 2 fairways, 2 midranges and 2 putters.'])}<i data-s="design"></i><p><b>Design it:</b> disc color, graphic color, a graphic, and a stamp of up to 8 letters. Pick <b>Blank stamp</b> for an empty foil label with your stamp inside it. Slide <b>Plastic</b> from Solid to Clear to make see-through plastic.</p><i data-s="plastic"></i>${gTab(
            ['Plastic', 'Change', 'How to get it'],
            [
              ['Stock', 'None', 'You start with it'],
              ['Beat-in', '1 more turn, 1 less fade', 'Make 150 throws'],
              ['Firm', '1 less turn, 1 more fade', 'Hit 25 fairways']
            ]
          )}`
        ]
      ]
    ],
    [
      'Putting',
      [
        [
          'putt',
          'Putting, step by step',
          'putt, putting, circle 1, circle 2, green zone, needle, arrow',
          '<div id="pgh"></div>'
        ],
        [
          'putt2',
          'Putting facts',
          'tap in, Circle 1X, blocked putt, putting tips',
          gTab(
            ['Distance', 'What you do'],
            [
              ['0 to 11 ft', 'Tap-in. Huge green zone'],
              ['11 to 33 ft', 'Circle 1. One gauge'],
              ['33 to 66 ft', 'Circle 2. Needle and arrow together'],
              ['Past 66 ft', 'A normal throw']
            ]
          ) +
            gUl([
              'Wait for the camera to settle before you press.',
              'The dots show the putt you get if you hit the green.',
              'Trees near the line are drawn see-through, but they are still solid. If there is no way through, you get a normal throw instead.',
              'Wind moves putts too, about a third as much as drives. The game aims for it.',
              'Rain and storms shrink the green.'
            ])
        ]
      ]
    ],
    [
      'Trouble and how to get out',
      [
        [
          'trees',
          'Trees, bushes and picnics',
          'tree, bush, branches, woods, firs, barrels, stone oaks, picnic, blanket, penalty',
          '<i data-d="bush"></i>' +
            gUl([
              'Trunks stop a disc cold.',
              'Leaves are a gamble. Sometimes it slips through, usually it drops.',
              'Broadleaf trees are open underneath. Keep it under about 10 ft.',
              'Pines have branches almost to the ground.',
              'Bushes are only about 5 ft tall. Throw over them, never through them.',
              '<b>Picnics.</b> On most holes, two people are having a picnic on a checkered blanket in the fairway. Hit them and it costs one penalty throw: play it from where it stopped. They will let you know about it. Hit 10 to earn the Party Crasher picnic trail.',
              'Trees are in the same place for everyone, every time.'
            ]) +
            '<i data-s="picnic"></i>'
        ],
        [
          'sand',
          'Sand, dust and slag',
          'sand, bunker, trap, hazard, dust pit, slag',
          '<i data-d="sand"></i><p>A disc that lands in sand stops dead. In <b>Casual</b> rounds your next throw loses 18% of its power. In <b>PDGA</b> rounds sand is a hazard: 1 stroke, play it where it lies, with full power. The Moon has dust pits and the Steelworks has slag. Same rules.</p>'
        ],
        [
          'puddle',
          'Puddles',
          'casual water, puddle, free relief',
          '<p>Puddles are casual water, not out of bounds. Throwing from one costs 18% of your power, but you can always move straight back to dry ground for free. Say yes to free relief.</p>'
        ],
        [
          'ob',
          'Out of bounds',
          'OB, out of bounds, water, lake, road, stakes, penalty, rethrow',
          '<i data-d="lake"></i><p>Red stakes mark the edge. Past them, in a lake or river, or on a road costs <b>1 stroke</b>. Dirt paths are safe. After your caddie finds the disc you choose:</p>' +
            gUl([
              '<b>Where it went out,</b> 3 ft in bounds. Usually the best choice.',
              '<b>Re-throw</b> from the same spot. Good if it went out right away.'
            ])
        ],
        [
          'hunt',
          'Sending your caddie',
          'hunt, caddie, hoss, squirrel, nose, scent, lost disc, fetch',
          `<i data-s="hunt"></i>${num('<b>Nose meter.</b> Cold, Cool, Warm, Hot.', '30 seconds on the clock.', 'Orange scent drifts away from the disc on the wind. Follow it back.', 'In a hurry? Let your caddie find it.')}${gUl(['Run in one direction. If the meter drops, turn around.', 'Stay away from the squirrel. It makes your caddie chase it and wastes seconds.', 'In water there is no squirrel, but swimming is slower.', 'Find it in time and you pick where to play from. Run out of time in a Casual round and you must re-throw.'])}`
        ],
        [
          'yard',
          'The dog yard',
          'dog, Brutus, fence, house, yard, sneak, jump, bite, loaner, noise',
          `<i data-s="yard"></i>${num('<b>Noise.</b> Moving fills it. Standing still empties it. Full means Brutus wakes up.', '<b>Brutus.</b> Jump over him. A red ! means he is looking, so freeze.', '<b>Squeaky toys</b> are loud. Jump them. Gnomes block you, and the pool slows you down.', '<b>The fence.</b> Jump it on the way in and on the way out.', '<b>Controls.</b> This box stays up while you are in the yard.')}<p>One hole on every course has a house with a wrought iron fence. Throw over it and you have to get your disc back yourself. Steer like the caddie hunt: hold where you want to go. A quick tap or click jumps, and so does Space. On a phone, a second finger jumps too. A box at the bottom of the screen shows the controls.</p>${gUl(['Grabbing the disc always wakes him. Run for the fence and jump over him when he charges. He needs a second to turn around.', 'If he touches you, he keeps that disc. You throw a loaner from that slot for the rest of the round. The loaner is a straight midrange.', 'You have 45 seconds before the owner gets home. That costs you the disc too.', 'The yard is out of bounds, so it is 1 penalty throw either way.', 'Low throws bounce off the bars. Anything over 6 ft clears them.', 'You keep going forward while you are in the air, so tap to jump while you run.', 'Practice it in the Throw Lab: tap Dog yard.'])}${gTab(
            ['Course', 'House on hole'],
            C.map(c => [c.name, c.yard + 1])
          )}`
        ],
        [
          'relief',
          'Relief',
          'relief, unplayable, tough lie, drop',
          '<i data-s="relief"></i>' +
            gTab(
              ['Rules', 'What relief does', 'Cost'],
              [
                [
                  'Casual',
                  'Moves you up to 64 ft to a clear spot, no closer to the basket',
                  '1 stroke'
                ],
                ['PDGA', 'Moves you straight back, away from the basket', '1 stroke'],
                ['From a puddle', 'Straight back to dry ground', 'Free']
              ]
            ) +
            '<p>Say no and the <b>Relief +1</b> button stays up in case you change your mind. Take it when you would need two throws to get out anyway.</p>'
        ],
        [
          'mando',
          'Mandatories and drop zones',
          'mando, mandatory, drop zone, arrow, caddie card, line, shot shape',
          '<i data-d="mando"></i><p>Only in PDGA rounds. About half the holes have an arrow on a tree. Pass it on the side the arrow points to. The Moon, the Steelworks and Big Drive have none. Miss it and you add 1 stroke and play from the yellow drop zone. Real courses only use the mandos listed on UDisc.</p><p><b>Caddie card.</b> Before each drive your caddie pops up a map of the hole with three lines: Big drive, Around trouble and the Local\'s line. Tap a button to watch that line, with a note on the shot. On a mando hole it says which side to pass, and every line goes the right way. For each line it picks a disc from your bag, says backhand or forehand, and tells you how far it plays once the hill is counted. Tap Use to load that disc and throw. Tap Caddie lines on the tee to open it again, or turn off the pop-up on the card.</p>'
        ],
        [
          'hills',
          'Hills',
          'hill, uphill, downhill, slope, elevation',
          '<p>The top corner shows how far up or down the basket is. Uphill plays longer, downhill plays shorter: think 2 to 3 ft of distance for every foot of height. Discs also skid and roll downhill, so leave uphill putts when you can. Pick a course to see each hole’s hill profile.</p>'
        ],
        [
          'wind',
          'Wind',
          'wind, headwind, tailwind, crosswind, gust',
          '<i data-d="wind"></i><p>The arrow next to the wind speed shows which way it blows compared to where you are facing. Up means it is behind you. Wind is the same for everyone on the hole.</p>' +
            gUl([
              'Into the wind, throw lower with an overstable disc like Mailman.',
              'With the wind behind you, use a glidey, high-turn disc.',
              'Windy and Storm rounds have gusts that change as you let go.'
            ]) +
            `<i data-s="caddie"></i><p><b>Let your caddie read it.</b> The caddie card works out the wind on each line. In a headwind it picks a more stable disc, about one step (turn plus fade) for every 8 mph, and tells you how much longer the hole plays. In a tailwind it goes less stable and the hole plays shorter. A crosswind gets a warning about which way it will push the disc.</p>`
        ]
      ]
    ],
    [
      'Weather',
      [
        [
          'wx',
          'All 8 kinds of weather',
          'weather, rain, storm, snow, fog, heat wave, night glow, windy, clear, real weather, live weather',
          `<p>Weather is random each round, with even odds and never the same twice in a row. You can pick one when you choose a course. Bad weather adds points to your round rating.</p><p><b>Real weather now.</b> On real courses (Riverbend, Barfield, Pier Park, Whistler\'s Bend, Dexter, Horning\'s Highland, Timber Park) you can pick the real weather. The game checks the current conditions there and plays it: rain is rain, and the wind blows from its real direction on every hole. If the weather cannot be reached, the round uses random weather.</p><div id="gwx"></div>`
        ]
      ]
    ],
    [
      'The courses',
      [
        [
          'courses',
          'Course guide',
          'Old McDonalds Farm, Farmers Field, farm, Palm Isles, Westmoreland, Smugglers Notch, Brewster Ridge, Fox Run, island, Hoss Meadows, Riverbend, Barfield, Steelworks, Moon, Big Drive, Champoeg, Pier Park, Whistlers Bend, Dexter, Hornings Highland, Timber Park, Estacada, Alton Baker, Eugene, Camp Serene, Noti, Roseburg, Umpqua, reservoir, course map',
          `<p>${C.length} courses, ${nH} holes. Tap a course to see its map and practice any hole.</p><div id="gco"></div>`
        ],
        [
          'meadows',
          'How to play Hoss Meadows and Barfield',
          'short course, par 3 course',
          '<p><b>Hoss Meadows</b> is the place to learn. Hole 1 is open and has no water or sand. Holes 6 and 9 are a par 4 and a par 5: throw to the middle of the fairway, not at the basket.</p><p><b>Barfield Crescent</b> is 18 short par 3s. The first holes are open, then it gets tight. Leave the drivers alone. A straight fairway disc or midrange at 80% gives you a putt on almost every hole.</p>'
        ],
        [
          'river',
          'How to play Riverbend',
          'long course, river, par 4, par 5',
          '<p>Two long courses along the river. Most holes need two good throws before a putt, so plan both.</p>' +
            gUl([
              'Off the tee, throw to where the fairway bends, so the next throw is open.',
              'The river and the roads are out of bounds. Curve the disc away from them, never over them.',
              'Distance pays here. Carry Big Dawg or Zoomies, plus one disc that always fades.',
              'Short arms can move to the white or red tees.'
            ])
        ],
        [
          'steel',
          'How to play the Steelworks',
          'bank shot, ricochet, wall, container',
          '<i data-d="steel"></i><p>A concrete wall blocks the straight line. Aim at the yellow <b>BANK</b> panel and the disc bounces to the basket. The dots show the bounce. Containers and gray concrete kill your speed.</p>'
        ],
        [
          'beach',
          'How to play the beach courses',
          'beach, obstacle, hoop, star, buoy, driftwood, pier, roller, turnstile, gate, sliding door, Boardwalk Beach, Breakwater Beach, Riptide Gauntlet',
          `<p>Three 6-hole obstacle courses on the beach. Each one opens with Career:</p>${gTab(
            ['Course', 'Tier', 'What is on it'],
            [
              [
                'Boardwalk Beach',
                'Rec',
                'Short holes, wide gaps, buoys, a lifeguard tower, a surfboard rack to bank off, one swinging gate'
              ],
              [
                'Breakwater Beach',
                'Advanced',
                'Narrow gaps, a pier to throw under, a turnstile, a sliding screen, the sea'
              ],
              [
                'Riptide Gauntlet',
                'Champion',
                'Long holes, moving gates, two turnstiles, sliding doors, small hoops'
              ]
            ]
          )}${gUl(['<b>Driftwood screens</b> and the <b>lifeguard tower</b> stop the disc. Throw over them, through the gap, or shape it around.', '<b>Buoys</b> are round. Bend your throw past them.', 'The yellow <b>bank</b> panels bounce the disc like at the Steelworks.', 'The <b>pier</b> deck is 8 ft up. Throw low or roll it under, or loft it over the top.', '<b>Gates, turnstiles and sliding doors move.</b> Watch them, then time your throw.', '<b>Gold hoops</b> are bonus stars. Fly through one and get a ⭐. Each hoop counts once per hole. Stars never change your score. The scorecard shows your stars, and each course keeps your best.'])}`
        ],
        [
          'moon',
          'How to play the Moon courses',
          'gravity, vacuum, moon physics, quarter mile',
          '<i data-d="moon"></i>' +
            gTab(
              ['', 'The Moon', 'Moon Champoeg'],
              [
                ['Gravity', 'One sixth', '40%'],
                ['Air', 'None', 'Thin'],
                ['Disc choice', 'Does not matter', 'Matters a little'],
                ['Wind', 'None', 'None'],
                ['Best height', 'About 45° for distance', 'About 20°']
              ]
            ) +
            '<p>On The Moon a flight is a pure arc, so it is all about power and height. Hole 9 is exactly a quarter mile.</p>'
        ],
        [
          'big',
          'How to play Big Drive',
          'safe zone, go zone, risk',
          '<i data-d="big"></i><p>Blue flags are the <b>SAFE</b> zone. Gold flags are <b>GO</b>: a shorter next throw, with water or out of bounds if you miss. Go for it with the wind behind you or when you are losing.</p>'
        ],
        [
          'pier',
          'How to play Pier Park',
          'fir, tunnel, low shot',
          '<i data-d="pier"></i><p>The firs have bare trunks up to about 40 ft and thick branches above. Keep it low, pick a gap, and throw a straight disc at 80% power. Streets are out of bounds. Dirt paths are safe.</p>'
        ],
        [
          'isle',
          'How to play Palm Isles',
          'island, sea, water, drop zone, palm, par 4, par 5',
          `<p><b>Palm Isles</b> is 9 par 4s and 5s, thrown island to island over the sea. Land in the water and it costs one throw, then you play from the drop zone on the last island you stood on. Placement beats power: pick the biggest part of the next island, not the basket, and lay up when the carry is long. On the front nine, your player takes a short breather on a bench after hole 3. Tap <b>Skip</b> to go straight on.</p>`
        ],
        [
          'real3',
          'Westmoreland and Smugglers’ Notch',
          'Westmoreland, Eugene, Smugglers Notch, Vermont, Brewster Ridge, Fox Run Meadows, real course',
          `<p>These are placed from real GPS and real elevation. <b>Westmoreland</b> in Eugene is 9 short, tree-lined par 3s: keep it low and straight. <b>Brewster Ridge</b> at Smugglers’ Notch, Vermont is 18 tight wooded holes with rock walls and out-of-bounds notes on the tee signs. <b>Fox Run Meadows</b> is long and open with wind and out-of-bounds stakes: power holes, so bring your longest drivers.</p>`
        ],
        [
          'farm',
          "How to play Old McDonald's Farm",
          'farm, farmer, Old McDonald, tractor, shotgun, skeet, explode, ka-blam, barn, silo, hay, fence, Farmers Field',
          `<i data-s="farm"></i><p><b>Old McDonald's Farm</b> is 9 holes through a working farm: red barns, silos, hay bales and fences. Old McDonald drives his red tractor back and forth in his field, off to one side of every hole, with a cartoon shotgun. When your disc flies within his range, he has a <b>30% chance</b> to hit it. If he does, the disc <b>explodes</b>: one penalty throw, and you <b>throw again from the same spot</b>.</p>${gUl(['<b>Keep away from him.</b> He only reaches discs within about 135 ft of his tractor. Watch which side he is on and where he is driving before you throw.', '<b>Hide.</b> He cannot shoot through the barn or a silo. Put them between him and your line.', '<b>Stay really low.</b> A disc skimming under about 5 ft is safe.', 'Fences are low wooden rails: discs hop over them. Hay bales stop a disc dead.', '<b>Hoss can help.</b> Once a round, tap <b>Hoss: bark</b> before a throw. Old McDonald looks the other way and does not shoot at that throw.', 'The last hole, Farmhouse Porch, is also a Champion event in Career: par or better wins it.'])}`
        ]
      ]
    ],
    [
      'Scoring and rules',
      [
        [
          'score',
          'Scoring words',
          'par, birdie, bogey, eagle, albatross, ace, condor, hole in one',
          gTab(
            ['Word', 'Meaning'],
            [
              ['Ace', 'In the basket on your first throw'],
              ['Condor', '4 under par'],
              ['Albatross', '3 under par'],
              ['Eagle', '2 under par'],
              ['Birdie', '1 under par'],
              ['Par', 'The expected score'],
              ['Bogey', '1 over par'],
              ['Double, triple bogey', '2 or 3 over par']
            ]
          ) + '<p>A hole ends after 14 throws and penalties, scored one more than that.</p>'
        ],
        [
          'card',
          'Reading the scorecard',
          'scorecard, handicap, net, penalty',
          `<i data-s="card"></i>${gUl(['<b>Circle:</b> birdie. Two circles: eagle or better.', '<b>Box:</b> bogey. Two boxes: double bogey or worse.', '<b>Small red number:</b> penalty strokes on that hole.', '<b>Hdcp row:</b> how hard the hole is. 1 is the hardest.', '<b>Hcp:</b> your handicap, after your first 9 holes. <b>Net</b> is your score minus it, so new players can beat old ones.'])}<p>Tap <b>Share card</b> for a picture sized for Discord or a text, or copy it as words.</p>`
        ],
        [
          'order',
          'Who throws next',
          'order, honors, turn',
          '<p>Best score on the last hole tees off first. After the drives, whoever is farthest from the basket throws.</p>'
        ],
        [
          'pdga',
          'Casual or PDGA rules',
          'PDGA, rules, shot clock, time, warning, casual',
          gTab(
            ['', 'Casual', 'PDGA'],
            [
              [
                'Shot clock',
                'None',
                '30 seconds on the tee, in a drop zone and inside 66 ft. 45 anywhere else'
              ],
              ['Too slow', '', 'First time is a warning, then 1 stroke each'],
              ['Mandatories', 'Off', 'On'],
              ['Sand', 'Costs power', '1 stroke'],
              ['Relief', 'To a clear spot', 'Straight back'],
              ['Disc not found', 'Re-throw', 'Play from where it went out'],
              ['Rating', 'Normal', '15 extra points']
            ]
          ) + '<p><button class="lk" data-go="rules">Open the full rules page</button></p>'
        ],
        [
          'tees',
          'Tees',
          'tee, blue tee, white tee, red tee, short tee',
          gTab(
            ['Tees', 'Length', 'Round rating'],
            [
              ['Blue', 'Full', 'Normal'],
              ['White', '87%', '25 lower'],
              ['Red', '74%', '50 lower']
            ]
          ) +
            '<p>Change yours under Who’s playing, Edit. Friends on the same card can use different tees.</p>'
        ]
      ]
    ],
    [
      'Ways to play',
      [
        [
          'setup',
          'Setting up a round',
          'course, weather, rules, format, practice',
          '<i data-s="setup"></i><p>Pick a course, then choose weather, rules and format. Tap a number on the map to look at that hole, or tap <b>Practice this hole</b>. Practice is never scored.</p>'
        ],
        [
          'formats',
          'Stroke play, skins and party',
          'format, stroke play, skins, carry over',
          '<p><b>Stroke play:</b> fewest throws wins.</p><p><b>Skins:</b> every hole is worth one skin. Win the hole outright to take it. Ties carry over. For example:</p>' +
            gSkins() +
            '<p>Skins still carried after the last hole go to the best total score. Skins rounds still count for ratings.</p>'
        ],
        [
          'party',
          'Party mode',
          'party, power, squirrel, butterfingers, mud, rocket, magnet, wind machine, caddie carry',
          '<i data-s="party"></i><p>Everyone gets one power on every hole. Tap the purple button on your turn. Not rated, so be mean.</p>' +
            gTab(
              ['Power', 'What it does'],
              POW.slice(1).map(x => [`<b>${x[0]}</b>`, x[1]])
            ) +
            '<p>If the target is putting, Butterfingers, Wind machine and Mud all shrink the green zone. A power you do not use is gone on the next hole. Playing alone, you only get the helpful ones.</p>'
        ],
        [
          'friends',
          'Play with friends',
          'multiplayer, card, pass and play, card builder, duel, together',
          `<i data-s="build"></i><p>Everyone on one phone or computer:</p>${gOl(['Tap <b>Play with friends</b>.', 'Tap everyone’s name under <b>On this device</b> (up to 6).', 'Pick the course, weather, rules and format, then tap <b>Start round</b>.', 'Pass it around. Each player throws in turn, and nobody waits on another phone.'])}<p>Playing apart? After a solo round, send a <b>Duel</b> link: your friend plays the same course, weather and wind against your scores whenever they like.</p>`
        ],
        [
          'training',
          'Shot Shape Training',
          'training, shot shape, hyzer, anhyzer, s-curve, flex, roller, tomahawk, skip, stars, time attack, boss, master',
          `<p>Open <b>Career</b> and tap <b>Shot Shape Training</b>. Four groups: Backhand shapes, Forehand shapes, Rollers and Specialty (tomahawk and skip shot).</p>${gUl(['Each shape starts with a short lesson. Tap <b>Show me</b> and the game sets the tilt, aim and height for you.', 'Five stages a shape: rings of 30, 20 and 12 ft, then a ring behind an obstacle, then a hoop to throw through first.', 'Three tries a stage. Land in the white ring for 1 star, the blue ring for 2, the gold centre for 3.', 'Three stars in a row starts a streak. Each one adds to your points.', 'Every group ends with a boss: the ring slides side to side, so time your throw.', '<b>Time Attack</b>: 60 seconds, a new shape and ring after every throw. Beat your best score.', 'Get 2 stars or more on every stage of a group, boss included, and that group opens its discs early: Backhand opens Tug and the MVP putters, Forehand opens Zoomies and the MVP midranges, Rollers opens the MVP fairways, Specialty opens Big Dawg and the fastest drivers.'])}`
        ],
        [
          'tomahawk',
          'Tomahawk',
          'tomahawk, overhand, overhead, upside down',
          `<p>Tap <b>Tomahawk</b> to throw overhand. The disc goes up high, bends ${L} and dives nose first. It does not skip or roll.</p>${gUl(['Use it to get over tall trouble, like a wall or a row of bushes.', 'It flies about half as far as a backhand drive.', 'Aim a little ' + Rt + ' of where you want it, because it bends ' + L + '.', 'Not on the Moon courses.'])}`
        ],
        [
          'career',
          'Career',
          'career, tiers, Rec, Am, Advanced, Pro, Champion, target score, move up, unlock, locked course, ladder, badge',
          `<i data-s="career"></i>${gOl(['On the home screen, tap <b>Career</b>.', 'Open your tier. Each event shows the course, tees, weather, rules and a <b>target score</b>.', 'Tap <b>Play</b>. It is a normal solo round with those settings.', 'Finish at or under the target to win the event. Your best score is saved.', 'Win <b>2 of the 3</b> events in a tier to move up.'])}${gTab(
            ['Tier', 'What it is like', 'Moving up here opens'],
            [
              [
                'Rec',
                'Red tees, nice weather',
                'You start with Hoss Meadows, Westmoreland, The Steelworks and Barfield Crescent, 13 Park Job discs and the MVP bag'
              ],
              [
                'Am',
                'White tees, some wind',
                'Riverbend West, Camp Serene, Palm Isles, Alton Baker. Tug and the MVP putters'
              ],
              [
                'Advanced',
                'Blue tees, PDGA rules',
                'Riverbend East, Pier Park, Brewster Ridge, Big Drive. Zoomies and the MVP midranges'
              ],
              [
                'Pro',
                'Tour conditions, par is the cut',
                "Whistler's Bend, Dexter Park, Fox Run Meadows, The Moon. The MVP fairways and drivers up to speed 11"
              ],
              [
                'Champion',
                'Storms, the Moon and big woods',
                "Timber Park, Moon Champoeg, Horning's Highland, Old McDonald's Farm. Big Dawg and the fastest MVP drivers"
              ]
            ]
          )}<p>Every course shows its tier badge. A locked course shows a lock in the course list. A course you have already played stays open. Daily challenges, events, duels and challenge links play any course. Locked discs can also be opened early with their shot challenge in the Locker.</p><p>Events count like any round, so they add to your stats and rating. Play an event again any time to beat your best.</p>`
        ],
        [
          'duel',
          'Duel a friend',
          'duel, 1v1, head to head, versus, link, send it back, async',
          `<i data-s="duel"></i>${gOl(['Finish a solo round. Practice and party rounds do not count.', 'On the scorecard, tap <b>Duel a friend</b>, then <b>Copy for Discord</b>.', 'Paste it in the channel or send it to one person.', 'They tap <b>Play the duel</b>. They get the same course, the same tees, the same weather and the same wind on every hole that you had.', 'During their round a badge shows the standing, like “2 up after 5”. Your scores sit on their scorecard as a row.', 'When they finish, they see who won and can tap <b>Send it back</b> so you can try to beat them.'])}<p>Duels need no account and no shared board: everything is in the link, so anyone who has it can play.</p>`
        ],
        [
          'daily',
          'Daily: two holes',
          'daily, streak, emoji, wordle, island, ace run, island green',
          `<p>Every day there are two holes, the same for everyone. Blue tees, one try each. Lowest total wins, and the closest drives break ties.</p>${gOl(['A hole from one of the courses.', 'A new <b>island ace run</b>: 325 ft from a raised tee, over rolling hills and a lake, to an island the size of Circle 2 with the pin in the middle. The drop and the hills change every day.'])}<p>Miss the island and it is 1 stroke, then you throw again from the same spot. After 14 throws you pick up. A good drive leaves a putt. About 1 in 4 drives finds the island, and aces do happen. A midrange or fairway driver at 80 to 95% power is about right, because the drop makes the hole play shorter.</p><p>The daily changes at midnight Pacific time. You cannot practice today’s course hole until you have played it. Play every day to build a streak. Copy your result for Discord:</p>` +
            gTab(
              ['Square', 'Throw ended up'],
              [
                ['🟩', 'Within 33 ft'],
                ['🟨', 'Within 66 ft or on the fairway'],
                ['🟫', 'In the rough'],
                ['🟥', 'Out of bounds, or short of the island'],
                ['🟦', 'In the water'],
                ['⛓️', 'In the basket']
              ]
            )
        ],
        [
          'league',
          'Putting League',
          'league, station, money disc, season, points',
          '<i data-s="league"></i><p>Three stations, four putts at each. Tap the basket you want before every putt.</p>' +
            gUl([
              'Farther baskets are worth more, 1 to 4 points. Blocked ones add 1.',
              'Pick your shot: straight, around left, over, or around right.',
              'Let go when the bar is in the green and the arrow is in its band.',
              'The fourth disc counts double. Making all four earns a bonus.',
              'New layout every Monday. Your best night each week earns league points. A season is 10 weeks.'
            ])
        ],
        [
          'lab',
          'Throw Lab',
          'lab, test, dials, experiment',
          '<p>An open field with dials. Change a disc’s speed, glide, turn and fade, the wind, the weather and your arm speed, and see what happens. Nothing is saved or scored. Find it under More on the home screen.</p>'
        ]
      ]
    ],
    [
      'Rankings and rewards',
      [
        [
          'rating',
          'Ratings',
          'rating, ranked, rookie, pro, legend, tier',
          `<p>Every full round you finish gets a rating. Par over 18 holes is 900, and every throw is worth 10 points. Your player rating is the average of your last 10 rounds. Three rounds gets you ranked.</p>${gTab(
            ['Class', 'Rating'],
            [
              ['Legend', '1020 and up'],
              ['Pro', '970'],
              ['Advanced', '920'],
              ['Intermediate', '870'],
              ['Rookie', 'Under 870']
            ]
          )}<p>Nine-hole rounds are scaled to 18. Example: 4 under on an 18-hole course from the blue tees in clear weather is 940. Practice, party and daily holes are not rated.</p>`
        ],
        [
          'week',
          'Course of the week and seasons',
          'weekly, week, trophy, season, points, discord, group stats',
          "<p>Each week has one course. The best rated round there by Sunday midnight Pacific wins the week. Play it as often as you like. See Rankings, This week.</p><p><b>Seasons.</b> Four weeks make a season. Every week gives points: 1st 10, 2nd 7, 3rd 5, 4th 4, 5th 3, and 2 for everyone else who plays the week's course. Most points after four weeks wins the season. Weekly wins and season titles show in your profile under Trophies. Tap <b>Copy for Discord</b> on This week to paste the standings in the group chat.</p><p><b>Group.</b> The Group tab shows what everyone plays: rounds per week, the most played courses, daily hole players and what time people play.</p>"
        ],
        [
          'chal',
          'Challenges: beat this throw',
          'challenge, beat, dare, friend, link, drive, closest, putt, ace',
          `<p>After a long drive (250 ft or more), a tee shot that lands within 60 ft of the basket, an ace, or a made putt from 25 ft or more, tap <b>Challenge a friend</b>. Copy the message into Discord. Whoever opens the link gets the same hole, the same spot, the same weather and wind, a replay of your throw, and three tries to beat it.</p><p>When they finish, they can copy a reply for the channel. If they beat you, they can send their best throw straight back as a new challenge. Challenges are practice: they do not change ratings. They work without the shared board, so anyone with the link can play.</p>`
        ],
        [
          'tags',
          'Bag tags',
          'bag tag, tag, challenge, ladder',
          `<p>Your first rated round gets you the next free number. Number 1 is the best. Finish a card or an event with other tag holders and the tags are handed out again by score:</p>${gTab(
            ['Player', 'Tag before', 'Score', 'Tag after'],
            [
              ['Sam', '2', '+4', '9'],
              ['Jo', '5', '-1', '2'],
              ['Marc', '9', '+1', '5']
            ]
          )}<p>Ties keep their tags. Party rounds do not count.</p>`
        ],
        [
          'locker',
          'Locker and trails',
          'locker, unlock, trail, reward',
          gTab(
            ['Reward', 'How to earn it'],
            UNL.map(x => [x[1], x[2]])
          ) +
            '<p>Put trails and plastics on a disc under Edit, Disc bag.</p><p><b>Locked discs.</b> About 1 disc in 5 per brand and type starts locked. There are two ways to open each group, and either one works: do the challenge in the table, or move up in Career. Am opens the putters, Advanced the midranges, Pro the fairways and Zoomies, Champion the drivers and Big Dawg. A disc already in your bag always stays usable.</p>'
        ],
        [
          'lost',
          'Lost discs',
          'hidden disc, sparkle, collect, treasure',
          `<i data-d="lost"></i><p>Three holes on every course hide an old disc in the rough, 27 in all. Look for the white sparkle. Land within 30 ft, in bounds, and ${cn} digs it up. Practice throws count, so use Practice this hole.</p>`
        ],
        [
          'stats',
          'Stats explained',
          'stats, C1X, C1R, scramble, fairway hit, profile',
          gTab(
            ['Stat', 'Meaning'],
            [
              ['Fairway hits', 'Drives that ended on the fairway or within 66 ft'],
              ['Parked', 'Inside 11 ft with a birdie putt to come'],
              ['Circle 1 in regulation', 'Inside 33 ft with a birdie putt to come'],
              ['Circle 2 in regulation', 'Same, inside 66 ft'],
              ['Scramble', 'Par or better after missing Circle 2 in regulation'],
              ['Circle 1X putting', 'Putts made from 11 to 33 ft, no tap-ins'],
              ['Throw-ins', 'Made from past 66 ft, not off the tee'],
              ['Nose', 'Fastest lost disc found']
            ].slice(0, 7)
          ) + '<p>Tap anyone in Rankings to see their full profile.</p>'
        ]
      ]
    ],
    [
      'Your player, clips and settings',
      [
        [
          'player',
          'Character and caddie',
          'character, avatar, caddie, dog, lefty, left-handed',
          '<p>Home screen, <b>Who’s playing</b>, <b>Edit</b>. Pick one of the three golfers: Oregon, Sk8r or Ace. They are built and lit in Blender. Your caddie can be a dog, cat, alien, sasquatch, robot and more. You can name them, and they bark, meow, growl or beep. Set left or right-handed here too.</p>'
        ],
        [
          'codes',
          'Your save link',
          'player code, password, save, new phone, transfer',
          gTab(
            ['Code', 'Looks like', 'Share it?'],
            [['Save link', '...app/?me=ABCDE23456', 'No. It works like a password']]
          ) +
            "<p>Open your player's <b>Save link</b> (Edit under Who's playing). Tap <b>Copy my link</b> and keep it in your notes or a Discord message to yourself. On a computer, tap <b>Send to my phone</b> and point the phone camera at the square. Opening the link on any device loads your character, bag, stats and ranking. If you play inside Discord, open the link there once too, because Discord's browser keeps its own save. You can still type the code in <b>Load my player</b>.</p>"
        ],
        [
          'clips',
          'Replays, GIFs and clips',
          'GIF, auto replay, highlight, replay, clip, discord, camera, share',
          '<p><b>Auto replays:</b> big moments play again by themselves. That means aces, eagles, longer birdies, putts from past 33 ft, throw-ins, park jobs, bank shots, throws over 425 ft, new personal bests, lost discs and unlocks. Tap <b>Exit replay</b>, the red X or Escape to skip one. Turn them off there or on the home screen under More. At the end of a round you see the best shot again, plus any new records and unlocks.</p><p>After any throw, tap <b>Replay</b> to watch it from other cameras, or <b>GIF this</b> to make a looping GIF sized for Discord. Every GIF shows the course, the hole, the distance and the weather in the corner. Your last 12 good shots save themselves under Clips: birdies, long putts, park jobs, bank shots, long rollers and throws over 350 ft. Your last 10 scorecards are under Cards.</p>'
        ],
        [
          'settings',
          'Music, sound, pause and flyover',
          'music, sound, flyover, drone, mute, pause, hold music',
          '<p>Tap <b>Pause</b> at the top during a hole (or press P) for a break. If you switch to another app mid-hole, the game pauses itself. Waiting in a live round lobby and the pause screen play Please Hold, the hold-music track. Twelve music tracks, laid out like an album. Tap a track, use Prev and Next, shuffle, or stop. Sound and music have their own buttons during a hole. The drone flyover shows each new hole. Tap to skip it, or turn it off on the home screen under More.</p>'
        ]
      ]
    ],
    [
      'Tips and help',
      [
        [
          'tips',
          'Ten ways to score lower',
          'tips, strategy, improve',
          gOl([
            'Throw 80% power until you hit the gold every time.',
            'Use slower discs. Accuracy beats distance on most par 3s.',
            'Learn one hyzer you trust and aim it wide.',
            'Look at the hole map before every drive.',
            'Aim for the wide part of the fairway, not the basket, on par 4s and 5s.',
            'Play away from water and out of bounds. A stroke is worth more than 40 ft.',
            'In the woods, get back to the fairway. Skip the hero shot.',
            'Always putt with a putter.',
            'From 50 ft and out, a soft putt that stops close is fine.',
            'Practice the one hole that keeps beating you.'
          ])
        ],
        [
          'fix',
          'Fixing problems',
          'problem, bug, slow, sound, not working, help, FAQ',
          gTab(
            ['Problem', 'Try this'],
            [
              [
                'No sound',
                'Tap the screen once, then check the Sound button and your phone’s silent switch'
              ],
              [
                'The game is slow',
                'Close other tabs. Turn off the flyover. The game also lowers its sharpness by itself on slow phones'
              ],
              ['Friend code not found', 'They need to set a name and open the game once'],
              [
                'Invite did not arrive',
                'Both of you refresh the page. Or send the 5-letter round code'
              ],
              ['I closed the game mid-round', 'Tap Resume on the home screen'],
              ['My player is gone', 'Open your save link, or type the code in Load my player'],
              ['Not on the rankings', 'Finish a full round. Practice and party do not count'],
              ['Something looks old', 'Refresh the page. The version number is under the title']
            ]
          )
        ],
        [
          'words',
          'Disc golf words',
          'glossary, words, terms, meaning',
          gTab(
            ['Word', 'Meaning'],
            [
              ['Ace run', 'Going for the basket off the tee'],
              ['Anhyzer', `Release that curves ${Rt} for you`],
              ['Basket', 'The target. Chains on top, tray below'],
              ['Circle 1, Circle 2', 'Within 33 ft, within 66 ft'],
              ['Fade', 'The hook at the end of a flight'],
              ['Grip lock', 'Letting go too late'],
              ['Hyzer', `Release that curves ${L} for you`],
              ['Lie', 'Where you throw from'],
              ['Mando', 'An object you must pass on one side'],
              ['OB', 'Out of bounds'],
              ['Park job', 'Landing right next to the basket'],
              ['Skip', 'Bouncing forward off the ground'],
              ['Turn', 'The early drift of a fast disc'],
              ['Upshot', 'A throw meant to land close for an easy putt']
            ]
          )
        ]
      ]
    ]
  ];
}
const GDRAW = {
  pad: G => gPad(G.q.hand),
  meter: gMeter,
  wind: gWind,
  tilt: G =>
    gFlights(
      [
        ['Hyzer', '#9fd8ff', { tilt: -G.q.hand * 0.35 }],
        ['Flat', '#ffffff', {}],
        ['Anhyzer', '#ffb04a', { tilt: G.q.hand * 0.35 }]
      ],
      G.q.hand
    ),
  fh: G =>
    gFlights(
      [
        ['Backhand', '#ffe04a', { d: [8, 3, 0, 4], loft: 0.34 }],
        ['Forehand', '#ff9ad0', { d: [8, 3, 0, 4], fh: 1, loft: 0.34 }]
      ],
      G.q.hand
    ),
  roll: G =>
    gFlights(
      [
        ['Zoomies', '#ffe04a', { d: [12, 5, -3, 2], roll: 1, loft: 0.03 }],
        ['Mailman', '#ff9a5e', { d: [10, 4, 0, 4], roll: 1, loft: 0.03 }]
      ],
      G.q.hand
    ),
  height: G =>
    gHeights(
      [
        ['Low', '#ffe04a', { loft: 0.04 }],
        ['Normal', '#ffffff', { loft: 0.14 }],
        ['High', '#ffb0d8', { loft: 0.42 }]
      ],
      G.q.hand
    ),
  sp: G =>
    gFlights(
      [
        ['Speed 12', '#ff9a5e', { d: [12, 4, -1, 2] }],
        ['Speed 7', '#ffe04a', { d: [7, 4, -1, 2], aim: -0.22 }],
        ['Speed 3', '#9fd8ff', { d: [3, 4, -1, 2], aim: 0.22 }]
      ],
      G.q.hand,
      { h: 300 }
    ),
  gl: G =>
    gFlights(
      [
        ['Glide 5', '#ffe04a', { d: [8, 5, 0, 1], aim: -0.12 }],
        ['Glide 2', '#9fd8ff', { d: [8, 2, 0, 1], aim: 0.12 }]
      ],
      G.q.hand,
      { h: 260 }
    ),
  tu: G =>
    gFlights(
      [
        ['Turn 0', '#9fd8ff', { d: [10, 5, 0, 1] }],
        ['Turn -3', '#ffe04a', { d: [10, 5, -3, 1] }]
      ],
      G.q.hand,
      { h: 270 }
    ),
  fa: G =>
    gFlights(
      [
        ['Fade 0', '#9fd8ff', { d: [7, 4, 0, 0], loft: 0.34 }],
        ['Fade 4', '#ffe04a', { d: [7, 4, 0, 4], loft: 0.34 }]
      ],
      G.q.hand,
      { h: 260 }
    ),
  bush: G => gScene(G, 0, 6, { lie: () => ({ x: 4, z: 82 }), yaw: 0.1 }),
  sand: G => gScene(G, 0, 1, { lie: () => ({ x: -62, z: 196 }), yaw: 0.5 }),
  lake: G => gScene(G, 3, 6, { lie: () => ({ x: -9, z: 43 }), yaw: -0.16 }),
  mando: G => gScene(G, 3, 2, { pd: 1, lie: () => ({ x: -4, z: 126 }), yaw: 0.12 }),
  lost: G => {
    const h = setup(G.course(0).holes[1], G.seed(0, 1)),
      l = ldAt(h, 0, 1),
      c = gScene(G, 0, 1, { ld: l, lie: () => ({ x: l.x + 9, z: l.z - 30 }), yaw: -0.42 });
    return c;
  },
  steel: G => gScene(G, 4, 0),
  moon: G => gScene(G, 5, 8),
  big: G => gScene(G, 6, 1),
  pier: G => gScene(G, 8, 0)
};
