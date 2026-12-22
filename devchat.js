// DEV ONLY: F1 note to Claude. devserve.py adds it to the page (never put it in index.html), and it only runs on localhost.
// F1: snapshot the game canvas, then open a note box. Send/Enter posts to devserve.py, which writes .devnotes/<time>.png + .json.
// Esc closes. While open, every key, tap and click outside the box is kept from the game. Process the notes with DEVNOTES.
(() => {
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  const errs = [], logE = m => { errs.push(new Date().toISOString().slice(11, 19) + ' ' + String(m).slice(0, 300)); if (errs.length > 20) errs.shift(); };
  addEventListener('error', e => logE(`${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`));
  addEventListener('unhandledrejection', e => logE('Promise: ' + (e.reason?.stack || e.reason)));
  const ce = console.error; console.error = (...a) => { logE(a.join(' ')); ce.apply(console, a); };

  let box = null, shot = '';
  const state = () => { const o = {}; try {
    o.mode = mode; o.ink = INKON;
    if (R) { o.course = COURSES[R.course]?.name; o.hole = R.hole + 1; o.player = P(R.cur)?.name; const l = me()?.lie; if (l) o.lie = { x: +l.x.toFixed(1), z: +l.z.toFixed(1) }; o.throws = me()?.thr; }
    if (mode == 'range' && typeof PG != 'undefined' && PG) o.league = { station: (PG.k ?? 0) + 1, state: PG.st };
    o.screen = innerWidth + 'x' + innerHeight;
  } catch (e) { o.stateError = String(e); } return o; };

  function open() {
    try { shot = $('#c').toDataURL('image/png'); } catch (e) { shot = ''; logE('Screenshot failed: ' + e); }  // taken before the box exists
    box = document.createElement('div');
    box.id = 'devchat';
    box.innerHTML = `<style>#devchat{position:fixed;right:10px;bottom:10px;z-index:99999;width:min(320px,calc(100vw - 20px));box-sizing:border-box;background:#f4ead6;border:3px solid #2a1f1a;border-radius:10px;padding:10px;font:14px Poppins,sans-serif;color:#2a1f1a;box-shadow:4px 4px 0 #2a1f1a}
#devchat img{max-width:100%;max-height:140px;border:1px solid #2a1f1a;border-radius:4px;display:block;margin:6px 0}#devchat textarea{width:100%;box-sizing:border-box;height:70px;font:inherit;padding:6px}
#devchat .dcr{display:flex;gap:6px;justify-content:flex-end;margin-top:6px}#devchat button{font:inherit;padding:4px 12px;cursor:pointer}#devchat small{display:block;min-height:1em}</style>
<b>Note to Claude</b><small>Enter sends, Shift+Enter new line, Esc closes</small>${shot ? `<img alt="Screenshot of the game">` : '<small>(no screenshot)</small>'}
<textarea aria-label="Note"></textarea><small class="dcst"></small><div class="dcr"><button class="dcx">Close</button><button class="dcs">Send</button></div>`;
    if (shot) box.querySelector('img').src = shot;
    document.body.append(box);
    box.querySelector('.dcx').onclick = close;
    box.querySelector('.dcs').onclick = send;
    box.querySelector('textarea').focus();
  }
  function close() { box?.remove(); box = null; $('#c')?.focus(); }
  async function send() {
    const t = box.querySelector('textarea'), st = box.querySelector('.dcst'), note = t.value.trim();
    if (!note) { st.textContent = 'Type a note first.'; return; }
    st.textContent = 'Saving...';
    try {
      const r = await fetch('/devnote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note, png: shot, page: location.pathname, game: state(), errors: errs.slice() }) });
      if (!r.ok) throw new Error(r.status + ' ' + await r.text());
      const { name } = await r.json();
      st.textContent = 'Saved ' + name + '. Run DEVNOTES.'; t.value = '';
      setTimeout(close, 900);
    } catch (e) { st.textContent = 'Not saved: ' + e.message + ' (is devserve.py running?)'; }
  }
  // Capture phase on window runs before every game listener, so the game never sees input while the box is open.
  addEventListener('keydown', e => {
    if (e.key == 'F1') { e.preventDefault(); e.stopImmediatePropagation(); if (!box) open(); return; }  // F1 is also Firefox Help
    if (!box) return;
    e.stopImmediatePropagation();
    if (e.key == 'Escape') { e.preventDefault(); close(); }
    else if (e.key == 'Enter' && !e.shiftKey && e.target.tagName == 'TEXTAREA') { e.preventDefault(); send(); }
  }, true);
  for (const t of ['keyup', 'keypress', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'touchmove', 'wheel', 'contextmenu'])
    addEventListener(t, e => {
      if (!box) return;
      const inBox = box.contains(e.target);
      if (inBox && !t.startsWith('key')) return;  // clicks and taps inside the box work normally
      e.stopImmediatePropagation();               // keys (even typed in the box) and outside taps never reach the game
      if (!inBox) e.preventDefault();
    }, { capture: true, passive: false });
})();
