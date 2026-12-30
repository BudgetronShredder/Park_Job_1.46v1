// Theo Dialed's own sheets, same layout as Tess's. He is look 5; delete this file, theo-art/ and his GOLF entry's look to remove him.
for (const [k, f] of [['g5', 'drive_frames'], ['f5', 'forehand_frames'], ['s5', 'putt_frames']]) {
  SPR[k] = `theo-art/${f}_theo.png`;
  SPR[k + 'm'] = `theo-art/${f}_theo_m.png`;
}
// The overhead (tomahawk) key is only set once both pictures have loaded; until then he uses his drive pictures.
{
  const t = new Image(), m = new Image();
  const ready = () => { if (t.naturalWidth && m.naturalWidth) { IMG.t5 = t; IMG.t5m = m; } };
  addEventListener('load', () => { t.onload = m.onload = ready; t.src = 'theo-art/overhead_frames_theo.png'; m.src = 'theo-art/overhead_frames_theo_m.png'; });
}
