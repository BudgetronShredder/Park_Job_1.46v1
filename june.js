// June Tapin's own sheets, same layout as Max's. She is look 3; delete this file, june-art/ and her GOLF entry's look to remove her.
for (const [k, f] of [['g3', 'drive_frames'], ['f3', 'forehand_frames'], ['s3', 'putt_frames']]) {
  SPR[k] = `june-art/${f}_june.png`;
  SPR[k + 'm'] = `june-art/${f}_june_m.png`;
}
// The overhead (tomahawk) key is only set once both pictures have loaded; until then she uses her drive pictures.
{
  const t = new Image(), m = new Image();
  const ready = () => { if (t.naturalWidth && m.naturalWidth) { IMG.t3 = t; IMG.t3m = m; } };
  addEventListener('load', () => { t.onload = m.onload = ready; t.src = 'june-art/overhead_frames_june.png'; m.src = 'june-art/overhead_frames_june_m.png'; });
}
