// Cloudflare Worker: serves the static site (ASSETS) and handles the contact form.
// Only /api/* reaches this code (see run_worker_first in wrangler.jsonc).
//
// Secrets / vars (set in the Cloudflare dashboard, never in the repo):
//   RESEND_API_KEY        Resend API key (secret)
//   TURNSTILE_SECRET_KEY  Turnstile secret key (secret)
//   CONTACT_TO            Where messages go (secret)
//   CONTACT_FROM          Sender, e.g. "Kyle's site <contact@send.kylepetzinger.com>" (var)

const MAX = { name: 100, email: 200, message: 5000 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, env) {
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  const done = (status, ok, error) =>
    wantsJson
      ? Response.json({ ok, error }, { status })
      : Response.redirect(new URL(`/contact/?${ok ? 'sent=1' : `error=${error}`}`, request.url), 303);

  let form;
  try {
    form = await request.formData();
  } catch {
    return done(400, false, 'invalid');
  }

  // Honeypot: real people never fill the hidden "website" field.
  if (form.get('website')) return done(200, true);

  const name = String(form.get('name') || '').trim().slice(0, MAX.name);
  const email = String(form.get('email') || '').trim().slice(0, MAX.email);
  const message = String(form.get('message') || '').trim().slice(0, MAX.message);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return done(400, false, 'invalid');

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) return done(503, false, 'unavailable');

  if (env.TURNSTILE_SECRET_KEY) {
    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: String(form.get('cf-turnstile-response') || ''),
        remoteip: request.headers.get('cf-connecting-ip') || '',
      }),
    }).then((r) => r.json()).catch(() => ({ success: false }));
    if (!verify.success) return done(400, false, 'spam');
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      reply_to: email,
      subject: `Site message from ${name}`,
      text: `${message}\n\n— ${name} <${email}>\nSent from kylepetzinger.com/contact`,
    }),
  });
  if (!res.ok) {
    console.error('Resend error', res.status, await res.text());
    return done(502, false, 'send');
  }
  return done(200, true);
}
