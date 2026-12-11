# Connect RSVP

The static invitation can stay on GitHub Pages. Choose email only for the simplest setup, or add the included Cloudflare Worker/D1 backend for shared attendance counts and approved public blessings.

## 1. Email notifications — Web3Forms

1. Open https://web3forms.com/ and create a form access key using the email that should receive RSVPs. Complete the email verification.
2. Put the form access key in `web3formsAccessKey` in the root `config.js`.
3. Publish the updated files. Submit one real test RSVP and check the inbox and spam folder.

The free plan currently allows 250 submissions per month. Browser-to-service submissions are required for the free plan; the frontend sends directly to `https://api.web3forms.com/submit`. Account tokens and email passwords are never needed. The browser access key is intentionally public. Web3Forms can filter spam, so successful API acceptance does not guarantee inbox delivery.

With only this key, email submission works, but shared counts and the public blessings list remain unavailable. Do not put a Formspree URL in `rsvpEndpoint`: that field expects the included counts/storage API, not an email provider.

Sources: https://web3forms.com/pricing and https://docs.web3forms.com/getting-started/api-reference

## 2. Shared responses — Cloudflare Worker + D1

Use your Cloudflare account and its available Workers/D1 plan. The database holds full names, attendance, party sizes, wishes, display consent, and a daily salted IP hash for basic rate limiting. The public API exposes only aggregate counts and approved, opted-in blessings with first names. Manage full records only through your authenticated Cloudflare dashboard.

Run these commands from `backend/` with Node and the official Wrangler CLI:

```sh
npx wrangler login
npx wrangler d1 create dwij-pushti-rsvps
```

Copy the returned database ID into `database_id` in `wrangler.toml`. Set `ALLOWED_ORIGIN` to the exact invitation origin, for example `https://yourname.github.io`, with no path or trailing slash. For a custom domain use that origin instead.

```sh
npx wrangler d1 execute dwij-pushti-rsvps --remote --file=schema.sql
npx wrangler secret put RATE_LIMIT_SALT
```

For the salt, enter a long random value that you keep private; it is used only to hash request IP addresses. Do not put this value in the frontend or GitHub. Then deploy:

```sh
npx wrangler deploy
```

Put the returned HTTPS Worker address in `rsvpEndpoint` in the root `config.js`. It must serve the API at its root. Keep `web3formsAccessKey` configured for email. Redeploy the static files to GitHub Pages.

Examples of the completed public frontend configuration:

```js
window.INVITATION_CONFIG = {
  rsvpEndpoint: 'https://dwij-pushti-rsvp.YOUR-SUBDOMAIN.workers.dev',
  web3formsAccessKey: 'YOUR-WEB3FORMS-FORM-ACCESS-KEY',
  publicUrl: 'https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/'
};
```

The hostnames and keys above are placeholders. No service has been deployed by this project yet. End-to-end delivery must be checked with your actual account configuration.

Cloudflare instructions: https://developers.cloudflare.com/d1/get-started/ and https://developers.cloudflare.com/workers/configuration/secrets/

## 3. Review and approve blessings

In your private Cloudflare D1 database console, inspect responses:

```sql
SELECT id, name, attendance, guests, wish, publish, approved, created_at
FROM rsvps ORDER BY created_at DESC;
```

Approve an opted-in blessing using its exact ID:

```sql
UPDATE rsvps SET approved = 1 WHERE id = 'THE-RESPONSE-ID' AND publish = 1;
```

Unapprove by setting `approved = 0`. The website fetches counts on page load and after an RSVP; reload to see newly approved wishes. Private wishes are never displayed even if approved accidentally. There is no public administration page.

## 4. Validate before inviting guests

- Submit an RSVP for a party of two; confirm one new record, +2 attending, and an email with the same details.
- Send wishes from afar; confirm attendance does not increase.
- Check that opted-in blessings stay hidden until approved; private wishes stay hidden.
- Check the final public WhatsApp link, clipboard action, scratch/reveal, and mobile layout.
- Check service quotas in your account and occasionally review the database for missing emails, duplicate guests, or abuse. The included basic rate limit is ten responses per IP hash per hour; it is not a full anti-bot service.

Backend validation without deployment: `node backend/check.mjs` from the project root. This uses an in-memory SQLite database and does not contact Web3Forms.
