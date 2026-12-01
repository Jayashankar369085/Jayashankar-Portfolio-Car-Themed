/* =============================================================
   PUBLIC CONFIGURATION — browser-safe values only.

   The Supabase publishable (anon) key is designed to be shipped
   to the browser and protected by Row Level Security. Never put a
   service-role key or the database password here.

   Set SUPABASE_ANON_KEY to your project's publishable key to turn
   on remote content for both the portfolio and /admin. While it is
   empty, the site uses its built-in static content and the admin
   dashboard shows its "not configured" notice.
   ============================================================= */
window.SITE_ENV = {
  SUPABASE_URL: 'https://clnqsitwiqzmikjuistr.supabase.co',
  SUPABASE_ANON_KEY: '',
  CONTENT_TIMEOUT_MS: 5000
};
