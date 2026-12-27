// Ink style course look (PLAN-graphics.md step 3), only while Ink style is on.
// Parkland holes: misty daylight sky with fir ridges, tall Pacific Northwest firs and a bigleaf maple
// drawn with brown ink and hatching, sage grass, ferns, concrete tee pads, pen-hatched shadows and
// ferns peeking in at the bottom corners. The Moon, Palm Isles, Steelworks and the farm keep their
// look and only get ink outlines on their trees.
// Hooks: scene.js calls inkFrame(), inkBand(), hatch(); this file wraps world() for the corner ferns.
const INKC = { ink: '#4d3527', sage: '#92a37f', tan: '#9e7759', mist: [200, 208, 196] };
const inkPark = h => !h.moon && !h.ind && !h.sea && !h.farm && !h.beach;

// ---------------------------------------------------------------- sky: pale daylight, two misty fir ridges
let INK_PANO = null, V1_PANO = null;
function paintInkPano() {
  const [c, g] = mk(3000, 520), Y = 440;
  let q = g.createLinearGradient(0, 0, 0, Y);
  for (const [s, h] of [[0, '#b4c6cc'], [.5, '#d3ddd8'], [.85, '#e6e6da'], [1, '#ece8da']]) q.addColorStop(s, h);
  g.fillStyle = q; g.fillRect(0, 0, 3000, 520);
  // soft high clouds
  for (let i = 0; i < 26; i++) {
    const x = hash(i * 4.1) * 3000, y = 90 + hash(i * 2.7) * 230, w = 90 + 160 * hash(i * 9.3);
    for (let j = 0; j < 7; j++) for (const o of [-3000, 0, 3000])
      dab(g, x + o + (hash(i + j * 3.3) - .5) * w, y + (hash(j * 5 + i) - .5) * 16, w * .35, 11 + 8 * hash(j + i * 7), 0, 'rgba(248,246,238,.42)');
  }
  // fir ridges: far (hazy) and near (deeper sage, a light ink edge)
  const ridge = (base, hmin, hmax, step, col, edge, seed) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 520);
    const n = Math.round(3000 / step);
    for (let i = 0; i <= n; i++) {
      const k = i % n, x = i * step, hill = 18 * Math.sin(k / n * Math.PI * 6 + seed) + 10 * Math.sin(k / n * Math.PI * 14 + seed * 2);
      const t = hmin + (hmax - hmin) * hash(k * 1.37 + seed), top = base - hill - t;
      g.lineTo(x - step * .45, base - hill - t * .35); g.lineTo(x, top); g.lineTo(x + step * .45, base - hill - t * .35);
    }
    g.lineTo(3000, 520); g.closePath(); g.fill();
    if (edge) { g.strokeStyle = edge; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke(); }
  };
  ridge(Y - 26, 26, 70, 13, '#a9b8b0', null, 1.7);
  q = g.createLinearGradient(0, Y - 90, 0, Y); q.addColorStop(0, 'rgba(226,230,220,0)'); q.addColorStop(1, 'rgba(226,230,220,.75)');
  g.fillStyle = q; g.fillRect(0, Y - 90, 3000, 90);
  ridge(Y + 2, 30, 92, 17, '#7f978a', 'rgba(77,53,39,.35)', 4.2);
  q = g.createLinearGradient(0, Y - 30, 0, Y + 20); q.addColorStop(0, 'rgba(236,232,218,0)'); q.addColorStop(1, 'rgba(236,232,218,.55)');
  g.fillStyle = q; g.fillRect(0, Y - 30, 3000, 50);
  return c;
}

// ---------------------------------------------------------------- trees, 200x340 canvases, ground at y=334
function inkHatch(g, x0, y0, x1, y1, n, col, lw) {
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const u = i / Math.max(1, n - 1), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; g.moveTo(x, y); g.lineTo(x - 5, y + 6); }
  g.stroke();
}
// A Douglas fir: straight brown trunk, drooping branch tiers, sunlit left side, hatched right side.
function inkFir(z, top, crownLow, trunkW, maxW, tiers) {
  const [c, g] = mk(200, 340), hz = [0, .08, .16][z], C = h => css(mx(rgb(h), INKC.mist, hz)), INK = css(mx(rgb(0x4d3527), INKC.mist, hz * .8));
  g.lineJoin = 'round'; g.lineCap = 'round';
  // trunk
  g.fillStyle = C(0x6b4a34); g.strokeStyle = INK; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(100 - trunkW, 334); g.lineTo(100 - trunkW * .35, top + 20); g.lineTo(100 + trunkW * .35, top + 20); g.lineTo(100 + trunkW, 334); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = C(0x8f6a4a); g.beginPath(); g.moveTo(100 - trunkW * .7, 334); g.lineTo(100 - trunkW * .25, top + 30); g.lineTo(100 - trunkW * .05, top + 30); g.lineTo(100 - trunkW * .2, 334); g.fill();
  g.strokeStyle = INK; g.lineWidth = .8; for (let i = 0; i < 14; i++) { const y = crownLow + 10 + i * (334 - crownLow) / 15, x = 100 + (hash(i * 3.1) - .3) * trunkW; g.beginPath(); g.moveTo(x, y); g.lineTo(x + .6, y + 6); g.stroke(); }
  // tiers, bottom first so upper tiers overlap
  for (let i = tiers - 1; i >= 0; i--) {
    const u = i / (tiers - 1), y = top + (crownLow - top) * u, w = 6 + maxW * Math.pow(u, .85), droop = 10 + 16 * u, j = (hash(i * 7.7 + z) - .5) * 4;
    const tier = (col, scale, dx) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(100 + j * .3 + dx, y - 14 - 6 * u);
      const n = 9;
      for (let q = 0; q <= n; q++) { const s = q / n * 2 - 1, x = 100 + j + dx + s * w * scale; g.lineTo(x, y + droop * Math.abs(s) * .6 + (q % 2 ? -4 : 5) + 3 * hash(i * 9 + q)); }
      g.closePath(); g.fill(); return g;
    };
    tier(C(0x3b5444), 1, 0); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
    tier(C(0x587559), .78, -w * .12);
    tier(C(0x8fa27c), .38, -w * .45);
    inkHatch(g, 100 + w * .25 + j, y - 4, 100 + w * .8 + j, y + droop * .45, 4 + (w / 9 | 0), css(mx(rgb(0x4d3527), INKC.mist, hz), .5), 1);
  }
  return c;
}
// A bigleaf maple: short trunk, clumped round crown, same footprint as the v1.41 broadleaf.
function inkMaple(z) {
  const [c, g] = mk(200, 340), hz = [0, .08, .16][z], C = h => css(mx(rgb(h), INKC.mist, hz)), INK = css(mx(rgb(0x4d3527), INKC.mist, hz * .8));
  g.lineJoin = g.lineCap = 'round';
  g.fillStyle = C(0x6b4a34); g.strokeStyle = INK; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(90, 336); g.lineTo(95, 170); g.lineTo(105, 170); g.lineTo(110, 336); g.closePath(); g.fill(); g.stroke();
  g.lineWidth = 4; g.strokeStyle = C(0x6b4a34); for (const [a, b] of [[-38, 150], [34, 140], [-12, 120]]) { g.beginPath(); g.moveTo(100, 210); g.quadraticCurveTo(100 + a * .4, 180, 100 + a, b); g.stroke(); }
  const clumps = [];
  for (let i = 0; i < 26; i++) { const a = hash(i * 3.3) * 6.28, r = Math.sqrt(hash(i * 1.7)), x = 100 + Math.cos(a) * r * 58, y = 122 + Math.sin(a) * r * 66; clumps.push([x, y, 24 - 6 * r, 19 - 4 * r]); }
  for (const [x, y, a, b] of clumps) dab(g, x, y, a + 2, b + 2, 0, INK);
  for (const [x, y, a, b] of clumps) dab(g, x, y, a, b, 0, C(0x4f6b4c));
  for (const [x, y, a, b] of clumps) dab(g, x - a * .25, y - b * .3, a * .62, b * .55, 0, C(0x7d9468));
  for (const [x, y, a, b] of clumps) if (x < 100) dab(g, x - a * .35, y - b * .45, a * .3, b * .25, 0, C(0xa9b98c));
  g.strokeStyle = INK; g.lineWidth = 1.1;
  for (const [x, y, a, b] of clumps.slice(0, 14)) { g.beginPath(); g.arc(x, y + b * .2, a * .7, .3, 2.2); g.stroke(); }
  inkHatch(g, 120, 100, 160, 170, 9, css(mx(rgb(0x4d3527), INKC.mist, hz), .45), 1);
  return c;
}
// Ferns and grass tufts, 64x56, base at y=56
function inkFern(k) {
  const [c, g] = mk(64, 56);
  g.lineCap = 'round';
  if (k == 2) { // short sage grass on the fairway
    for (let i = 0; i < 11; i++) { const x = 32 + (i - 5) * 3.6, l = (hash(i + 3) - .4) * 16, h = 14 + 18 * hash(i * 2 + 1); g.strokeStyle = ['#6f8a5c', '#8ea371', '#b3c194'][i % 3]; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, 56); g.quadraticCurveTo(x + l * .2, 56 - h * .6, x + l, 56 - h); g.stroke(); }
    return c;
  }
  // a sword fern: arching fronds with leaflets, brown ink rib
  for (let f = 0; f < 7; f++) {
    const dir = (f - 3) / 3, len = 30 + 12 * hash(f * 4.1 + k), ex = 32 + dir * 30, ey = 56 - len * (1 - Math.abs(dir) * .45);
    const P = t => [32 + (ex - 32) * t + dir * 6 * Math.sin(t * Math.PI), 56 + (ey - 56) * t - 8 * Math.sin(t * Math.PI) * (1 - Math.abs(dir))];
    for (let s = 1; s < 10; s++) {
      const t = s / 10, [x, y] = P(t), [x2, y2] = P(t + .05), nx = -(y2 - y), ny = x2 - x, L = Math.hypot(nx, ny) || 1, w = 6 * (1 - t * .7);
      g.strokeStyle = s % 2 ? '#587559' : '#7d9468'; g.lineWidth = 2;
      for (const sg of [1, -1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + nx / L * w * sg + (x2 - x) * 1.4, y + ny / L * w * sg + (y2 - y) * 1.4); g.stroke(); }
    }
    g.strokeStyle = 'rgba(77,53,39,.8)'; g.lineWidth = 1; g.beginPath();
    for (let s = 0; s <= 10; s++) g.lineTo(...P(s / 10));
    g.stroke();
  }
  return c;
}

// ---------------------------------------------------------------- ink outlines for the other worlds' art
function inkOutline(src) {
  const [s, sg] = mk(src.width, src.height);
  sg.drawImage(src, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = INKC.ink; sg.fillRect(0, 0, s.width, s.height);
  const [c, g] = mk(src.width, src.height), r = Math.max(1.5, src.width / 100);
  for (let a = 0; a < 8; a++) g.drawImage(s, Math.cos(a * Math.PI / 4) * r, Math.sin(a * Math.PI / 4) * r);
  g.drawImage(src, 0, 0);
  return c;
}
// Muted to the sage palette: less saturation, a touch darker (canvas filters where the browser has them)
function inkMute(src) {
  const [c, g] = mk(src.width, src.height);
  if ('filter' in g) { g.filter = 'saturate(.42) sepia(.18) brightness(.93)'; g.drawImage(src, 0, 0); g.filter = 'none'; } else g.drawImage(src, 0, 0);
  return c;
}
const deepMap = (a, f) => Array.isArray(a) ? a.map(x => deepMap(x, f)) : a && a.getContext ? f(a) : a;


// ---------------------------------------------------------------- v1.43: Blender-rendered trees (blender/make_foliage.py)
// sprites-ink/foliage.webp: six 200x340 cells: pine A, pine B, maple A, maple B, tall fir, bush. Until it loads, or if it
// fails, the hand-drawn trees above are used. Each cell gets the same three haze levels the drawn trees have.
const FOL = { img: null, ok: false, pic: null };
(() => { const i = new Image(); i.onload = () => { FOL.ok = true; INK_ART.park = null; INK_ART.mode = '' }; i.src = 'sprites-ink/foliage.webp'; FOL.img = i;
  const p = new Image(); p.onload = () => { FOL.pic = p; INK_ART.park = null; INK_ART.mode = '' }; p.src = 'sprites-ink/picnic.webp' })();  // blender/make_picnic.py
function folCell(k, z, img = FOL.img) {
  const [c, g] = mk(200, 340), hz = [0, .08, .16][z];
  g.drawImage(img, k * 200, 0, 200, 340, 0, 0, 200, 340);
  if (hz) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = css(INKC.mist, hz); g.fillRect(0, 0, 200, 340); }
  return c;
}
function folPark() {
  const Z = [0, 1, 2];
  return {
    TREES: [Z.map(z => folCell(z == 1 ? 1 : 0, z)), Z.map(z => folCell(z == 1 ? 3 : 2, z))],
    FIRS: Z.map(z => folCell(4, z)),
    TUFT: [inkFern(0), TUFT[1], inkFern(2)],
    ...(FOL.pic ? { PICNIC: Z.map(z => folCell(0, z, FOL.pic)) } : {}),
    BUSH: INK_ART.orig.BUSH && [Z.map(z => folCell(5, z)), ...INK_ART.orig.BUSH.slice(1).map(a => deepMap(a, c => inkOutline(inkMute(c))))],
  };
}

// ---------------------------------------------------------------- per frame: pick the art for this hole
const ARTS = () => ({ TREES, FIRS, OAKS: typeof OAKS != 'undefined' ? OAKS : null, INDS: typeof INDS != 'undefined' ? INDS : null,
  BUSH: typeof BUSH != 'undefined' ? BUSH : null, PALMS: typeof PALMS != 'undefined' ? PALMS : null, PICNIC: typeof PICNIC != 'undefined' ? PICNIC : null, TUFT });
const INK_ART = { orig: {}, outl: {}, park: null, mode: '', parkNow: false };
function inkFrame(h) {
  inkWind();
  const A = ARTS(), want = !INKON ? 'v1' : inkPark(h) ? 'park' : 'outl';
  INK_ART.parkNow = want == 'park';  // hatched shadows only on the forest courses
  // remember the v1.41 art the first time each set appears (palms are painted on first use)
  for (const k in A) { const a = A[k]; if (!a || !a.length) continue; const o = INK_ART.orig[k]; if (!o || o.length != a.length) { INK_ART.orig[k] = a.slice(); delete INK_ART.outl[k]; INK_ART.mode = ''; } }
  if (!V1_PANO && typeof EPANO != 'undefined') V1_PANO = EPANO || PANO;
  if (want == 'park' && !INK_PANO) INK_PANO = paintInkPano();
  if (typeof EPANO != 'undefined' && V1_PANO) EPANO = want == 'park' ? INK_PANO : V1_PANO;
  if (want == INK_ART.mode) return;
  INK_ART.mode = want;
  if (want == 'park' && !INK_ART.park) INK_ART.park = FOL.ok ? folPark() : {
    TREES: [[0, 1, 2].map(z => inkFir(z, 6, 262, 7, 70, 12)), [0, 1, 2].map(z => inkMaple(z))],
    FIRS: [0, 1, 2].map(z => inkFir(z, 20, 206, 9, 44, 11)),
    TUFT: [inkFern(0), TUFT[1], inkFern(2)],
    BUSH: INK_ART.orig.BUSH && deepMap(INK_ART.orig.BUSH, c => inkOutline(inkMute(c))),
  };
  for (const k in A) {
    const a = A[k], o = INK_ART.orig[k]; if (!a || !o) continue;
    let src = o;
    if (want == 'park' && INK_ART.park[k]) src = INK_ART.park[k];
    else if (want != 'v1' && k != 'TUFT') src = INK_ART.outl[k] ??= deepMap(o, inkOutline);
    for (let i = 0; i < src.length; i++) a[i] = src[i];
  }
}

// ---------------------------------------------------------------- ground colours on parkland holes
const INK_OV = { '#dff0c0': '#e2e3cc', '#a6d95a': '#a2b386', '#b6e36a': '#b0bf91', '#6f74dc': '#6d8a96', '#8f86e6': '#86a0a8', '#c3a0e4': '#b9c9cf',
  '#d6a868': '#b59a74', '#f2dca0': '#ddd0ae', '#5fb34a': '#7f9668', '#74c454': '#92a37f', '#7fca58': '#93a77a', '#74bd50': '#879c70', '#86a8c8': '#8aa3aa', '#b8d4ea': '#c3d2d4' };
function inkGround(g, V, h) {
  const W = V.W, H = V.H, hy = H / 2 - V.f * Math.tan(V.pit), q = g.createLinearGradient(0, hy, 0, Math.max(H, hy + 9));
  q.addColorStop(0, '#c9cdb6'); q.addColorStop(.12, '#b3bc98'); q.addColorStop(.5, '#9aa780'); q.addColorStop(1, '#88966c');
  g.fillStyle = q; g.fillRect(0, hy, W, Math.max(0, H - hy));
  if (h.polys) for (const p of h.polys) V.poly(g, p.a.map(a => [a[0], a[1], h.low || 0]), p.t == 'river' ? '#86a0a8' : p.t == 'path' ? '#c2a684' : '#b4ab9c');
}
function inkBand(g, V, h, s) {
  const d = Math.hypot(s.A - V.x, s.z - V.z), lt = clamp(1 - s.sl * 1.5 * Math.sign(V.c || 1), .8, 1.14),
    C = (c, m = 1) => css((DSKY == 4 ? mx(c, SNOW, .82) : c).map(x => Math.min(255, x * lt * m))),
    fl = mx(rgb(0x8d9c74), rgb(0xc5cbb3), smooth(30, 330, d));
  for (const q of s.far) V.poly(g, q, C(fl));
  const ro = mx(mx(rgb(0x5f7a52), rgb(0x7d9468), (d - 40) / 150), rgb(0xc5cbb3), .35 * smooth(90, 300, d));
  for (const q of s.ro) V.poly(g, q, s.in_ ? C(ro) : C(fl));
  for (const [q, t] of s.un) V.poly(g, q, t == 'path' ? C(mx(rgb(0x9e7759), rgb(0xc9b08e), smooth(30, 320, d))) : t == 'river' ? css(mx(rgb(0x6d8a96), rgb(0xb9c9cf), smooth(30, 420, d))) : C(mx(rgb(0x8a8478), rgb(0xc8c2b4), smooth(30, 420, d))));
  if (s.fw) { const f = mx(mx(rgb(0x8ea371), rgb(0xb3c194), (d - 14) / 110), rgb(0xd9dcc6), .38 * smooth(70, 260, d)); for (const q of s.fw) V.poly(g, q, C(f, s.n & 1 ? .94 : 1));
    if (s.ed) { const e = mx(rgb(0x3f5236), rgb(0xc5cbb3), .45 * smooth(80, 360, d)); for (const q of s.ed) V.poly(g, q, C(e)); } }  // v1.43 mown edge
  for (const [q, c] of s.ov) V.poly(g, q, white(INK_OV[c] || c));
}

// ---------------------------------------------------------------- pen-hatched shadows (scene.js dab() sends dark see-through ovals here)
const SHADOW_RE = /^rgba\((\d+),(\d+),(\d+),\.(\d+)\)$/;
function isShadow(c) { if (!INK_ART.parkNow) return false; const m = SHADOW_RE.exec(c); return m && +m[1] < 70 && +m[2] < 90 && +m[3] < 90 && +('.' + m[4]) <= .55; }
function hatch(g, x, y, a, b, r) {
  a = Math.max(.3, a); b = Math.max(.3, b);
  g.save(); g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = 'rgba(77,53,39,.16)'; g.fill();
  if (b > 2.5) {
    g.clip(); const sp = Math.max(2.6, b * .55); g.strokeStyle = 'rgba(77,53,39,.6)'; g.lineWidth = Math.max(.7, Math.min(2, b * .12)); g.beginPath();
    for (let u = -a - b * 2; u < a + b; u += sp) { g.moveTo(x + u, y + b); g.lineTo(x + u + b * 1.6, y - b); }
    g.stroke();
  }
  g.restore();
}

// ---------------------------------------------------------------- ferns in the bottom corners (assets/foreground_parallax.webp)
let FG = null;
function inkFore(g, V, h) {
  if (!INKON || !inkPark(h) || V.W < 320) return;
  if (!FG) {
    FG = { ok: false }; const im = new Image();
    im.onload = () => {
      const side = (sx, flip) => { // a 420x300 slice of the strip, faded toward the middle of the screen and upward
        const [c, cg] = mk(420, 300); cg.drawImage(im, sx, 340, 420, 300, 0, 0, 420, 300);
        cg.globalCompositeOperation = 'destination-in';
        let q = cg.createLinearGradient(flip ? 420 : 0, 0, flip ? 0 : 420, 0); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.55, 'rgba(0,0,0,.9)'); q.addColorStop(1, 'rgba(0,0,0,0)');
        cg.fillStyle = q; cg.fillRect(0, 0, 420, 300);
        q = cg.createLinearGradient(0, 0, 0, 300); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.3, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,1)');
        cg.fillStyle = q; cg.fillRect(0, 0, 420, 300);
        return c;
      };
      FG = { ok: true, L: side(0, false), R: side(1493 - 420, true) };
    };
    im.src = INK_ASSETS.foregroundParallax;
  }
  if (!FG.ok) return;
  const dh = Math.min(V.H * .2, V.W * .17), dw = dh * 420 / 300, sl = Math.sin(V.yaw * 3) * dw * .06;
  g.drawImage(FG.L, -dw * .1 + sl, V.H - dh, dw, dh);
  g.drawImage(FG.R, V.W - dw * .9 + sl, V.H - dh, dw, dh);
}
{ const v1World = world; world = function (g, V, h, ex) { v1World(g, V, h, ex); inkFore(g, V, h); }; }

// ---------------------------------------------------------------- basket (PLAN step 4): galvanised two-tier chain basket,
// cream band and tray rim, brown ink. Same size and anchor as the v1.41 basket(), on every course (chosen 14 Dec).
function inkBasket(g, V, h, shake, num) {
  const a = V.p(h.bx, h.by || 0, h.len); if (!a) return;
  const k = a[2] * (1 + 1.1 * smooth(50, 320, a[3])), x = a[0], y = a[1], u = k, ln = Math.max(1, u * .09), INK = INKC.ink;
  dab(g, x + u * 1.1, y, u * 2.2, u * .4, 0, 'rgba(20,70,60,.5)');
  g.save(); g.lineJoin = g.lineCap = 'round';
  const E = (cy, rx, ry, fill, stroke = INK, lw = ln) => { g.beginPath(); g.ellipse(x, y - cy * u, rx * u, Math.max(.5, ry * u), 0, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } };
  // pole
  g.fillStyle = '#a9adb0'; g.fillRect(x - .1 * u, y - 5.3 * u, .2 * u, 5.3 * u); g.fillStyle = '#d6d9da'; g.fillRect(x - .07 * u, y - 5.3 * u, .05 * u, 5.3 * u);
  g.lineWidth = ln; g.strokeStyle = INK; g.strokeRect(x - .1 * u, y - 5.3 * u, .2 * u, 5.3 * u);
  // tray: wire cage from the rim (2.75) down to the floor (1.95)
  E(1.95, .95, .17, '#9da2a6');
  if (u > 3) { g.strokeStyle = '#7d8286'; g.lineWidth = Math.max(.6, u * .04); g.beginPath(); for (let i = -5; i <= 5; i++) { const s = i / 5; g.moveTo(x + s * 1.1 * u, y - 2.75 * u); g.lineTo(x + s * .95 * u, y - 1.95 * u); } g.stroke();
    E(2.35, 1.03, .18, null, '#7d8286', Math.max(.6, u * .04)); }
  g.strokeStyle = INK; g.lineWidth = ln; g.beginPath(); g.moveTo(x - 1.1 * u, y - 2.75 * u); g.lineTo(x - .95 * u, y - 1.95 * u); g.moveTo(x + 1.1 * u, y - 2.75 * u); g.lineTo(x + .95 * u, y - 1.95 * u); g.stroke();
  E(2.75, 1.1, .2, 'rgba(120,124,128,.55)', INK);  // inside of the tray, seen over the rim
  // chains: inner ring behind, outer ring in front; a made putt rattles them (bigger sway plus a quick jingle)
  const chain = (n, x0, x1, top, bot, col, hi, back) => {
    for (let i = -n; i <= n; i++) {
      if (back != !!(i & 1)) continue;
      const s = shake * (Math.sin(i * 2.1 + shake * 30) * .72 + Math.sin(i * 5.3 + shake * 90) * .22);
      const P = [[x + i * x0 * u, y - top * u], [x + (i * (x0 + x1) * .55 + s) * u, y - (top + bot) * .5 * u + .3 * u], [x + (i * x1 + s * .4) * u, y - bot * u]];
      g.setLineDash([Math.max(1.2, u * .14), Math.max(.8, u * .07)]);
      for (const [c, w] of [[INK, Math.max(1.4, u * .09)], [col, Math.max(.8, u * .055)]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...P[0]); g.quadraticCurveTo(...P[1], ...P[2]); g.stroke(); }
      if (u > 5) { g.setLineDash([]); g.strokeStyle = hi; g.lineWidth = Math.max(.5, u * .02); g.beginPath(); g.moveTo(P[0][0] - u * .02, P[0][1]); g.quadraticCurveTo(P[1][0] - u * .02, P[1][1], P[2][0] - u * .02, P[2][1]); g.stroke(); }
    }
    g.setLineDash([]);
  };
  chain(3, .14, .04, 4.55, 2.85, '#8f9498', '#c9cdd0', true);
  chain(5, .2, .06, 4.68, 2.8, '#a6abaf', '#e2e5e6', true);
  chain(3, .14, .04, 4.55, 2.85, '#8f9498', '#c9cdd0', false);
  chain(5, .2, .06, 4.68, 2.8, '#a6abaf', '#e2e5e6', false);
  // tray rim, front half
  g.beginPath(); g.ellipse(x, y - 2.75 * u, 1.1 * u, Math.max(.5, .2 * u), 0, 0, Math.PI); g.lineWidth = Math.max(2, u * .2); g.strokeStyle = INK; g.stroke(); g.lineWidth = Math.max(1, u * .12); g.strokeStyle = '#e4dac3'; g.stroke();
  // cream band on top
  g.fillStyle = '#e4dac3'; g.fillRect(x - 1.15 * u, y - 5.25 * u, 2.3 * u, .6 * u);
  g.fillStyle = 'rgba(77,53,39,.14)'; g.fillRect(x + .55 * u, y - 5.25 * u, .6 * u, .6 * u);
  g.strokeStyle = INK; g.lineWidth = ln; g.beginPath(); g.moveTo(x - 1.15 * u, y - 5.25 * u); g.lineTo(x - 1.15 * u, y - 4.65 * u); g.moveTo(x + 1.15 * u, y - 5.25 * u); g.lineTo(x + 1.15 * u, y - 4.65 * u); g.stroke();
  g.beginPath(); g.ellipse(x, y - 4.65 * u, 1.15 * u, Math.max(.5, .16 * u), 0, 0, Math.PI); g.stroke();
  E(5.25, 1.15, .16, '#f1eadb', INK);
  if (u > 7 && num) { g.fillStyle = INK; g.font = `700 ${u * .48}px Poppins,sans-serif`; g.textAlign = 'center'; g.fillText(num, x, y - 4.77 * u); }
  // spark burst: a make starts at shake 1, a chain brush at .7, so a brush comes out smaller by itself
  const b = (shake - .2) / .8;
  if (b > 0) {
    g.globalAlpha *= Math.min(1, b * 2); g.beginPath();
    for (let i = 0; i < 11; i++) {
      const an = i * .571 + Math.sin(i * 7.3) * .16, r0 = 1.5 + (1 - b) * 1.3, r1 = r0 + (.8 + .5 * Math.sin(i * 4.7)) * b * 1.5, cy = y - 3.7 * u;
      g.moveTo(x + Math.cos(an) * r0 * u, cy + Math.sin(an) * r0 * u); g.lineTo(x + Math.cos(an) * r1 * u, cy + Math.sin(an) * r1 * u);
    }
    for (const [c, w] of [[INK, Math.max(2.4, u * .2)], [PAL.yel, Math.max(1.2, u * .1)]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  }
  g.restore();
}

// ---------------------------------------------------------------- X-step throw (PLAN step 7), Ink style only
// The g sheet's throw cells were rendered at these times of the 1.00 s X-step (blender/make_sheets.py):
// 0 0.00, 1 0.15, 2 0.30, 3 0.45, 4 plant 0.60 (17: the same plant with a short reachback), 5 release 0.80,
// 6 0.88, 7 1.00. The golfer slides up the pad as in blender/throw_anim.py KEYS (metres along the throw),
// arriving on the lie at the release, so the disc still leaves from the usual spot.
const XSTEP = [[0, -1.30], [.2, -.85], [.4, -.4], [.6, 0], [.75, .05], [.8, .1], [1, .35]];
function inkXStep(t, idle, s, V) {
  const T = idle ? 0 : Math.min(t, 1);
  let m = XSTEP[XSTEP.length - 1][1];
  for (let j = 1; j < XSTEP.length; j++) if (T <= XSTEP[j][0]) { const [t0, a] = XSTEP[j - 1], [t1, b] = XSTEP[j], u = (T - t0) / (t1 - t0); m = a + (b - a) * (u * u * (3 - 2 * u)); break; }
  const ft = (m - .1) * 3.28, yaw = idle ? (s.xyaw = V.yaw) : (s.xyaw ??= V.yaw);  // feet; the heading follows the aim, then holds during the throw
  const pull = s.pull ?? 1, inkSheet = lk(s.look) <= 2 && /sprites-ink/.test(SPR['g' + lk(s.look)] || '');
  const i = idle ? null : t < .15 ? 0 : t < .3 ? 1 : t < .45 ? 2 : t < .6 ? 3 : t < .8 ? (pull < .5 && inkSheet ? 17 : 4) : t < .88 ? 5 : t < 1 ? 6 : 7;
  return { i, dx: Math.sin(yaw) * ft, dz: Math.cos(yaw) * ft };
}

// ---------------------------------------------------------------- v1.43 weather in ink (Ink style only; the old overlay otherwise)
// Rain and storm: slanted pen strokes of uneven weight with little splash ticks low down, and for storms an inked lightning
// fork now and then. Snow: cream flakes with a brown ink rim, a few drawn as asterisks. Fog: drifting bands of paper mist
// with faint horizontal hatching. Each keeps a paper-toned wash over the scene for the mood.
{
  const v1wx = wxDraw;
  wxDraw = function (g, W, H, w, t) {
    if (!INKON || ![2, 3, 4, 5].includes(w)) return v1wx(g, W, H, w, t);
    const S = Math.min(W, H) / 420, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    g.save();
    const wash = c => { g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; };
    g.lineCap = 'round';
    if (w == 2 || w == 3) {
      wash(w == 3 ? '#9a9ea8' : '#c4c8c6');
      const k = w == 3 ? .36 : .14, n = w == 3 ? 170 : 130;
      for (let i = 0; i < n; i++) {
        const z = .6 + .8 * hash(i * 5), c = t * 1.8 * z + hash(i * 3), y = (c % 1) * 1.1 * H - .05 * H,
          x = hash(i * 11 + Math.floor(c)) * W * 1.3 - .15 * W - y * k * .4, l = 20 * S * z;
        g.strokeStyle = `rgba(52,48,58,${.38 + .32 * hash(i * 7)})`; g.lineWidth = (.8 + 1.4 * hash(i * 13)) * S * z;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * k, y + l); g.stroke();
      }
      // splash ticks on the ground in the lower third
      g.strokeStyle = "rgba(52,48,58,.55)"; g.lineWidth = 1.4 * S;
      for (let i = 0; i < (w == 3 ? 26 : 16); i++) {
        const c = t * 2.4 + hash(i * 17), f = c % 1, x = hash(i * 23 + Math.floor(c)) * W, y = H * (.62 + .36 * hash(i * 29 + Math.floor(c))), r = (3 + 5 * f) * S;
        if (f > .45) continue;
        g.beginPath(); g.moveTo(x - r, y - r * .2); g.lineTo(x - r * .4, y - r * .7); g.moveTo(x + r, y - r * .2); g.lineTo(x + r * .4, y - r * .7); g.stroke();
      }
      if (w == 3 && !calm) {
        const f = t % 9.3;
        if (f < .09 || f > .16 && f < .21) { g.fillStyle = 'rgba(250,246,234,.3)'; g.fillRect(0, 0, W, H); }
        if (f < .3) { // an inked fork from the clouds
          const seed = Math.floor(t / 9.3); let x = W * (.2 + .6 * hash(seed * 3.3)), y = 0;
          g.strokeStyle = 'rgba(40,30,24,.85)'; g.lineWidth = 3.2 * S; g.beginPath(); g.moveTo(x, y);
          for (let j = 0; j < 7; j++) { x += (hash(seed + j * 5.1) - .5) * 46 * S; y += H * .05; g.lineTo(x, y); }
          g.stroke(); g.strokeStyle = 'rgba(255,250,232,.95)'; g.lineWidth = 1.2 * S; g.stroke();
        }
      }
    }
    if (w == 4) {
      wash('#ecece2');
      for (let i = 0; i < 90; i++) {
        const z = .5 + hash(i * 5), y = ((t * .16 * z + hash(i * 3)) % 1) * H * 1.04, x = (hash(i * 11) + .02 * Math.sin(t * 1.4 + i)) * W, r = 2.4 * S * z;
        if (i % 6 == 0) { // asterisk flake
          g.strokeStyle = 'rgba(77,53,39,.75)'; g.lineWidth = .9 * S;
          g.beginPath(); for (let a = 0; a < 3; a++) { const q = a * Math.PI / 3 + t * .5 + i; g.moveTo(x - Math.cos(q) * r * 1.6, y - Math.sin(q) * r * 1.6); g.lineTo(x + Math.cos(q) * r * 1.6, y + Math.sin(q) * r * 1.6); } g.stroke();
        } else {
          g.fillStyle = '#fbf8ee'; g.strokeStyle = 'rgba(77,53,39,.55)'; g.lineWidth = .8 * S;
          g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
        }
      }
    }
    if (w == 5) {
      wash('#e6e4da');
      for (let i = 0; i < 7; i++) {
        const y = H * (.18 + .1 * i + .03 * Math.sin(t * .2 + i)), x = ((t * (6 + 4 * hash(i)) * S + hash(i * 9) * W) % (W * 1.6)) - W * .3, w2 = W * (.7 + .4 * hash(i * 3)), h2 = H * (.07 + .04 * hash(i * 7));
        g.save(); g.translate(x + w2 / 2, y); g.scale(w2 / 2 / h2, 1); const q = g.createRadialGradient(0, 0, 0, 0, 0, h2); q.addColorStop(0, 'rgba(240,236,224,.6)'); q.addColorStop(.55, 'rgba(240,236,224,.35)'); q.addColorStop(1, 'rgba(240,236,224,0)');
        g.fillStyle = q; g.fillRect(-h2, -h2, h2 * 2, h2 * 2); g.restore();
        g.strokeStyle = 'rgba(122,98,80,.18)'; g.lineWidth = 1 * S;
        for (let j = -2; j <= 2; j++) { const yy = y + j * h2 * .3, ww = w2 * (.42 - .07 * Math.abs(j)); g.beginPath(); g.moveTo(x + w2 / 2 - ww, yy); g.lineTo(x + w2 / 2 + ww, yy); g.stroke(); }
      }
    }
    g.restore();
  };
}
