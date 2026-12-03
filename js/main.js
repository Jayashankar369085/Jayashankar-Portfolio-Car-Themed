/* =============================================================
   PORTFOLIO V5 — UI ENGINE
   Vanilla ES modules, no framework. One scroll listener, one
   animation frame loop for the UI; the showroom keeps its own.
   ============================================================= */

import { FALLBACK, fetchPublished } from './data.js';
import { mapContent } from './remote-content.js';
import { hasMini, miniAppMarkup, bindMiniApps } from './mini.js';
import { SOCIAL_ICONS } from './icons.js';
import { initCursor } from './cursor.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const pad = (value) => String(value).padStart(2, '0');
const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)').matches;
let reduced = motionQuery.matches;

const SECTIONS = [
  { id: 'home', label: 'Hero' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'credentials', label: 'Certifications' },
  { id: 'results', label: 'Achievements' },
  { id: 'highlights', label: 'Highlights' },
  { id: 'garage', label: 'Garage' },
  { id: 'contact', label: 'Contact' }
];

const PROJECT_META = {
  mediassist: { label: 'Mobile · AI', tags: ['mobile', 'ai'] },
  intervue: { label: 'AI · Voice', tags: ['ai'] },
  verifyi: { label: 'AI · Vision', tags: ['ai', 'cv'] },
  imperial: { label: 'Full-stack · Web', tags: ['web'] },
  metro: { label: 'Web · Utility', tags: ['web'] },
  cruzelab: { label: 'Full-stack · Web', tags: ['web'] },
  gesture: { label: 'Automotive · CV', tags: ['cv', 'ai'] }
};

const WORK_FILTERS = [
  { key: 'all', label: 'All work' },
  { key: 'web', label: 'Web' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'ai', label: 'AI' },
  { key: 'cv', label: 'Vision' }
];

const state = {
  content: FALLBACK,
  activeSection: 0,
  garage: null,
  garageRequested: false,
  garageProgress: 0,
  ready: false
};

/* -------------------------------------------------------------
   THEME
   ------------------------------------------------------------- */
const THEME_META = { dark: '#0b0b0c', light: '#f3efe6' };

function currentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function setTheme(mode) {
  document.documentElement.setAttribute('data-theme', mode);
  try { localStorage.setItem('js-theme', mode); } catch (error) { /* private mode */ }
  const meta = $('#themeColor');
  if (meta) meta.setAttribute('content', THEME_META[mode] || THEME_META.dark);
  $$('#themeToggle, #ignitionTheme').forEach((button) => {
    if (button.id === 'themeToggle') button.setAttribute('aria-pressed', String(mode === 'light'));
  });
  if (state.garage && typeof state.garage.refreshTheme === 'function') state.garage.refreshTheme();
}

setTheme(currentTheme());

document.addEventListener('click', (event) => {
  if (event.target.closest('#themeToggle, #ignitionTheme')) {
    setTheme(currentTheme() === 'light' ? 'dark' : 'light');
  }
});

/* -------------------------------------------------------------
   NAVIGATION + TICKER
   ------------------------------------------------------------- */
function renderNav() {
  const rail = $('#railList');
  const sheet = $('#sheetLinks');
  if (rail) {
    rail.innerHTML = SECTIONS.map((section) => (
      `<li><a href="#${section.id}" data-cursor="${esc(section.label.toUpperCase())}"><span>${esc(section.label)}</span><i></i></a></li>`
    )).join('');
  }
  if (sheet) {
    sheet.innerHTML = SECTIONS.map((section, index) => (
      `<li><a href="#${section.id}" data-sheet-link><small>${pad(index + 1)}</small>${esc(section.label)}</a></li>`
    )).join('');
  }

  const ticker = $('#heroTicker');
  if (ticker) {
    const words = ['Thar Roxx', 'Fortuner', 'Defender', 'Flutter', 'FastAPI', 'React', 'Firebase', 'Python', 'Off-road', 'MongoDB', 'Bengaluru'];
    const run = words.map((word) => `<span>${word}</span><b>·</b>`).join('');
    ticker.innerHTML = run + run;
  }
}

/* -------------------------------------------------------------
   SKILLS — drive modes
   ------------------------------------------------------------- */
function renderSkills() {
  const groups = state.content.skills;
  const tabs = $('#skillTabs');
  if (!tabs || !groups.length) return;

  tabs.innerHTML = groups.map((group, index) => (
    `<button class="mode-tab${index === 0 ? ' is-active' : ''}" type="button" role="tab"
      id="skillTab--${index}" aria-controls="skillPanel" aria-selected="${index === 0}"
      tabindex="${index === 0 ? 0 : -1}" data-skill="${index}"
      data-cursor="${esc((group.mode || 'Mode').toUpperCase())}">
      <span class="mode-tab__i">${pad(index + 1)}</span>
      <span class="mode-tab__body">
        <span class="mode-tab__name">${esc(group.name)}</span>
        <span class="mode-tab__mode mono">${esc(group.mode || 'Mode')}</span>
      </span>
      <span class="mode-tab__count">${pad(group.items.length)}</span>
      <span class="mode-tab__bar" aria-hidden="true"><i></i></span>
    </button>`
  )).join('');

  selectSkill(0);
}

function selectSkill(index, focusPanel) {
  const groups = state.content.skills;
  const group = groups[index];
  if (!group) return;

  $$('.mode-tab').forEach((tab, i) => {
    const active = i === index;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });

  const panel = $('#skillPanel');
  if (!panel) return;

  const total = Math.max(groups.length, 1);
  const circumference = 2 * Math.PI * 52;
  const dialOffset = (circumference * (1 - (index + 1) / total)).toFixed(1);

  panel.setAttribute('aria-labelledby', 'skillTab--' + index);
  panel.innerHTML = `
    <div class="modes__panel-inner">
      <div class="modes__head">
        <div class="modes__head-copy">
          <p class="modes__eyebrow mono">
            ${group.mode ? esc(group.mode.toUpperCase()) + ' MODE · ' : ''}${pad(group.items.length)} TOOLS
          </p>
          <h3 class="mode-title">${esc(group.name)}</h3>
        </div>
        <span class="modes__dial" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <circle class="modes__dial-ring" cx="60" cy="60" r="52"/>
            <circle class="modes__dial-fill" cx="60" cy="60" r="52"
              style="stroke-dasharray:${circumference.toFixed(1)};stroke-dashoffset:${dialOffset}"/>
          </svg>
          <b>${pad(index + 1)}</b>
          <small class="mono">/ ${pad(total)}</small>
        </span>
      </div>
      <p class="mode-blurb">${esc(group.blurb)}</p>
      <ul class="mode-tools">
        ${group.items.map((item, i) => `
          <li class="mode-tool" style="--i:${i};--w:${Math.max(42, 96 - i * 7)}%">
            <span class="mode-tool__i mono">${pad(i + 1)}</span>
            <span class="mode-tool__name">${esc(item)}</span>
            <span class="mode-tool__bar" aria-hidden="true"><i></i></span>
          </li>`).join('')}
      </ul>
    </div>`;

  if (focusPanel) panel.focus({ preventScroll: true });
}

function initSkills() {
  const tabs = $('#skillTabs');
  if (!tabs) return;

  tabs.addEventListener('click', (event) => {
    const tab = event.target.closest('.mode-tab');
    if (tab) selectSkill(Number(tab.dataset.skill));
  });

  tabs.addEventListener('keydown', (event) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const total = state.content.skills.length;
    const tabsList = $$('.mode-tab', tabs);
    const current = tabsList.findIndex((tab) => tab.classList.contains('is-active'));
    let next = current;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (current + 1) % total;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (current - 1 + total) % total;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = total - 1;
    selectSkill(next);
    const tab = tabsList[next];
    if (tab) tab.focus({ preventScroll: true });
  });
}

/* -------------------------------------------------------------
   PROJECTS — editorial rows + case-study drawer
   ------------------------------------------------------------- */
function initials(name) {
  return name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2)
    .map((word) => word[0]).join('').toUpperCase();
}

function disc(index, year) {
  const id = 'disc-ring-' + index;
  const words = index % 2 === 0 ? 'BUILT · TESTED · SHIPPED · BENGALURU · ' : 'DESIGN · BUILD · SHIP · KARNATAKA · ';
  return `
    <svg class="case__disc-svg" viewBox="0 0 140 140" aria-hidden="true">
      <defs><path id="${id}" d="M70,70 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0"/></defs>
      <circle class="disc-ring" cx="70" cy="70" r="62"/>
      <circle class="disc-ring disc-ring--in" cx="70" cy="70" r="38"/>
      <text class="disc-text"><textPath href="#${id}" startOffset="2%">${words}</textPath></text>
      <text class="disc-num" x="70" y="70">${pad(index + 1)}</text>
      <text class="disc-sub" x="70" y="84">${esc(year || '2026')}</text>
    </svg>`;
}

const MONTH_ABBR = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function commitDate(value) {
  const date = new Date(String(value) + 'T00:00:00Z');
  return Number.isNaN(date.getTime()) ? null : date;
}

/* the seal records the repository's first commit, stamped on reveal */
function sealMarkup(project, index) {
  const date = project.firstCommit ? commitDate(project.firstCommit) : null;
  if (!date) {
    return `
      <span class="case__seal case__seal--local" data-reveal aria-label="Local build, no public repository">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle class="seal__ring" cx="60" cy="60" r="52"/>
          <circle class="seal__ring seal__ring--in" cx="60" cy="60" r="39"/>
          <text class="seal__day seal__day--word" x="60" y="58">LOCAL</text>
          <text class="seal__mon" x="60" y="72">NO REPO</text>
          <text class="seal__sha" x="60" y="88">ARCHIVE</text>
        </svg>
      </span>`;
  }

  const arcId = 'seal-arc-' + index;
  const day = pad(date.getUTCDate());
  const month = MONTH_ABBR[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  const sha = String(project.firstSha || '').slice(0, 7);
  const body = `
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id="${arcId}" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"/></defs>
      <circle class="seal__ring" cx="60" cy="60" r="52"/>
      <circle class="seal__ring seal__ring--in" cx="60" cy="60" r="39"/>
      <text class="seal__arc"><textPath href="#${arcId}" startOffset="50%" text-anchor="middle">FIRST COMMIT · GITHUB</textPath></text>
      <text class="seal__day" x="60" y="61">${day}</text>
      <text class="seal__mon" x="60" y="75">${month} ${year}</text>
      <text class="seal__sha" x="60" y="88">${esc(sha)}</text>
    </svg>`;
  const label = day + ' ' + month + ' ' + year;

  if (!project.repo) {
    return `<span class="case__seal is-static" data-reveal aria-label="First commit ${esc(label)}">${body}</span>`;
  }
  return `<a class="case__seal" href="${esc(project.repo)}" target="_blank" rel="noopener" data-reveal data-cursor="GITHUB" aria-label="First commit ${esc(label)} — open the repository">${body}</a>`;
}

function renderProjects() {
  const list = $('#projectList');
  if (!list) return;
  const total = state.content.projects.length;

  list.innerHTML = state.content.projects.map((project, index) => {
    const meta = PROJECT_META[project.slug] || { label: 'Build', tags: ['web'] };
    const shot = project.cover
      ? `<img src="${esc(project.cover)}" alt="${esc(project.name)} interface" loading="lazy" decoding="async">`
      : `<div class="case__fallback"><b>${esc(initials(project.name))}</b><small class="mono">${esc(project.subtitle)}</small></div>`;

    const external = [
      project.live ? `<a href="${esc(project.live)}" target="_blank" rel="noopener" data-cursor="LIVE">Live ↗</a>` : '',
      project.github ? `<a href="${esc(project.github)}" target="_blank" rel="noopener" data-cursor="CODE">Source ↗</a>` : ''
    ].join('');

    const mini = hasMini(project.slug) ? miniAppMarkup(project.slug) : '';

    return `
      <article class="case${index === 0 ? ' case--flagship' : ''}${index < 3 ? ' case--featured' : ' case--compact'}${mini ? ' case--mini' : ''}" data-category="${meta.tags.join(' ')}" data-reveal style="--reveal-delay:${((index % 3) * 0.06).toFixed(2)}s">
        <span class="case__ghost" aria-hidden="true">${pad(index + 1)}</span>
        <div class="case__body">
          ${index === 0 ? '<p class="case__flagship mono"><i></i>FLAGSHIP PROJECT</p>' : ''}
          <div class="case__meta">
            <span class="case__no mono">${pad(index + 1)} <i>/ ${pad(total)}</i></span>
            <span class="case__status${project.statusKind === 'live' ? ' is-live' : ''}"><i></i>${esc(project.status)}</span>
            <span class="case__cat mono">${esc(meta.label)}</span>
            ${mini ? '<span class="case__demo mono">Interactive demo</span>' : ''}
          </div>
          <h3 class="case__title">${esc(project.name)}</h3>
          <p class="case__sub">${esc(project.subtitle)}</p>
          <p class="case__line">${esc(project.short)}</p>
          <ul class="case__tech">${project.tech.slice(0, 5).map((tech) => `<li>${esc(tech)}</li>`).join('')}</ul>
          <div class="case__actions">
            <button class="case__open" type="button" data-project="${index}" data-cursor="OPEN">
              <span>Open case file</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>
            </button>
            ${external ? `<div class="case__ext">${external}</div>` : ''}
          </div>
        </div>
        <figure class="case__media">
          <span class="case__disc">${disc(index, project.firstCommit ? project.firstCommit.slice(0, 4) : '2026')}</span>
          <div class="case__frame" data-tilt>
            <div class="case__bar" aria-hidden="true"><i></i><i></i><i></i><span class="mono">${esc(project.slug)}.${mini ? 'preview' : 'build'}</span></div>
            <div class="case__shot${mini ? ' case__shot--mini' : ''}">${mini || shot}</div>
          </div>
          <figcaption class="case__cap mono"><span>CASE ${pad(index + 1)}</span><span>${esc(meta.label)}</span></figcaption>
          ${sealMarkup(project, index)}
        </figure>
      </article>`;
  }).join('');

  bindMiniApps(list);
  buildFilters();
  if (state.ready) observeReveals(list);
  initTilt();
}

function buildFilters() {
  const bar = $('#workFilter');
  if (!bar) return;
  const projects = state.content.projects;
  const count = (key) => key === 'all'
    ? projects.length
    : projects.filter((project) => ((PROJECT_META[project.slug] || {}).tags || []).includes(key)).length;

  bar.innerHTML = WORK_FILTERS.map((filter, index) => (
    `<button class="filter${index === 0 ? ' is-active' : ''}" type="button" data-filter="${filter.key}" aria-pressed="${index === 0}">
      <span>${esc(filter.label)}</span><em>${pad(count(filter.key))}</em>
    </button>`
  )).join('');

  if (bar.dataset.bound) return;
  bar.dataset.bound = '1';
  bar.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    const key = button.dataset.filter;
    $$('[data-filter]', bar).forEach((b) => {
      const on = b === button;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });

    let shown = 0;
    $$('.case', $('#projectList')).forEach((card) => {
      const match = key === 'all' || card.dataset.category.split(' ').includes(key);
      if (match) shown += 1;
      card.hidden = !match;
      if (match) {
        card.classList.remove('is-filtered-in');
        void card.offsetWidth;
        card.classList.add('is-filtered-in');
      }
    });

    const status = $('#filterStatus');
    if (status) status.textContent = shown + ' project' + (shown === 1 ? '' : 's') + ' shown';
  });
}

/* -------------------------------------------------------------
   RECORD — three separate timelines: experience, credentials,
   results. Each container fills its rail as it scrolls.
   ------------------------------------------------------------- */
function yearOf(value) {
  const match = String(value == null ? '' : value).match(/\d{4}/);
  return match ? match[0] : String(value || '');
}

function renderTimeline(el, items, emptyLabel) {
  if (!el) return;
  if (!items.length) {
    el.innerHTML = `<p class="timeline__empty mono">${esc(emptyLabel)}</p>`;
    return;
  }

  el.innerHTML = items.map((item, index) => `
    <article class="tl${item.featured ? ' tl--featured' : ''}" data-reveal style="--i:${index}">
      <p class="tl__year mono">${esc(item.year || '—')}</p>
      <span class="tl__node" aria-hidden="true"><i></i></span>
      <div class="tl__card"${item.link ? ' data-cursor="OPEN"' : ''}>
        <div class="tl__head">
          ${item.kind ? `<span class="tl__kind mono">${esc(item.kind)}</span>` : ''}
          ${item.tag ? `<span class="tl__tag mono">${esc(item.tag)}</span>` : ''}
        </div>
        ${item.mark ? `<span class="tl__mark mono">${esc(item.mark)}</span>` : ''}
        <h3 class="tl__title">${esc(item.title)}</h3>
        ${item.sub ? `<p class="tl__sub">${esc(item.sub)}</p>` : ''}
        ${item.desc ? `<p class="tl__desc">${esc(item.desc)}</p>` : ''}
        ${item.more ? `<details class="tl__more"><summary>Details</summary><p>${esc(item.more)}</p></details>` : ''}
        ${item.link ? `<a class="tl__link mono" href="${esc(item.link.href)}"${/^https?:/i.test(item.link.href) ? ' target="_blank" rel="noopener"' : ''} data-cursor="${esc(item.link.label.toUpperCase())}">${esc(item.link.label)} <span aria-hidden="true">↗</span></a>` : ''}
      </div>
    </article>`).join('');

  if (state.ready) observeReveals(el);
}

function documentLink(item) {
  if (item.certificate) return { href: item.certificate, label: 'Certificate' };
  if (item.url) return { href: item.url, label: 'Open' };
  return null;
}

function issuerMark(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  const known = { 'Amazon Web Services': 'AWS', 'Google Cloud': 'GCP', 'SAP': 'SAP', 'Kaggle': 'KGL', 'lablab.ai': 'LAB', 'Polaris School of Institution': 'WMD' };
  if (known[text]) return known[text];
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 1) return text.slice(0, 3).toUpperCase();
  return words.slice(0, 3).map((word) => word[0]).join('').toUpperCase();
}

function expLogo(item, variant) {
  if (!item.logo) return '';
  const mark = variant === 'professional' ? 'eduinx' : (String(item.org).toLowerCase().indexOf('deloitte') > -1 ? 'deloitte' : 'ge');
  return `<div class="exp__logo exp__logo--${mark}"><img src="${esc(item.logo)}" alt="${esc(item.org)} logo" width="58" height="58" loading="lazy" decoding="async"></div>`;
}

function expProfessional(item) {
  const dates = [
    `<span><b>${esc(item.start || '2026')}</b> — ${esc(item.end || 'Present')}</span>`,
    item.expected ? `<span>Expected completion <b>${esc(item.expected)}</b></span>` : '',
    item.duration ? `<span>${esc(item.duration)}</span>` : '',
    item.location ? `<span>${esc(item.location)}</span>` : ''
  ].filter(Boolean).join('');

  return `
    <article class="exp__card" data-reveal>
      ${expLogo(item, 'professional')}
      <div class="exp__main">
        <div class="exp__top">
          <p class="exp__org">${esc(item.org)}</p>
          ${item.current ? '<span class="exp__current"><i aria-hidden="true"></i>CURRENT</span>' : ''}
        </div>
        <h3 class="exp__role">${esc(item.role || item.title || '')}</h3>
        <p class="exp__meta">${dates}</p>
        <p class="exp__desc">${esc(item.description || '')}</p>
      </div>
    </article>`;
}

function expVirtual(item) {
  return `
    <article class="exp__card" data-reveal>
      ${expLogo(item, 'virtual')}
      <div class="exp__main">
        <div class="exp__top">
          <p class="exp__org">${esc(item.org)}${item.program ? '<span class="exp__tag mono">' + esc(item.program.toUpperCase()) + '</span>' : ''}</p>
        </div>
        <h3 class="exp__role">${esc(item.title || '')}</h3>
        <p class="exp__meta"><span>${esc(item.date || '')}</span><span>Job simulation</span></p>
        <p class="exp__desc">${esc(item.description || '')}</p>
        ${item.certificate ? `<div class="exp__links"><a class="exp__link" href="${esc(item.certificate)}" target="_blank" rel="noopener" data-cursor="PDF">Certificate <span aria-hidden="true">↗</span></a></div>` : ''}
      </div>
    </article>`;
}

function renderExperience() {
  const items = state.content.experiences || [];
  const professional = items.filter((item) => item.kind === 'professional');
  const virtual = items.filter((item) => item.kind !== 'professional');

  const proBox = $('#professionalList');
  if (proBox) proBox.innerHTML = professional.length ? professional.map(expProfessional).join('') : '<p class="timeline__empty mono">No professional experience published yet.</p>';

  const virtualBox = $('#virtualList');
  if (virtualBox) virtualBox.innerHTML = virtual.length ? virtual.map(expVirtual).join('') : '<p class="timeline__empty mono">No programs published yet.</p>';

  if (state.ready) observeReveals($('#experienceRoad') || document);
}

function renderRecord() {
  const { certifications, achievements, highlights } = state.content;
  const allHighlights = highlights || [];
  /* remote rows may still carry certificates inside "highlights"; keep the
     two lists apart either way */
  const certs = certifications || allHighlights.filter((item) => /certif/i.test(item.kind || ''));
  const participation = certifications ? allHighlights : allHighlights.filter((item) => !/certif/i.test(item.kind || ''));

  renderExperience();

  renderTimeline($('#credentialTimeline'), certs.map((item) => ({
    year: yearOf(item.date),
    kind: item.kind,
    mark: issuerMark(item.issuer),
    title: item.title,
    sub: item.issuer,
    desc: item.description,
    more: item.description + ' Certificate available on request, or open it directly with the link below.',
    link: documentLink(item)
  })), 'No certifications published yet.');

  renderTimeline($('#resultTimeline'), (achievements || []).map((item) => ({
    year: yearOf(item.range),
    kind: item.featured ? 'Honour' : 'Award',
    title: item.title,
    desc: item.description,
    more: item.more,
    tag: item.tag || null,
    featured: Boolean(item.featured)
  })), 'No results published yet.');

  renderHighlights(participation);
  armConfetti();
}

/* -------------------------------------------------------------
   RECENT HIGHLIGHTS — participation only, kept out of awards
   ------------------------------------------------------------- */
function renderHighlights(items) {
  const grid = $('#highlightGrid');
  if (!grid) return;

  grid.innerHTML = items.map((item, index) => {
    const links = [
      item.certificate ? `<a href="${esc(item.certificate)}" target="_blank" rel="noopener" data-cursor="PDF">Certificate <span aria-hidden="true">↗</span></a>` : '',
      item.url ? `<a href="${esc(item.url)}" target="_blank" rel="noopener" data-cursor="OPEN">Open <span aria-hidden="true">↗</span></a>` : ''
    ].filter(Boolean).join('');

    return `
      <article class="hx" data-reveal style="--i:${index}">
        <span class="hx__glow" aria-hidden="true"></span>
        <p class="hx__kind mono">${esc(item.kind)}</p>
        <h3 class="hx__title">${esc(item.title)}</h3>
        <p class="hx__org">${esc(item.issuer)}<span class="mono">${esc(item.date)}</span></p>
        <p class="hx__desc">${esc(item.description)}</p>
        ${item.metric ? `<p class="hx__metric mono">${esc(item.metric)}</p>` : ''}
        ${links ? `<div class="hx__links">${links}</div>` : ''}
      </article>`;
  }).join('');

  if (state.ready) observeReveals(grid);
}

/* -------------------------------------------------------------
   CONFETTI — fired once, when the honours card is first seen
   ------------------------------------------------------------- */
function armConfetti() {
  const card = document.querySelector('#resultTimeline .tl--featured');
  if (!card || reduced || card.dataset.confettiArmed) return;
  card.dataset.confettiArmed = '1';

  const shell = document.createElement('div');
  shell.className = 'confetti';
  shell.setAttribute('aria-hidden', 'true');
  card.appendChild(shell);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fire();
    });
  }, { threshold: 0.35 });

  observer.observe(card);

  /* observers can be delayed in background tabs, so poll until the card is
     actually on screen once, then stop */
  let tries = 0;
  const poll = window.setInterval(() => {
    tries += 1;
    if (!shell.isConnected || shell.childElementCount) { window.clearInterval(poll); return; }
    const rect = card.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
      window.clearInterval(poll);
      observer.disconnect();
      fire();
      return;
    }
    if (tries > 60) window.clearInterval(poll);
  }, 400);

  function fire() {
    if (shell.childElementCount) return;
    const colours = ['#1f7ad4', '#e22718', '#f2efe9', '#4ba3e3', '#0b0b0c'];
    for (let i = 0; i < 30; i += 1) {
      const bit = document.createElement('i');
      bit.style.setProperty('--x', (Math.random() * 160 - 80).toFixed(1) + 'px');
      bit.style.setProperty('--y', (-40 - Math.random() * 90).toFixed(1) + 'px');
      bit.style.setProperty('--r', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      bit.style.setProperty('--d', (Math.random() * 0.35).toFixed(2) + 's');
      bit.style.background = colours[i % colours.length];
      shell.appendChild(bit);
    }
    window.setTimeout(() => { shell.remove(); }, 2600);
  }
}

/* -------------------------------------------------------------
   PROFILE + SOCIAL + RESUME
   ------------------------------------------------------------- */
function applyProfile() {
  const profile = state.content.profile;

  const emailLinks = ['#contactEmail', '#footerEmail'];
  emailLinks.forEach((selector) => {
    const link = $(selector);
    if (link) link.href = 'mailto:' + profile.email;
  });
  const emailText = $('#contactEmailText');
  if (emailText) emailText.textContent = profile.email;

  $$('#heroResume, #topResume, #sheetResume, #contactResume, #footerResume').forEach((link) => {
    link.href = profile.resume;
    link.setAttribute('download', 'Jayashankar_Resume.pdf');
  });
}

function socialAnchor(item, variant) {
  const external = /^https?:/i.test(item.url);
  const attrs = external ? ' target="_blank" rel="noopener"' : '';
  const icon = SOCIAL_ICONS[item.platform] || '';
  const name = esc(item.label);
  const cursor = esc(item.label.toUpperCase());
  const badge = `<span class="social-ico__badge" aria-hidden="true">${icon}</span>`;

  if (variant === 'footer') {
    return `<a class="social-ico" href="${esc(item.url)}"${attrs} aria-label="${name}" title="${name} — opens in a new tab" data-cursor="${cursor}">${badge}<span class="social-ico__name">${name}</span></a>`;
  }
  if (variant === 'contact') {
    return `<li><a class="social-ico" href="${esc(item.url)}"${attrs} aria-label="${name}" title="${name} — opens in a new tab" data-cursor="${cursor}">${badge}<span class="social-ico__name">${name}</span></a></li>`;
  }
  return `<li><a class="social-ico" href="${esc(item.url)}"${attrs} aria-label="${name}" title="${name} — opens in a new tab" data-tip="${name}" data-cursor="${cursor}">${badge}<span class="social-ico__name">${name}</span></a></li>`;
}

function renderSocial() {
  const social = state.content.social;

  const hero = $('#heroSocial');
  if (hero) hero.innerHTML = social.map((item) => socialAnchor(item, 'hero')).join('');

  const contact = $('#contactLinks');
  if (contact) contact.innerHTML = social.map((item) => socialAnchor(item, 'contact')).join('');

  const footer = $('#footerSocial');
  if (footer) footer.innerHTML = social.map((item) => socialAnchor(item, 'footer')).join('');

  const sheet = $('#sheetSocial');
  if (sheet) sheet.innerHTML = social.map((item) => socialAnchor(item, 'footer')).join('');
}

/* -------------------------------------------------------------
   IGNITION
   ------------------------------------------------------------- */
const ignitionEl = $('#ignition');
const igniterEl = $('#igniter');
const coverEl = $('#ignitionCover');
const startEl = $('#startBtn');
const lidEl = $('#ignitionLid');
const hintEl = $('#ignitionHint');

let armed = false;
let started = false;

/* ---------------- engine sound (user initiated) ---------------- */
const soundEl = $('#ignSound');
let soundOn = (() => { try { return localStorage.getItem('jp-sound') !== 'off'; } catch (err) { return true; } })();
let audioCtx = null;
let engineNodes = null;

function paintSoundLabel() {
  if (!soundEl) return;
  soundEl.textContent = soundOn ? 'Sound on' : 'Sound off';
  soundEl.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
}
paintSoundLabel();

if (soundEl) soundEl.addEventListener('click', () => {
  soundOn = !soundOn;
  try { localStorage.setItem('jp-sound', soundOn ? 'on' : 'off'); } catch (err) { /* private mode */ }
  paintSoundLabel();
  if (!soundOn) stopEngine();
});

function startEngine() {
  if (!soundOn) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx || new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime;
    const master = audioCtx.createGain();
    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const o1 = audioCtx.createOscillator();
    const o2 = audioCtx.createOscillator();
    o1.type = 'sawtooth';
    o2.type = 'square';
    o1.frequency.setValueAtTime(22, t);
    o2.frequency.setValueAtTime(33, t);
    o1.frequency.exponentialRampToValueAtTime(48, t + 0.5);
    o2.frequency.exponentialRampToValueAtTime(72, t + 0.5);
    o1.frequency.exponentialRampToValueAtTime(150, t + 0.95);
    o2.frequency.exponentialRampToValueAtTime(225, t + 0.95);
    o1.frequency.exponentialRampToValueAtTime(58, t + 1.9);
    o2.frequency.exponentialRampToValueAtTime(87, t + 1.9);
    master.gain.setValueAtTime(0.0001, t);
    master.gain.exponentialRampToValueAtTime(0.28, t + 0.35);
    master.gain.exponentialRampToValueAtTime(0.14, t + 2);
    o1.connect(lp);
    o2.connect(lp);
    lp.connect(master);
    master.connect(audioCtx.destination);
    o1.start(t);
    o2.start(t);
    engineNodes = { o1, o2, master };
  } catch (err) { /* audio is optional */ }
}

function stopEngine() {
  const nodes = engineNodes;
  const ctx = audioCtx;
  if (!nodes || !ctx) return;
  try {
    const t = ctx.currentTime;
    nodes.master.gain.cancelScheduledValues(t);
    nodes.master.gain.setValueAtTime(Math.max(nodes.master.gain.value, 0.0001), t);
    nodes.master.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    nodes.o1.frequency.exponentialRampToValueAtTime(18, t + 0.6);
    nodes.o2.frequency.exponentialRampToValueAtTime(27, t + 0.6);
    nodes.o1.stop(t + 0.65);
    nodes.o2.stop(t + 0.65);
  } catch (err) { /* already stopped */ }
  engineNodes = null;
}

function armIgnition() {
  if (armed || started) return;
  armed = true;
  ignitionEl.classList.add('is-open');
  igniterEl.classList.add('is-armed');
  if (lidEl) { lidEl.classList.remove('is-closed'); lidEl.classList.add('is-open'); }
  coverEl.setAttribute('aria-expanded', 'true');
  coverEl.setAttribute('aria-label', 'Close the ignition cover');
  startEl.disabled = false;
  hintEl.textContent = 'Press start';
  const stateEl = $('#ignState');
  if (stateEl) stateEl.textContent = 'ARMED';
  const revEl = $('#ignRev');
  if (revEl) revEl.textContent = '1200';
  if (!reduced) {
    window.setTimeout(() => startEl.focus({ preventScroll: true }), 520);
  } else {
    startEl.focus({ preventScroll: true });
  }
}

function disarmIgnition() {
  if (!armed || started) return;
  armed = false;
  ignitionEl.classList.remove('is-open', 'is-armed');
  if (lidEl) { lidEl.classList.add('is-closed'); lidEl.classList.remove('is-open'); }
  coverEl.setAttribute('aria-expanded', 'false');
  coverEl.setAttribute('aria-label', 'Open the ignition cover');
  startEl.disabled = true;
  hintEl.textContent = 'Lift the cover';
  const stateEl = $('#ignState');
  if (stateEl) stateEl.textContent = 'STANDBY';
  const revEl = $('#ignRev');
  if (revEl) revEl.textContent = '0000';
}

function boot(skipped) {
  if (started) return;
  started = true;

  if (!armed) {
    ignitionEl.classList.add('is-open');
    coverEl.setAttribute('aria-expanded', 'true');
  }

  ignitionEl.classList.add('is-fired', 'is-pressed');
  igniterEl.classList.add('is-armed');
  if (lidEl) { lidEl.classList.remove('is-closed'); lidEl.classList.add('is-open'); }
  startEl.setAttribute('aria-pressed', 'true');
  if (!reduced) startEngine();
  hintEl.textContent = 'Ignition live';
  const stateEl = $('#ignState');
  if (stateEl) stateEl.textContent = 'ENGAGED';
  const revEl = $('#ignRev');
  if (revEl) revEl.textContent = '7800';

  /* press → dashboard lights → launch → arrive. Nothing here is
     required to read the portfolio; reduced motion skips straight
     to the hero. */
  const pressDelay = reduced ? 0 : skipped ? 60 : 210;
  const launchDelay = reduced ? 0 : skipped ? 120 : 820;
  startEl.classList.add('is-pressed');

  const delay = pressDelay + launchDelay;
  window.setTimeout(() => {
    startEl.classList.remove('is-pressed');
    ignitionEl.classList.remove('is-pressed');
    ignitionEl.classList.add('is-fired');
    if (!reduced && !skipped) {
      ignitionEl.classList.add('is-launching');
      document.body.classList.add('is-launching');
    }
  }, pressDelay);

  window.setTimeout(() => {
    ignitionEl.classList.add('is-dismissed');
    document.body.classList.remove('is-launching');
    document.body.classList.remove('is-locked');
    document.body.classList.add('is-live');
    document.documentElement.classList.remove('is-modal');
    observeReveals(document);
    needsScroll = true;
    state.ready = true;
    playHeroVideo();

    window.setTimeout(() => { ignitionEl.hidden = true; }, reduced ? 80 : 1300);
    window.setTimeout(stopEngine, 1400);

    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }), 60);
      }
    }
  }, delay);
}

if (coverEl) coverEl.addEventListener('click', () => {
  if (started) return;
  if (armed) disarmIgnition();
  else armIgnition();
});
if (startEl) startEl.addEventListener('click', () => boot(false));
const skipEl = $('#skipIntro');
if (skipEl) skipEl.addEventListener('click', () => boot(true));

/* the bay behind the start button: dust, parallax, live readout */
function initIgnitionScene() {
  const dust = $('#ignitionDust');
  if (dust && !dust.childElementCount) {
    let markup = '';
    for (let i = 0; i < 30; i += 1) {
      const x = (Math.random() * 100).toFixed(2);
      const y = (Math.random() * 100).toFixed(2);
      const size = (Math.random() * 2 + 1).toFixed(2);
      const delay = (Math.random() * 9).toFixed(2);
      const duration = (7 + Math.random() * 9).toFixed(2);
      const drift = (Math.random() * 46 - 23).toFixed(0);
      markup += `<i style="--x:${x};--y:${y};--s:${size}px;--d:${delay}s;--t:${duration}s;--dr:${drift}px"></i>`;
    }
    dust.innerHTML = markup;
  }

  if (ignitionEl && finePointer && !reduced) {
    let queued = false;
    ignitionEl.addEventListener('pointermove', (event) => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(() => {
        ignitionEl.style.setProperty('--mx', (event.clientX / window.innerWidth - 0.5).toFixed(3));
        ignitionEl.style.setProperty('--my', (event.clientY / window.innerHeight - 0.5).toFixed(3));
        queued = false;
      });
    }, { passive: true });
  }
}

initIgnitionScene();

/* -------------------------------------------------------------
   SCROLL CHOREOGRAPHY — split headings into words that rise in
   ------------------------------------------------------------- */
const SPLIT_SELECTOR = '.section__title, .contact__title, .garage__title';

function splitWords(el) {
  if (!el || el.dataset.split) return;
  el.dataset.split = '1';
  let wordIndex = 0;

  const walk = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const text = child.textContent;
        if (!text.trim()) return;
        const fragment = document.createDocumentFragment();
        text.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) { fragment.appendChild(document.createTextNode(part)); return; }
          const outer = document.createElement('span');
          outer.className = 'w';
          outer.style.setProperty('--wi', wordIndex++);
          const inner = document.createElement('span');
          inner.className = 'w__i';
          inner.textContent = part;
          outer.appendChild(inner);
          fragment.appendChild(outer);
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === 1 && child.tagName !== 'BR' && !child.classList.contains('w')) {
        walk(child);
      }
    });
  };

  walk(el);
  if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
}

function prepareHeadings() {
  $$(SPLIT_SELECTOR).forEach(splitWords);
}

/* the hero name must always sit on one line inside the shell */
const heroNameEl = $('#heroName');

function fitHeroName() {
  if (!heroNameEl) return;
  heroNameEl.style.fontSize = '';
  const available = heroNameEl.clientWidth;
  if (!available) return;
  let width = heroNameEl.scrollWidth;
  let guard = 0;
  while (width > available && guard < 6) {
    const current = parseFloat(window.getComputedStyle(heroNameEl).fontSize) || 64;
    heroNameEl.style.fontSize = Math.max(18, current * (available / width) * 0.988).toFixed(2) + 'px';
    width = heroNameEl.scrollWidth;
    guard += 1;
  }
}

/* -------------------------------------------------------------
   REVEAL OBSERVER
   ------------------------------------------------------------- */
let revealObserver = null;

function observeReveals(root) {
  if (reduced) {
    $$('[data-reveal]', root).forEach((el) => el.classList.add('is-revealed'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  }
  $$('[data-reveal]', root || document).forEach((el) => {
    if (!el.classList.contains('is-revealed')) revealObserver.observe(el);
  });
}

/* -------------------------------------------------------------
   SCROLL — the single source of progress for the whole page
   ------------------------------------------------------------- */
const topbarEl = $('#topbar');
const progressEl = $('#scrollProgress');
const garageSectionEl = $('#garage');
const garageTrackEl = $('#garageTrack');
const garageStageEl = $('#garageStage');
const heroMediaEl = $('.hero__media');
const portraitEl = $('.portrait');
const sectionEls = SECTIONS.map((section) => document.getElementById(section.id));
const stageEls = $$('.hero, .section, .garage');
const timelineEls = $$('[data-timeline]');

let needsScroll = true;
let garageSpan = 0;
let railLinks = [];
let navLinks = [];

function measureScroll() {
  garageSpan = garageTrackEl && garageStageEl
    ? Math.max(0, garageTrackEl.offsetHeight - garageStageEl.offsetHeight)
    : 0;
  needsScroll = true;
}

function updateActiveNav() {
  railLinks = railLinks.length ? railLinks : $$('#railList a');
  navLinks = navLinks.length ? navLinks : $$('.topbar__nav a');
  railLinks.forEach((link, index) => link.classList.toggle('is-active', index === state.activeSection));
  navLinks.forEach((link) => {
    const index = SECTIONS.findIndex((section) => '#' + section.id === link.getAttribute('href'));
    link.classList.toggle('is-active', index === state.activeSection);
  });
}

let roadTarget = 0;
let roadCurrent = 0;

function computeScroll() {
  const y = window.scrollY || window.pageYOffset || 0;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = clamp(y / max, 0, 1);

  if (progressEl) progressEl.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
  if (topbarEl) topbarEl.classList.toggle('is-scrolled', y > window.innerHeight * 0.35);

  let active = 0;
  sectionEls.forEach((el, index) => {
    if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.42) active = index;
  });
  if (progress > 0.995) active = SECTIONS.length - 1;
  if (active !== state.activeSection) {
    state.activeSection = active;
    updateActiveNav();
  }

  if (garageSectionEl) {
    const rect = garageSectionEl.getBoundingClientRect();
    const local = garageSpan > 0 ? clamp(-rect.top / garageSpan, 0, 1) : 0;
    state.garageProgress = local;
    if (state.garage) state.garage.setProgress(local);
    if (!state.garageRequested && rect.top < window.innerHeight * 1.6) requestGarage();
  }

  const roadEl = $('#experienceRoad');
  if (roadEl) {
    const rect = roadEl.getBoundingClientRect();
    const travel = rect.height + window.innerHeight * 0.15;
    roadTarget = clamp((window.innerHeight * 0.78 - rect.top) / Math.max(travel, 1), 0, 1);
  }

  if (heroMediaEl && y < window.innerHeight * 1.4) {
    heroMediaEl.style.setProperty('--hero-scale', (1.02 + Math.min(y / window.innerHeight, 1) * 0.075).toFixed(4));
  }

  if (portraitEl) {
    const rect = portraitEl.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      const ratio = clamp((window.innerHeight - rect.top) / window.innerHeight, 0, 1.4);
      portraitEl.style.setProperty('--parallax', (ratio * 14).toFixed(1));
    }
  }

  /* every section publishes its own scroll progress for parallax */
  stageEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 1.25 || rect.bottom < -window.innerHeight * 0.25) return;
    const local = clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0, 1);
    el.style.setProperty('--sp', local.toFixed(3));
  });

  /* timelines draw their rail while the reader scrolls them */
  timelineEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight || rect.bottom < 0) return;
    const local = clamp((window.innerHeight * 0.74 - rect.top) / (rect.height + window.innerHeight * 0.12), 0, 1);
    el.style.setProperty('--tl', local.toFixed(3));
  });
}

window.addEventListener('scroll', () => { needsScroll = true; }, { passive: true });
window.addEventListener('resize', measureScroll, { passive: true });
window.addEventListener('orientationchange', measureScroll, { passive: true });

/* -------------------------------------------------------------
   GARAGE — lazy Three.js showroom
   ------------------------------------------------------------- */
function showGarageError(message) {
  const box = $('#garageError');
  const text = $('#garageErrorText');
  if (text) text.textContent = message;
  if (box) box.hidden = false;
  const load = $('#garageLoad');
  if (load) load.classList.add('is-done');
}

function requestGarage() {
  if (state.garageRequested) return;
  state.garageRequested = true;

  import('./garage.js').then((module) => {
    state.garage = module.createGarage({
      onError: showGarageError,
      onReady: () => { needsScroll = true; }
    });
    state.garage.setProgress(state.garageProgress);
  }).catch((error) => {
    console.warn('[portfolio] showroom module failed —', error);
    showGarageError('The 3D showroom could not load. Check your connection and reload to try again.');
  });
}

if (garageSectionEl) {
  const garageObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      requestGarage();
      garageObserver.disconnect();
    }
  }, { rootMargin: '140% 0px 140% 0px' });
  garageObserver.observe(garageSectionEl);
}

/* -------------------------------------------------------------
   CUSTOM CURSOR + MAGNETIC BUTTONS + TILT
   ------------------------------------------------------------- */
const cursorEl = $('#cursor');
const cursorRing = $('.cursor__ring', cursorEl || document);
const cursorLabel = $('#cursorLabel');
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, px: 0, py: 0 };
const cursorPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let lastCursorX = pointer.x;
let lastCursorY = pointer.y;
let cursorRotation = 0;
let cursorVisible = finePointer && !reduced;
let glowEl = null;

if (cursorVisible) document.documentElement.classList.add('has-cursor');

/* a soft headlight pool that trails the pointer */
function initPointerGlow() {
  /* the soft pool that used to trail the pointer is gone: it read as a
     grey shadow over every hovered element */
  return;
}

initPointerGlow();

window.addEventListener('pointermove', (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;

  $$('[data-magnetic]').forEach((element) => {
    const rect = element.getBoundingClientRect();
    const dx = pointer.x - (rect.left + rect.width / 2);
    const dy = pointer.y - (rect.top + rect.height / 2);
    const inside = Math.hypot(dx, dy) < 130;
    element.style.transform = inside
      ? 'translate3d(' + (dx * 0.16).toFixed(1) + 'px,' + (dy * 0.16).toFixed(1) + 'px,0)'
      : '';
  });
}, { passive: true });

window.addEventListener('pointerover', (event) => {
  if (!cursorVisible) return;
  const labelled = event.target.closest('[data-cursor]');
  const interactive = event.target.closest('a, button, [role="tab"], input, label');
  if (labelled) {
    cursorLabel.textContent = labelled.dataset.cursor || '';
    cursorEl.classList.add('is-active');
  } else if (interactive) {
    cursorLabel.textContent = '';
    cursorEl.classList.add('is-active');
  } else {
    cursorLabel.textContent = '';
    cursorEl.classList.remove('is-active');
  }
});

window.addEventListener('pointerdown', () => cursorEl && cursorEl.classList.add('is-down'));
window.addEventListener('pointerup', () => cursorEl && cursorEl.classList.remove('is-down'));

function initTilt() {
  if (!finePointer || reduced) return;
  $$('.case__frame[data-tilt]').forEach((media) => {
    if (media.dataset.tiltBound) return;
    media.dataset.tiltBound = '1';
    media.addEventListener('pointermove', (event) => {
      const rect = media.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      media.style.transform = 'perspective(1100px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateZ(0)';
      media.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%');
      media.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
    });
    media.addEventListener('pointerleave', () => { media.style.transform = ''; });
  });
}

/* -------------------------------------------------------------
   PORTRAIT — 3D card that leans toward the pointer
   ------------------------------------------------------------- */
function initPortrait() {
  const scene = $('#portraitScene');
  const wrap = $('.portrait3d');
  if (!scene || !wrap || !finePointer || reduced) return;

  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };
  let frame = 0;

  const render = () => {
    current.x += (target.x - current.x) * 0.14;
    current.y += (target.y - current.y) * 0.14;
    wrap.style.setProperty('--rx', (-current.y * 10).toFixed(2) + 'deg');
    wrap.style.setProperty('--ry', (current.x * 12).toFixed(2) + 'deg');
    wrap.style.setProperty('--gx', ((current.x + 0.5) * 100).toFixed(1) + '%');
    wrap.style.setProperty('--gy', ((current.y + 0.5) * 100).toFixed(1) + '%');
    frame = (Math.abs(target.x - current.x) > 0.001 || Math.abs(target.y - current.y) > 0.001)
      ? window.requestAnimationFrame(render) : 0;
  };
  const kick = () => { if (!frame) frame = window.requestAnimationFrame(render); };

  scene.addEventListener('pointermove', (event) => {
    const rect = scene.getBoundingClientRect();
    target.x = (event.clientX - rect.left) / rect.width - 0.5;
    target.y = (event.clientY - rect.top) / rect.height - 0.5;
    kick();
  });
  scene.addEventListener('pointerleave', () => { target.x = 0; target.y = 0; kick(); });
}

/* -------------------------------------------------------------
   DRAWER
   ------------------------------------------------------------- */
const drawerEl = $('#drawer');
const drawerBody = $('#drawerBody');
let drawerOpener = null;

function drawerList(items) {
  return '<ul class="drawer__list">' + items.map((item) => '<li><span>' + esc(item) + '</span></li>').join('') + '</ul>';
}

function openProject(index) {
  const project = state.content.projects[index];
  if (!project || !drawerEl) return;

  drawerOpener = document.activeElement;
  drawerBody.innerHTML = `
    <header class="drawer__head">
      <div>
        <p class="drawer__kicker">${esc(project.status)} · ${pad(index + 1)} / ${pad(state.content.projects.length)}</p>
        <h2 class="drawer__title" id="drawerTitle">${esc(project.name)}</h2>
        <p class="drawer__sub">${esc(project.subtitle)}</p>
      </div>
      <button class="drawer__close" type="button" data-close-drawer aria-label="Close case study"></button>
    </header>
    <div class="drawer__meta">${project.tech.map((tech) => `<span>${esc(tech)}</span>`).join('')}</div>
    ${project.overview.length ? `<section class="drawer__section"><h4>Overview</h4>${project.overview.map((para) => `<p>${esc(para)}</p>`).join('')}</section>` : ''}
    ${project.problem ? `<section class="drawer__section"><h4>The problem</h4><p>${esc(project.problem)}</p></section>` : ''}
    ${project.features.length ? `<section class="drawer__section"><h4>What it does</h4>${drawerList(project.features)}</section>` : ''}
    ${project.contribution.length ? `<section class="drawer__section"><h4>${esc(project.contributionLabel)}</h4>${drawerList(project.contribution)}</section>` : ''}
    ${project.shots.length ? `<section class="drawer__section"><h4>Interface</h4><div class="drawer__shots">${project.shots.map((shot) => `<img src="${esc(shot)}" alt="${esc(project.name)} interface" loading="lazy">`).join('')}</div></section>` : ''}
    <div class="drawer__links">
      ${project.live ? `<a class="btn btn--solid" href="${esc(project.live)}" target="_blank" rel="noopener" data-cursor="LIVE"><span>Live demo</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>` : ''}
      ${project.github ? `<a class="btn btn--line" href="${esc(project.github)}" target="_blank" rel="noopener" data-cursor="CODE"><span>GitHub</span></a>` : ''}
      <button class="btn btn--line" type="button" data-close-drawer><span>Close</span></button>
    </div>`;

  drawerEl.classList.add('is-open');
  drawerEl.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('is-modal');

  const panel = $('.drawer__panel', drawerEl);
  if (panel) panel.focus({ preventScroll: true });
}

function closeDrawer() {
  if (!drawerEl || !drawerEl.classList.contains('is-open')) return;
  drawerEl.classList.remove('is-open');
  drawerEl.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.remove('is-modal');
  if (drawerOpener && typeof drawerOpener.focus === 'function') drawerOpener.focus({ preventScroll: true });
}

if (drawerEl) {
  drawerEl.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-drawer]')) closeDrawer();
  });
}

const projectListEl = $('#projectList');
if (projectListEl) {
  projectListEl.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-project]');
    const external = event.target.closest('a');
    if (external) return;
    if (opener) openProject(Number(opener.dataset.project));
  });
}

/* -------------------------------------------------------------
   SHEET (mobile navigation)
   ------------------------------------------------------------- */
const sheetEl = $('#navSheet');
const menuBtn = $('#menuBtn');

function openSheet() {
  if (!sheetEl) return;
  sheetEl.classList.add('is-open');
  sheetEl.setAttribute('aria-hidden', 'false');
  if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
  document.documentElement.classList.add('is-modal');
  const close = $('[data-close-sheet]', sheetEl);
  if (close) close.focus({ preventScroll: true });
}

function closeSheet() {
  if (!sheetEl || !sheetEl.classList.contains('is-open')) return;
  sheetEl.classList.remove('is-open');
  sheetEl.setAttribute('aria-hidden', 'true');
  if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('is-modal');
  if (menuBtn) menuBtn.focus({ preventScroll: true });
}

if (menuBtn) menuBtn.addEventListener('click', () => {
  if (sheetEl && sheetEl.classList.contains('is-open')) closeSheet(); else openSheet();
});
if (sheetEl) {
  sheetEl.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-sheet]')) closeSheet();
    if (event.target.closest('[data-sheet-link]')) closeSheet();
  });
}

/* -------------------------------------------------------------
   ANCHORS
   ------------------------------------------------------------- */
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const id = link.getAttribute('href').slice(1);
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  closeSheet();
  closeDrawer();
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  if (window.history && window.history.replaceState) window.history.replaceState(null, '', '#' + id);
});

/* -------------------------------------------------------------
   CONTACT + CLOCK
   ------------------------------------------------------------- */
const copyBtn = $('#copyEmail');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const label = $('span', copyBtn);
    const email = state.content.profile.email;
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch (error) {
      const field = document.createElement('textarea');
      field.value = email;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch (error2) { copied = false; }
      field.remove();
    }
    if (!label) return;
    const original = label.textContent;
    label.textContent = copied ? 'Copied ✓' : 'Select the address above';
    window.setTimeout(() => { label.textContent = original; }, 1800);
  });
}

/* -------------------------------------------------------------
   CONTACT FORM — validated, honeypotted, rate-limited delivery
   through EmailJS. With no keys configured the form never claims a
   send: it opens the visitor's mail app with the message ready.
   ------------------------------------------------------------- */
const contactForm = $('#contactForm');
if (contactForm) {
  const statusEl = $('#contactStatus');
  const submitEl = $('#contactSubmit');
  const honeypot = contactForm.querySelector('[name="company"]');
  const RATE_KEY = 'js-contact-last';
  const RATE_MS = 45000;

  const validators = {
    name: (value) => (value.trim().length >= 2 ? '' : 'Please enter your name.'),
    email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : 'Enter a valid email address.'),
    subject: (value) => (value.trim().length >= 3 ? '' : 'Add a short subject.'),
    message: (value) => (value.trim().length >= 10 ? '' : 'Tell me a little more — at least 10 characters.')
  };

  const setStatus = (text, kind) => {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = 'contact-form__status mono' + (kind ? ' is-' + kind : '');
  };

  const checkField = (name) => {
    const input = contactForm.elements[name];
    const error = contactForm.querySelector('[data-err-for="' + name + '"]');
    if (!input || !validators[name] || !error) return true;
    const message = validators[name](input.value);
    error.textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    input.closest('.field').classList.toggle('has-error', Boolean(message));
    return !message;
  };

  Object.keys(validators).forEach((name) => {
    const input = contactForm.elements[name];
    if (!input) return;
    input.addEventListener('blur', () => checkField(name));
    input.addEventListener('input', () => {
      const error = contactForm.querySelector('[data-err-for="' + name + '"]');
      if (error && error.textContent) checkField(name);
    });
  });

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitEl && submitEl.disabled) return;

    if (honeypot && honeypot.value.trim()) {
      setStatus('This message was flagged as spam. Please email me directly instead.', 'error');
      return;
    }

    const fields = {
      name: contactForm.elements.name.value.trim(),
      email: contactForm.elements.email.value.trim(),
      subject: contactForm.elements.subject.value.trim(),
      message: contactForm.elements.message.value.trim()
    };

    const results = Object.keys(validators).map((name) => checkField(name));
    if (results.includes(false)) {
      setStatus('Check the highlighted fields and try again.', 'error');
      const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    let last = 0;
    try { last = Number(window.localStorage.getItem(RATE_KEY) || 0); } catch (error) { last = 0; }
    if (Date.now() - last < RATE_MS) {
      const wait = Math.ceil((RATE_MS - (Date.now() - last)) / 1000);
      setStatus('Please wait ' + wait + 's before sending another message.', 'error');
      return;
    }

    const env = window.SITE_ENV || {};
    const configured = Boolean(env.EMAILJS_PUBLIC_KEY && env.EMAILJS_SERVICE_ID && env.EMAILJS_TEMPLATE_ID);

    if (!configured) {
      const body = 'Name: ' + fields.name + '\nEmail: ' + fields.email + '\n\n' + fields.message;
      const mailto = 'mailto:' + state.content.profile.email
        + '?subject=' + encodeURIComponent('[Portfolio] ' + fields.subject)
        + '&body=' + encodeURIComponent(body);
      setStatus('Email delivery is not configured yet — opening your mail app with the message ready to send.', 'warn');
      window.location.href = mailto;
      return;
    }

    const originalLabel = submitEl ? $('span', submitEl).textContent : '';
    if (submitEl) {
      submitEl.disabled = true;
      submitEl.setAttribute('aria-busy', 'true');
      const label = $('span', submitEl);
      if (label) label.textContent = 'Sending…';
    }
    setStatus('Sending your message…', 'pending');

    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: env.EMAILJS_SERVICE_ID,
          template_id: env.EMAILJS_TEMPLATE_ID,
          user_id: env.EMAILJS_PUBLIC_KEY,
          template_params: {
            from_name: fields.name,
            from_email: fields.email,
            reply_to: fields.email,
            subject: fields.subject,
            message: fields.message,
            to_email: state.content.profile.email
          }
        })
      });
      if (!response.ok) throw new Error('EmailJS responded ' + response.status);

      try { window.localStorage.setItem(RATE_KEY, String(Date.now())); } catch (error) { /* storage blocked */ }
      contactForm.reset();
      Object.keys(validators).forEach((name) => {
        const error = contactForm.querySelector('[data-err-for="' + name + '"]');
        const input = contactForm.elements[name];
        if (error) error.textContent = '';
        if (input) {
          input.setAttribute('aria-invalid', 'false');
          input.closest('.field').classList.remove('has-error');
        }
      });
      setStatus('Message sent. Thank you — I will reply to ' + fields.email + ' soon.', 'success');
    } catch (error) {
      setStatus('The message could not be sent. Please try again or email ' + state.content.profile.email + ' directly.', 'error');
    } finally {
      if (submitEl) {
        submitEl.disabled = false;
        submitEl.removeAttribute('aria-busy');
        const label = $('span', submitEl);
        if (label) label.textContent = originalLabel || 'Send message';
      }
    }
  });
}

function tickClock() {
  const el = $('#heroClock');
  if (!el) return;
  try {
    el.textContent = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata'
    }).format(new Date());
  } catch (error) {
    el.textContent = new Date().toTimeString().slice(0, 5);
  }
}

/* -------------------------------------------------------------
   KEYBOARD
   ------------------------------------------------------------- */
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (drawerEl && drawerEl.classList.contains('is-open')) closeDrawer();
    else if (sheetEl && sheetEl.classList.contains('is-open')) closeSheet();
  }

  if (event.key === 'Tab') {
    const modal = drawerEl && drawerEl.classList.contains('is-open')
      ? drawerEl
      : sheetEl && sheetEl.classList.contains('is-open') ? sheetEl : null;
    if (!modal) return;
    const focusable = $$('a[href], button:not([disabled]), [tabindex="0"]', modal)
      .filter((el) => el.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

/* -------------------------------------------------------------
   HERO VIDEO
   ------------------------------------------------------------- */
const heroVideo = $('#heroVideo');

function playHeroVideo() {
  if (!heroVideo) return;
  const attempt = heroVideo.play();
  if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
}

if (heroVideo) {
  /* this clip opens on a dark fade — start inside the lit section */
  const START_AT = 8.4;
  const LOOP_END = 22.4;
  const seekIntoLight = () => {
    try {
      if (Number.isFinite(heroVideo.duration) && heroVideo.duration > LOOP_END && heroVideo.currentTime < 1) {
        heroVideo.currentTime = START_AT;
      }
    } catch (error) { /* some mobile browsers reject early seeks */ }
  };
  heroVideo.addEventListener('loadedmetadata', seekIntoLight, { once: true });
  heroVideo.addEventListener('timeupdate', () => {
    if (heroVideo.currentTime > LOOP_END) heroVideo.currentTime = START_AT;
  });

  const markReady = () => heroVideo.classList.add('is-ready');
  ['loadeddata', 'canplay', 'playing', 'timeupdate'].forEach((type) => {
    heroVideo.addEventListener(type, markReady, { once: type !== 'timeupdate' });
  });
  if (heroVideo.readyState >= 2) markReady();
  heroVideo.addEventListener('error', () => {
    heroVideo.classList.remove('is-ready');
    console.warn('[portfolio] hero video unavailable — showing the cinematic fallback');
  });
  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!state.ready) return;
      if (entry.isIntersecting) {
        const play = heroVideo.play();
        if (play && typeof play.catch === 'function') play.catch(() => {});
      } else {
        heroVideo.pause();
      }
    });
  }, { threshold: 0.05 });
  heroObserver.observe(heroVideo);
}

/* -------------------------------------------------------------
   REMOTE CONTENT
   ------------------------------------------------------------- */
async function hydrate() {
  let raw = null;
  try {
    raw = await fetchPublished();
  } catch (error) {
    return;
  }
  if (!raw) return;

  const next = mapContent(raw, FALLBACK);
  if (!next || next === FALLBACK) return;
  state.content = next;

  applyProfile();
  renderSkills();
  renderProjects();
  renderRecord();
  renderSocial();
  observeReveals(document);
  console.info('[portfolio] published content loaded from Supabase');
}

/* -------------------------------------------------------------
   MAIN LOOP
   ------------------------------------------------------------- */
let lastFrame = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  if (needsScroll) {
    needsScroll = false;
    computeScroll();
  }

  const roadEl = $('#experienceRoad');
  if (roadEl) {
    roadCurrent += (roadTarget - roadCurrent) * (reduced ? 1 : 0.14);
    roadEl.style.setProperty('--road', roadCurrent.toFixed(4));
  }

  if (cursorVisible && cursorEl) {
    cursorPos.x += (pointer.x - cursorPos.x) * 0.22;
    cursorPos.y += (pointer.y - cursorPos.y) * 0.22;
    const dx = pointer.x - lastCursorX;
    const dy = pointer.y - lastCursorY;
    lastCursorX = pointer.x;
    lastCursorY = pointer.y;
    cursorRotation += clamp((dx + dy * 0.4) * 0.6, -9, 9) * dt * 8;
    cursorEl.style.transform = 'translate3d(' + cursorPos.x.toFixed(1) + 'px,' + cursorPos.y.toFixed(1) + 'px,0)';
    if (cursorRing) cursorRing.style.setProperty('--rot', cursorRotation.toFixed(1) + 'deg');
    if (glowEl) glowEl.style.transform = 'translate3d(' + cursorPos.x.toFixed(1) + 'px,' + cursorPos.y.toFixed(1) + 'px,0)';
  }

  window.requestAnimationFrame(loop);
}

/* -------------------------------------------------------------
   INIT
   ------------------------------------------------------------- */
renderNav();
applyProfile();
renderSkills();
renderProjects();
renderRecord();
  renderSocial();
  armConfetti();
  initCursor();
  initSkills();
prepareHeadings();
fitHeroName();
initPortrait();
tickClock();
window.setInterval(tickClock, 30000);

const yearEl = $('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

measureScroll();
computeScroll();
window.requestAnimationFrame(loop);

if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeroName);
window.addEventListener('resize', fitHeroName, { passive: true });

if (motionQuery.addEventListener) {
  motionQuery.addEventListener('change', (event) => {
    reduced = event.matches;
    if (reduced) $$('[data-reveal]').forEach((el) => el.classList.add('is-revealed'));
  });
}

hydrate();

