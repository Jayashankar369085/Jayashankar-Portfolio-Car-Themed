/* =============================================================
   POINTER
   Default: a difference-blend crosshair whose centre is the exact
   hotspot, with a mono coordinate readout and corner brackets that
   lock onto whatever control is under it.
   Optional: six car pointers that turn to face the direction of
   travel. Choice persists in localStorage.
   ============================================================= */

/* new key: earlier builds shipped the old ring as the remembered default */
const STORAGE_KEY = 'jp-cursor-v3';
const CROSSHAIR = 'crosshair';
const TEXT_SEL = 'input, textarea, select, [contenteditable="true"]';
const LOCK_SEL = [
  ['.case', 'Open case'],
  ['.mini', 'Live demo'],
  ['.hx', 'Highlights'],
  ['.filter', 'Filter'],
  ['[role="tab"]', 'Switch view'],
  ['.free__market', 'Open ↗'],
  ['a[target="_blank"]', 'Open ↗'],
  ['a[href^="mailto:"]', 'Email'],
  ['a[href$=".pdf"]', 'Download'],
  ['#copyEmail', 'Copy'],
  ['.topbar__brand', 'Top'],
  ['a[href^="#"]', 'Jump'],
  ['a[href]', 'Open'],
  ['button', 'Select'],
  ['summary', 'Expand'],
  ['label', 'Select']
];

const ART = {
  thar: `<svg viewBox="0 0 40 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="10" width="7" height="13" rx="2.5" fill="#0d0d0d"/><rect x="31" y="10" width="7" height="13" rx="2.5" fill="#0d0d0d"/>
    <rect x="2" y="41" width="7" height="13" rx="2.5" fill="#0d0d0d"/><rect x="31" y="41" width="7" height="13" rx="2.5" fill="#0d0d0d"/>
    <rect x="7" y="3" width="26" height="57" rx="5" fill="#d9531e"/><rect x="10" y="5" width="20" height="17" rx="3" fill="#ec6a33"/>
    <path d="M10 24h20l-2 8H12z" fill="#13222e"/><rect x="10" y="33" width="20" height="17" rx="2" fill="#b8431a"/>
    <path d="M13 36v11M17 36v11M23 36v11M27 36v11" stroke="#7d2c0f" stroke-width="1.2"/>
    <rect x="12" y="51" width="16" height="5" rx="1.5" fill="#13222e"/>
    <circle cx="13" cy="4.5" r="2.4" fill="#fff4b8"/><circle cx="27" cy="4.5" r="2.4" fill="#fff4b8"/>
    <rect x="9" y="58" width="5" height="2.5" rx="1" fill="#ff2a2a"/><rect x="26" y="58" width="5" height="2.5" rx="1" fill="#ff2a2a"/>
  </svg>`,
  fortuner: `<svg viewBox="0 0 40 66" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="10" width="6" height="13" rx="2.5" fill="#0d0d0d"/><rect x="31" y="10" width="6" height="13" rx="2.5" fill="#0d0d0d"/>
    <rect x="3" y="43" width="6" height="13" rx="2.5" fill="#0d0d0d"/><rect x="31" y="43" width="6" height="13" rx="2.5" fill="#0d0d0d"/>
    <path d="M20 2c8 0 13 4 13 12v40c0 6-5 10-13 10S7 60 7 54V14C7 6 12 2 20 2z" fill="#f2f4f7"/>
    <path d="M20 2c8 0 13 4 13 12v6H7v-6C7 6 12 2 20 2z" fill="#dfe3e8"/>
    <path d="M10 24h20l-2.5 9h-15z" fill="#1a2733"/><rect x="10" y="34" width="20" height="18" rx="3" fill="#cfd5dc"/>
    <path d="M12 36v14M28 36v14" stroke="#8b949e" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="12" y="53" width="16" height="5" rx="2" fill="#1a2733"/>
    <path d="M9 7l5 1.5-1 3-5-1z" fill="#fff6c9"/><path d="M31 7l-5 1.5 1 3 5-1z" fill="#fff6c9"/>
    <rect x="9" y="62" width="6" height="2.4" rx="1" fill="#ff2a2a"/><rect x="25" y="62" width="6" height="2.4" rx="1" fill="#ff2a2a"/>
  </svg>`,
  defender: `<svg viewBox="0 0 40 72" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="12" width="7" height="13" rx="2.5" fill="#0d0d0d"/><rect x="31" y="12" width="7" height="13" rx="2.5" fill="#0d0d0d"/>
    <rect x="2" y="46" width="7" height="13" rx="2.5" fill="#0d0d0d"/><rect x="31" y="46" width="7" height="13" rx="2.5" fill="#0d0d0d"/>
    <rect x="7" y="3" width="26" height="60" rx="3.5" fill="#566b57"/><rect x="9.5" y="5" width="21" height="19" rx="2" fill="#6a806a"/>
    <path d="M14 11h12M14 14h12M14 17h12" stroke="#4a5d4b" stroke-width="1" stroke-linecap="round"/>
    <rect x="15" y="3.2" width="10" height="2" rx="1" fill="#1b1f1c"/>
    <circle cx="11.5" cy="6.5" r="2.7" fill="#fff4b8" stroke="#1b1f1c"/><circle cx="28.5" cy="6.5" r="2.7" fill="#fff4b8" stroke="#1b1f1c"/>
    <path d="M11 26h18l-1.5 6h-15z" fill="#13222e"/><rect x="10" y="33" width="20" height="26" rx="2" fill="#dfe3dc"/>
    <path d="M12 34v24M28 34v24" stroke="#222" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M15 38h10M15 43h10M15 48h10M15 53h10" stroke="#b9beb6" stroke-width="1" stroke-linecap="round"/>
    <rect x="7" y="54" width="2.6" height="8" rx="1" fill="#ff2a2a"/><rect x="30.4" y="54" width="2.6" height="8" rx="1" fill="#ff2a2a"/>
    <circle cx="20" cy="67" r="5" fill="#141414"/><circle cx="20" cy="67" r="2.6" fill="#3a3f3b"/>
  </svg>`,
  lamborghini: `<svg viewBox="0 0 44 72" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="11" width="8" height="14" rx="3" fill="#0b0b0b"/><rect x="35" y="11" width="8" height="14" rx="3" fill="#0b0b0b"/>
    <rect x="0.5" y="44" width="9.5" height="16" rx="3" fill="#0b0b0b"/><rect x="34" y="44" width="9.5" height="16" rx="3" fill="#0b0b0b"/>
    <path d="M22 1L29 4L34 12L36 27L35 44L37.5 58L33 70H11L6.5 58L9 44L8 27L10 12L15 4Z" fill="#d6001c"/>
    <path d="M22 2L15 5L11 13L10 26H22Z" fill="#ee1b34"/><path d="M22 2V26" stroke="#8f0013"/>
    <path d="M15.5 6L22 12L28.5 6" fill="none" stroke="#8f0013" stroke-linejoin="round"/>
    <path d="M10.5 9L19 11.5L18.2 13.4L11.6 12.2Z" fill="#0c0c0d"/><path d="M33.5 9L25 11.5L25.8 13.4L32.4 12.2Z" fill="#0c0c0d"/>
    <path d="M12 10.4L18 12.1" stroke="#fff" stroke-linecap="round"/><path d="M32 10.4L26 12.1" stroke="#fff" stroke-linecap="round"/>
    <path d="M17 2.5L22 0.8L27 2.5L22 3.6Z" fill="#111"/>
    <path d="M14.5 27H29.5L32 35L28.5 45H15.5L12 35Z" fill="#12171c"/><path d="M17 29.5H27L28.5 35L26.5 41H17.5L15.5 35Z" fill="#1f2a33"/>
    <path d="M8.2 37L12.5 40L9.2 47Z" fill="#0c0c0d"/><path d="M35.8 37L31.5 40L34.8 47Z" fill="#0c0c0d"/>
    <path d="M15.5 48H28.5L31 61H13Z" fill="#0f0f10"/>
    <path d="M16.5 51.5H27.5M15.8 55H28.2M15 58.5H29" stroke="#d6001c" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M9.5 64L15 64L16 67L11 67.6Z" fill="#ff2a2a"/><path d="M34.5 64L29 64L28 67L33 67.6Z" fill="#ff2a2a"/>
    <path d="M15 67.5H29L27.5 70H16.5Z" fill="#0c0c0d"/>
  </svg>`,
  wheel: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="22" fill="#141414"/><circle cx="24" cy="24" r="22" fill="none" stroke="#2c2c2c" stroke-width="2" stroke-dasharray="3 3"/>
    <circle cx="24" cy="24" r="15" fill="#c9ced6"/>
    <g stroke="#5d6570" stroke-width="3" stroke-linecap="round"><path d="M24 24L24 10M24 24L36.1 17M24 24L36.1 31M24 24L24 38M24 24L11.9 31M24 24L11.9 17"/></g>
    <circle cx="24" cy="24" r="15" fill="none" stroke="#e8ebef" stroke-width="1.5"/>
    <circle cx="24" cy="24" r="4.5" fill="#d93a2b"/><circle cx="24" cy="24" r="1.6" fill="#fff"/>
  </svg>`,
  headlight: `<svg viewBox="0 0 80 110" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="cc-beam" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#fff6c9" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/>
    </linearGradient></defs>
    <path d="M40 88L6 4Q40-6 74 4z" fill="url(#cc-beam)"/>
    <circle cx="40" cy="92" r="9" fill="#fff9de"/><circle cx="40" cy="92" r="5" fill="#fff"/>
    <circle cx="40" cy="92" r="13" fill="none" stroke="#fff6c9" stroke-opacity=".45" stroke-width="2"/>
  </svg>`
};

const CARS = [
  { id: 'thar', name: 'Thar', mode: 'heading', w: 30, h: 48 },
  { id: 'fortuner', name: 'Fortuner', mode: 'heading', w: 30, h: 50 },
  { id: 'defender', name: 'Defender', mode: 'heading', w: 30, h: 54 },
  { id: 'lamborghini', name: 'Lamborghini', mode: 'heading', w: 32, h: 52 },
  { id: 'wheel', name: 'Wheel', mode: 'spin', w: 38, h: 38 },
  { id: 'headlight', name: 'Headlight', mode: 'heading', w: 64, h: 88, glow: true }
];

const byId = (id) => CARS.find((car) => car.id === id) || null;
const shortest = (a, b) => ((b - a + 540) % 360) - 180;

const X_GLYPH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
  <path d="M9 12H3M21 12h-6M12 9V3M12 21v-6"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>
</svg>`;

const CAR_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 14l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 9l2 5v4h-3"/>
  <path d="M6 18H3v-4h18"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/>
</svg>`;

export function initCursor() {
  const fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (!fine) return;

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const forced = window.matchMedia && window.matchMedia('(forced-colors: active)').matches;
  if (forced) return;

  /* ---------------- crosshair + lock frame ---------------- */
  const cur = document.createElement('div');
  cur.className = 'xcur';
  cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML =
    '<svg class="xcur__x" viewBox="-14 -14 28 28" focusable="false" aria-hidden="true">' +
      '<path d="M-11 0H-4M4 0H11M0-11V-4M0 4V11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>' +
      '<circle r="1.3" fill="currentColor"/>' +
    '</svg>' +
    '<span class="xcur__read mono"></span>';
  const box = document.createElement('div');
  box.className = 'xlock';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<i></i><i></i><i></i><i></i><b class="mono"></b>';
  document.body.append(box, cur);

  const read = cur.querySelector('.xcur__read');
  const tag = box.querySelector('b');
  const pad = 6;
  let lock = null;
  let lx = 0;
  let ly = 0;
  let shown = false;

  function lockFor(el) {
    if (!(el instanceof Element)) return null;
    if (el.closest(TEXT_SEL)) return null;
    const active = el.closest('a, button, [role="tab"], summary, label, [data-cursor]');
    const base = active || el;
    const tagged = base.closest('[data-cursor]');
    if (tagged) return { target: tagged, label: tagged.dataset.cursor || 'Open' };
    for (let i = 0; i < LOCK_SEL.length; i += 1) {
      const found = base.closest(LOCK_SEL[i][0]);
      if (!found) continue;
      const rect = found.getBoundingClientRect();
      if (rect.width > innerWidth * 0.92 && rect.height > innerHeight * 0.92) continue;
      return { target: found, label: LOCK_SEL[i][1] };
    }
    return null;
  }

  function placeBox() {
    if (!lock) return;
    const r = lock.target.getBoundingClientRect();
    box.style.left = Math.round(r.left - pad) + 'px';
    box.style.top = Math.round(r.top - pad) + 'px';
    box.style.width = Math.round(r.width + pad * 2) + 'px';
    box.style.height = Math.round(r.height + pad * 2) + 'px';
  }

  function show() {
    if (shown) return;
    shown = true;
    cur.classList.add('is-on');
  }

  function hide() {
    shown = false;
    lock = null;
    cur.classList.remove('is-on', 'is-hot', 'is-lock', 'is-press');
    box.classList.remove('is-on');
  }

  function update(target, cx, cy) {
    if (style !== CROSSHAIR) return;
    if (target instanceof Element && target.closest(TEXT_SEL)) { hide(); return; }
    show();
    cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
    const found = lockFor(target);
    const hot = target instanceof Element && Boolean(target.closest('a[href], button, [role="tab"], summary, label'));
    cur.classList.toggle('is-hot', hot && !found);
    if (found) {
      lock = found;
      tag.dataset.label = found.label;
      box.classList.add('is-on');
      cur.classList.add('is-lock');
      placeBox();
    } else {
      lock = null;
      box.classList.remove('is-on');
      cur.classList.remove('is-lock');
      read.dataset.v = 'x ' + String(Math.round(cx + scrollX)).padStart(4, '0') +
        '   y ' + String(Math.round(cy + scrollY)).padStart(4, '0');
    }
  }

  let reseat = 0;
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    lx = event.clientX;
    ly = event.clientY;
    update(event.target, lx, ly);
  }, { passive: true });

  window.addEventListener('pointerdown', (event) => {
    if (style === CROSSHAIR && event.pointerType !== 'touch') cur.classList.add('is-press');
  }, { passive: true });
  window.addEventListener('pointerup', () => cur.classList.remove('is-press'), { passive: true });

  /* wheel / keyboard scrolling slides the page under a still mouse:
     re-read what is beneath it so brackets stay glued to their target */
  window.addEventListener('scroll', () => {
    if (style !== CROSSHAIR || !shown) return;
    placeBox();
    if (reseat) return;
    reseat = window.requestAnimationFrame(() => {
      reseat = 0;
      if (style !== CROSSHAIR || !shown) return;
      update(document.elementFromPoint(lx, ly), lx, ly);
    });
  }, { passive: true });
  window.addEventListener('resize', () => { if (lock) placeBox(); }, { passive: true });

  const MODS = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'];
  window.addEventListener('keydown', (event) => {
    if (MODS.indexOf(event.key) === -1) hide();
  });
  window.addEventListener('blur', hide);
  root.addEventListener('mouseleave', hide);
  document.addEventListener('pointerleave', hide);

  /* ---------------- optional car pointers ---------------- */
  const layer = document.createElement('div');
  layer.className = 'car-cursor';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<div class="car-cursor__inner"></div>';
  document.body.appendChild(layer);
  const inner = layer.firstElementChild;

  let style = CROSSHAIR;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === CROSSHAIR || byId(saved)) style = saved;
  } catch (err) { /* private mode */ }

  /* ---------------- picker ---------------- */
  const picker = document.createElement('div');
  picker.className = 'car-picker';
  picker.innerHTML = `
    <button class="car-picker__toggle" type="button" aria-label="Choose a pointer" aria-expanded="false">${CAR_ICON}</button>
    <div class="car-picker__panel" role="dialog" aria-label="Pointer style">
      <p class="car-picker__title mono">Pointer</p>
      <div class="car-picker__grid">
        <button type="button" class="car-picker__opt" data-pointer="${CROSSHAIR}">
          <span class="car-picker__prev car-picker__prev--x">${X_GLYPH}</span><span>Crosshair</span>
        </button>
        ${CARS.map((car) => `
          <button type="button" class="car-picker__opt" data-pointer="${car.id}">
            <span class="car-picker__prev">${ART[car.id]}</span><span>${car.name}</span>
          </button>`).join('')}
      </div>
      <p class="car-picker__hint mono">Saved on this device</p>
    </div>`;
  document.body.appendChild(picker);

  const toggle = picker.querySelector('.car-picker__toggle');

  function paintPicker() {
    const car = byId(style);
    toggle.innerHTML = car ? ART[car.id] : X_GLYPH;
    toggle.classList.toggle('car-picker__toggle--car', Boolean(car));
    picker.querySelectorAll('[data-pointer]').forEach((button) => {
      const on = button.dataset.pointer === style;
      button.classList.toggle('is-active', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function setStyle(next) {
    style = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch (err) { /* ignore */ }
    const car = byId(next);
    root.classList.toggle('car-mode', Boolean(car));
    root.classList.toggle('x-mode', !car);

    if (car) {
      hide();
      layer.style.width = car.w + 'px';
      layer.style.height = car.h + 'px';
      layer.style.marginLeft = (-car.w / 2) + 'px';
      layer.style.marginTop = (car.glow ? -car.h * 0.84 : -car.h / 2) + 'px';
      inner.style.transformOrigin = car.glow ? '50% 84%' : '50% 50%';
      layer.classList.toggle('car-cursor--glow', Boolean(car.glow));
      inner.innerHTML = ART[car.id];
    } else {
      layer.classList.remove('is-on', 'is-out');
      inner.innerHTML = '';
    }
    paintPicker();
  }

  picker.addEventListener('click', (event) => {
    const opt = event.target.closest('[data-pointer]');
    if (opt) { setStyle(opt.dataset.pointer); return; }
    if (event.target.closest('.car-picker__toggle')) {
      const open = picker.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (!picker.classList.contains('is-open')) return;
    if (!picker.contains(event.target)) {
      picker.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && picker.classList.contains('is-open')) {
      picker.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------------- car motion ---------------- */
  const m = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2, px: 0, py: 0, rot: 0, targetRot: 0, spin: 0, scale: 1, hover: false, down: false, seen: false };

  window.addEventListener('pointermove', (event) => {
    m.tx = event.clientX;
    m.ty = event.clientY;
    if (!m.seen) {
      m.seen = true;
      m.x = m.tx;
      m.y = m.ty;
      layer.classList.add('is-on');
    }
    m.hover = Boolean(event.target && event.target.closest && event.target.closest('a,button,input,select,textarea,label,summary,[role="button"],[data-cursor]'));
  }, { passive: true });

  window.addEventListener('pointerdown', () => { m.down = true; });
  window.addEventListener('pointerup', () => { m.down = false; });
  document.addEventListener('pointerleave', () => layer.classList.add('is-out'));
  document.addEventListener('pointerenter', () => layer.classList.remove('is-out'));

  setStyle(style);

  function frame() {
    window.requestAnimationFrame(frame);
    const car = byId(style);
    if (!car) return;

    /* nothing to do while parked: skip the read + paint entirely */
    const resting = Math.abs(m.tx - m.x) < 0.04 && Math.abs(m.ty - m.y) < 0.04 && !m.down && Math.abs(m.scale - (m.hover ? 1.28 : 1)) < 0.002;
    if (resting && car.mode !== 'spin') return;

    const ease = reduced ? 1 : 0.32;
    m.x += (m.tx - m.x) * ease;
    m.y += (m.ty - m.y) * ease;

    const vx = m.x - m.px;
    const vy = m.y - m.py;
    m.px = m.x;
    m.py = m.y;
    const speed = Math.sqrt(vx * vx + vy * vy);

    if (car.mode === 'spin') {
      m.spin += Math.min(speed, 60) * 3.2 + (reduced ? 0 : 0.55);
      m.rot = m.spin;
    } else {
      if (speed > 0.8) m.targetRot = (Math.atan2(vy, vx) * 180) / Math.PI + 90;
      m.rot += shortest(m.rot, m.targetRot) * (reduced ? 1 : 0.16);
    }

    const target = m.down ? 0.86 : m.hover ? 1.28 : 1;
    m.scale += (target - m.scale) * 0.2;

    layer.style.transform = 'translate3d(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px,0)';
    inner.style.transform = 'rotate(' + m.rot.toFixed(2) + 'deg) scale(' + m.scale.toFixed(3) + ')';
  }

  window.requestAnimationFrame(frame);
}
