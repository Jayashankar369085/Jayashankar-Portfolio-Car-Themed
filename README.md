# Jayashankar — Portfolio V6

A static, automotive-inspired developer portfolio with a Supabase-backed admin
dashboard. Vanilla HTML, CSS and JavaScript — no build step, no framework.

## Run it locally

Serve the folder over HTTP (Three.js modules and `importmap` do not work from
`file://`):

```bash
python -m http.server 8137 --bind 127.0.0.1
# then open http://127.0.0.1:8137/
```

Admin dashboard: `http://127.0.0.1:8137/admin/`

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Public portfolio: ignition, hero, about, skills, projects, record, garage (passion), contact |
| `css/style.css` | Full design system — dark and light themes, editorial layout, garage stage |
| `css/v6.css` | Motion layer — word-stagger headings, scroll depth, flip-cap ignition, case files, 3D portrait |
| `js/main.js` | UI engine: theme, ignition, scroll progress, section nav, reveals, drawer, cursor, content rendering |
| `js/garage.js` | Three.js showroom (lazy loaded): DAE / FBX / GLB loaders, scroll-driven carousel |
| `js/config.js` | Public runtime config (`window.SITE_ENV`) — Supabase URL + publishable key |
| `js/data.js` | Static content (source of truth when Supabase is unavailable) + published-row fetch |
| `js/remote-content.js` | Maps Supabase rows onto the static content shape |
| `assets/models/*` | Thar Roxx (`.dae`), Fortuner (`.fbx` + textures), Defender (`.glb`) |
| `assets/video/bmw.mp4` | Hero background film |
| `assets/images/cars/*.png` | Photo fallback shown while a model streams in |
| `admin/` | Admin dashboard (`/admin`) |
| `supabase/migrations/` | Versioned schema, seed and follow-up migrations |
| `_backup/pre-v5-2026-12-01/` | Copy of the pre-redesign code (safe to delete after review) |

## Content

`js/data.js` holds the complete fallback: profile, skills, seven projects,
experiences, highlights, achievements and social links.

When `js/config.js` contains a Supabase publishable key, `js/data.js` reads the
published rows once per page load, `js/remote-content.js` maps them into the
same shape, and the sections re-render. Any failed request, missing column or
missing table silently keeps the static content — the page never renders empty.
Only the publishable/anon key belongs in the browser; RLS protects the data.

### Turning on Supabase

1. Copy the project's publishable (anon) key from Supabase → Settings → API.
2. Paste it into `js/config.js` as `SUPABASE_ANON_KEY`.
3. Reload. `/admin` uses the same file.

While the key is empty the portfolio uses its static content and the admin
dashboard shows its "not configured" notice.

## Scroll behaviour

Sections build themselves as they enter: headings split into words that rise, each section publishes
its own scroll progress for parallax, and the garage is a sticky stage driven by vertical scroll.
Nothing is pinned except the showroom, and `prefers-reduced-motion` turns all of it off.

## Garage

Three real models, loaded sequentially and lazily, in this order:
Mahindra Thar Roxx → Toyota Fortuner → Land Rover Defender.
The Thar is marked **Owned**; the Fortuner and Defender are marked **Dream car**.
Paint swatches were removed in V6 — the models keep their original finishes.

## Projects

Seven case files arranged like service records: numbered rows, a build-status disc,
technology chips, a browser-framed preview and filter buttons (All / Web / Mobile / AI / Vision).
"Open case file" opens the full case study drawer.

Vertical page scroll drives one continuous horizontal move through the
showroom. Each model is normalised to the same length, grounded on a contact
shadow and lit by a small studio rig with an environment map. Drag to orbit;
pinch (or Ctrl + wheel) to zoom. Rendering pauses when the stage is off-screen
or the tab is hidden, and GPU resources are disposed on unload.

Files and formats:

- Thar Roxx — `assets/models/thar/thar-roxx.dae` (Collada, Z-up, no image files;
  solid material colours)
- Fortuner — `assets/models/fortuner/fortuner.fbx` with textures in
  `assets/models/fortuner/textures/`
- Defender — `assets/models/defender/defender.glb` (embedded textures)

Models are ~12 MB / ~55 MB / ~35 MB. Compressing them (Blender → glTF + Draco,
or gltf.report) is the single biggest performance win available.

`assets/images/cars/fortuner.png` does not exist in this workspace, so the
photo fallback for that vehicle shows a typographic placeholder until the model
is ready. Adding the PNG restores it with no code change.

## Design

- Dark: charcoal, graphite, warm white, restrained orange accent.
- Light: ivory, sand, cream, charcoal type, same accent.
- Theme choice persists in `localStorage` and defaults to the OS preference.
- Motion respects `prefers-reduced-motion`; the custom cursor is desktop-only.
- One scroll listener and one animation frame loop drive the page UI; the
  showroom keeps its own frame loop and pauses when not visible.

## Deploy

`vercel.json` rewrites `/admin` to `admin/index.html`. Nothing else about the
existing static deployment changes.
