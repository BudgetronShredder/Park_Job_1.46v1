// Crash note: when the game breaks, a bar offers the error text to paste on Discord. Once per visit; nothing is sent.
// Loads first and uses no other game file, so it still works when one of them is what broke.
(() => {
  let shown = false;
  const where = s => (String(s || '').match(/[\w.-]+\.(?:js|html):\d+/) || ['unknown line'])[0];
  addEventListener('error', e => {
    // Browser extensions and the harmless ResizeObserver notice are not game crashes.
    if (!(e.filename || '').startsWith(location.origin) || /^ResizeObserver/.test(e.message)) return;
    show(e.message, where(e.filename.split(/[?#]/)[0].replace(/\/$/, '/index.html') + ':' + e.lineno));
  });
  addEventListener('unhandledrejection', e => {
    // Code bugs only: being offline or blocked sound also lands here, and the game plays on.
    const r = e.reason;
    if (/^(Reference|Type|Range|Syntax)Error$/.test(r?.name) && !/fetch|network|load failed/i.test(r.message)) show(r.name + ': ' + r.message, where(r.stack));
  });

  function show(msg, at) {
    if (shown) return;
    shown = true;
    let v = 'unknown';
    try { v = VER; } catch {}  // game.js may be the file that broke
    const text = `Park Job crash note\nError: ${msg}\nWhere: ${at}\nVersion: ${v}\nDevice: ${navigator.userAgent}`;
    const bar = document.createElement('div');
    bar.id = 'crashbar';
    bar.setAttribute('role', 'alert');
    bar.innerHTML = `<style>#crashbar{position:fixed;z-index:9999;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top));width:min(360px,calc(100vw - 20px));padding:12px;background:#f2e6cf;color:#2b2b2b;border:3px solid #2b2b2b;border-radius:12px;text-align:center}
#crashbar p{margin:0 0 10px}#crashbar button{min-height:44px;padding:8px 16px;margin:0 4px}#crashbar textarea{width:100%;margin-top:10px;font:14px/1.4 monospace;-webkit-user-select:text;user-select:text}</style>
<p><b>Something broke.</b> <span>Copy the error and paste it on our Discord.</span></p><button>Copy error</button><button>Close</button>`;
    // Keep taps and keys on the bar away from the throw controls behind it.
    for (const t of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'keydown', 'keyup']) bar.addEventListener(t, e => e.stopPropagation());
    const [copy, close] = bar.querySelectorAll('button'), say = bar.querySelector('span');
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(text); say.textContent = 'Copied. Paste it on Discord.'; }
      catch {
        say.textContent = 'Copy the words in the box.';
        let b = bar.querySelector('textarea');
        if (!b) { b = document.createElement('textarea'); b.readOnly = true; b.rows = 6; b.value = text; b.setAttribute('aria-label', 'Error text'); bar.append(b); }
        b.select();
      }
    };
    close.onclick = () => bar.remove();
    document.body.append(bar);
  }
})();
