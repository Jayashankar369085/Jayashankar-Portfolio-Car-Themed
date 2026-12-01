/* =============================================================
   REMOTE CONTENT MAPPER
   Supabase rows are mapped onto the static content shape. Any
   column that is empty or missing keeps the local value, so the
   site never renders a blank section because of one bad row.
   ============================================================= */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function list(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim()) : [];
}

function dateLabel(value, precision) {
  if (!value) return '';
  const parts = String(value).split('-');
  const year = parts[0];
  const month = parts[1] ? MONTHS[Number(parts[1]) - 1] : null;
  const day = parts[2] ? String(Number(parts[2])) : null;
  if (precision === 'year' || !month) return year || '';
  if (precision === 'month' || !day) return month + ' ' + year;
  return day + ' ' + month + ' ' + year;
}

function certificateUrl(path) {
  const value = text(path);
  if (!value) return null;
  if (/^(https?:)?\/\//i.test(value) || value.startsWith('assets/')) return value;
  if (value.includes('/storage/v1/object/public/')) return value;
  const base = text((window.SITE_ENV || {}).SUPABASE_URL).replace(/\/+$/, '');
  if (!base) return null;
  return base + '/storage/v1/object/public/' + value.replace(/^\/+/, '');
}

function mapProjects(rows, fallback) {
  if (!rows.length) return fallback.projects;
  const local = new Map(fallback.projects.map((project) => [project.slug, project]));

  return rows.map((row) => {
    const base = local.get(row.slug) || {};
    const tech = list(row.full_tech).length ? list(row.full_tech) : list(row.tech);
    return {
      slug: text(row.slug) || base.slug,
      name: text(row.name) || base.name || 'Untitled project',
      subtitle: text(row.subtitle) || base.subtitle || '',
      status: text(row.status) || base.status || 'Completed',
      statusKind: text(row.status_kind) || base.statusKind || 'done',
      featured: Boolean(row.featured),
      tech: tech.length ? tech : base.tech || [],
      short: base.short || text(row.tagline) || text(row.subtitle),
      overview: list(row.overview).length ? list(row.overview) : base.overview || [],
      problem: text(row.problem) || base.problem || '',
      features: list(row.features).length ? list(row.features) : base.features || [],
      contribution: list(row.contribution).length ? list(row.contribution) : base.contribution || [],
      contributionLabel: text(row.contribution_label) || 'My contribution',
      cover: base.cover || null,
      shots: base.shots || [],
      live: text(row.live_url) || null,
      github: text(row.github_url) || null
    };
  });
}

function mapSkills(rows, fallback) {
  if (!rows.length) return fallback.skills;
  const meta = new Map(fallback.skills.map((group) => [group.name, group]));
  const groups = new Map();

  rows.forEach((row) => {
    const category = text(row.category) || 'General';
    if (!groups.has(category)) {
      const known = meta.get(category);
      groups.set(category, {
        name: category,
        mode: known ? known.mode : '',
        blurb: known ? known.blurb : '',
        items: []
      });
    }
    const name = text(row.name);
    if (name && !groups.get(category).items.includes(name)) groups.get(category).items.push(name);
  });

  const knownOrder = fallback.skills.map((group) => group.name).filter((name) => groups.has(name));
  const extra = [...groups.keys()].filter((name) => !meta.has(name));
  return [...knownOrder, ...extra].map((name) => groups.get(name)).filter((group) => group.items.length);
}

function mapExperiences(rows, fallback) {
  if (!rows.length) return fallback.experiences;
  return rows.map((row) => ({
    kind: text(row.experience_type) || 'Experience',
    title: text(row.title),
    org: text(row.organization),
    date: dateLabel(row.occurred_on, row.date_precision),
    description: text(row.description),
    certificate: certificateUrl(row.certificate_path),
    certificateName: text(row.certificate_name)
  }));
}

function mapHighlights(rows, fallback) {
  if (!rows.length) return fallback.highlights;
  return rows.map((row) => ({
    kind: text(row.kind) || 'Highlight',
    title: text(row.title),
    issuer: text(row.issuer),
    date: dateLabel(row.occurred_on, row.date_precision),
    description: text(row.description),
    certificate: certificateUrl(row.certificate_path),
    url: text(row.verification_url) || text(row.project_url) || text(row.profile_url) || null
  }));
}

function mapAchievements(rows, fallback) {
  if (!rows.length) return fallback.achievements;
  return rows.map((row) => ({
    title: text(row.title),
    range: text(row.range_label),
    description: text(row.description),
    tag: text(row.tag) || null,
    featured: Boolean(row.featured)
  }));
}

function mapSocial(rows, fallback) {
  if (!rows.length) return fallback.social;
  return rows
    .filter((row) => text(row.url))
    .map((row) => ({
      platform: text(row.platform) || 'link',
      label: text(row.label) || text(row.platform) || 'Link',
      url: text(row.url)
    }));
}

function applySettings(rows, profile) {
  if (!rows.length) return profile;
  const settings = {};
  rows.forEach((row) => {
    if (row && row.key) settings[row.key] = row.value;
  });

  const next = { ...profile };
  if (text(settings.contact_email)) next.email = text(settings.contact_email);
  if (text(settings.resume_url)) next.resume = text(settings.resume_url);
  return next;
}

/**
 * Merge published Supabase rows into the static content model.
 * Returns the untouched fallback when nothing usable came back.
 */
export function mapContent(raw, fallback) {
  if (!raw) return fallback;

  return {
    profile: applySettings(Array.isArray(raw.site_settings) ? raw.site_settings : [], fallback.profile),
    projects: mapProjects(Array.isArray(raw.projects) ? raw.projects : [], fallback),
    skills: mapSkills(Array.isArray(raw.skills) ? raw.skills : [], fallback),
    experiences: mapExperiences(Array.isArray(raw.experiences) ? raw.experiences : [], fallback),
    highlights: mapHighlights(Array.isArray(raw.highlights) ? raw.highlights : [], fallback),
    achievements: mapAchievements(Array.isArray(raw.achievements) ? raw.achievements : [], fallback),
    social: mapSocial(Array.isArray(raw.social_links) ? raw.social_links : [], fallback)
  };
}
