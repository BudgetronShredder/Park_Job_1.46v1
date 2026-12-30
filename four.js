// The four golfers hold one player each. Old players pick a golfer once; after that it is always the four.
// Stays off until every golfer is playable (no `soon` in GOLF, game.js).
const fourReady = () => !GOLF.some(G => G.soon);
const FOUR_DEF = ['Oregon', 'Sk8r', 'Ace', ...GOLF.map(G => G.n)];
const oldPlayed = q =>
  Object.values(q.st || {}).some(v => v) ||
  !!q.code ||
  Object.keys(q.stm || {}).length > 0 ||
  !!S.round?.players?.includes(q.id) ||
  !FOUR_DEF.includes(q.name);
const inSlot = (q, g) => {
  q.g = g;
  q.look = GOLF[g].look;
  return q;
};
// M maps a golfer number to the old player who chose it
function fourDone(M, names = new Map()) {
  for (const [q, n] of names) q.name = n;
  if (names.size) S.named = 1;
  const on = S.pl.filter(q => q.on).map(q => q.id);
  S.pl = GOLF.map((G, g) =>
    M[g]
      ? inSlot(M[g], g)
      : inSlot({ id: 'p' + Date.now() + g, name: G.n, hand: 1, on: 0, st: {} }, g)
  );
  for (const q of S.pl) q.on = on.includes(q.id) ? 1 : 0;
  if (!S.pl.some(q => q.on)) (S.pl.find(q => oldPlayed(q)) || S.pl[0]).on = 1;
  if (R && R.players.some(id => !S.pl.some(q => q.id == id))) R = S.round = null;
  S.four = 1;
  for (const q of S.pl) ensureLook(q.look);
  save();
  $('#bx').hidden = false;
}
function fourPick(old, i = 0, M = {}, names = new Map()) {
  const q = old[i],
    left = 4 - Object.keys(M).length,
    spare = old.length - i > left,
    p = pan(
      `<h2></h2><p class="who"></p><p>From now on the game has four golfers, and each one keeps one player. Tap one, then press the button at the bottom. Your rating, stats, stamps and bag come with you. This is asked only once.${old.length > 4 ? ' There are more than four of you, so not everyone fits.' : ''}</p><div class="row gl"></div><label class="stp">Your name <input maxlength="14"></label><div class="row go"></div>`
    ),
    n = p.querySelector('input'),
    keepName = !FOUR_DEF.includes(q.name);
  p.querySelector('h2').textContent =
    old.length > 1 ? `${q.name}, pick your golfer (${i + 1} of ${old.length})` : `${q.name}, pick your golfer`;
  // the red Exit button only restarted the pick from the first player, so it stays away until the pick is done
  $('#bx').hidden = true;
  const done = old.slice(0, i).filter(x => Object.values(M).includes(x));
  p.querySelector('.who').textContent = done
    .map(x => `${names.get(x)} has ${GOLF[Object.keys(M).find(k => M[k] == x)].n}. `)
    .join('') + (i ? `Now choose for ${q.name}, also saved on this device.` : old.length > 1 ? `${old.length} players are saved on this device, so each one picks.` : '');
  n.value = keepName ? q.name : '';
  n.placeholder = q.name;
  let g = null;
  const more = () => i + 1 < old.length && Object.keys(M).length < (g == null ? 4 : 3);
  const next = () => (i + 1 < old.length && Object.keys(M).length < 4 ? fourPick(old, i + 1, M, names) : (fourDone(M, names), home()));
  const draw = () => {
    const L = p.querySelector('.go');
    L.innerHTML = '';
    btns(L, [
      [
        g == null ? 'Tap a golfer first' : more() ? `Next: ${old[i + 1].name}` : `Play with ${GOLF[g].n}`,
        () => {
          if (g == null) return;
          names.set(q, txt(n.value, 14).trim() || GOLF[g].n);
          M[g] = q;
          next();
        },
        g == null ? 'p' : 'y'
      ],
      ...(spare ? [['Leave this one out', next]] : []),
      ...(i ? [[`Change ${names.get(old[i - 1]) || old[i - 1].name}'s pick`, () => (names.delete(old[i - 1]),
        fourPick(old, i - 1, Object.fromEntries(Object.entries(M).filter(([, x]) => x != old[i - 1])), names))]] : [])
    ]);
    const go = L.querySelector('button');
    go.disabled = g == null;
    go.style.opacity = g == null ? 0.4 : 1;
  };
  GOLF.forEach((G, k) => {
    const b = document.createElement('button');
    b.className = 'p';
    b.disabled = !!M[k];
    b.style.width = '100%';
    b.style.opacity = M[k] ? 0.5 : 1;
    b.innerHTML = `${G.n}<small style="display:block">${M[k] ? 'Taken' : G.s}</small>`;
    if (M[k]) b.querySelector('small').textContent = 'Taken by ' + names.get(M[k]);
    b.onclick = () => {
      g = k;
      p.querySelectorAll('.gl button').forEach((x, j) => {
        x.className = j == k ? 'y' : 'p';
        x.setAttribute('aria-pressed', j == k);
        if (!M[j]) x.querySelector('small').textContent = j == k ? '✓ Chosen' : GOLF[j].s;
      });
      if (!keepName) n.placeholder = G.n;
      draw();
    };
    p.querySelector('.gl').append(b);
  });
  n.oninput = draw;
  draw();
}
// a player loaded from a save link takes over one golfer, after asking
function fourPlace(q) {
  return new Promise(res => {
    const p = pan(
      `<h2></h2><p>Which golfer should hold this player? The player there now leaves this device.</p><p id="rm" aria-live="polite"></p><div class="row gl"></div><div class="row bk"></div>`
    );
    p.querySelector('h2').textContent = `Loaded ${q.name}`;
    let ask = null;
    S.pl.forEach((o, g) => {
      const b = document.createElement('button');
      b.className = 'p';
      b.style.width = '100%';
      b.textContent = `${GOLF[g].n}: ${o.name}`;
      b.onclick = () => {
        if (ask !== g) {
          ask = g;
          p.querySelectorAll('.gl button').forEach((x, j) => (x.className = j == g ? 'y' : 'p'));
          p.querySelector('#rm').textContent =
            `Tap again to replace ${o.name} with ${q.name}.` +
            (oldPlayed(o) && !o.code ? ` ${o.name} has no save link, so their records go too.` : '');
          return;
        }
        (S.gone || (S.gone = [])).push(o);
        S.pl[g] = inSlot(q, g);
        if (R && R.players.includes(o.id)) R = S.round = null;
        for (const x of S.pl) x.on = x == q ? 1 : 0;
        ensureLook(q.look);
        save();
        res(q);
      };
      p.querySelector('.gl').append(b);
    });
    btns(p.querySelector('.bk'), [['Cancel', () => home()]]);
  });
}
{
  const home1 = home,
    avatar1 = avatar;
  avatar = q => (S.four ? undefined : avatar1(q));
  home = (...a) => {
    if (!S.four && fourReady()) {
      // a round waiting to resume must be in R before anything saves, or save() drops it
      if (!R && S.round) R = S.round;
      // one untouched copy of the save from before the four golfers, never overwritten
      try {
        const raw = localStorage.getItem('parkjob');
        if (raw && !localStorage.getItem('parkjob-before-four'))
          localStorage.setItem('parkjob-before-four', raw);
      } catch {}
      const old = S.pl.filter(oldPlayed);
      if (old.length) {
        mode = 'home';
        hud();
        return fourPick(old);
      }
      fourDone({});
    }
    home1(...a);
    if (S.four) {
      $('#pan #add')?.remove();
      $('#pan')?.querySelectorAll('.pl .x, .pl .av').forEach(b => b.remove());
      $('#pan')?.querySelectorAll('.pl .f').forEach(b => {
        b.disabled = true;
        b.removeAttribute('aria-label');
      });
    }
  };
  if (mode == 'home') home();
}
