/* Tweaks panel — vanilla JS, host protocol per Tweaks contract.
   Reads defaults from window.TWEAK_DEFAULTS (defined inline in the HTML). */
(function () {
  'use strict';

  const OPTIONS = {
    theme: [
      { v: 'umber', label: 'Umber', sw: '#261e17' },
      { v: 'olive', label: 'Olive', sw: '#23251a' },
      { v: 'sand', label: 'Sand', sw: '#ece3d2' }
    ],
    accent: [
      { v: 'terracotta', label: 'Terracotta', sw: '#cd7a52' },
      { v: 'olive', label: 'Olive', sw: '#a8ad6e' },
      { v: 'sand', label: 'Sand', sw: '#d3a874' }
    ],
    hero: [
      { v: 'masthead', label: 'Masthead' },
      { v: 'split', label: 'Split' },
      { v: 'stack', label: 'Stack' }
    ],
    type: [
      { v: 'gloock', label: 'Gloock' },
      { v: 'young', label: 'Young Serif' },
      { v: 'instr', label: 'Instrument' }
    ],
    density: [
      { v: 'comfortable', label: 'Comfortable' },
      { v: 'compact', label: 'Compact' }
    ]
  };
  const LABELS = { theme: 'Theme', accent: 'Accent', hero: 'Hero layout', type: 'Type pairing', density: 'Density' };

  const state = Object.assign({}, window.TWEAK_DEFAULTS);

  function apply() {
    const r = document.documentElement;
    r.setAttribute('data-theme', state.theme);
    r.setAttribute('data-accent', state.accent);
    r.setAttribute('data-hero', state.hero);
    r.setAttribute('data-type', state.type);
    r.setAttribute('data-density', state.density);
  }

  function set(key, value) {
    state[key] = value;
    apply();
    try {
      const edits = {};
      edits[key] = value;
      window.parent.postMessage({ type: '__edit_mode_set_keys', edits: edits }, '*');
    } catch (e) { /* standalone */ }
    render();
  }

  /* ── panel UI ── */
  let panel = null;

  function render() {
    if (!panel) return;
    panel.querySelectorAll('[data-tw-key]').forEach(function (btn) {
      const on = state[btn.dataset.twKey] === btn.dataset.twVal;
      btn.classList.toggle('on', on);
    });
  }

  function build() {
    if (panel) return panel;
    panel = document.createElement('div');
    panel.id = 'tweaks-panel';
    panel.innerHTML =
      '<style>' +
      '#tweaks-panel{position:fixed;right:14px;bottom:14px;z-index:999;width:228px;' +
      'background:var(--glass);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);' +
      'border:1px solid var(--line-hi);color:var(--ink);font-family:var(--body);' +
      'box-shadow:0 12px 40px rgba(0,0,0,0.35);}' +
      '#tweaks-panel .tw-hd{display:flex;justify-content:space-between;align-items:center;' +
      'padding:0.7rem 0.9rem;border-bottom:1px solid var(--line);cursor:grab;}' +
      '#tweaks-panel .tw-hd span{font-family:var(--mono);font-size:0.58rem;letter-spacing:0.18em;text-transform:uppercase;}' +
      '#tweaks-panel .tw-x{background:none;border:none;color:var(--muted);cursor:pointer;font-size:0.85rem;line-height:1;padding:2px 4px;}' +
      '#tweaks-panel .tw-x:hover{color:var(--ink);}' +
      '#tweaks-panel .tw-bd{padding:0.8rem 0.9rem 1rem;display:flex;flex-direction:column;gap:0.85rem;max-height:60vh;overflow-y:auto;}' +
      '#tweaks-panel .tw-l{font-family:var(--mono);font-size:0.5rem;letter-spacing:0.16em;text-transform:uppercase;color:var(--muted);margin-bottom:0.35rem;}' +
      '#tweaks-panel .tw-row{display:flex;flex-wrap:wrap;gap:0.3rem;}' +
      '#tweaks-panel .tw-b{font-family:var(--mono);font-size:0.52rem;letter-spacing:0.08em;padding:0.38rem 0.55rem;' +
      'background:none;border:1px solid var(--line-hi);color:var(--muted);cursor:pointer;display:inline-flex;align-items:center;gap:0.4rem;}' +
      '#tweaks-panel .tw-b:hover{color:var(--ink);}' +
      '#tweaks-panel .tw-b.on{border-color:var(--accent);color:var(--accent);background:var(--accent-dim);}' +
      '#tweaks-panel .tw-sw{width:10px;height:10px;border-radius:50%;border:1px solid rgba(128,128,128,0.45);display:inline-block;}' +
      '</style>' +
      '<div class="tw-hd"><span>Tweaks</span><button class="tw-x" aria-label="Close">✕</button></div>' +
      '<div class="tw-bd"></div>';

    const bd = panel.querySelector('.tw-bd');
    Object.keys(OPTIONS).forEach(function (key) {
      const grp = document.createElement('div');
      const lbl = document.createElement('div');
      lbl.className = 'tw-l';
      lbl.textContent = LABELS[key];
      const row = document.createElement('div');
      row.className = 'tw-row';
      OPTIONS[key].forEach(function (opt) {
        const b = document.createElement('button');
        b.className = 'tw-b';
        b.dataset.twKey = key;
        b.dataset.twVal = opt.v;
        if (opt.sw) {
          const sw = document.createElement('span');
          sw.className = 'tw-sw';
          sw.style.background = opt.sw;
          b.appendChild(sw);
        }
        b.appendChild(document.createTextNode(opt.label));
        b.addEventListener('click', function () { set(key, opt.v); });
        row.appendChild(b);
      });
      grp.appendChild(lbl);
      grp.appendChild(row);
      bd.appendChild(grp);
    });

    panel.querySelector('.tw-x').addEventListener('click', function () {
      hide();
      try { window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*'); } catch (e) {}
    });

    /* drag by header */
    const hd = panel.querySelector('.tw-hd');
    let drag = null;
    hd.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.tw-x')) return;
      const r = panel.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      hd.setPointerCapture(e.pointerId);
    });
    hd.addEventListener('pointermove', function (e) {
      if (!drag) return;
      panel.style.left = Math.max(4, Math.min(window.innerWidth - 232, e.clientX - drag.dx)) + 'px';
      panel.style.top = Math.max(4, Math.min(window.innerHeight - 60, e.clientY - drag.dy)) + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    });
    hd.addEventListener('pointerup', function () { drag = null; });

    document.body.appendChild(panel);
    return panel;
  }

  function show() { build(); panel.style.display = 'block'; render(); }
  function hide() { if (panel) panel.style.display = 'none'; }

  /* ── host protocol: listener BEFORE announcing availability ── */
  window.addEventListener('message', function (e) {
    if (!e.data || typeof e.data !== 'object') return;
    if (e.data.type === '__activate_edit_mode') show();
    if (e.data.type === '__deactivate_edit_mode') hide();
  });

  apply();
  try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch (e) {}
})();
