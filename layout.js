// Layout C: menu button, short throw-style names, lower-left caddie, golfers on the home screen.
(() => {
  const hudEl = $('#hud'),
    row = hudEl.querySelector('.menu:not(#sty)'),
    mn = document.createElement('button'),
    mnu = document.createElement('div');
  mn.id = 'mn';
  mn.textContent = '☰';
  mn.setAttribute('aria-label', 'Menu');
  mnu.id = 'mnu';
  mnu.hidden = true;
  mnu.append(...row.children);
  const quit = document.createElement('button');
  quit.textContent = 'Quit to home';
  quit.onclick = () => $('#bx').click();
  mnu.append(quit);
  row.remove();
  hudEl.append(mn, mnu);
  mn.onclick = () => (mnu.hidden = !mnu.hidden);
  addEventListener('pointerdown', e => {
    if (!mnu.hidden && !mnu.contains(e.target) && e.target != mn) mnu.hidden = true;
  }, true);
  mnu.addEventListener('click', e => {
    if (e.target.id != 'bsnd') mnu.hidden = true;
  });

  const sty = $('#sty'),
    SHORT = { Backhand: 'BH', Forehand: 'FH', Roller: 'RL', 'Roller on': 'RL', Tomahawk: 'TH', 'Tomahawk on': 'TH' },
    names = () => {
      const narrow = innerHeight <= 700 && innerWidth <= 520;
      for (const b of sty.children) {
        const full = (b.dataset.full ??= b.textContent),
          t = narrow ? full : SHORT[full] || full;
        b.setAttribute('aria-label', full);
        if (b.textContent != t) b.textContent = t;
      }
    };
  new MutationObserver(names).observe(sty, { childList: true });
  addEventListener('resize', names);

  const hud0 = hud;
  hud = (...a) => {
    hud0(...a);
    document.body.classList.toggle('lh', !!(R && !lab && P(R.cur)?.hand < 0));
    document.body.classList.toggle('drvm', !!drv);
    if (hudEl.hidden) mnu.hidden = true;
  };

  const home0 = home,
    golferRow = () => {
      const h1 = $('#pan .box.hm h1');
      if (!h1 || $('#pan .gfr')) return;
      const q = S.pl.find(p => p.on) || S.pl[0],
        d = document.createElement('div');
      d.className = 'gfr';
      for (const [i, G] of GOLF.entries()) {
        const b = document.createElement('button');
        const own = S.four && S.pl[i];
        b.className = (own ? own.on : gOf(q) == i) ? 'y' : 'p';
        b.disabled = !!G.soon;
        b.innerHTML = `${G.soon ? '<i>?</i>' : `<i class="max" style="background-image:url(${G.art})"></i>`}${own ? esc(own.name) : G.n}<small>${G.soon ? 'Coming later' : G.s.split(':')[0]}</small>`;
        b.onclick = () => {
          if (own) for (const x of S.pl) x.on = x == own ? 1 : 0;
          else pickGolfer(q, i);
          save();
          home();
        };
        d.append(b);
      }
      $('#pan .box.hm > p').after(d);
    };
  home = (...a) => {
    home0(...a);
    golferRow();
  };
  if (mode == 'home') golferRow();
})();

// The lesson box never covers the basket (or a training ring): it sits just under the top cards,
// or drops below the target when there is no room above it.
{
  const t0 = tutTick;
  tutTick = function () {
    t0();
    const el = $('#tu');
    if (el.hidden || mode != 'aim') return;
    const o = H(),
      a = V.p(o.bx, (o.by || 0) + 9, o.len),
      z = V.p(o.bx, o.by || 0, o.len),
      g = o.tg,
      q = g && V.p(g.x, elev(o, g.x, g.z), g.z),
      r = el.getBoundingClientRect();
    let top = 8;
    for (const s of ['#hud .top .tag', '#mn', '#sty'])
      for (const e of document.querySelectorAll(s)) {
        const b = e.getBoundingClientRect();
        if (b.height && b.height < 120 && b.right > r.left && b.left < r.right) top = Math.max(top, b.bottom + 6);
      }
    // the putting view draws its own basket lower down, so there the box just stays at the top
    const ys = [];
    if (!aim.putt && a && z) ys.push([Math.max(100, a[1] - 8) - 14, Math.max(z[1], a[1])]);
    if (!aim.putt && q) ys.push([q[1] - 8, q[1] + 8]);
    for (const [y0, y1] of ys.sort((m, n) => m[0] - n[0])) if (top + r.height > y0 && top < y1) top = y1 + 10;
    el.style.setProperty('top', Math.round(top) + 'px', 'important');
    el.style.setProperty('bottom', 'auto', 'important');
  };
}
