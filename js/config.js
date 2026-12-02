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
  CONTENT_TIMEOUT_MS: 5000,

  /* Contact form delivery (EmailJS). These three values are public by
     design — EmailJS keys are meant to run in the browser. Create a free
     service at https://dashboard.emailjs.com, add an email template with
     the variables from_name / reply_to / subject / message, then paste the
     IDs below (or into the matching placeholders in .env).
     Until they are filled the form validates and then opens the visitor's
     mail app with the message pre-filled, so nothing is silently faked. */
  EMAILJS_PUBLIC_KEY: 'HjUn0HZ0Gq0Z1JKMr',
  EMAILJS_SERVICE_ID: 'service_y64aff8',
  EMAILJS_TEMPLATE_ID: 'template_7b9zl0n'
};
