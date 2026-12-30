// Max Fade's new art, copied from park-job-lab's hook.js (approved motion). Only Max (look 0) is changed.
// To undo: delete this file and its line in index.html.
// Putt golfer choice: put six new frames (version 3 motion, or the sheet frames) over side-view cells 0-5 of every golfer the game has built.
// The game's own sheets are kept, so the lab page can switch back.
window.puttLook = 'max';   // 'max', 'v5', 'v4', 'v3', 'sheets' or 'today'
(() => {
  const made = new Map();
  const strips = { max: new Image() };
  strips.max.src = 'max-art/putt_frames_max.png';
  const maxMask = new Image();
  maxMask.src = 'max-art/putt_frames_max_m.png';   // white where Max's disc is; the game recolors those spots to the disc thrown
  const sheet = (from, art, walk) => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = from.width; c.height = from.height;
    g.drawImage(from, 0, 0);
    g.clearRect(0, 0, 1200, 220);
    if (walk) g.clearRect(0, 220, 800, 220);   // Max brings his own walk-in too (cells 6-9)
    if (art) g.drawImage(art, 0, 0);   // a mask without art: the game recolors nothing in these cells
    return c;
  };
  setInterval(() => {
    if (![maxMask, ...Object.values(strips)].every(s => s.complete && s.naturalWidth) || typeof IMG === 'undefined') return;
    let changed = false;
    for (const k of Object.keys(IMG)) {
      const m = k + 'm';
      if (k != 's0' || IMG[m]?.width != 1200 || IMG[k].width != 1200 || IMG[k].height != 440) continue;   // wait for the mask too: copying an unloaded one makes an empty canvas
      let p = made.get(k);
      if (!p || !Object.values(p).some(pair => pair[0] === IMG[k])) {
        p = { today: [IMG[k], IMG[m]] };
        for (const [name, art] of Object.entries(strips)) p[name] = [sheet(IMG[k], art, art.height > 220), sheet(IMG[m], name == 'max' ? maxMask : null, art.height > 220)];
        made.set(k, p);
      }
      const want = p[window.puttLook];
      if (IMG[k] !== want[0]) { [IMG[k], IMG[m]] = want; changed = true; }
    }
    if (changed && typeof TINT !== 'undefined') for (const k of Object.keys(TINT)) if (k[0] == 's') delete TINT[k];
  }, 200);
})();

// Throw golfer choice: Max's 20 drive or 20 forehand pictures at their own speed (60 per second, release at picture 55 = the game's release).
// The drive sheet also holds his cheer and his face, in the game's own places.
window.driveLook = 'max';   // 'max' or 'today'
(() => {
  const art = { g: new Image(), f: new Image(), t: new Image() }, masks = { g: new Image(), f: new Image(), t: new Image() }, made = new Map(), AT = [1, 6, 11, 16, 20, 25, 29, 33, 37, 41, 45, 48, 50, 52, 55, 58, 63, 69, 80, 91];
  art.g.src = 'max-art/drive_frames_max.png';
  masks.g.src = 'max-art/drive_frames_max_m.png';
  masks.f.src = 'max-art/forehand_frames_max_m.png';
  art.t.src = 'max-art/overhead_frames_max.png';   // the overhead (tomahawk) sheet, laid out like the forehand's; feet stay planted
  masks.t.src = 'max-art/overhead_frames_max_m.png';
  art.f.src = 'max-art/forehand_frames_max.png';   // its hips travel exactly like the drive's, so everything below fits both
  // How far his hips have travelled in each picture (metres, from ../drive-golfer/drive_golfer_v3.blend). Moving him by these keeps the plant foot still.
  const HIP = [-2.22, -2.13, -1.91, -1.66, -1.48, -1.34, -1.26, -1.20, -1.14, -1.07, -1.00, -.94, -.90, -.86, -.78, -.68, -.51, -.35, -.28, -.31];
  const TOE = .62, FT = 3.28 * .55;   // plant toe in front of his hips at the release, metres
  // FT is feet per metre, times .55: the pictures' camera is lower than the game's, so a step forward looks shorter in them.
  const hips = (f, n) => {
    if (n >= 10) return HIP[n];   // planted: exactly the picture's own spot
    let j = 0;
    while (j < 9 && AT[j + 1] < f) j++;
    return HIP[j] + (HIP[j + 1] - HIP[j]) * Math.max(0, (f - AT[j]) / (AT[j + 1] - AT[j]));
  };
  // From a tee: feet to move him along his heading so the plant toe ends at the near edge of that tee's colored line (pads: scene.js). Elsewhere 0.
  const toLine = (s, yaw) => {
    const h = s.h, t = TEES.find(t => { const z = teeZ(h, t.f); return Math.abs(s.lie.z - z) < .01 && Math.abs(s.lie.x - mid(h, z)) < .01; });
    if (!t) return 0;
    const z = s.lie.z, turned = h.len > 300 && !h.range ? Math.atan2(mid(h, Math.min(z + 270, h.len)) - mid(h, z), 270) : 0;
    return (h.lg ? 2.5 : 1) / Math.max(.7, Math.cos(yaw - turned)) - TOE * FT;   // line starts at 3 or 1.5; half a foot less so the shoe doesn't cover it
  };
  const sheet = (from, max) => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = 1200; c.height = 1540;
    g.drawImage(from, 0, 0);
    g.clearRect(0, 0, 1200, 220);
    if (from.height == 660) g.clearRect(0, 220, 1200, 440);   // the rest of the drive sheet: two throw pictures, the putt from behind, cheer, face
    g.drawImage(max, 0, 0);
    return c;
  };
  const faces = {};   // the round faces on the home screen read the sheet's address, not the loaded picture
  let real = null;
  setInterval(() => {
    if (![...Object.values(art), ...Object.values(masks)].every(a => a.complete && a.naturalWidth) || typeof IMG === 'undefined' || typeof inkXStep !== 'function') return;
    if (!real) {
      real = inkXStep;
      inkXStep = (t, idle, s, V) => {
        const over = !s.putt && s.tm && IMG['t' + lk(s.look)], r = real(t, idle, s, V), im = over || IMG[(s.fh ? 'f' : 'g') + lk(s.look)];
        if (!im || im.height !== 1540) return r;
        const f = 55 + ((idle ? 0 : t) - WIND) * 60;
        let n = 0;
        AT.forEach((a, j) => { if (Math.abs(a - f) < Math.abs(AT[n] - f)) n = j; });
        if (!idle) n = t < WIND ? Math.min(n, 14) : Math.max(n, 15);   // the disc leaves his hand exactly when the game's disc appears
        const go = (over ? 0 : (hips(f, n) - HIP[14]) * FT) + toLine(s, s.xyaw);
        r.dx = Math.sin(s.xyaw) * go; r.dz = Math.cos(s.xyaw) * go;
        if (!idle) r.i = 18 + n;
        return r;
      };
    }
    // only Max has overhead art, so it gets its own key; golfers without one keep their drive pictures for the tomahawk
    if (window.driveLook == 'max') { if (IMG.t0 !== art.t) { IMG.t0 = art.t; IMG.t0m = masks.t; } } else { delete IMG.t0; delete IMG.t0m; }
    let changed = false;
    for (const k of Object.keys(IMG)) {
      const m = k + 'm';
      if (!['g0', 'f0'].includes(k) || !IMG[m]?.width || IMG[k].width != 1200 || ![{ g: 660, f: 220 }[k[0]], 1540].includes(IMG[k].height)) continue;
      let p = made.get(k);
      if (!p || !Object.values(p).some(pair => pair[0] === IMG[k])) {
        p = { today: [IMG[k], IMG[m]], max: [sheet(IMG[k], art[k[0]]), sheet(IMG[m], masks[k[0]])] };
        made.set(k, p);
      }
      const want = p[window.driveLook];
      if (IMG[k] !== want[0]) { [IMG[k], IMG[m]] = want; changed = true; }
      if (k[0] == 'g' && SPR[k]) {
        const was = SPR[k];
        if (!was.startsWith('max-art/drive_frames_max.png')) faces[k] = was;
        SPR[k] = window.driveLook == 'max' ? 'max-art/drive_frames_max.png#' + faces[k] : faces[k];   // the old name stays in the address: the game looks for "sprites-ink" in it
        if (SPR[k] != was) document.querySelectorAll('.f').forEach(f => { if (f.style.backgroundImage == `url("${was}")`) f.style.backgroundImage = `url("${SPR[k]}")`; });   // faces already on screen
      }
    }
    if (changed && typeof TINT !== 'undefined') for (const k of Object.keys(TINT)) if (art[k[0]]) delete TINT[k];
  }, 200);
})();

// While aiming, the game draws the golfer and caddie on top of the scenery. Once a throw starts it sorts them in with the grass, so nearer tufts cover them.
// Keep them on top for the whole throw. Trees stay right: the camera is about 23 ft behind them and moves in.
(() => {
  const wait = setInterval(() => {
    if (typeof world !== 'function' || typeof golfer !== 'function' || typeof hossSit !== 'function') return;
    clearInterval(wait);
    let later = null;
    const scenery = world;
    world = (...a) => {
      later = [];
      try { scenery(...a); } finally { const them = later; later = null; them.forEach(draw => draw()); }
    };
    const onTop = real => (g, V, s, ...rest) => {
      const draw = () => real(g, V, s, ...rest);
      if (later && V.v(s.lie.x, elev(s.h, s.lie.x, s.lie.z), s.lie.z)[2] < 40) later.push(draw); else draw();
    };
    golfer = onTop(golfer);
    hossSit = onTop(hossSit);
  }, 100);
})();

