// Ink style: the preset golfers' Blender-made sheets (sprites-ink/, made by blender/make_sheets.py)
// replace the v1.41 sheets while the Ink style switch is on. Loaded right after sprites.js.
const INK_SPR = ['g0', 's0', 'f0', 'g1', 's1', 'f1', 'g2', 's2', 'f2', 'kC0'], V1_SPR = {};
function inkSprites(on) {
  for (const k of INK_SPR) for (const m of ['', 'm']) {
    const key = k + m, url = on ? `sprites-ink/${key}.${m ? 'png' : 'webp'}?v=1.51` : (V1_SPR[key] ??= SPR[key]);
    V1_SPR[key] ??= SPR[key];
    if (SPR[key] === url) continue;
    SPR[key] = url;
    if (typeof IMG !== 'undefined' && IMG[key]) {  // already loaded: swap the picture now
      const i = new Image();
      i.onload = () => { IMG[key] = i; if (typeof TINT !== 'undefined') for (const t in TINT) delete TINT[t]; };
      i.src = url;
    }
  }
}
try { inkSprites(JSON.parse(localStorage.getItem('parkjob'))?.ink !== 0); } catch { inkSprites(true); }  // on unless switched off (v1.42)
