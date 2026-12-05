/* =============================================================
   INTERACTIVE PROJECT PREVIEWS — v2
   Three self-contained miniature applications rendered inside the
   featured project cards. Every demonstration runs on its own as
   soon as the card is visible, pauses when it scrolls away and can
   be paused by the visitor.

   These are deliberate simulations. No AI service, camera, network
   call or backend is contacted from here. Each interface says so.
   ============================================================= */

export const MINI_SLUGS = ['intervue', 'mediassist', 'gesture'];

export function hasMini(slug) {
  return MINI_SLUGS.includes(slug);
}

const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------
   Sequencer — one timer per demonstration, no animation frames
   ------------------------------------------------------------- */
function createSequencer(steps) {
  let index = 0;
  let timer = 0;
  let paused = false;
  let running = false;

  const clear = () => {
    if (timer) { window.clearTimeout(timer); timer = 0; }
  };

  function run() {
    if (!running || paused) return;
    clear();
    const step = steps[index];
    if (step && typeof step.run === 'function') step.run();
    const hold = step && step.hold != null ? step.hold : 1400;
    index = (index + 1) % steps.length;
    timer = window.setTimeout(run, hold);
  }

  return {
    start() {
      if (running) return;
      running = true;
      index = 0;
      run();
    },
    restart() {
      clear();
      running = true;
      paused = false;
      index = 0;
      run();
    },
    pause() {
      if (!running || paused) return;
      paused = true;
      clear();
    },
    resume() {
      if (!running || !paused) return;
      paused = false;
      run();
    },
    stop() {
      clear();
      running = false;
      paused = false;
      index = 0;
    },
    get isPaused() { return paused; },
    get isRunning() { return running; }
  };
}

/* observers must be retained: a target does not keep its IntersectionObserver
   alive, and a collected observer silently never fires */
const LIVE_OBSERVERS = new Set();

function watch(el, onShow, onHide) {
  if (!('IntersectionObserver' in window)) { onShow(); return null; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) onShow();
      else onHide();
    });
  }, { threshold: 0.2 });
  io.observe(el);
  LIVE_OBSERVERS.add(io);
  return io;
}

function scrollBubble(log) {
  if (!log) return;
  log.scrollTop = log.scrollHeight;
}

/* -------------------------------------------------------------
   InterVue AI — simulated voice interview
   ------------------------------------------------------------- */
const IV_SCRIPT = [
  {
    q: 'Walk me through a project you shipped. What problem did it solve, and what did you own?',
    a: 'MediAssist — a Flutter health app. I led a four-person team, built the reminder module and wired the FastAPI symptom model into the client.',
    ack: 'Good structure. Specific contribution, clear ownership.',
    score: 88
  },
  {
    q: 'A list renders 10,000 rows and the page stutters. How do you diagnose it?',
    a: 'Profile first. If the cost is paint, virtualise the list; if it is render, memoise the rows and split state so the parent stops re-rendering.',
    ack: 'That is the right order — measure before optimising.',
    score: 92
  },
  {
    q: 'Tell me about a bug that changed how you build software.',
    a: 'A race between Firebase auth state and my first Firestore read. Now every screen waits on an explicit auth-ready promise instead of assuming it.',
    ack: 'Nice. You named the root cause and the habit you kept.',
    score: 84
  }
];

function robotSvg() {
  return `
    <svg class="iv__bot" viewBox="0 0 120 136" role="img" aria-label="Animated AI interviewer avatar">
      <defs>
        <linearGradient id="ivShell" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#4a5160"/>
          <stop offset=".48" stop-color="#20242c"/>
          <stop offset="1" stop-color="#0d1015"/>
        </linearGradient>
        <linearGradient id="ivVisor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#123246"/>
          <stop offset="1" stop-color="#060d13"/>
        </linearGradient>
        <radialGradient id="ivGlow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#ff6a2b" stop-opacity=".55"/>
          <stop offset="1" stop-color="#ff6a2b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse class="iv__aura" cx="60" cy="66" rx="56" ry="58" fill="url(#ivGlow)"/>
      <line x1="60" y1="18" x2="60" y2="28" stroke="#4b525f" stroke-width="3"/>
      <circle class="iv__antenna" cx="60" cy="13" r="5"/>
      <rect x="16" y="54" width="7" height="20" rx="3.5" fill="#2b3038"/>
      <rect x="97" y="54" width="7" height="20" rx="3.5" fill="#2b3038"/>
      <rect x="22" y="28" width="76" height="60" rx="21" fill="url(#ivShell)" stroke="#525a68" stroke-width="1.1"/>
      <rect x="31" y="40" width="58" height="32" rx="15" fill="url(#ivVisor)" stroke="#2c6b8c" stroke-width="1"/>
      <g class="iv__eyes" fill="#9fe4ff">
        <circle cx="48" cy="54" r="4.4"/>
        <circle cx="72" cy="54" r="4.4"/>
      </g>
      <g class="iv__talk" fill="#ff8a5c">
        <rect x="50" y="63" width="2.6" height="5" rx="1.3"/>
        <rect x="55" y="61" width="2.6" height="9" rx="1.3"/>
        <rect x="60" y="63" width="2.6" height="6" rx="1.3"/>
        <rect x="65" y="61" width="2.6" height="9" rx="1.3"/>
        <rect x="70" y="64" width="2.6" height="4" rx="1.3"/>
      </g>
      <rect x="53" y="88" width="14" height="7" fill="#242931"/>
      <path d="M38 95h44l7 24H31z" fill="url(#ivShell)" stroke="#414855" stroke-width="1"/>
      <circle class="iv__core" cx="60" cy="107" r="3.6"/>
    </svg>`;
}

function intervueMarkup() {
  return `
    <div class="mini mini--iv" data-mini="intervue">
      <div class="mini__head">
        <span class="mini__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="mini__file mono">intervue.ai / interview room</span>
        <span class="mini__flag mono">SIMULATION</span>
      </div>
      <div class="mini__body iv">
        <div class="iv__stage">
          <div class="iv__portrait">
            <span class="iv__ring" aria-hidden="true"></span>
            <span class="iv__ring iv__ring--b" aria-hidden="true"></span>
            ${robotSvg()}
          </div>
          <div class="iv__hud">
            <p class="iv__who mono">AI INTERVIEWER</p>
            <p class="iv__state" data-iv-state aria-live="polite">Connecting</p>
            <div class="iv__wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <div class="iv__progress">
              <span class="mono">QUESTION <b data-iv-idx>01</b> / 03</span>
              <span class="iv__track" aria-hidden="true"><i data-iv-bar></i></span>
            </div>
          </div>
        </div>

        <div class="iv__feed" data-iv-log aria-live="polite"></div>

        <ul class="iv__scores" data-iv-scores hidden>
          <li><span>Clarity</span><i><b data-iv-score="0"></b></i></li>
          <li><span>Structure</span><i><b data-iv-score="1"></b></i></li>
          <li><span>Depth</span><i><b data-iv-score="2"></b></i></li>
        </ul>

        <form class="iv__try" data-iv-form>
          <label class="sr-only" for="ivAnswer">Type an answer to try the scoring demo</label>
          <input id="ivAnswer" data-iv-input type="text" maxlength="220" autocomplete="off" placeholder="Try it — type your own answer…">
          <button type="submit" data-iv-score-btn>Score</button>
        </form>

        <div class="mini__foot mono">
          <span data-iv-note>Simulated interview · no AI model runs in this preview</span>
          <span class="mini__ctrls">
            <button type="button" data-mini-restart>Replay</button>
            <button type="button" data-mini-toggle aria-pressed="false">Pause</button>
          </span>
        </div>
      </div>
    </div>`;
}

/* -------------------------------------------------------------
   MediAssist — simulated prescription scan
   ------------------------------------------------------------- */
const MA_MEDS = [
  { name: 'Paracetamol', dose: '500 mg · twice daily', conf: '99%' },
  { name: 'Cetirizine', dose: '10 mg · at night', conf: '97%' },
  { name: 'Pantoprazole', dose: '40 mg · before food', conf: '95%' }
];

function prescriptionSvg() {
  return `
    <svg class="ma__doc" viewBox="0 0 200 250" role="img" aria-label="Simulated prescription document">
      <rect x="0" y="0" width="200" height="250" fill="#f6f3ec"/>
      <rect x="0" y="0" width="200" height="34" fill="#e9e4d8"/>
      <text x="14" y="15" class="ma__doc-name">DR. A. RAO</text>
      <text x="14" y="26" class="ma__doc-sub">MBBS, MD · BENGALURU</text>
      <text x="176" y="24" class="ma__doc-rx">Rx</text>
      <line x1="14" y1="44" x2="186" y2="44" stroke="#d8d2c4" stroke-width="1"/>
      <text x="14" y="58" class="ma__doc-sub">Patient: J. P · 28 Y · M</text>
      <g class="ma__doc-lines" stroke="#c9c2b2" stroke-width="2" stroke-linecap="round">
        <line x1="14" y1="74" x2="120" y2="74"/>
        <line x1="14" y1="88" x2="150" y2="88"/>
      </g>
      <g class="ma__med" data-ma-med="0">
        <text x="14" y="122" class="ma__med-name">Paracetamol 500mg</text>
        <text x="14" y="136" class="ma__med-dose">1 - 0 - 1 · after food · 5 days</text>
      </g>
      <g class="ma__med" data-ma-med="1">
        <text x="14" y="164" class="ma__med-name">Cetirizine 10mg</text>
        <text x="14" y="178" class="ma__med-dose">0 - 0 - 1 · at night · 5 days</text>
      </g>
      <g class="ma__med" data-ma-med="2">
        <text x="14" y="206" class="ma__med-name">Pantoprazole 40mg</text>
        <text x="14" y="220" class="ma__med-dose">1 - 0 - 0 · before food · 7 days</text>
      </g>
      <path d="M128 226c8-10 16-10 22 0 8-8 18-4 16 8-2 9-14 14-22 18-8-4-20-9-22-18-2-12 8-16 16-8z" fill="none" stroke="#b9b0a0" stroke-width="1.4"/>
    </svg>`;
}

function mediassistMarkup() {
  return `
    <div class="mini mini--ma" data-mini="mediassist">
      <div class="mini__head">
        <span class="mini__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="mini__file mono">mediassist / prescription scan</span>
        <span class="mini__flag mono">SIMULATION</span>
      </div>
      <div class="mini__body ma">
        <div class="ma__scan" data-ma-stage>
          <div class="ma__paper">
            ${prescriptionSvg()}
            <span class="ma__mark" data-ma-mark="0"></span>
            <span class="ma__mark" data-ma-mark="1"></span>
            <span class="ma__mark" data-ma-mark="2"></span>
            <span class="ma__laser" aria-hidden="true"></span>
          </div>
          <span class="ma__frame" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <span class="ma__status mono" data-ma-status>Reading document</span>
        </div>

        <div class="ma__panel">
          <p class="ma__title mono">EXTRACTED MEDICINES</p>
          <ul class="ma__results" data-ma-results>
            ${MA_MEDS.map((med, i) => `
              <li data-ma-item="${i}">
                <span class="ma__check" aria-hidden="true">✓</span>
                <span class="ma__med-txt"><b>${esc(med.name)}</b><small>${esc(med.dose)}</small></span>
                <em class="mono">${esc(med.conf)}</em>
              </li>`).join('')}
          </ul>
          <div class="ma__analysis" data-ma-analysis>
            <p class="ma__title mono">ANALYSIS</p>
            <div class="ma__meter"><span>Interaction risk</span><i data-ma-meter="0"><b></b></i><em class="mono">LOW</em></div>
            <div class="ma__meter"><span>Schedule fit</span><i data-ma-meter="1"><b></b></i><em class="mono">GOOD</em></div>
            <div class="ma__meter"><span>Confidence</span><i data-ma-meter="2"><b></b></i><em class="mono">96%</em></div>
          </div>
        </div>

        <div class="mini__foot mono">
          <span>Simulated OCR · the image never leaves this page</span>
          <span class="mini__ctrls">
            <button type="button" data-mini-restart>Rescan</button>
            <button type="button" data-mini-toggle aria-pressed="false">Pause</button>
          </span>
        </div>
      </div>
    </div>`;
}

/* -------------------------------------------------------------
   Gestura — MediaPipe-style hand tracking simulation
   ------------------------------------------------------------- */
const HAND_POINTS = [
  [100, 170],
  [74, 160], [56, 142], [45, 121], [37, 104],
  [82, 131], [78, 102], [76, 82], [75, 63],
  [100, 127], [100, 96], [100, 73], [100, 53],
  [118, 131], [122, 102], [124, 82], [126, 66],
  [136, 141], [146, 119], [150, 101], [154, 85]
];

const HAND_BONES = [
  [0, 5], [5, 9], [9, 13], [13, 17], [0, 17],
  [0, 1], [1, 2], [2, 3], [3, 4],
  [5, 6], [6, 7], [7, 8],
  [9, 10], [10, 11], [11, 12],
  [13, 14], [14, 15], [15, 16],
  [17, 18], [18, 19], [19, 20]
];

const GESTURA_TRACKS = ['Midnight Drive', 'Carbon Bloom', 'Trinity Circle', 'Night Run'];

function handSvg() {
  const bones = HAND_BONES.map(([a, b], i) => {
    const p = HAND_POINTS[a];
    const q = HAND_POINTS[b];
    return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" style="--b:${i}"/>`;
  }).join('');
  const dots = HAND_POINTS.map(([x, y], i) => (
    `<circle class="gs__joint" cx="${x}" cy="${y}" r="${i === 0 ? 4.4 : 2.5}" style="--j:${i}"/>`
  )).join('');
  const tips = [4, 8, 12, 16, 20].map((i) => (
    `<circle class="gs__tip" cx="${HAND_POINTS[i][0]}" cy="${HAND_POINTS[i][1]}" r="3.4" style="--j:${i}"/>`
  )).join('');

  return `
    <svg class="gs__hand" viewBox="0 0 200 200" role="img" aria-label="Simulated hand with 21 tracking landmarks">
      <defs>
        <radialGradient id="gsAura" cx="50%" cy="46%" r="58%">
          <stop offset="0" stop-color="#63b8ff" stop-opacity="0.34"/>
          <stop offset="0.62" stop-color="#1f7ad4" stop-opacity="0.10"/>
          <stop offset="1" stop-color="#1f7ad4" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="gsPalm" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stop-color="#8fd0ff" stop-opacity="0.30"/>
          <stop offset="1" stop-color="#1b5e96" stop-opacity="0.12"/>
        </linearGradient>
      </defs>
      <circle class="gs__aura" cx="100" cy="112" r="82" fill="url(#gsAura)"/>
      <path class="gs__palm" d="M74 160c-8-12-9-24-2-30 4-4 8-3 10 2l4 8V96c0-6 9-6 9 0v22l6-32c1-6 10-5 10 1l-3 33 8-26c2-6 10-4 9 2l-6 30 7-17c2-5 10-3 9 3l-9 40c-2 12-12 22-26 24-14 2-24-3-30-11z"/>
      <g class="gs__bones">${bones}</g>
      <g class="gs__joints">${dots}</g>
      <g class="gs__tips">${tips}</g>
      <circle class="gs__pinch" cx="56" cy="84" r="15"/>
    </svg>`;
}

function gesturaMarkup() {
  return `
    <div class="mini mini--gs" data-mini="gesture">
      <div class="mini__head">
        <span class="mini__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="mini__file mono">gestura / infotainment</span>
        <span class="mini__flag mono">SIMULATION</span>
      </div>
      <div class="mini__body gs">
        <div class="gs__cam" data-gs-cam>
          <span class="gs__grid" aria-hidden="true"></span>
          <span class="gs__reticle" aria-hidden="true"></span>
          <span class="gs__beam" aria-hidden="true"></span>
          <span class="gs__ripple" aria-hidden="true"></span>
          <span class="gs__scanning mono"><i aria-hidden="true"></i>HAND DETECTED</span>
          ${handSvg()}
          <div class="gs__stats mono" aria-hidden="true">
            <span>FPS <b data-gs-fps>30</b></span>
            <span>CONF <b data-gs-score>94%</b></span>
            <span>CAM 01 · 21 LM</span>
          </div>
          <div class="gs__conf" aria-hidden="true">
            <span>TRACKING<div><i data-gs-conf></i></div></span>
          </div>
          <span class="gs__gesture mono" data-gs-label>OPEN HAND</span>
        </div>

        <div class="gs__hud">
          <div class="gs__dial-wrap">
            <svg class="gs__dial" viewBox="0 0 100 100" aria-hidden="true">
              <circle class="gs__dial-track" cx="50" cy="50" r="42"/>
              <circle class="gs__dial-fill" data-gs-dial cx="50" cy="50" r="42" transform="rotate(-90 50 50)"/>
            </svg>
            <span class="gs__dial-val"><b data-gs-volnum>42</b><small class="mono">VOL</small></span>
          </div>

          <div class="gs__read">
            <p class="gs__label mono">VOLUME</p>
            <span class="gs__vol" aria-hidden="true"><i data-gs-vol></i></span>
            <p class="gs__label mono">NOW PLAYING</p>
            <b class="gs__track" data-gs-track>Midnight Drive</b>
            <div class="gs__eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          </div>

          <p class="gs__label mono gs__label--panel">PANEL</p>
          <div class="gs__chips" data-gs-chips>
            <span class="gs__chip is-on" data-gs-chip="Media">Media</span>
            <span class="gs__chip" data-gs-chip="Climate">Climate</span>
            <span class="gs__chip" data-gs-chip="Navigation">Nav</span>
          </div>
          <span class="gs__panel-value sr-only" data-gs-panel>Media</span>
          <div class="gs__route" aria-hidden="true">
            <svg viewBox="0 0 260 54" preserveAspectRatio="none">
              <path class="gs__route-line" d="M8 44 C 60 44, 62 12, 118 12 S 190 40, 252 10"/>
              <circle class="gs__route-dot" cx="8" cy="44" r="3.5"/>
              <circle class="gs__route-car" cx="118" cy="12" r="4.5"/>
              <circle class="gs__route-end" cx="252" cy="10" r="3.5"/>
            </svg>
          </div>
        </div>

        <div class="mini__foot mono">
          <span>Simulated tracking · camera is never requested</span>
          <span class="mini__ctrls">
            <button type="button" data-gs-try="pinch">Pinch</button>
            <button type="button" data-gs-try="swipe">Swipe</button>
            <button type="button" data-mini-toggle aria-pressed="false">Pause</button>
          </span>
        </div>
      </div>
    </div>`;
}

export function miniAppMarkup(slug) {
  if (slug === 'intervue') return intervueMarkup();
  if (slug === 'mediassist') return mediassistMarkup();
  if (slug === 'gesture') return gesturaMarkup();
  return '';
}

/* -------------------------------------------------------------
   Behaviour
   ------------------------------------------------------------- */
const runtimes = new WeakMap();

function runtime(root) {
  return runtimes.get(root);
}

function setText(root, selector, text) {
  const el = root.querySelector(selector);
  if (el) el.textContent = text;
}

function buildIntervue(root) {
  const log = root.querySelector('[data-iv-log]');
  const bar = root.querySelector('[data-iv-bar]');
  const idx = root.querySelector('[data-iv-idx]');
  const scores = root.querySelector('[data-iv-scores]');
  const state = { q: 0, seeded: false };
  const notes = ['Listening', 'Analysing', 'Scoring'];

  const clearFeed = () => { if (log) log.innerHTML = ''; };
  const hideScores = () => { if (scores) scores.hidden = true; };

  const bubble = (text, who, tag) => {
    if (!log) return;
    const row = document.createElement('div');
    row.className = 'iv__msg iv__msg--' + who;
    row.innerHTML = `<span class="iv__msg-tag mono">${esc(tag)}</span><p>${esc(text)}</p>`;
    log.appendChild(row);
    while (log.children.length > 5) log.removeChild(log.firstElementChild);
    scrollBubble(log);
  };

  const typing = (label) => {
    if (!log) return;
    const row = document.createElement('div');
    row.className = 'iv__msg iv__msg--user iv__msg--typing';
    row.dataset.typing = '1';
    row.innerHTML = `<span class="iv__msg-tag mono">CANDIDATE</span><p><i></i><i></i><i></i> ${esc(label)}</p>`;
    log.appendChild(row);
    while (log.children.length > 5) log.removeChild(log.firstElementChild);
    scrollBubble(log);
  };

  const dropTyping = () => {
    if (!log) return;
    const last = log.querySelector('[data-typing]');
    if (last) last.remove();
  };

  const setProgress = (n) => {
    if (bar) bar.style.width = Math.round((n / IV_SCRIPT.length) * 100) + '%';
    if (idx) idx.textContent = String(Math.min(n + 1, IV_SCRIPT.length)).padStart(2, '0');
  };

  const showScores = () => {
    if (!scores) return;
    scores.hidden = false;
    const q = IV_SCRIPT[state.q % IV_SCRIPT.length];
    const base = q.score;
    const values = [base, Math.min(97, base + 3), Math.max(70, base - 6)];
    Array.from(scores.querySelectorAll('[data-iv-score]')).forEach((el, i) => {
      el.style.setProperty('--v', Math.round(values[i] * 0.9) + '%');
      el.dataset.value = values[i] + '%';
    });
    scores.classList.remove('is-on');
    void scores.offsetWidth;
    scores.classList.add('is-on');
  };

  const steps = [
    { hold: 900, run: () => { setText(root, '[data-iv-state]', 'Connecting'); clearFeed(); hideScores(); setProgress(0); } },
    { hold: 1000, run: () => {
      setText(root, '[data-iv-state]', 'Ready');
      bubble('Welcome back. We will run three questions today. Speak naturally.', 'bot', 'AI INTERVIEWER');
    } },
    { hold: 1900, run: () => {
      const q = IV_SCRIPT[state.q];
      bubble(q.q, 'bot', 'QUESTION ' + String(state.q + 1).padStart(2, '0'));
      setText(root, '[data-iv-state]', 'Asking');
      setProgress(state.q + 1);
    } },
    { hold: 1500, run: () => { dropTyping(); typing('Candidate is answering…'); setText(root, '[data-iv-state]', 'Listening'); } },
    { hold: 2200, run: () => {
      dropTyping();
      const q = IV_SCRIPT[state.q];
      bubble(q.a, 'user', 'CANDIDATE');
      setText(root, '[data-iv-state]', 'Transcribing answer');
    } },
    { hold: 1400, run: () => {
      setText(root, '[data-iv-state]', notes[(state.q + 1) % notes.length]);
      bubble(IV_SCRIPT[state.q].ack, 'bot', 'AI INTERVIEWER');
    } },
    { hold: 900, run: () => {
      state.q += 1;
      if (state.q < IV_SCRIPT.length) return;
      setText(root, '[data-iv-state]', 'Interview complete');
      setProgress(IV_SCRIPT.length);
      bubble('Interview complete. Here is how your answers scored.', 'bot', 'SCORING');
    } },
    { hold: 3600, run: () => {
      if (state.q < IV_SCRIPT.length) return;
      showScores();
    } },
    { hold: 1200, run: () => {
      if (state.q < IV_SCRIPT.length) return;
      state.q = 0;
      hideScores();
      clearFeed();
      setText(root, '[data-iv-state]', 'Connecting');
      setProgress(0);
    } }
  ];

  const seq = createSequencer(steps);

  const manual = (text) => {
    const answer = String(text || '').trim();
    if (!answer) return;
    seq.pause();
    dropTyping();
    hideScores();
    bubble(answer, 'user', 'YOU');
    const words = answer.split(/\s+/).filter(Boolean).length;
    const score = Math.max(46, Math.min(96, 40 + words * 2 + (/\b(because|result|tested|shipped|measured|first|then)\b/i.test(answer) ? 8 : 0)));
    window.setTimeout(() => {
      bubble(score + ' / 100 — simulated score. Structure your answer as problem, action, result for a higher read.', 'bot', 'SCORING');
      setText(root, '[data-iv-state]', 'Paused — press replay to resume the demo');
    }, 420);
  };

  root.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-iv-form]');
    if (!form) return;
    event.preventDefault();
    const input = form.querySelector('[data-iv-input]');
    manual(input && input.value);
    if (input) input.value = '';
  });

  root.addEventListener('click', (event) => {
    if (event.target.closest('[data-iv-score-btn]')) {
      const form = root.querySelector('[data-iv-form]');
      const input = form && form.querySelector('[data-iv-input]');
      if (input && input.value.trim()) {
        event.preventDefault();
        manual(input.value);
        input.value = '';
      }
    }
  });

  const staticState = () => {
    clearFeed();
    bubble(IV_SCRIPT[0].q, 'bot', 'QUESTION 01');
    bubble(IV_SCRIPT[0].a, 'user', 'CANDIDATE');
    bubble(IV_SCRIPT[0].ack, 'bot', 'AI INTERVIEWER');
    setText(root, '[data-iv-state]', 'Simulation paused for reduced motion');
    setProgress(1);
    if (scores) scores.hidden = true;
  };

  return { seq, staticState };
}

function buildMediassist(root) {
  const stage = root.querySelector('[data-ma-stage]');
  const status = root.querySelector('[data-ma-status]');
  const items = Array.from(root.querySelectorAll('[data-ma-item]'));
  const marks = Array.from(root.querySelectorAll('[data-ma-mark]'));
  const analysis = root.querySelector('[data-ma-analysis]');
  const meters = Array.from(root.querySelectorAll('[data-ma-meter] b'));
  const meds = Array.from(root.querySelectorAll('[data-ma-med]'));

  const reset = () => {
    if (stage) stage.classList.remove('is-scanning', 'is-found', 'is-complete');
    items.forEach((item) => item.classList.remove('is-in'));
    marks.forEach((mark) => mark.classList.remove('is-on'));
    meds.forEach((med) => med.classList.remove('is-hit'));
    if (analysis) analysis.classList.remove('is-on');
    meters.forEach((meter) => { meter.style.width = '0%'; });
    if (status) status.textContent = 'Reading document';
  };

  const steps = [
    { hold: 700, run: () => { reset(); } },
    { hold: 2100, run: () => {
      if (stage) { stage.classList.add('is-scanning'); void stage.offsetWidth; }
      if (status) status.textContent = 'Scanning prescription…';
    } },
    { hold: 500, run: () => { if (status) status.textContent = 'Detecting text regions'; } },
    { hold: 620, run: () => {
      setMark(0); setItem(0);
      if (status) status.textContent = 'Extracting medicine 1 of 3';
    } },
    { hold: 620, run: () => {
      setMark(1); setItem(1);
      if (status) status.textContent = 'Extracting medicine 2 of 3';
    } },
    { hold: 620, run: () => {
      setMark(2); setItem(2);
      if (status) status.textContent = 'Extracting medicine 3 of 3';
    } },
    { hold: 900, run: () => {
      if (stage) { stage.classList.add('is-found'); }
      if (status) status.textContent = 'Structuring the prescription';
    } },
    { hold: 1200, run: () => {
      if (analysis) analysis.classList.add('is-on');
      const widths = ['18%', '82%', '96%'];
      meters.forEach((meter, i) => { meter.style.width = widths[i] || '0%'; });
      if (status) status.textContent = 'Analysis ready';
      if (stage) stage.classList.add('is-complete');
    } },
    { hold: 3400, run: () => { if (status) status.textContent = 'Complete · simulated OCR'; } }
  ];

  function setMark(i) {
    const mark = marks[i];
    const med = meds[i];
    if (mark) mark.classList.add('is-on');
    if (med) med.classList.add('is-hit');
  }

  function setItem(i) {
    const item = items[i];
    if (item) item.classList.add('is-in');
  }

  const seq = createSequencer(steps);

  const staticState = () => {
    if (stage) stage.classList.add('is-found', 'is-complete');
    items.forEach((item) => item.classList.add('is-in'));
    marks.forEach((mark) => mark.classList.add('is-on'));
    meds.forEach((med) => med.classList.add('is-hit'));
    if (analysis) analysis.classList.add('is-on');
    meters.forEach((meter, i) => { meter.style.width = ['18%', '82%', '96%'][i]; });
    if (status) status.textContent = 'Complete · simulated OCR';
  };

  return { seq, staticState };
}

function buildGestura(root) {
  const cam = root.querySelector('[data-gs-cam]');
  const label = root.querySelector('[data-gs-label]');
  const vol = root.querySelector('[data-gs-vol]');
  const volNum = root.querySelector('[data-gs-volnum]');
  const track = root.querySelector('[data-gs-track]');
  const panel = root.querySelector('[data-gs-panel]');
  const dial = root.querySelector('[data-gs-dial]');
  const chips = Array.from(root.querySelectorAll('[data-gs-chip]'));
  const confBar = root.querySelector('[data-gs-conf]');
  const scoreEl = root.querySelector('[data-gs-score]');
  const fpsEl = root.querySelector('[data-gs-fps]');
  const hand = root.querySelector('.gs__hand');
  const state = { track: 0, volume: 42, step: 0 };
  const DIAL_LEN = 2 * Math.PI * 42;

  const setConf = (value, frames) => {
    if (confBar) confBar.style.width = value + '%';
    if (scoreEl) scoreEl.textContent = value + '%';
    if (fpsEl && frames) fpsEl.textContent = String(frames);
  };

  const setVolume = (value) => {
    state.volume = value;
    if (vol) vol.style.width = value + '%';
    if (volNum) volNum.textContent = String(value).padStart(2, '0');
    if (dial) dial.style.strokeDashoffset = String((DIAL_LEN * (1 - value / 100)).toFixed(2));
  };

  const setPanel = (name) => {
    if (panel) panel.textContent = name;
    chips.forEach((chip) => chip.classList.toggle('is-on', chip.dataset.gsChip === name));
  };

  const setLabel = (text) => { if (label) label.textContent = text; };

  const clearPose = () => {
    if (!cam) return;
    cam.classList.remove('is-pinch', 'is-swipe-l', 'is-swipe-r');
  };

  const pinch = () => {
    if (!cam) return;
    clearPose();
    void cam.offsetWidth;
    cam.classList.add('is-pinch');
    setLabel('PINCH · VOLUME');
    setVolume(76);
    setConf(93, 31);
  };

  const swipe = () => {
    if (!cam) return;
    clearPose();
    state.track = (state.track + 1) % GESTURA_TRACKS.length;
    void cam.offsetWidth;
    cam.classList.add('is-swipe-l');
    setLabel('SWIPE · NEXT TRACK');
    if (track) track.textContent = GESTURA_TRACKS[state.track];
    setPanel('Media');
    setConf(88, 29);
  };

  const navigate = () => {
    if (!cam) return;
    clearPose();
    void cam.offsetWidth;
    cam.classList.add('is-swipe-r');
    setLabel('HAND MOVE · NAVIGATE');
    setPanel(state.step % 2 ? 'Climate' : 'Navigation');
    setConf(91, 30);
  };

  /* the hand leans toward the pointer: a page demo should react to
     the person, not just to a timer */
  if (cam && hand && window.matchMedia('(pointer: fine)').matches) {
    cam.addEventListener('pointermove', (event) => {
      const rect = cam.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      hand.style.transform = 'translate(' + (x * 22).toFixed(1) + 'px,' + (y * 16).toFixed(1) + 'px) rotate(' + (x * 4).toFixed(1) + 'deg)';
    }, { passive: true });
    cam.addEventListener('pointerleave', () => { hand.style.transform = ''; });
  }

  const steps = [
    { hold: 1100, run: () => { clearPose(); setLabel('OPEN HAND · READY'); setVolume(42); setConf(78, 30); } },
    { hold: 2100, run: () => {
      pinch();
      setPanel('Climate');
      state.step += 1;
    } },
    { hold: 900, run: () => { clearPose(); setLabel('RELEASED'); setConf(72, 28); } },
    { hold: 2100, run: () => { swipe(); state.step += 1; } },
    { hold: 900, run: () => { clearPose(); setLabel('RELEASED'); setConf(74, 29); } },
    { hold: 2100, run: () => { navigate(); state.step += 1; } },
    { hold: 1400, run: () => {
      clearPose();
      setLabel('OPEN HAND · READY');
      setVolume(42);
      setPanel('Media');
      setConf(78, 30);
    } }
  ];

  const seq = createSequencer(steps);

  root.addEventListener('click', (event) => {
    const tryBtn = event.target.closest('[data-gs-try]');
    if (!tryBtn) return;
    seq.pause();
    if (tryBtn.dataset.gsTry === 'pinch') pinch();
    else swipe();
    setLabel(label ? label.textContent + ' · DEMO' : 'GESTURE');
  });

  const staticState = () => {
    if (cam) cam.classList.add('is-pinch');
    setLabel('PINCH · VOLUME');
    setVolume(76);
    setConf(93, 31);
    if (track) track.textContent = GESTURA_TRACKS[1];
    setPanel('Media');
  };

  return { seq, staticState };
}

/* -------------------------------------------------------------
   Bind — delegated once per project list
   ------------------------------------------------------------- */
function toggleFor(button, paused) {
  button.setAttribute('aria-pressed', String(paused));
  button.textContent = paused ? 'Play' : 'Pause';
}

export function bindMiniApps(root) {
  if (!root) return;

  const builds = {
    intervue: buildIntervue,
    mediassist: buildMediassist,
    gesture: buildGestura
  };

  const loaded = reducedMotion();

  root.querySelectorAll('[data-mini]').forEach((mini) => {
    if (mini.dataset.miniInit) return;
    const slug = mini.dataset.mini;
    const build = builds[slug];
    if (!build) return;
    mini.dataset.miniInit = '1';

    const built = build(mini);
    const toggle = mini.querySelector('[data-mini-toggle]');
    const entry = { ...built, manualPause: false };
    runtimes.set(mini, entry);

    if (loaded) {
      built.staticState();
      if (toggle) toggle.textContent = 'Play';
      return;
    }

    let started = false;
    const begin = () => {
      if (entry.manualPause) return;
      started = true;
      built.seq.start();
      built.seq.resume();
    };

    watch(mini, begin, () => {
      built.seq.pause();
    });

    /* observers can be delayed (background tab, restored scroll position);
       if the card is already on screen, start it anyway */
    window.setTimeout(() => {
      if (started) return;
      const rect = mini.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) begin();
    }, 700);
  });

  if (root.dataset.miniBound) return;
  root.dataset.miniBound = '1';

  root.addEventListener('click', (event) => {
    const mini = event.target.closest('[data-mini]');
    if (!mini) return;
    const entry = runtime(mini);
    if (!entry) return;

    const toggle = event.target.closest('[data-mini-toggle]');
    if (toggle) {
      entry.manualPause = !entry.manualPause;
      if (entry.manualPause) entry.seq.pause();
      else { entry.seq.start(); entry.seq.resume(); }
      toggleFor(toggle, entry.manualPause);
      return;
    }

    if (event.target.closest('[data-mini-restart]')) {
      entry.manualPause = false;
      const t = mini.querySelector('[data-mini-toggle]');
      if (t) toggleFor(t, false);
      entry.seq.restart();
    }
  });

  if (root.dataset.motionBound) return;
  root.dataset.motionBound = '1';

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMotion = () => {
    root.querySelectorAll('[data-mini]').forEach((mini) => {
      const entry = runtime(mini);
      if (!entry) return;
      if (motion.matches) {
        entry.seq.stop();
        entry.staticState();
        const t = mini.querySelector('[data-mini-toggle]');
        if (t) t.textContent = 'Play';
      } else {
        entry.seq.restart();
        const t = mini.querySelector('[data-mini-toggle]');
        if (t) toggleFor(t, false);
      }
    });
  };
  if (motion.addEventListener) motion.addEventListener('change', onMotion);
}
