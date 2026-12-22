// SCREENS: panels, home, how to play, scorecards, course picker, characters and caddies.
// ---------- panels
function pan(html, cls) {
  const p = $('#pan');
  if (typeof holdMusic == 'function') holdMusic(!!html && (cls == 'hold' || !!window.PZ));
  if (!html) document.activeElement?.blur?.();
  p.hidden = !html;
  p.className = cls || '';
  if (html) {
    $('#pwb').hidden = true;
    $('#pwx')?.remove();
  }
  if (html) p.innerHTML = `<div class="box">${html}</div>`;
  return p;
}
const face = l =>
  `background-image:url(${SPR['g' + lk(l)]});background-size:576px auto;background-position:-402px -222px`;
const leave = () => {
  if (R?.prac || lab) {
    lab = null;
    R = S.round || null;
  }
  shot = null;
  mode = 'home';
};
// home screen backdrop: Pier Park style firs under a sunset sky, painted once and cached as a picture
function homeBG() {
  if (homeBG.u) return homeBG.u;
  try {
    const W = 540,
      H = 960,
      [c, g] = mk(W, H),
      q = g.createLinearGradient(0, 0, 0, H * 0.75);
    q.addColorStop(0, '#8a2a9c');
    q.addColorStop(0.45, '#ff8a5a');
    q.addColorStop(1, '#ffd27a');
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    dab(g, W * 0.72, H * 0.3, 70, 70, 0, '#fff2c0');
    banner(g, 'pier', W, H, 1);
    homeBG.u = c.toDataURL('image/jpeg', 0.82);
  } catch {
    homeBG.u = '';
  }
  return homeBG.u;
}
function home() {
  window.PZ = 0;
  document.getElementById('duelb')?.remove();
  $('#yhelp').hidden = true;
  S.wx = undefined;
  hold = 0;
  $('#pwx')?.remove();
  RL = null;
  CK = null;
  rlOff();
  $('#clk').hidden = true;
  if (mode == 'replay') replayEnd();
  if (mode == 'drone') {
    dr = null;
    hum(0);
    mode = 'home';
  }
  if (mode == 'hunt') {
    hunt.state = 'found';
    hunt.auto = 1;
    if (lab) hunt = null;
    else landed();
  }
  if (R?.prac) leave();
  if (mode == 'fly' && !lab) {
    while (mode == 'fly') endFly();
  }
  if (
    mode == 'after' &&
    !lab &&
    R &&
    shot?.ob &&
    !shot.h?.isl &&
    !shot.lost &&
    me() &&
    !me().done
  ) {
    me().lie = shot.last;
  }
  if (R?.live) {
    if (LV?.due) lvPub(LV.due);
    R = null;
    shot = null;
    hunt = null;
  }
  lvClose();
  if ((R?.ev || R?.day) && !lab) {
    save();
    R = null;
    shot = null;
  }
  if (R && !lab) save();
  if (lab) {
    lab = null;
    R = null;
  }
  if (!R && S.round) R = S.round;
  PG = null;
  $('#hud').classList.remove('rg');
  $('#msg').textContent = '';
  for (const i of ['#pv', '#rs', '#rt']) $(i).hidden = true;
  $('#bcard').hidden = false;
  mode = 'home';
  SKY = 0;
  demo = 0;
  hud();
  const p = pan(
    `<h1>Park Job</h1><p style="text-align:center;margin:6px 0 10px">Pull back, tilt, let it rip. Your caddie fetches the bad ones.<br><small id="ver" style="opacity:.75">Version ${VER}</small></p><div id="inv"></div><details id="wp" ${home.o ? 'open' : ''}><summary><span>Who's playing</span><b></b></summary><div id="pls"></div><div class="row"><button class="y" id="add">New player</button>${FB ? '<button class="p" id="pcu">Load my player</button>' : ''}</div></details><button class="dly" id="dly"></button>${FB && S.named && !(S.pl.find(q => q.on) || S.pl[0]).seen ? '<button class="lk" id="pcs">Get your save link so you never lose your player</button>' : ''}<div class="hgrid">${R ? `<button class="r wide" id="res">Resume ${course(R.course).name}, hole ${R.hole + 1}</button>` : ''}${FB && typeof LIVEON != 'undefined' && LIVEON && S.live && Date.now() - S.live.t < 432e5 ? `<button class="r wide" id="lvr">Rejoin live round ${esc(S.live.c)}</button>` : ''}<button class="y bigb" id="go">${R ? 'New round' : 'Play a round'}</button><button class="y bigb" id="car">Career<small>${typeof carTitle == 'function' ? carTitle() : ''}</small></button><button class="y" id="tour">Weekend Tour<small>${typeof tourOpen == 'function' ? (tourOpen(tourToday()) ? 'Open now' : 'Opens Saturday') : ''}</small></button><button class="y" id="lv">Play with friends</button><button class="y" id="rnk">Rankings</button><button class="y" id="plg">Putting League</button><button class="y" id="lkr">Locker</button><button class="y" id="how2">How to play</button></div><div class="htabs" role="tablist"><button data-t="st" role="tab">Stats</button><button data-t="cl" role="tab">Clips</button><button data-t="hp" role="tab">Help</button><button data-t="se" role="tab">Settings</button></div><div class="hpn" data-t="st" hidden><div class="row"><button class="p" id="st">Stats</button><button class="p" id="cds">Cards</button></div></div><div class="hpn" data-t="cl" hidden><div class="row"><button class="p" id="cl">Clips</button><button class="p" id="lb">Throw Lab</button></div></div><div class="hpn" data-t="hp" hidden><div class="row"><button class="p" id="how">How to play</button><button class="p" id="rul">Rules</button><button class="p" id="wnb">What's new</button></div></div><div class="hpn" data-t="se" hidden><div class="sws"><button class="sw" id="hdr" role="switch">Flyover ${S.dr === 0 ? 'off' : 'on'}</button><button class="sw" id="har" role="switch">Auto replays ${S.ar === 0 ? 'off' : 'on'}</button><button class="sw" id="hcq" role="switch">Caddie quips ${S.cq === 0 ? 'off' : 'on'}</button><button class="sw" id="hink" role="switch">Ink style ${S.ink === 0 ? 'off' : 'on'}</button></div><div class="row"><button class="p" id="hmu">Music: ${S.mus === 0 ? 'off' : S.shuf ? 'shuffle' : MUS.TR[MUS.trk].name}</button></div></div>`
  );
  {
    const bx = p.querySelector('.box'),
      u = homeBG();
    bx.classList.add('hm');
    if (u)
      bx.style.backgroundImage = `linear-gradient(var(--hm1,rgba(255,255,255,.55)),var(--hm2,rgba(255,255,255,.62))),url(${u})`;
  }
  dayCard(p.querySelector('#dly'));
  {
    const T = [...p.querySelectorAll('.htabs button')],
      sel = t => {
        home.m = t || 0;
        T.forEach(b => {
          const on = b.dataset.t == t;
          b.setAttribute('aria-selected', on);
          b.className = on ? 'y' : 'p';
        });
        p.querySelectorAll('.hpn').forEach(x => (x.hidden = x.dataset.t != t));
      };
    T.forEach(b => (b.onclick = () => sel(home.m == b.dataset.t ? 0 : b.dataset.t)));
    sel(typeof home.m == 'string' ? home.m : 0);
    const sy = () =>
      p
        .querySelectorAll('.sws .sw')
        .forEach(b => b.setAttribute('aria-checked', / on$/.test(b.textContent)));
    sy();
    p.querySelector('.sws').addEventListener('click', () => setTimeout(sy));
  }
  p.querySelector('#lkr').onclick = () => locker();
  for (const q of S.pl) if (q.on) ulCheck(q);
  const TG = tags().T,
    L = p.querySelector('#pls'),
    wn = () => {
      p.querySelector('#wp summary b').textContent =
        S.pl
          .filter(q => q.on)
          .map(q => q.name)
          .join(', ') || 'Nobody yet';
    };
  wn();
  p.querySelector('#wp').ontoggle = e => {
    home.o = e.target.open;
  };
  S.pl.forEach(q => {
    const d = document.createElement('div'),
      u = FB && S.named ? uidOf(q) : q.uid,
      op = home.e == q.id;
    d.className = 'pl' + (q.on ? ' on' : '');
    d.innerHTML = `<button class="f" style="${face(q.look)}" aria-label="Change character"></button><div class="pn"><b></b><small>${u ? rtTxt(u) : 'Not rated yet'}${TG[u] ? `, bag tag ${TG[u]}` : ''}</small><small>${teeOf(q).n} tees, ${q.hand > 0 ? 'righty' : 'lefty'}</small></div><button class="tgl" role="switch" aria-checked="${!!q.on}"><i></i><span>${q.on ? 'Playing' : 'Sitting out'}</span></button><button class="ed" aria-expanded="${op}">${op ? 'Done' : 'Edit'}</button><div class="lks" ${op ? '' : 'hidden'}><label>Name <input maxlength="14"></label><div class="eg"><button class="p av">Character</button><button class="p cd"></button><button class="p bg">Disc bag</button><button class="p te">${teeOf(q).n} tees</button><button class="p h">${q.hand > 0 ? 'Right' : 'Left'}-handed</button>${FB ? `${typeof LIVEON != 'undefined' && LIVEON ? `<button class="p fk">Friend code<small>${u ? frCode(u) : 'Name yourself first'}</small></button>` : ''}<button class="p pc">Save link</button>` : ''}${S.pl.length > 1 ? '<button class="r x">Remove</button>' : ''}</div></div>`;
    d.querySelector('.pn b').textContent = q.name;
    d.querySelector('.cd').textContent = 'Caddie: ' + cadOf(q).n;
    const n = d.querySelector('input[maxlength]');
    n.value = q.name;
    n.onchange = () => {
      q.name = n.value.trim() || 'Player';
      d.querySelector('.pn b').textContent = q.name;
      wn();
      pubMe(q);
      save();
    };
    d.querySelector('.f').onclick = () => avatar(q);
    const tg = d.querySelector('.tgl');
    tg.setAttribute('aria-label', q.name + ' playing');
    tg.onclick = d.querySelector('.pn').onclick = () => {
      q.on = q.on ? 0 : 1;
      d.classList.toggle('on', !!q.on);
      tg.setAttribute('aria-checked', !!q.on);
      tg.lastChild.textContent = q.on ? 'Playing' : 'Sitting out';
      wn();
      save();
      inbox();
    };
    d.querySelector('.ed').onclick = () => {
      home.e = home.e == q.id ? '' : q.id;
      home();
    };
    d.querySelector('.h').onclick = () => {
      q.hand = -q.hand;
      save();
      home();
    };
    d.querySelector('.av').onclick = () => avatar(q);
    d.querySelector('.cd').onclick = () => caddie(q);
    {
      const k = d.querySelector('.pc');
      if (k) k.onclick = () => pcPan(q);
      const f = d.querySelector('.fk');
      if (f)
        f.onclick = () => {
          if (!S.named) return who(home);
          pubMe(q);
          const m = f.querySelector('small');
          copyT(
            `Add me in Park Job. My friend code is ${frCode(uidOf(q))}. ${location.origin + location.pathname}`,
            m
          );
        };
    }
    d.querySelector('.te').onclick = () => {
      q.tee = ((q.tee || 0) + 1) % 3;
      save();
      home();
    };
    d.querySelector('.bg').onclick = () => bag(q, 0);
    const x = d.querySelector('.x');
    if (x)
      x.onclick = () => {
        if (x.dataset.s) {
          S.pl = S.pl.filter(a => a != q);
          if (R && R.players.includes(q.id)) {
            R = null;
          }
          save();
          home();
        } else {
          x.dataset.s = 1;
          x.textContent = 'Tap again to delete';
        }
      };
    L.append(d);
  });
  p.querySelector('#go').onclick = () =>
    who(() => {
      if (!S.pl.some(q => q.on)) {
        S.pl[0].on = 1;
      }
      courseList();
    });
  p.querySelector('#rnk').onclick = () => ranks(0);
  p.querySelector('#lv').onclick = () => buildCard();
  for (const v of invs().slice(0, 2)) p.querySelector('#inv').append(invCard(v));
  inbox();
  p.querySelector('#car').onclick = () => career();
  p.querySelector('#tour').onclick = () => tourPan();
  p.querySelector('#how2').onclick = () => how();
  p.querySelector('#plg').onclick = () => plPan();
  if (FB) {
    p.querySelector('#pcu').onclick = pcUse;
    const k = p.querySelector('#pcs');
    if (k) k.onclick = () => pcPan(S.pl.find(q => q.on) || S.pl[0]);
    const j = p.querySelector('#lvr');
    if (j) j.onclick = () => liveOpen(S.live.c);
  }
  if (R)
    p.querySelector('#res').onclick = () => {
      if (R.st.length != R.players.length) startHole();
      else turn();
    };
  p.querySelector('#add').onclick = () => {
    const q = {
      id: 'p' + Date.now(),
      name: nickR(),
      look: S.pl.length % 3,
      hand: 1,
      on: 1,
      st: {}
    };
    S.pl.push(q);
    save();
    avatar(q);
  };
  p.querySelector('#st').onclick = stats;
  p.querySelector('#cl').onclick = clips;
  p.querySelector('#cds').onclick = cards;
  p.querySelector('#lb').onclick = labGo;
  p.querySelector('#how').onclick = () => how();
  p.querySelector('#wnb').onclick = () => whatsNew(1);
  p.querySelector('#rul').onclick = rulesPan;
  p.querySelector('#hdr').onclick = e => {
    S.dr = S.dr === 0 ? 1 : 0;
    save();
    e.target.textContent = 'Flyover ' + (S.dr === 0 ? 'off' : 'on');
  };
  p.querySelector('#har').onclick = e => {
    S.ar = S.ar === 0 ? 1 : 0;
    save();
    e.target.textContent = 'Auto replays ' + (S.ar === 0 ? 'off' : 'on');
  };
  p.querySelector('#hcq').onclick = e => {
    S.cq = S.cq === 0 ? 1 : 0;
    save();
    e.target.textContent = 'Caddie quips ' + (S.cq === 0 ? 'off' : 'on');
  };
  p.querySelector('#hink').onclick = e => {
    S.ink = S.ink === 0 ? 1 : 0;
    save();
    inkStyle(S.ink !== 0);
    e.target.textContent = 'Ink style ' + (S.ink === 0 ? 'off' : 'on');
  };
  p.querySelector('#hmu').onclick = songs;
}
// the music screen: an album-style track list
const TINFO = [
    ['Drum and bass', 'D minor'],
    ['Trap, half time', 'E minor'],
    ['Acid techno', 'A minor'],
    ['Detroit techno', 'C minor'],
    ['Minimal techno', 'F# minor'],
    ['Warehouse techno', 'D minor'],
    ['Rave', 'F major, D minor'],
    ['French house funk', 'E minor'],
    ['Hold music', 'D major'],
    ['Electronic bass', 'F minor'],
    ['Electro breaks', 'A minor'],
    ['2-step bass', 'G minor']
  ],
  mmss = x => `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, '0')}`;
function songs() {
  const on = S.mus !== 0,
    sh = on && S.shuf,
    T = MUS.TR,
    tot = T.reduce((a, t) => a + t.bar * t.bars, 0),
    p = pan(
      `<h2>Music</h2><p class="alb"><b>Park Job</b> Original Soundtrack<br><small>${T.length} tracks, ${mmss(tot)}. All written for this game. Each track loops.</small></p><p class="npl" aria-live="polite"></p><ol class="tl"></ol><div class="row tlc"></div><div class="row tlm"></div>`
    ),
    L = p.querySelector('.tl');
  p.querySelector('.npl').textContent = on
    ? `Now playing: ${String(MUS.trk + 1).padStart(2, '0')} ${T[MUS.trk].name}${sh ? ' (shuffle)' : ''}`
    : 'Music is off. Tap a track to play it.';
  T.forEach((t, i) => {
    const li = document.createElement('li'),
      b = document.createElement('button'),
      cur = on && MUS.trk == i,
      bpm = Math.round(240 / t.bar),
      [g, k] = TINFO[i] || ['', ''];
    b.className = 'tr' + (cur ? ' on' : '');
    if (cur) b.setAttribute('aria-current', 'true');
    b.innerHTML = `<span class="no">${cur ? '<i class="eq"><i></i><i></i><i></i></i>' : String(i + 1).padStart(2, '0')}</span><span class="tt"><b></b><small></small></span><span class="du">${mmss(t.bar * t.bars)}</span>`;
    b.querySelector('b').textContent = t.name;
    b.querySelector('small').textContent = [g, k, bpm + ' bpm'].filter(Boolean).join(' · ');
    b.setAttribute('aria-label', `Track ${i + 1}, ${t.name}, ${g}${cur ? ', playing' : ''}`);
    b.onclick = () => {
      setSong(i);
      songs();
    };
    li.append(b);
    L.append(li);
  });
  const go = d => {
    setSong(((on ? MUS.trk : d > 0 ? -1 : 0) + d + T.length) % T.length);
    songs();
  };
  btns(p.querySelector('.tlc'), [
    ['Prev', () => go(-1)],
    [
      on ? 'Stop' : 'Play',
      () => {
        setSong(on ? -1 : MUS.trk || 0);
        songs();
      },
      'y'
    ],
    ['Next', () => go(1)]
  ]);
  btns(p.querySelector('.tlm'), [
    [
      sh ? 'Shuffle each hole: on' : 'Shuffle each hole',
      () => {
        if (sh) {
          S.shuf = 0;
          save();
          songs();
          return;
        }
        S.mus = 1;
        S.shuf = 1;
        nextShuf();
        audioUI();
        music();
        save();
        songs();
      },
      sh ? 'y' : 'p'
    ]
  ]);
  back(p);
}
let gone_ = 0;
function exitGame() {
  $('#bx').hidden = true;
  save();
  gone_ = 1;
  MUS.stop();
  hum(0);
  const p = pan(
    `<h1>See ya</h1><p style="text-align:center">${R ? `Your round is saved at ${course(R.course).name}, hole ${R.hole + 1}.` : 'Your players and stats are saved.'} You can close this now.</p><div class="row"></div>`
  );
  btns(p.querySelector('.row'), [
    [
      'Keep playing',
      () => {
        gone_ = 0;
        $('#bx').hidden = false;
        home();
        music();
      },
      'y'
    ]
  ]);
  try {
    if (!window.claude) window.close();
  } catch {}
}
const back = (p, L = []) => {
  const r = document.createElement('div');
  r.className = 'row';
  btns(r, [...L, ['Home', home]]);
  p.querySelector('.box').append(r);
};
function how(to) {
  const q = meQ(),
    G = { q, course, seed, esc, COURSES, cad: cadOf(q), bag: bagOf(q) },
    A = guide(G),
    p = pan(
      `<h2 id="gtop" tabindex="-1">How to play</h2><label class="stp">Find <input id="gq" type="search" autocomplete="off" placeholder="roller, skins, sand"></label><p id="gr" aria-live="polite"></p><nav id="gtoc" aria-label="Table of contents"></nav><div id="gb"></div><h2 class="gp">Index, A to Z</h2><div id="gix"></div><div class="row go2"></div>`,
      'gd'
    ),
    E = x => p.querySelector(x),
    jump = id => {
      const e = document.getElementById(id);
      if (!e) return;
      e.scrollIntoView({ block: 'start' });
      e.focus({ preventScroll: true });
      how.at = id;
    },
    lk = (t, id) => {
      const b = document.createElement('button');
      b.className = 'lk';
      b.textContent = t;
      b.onclick = () => jump(id);
      return b;
    },
    IX = [];
  const pic = el => {
    const s = el.dataset.s,
      f = document.createElement('figure');
    if (s) {
      const [alt, w, h, T] = GSHOT[s];
      f.className = 'gs';
      f.innerHTML = `<img loading="lazy" width="${w}" height="${h}" src="guide/${s}.webp">`;
      f.firstChild.alt = alt;
      for (const [n, x, y] of T) {
        const b = document.createElement('b');
        b.textContent = n;
        b.style.cssText = `left:${x}%;top:${y}%`;
        f.append(b);
      }
    } else {
      f.className = 'gl';
      f.dataset.l = el.dataset.d;
    }
    el.replaceWith(f);
  };
  const io = new IntersectionObserver(
      L => {
        for (const e of L)
          if (e.isIntersecting) {
            io.unobserve(e.target);
            const k = e.target;
            try {
              if (k.dr) k.dr();
              else {
                const c = GDRAW[k.dataset.l](G);
                c.setAttribute('role', 'img');
                c.setAttribute('aria-label', k.closest('section').querySelector('h3').textContent);
                k.replaceChildren(c);
              }
            } catch (x) {
              k.remove();
              console.warn('guide', k.dataset.l, x);
            }
          }
      },
      { root: $('#pan'), rootMargin: '700px' }
    ),
    lazy = (k, f) => {
      k.dr = f;
      io.observe(k);
    };
  A.forEach(([t, S_], n) => {
    const d = document.createElement('div'),
      h = document.createElement('b'),
      H2 = document.createElement('h2');
    h.textContent = `${n + 1}. ${t}`;
    d.append(h);
    H2.className = 'gp';
    H2.textContent = `${n + 1}. ${t}`;
    E('#gb').append(H2);
    S_.forEach(([id, tt, ix, html], k) => {
      const s = document.createElement('section');
      s.id = 'g-' + id;
      s.tabIndex = -1;
      s.innerHTML = `<h3>${n + 1}.${k + 1} ${tt}</h3>${html}`;
      s.dataset.k = (tt + ' ' + ix + ' ' + s.textContent).toLowerCase();
      E('#gb').append(s);
      s.querySelectorAll('i[data-s],i[data-d]').forEach(pic);
      s.querySelectorAll('[data-l]').forEach(x => io.observe(x));
      d.append(lk(`${n + 1}.${k + 1} ${tt}`, 'g-' + id));
      for (const w of ix.split(', ')) IX.push([w, 'g-' + id, `${n + 1}.${k + 1}`]);
    });
    E('#gtoc').append(d);
  });
  {
    const d = document.createElement('div');
    d.append(lk('Index, A to Z', 'gix'));
    E('#gtoc').append(d);
    E('#gix').tabIndex = -1;
  }
  // index: one line per word, with section numbers
  const W = {};
  for (const [w, id, n] of IX) (W[w] = W[w] || []).push([id, n]);
  let let_ = '';
  for (const w of Object.keys(W).sort((a, b) => a.localeCompare(b))) {
    if (w[0].toLowerCase() != let_) {
      let_ = w[0].toLowerCase();
      const h = document.createElement('h3');
      h.textContent = let_.toUpperCase();
      E('#gix').append(h);
    }
    const d = document.createElement('div');
    d.append(w[0].toUpperCase() + w.slice(1) + ' ');
    for (const [id, n] of W[w]) {
      const b = lk(n, id);
      b.setAttribute('aria-label', `${w}, section ${n}`);
      d.append(b);
    }
    E('#gix').append(d);
  }
  // lessons
  const le = E('#gles'),
    row = (t, s, f, ok) => {
      const d = document.createElement('div');
      d.className = 'clip';
      d.innerHTML = '<div><b></b><small></small></div><button class="y"></button>';
      d.querySelector('b').textContent = t;
      d.querySelector('small').textContent = s;
      const b = d.querySelector('button');
      b.textContent = ok ? 'Done, again' : 'Start';
      if (ok) b.className = '';
      b.onclick = f;
      le.append(d);
    };
  LES.forEach((l, i) => row(`${i + 1}. ${l[0]}`, lesSay(i, q.hand), () => lesGo(i), S.les?.[i]));
  TUT.forEach((l, i) =>
    row(`${i + 7}. Putt from ${l[0]} ft`, l[2], () => tutGo(i), S.les?.[i + 6])
  );
  // discs, weather, courses
  const gd = E('#gdisc'),
    gCard = m => {
      const d = document.createElement('div');
      d.className = 'gdc';
      d.innerHTML = `<canvas width="128" height="128"></canvas><span><b></b><small></small>${fnChips(m.n)}</span><figure></figure>`;
      d.firstChild
        .getContext('2d')
        .drawImage(
          artOf({
            c: COLS[MOLDS.indexOf(m) % 10],
            g: GFX[1 + (MOLDS.indexOf(m) % 11)],
            gc: '#2a1a2e',
            t: ''
          }),
          0,
          0
        );
      d.querySelector('b').textContent =
        `${m.brand ? BRANDS[m.brand].n + ' ' : ''}${m.name}, ${m.kind.toLowerCase()}`;
      d.querySelector('small').textContent =
        q.hand > 0 ? m.say : m.say.replace(/left|right/g, w => (w == 'left' ? 'right' : 'left'));
      lazy(d.lastChild, () => {
        const c = gFlights([['', '#ffe04a', { d: m.n }]], q.hand, { h: 300, max: 420 });
        d.lastChild.replaceChildren(c);
      });
      return d;
    };
  // one fold per brand; a brand's cards are only built when it is opened (266 discs made this guide slow to open)
  if (gd)
    for (const [b, B] of Object.entries(BRANDS)) {
      const L = MOLDS.filter(m => (m.brand || 'pj') == b),
        x = document.createElement('details');
      x.className = 'mk gbr';
      x.innerHTML = `<summary>${B.n} <small>${L.length} discs</small></summary>`;
      const fill = () => {
        if (x.dataset.f) return;
        x.dataset.f = 1;
        const w = document.createElement('div');
        L.forEach(m => w.append(gCard(m)));
        x.append(w);
      };
      x.ontoggle = () => {
        if (x.open) fill();
      };
      if (b == 'pj') {
        x.open = true;
        fill();
      }
      gd.append(x);
    }
  WEATHER.forEach((w, i) => {
    const d = document.createElement('div');
    d.className = 'gw';
    d.innerHTML = '<figure></figure><b></b><span></span>';
    d.children[1].textContent = w.n;
    d.lastChild.textContent = `${w.say}${w.b ? ` Rating ${w.b > 0 ? '+' : ''}${w.b}.` : ''}`;
    E('#gwx').append(d);
    lazy(d.firstChild, () =>
      d.firstChild.replaceChildren(gScene(G, 0, 3, { wx: i, w: 420, h: 210 }))
    );
  });
  COURSES.forEach((c, i) => {
    const d = document.createElement('button');
    d.className = 'gc';
    d.innerHTML = '<canvas width="900" height="160"></canvas><b></b><span></span>';
    d.children[1].textContent = c.name;
    d.lastChild.textContent = `${c.holes.length} holes, par ${c.holes.reduce((a, h) => a + h.par, 0)}, ${c.holes.reduce((a, h) => a + (h.ft || h.len), 0).toLocaleString()} ft. ${c.say}`;
    d.onclick = () => courses(i);
    const z = document.createElement('div'),
      x = document.createElement('details');
    x.className = 'mr';
    x.innerHTML = '<summary>All holes</summary>';
    x.ontoggle = () => {
      if (x.open && !x.children[1])
        x.insertAdjacentHTML(
          'beforeend',
          gTab(
            ['Hole', 'Feet', 'Par', 'Notes'],
            c.holes.map((h0, k) => {
              const h = setup(h0, seed(i, k)),
                ft_ = Math.round(h.by);
              return [
                k + 1,
                h.ft || h.len,
                h.par,
                [
                  h.name ? esc(h.name) : '',
                  Math.abs(ft_) > 5 ? `${ft_ > 0 ? 'Up' : 'Down'} ${Math.abs(ft_)} ft` : '',
                  (x => x && x[0].toUpperCase() + x.slice(1))(
                    trouble(h)
                      .replace(/^Trouble: /, '')
                      .replace(' in PDGA rules', '')
                  )
                ]
                  .filter(Boolean)
                  .join('. ') || 'Open'
              ];
            })
          )
        );
    };
    z.append(d, x);
    E('#gco').append(z);
    lazy(d.firstChild, () => banner(d.firstChild.getContext('2d'), c.id, 900, 160, 1));
  });
  E('[data-go=rules]').onclick = rulesPan;
  puttGuide(E('#pgh'));
  // search: hide what does not match
  E('#gq').oninput = e => {
    const v = e.target.value.trim().toLowerCase(),
      on = v.length > 1;
    let n = 0;
    p.querySelectorAll('#gb section').forEach(s => {
      const ok = !on || s.dataset.k.includes(v);
      s.hidden = !ok;
      n += ok;
    });
    p.querySelectorAll('.gp,#gix,#gtoc').forEach(x => (x.hidden = on));
    E('#gr').textContent = on
      ? n
        ? `${n} section${n > 1 ? 's' : ''} found.`
        : 'Nothing found. Try another word.'
      : '';
  };
  btns(E('.go2'), [
    [
      'Contents',
      () => {
        const f = E('#gq');
        if (f.value) {
          f.value = '';
          f.oninput({ target: f });
        }
        $('#pan').scrollTop = 0;
        E('#gtop').focus({ preventScroll: true });
      },
      'y'
    ],
    ['Home', home]
  ]);
  if (to) jump(to);
  else $('#pan').scrollTop = 0;
}
function card(r, L) {
  if (typeof duelBadge == 'function') setTimeout(duelBadge, 0);
  const sum = a => a.reduce((x, y) => x + (y || 0), 0),
    pl = i => pOf(r, i) || { name: '?' },
    C = course(r.course).holes;
  // Laid out like a paper card: tee rows, handicap, players, par, totals, net.
  const N = C.length,
    len = (k, t) => Math.round((C[k].ft || C[k].len) * t.f),
    ord = C.map((h, k) => [
      (h.ft || h.len) / 370 -
        h.par +
        (h.dens == 0.08 ? 0.12 : 0) +
        h.pond.length * 0.15 +
        Math.abs(h.bend) * 0.002,
      k
    ]),
    rk = [];
  for (const b of N > 9 ? [0, 1] : [0])
    ord
      .filter(o => o[1] > 8 == !!b)
      .sort((a, b) => b[0] - a[0])
      .forEach((o, n) => (rk[o[1]] = N > 9 ? n * 2 + 1 + b : n + 1));
  const used = TEES.map((_, t) => r.players.some((_, i) => (pl(i).tee || 0) == t)),
    hc = i => {
      const v = r.hc?.[i];
      return v == null ? null : Math.round((v * N) / 18);
    },
    tot = i => sum(r.scores[i]),
    full = i => r.scores[i].filter(Boolean).length == N;
  const tab = (a, b, end) => {
    const K = C.map((_, i) => i).slice(a, b),
      two = N > 9 && b - a > 9,
      F = K.filter(k => k < 9),
      B = K.filter(k => k > 8),
      cells = (f, o) => {
        const t = L => `<td class="t">${o ? o(L) : ''}</td>`;
        return (
          F.map(k => f(k)).join('') +
          (F.length && N > 9 ? t(F) : '') +
          B.map(k => f(k)).join('') +
          (B.length ? t(B) : '') +
          (end && o
            ? `<td class="t T">${o(C.map((_, i) => i))}</td>`
            : end
              ? '<td class="t T"></td>'
              : '')
        );
      };
    return `<div class="scroll"><table class="pc"><thead><tr><th>Hole</th>${F.map(k => `<th>${k + 1}</th>`).join('')}${F.length && N > 9 ? '<th>Out</th>' : ''}${B.map(k => `<th>${k + 1}</th>`).join('')}${B.length ? '<th>In</th>' : ''}${end ? '<th>Total</th><th>Hcp</th><th>Net</th>' : ''}</tr></thead><tbody>${TEES.map(
      (t, n) =>
        `<tr style="color:${t.c}" class="tee${used[n] ? ' us' : ''}"><td><i style="background:${n == 1 ? '#fff' : t.c}"></i>${t.n}</td>${cells(
          k => `<td>${len(k, t)}</td>`,
          L => sum(L.map(k => len(k, t)))
        )}${end ? '<td></td><td></td>' : ''}</tr>`
    ).join(
      ''
    )}<tr class="hc"><td>Hdcp</td>${cells(k => `<td>${rk[k]}</td>`)}${end ? '<td></td><td></td>' : ''}</tr>${r.players
      .map(
        (_, i) =>
          `<tr class="pr"><td>${esc(pl(i).name)}</td>${cells(
            k => {
              const n = r.scores[i][k];
              if (!n) return '<td></td>';
              const e = n - C[k].par;
              return `<td><span class="s ${e < -1 ? 'e' : e < 0 ? 'b' : e > 1 ? 'd' : e > 0 ? 'o' : ''}">${n}</span>${r.pens[i][k] ? `<sup class="sup">${r.pens[i][k]}</sup>` : ''}</td>`;
            },
            L => sum(L.map(k => r.scores[i][k])) || ''
          )}${end ? `<td>${hc(i) ?? '–'}</td><td><b>${full(i) && hc(i) != null ? tot(i) - hc(i) : ''}</b></td>` : ''}</tr><tr class="pm"><td>+/−</td>${cells(
            k => {
              const n = r.scores[i][k],
                e = n - C[k].par;
              return `<td>${n ? (e > 0 ? '+' + e : e || 'E') : ''}</td>`;
            },
            L => {
              const M = L.filter(k => r.scores[i][k]);
              if (!M.length) return '';
              const e = sum(M.map(k => r.scores[i][k] - C[k].par));
              return e > 0 ? '+' + e : e || 'E';
            }
          )}${end ? '<td></td><td></td>' : ''}</tr>`
      )
      .join('')}${
      r.duel
        ? `<tr class="pr dv"><td>vs ${esc(r.duel.n)}</td>${cells(
            k => `<td>${r.duel.s[k]}</td>`,
            L => sum(L.map(k => r.duel.s[k]))
          )}${end ? '<td></td><td></td>' : ''}</tr>`
        : ''
    }<tr class="pa"><td>Par</td>${cells(
      k => `<td>${C[k].par}</td>`,
      L => sum(L.map(k => C[k].par))
    )}${end ? '<td></td><td></td>' : ''}</tr></tbody></table></div>`;
  };
  const wideC = innerWidth >= 1000,
    p = pan(
      `<canvas class="bnr" width="1600" height="216" aria-hidden="true"></canvas><div class="top2"><canvas width="128" height="128"></canvas><div><h2>${course(r.course).name}</h2><span>${r.duel && typeof duelLine == 'function' ? esc(duelLine(r)) : 'Keep the dog off the squirrels. Let faster groups play through.'}</span></div></div>${N < 10 || wideC ? tab(0, N, 1) : tab(0, 9, 0) + tab(9, 18, 0) + `<p>${r.players.map((_, i) => `${esc(pl(i).name)}: <b>${tot(i) || 0} total</b>${hc(i) != null ? `, handicap ${hc(i)}${full(i) ? `, net ${tot(i) - hc(i)}` : ''}` : ''}`).join('<br>')}</p>`}${course(r.course).holes.some(h => h.hoops) ? `<p><b>⭐ Stars:</b> ${r.players.map((_, i) => `${esc(pl(i).name)} ${r.stars?.[i] || 0}`).join(', ')} of ${course(r.course).holes.reduce((a, h) => a + (h.hoops?.length || 0), 0)}</p>` : ''}${r.sk ? `<p><b>Skins:</b> ${esc(skText(r))}</p>` : ''}${r.ine ? `<p><b>${r.ine == 'shaky' ? 'Shaky hands' : 'Unrated'} round.</b> Not counted for ratings, stats or bests.</p>` : ''}${r.pt ? '<p><b>Party round.</b> Powers on, so it does not count for ratings, stats or bag tags.</p>' : ''}<p class="sg"><span>Date <u>${new Date().toLocaleDateString()}</u></span><span>Scorer <u>${esc(pl(0).name)}</u></span><span>Attest <u>${esc(cadOf(pl(0)).n)}</u></span></p><p class="kx">Circle: birdie, two circles: eagle or better. Box: bogey, two boxes: double bogey or worse. Small red number: penalty throws. Hdcp row: 1 is the hardest hole. Hcp fills in after a player's first 9 holes, and Net shows when the round is done.</p><div class="row"></div>`,
      'card'
    );
  {
    const c = p.querySelector('.bnr'),
      t = innerWidth < 700;
    if (t) c.width = 900;
    banner(c.getContext('2d'), course(r.course).id, c.width, 216, t);
  }
  p.querySelector('.top2 canvas')
    .getContext('2d')
    .drawImage(artOf({ c: '#e8263c', g: 'Paw', gc: '#fff', t: '' }), 0, 0);
  $('#hud').hidden = true;
  btns(p.querySelector('.row'), [
    ...L.map(([t, f, c]) => [
      t,
      () => {
        pan();
        f();
        if (!R || R.st?.length) hud();
      },
      c
    ]),
    ['Share card', () => share(snap(r), () => card(r, L)), 'r']
  ]);
}
// ---------- share a card: picture for Discord, picture for texts, or plain text
const snap = r => {
  const C = course(r.course).holes,
    q = r.players.map((id, i) => {
      const p = pOf(r, i) || { name: '?', look: 0 };
      return {
        name: p.name,
        look: p.look,
        sc: C.map((_, k) => r.scores[i][k] || 0),
        pe: C.map((_, k) => r.pens[i][k] || 0)
      };
    }),
    thru = Math.max(0, ...q.map(p => p.sc.filter(Boolean).length)),
    f = r.players.every((id, i) => teeOf(pOf(r, i)) == teeOf(pOf(r, 0))) ? teeOf(pOf(r, 0)).f : 1;
  return {
    course: course(r.course).name,
    date: new Date().toLocaleDateString(),
    when: Date.now(),
    holes: C.map(h => ({ ft: Math.round((h.ft || h.len) * f), par: h.par })),
    att: cadOf(pOf(r, 0)).n,
    ...(r.sk ? { sk: skText(r) } : {}),
    pl: q,
    thru,
    done: q.every(p => p.sc.every(Boolean))
  };
};
async function share(c, back_, kind = 'wide') {
  const p = pan(
    `<h2>Share card</h2><div class="row kd"></div><div id="sc"><p>Drawing the card…</p></div><p id="gm" aria-live="polite"></p><div class="row go2"></div>`
  );
  btns(p.querySelector('.kd'), [
    ['For Discord', () => share(c, back_, 'wide'), kind == 'wide' ? 'y' : 'p'],
    ['For a text', () => share(c, back_, 'tall'), kind == 'tall' ? 'y' : 'p']
  ]);
  btns(p.querySelector('.go2'), [['Back', back_]]);
  await document.fonts?.ready;
  if (!p.querySelector('#sc')) return;
  const cv2 = cardPic(c, kind),
    tall = kind == 'tall',
    bl = await new Promise(r =>
      tall ? cv2.toBlob(r, 'image/jpeg', 0.86) : cv2.toBlob(r, 'image/png')
    );
  if (!p.contains(p.querySelector('#sc'))) return;
  window.lastCard = bl;
  const im = new Image();
  im.alt = cardText(c);
  im.className = 'ci';
  im.src = URL.createObjectURL(bl);
  p.querySelector('#sc').replaceChildren(im);
  const say2 = t => {
      const m = p.querySelector('#gm');
      if (m) m.textContent = t;
    },
    name = `${c.course} ${c.date.replace(/[^0-9]+/g, '-')} card.${tall ? 'jpg' : 'png'}`;
  say2(
    `${Math.max(1, Math.round(bl.size / 1024))} KB. ${tall ? 'Small enough for a regular picture text.' : 'Drag it into Discord, or attach it from your phone.'}`
  );
  btns(p.querySelector('.go2'), [
    [
      'Save picture',
      async () => {
        if (window.claude?.use) {
          dl = dl || (await claude.use('downloads'));
          if (!dl)
            return say2(
              'Saving is not available in this view. Press and hold the picture, or right-click it, to save.'
            );
          try {
            await dl.save({ filename: name, data: bl });
            say2('Saved.');
          } catch {
            say2('Not saved. Try again, or press and hold the picture.');
          }
        } else if (window.IN_DISCORD)
          say2(
            'Discord blocks saving from here. Press and hold the picture, or right-click it, to copy or save it.'
          );
        else {
          const a = document.createElement('a');
          a.href = im.src;
          a.download = name;
          a.click();
          say2('Saved to your downloads.');
        }
      },
      'y'
    ],
    [
      'Copy as text',
      async () => {
        try {
          await navigator.clipboard.writeText(cardText(c));
          say2('Copied. Paste it into a text or Discord.');
        } catch {
          const t = document.createElement('textarea');
          t.value = cardText(c);
          t.rows = 7;
          t.readOnly = true;
          t.className = 'ct';
          p.querySelector('#sc').append(t);
          t.select();
          say2('Copy the words in the box.');
        }
      }
    ],
    ['Back', back_]
  ]);
}
function cards() {
  const L = S.cards || [],
    p = pan(
      `<h2>Past cards</h2>${L.length ? '' : '<p>Finish a round and its card lands here.</p>'}<div id="cl2"></div>`
    );
  for (const c of L) {
    const d = document.createElement('div');
    d.className = 'clip';
    const t = c.pl.map(q => `${q.name} ${q.sc.reduce((a, b) => a + b, 0)}`).join(', ');
    d.innerHTML = `<div>${esc(c.course)}<small>${esc(c.date)}: ${esc(t)}</small></div><button class="y">Share</button>`;
    d.querySelector('button').onclick = () => share(c, cards);
    p.querySelector('#cl2').append(d);
  }
  back(p);
}
// ---------- pick a course, look at any hole, practice it
function courses(c = 1, k = 0) {
  const C = course(c),
    n = C.holes.length,
    LK = typeof crsOpen == 'function',
    open = !LK || crsOpen(c),
    p = pan(
      `<div class="chd"><img alt="" src="postcards/${C.id}.webp" onerror="this.remove()"><h2>${esc(C.name)}</h2><small>${n} holes, par ${C.holes.reduce((a, h) => a + h.par, 0)}${crsBest(c) ? `, your best ${crsBest(c)}` : ''}</small></div><p>${LK ? crsBadge(c) + ' ' : ''}${open ? '' : `<b>Locked.</b> Reach ${CAREER[crsTier(c)].n} in Career to play it. `}${C.say} Par ${C.holes.reduce((a, h) => a + h.par, 0)}, ${C.holes.reduce((a, h) => a + (h.ft || h.len), 0).toLocaleString()} ft.${C.map ? ' Tap a hole to see it.' : ''}</p>${C.map ? '<canvas id="cm" aria-label="Course map. Tap a hole."></canvas>' : ''}<div id="hd"></div><div class="row te2"></div><details class="mopt"${courses.mo ? ' open' : ''}><summary>More options <small>weather, rules, format</small></summary><div id="cw"></div><div id="cr2"></div><div id="cf"></div></details><div class="row end cpin"></div>`
    ),
    wd = () =>
      wxRow(
        p.querySelector('#cw'),
        S.wx ?? null,
        w => {
          S.wx = w ?? undefined;
          wd();
        },
        C.holes[0].moon,
        C
      );
  wd();
  rulesRow(p.querySelector('#cr2'), S.pd, v => {
    S.pd = v;
    save();
  });
  fmRow(p.querySelector('#cf'));
  p.querySelector('.mopt').ontoggle = e => {
    courses.mo = e.target.open;
  };
  const tr = () => {
    p.querySelector('.te2').innerHTML = '';
    btns(
      p.querySelector('.te2'),
      TEES.map((t, i) => [
        t.n + ' tees',
        () => {
          S.tee = i;
          save();
          tr();
        },
        i == (S.tee ?? 2) ? 'y' : 'p'
      ])
    );
  };
  tr();
  const det = () => {
      const h = setup(C.holes[k], seed(c, k)),
        w = p.querySelector('#hd');
      w.innerHTML = `<canvas></canvas><div><b>Hole ${k + 1}${h.name ? ': ' + h.name : ''}</b><span>${h.say ? h.say + '.<br>' : ''}${h.ft || h.len} ft, par ${h.par}${Math.abs(h.by) > 2 ? `<br>${h.by > 0 ? 'Climbs' : 'Drops'} ${Math.round(Math.abs(h.by))} ft` : '<br>Ends about level'}${trouble(h) ? '<br>' + trouble(h) : ''}</span><canvas class="ep" width="300" height="70" aria-label="Hill profile, tee to basket"></canvas><div class="row"></div></div>`;
      {
        const c = w.querySelector('.ep'),
          G = c.getContext('2d'),
          lo = h.low,
          hi = Math.max(30, ...h.el.map(e => e[1] - lo));
        const Y = z => 62 - ((elev(h, mid(h, z), z) - lo) / hi) * 46;
        G.fillStyle = '#55b046';
        G.beginPath();
        G.moveTo(4, 70);
        for (let i = 0; i <= 60; i++) G.lineTo(8 + i * 4.73, Y((h.len * i) / 60));
        G.lineTo(296, 70);
        G.fill();
        dab(G, 8, Y(0) - 3, 5, 5, 0, '#ff3040');
        dab(G, 290, Y(h.len) - 3, 5, 5, 0, '#ffc928');
      }
      const q = w.querySelector('canvas');
      q.width = 220;
      q.height = 300;
      const G = q.getContext('2d');
      G.scale(2, 2);
      holeMap(G, h, 2, 2, 106, 146);
      btns(w.querySelector('.row'), [
        [
          '‹',
          () => {
            k = (k + n - 1) % n;
            draw();
          },
          'p'
        ],
        [
          '›',
          () => {
            k = (k + 1) % n;
            draw();
          },
          'p'
        ],
        ...(!open
          ? []
          : dayLock(c, k)
            ? [['Daily hole first. Practice opens after', () => dayPan(), 'p']]
            : [['Practice this hole', () => newRound(c, k)]])
      ]);
      w.querySelectorAll('.row button').forEach((b, i) => {
        if (i < 2) b.setAttribute('aria-label', i ? 'Next hole' : 'Previous hole');
      });
    },
    draw = () => {
      det();
      const m = p.querySelector('#cm');
      if (!m) return;
      const W = m.clientWidth,
        r = Math.min(2, devicePixelRatio || 1),
        mh = Math.round(W * MAPA);
      m.width = W * r;
      m.height = mh * r;
      m.style.height = mh + 'px';
      const G = m.getContext('2d');
      G.scale(r, r);
      courseMap(G, W, C.map, k);
      m.onclick = e => {
        const b = m.getBoundingClientRect();
        k = mapHit(C.map, W, e.clientX - b.left, e.clientY - b.top);
        draw();
      };
    };
  draw();
  btns(p.querySelector('.end'), [
    open
      ? [
          `Play ${C.name}, ${n} holes`,
          () => {
            S.course = c;
            newRound(c);
          },
          'y'
        ]
      : [`🔒 Reach ${CAREER[crsTier(c)].n} in Career`, () => career(), 'y'],
    ['All courses', courseList],
    ['Home', home]
  ]);
}
// v1.43 Pick a course: quick-start cards, then one postcard tile per course. Tapping a tile opens courses(i).
const crsBest = c => {
  let b = null;
  for (const q of S.pl)
    for (const k in q.st || {}) {
      const m = /^best(\d*)(t\d)?$/.exec(k);
      if (m && (+m[1] || 0) == c && q.st[k] > 0) b = b == null ? q.st[k] : Math.min(b, q.st[k]);
    }
  return b;
};
function courseList(flt = window._cFlt || 'all') {
  window._cFlt = flt;
  const LK = typeof crsOpen == 'function',
    p = pan(
      '<h2>Pick a course</h2><div class="cqs"></div><div class="row cfl" style="flex-wrap:wrap;gap:6px;margin:4px 0 8px"></div><div class="ctl"></div><div class="row crw"></div>'
    ),
    Q = p.querySelector('.cqs'),
    qc = (t, s, img, f) => {
      const b = document.createElement('button');
      b.className = 'cq';
      b.innerHTML = '<img alt=""><span><b></b><small></small></span>';
      const im = b.querySelector('img');
      if (img) im.src = img;
      else im.remove();
      b.querySelector('b').textContent = t;
      b.querySelector('small').textContent = s;
      b.onclick = f;
      Q.append(b);
    };
  const lc = S.course ?? 1;
  if (COURSES[lc])
    qc('Last played', COURSES[lc].name, `postcards/${COURSES[lc].id}.webp`, () => courses(lc));
  if (typeof dayPan == 'function' && typeof today == 'function') {
    const D = today();
    qc(
      `Daily ${D.d - DAY1 + 1}`,
      `${course(D.c).name} hole ${D.k + 1}, then an island ace run`,
      `postcards/${COURSES[D.c]?.id}.webp`,
      dayPan
    );
  }
  if (typeof tourPan == 'function') {
    const d = tourToday(),
      o = tourOpen(d);
    qc('Weekend Tour', o ? 'Open now: three courses' : 'Opens Saturday', null, tourPan);
  }
  const F = p.querySelector('.cfl');
  [
    ['all', 'All'],
    ['open', 'Unlocked'],
    ['unplayed', 'Unplayed'],
    ['played', 'Played']
  ].forEach(([k, lbl]) => {
    const fb = document.createElement('button');
    fb.className = flt == k ? 'y' : '';
    fb.style.cssText = 'padding:6px 12px;font-size:13px;min-height:36px';
    fb.textContent = lbl;
    fb.onclick = () => courseList(k);
    F.append(fb);
  });
  const T = p.querySelector('.ctl');
  let shown = 0;
  COURSES.forEach((C, i) => {
    const open = !LK || crsOpen(i),
      best = crsBest(i);
    if (
      (flt == 'open' && !open) ||
      (flt == 'unplayed' && (!open || best != null)) ||
      (flt == 'played' && best == null)
    )
      return;
    shown++;
    const b = document.createElement('button');
    b.className = 'ct' + (open ? '' : ' ctlk');
    const par = C.holes.reduce((a, h) => a + h.par, 0),
      ft = C.holes.reduce((a, h) => a + (h.ft || h.len), 0).toLocaleString(),
      diff =
        best != null ? (best - par === 0 ? 'E' : best > par ? '+' + (best - par) : best - par) : '';
    const bst = best != null ? ` • Best ${best} (${diff})` : open ? ' • Unplayed' : '';
    b.innerHTML = `<img alt="" src="postcards/${C.id}.webp" onerror="this.remove()"><span>${LK ? crsBadge(i) : ''}<b></b><small>${C.holes.length}h, par ${par} • ${ft} ft${bst}</small>${open ? '' : `<em>🔒 Reach ${CAREER[crsTier(i)].n} in Career</em>`}</span>`;
    b.querySelector('b').textContent = C.name;
    b.onclick = () => courses(i);
    T.append(b);
  });
  if (!shown)
    T.innerHTML =
      '<p style="text-align:center;padding:16px;opacity:.85">No courses match this filter yet.</p>';
  btns(p.querySelector('.crw'), [['Home', home]]);
}
// ---------- characters: roll a random one, then tweak anything

function avatar(q, tmp) {
  let r = null,
    tab = avatar.tab || 0; // v1.43: presets only (the Blender golfers); the builder below is kept but unreachable
  const step = (k, L) => ['s', k, L],
    col = (k, l, L) => ['c', k, l, L];
  const TABS = [
    [
      'Face',
      [
        ['Skin', col('sk', 'Skin', SKINS)],
        ['Hair', step('hair', HAIRS)],
        ['Hair color', col('hc', 'Hair color', HAIRCOL)],
        ['Facial hair', step('fz', FUZZ)],
        ['Eyes', col('ey', 'Eyes', EYES)],
        ['Eyewear', step('sp', SPECS)],
        ['Lashes', step('la', ['No', 'Yes'])],
        ['Freckles', step('fr', ['No', 'Yes'])]
      ]
    ],
    [
      'Clothes',
      [
        ['Top', step('top', TOPS)],
        ['Top color', col('tc', 'Top color', CLOTH)],
        ['Second color', col('t2', 'Second color', CLOTH)],
        ['Chest art', step('em', EMB)],
        [
          'Art color',
          col('ec', 'Art color', ['#ffffff', '#27232f', '#ffe04a', '#e8263c', '#22b8b0', '#ff8a2e'])
        ],
        ['Hat', step('hat', HATS)],
        ['Hat color', col('ht', 'Hat color', CLOTH)],
        ['Bottoms', step('leg', LEGS)],
        [
          'Bottoms color',
          col('lc', 'Bottoms color', [
            '#cdb184',
            '#2b2f63',
            '#27232f',
            '#5a6a4a',
            '#8f5a34',
            '#9aa0b4',
            '#e8263c'
          ])
        ],
        [
          'Shoes',
          col('sc', 'Shoes', [
            '#ffffff',
            '#9aa0b4',
            '#2f6fe0',
            '#e8263c',
            '#27232f',
            '#7be04a',
            '#ff8a2e'
          ])
        ]
      ]
    ],
    [
      'Body',
      [
        ['Width', ['r', 'wd', 0.82, 1.24]],
        ['Belly', ['r', 'be', 0, 1]],
        ['Nose', ['r', 'no', 0.6, 1.4]],
        ['Brows', ['r', 'br', 0.6, 1.8]]
      ]
    ]
  ];
  const p = pan(
    `<h2>${esc(q.name)}</h2><div class="avp"><canvas id="a1" width="200" height="220" aria-label="Portrait"></canvas><canvas id="a2" width="200" height="220" aria-label="Celebrating"></canvas></div><div class="row rr"></div><div class="row r2"></div>${r ? `<div class="row tb"></div><div id="ao"></div>${tab == 1 ? '<label class="stp">Shirt word <input maxlength="8" placeholder="Replaces the chest art"></label>' : ''}` : ''}<div class="row en"></div>`
  );
  const show = () => {
      const a = p.querySelector('#a1'),
        b = p.querySelector('#a2'),
        put = (c, k) => {
          const G = c.getContext('2d');
          G.clearRect(0, 0, 200, 220);
          G.drawImage(k, 0, 0);
        };
      if (!r) {
        for (const [c, i] of [
          [a, 16],
          [b, 12]
        ]) {
          const G = c.getContext('2d');
          G.clearRect(0, 0, 200, 220);
          G.drawImage(IMG['g' + q.look], (i % 6) * GW, ((i / 6) | 0) * GH, GW, GH, 0, 0, GW, GH);
        }
        return;
      }
      const w = avWorker();
      w?.postMessage({ drop: 'pv' });
      const l = lookOf(r),
        n = (avatar.n = (avatar.n || 0) + 1);
      avFrame(
        l,
        16,
        c => {
          if (avatar.n == n) put(a, c);
          AV.face[l] = c;
        },
        'pv'
      );
      avFrame(
        l,
        12,
        c => {
          if (avatar.n == n) put(b, c);
        },
        'pv'
      );
    },
    re = n => {
      avatar.tab = n ?? tab;
      avatar(q, r);
    };
  const dis = 1
    ? []
    : [
        [
          'Random character',
          () => {
            r = rollA();
            re();
          },
          'y'
        ],
        [
          'New face',
          () => {
            r = rollFace(r || rollA());
            re();
          },
          'p'
        ],
        [
          'New clothes',
          () => {
            r = rollWear(r || rollA());
            re();
          },
          'p'
        ]
      ];
  btns(p.querySelector('.rr'), dis);
  btns(p.querySelector('.r2'), [
    [
      'Random name',
      () => {
        q.name = nickR();
        save();
        p.querySelector('h2').textContent = q.name;
      },
      'p'
    ],
    ...LOOKS.map((n, i) => [
      n,
      () => {
        q.look = i;
        r = null;
        save();
        avatar(q);
      },
      q.look === i ? 'y' : 'p'
    ])
  ]);
  if (r) {
    btns(
      p.querySelector('.tb'),
      TABS.map(([n], i) => [n, () => re(i), i == tab ? 'y' : 'p'])
    );
    const o = p.querySelector('#ao');
    for (const [l, c] of TABS[tab][1]) {
      const d = document.createElement('div');
      d.className = 'ar';
      d.innerHTML = `<span>${l}</span>`;
      if (c[0] == 's') {
        const b = document.createElement('div');
        b.className = 'st';
        const t = document.createElement('b'),
          go = n => {
            r[c[1]] = ((r[c[1]] || 0) + n + c[2].length) % c[2].length;
            if (c[1] == 'em') r.wo = '';
            t.textContent = c[2][r[c[1]]];
            show();
          };
        t.textContent = c[2][r[c[1]] || 0];
        for (const [x, n] of [
          ['‹', -1],
          ['›', 1]
        ]) {
          const k = document.createElement('button');
          k.textContent = x;
          k.className = 'p';
          k.setAttribute('aria-label', (n < 0 ? 'Previous ' : 'Next ') + l);
          k.onclick = () => go(n);
          b.append(k);
        }
        b.insertBefore(t, b.lastChild);
        d.append(b);
      } else if (c[0] == 'c') {
        const b = document.createElement('div');
        b.className = 'cw';
        for (const x of c[3]) {
          const k = document.createElement('button');
          k.style.background = x;
          k.setAttribute('aria-label', l + ' ' + x);
          k.setAttribute('aria-pressed', r[c[1]] == x);
          k.onclick = () => {
            r[c[1]] = x;
            b.querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z == k));
            show();
          };
          b.append(k);
        }
        d.append(b);
      } else {
        const i = document.createElement('input');
        i.type = 'range';
        i.min = c[2];
        i.max = c[3];
        i.step = 0.02;
        i.value = r[c[1]];
        i.setAttribute('aria-label', l);
        i.oninput = () => {
          r[c[1]] = +i.value;
          show();
        };
        d.append(i);
      }
      o.append(d);
    }
    const w = p.querySelector('.stp input');
    if (w) {
      w.value = r.wo || '';
      w.onchange = () => {
        r.wo = w.value.trim().toUpperCase();
        show();
      };
    }
  }
  btns(p.querySelector('.en'), [
    [
      r ? 'Use this character' : 'Done',
      () => {
        if (r) {
          q.look = lookOf(r);
          ensureLook(q.look);
        }
        save();
        home();
      },
      'y'
    ],
    ['Cancel', home]
  ]);
  show();
}
// ---------- caddie generator
function caddie(q, t) {
  const c = t || { ...cadOf(q) };
  let r = isC(c.l) ? parseC(c.l) : { ...CADS[0][1] };
  const set = (x, n, v) => caddie(q, { l: cadLook(x), n: n ?? c.n, v: v ?? c.v }),
    p = pan(
      `<h2>${esc(q.name)}'s caddie</h2><div class="avp"><canvas id="a1" width="200" height="220" aria-label="Caddie, front"></canvas><canvas id="a2" width="200" height="220" aria-label="Caddie, carrying the bag"></canvas></div><div class="row rr"></div><label class="stp">Name <input maxlength="14"></label><h3>Pick one</h3><div id="cg"></div><h3>Backpack</h3><div class="ar"><span>Bag color</span><div class="cw" id="k1"></div></div><div class="ar"><span>Trim color</span><div class="cw" id="k2"></div></div><div class="ar"><span>${r.q ? 'Coat' : 'Fur or skin'}</span><div class="cw" id="k3"></div></div><div class="row en"></div>`
    );
  if (AV.bad)
    p.querySelector('.avp').insertAdjacentHTML(
      'afterend',
      '<p class="warn">This browser can not draw new caddies, so Hoss is on the job.</p>'
    );
  const n = p.querySelector('.stp input');
  n.value = c.n;
  n.oninput = () => (c.n = n.value);
  btns(p.querySelector('.rr'), [
    [
      'Random caddie',
      () => {
        const x = rollCad();
        set(x.r, x.n, x.v);
      },
      'y'
    ],
    [
      'Random name',
      () => {
        c.n = n.value = nickR();
      },
      'p'
    ]
  ]);
  btns(
    p.querySelector('#cg'),
    CADS.map(([l, x, nm, v]) => [l, () => set({ ...x }, nm, v), 'p'])
  );
  for (const [id, k, L] of [
    ['#k1', 'pk', PK],
    ['#k2', 'p2', PK],
    [
      '#k3',
      r.q ? 'c' : 'sk',
      [
        '#7a4426',
        '#3d4a66',
        '#e0a04a',
        '#f6f3ea',
        '#27232f',
        '#9a94a0',
        '#6b4428',
        '#7fd06a',
        '#8ab4f0',
        '#e08ad0',
        '#e07a2e',
        '#9a7ae0'
      ]
    ]
  ])
    for (const x of L) {
      const b = document.createElement('button');
      b.style.background = x;
      b.setAttribute('aria-label', k + ' ' + x);
      b.setAttribute('aria-pressed', r[k] == x);
      b.onclick = () => set({ ...r, [k]: x });
      p.querySelector(id).append(b);
    }
  const w = avWorker(),
    m = (caddie.n = (caddie.n || 0) + 1);
  w?.postMessage({ drop: 'cv' });
  for (const [id, i] of [
    ['#a1', 10],
    ['#a2', 20]
  ])
    cadFrame(
      r,
      i,
      k => {
        if (caddie.n != m) return;
        const G = p.querySelector(id)?.getContext('2d');
        if (G) {
          G.clearRect(0, 0, 200, 220);
          G.drawImage(k, (200 - k.width) / 2, 220 - k.height - (k.height < 200 ? 6 : 0));
        }
      },
      'cv'
    );
  btns(p.querySelector('.en'), [
    [
      'Use this caddie',
      () => {
        q.cad = { l: cadLook(r), n: (c.n || '').trim() || 'Caddie', v: c.v };
        ensureCad(q.cad.l);
        save();
        home();
      },
      'y'
    ],
    ['Cancel', home]
  ]);
}
// ---------- who are you (asked once, so the board is not full of Oregons)
function who(then) {
  if (S.named) return then();
  const q = S.pl.find(p => p.on) || S.pl[0],
    p = pan(
      `<h2>What should the rankings call you?</h2><label class="stp">Name <input maxlength="14"></label><div class="row"></div>`
    ),
    n = p.querySelector('input');
  n.value = ['Oregon', 'Sk8r', 'Ace'].includes(q.name) ? '' : q.name;
  n.placeholder = q.name;
  btns(p.querySelector('.row'), [
    [
      'Save name',
      () => {
        q.name = txt(n.value, 14).trim() || q.name;
        S.named = 1;
        save();
        then();
      },
      'y'
    ],
    ...(FB ? [['I played before', pcUse]] : []),
    ['Back', home]
  ]);
  n.focus();
}
const uidOf = q =>
    q.uid ||
    (q.uid =
      'u' +
      [...crypto.getRandomValues(new Uint8Array(12))].map(b => (b % 36).toString(36)).join('')),
  profOf = q => ({
    n: q.name,
    l: q.look,
    k: cadOf(q).l,
    kn: cadOf(q).n,
    t: Date.now(),
    st: Object.fromEntries(STK.map(k => [k, q.st[k] || 0]))
  });
let mine = [];
function post(r) {
  mine = [];
  if (r.pt) return;
  const id = r.id || 'r' + Date.now().toString(36);
  r.players.forEach((_, i) => {
    const q = pOf(r, i);
    if (!q || r.out?.[i] || (r.live && uidOf(q) != LV?.me.uid)) return;
    const u = uidOf(q),
      k = id + '-' + i;
    LG.add(u, profOf(q), k, {
      c: r.course || 0,
      tee: q.tee || 0,
      w: r.wx || 0,
      ...(r.pd ? { pd: 1 } : {}),
      t: Date.now(),
      sc: r.scores[i].slice(),
      card: r.players.length > 1 ? id : ''
    });
    mine.push([u, k]);
  });
  LG.flush();
}

// WHAT'S NEW: once per version, for returning players. Newest first, each with a button that goes straight there.
const vN = v => {
    const [a, b] = String(v || '0.0').split('.');
    return (+a || 0) * 1000 + (+b || 0);
  },
  NEWS = [
    [
      '1.46',
      'Those Darn Trees!',
      'Hit a tree and your golfer lets you know about it. Golfers with an old custom look now show as their closest ink golfer everywhere: on boards, the scorecard, the profile card and mid-round.'
    ],
    [
      '1.45',
      'Easier to read and tap',
      'How to play has 12 new pictures in the ink look, black links and a cream search box. Leaderboards and Rankings now scroll inside their box, bag names no longer get cut off, the caddie card sits in the middle of the screen, Settings fits on phones, and four more courses get their own scorecard banner.',
      'How to play',
      () => how('home')
    ],
    [
      '1.44',
      'New bass soundtrack',
      'Three new uptempo bass tracks built around big transitions: Hyzer Flip (electronic bass), Turnover (electro breaks) and Skip Shot (2-step bass). G-Funk and Zef Tee Box are retired; if one was your track, you now hear the closest match.',
      'Open music',
      () => songs()
    ],
    [
      '1.43',
      'A new look on the course',
      'Blender-drawn pines, maples, bushes and picnickers on the park courses, wavy fairways with a mown edge, darker trees, rain, snow, lightning and fog drawn in ink, little landing effects, and basket chains that swing when a putt goes in or brushes them. Menus move to charcoal ink, burnt orange and warm parchment, and the scorecard is ruled paper in pencil.',
      '',
      null
    ],
    [
      '1.43',
      'Pick a course from postcards',
      "Every course is a postcard tile with its Career tier, and each course page keeps Play pinned at the bottom. Dexter, Horning's, Timber and Alton Baker get their own banners, and Horning's gets a pond long of hole 8. Collect a postcard for every course you play in the Locker.",
      'Pick a course',
      () =>
        who(() => {
          if (!S.pl.some(q => q.on)) {
            S.pl[0].on = 1;
          }
          courseList();
        })
    ],
    [
      '1.43',
      'Career opens courses, plus Training',
      'Career now opens courses and discs as you move up: 5 courses at Rec and 4 or 5 more per tier (ones you have finished stay open). The new Training tab teaches backhand, forehand, roller and tomahawk shapes, and three beach obstacle courses join the ladder.',
      'See my career',
      () => career()
    ],
    [
      '1.43',
      'Weekend Tour and Daily Shape',
      'Every Saturday and Sunday, play three Tour courses against a computer field. Every day, three Daily Shape stages with one try each; 7 days in a row opens a new trail.',
      'Weekend Tour',
      () => tourPan()
    ],
    [
      '1.43',
      'Putting League gets hills',
      'Some weekly stations now have raised or sunken baskets, slopes that break your putt and ponds behind the basket. Tricky baskets are worth 1 extra point.',
      'Putting League',
      () => plPan()
    ],
    [
      '1.43',
      'A simpler game',
      'Park Job is single player first: live rounds and invites are hidden, but cards on one device and duel links still work. Discs are Park Job and MVP only (a retired disc in your bag became the closest one left), golfers are Oregon, Sk8r and Ace, and Events and Shaky hands are gone. Your caddie now chimes in now and then.',
      '',
      null
    ],
    [
      '1.42',
      'Ink style',
      'A new hand-inked look, on for everyone: golfers and Hoss drawn in Blender, a misty Pacific Northwest forest of firs and maples on the park courses, a galvanised chain basket, hatched shadows, and cream-paper menus with icons. Backhands are now a full X-step: you walk up the tee pad and release at 0.8 s, and short pulls show a shorter reachback. Putts are as quick as before. Prefer the old look? Switch Ink style off under More.',
      'Switch Ink style',
      () => {
        S.ink = S.ink === 0 ? 1 : 0;
        save();
        inkStyle(S.ink !== 0);
        home();
      }
    ],
    [
      '1.41',
      "Old McDonald's Farm",
      "A new 9-hole farm course with barns, silos, hay bales and fences. Old McDonald drives his red tractor beside every hole and has a 30% chance to blow up any disc that flies near him: take 1 and throw again from the same spot. Hide behind the barn. Once a round, tap Hoss: bark and he looks away. The farm's last hole is a Champion career event.",
      'Play it',
      () => courses(COURSES.findIndex(c => c.id == 'farm'))
    ],
    [
      '1.40',
      'Watch out for picnics',
      'Most holes now have two people picnicking in the fairway. Hit them and it costs a throw, and they will let you know. Hit 10 to earn the Party Crasher picnic trail.',
      'How to play',
      () => how('trees')
    ],
    [
      '1.40',
      'A new home screen, and faster',
      'Even two-column buttons over a washed-out Pier Park picture, Career next to Play a round with your tier on it, and How to play one tap away. The game also loads sooner on slow connections and How to Play opens about 5 times faster.',
      '',
      null
    ],
    [
      '1.39',
      'Career opens discs',
      'Moving up in Career now opens locked discs: Am the putters, Advanced the midranges, Pro the fairways, Champion the drivers. The shot challenges got easier too, so there are two ways in.',
      'See my career',
      () => career()
    ],
    [
      '1.39',
      'A better How to Play',
      'New pages with pictures and step-by-step tutorials for Career, duels, the 8-disc bag, brands, plastic, wind advice and the new courses. GIFs now show the course and hole in the corner.',
      'How to play',
      () => how('career')
    ],
    [
      '1.38',
      'Career',
      'Climb from Rec to Champion: three events per tier on real courses, each with set tees, weather and a target score. Win 2 of 3 to move up.',
      'Start my career',
      () => career()
    ],
    [
      '1.38',
      'Duel a friend',
      'After a solo round, send a duel link. Your friend plays the same course, tees, weather and wind on every hole against your score, then can send it back.',
      '',
      null
    ],
    [
      '1.38',
      'A full bag and wind advice',
      'Your bag now holds 8 discs. The caddie card reads the wind: in a headwind it picks a more stable disc and tells you how long the hole plays.',
      'Open my bag',
      () => bag(S.pl[0], 0)
    ],
    [
      '1.37',
      'Five brands in your bag',
      "MVP, Kastaplast, Innova, Discraft and Discmania: 252 real discs with their published flight numbers. Pick a brand in your bag, or load that brand's ready-made bag.",
      'Open my bag',
      () => bag(S.pl[0], 0)
    ],
    [
      '1.37',
      'Unlock the top discs',
      'About 1 in 5 discs per category starts locked. Drivers open with 350 ft drives, fairways with S-curves, midranges with parked doglegs, putters with 25 putts from 11 to 33 ft.',
      'See the challenges',
      () => how('locker')
    ],
    [
      '1.37',
      'Clear plastic and blank stamps',
      'Slide your plastic from solid to clear, and pick Blank stamp for a foil label with your stamp inside it.',
      'Design a disc',
      () => bag(S.pl[0], 0)
    ],
    [
      '1.36',
      'Palm Isles',
      'A new 9-hole island course of par 4s and 5s. Throw island to island over the sea. Land in the water and it costs one throw, then you play from the drop zone on the last island you were on.',
      'Play it',
      () => courses(COURSES.findIndex(c => c.id == 'isle'))
    ],
    [
      '1.36',
      'Three real courses',
      "Westmoreland in Eugene, plus Brewster Ridge and Fox Run Meadows at Smugglers' Notch, Vermont, placed from real GPS and real elevation.",
      'See the courses',
      () => courses(16)
    ],
    [
      '1.36',
      'MVP discs',
      'All 51 MVP discs with their real flight numbers. Open your bag, tap MVP discs, or Load an MVP bag. Every disc now flies to its numbers at every speed.',
      'Open my bag',
      () => bag(S.pl[0], 0)
    ],
    [
      '1.36',
      'Earn your bombers',
      'Big Dawg, Zoomies, Tug and the 14.5 speed MVP drivers start locked. Unlock them with challenges: 350 ft drives, S-curves and parked doglegs.',
      'See the challenges',
      () => how('locker')
    ],
    [
      '1.36',
      'Mando gates on the ground',
      'Mando gates now show on the ground: green on the side to pass, red on the wrong side.',
      '',
      null
    ],
    [
      '1.35',
      'Real hills, now side to side',
      "Real courses now slope across the fairway too, with twice as many height points per hole and steep holes up to 130 ft. Whistler's 13 really drops 120 ft.",
      'See the courses',
      () => courses(9)
    ],
    [
      '1.35',
      'Your caddie picks the disc',
      'The caddie card now picks a disc from your bag for each line, tells you how the hill plays, and has a Use button that loads that disc and throw.',
      'How it works',
      () => how('g-mando')
    ],
    [
      '1.34',
      'Caddie card',
      "Before each drive your caddie shows the hole from above with three lines to pick from: Big drive, Around trouble and the Local's line, each with a flying disc. In PDGA rounds it also warns you about the mando. Tap Caddie lines to open it again.",
      'How it works',
      () => how('g-mando')
    ],
    [
      '1.34',
      'Real course data from UDisc',
      'Timber Park now has its real mandos and OB notes. Barfield and Camp Serene hole lengths match UDisc. Real courses no longer get made-up mandos.',
      'See the courses',
      () => courses(12)
    ],
    [
      '1.33',
      'Matching course maps',
      'Every course map now has the same shape and style, with a scale bar. Real courses face north, with a compass.',
      'See the courses',
      () => courses(9)
    ],
    [
      '1.33',
      'Courses checked against the real ground',
      'Every real course was lined up with satellite imagery and map data, then given real hills. Real weather wind now blows from the right direction on each hole.',
      'See the courses',
      () => courses(1)
    ],
    [
      '1.32',
      'Two Eugene-area courses',
      'Alton Baker Park in Eugene and Camp Serene near Noti, traced from the course maps.',
      'See the courses',
      () => courses(13)
    ],
    [
      '1.32',
      'Real hills',
      "Whistler's Bend, Dexter, Horning's Highland and Timber Park now use real USGS elevation for every hole.",
      'See the courses',
      () => courses(9)
    ],
    [
      '1.32',
      'Pause, and Please Hold',
      'Pause any solo round. Pause and the live-round lobby play the new hold-music track.',
      'Open music',
      () => songs()
    ],
    [
      '1.30',
      'Challenge a friend',
      'Throw a long drive, stick one near the pin, ace it or drain a long putt, then tap Challenge a friend. Your friends get the same hole and wind, a replay, and three tries to beat it.',
      'How it works',
      () => how('g-chal')
    ],
    [
      '1.29',
      'Seasons and the Group tab',
      'Four-week seasons on the course of the week, with points, trophies and a Copy for Discord button. The Group tab shows what everyone plays.',
      'See this week',
      () => ranks(1)
    ],
    [
      '1.29',
      'Real weather',
      "On real courses, pick Real weather now and play today's actual wind and rain there.",
      'Pick a course',
      () => courses(12)
    ],
    [
      '1.29',
      'Two new tracks and a track list',
      'Night Glow Slap and Zef Tee Box, and the Music screen now reads like an album.',
      'Open music',
      () => songs()
    ],
    [
      '1.27',
      'Four real Oregon courses',
      "Whistler's Bend, Dexter Park, Horning's Highland and Timber Park, traced from the real course maps.",
      'See the courses',
      () => courses(9)
    ],
    [
      '1.26',
      'Save link',
      'Your player now has a link. Open it on any phone or computer to load your player. No code to type.',
      'Get my link',
      () => pcPan(meQ())
    ],
    [
      '1.24',
      'Two daily holes',
      'Every daily now ends with an island ace run. Miss the island and you throw again.',
      "Today's daily",
      () => dayPan()
    ]
  ];
function whatsNew(all) {
  const since = all ? '0.0' : S.wn || '1.22',
    L = NEWS.filter(n => vN(n[0]) > vN(since) && (n[0] != '1.26' || FB)).slice(0, all ? 40 : 7);
  S.wn = VER;
  save();
  if (!L.length) return all ? home() : 0;
  const p = pan(
      `<h2>What's new</h2><p class="ws">Version ${VER}${all ? '' : '. Here is what changed since you last played.'}</p><div class="wnl"></div><div class="row"></div>`
    ),
    W = p.querySelector('.wnl');
  for (const [v, t, d, b, f] of L) {
    const x = document.createElement('div');
    x.className = 'wni';
    x.innerHTML = '<b></b><p></p><button class="p"></button>';
    x.querySelector('b').textContent = t;
    x.querySelector('p').textContent = d;
    const k = x.querySelector('button');
    if (b) {
      k.textContent = b;
      k.onclick = f;
    } else k.remove();
    W.append(x);
  }
  btns(p.querySelector('.row'), [['Play', home, 'y']]);
}
// show it once after an update, never to brand-new players, and never over a link someone opened
function wnCheck() {
  if (S.wn === VER) return;
  const back = S.named || S.pl.some(q => q.st?.rounds || q.st?.holes);
  if (!back) {
    S.wn = VER;
    save();
    return;
  }
  setTimeout(() => {
    if (mode == 'home' && $('#go')) whatsNew();
  }, 400);
}
// PAUSE: a quiet screen with hold music. In a live round the others keep playing.
function pauseScr() {
  if (!R || mode == 'home' || lab) return;
  if (['hunt', 'fly', 'drone'].includes(mode))
    return tip('One second', 'Pause when this throw is done.');
  window.PZ = 1;
  const p = pan(
    `<h2>Paused</h2><p class="cw1"></p><p class="ws"></p><div class="row"></div>`,
    'hold'
  );
  p.querySelector('.cw1').textContent =
    `${course(R.course).name}, hole ${R.hole + 1}. ${P(R.cur).name} is up.`;
  p.querySelector('.ws').textContent = R.live
    ? 'The live round keeps going for everyone else, and your shot clock keeps running.'
    : 'Take your time. Nothing moves until you come back.';
  btns(p.querySelector('.row'), [
    [
      'Resume',
      () => {
        window.PZ = 0;
        pan();
        hud();
      },
      'y'
    ],
    ['Scorecard', () => card(R, [['Back', pauseScr, 'y']])],
    [
      'Home',
      () => {
        window.PZ = 0;
        pan();
        home();
      }
    ]
  ]);
}
$('#bpz').onclick = pauseScr;
document.addEventListener('visibilitychange', () => {
  if (
    document.hidden &&
    R &&
    !lab &&
    !R.live &&
    $('#pan').hidden &&
    (mode == 'aim' || mode == 'after')
  )
    pauseScr();
});
addEventListener('keydown', e => {
  if (
    (e.key == 'p' || e.key == 'P') &&
    !e.target.matches?.('input,select,textarea') &&
    R &&
    $('#pan').hidden &&
    (mode == 'aim' || mode == 'after')
  )
    pauseScr();
});
