// Tess Scramble's own sheets, same layout as June's, plus an overhead sheet like Max's. She is look 4; delete this file, tess-art/ and her GOLF entry's look to remove her.
for (const [k, f] of [['g4', 'drive_frames'], ['f4', 'forehand_frames'], ['s4', 'putt_frames']]) {
  SPR[k] = `tess-art/${f}_tess.png`;
  SPR[k + 'm'] = `tess-art/${f}_tess_m.png`;
}
// The overhead (tomahawk) key is only set once both pictures have loaded; until then she uses her drive pictures.
{
  const t = new Image(), m = new Image();
  const ready = () => { if (t.naturalWidth && m.naturalWidth) { IMG.t4 = t; IMG.t4m = m; } };
  addEventListener('load', () => { t.onload = m.onload = ready; t.src = 'tess-art/overhead_frames_tess.png'; m.src = 'tess-art/overhead_frames_tess_m.png'; });
}
