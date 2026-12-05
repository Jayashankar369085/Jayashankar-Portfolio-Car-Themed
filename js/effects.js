/* =============================================================
   MOTION LAYER — particle dust, 3D tilt, scroll hygiene,
   visitor counter. One canvas, one frame loop, zero libraries.
   Everything here bails out under prefers-reduced-motion and
   stops itself when there is nothing left to draw.
   ============================================================= */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------
   1 · PARTICLE CANVAS
   Fixed overlay, capped DPR, sleeps when the last particle dies.
   ------------------------------------------------------------- */
let canvas = null;
let ctx = null;
let particles = [];
let raf = 0;
let dpr = 1;
let width = 0;
let height = 0;

const PALETTE = ['#1f7ad4', '#6db4ff', '#e22718', '#f2efe9', '#8fa8c8'];

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.className = 'fx-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize, { passive: true });
}

function resize() {
  if (!canvas) return;
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

export function burst(x, y, options = {}) {
  if (reduced()) return;
  ensureCanvas();
  const {
    count = 18,
    spread = 220,
    size = [1, 3.4],
    life = [420, 1100],
    colors = PALETTE,
    gravity = 620,
    drag = 0.94,
    angle = null,
    arc = Math.PI * 2
  } = options;

  if (particles.length > 360) particles.splice(0, particles.length - 360);

  for (let i = 0; i < count; i += 1) {
    const theta = angle == null ? Math.random() * arc : angle + (Math.random() - 0.5) * arc;
    const speed = spread * (0.35 + Math.random() * 0.85);
    particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(theta) * speed,
      vy: Math.sin(theta) * speed,
      size: size[0] + Math.random() * (size[1] - size[0]),
      life: 0,
      max: life[0] + Math.random() * (life[1] - life[0]),
      color: colors[(Math.random() * colors.length) | 0],
      gravity,
      drag,
      spin: (Math.random() - 0.5) * 0.4,
      rot: Math.random() * Math.PI
    });
  }
  start();
}

function start() {
  if (raf) return;
  raf = window.requestAnimationFrame(tick);
}

function tick(now) {
  raf = 0;
  let t = now;
  if (!t) t = performance.now();
  const dt = Math.min(0.05, 1 / 60);
  ctx.clearRect(0, 0, width, height);

  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.life += dt * 1000;
    if (p.life >= p.max) { particles.splice(i, 1); continue; }
    p.vy += p.gravity * dt;
    p.vx *= p.drag;
    p.vy *= p.drag;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.spin;

    const left = 1 - p.life / p.max;
    ctx.save();
    ctx.globalAlpha = Math.max(0, left * left);
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.6);
    ctx.restore();
  }

  if (particles.length) raf = window.requestAnimationFrame(tick);
  else ctx.clearRect(0, 0, width, height);
}

/* a dust cloud along an element's bottom edge — used when a
   heading materialises, so the type reads as if it falls into place */
function disintegrate(el, amount = 26) {
  if (reduced() || !el) return;
  const rect = el.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight) return;
  const y = rect.top + rect.height * 0.72;
  burst(rect.left + rect.width * 0.16, y, {
    count: Math.round(amount * 0.5),
    spread: 90,
    size: [0.8, 2.2],
    life: [320, 780],
    gravity: -40,
    drag: 0.9,
    colors: ['#1f7ad4', '#6db4ff', '#f2efe9'],
    angle: -Math.PI / 2,
    arc: 1.1
  });
  burst(rect.left + rect.width * 0.5, y, {
    count: amount,
    spread: 150,
    size: [1, 2.8],
    life: [420, 1200],
    gravity: 180,
    angle: -Math.PI / 2,
    arc: 1.5
  });
}

/* -------------------------------------------------------------
   2 · SCROLL HYGIENE
   The visible tab has to stay at 60 fps: pause the video and the
   showroom when they leave, and drop the expensive hover
   transitions while the page is actually moving.
   ------------------------------------------------------------- */
function initScrollHygiene() {
  const root = document.documentElement;
  let timer = 0;
  let scrolling = false;

  window.addEventListener('scroll', () => {
    if (!scrolling) {
      scrolling = true;
      root.classList.add('is-scrolling');
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      scrolling = false;
      root.classList.remove('is-scrolling');
    }, 160);
  }, { passive: true });

  /* hero film: only decode frames while it is on screen */
  const video = document.getElementById('heroVideo');
  const media = document.querySelector('.hero__media');
  if (video && media && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const playing = video.play();
          if (playing && playing.catch) playing.catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { rootMargin: '10% 0px' });
    io.observe(media);
  }

  /* a stale hover transform pinned on a card after fast scrolling
     reads as a glitch — clear the inline tilt on scroll start */
  let cleared = false;
  window.addEventListener('scroll', () => {
    if (cleared) return;
    cleared = true;
    document.querySelectorAll('[data-tilt3d]').forEach((el) => el.style.removeProperty('--rx'));
    document.querySelectorAll('[data-tilt3d]').forEach((el) => el.style.removeProperty('--ry'));
  }, { passive: true, once: true });
}

/* -------------------------------------------------------------
   3 · 3D CARD TILT — one rAF, delegated, geometry cached
   ------------------------------------------------------------- */
function initTilt3D() {
  if (reduced() || !window.matchMedia('(pointer: fine)').matches) return;

  const cards = Array.from(document.querySelectorAll('[data-tilt3d]'));
  if (!cards.length) return;

  let active = null;
  let mx = 0;
  let my = 0;
  let queued = false;

  const paint = () => {
    queued = false;
    if (!active) return;
    const rx = (-my * 7).toFixed(2);
    const ry = (mx * 9).toFixed(2);
    active.style.setProperty('--rx', rx + 'deg');
    active.style.setProperty('--ry', ry + 'deg');
    active.style.setProperty('--mx', ((mx + 0.5) * 100).toFixed(1) + '%');
    active.style.setProperty('--my', ((my + 0.5) * 100).toFixed(1) + '%');
    active.style.setProperty('--tx', (mx * 6).toFixed(2) + 'px');
  };

  cards.forEach((card) => {
    card.addEventListener('pointerenter', () => {
      active = card;
      card.classList.add('is-tilting');
    });
    card.addEventListener('pointermove', (event) => {
      if (active !== card) active = card;
      const rect = card.getBoundingClientRect();
      mx = (event.clientX - rect.left) / rect.width - 0.5;
      my = (event.clientY - rect.top) / rect.height - 0.5;
      if (!queued) { queued = true; window.requestAnimationFrame(paint); }
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      if (active === card) active = null;
    });
  });
}

/* -------------------------------------------------------------
   4 · CLICK DUST + HEADING MATERIALISE
   ------------------------------------------------------------- */
function initDust() {
  if (reduced()) return;

  document.addEventListener('pointerdown', (event) => {
    const hit = event.target.closest('a, button, [data-dust]');
    if (!hit) return;
    burst(event.clientX, event.clientY, {
      count: 9,
      spread: 130,
      size: [1, 2.6],
      life: [260, 620],
      gravity: 420,
      drag: 0.9
    });
  }, { passive: true });

  if (!('IntersectionObserver' in window)) return;
  const seen = new WeakSet();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || seen.has(entry.target)) return;
      seen.add(entry.target);
      io.unobserve(entry.target);
      window.setTimeout(() => disintegrate(entry.target, 24), 120);
    });
  }, { threshold: 0.55 });

  document.querySelectorAll('.section__title, .contact__title, .garage__title').forEach((title) => io.observe(title));
}

/* -------------------------------------------------------------
   5 · AWARD — every click earns its own confetti
   ------------------------------------------------------------- */
function initAwardConfetti() {
  document.addEventListener('click', (event) => {
    const card = event.target.closest('#resultTimeline .tl--featured');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;

    /* every click earns a full burst: bigger pieces, wider spread,
       a longer fall and a second shockwave from the card centre */
    burst(x, y, {
      count: 150,
      spread: 640,
      size: [3.2, 10],
      life: [900, 2400],
      gravity: 820,
      drag: 0.96,
      colors: ['#1f7ad4', '#6db4ff', '#e22718', '#f2efe9', '#ffd166', '#7ef0b0']
    });
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, {
      count: 90,
      spread: 520,
      size: [2.6, 8],
      life: [800, 2000],
      gravity: 780,
      drag: 0.955,
      colors: ['#f2efe9', '#6db4ff', '#ffd166', '#e22718']
    });
    burst(x, y, {
      count: 40,
      spread: 260,
      size: [2, 4.5],
      life: [500, 1200],
      gravity: -180,
      drag: 0.9,
      colors: ['#f2efe9', '#6db4ff', '#ffd166']
    });

    const shell = card.querySelector('.confetti');
    if (shell) {
      card.classList.remove('is-cheered');
      void card.offsetWidth;
      card.classList.add('is-cheered');
      window.setTimeout(() => card.classList.remove('is-cheered'), 900);
    }
  });
}

/* -------------------------------------------------------------
   6 · VISITOR COUNTER
   One global total on countapi; a returning browser only reads.
   Geo comes from ipwho.is and is cached for a day.
   ------------------------------------------------------------- */
const COUNTER = 'https://countapi.mileshilliard.com/api/v1/';
const KEY = 'jayashankar-portfolio-visits';
const SEEN_KEY = 'jp-visitor-seen-v1';
const GEO_KEY = 'jp-visitor-geo-v1';

function store(key, value) {
  try { localStorage.setItem(key, value); } catch (err) { /* private mode */ }
}

function read(key) {
  try { return localStorage.getItem(key); } catch (err) { return null; }
}

async function json(url, ms = 6000) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), ms);
  try {
    const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!response.ok) throw new Error(String(response.status));
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

function countUp(el, target) {
  /* write the real number first: a background tab can pause rAF, and the
     badge must never be left showing a dash */
  el.textContent = String(target);
  el.classList.add('is-fresh');
  if (reduced() || document.visibilityState !== 'visible') return;

  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 900);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(target * eased));
    if (t < 1) window.requestAnimationFrame(step);
    else el.textContent = String(target);
  };
  window.requestAnimationFrame(step);
  window.setTimeout(() => { el.textContent = String(target); }, 1200);
}

function cookieSeen() {
  return /(?:^|;\s*)jp_visit=1/.test(document.cookie);
}

function markSeen() {
  store(SEEN_KEY, String(Date.now()));
  document.cookie = 'jp_visit=1; max-age=31536000; path=/; SameSite=Lax';
}

async function visitorCount() {
  const seen = read(SEEN_KEY) || cookieSeen();
  const mode = seen ? 'get' : 'hit';
  /* mark before the request: a reload during the call must not count
     the same browser twice */
  if (!seen) markSeen();
  try {
    const data = await json(COUNTER + mode + '/' + KEY);
    const value = Number(data && data.value);
    return Number.isFinite(value) ? value : null;
  } catch (err) {
    return null;
  }
}

async function visitorGeo() {
  const saved = read(GEO_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.at && Date.now() - parsed.at < 86400000) return parsed;
    } catch (err) { /* rebuild below */ }
  }
  let geo = null;
  try {
    const data = await json('https://ipwho.is/', 5000);
    if (data && data.success !== false) {
      geo = {
        city: data.city || '',
        region: data.region || '',
        country: data.country || '',
        code: data.country_code || '',
        at: Date.now()
      };
    }
  } catch (err) { /* fall through to the country-only service */ }

  if (!geo) {
    try {
      const data = await json('https://api.country.is/', 5000);
      if (data && data.country) {
        geo = { city: '', region: '', country: '', code: data.country, at: Date.now() };
      }
    } catch (err) { return null; }
  }

  if (geo) store(GEO_KEY, JSON.stringify(geo));
  return geo;
}

function initVisitors() {
  const badge = document.getElementById('visitorBadge');
  if (!badge) return;
  const totalEl = badge.querySelector('[data-visit-total]');
  const whoEl = badge.querySelector('[data-visit-who]');

  Promise.all([visitorCount(), visitorGeo()]).then(([total, geo]) => {
    if (Number.isFinite(total) && totalEl) {
      countUp(totalEl, total);
      badge.hidden = false;
      badge.classList.add('is-on');
    }
    if (geo && whoEl) {
      const code = geo.code || '';
      const flag = /^[A-Za-z]{2}$/.test(code)
        ? String.fromCodePoint(...[...code.toUpperCase()].map((char) => 127397 + char.charCodeAt(0)))
        : '';
      const place = geo.city
        ? [geo.city, code || geo.country].filter(Boolean).join(', ')
        : [flag, geo.country || code].filter(Boolean).join(' ');
      if (place) {
        whoEl.textContent = place;
        whoEl.hidden = false;
      }
    }
  });
}

/* -------------------------------------------------------------
   7 · SECTION ENTRY — the shell below each heading lifts in
   ------------------------------------------------------------- */
function initSectionLift() {
  if (!('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll('.section__head, .free__grid, .hx-grid, .timeline');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-entered');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach((el) => io.observe(el));
}

/* -------------------------------------------------------------
   8 · REVEAL FAILSAFE
   IntersectionObserver only delivers on a painted frame. If that
   never happens (background tab, throttled browser), headings would
   stay at opacity 0 forever. This sweep is the safety net: it only
   touches elements that are already inside the viewport.
   ------------------------------------------------------------- */
function initRevealFallback() {
  let queued = false;

  const sweep = () => {
    queued = false;
    const limit = window.innerHeight * 0.94;
    document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < limit && rect.bottom > 0) el.classList.add('is-revealed');
    });
    document.querySelectorAll('.section__head:not(.is-entered)').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < limit && rect.bottom > 0) el.classList.add('is-entered');
    });
  };

  const schedule = () => {
    if (queued) return;
    queued = true;
    window.setTimeout(sweep, 120);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.setTimeout(sweep, 1200);

  /* some environments (occluded tab, throttled browser) never dispatch
     scroll events or frames. A slow poll keeps the page readable and
     stops itself as soon as every reveal target has been handled. */
  let ticks = 0;
  const poll = window.setInterval(() => {
    sweep();
    ticks += 1;
    if (ticks > 30 || !document.querySelector('[data-reveal]:not(.is-revealed)')) {
      window.clearInterval(poll);
    }
  }, 1500);
}

export function initEffects() {
  initScrollHygiene();
  initTilt3D();
  initDust();
  initAwardConfetti();
  initVisitors();
  initSectionLift();
  initRevealFallback();
}
