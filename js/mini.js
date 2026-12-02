/* =============================================================
   INTERACTIVE PROJECT PREVIEWS
   Three self-contained miniature applications rendered inside the
   featured project cards. They are deliberate simulations: no AI
   service, network call or backend is contacted from here. Each
   interface says so, and all sample replies are pre-written.
   ============================================================= */

export const MINI_SLUGS = ['intervue', 'mediassist', 'gesture'];

export function hasMini(slug) {
  return MINI_SLUGS.includes(slug);
}

const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));

/* -------------------------------------------------------------
   InterVue AI — mock interview
   ------------------------------------------------------------- */
const IV_QUESTIONS = [
  {
    q: 'Walk me through a project you shipped. What problem did it solve, and what did you own?',
    note: 'Good answers name the problem, your specific contribution and one measurable result.'
  },
  {
    q: 'A list renders 10,000 rows and the page stutters. How do you diagnose and fix it?',
    note: 'Mention profiling first, then virtualisation, memoisation or pagination — in that order.'
  },
  {
    q: 'Tell me about a bug that changed how you build software.',
    note: 'Structure it as situation, root cause, fix and the habit you kept afterwards.'
  }
];

function intervueMarkup() {
  return `
    <div class="mini mini--intervue" data-mini="intervue">
      <div class="mini__head">
        <span class="mini__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="mini__file mono">intervue.ai / interview room</span>
        <span class="mini__flag mono">SIMULATED</span>
      </div>
      <div class="mini__body">
        <div class="mini__mesh" aria-hidden="true"></div>
        <div class="mini__status mono"><span><i class="mini__rec"></i>LISTENING</span><span>03 QUESTIONS</span></div>
        <p class="mini__label mono">QUESTION <b data-iv-index>01</b> / 03</p>
        <p class="mini__question" data-iv-question>${esc(IV_QUESTIONS[0].q)}</p>
        <label class="mini__field">
          <span class="sr-only">Your interview answer</span>
          <textarea data-iv-input rows="2" maxlength="320" placeholder="Type your answer — the demo scores structure and length."></textarea>
        </label>
        <div class="mini__actions">
          <button class="mini__btn mini__btn--solid" type="button" data-iv-submit>Score answer</button>
          <button class="mini__btn" type="button" data-iv-next>Next question <span aria-hidden="true">→</span></button>
        </div>
        <div class="mini__feedback" data-iv-feedback hidden aria-live="polite"></div>
        <div class="mini__bar" aria-hidden="true"><i data-iv-bar></i></div>
      </div>
    </div>`;
}

/* -------------------------------------------------------------
   MediAssist — healthcare assistant chat
   ------------------------------------------------------------- */
const MEDI_REPLIES = [
  {
    test: /(fever|temperature|headache|body ache|chills)/i,
    reply: 'For fever with headache I would log the temperature, hydration and duration. The full MediAssist app runs a symptom model and returns a likely condition with a confidence score, precautions and when to see a clinician.'
  },
  {
    test: /(remind|medicine|medication|dose|tablet|pill)/i,
    reply: 'Medication reminders are scheduled per prescription. MediAssist stores the dose in Firestore, fires a local notification at the set time and marks the dose as taken, skipped or missed.'
  },
  {
    test: /(doctor|appointment|book|clinic|consult)/i,
    reply: 'Doctor discovery filters by speciality and availability, then the appointment is written to Firestore and confirmed in the app. This preview stops at the UI — no real booking is created.'
  },
  {
    test: /(report|prescription|ocr|scan)/i,
    reply: 'Prescription OCR reads the uploaded image, extracts the medicine names and dosing text, then asks you to confirm before anything is saved. Reports can be summarised in plain language.'
  }
];

function mediassistMarkup() {
  return `
    <div class="mini mini--medi" data-mini="mediassist">
      <div class="mini__head">
        <span class="mini__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="mini__file mono">mediassist / health assistant</span>
        <span class="mini__flag mono">DEMO</span>
      </div>
      <div class="mini__body">
        <p class="mini__banner mono">PRE-WRITTEN REPLIES · NOT MEDICAL ADVICE</p>
        <div class="mini__chat" data-medi-log aria-live="polite">
          <div class="mini__msg mini__msg--bot">Hello — this is the MediAssist demo assistant. Ask about symptoms, medication reminders or booking a doctor.</div>
        </div>
        <div class="mini__chips">
          <button type="button" data-medi-q="I have a fever and a headache">Fever &amp; headache</button>
          <button type="button" data-medi-q="How do medication reminders work?">Medication reminder</button>
          <button type="button" data-medi-q="Can I book a doctor appointment?">Book a doctor</button>
        </div>
        <div class="mini__compose">
          <label class="sr-only" for="mediInput">Ask the MediAssist demo</label>
          <input id="mediInput" data-medi-input type="text" autocomplete="off" placeholder="Ask a health question…">
          <button type="button" data-medi-send aria-label="Send message">Send</button>
        </div>
      </div>
    </div>`;
}

/* -------------------------------------------------------------
   Gestura — automotive infotainment
   ------------------------------------------------------------- */
const GESTURA_TRACKS = [
  { title: 'Midnight Drive', artist: 'Gestura Sessions' },
  { title: 'Carbon Bloom', artist: 'Neon Corridor' },
  { title: 'Trinity Circle', artist: 'Bengaluru Bass' }
];

function gesturaMarkup() {
  return `
    <div class="mini mini--gestura" data-mini="gesture">
      <div class="mini__head">
        <span class="mini__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="mini__file mono">gestura / infotainment</span>
        <span class="mini__flag mono">SIMULATED</span>
      </div>
      <div class="mini__body">
        <div class="mini__map" aria-hidden="true">
          <svg viewBox="0 0 320 104" preserveAspectRatio="none">
            <path class="mini__map-grid" d="M0 26h320M0 52h320M0 78h320M64 0v104M128 0v104M192 0v104M256 0v104"/>
            <path class="mini__map-road" d="M18 86 C 82 86, 78 30, 148 30 S 236 74, 302 22"/>
            <circle class="mini__map-dot" cx="18" cy="86" r="4"/>
            <circle class="mini__map-dot mini__map-dot--end" cx="302" cy="22" r="4"/>
            <circle class="mini__map-car" cx="148" cy="30" r="5"/>
          </svg>
          <span class="mini__eta mono">MG ROAD → INDIRANAGAR · 18 MIN</span>
        </div>
        <div class="mini__media">
          <span class="mini__art" data-g-art aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <div class="mini__track">
            <b data-g-title>${esc(GESTURA_TRACKS[0].title)}</b>
            <small data-g-artist>${esc(GESTURA_TRACKS[0].artist)}</small>
          </div>
          <div class="mini__controls">
            <button type="button" data-g-prev aria-label="Previous track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M19 5 9 12l10 7Z"/></svg></button>
            <button type="button" class="mini__play" data-g-play aria-pressed="false" aria-label="Play track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8Z"/></svg></button>
            <button type="button" data-g-next aria-label="Next track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M5 5l10 7L5 19Z"/></svg></button>
          </div>
        </div>
        <div class="mini__vol">
          <span class="mono">VOL</span>
          <input type="range" min="0" max="100" step="1" value="62" data-g-vol aria-label="Volume">
          <span class="mono" data-g-vol-label>62</span>
        </div>
        <div class="mini__tabs" role="tablist" aria-label="Gestura panels">
          <button type="button" role="tab" aria-selected="true" class="is-active" data-g-tab="media">Media</button>
          <button type="button" role="tab" aria-selected="false" data-g-tab="nav">Navigation</button>
          <button type="button" role="tab" aria-selected="false" data-g-tab="climate">Climate</button>
        </div>
        <p class="mini__panel mono" data-g-panel="media">GESTURE: SWIPE ← / → TO CHANGE TRACK</p>
        <p class="mini__panel mono" data-g-panel="nav" hidden>ROUTE ACTIVE · 4.2 KM · VIA TRINITY CIRCLE</p>
        <p class="mini__panel mono" data-g-panel="climate" hidden>CABIN 22°C · FAN AUTO · AIR QUALITY GOOD</p>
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
   Behaviour — one delegated listener per project list
   ------------------------------------------------------------- */
const ivState = new WeakMap();
const gesturaState = new WeakMap();

function asNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function renderQuestion(root) {
  const state = ivState.get(root) || { index: 0, answered: [false, false, false] };
  const question = IV_QUESTIONS[state.index];
  const indexEl = root.querySelector('[data-iv-index]');
  const questionEl = root.querySelector('[data-iv-question]');
  const feedback = root.querySelector('[data-iv-feedback]');
  const input = root.querySelector('[data-iv-input]');
  const bar = root.querySelector('[data-iv-bar]');
  const done = state.answered.filter(Boolean).length;

  if (indexEl) indexEl.textContent = String(state.index + 1).padStart(2, '0');
  if (questionEl) questionEl.textContent = question.q;
  if (feedback) feedback.hidden = true;
  if (input) input.value = '';
  if (bar) bar.style.width = Math.round((done / IV_QUESTIONS.length) * 100) + '%';
  ivState.set(root, state);
}

function scoreAnswer(root) {
  const input = root.querySelector('[data-iv-input]');
  const feedback = root.querySelector('[data-iv-feedback]');
  const bar = root.querySelector('[data-iv-bar]');
  if (!input || !feedback) return;

  const answer = input.value.trim();
  if (answer.length < 12) {
    feedback.hidden = false;
    feedback.className = 'mini__feedback is-warn';
    feedback.innerHTML = '<b>Add a little more</b><span>Write at least a sentence so the demo can score structure and detail.</span>';
    input.focus();
    return;
  }

  const words = answer.split(/\s+/).filter(Boolean).length;
  const score = Math.max(48, Math.min(96, 42 + words * 2 + (/\b(because|result|shipped|tested|measured)\b/i.test(answer) ? 6 : 0)));
  const state = ivState.get(root) || { index: 0, answered: [false, false, false] };
  state.answered[state.index] = true;
  ivState.set(root, state);

  feedback.hidden = false;
  feedback.className = 'mini__feedback is-good';
  feedback.innerHTML = '<b>' + score + ' / 100 · simulated score</b><span>' + esc(IV_QUESTIONS[state.index].note) + '</span>';
  if (bar) bar.style.width = Math.round((state.answered.filter(Boolean).length / IV_QUESTIONS.length) * 100) + '%';
}

function mediReply(text) {
  const match = MEDI_REPLIES.find((entry) => entry.test.test(text));
  if (match) return match.reply;
  return 'I can help with symptom guidance, medication reminders, prescription OCR and doctor appointments. This demo returns pre-written replies; the real MediAssist app calls its FastAPI symptom model.';
}

function pushBubble(log, text, who) {
  if (!log) return;
  const bubble = document.createElement('div');
  bubble.className = 'mini__msg mini__msg--' + who;
  bubble.textContent = text;
  log.appendChild(bubble);
  while (log.children.length > 8) log.removeChild(log.firstElementChild || log.firstChild);
  log.scrollTop = log.scrollHeight;
}

function sendMedi(root, text) {
  const message = String(text || '').trim();
  if (!message) return;
  const log = root.querySelector('[data-medi-log]');
  pushBubble(log, message, 'user');
  window.setTimeout(() => pushBubble(log, mediReply(message), 'bot'), 260);
}

function updateGestura(root) {
  const state = gesturaState.get(root) || { index: 0, playing: false };
  const track = GESTURA_TRACKS[state.index];
  const title = root.querySelector('[data-g-title]');
  const artist = root.querySelector('[data-g-artist]');
  const play = root.querySelector('[data-g-play]');
  const art = root.querySelector('[data-g-art]');
  if (title) title.textContent = track.title;
  if (artist) artist.textContent = track.artist;
  if (art) art.classList.toggle('is-playing', state.playing);
  if (play) {
    play.setAttribute('aria-pressed', String(state.playing));
    play.setAttribute('aria-label', state.playing ? 'Pause track' : 'Play track');
    play.innerHTML = state.playing
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8Z"/></svg>';
  }
  gesturaState.set(root, state);
}

function onClick(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const mini = button.closest('[data-mini]');
  if (!mini) return;

  if (button.matches('[data-iv-submit]')) {
    scoreAnswer(mini);
    return;
  }
  if (button.matches('[data-iv-next]')) {
    const state = ivState.get(mini) || { index: 0, answered: [false, false, false] };
    state.index = (state.index + 1) % IV_QUESTIONS.length;
    ivState.set(mini, state);
    renderQuestion(mini);
    return;
  }
  if (button.matches('[data-medi-q]')) {
    sendMedi(mini, button.dataset.mediQ);
    return;
  }
  if (button.matches('[data-medi-send]')) {
    const input = mini.querySelector('[data-medi-input]');
    if (input) {
      sendMedi(mini, input.value);
      input.value = '';
    }
    return;
  }
  if (button.matches('[data-g-play]')) {
    const state = gesturaState.get(mini) || { index: 0, playing: false };
    state.playing = !state.playing;
    gesturaState.set(mini, state);
    updateGestura(mini);
    return;
  }
  if (button.matches('[data-g-prev], [data-g-next]')) {
    const state = gesturaState.get(mini) || { index: 0, playing: false };
    const step = button.matches('[data-g-next]') ? 1 : -1;
    state.index = (state.index + step + GESTURA_TRACKS.length) % GESTURA_TRACKS.length;
    gesturaState.set(mini, state);
    updateGestura(mini);
    return;
  }
  if (button.matches('[data-g-tab]')) {
    const key = button.dataset.gTab;
    button.parentElement.querySelectorAll('[data-g-tab]').forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    mini.querySelectorAll('[data-g-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.gPanel !== key;
    });
  }
}

function onInput(event) {
  const input = event.target;
  if (!input.matches('[data-g-vol]')) return;
  const mini = input.closest('[data-mini]');
  if (!mini) return;
  const value = asNumber(input.value, 62);
  const label = mini.querySelector('[data-g-vol-label]');
  if (label) label.textContent = String(value);
  input.style.setProperty('--vol', value + '%');
}

export function bindMiniApps(root) {
  if (!root || root.dataset.miniBound) return;
  root.dataset.miniBound = '1';
  root.addEventListener('click', onClick);

  root.addEventListener('input', onInput);
  root.addEventListener('change', onInput);

  root.addEventListener('keydown', (event) => {
    const field = event.target;
    const mini = field.closest && field.closest('[data-mini]');
    if (!mini) return;
    if (event.key === 'Enter' && field.matches('[data-medi-input]')) {
      event.preventDefault();
      sendMedi(mini, field.value);
      field.value = '';
    }
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && field.matches('[data-iv-input]')) {
      event.preventDefault();
      scoreAnswer(mini);
    }
  });
}
