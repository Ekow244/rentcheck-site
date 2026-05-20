# RentCheck — verification intake site

Independent verification reports for tenants and landlords. Static marketing + intake website that captures structured intake, takes payment via Stripe, and delivers the investigation work off-platform.

Built with [Astro 5](https://astro.build) and [Tailwind CSS 4](https://tailwindcss.com). No backend, no database, no auth — intentionally. The constraint removes data-breach exposure and matches a high-touch artisan service model.

- **Live:** https://rentcheck.ca (once DNS is wired — see below)
- **Repo:** https://github.com/Ekow244/rentcheck-site
- **Stack:** Astro 5 · Tailwind 4 · Formspree (intake) · Stripe Payment Links (payment) · GitHub Pages (hosting)

---

## Table of contents

1. [Local development](#1-local-development)
2. [Configuration](#2-configuration)
3. [Deployment](#3-deployment)
4. [Custom domain + DNS](#4-custom-domain--dns)
5. [Transaction flow](#5-transaction-flow)
6. [Project structure](#6-project-structure)
7. [Common changes](#7-common-changes)
8. [Pre-launch checklist](#8-pre-launch-checklist)

---

## 1. Local development

Requires **Node 20+**.

```bash
git clone https://github.com/Ekow244/rentcheck-site.git
cd rentcheck-site
npm install
cp .env.example .env       # then edit .env with your local values
npm run dev                # http://localhost:4321
```

Scripts:

| Command | What it does |
|---|---|
| `npm run dev` | Astro dev server with hot reload |
| `npm run build` | Static output to `./dist` |
| `npm run preview` | Serves the built site (mirrors prod) |
| `npm run generate-pdfs` | Regenerates `public/consent-form.pdf` and `public/sample-report.pdf` from `scripts/generate-pdfs.mjs` |

---

## 2. Configuration

Three external services need credentials. All three sets of values are read from build-time environment variables (`PUBLIC_*`), so they can be driven from GitHub repo Variables without code changes. Defaults and placeholders live in [`src/config.ts`](src/config.ts) — this is the single source of truth for everything site-wide.

### 2.1 Email recipients

Every intake submission goes to **two** email addresses:

- **Primary recipient** — set as the destination email *in your Formspree dashboard* (per-form setting).
- **CC recipient** — passed into every form as a hidden `_cc` field, sourced from `PUBLIC_PARTNER_EMAIL`.

In addition, `PUBLIC_OPERATOR_EMAIL` drives every `mailto:` link, the footer, and contact-page references — so visitors see this address on the site.

| Variable | Used for | Example |
|---|---|---|
| `PUBLIC_OPERATOR_EMAIL` | Footer, contact links, mailto refs (and should match your Formspree dashboard destination) | `hello@rentcheck.ca` |
| `PUBLIC_PARTNER_EMAIL` | Hidden `_cc` field on every intake submission | `partner@rentcheck.ca` |
| `PUBLIC_FORMSPREE_ENDPOINT` | The form's POST target | `https://formspree.io/f/abc123xyz` |

**Set them in two places:**

1. **For local dev** — copy `.env.example` to `.env` and fill in.
2. **For production** — GitHub repo → Settings → Secrets and variables → Actions → **Variables** tab → add each one.

> These are **not** secrets. They are inlined into the static HTML/JS at build time and visible in page source. Use **Variables** (not Secrets) so they're easy to view, edit, and rotate.

### 2.2 Formspree

1. Create a Formspree account: https://formspree.io
2. Create a new form (one is fine — both flows use the same endpoint and are distinguished by the hidden `_form` field).
3. **Important** — set the destination email in Formspree's dashboard to match `PUBLIC_OPERATOR_EMAIL`. This is where Formspree actually sends mail.
4. Copy the form endpoint (looks like `https://formspree.io/f/abc123xyz`) and set it as `PUBLIC_FORMSPREE_ENDPOINT`.

**File uploads — important caveat:** the landlord intake form requires a signed consent PDF upload, and the tenant form optionally accepts screenshots and listing PDFs. Files only attach to the email on **paid Formspree plans** (currently Gold or higher — verify current pricing on Formspree's site). On the free plan, the rest of the submission still arrives but file attachments are silently dropped. Plan accordingly before launch.

Adjust file limits in [`src/config.ts`](src/config.ts) under `fileUpload` to match your Formspree plan's per-submission size limit. Defaults: 10 files, 25 MB total.

### 2.3 Stripe Payment Links

> **The six Stripe URLs in `config.ts` are placeholders.** Until you replace them, the intake form will redirect to `/thank-you?pending=1` after submission instead of taking the user to a real Stripe checkout. The intake still arrives in your inbox.

For each of the six tiers (3 tenant + 3 landlord), create a Payment Link in your Stripe dashboard:

1. Stripe Dashboard → Payment Links → **+ New**.
2. Create a one-off product matching the tier (e.g. "RentCheck — Tenant Full Check — $129 CAD"). Set the price exactly as shown in `config.ts → pricing.*.*.price`.
3. Under **After payment**, set the redirect URL to:
   ```
   https://rentcheck.ca/thank-you?tier=<TIER>&side=<SIDE>
   ```
   Examples:
   - Tenant Full Check → `https://rentcheck.ca/thank-you?tier=full&side=tenant`
   - Landlord Premium Screen → `https://rentcheck.ca/thank-you?tier=premium&side=landlord`

   The `/thank-you` page reads these query params to render the correct SLA deadline and the `.ics` calendar event.
4. Copy the generated `https://buy.stripe.com/...` URL.
5. Paste it into the matching slot in [`src/config.ts`](src/config.ts) under `stripePaymentLinks.tenant.*` or `stripePaymentLinks.landlord.*`. Commit and push — the next deploy picks it up.

Stripe Payment Links can be edited in the dashboard later (price, success URL, even disabled/re-enabled) without changing the URL itself, so you only update `config.ts` once per tier.

---

## 3. Deployment

The repository ships with a GitHub Actions workflow at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) that builds the site and publishes it to GitHub Pages on every push to `main`. It injects the three `PUBLIC_*` variables described above from the repo's Variables.

### One-time setup

1. Repo → Settings → **Pages** → Source: **GitHub Actions**.
2. Repo → Settings → Secrets and variables → Actions → **Variables** tab → add `PUBLIC_OPERATOR_EMAIL`, `PUBLIC_PARTNER_EMAIL`, `PUBLIC_FORMSPREE_ENDPOINT`.
3. (Once DNS is wired) Repo → Settings → Pages → **Enforce HTTPS** (becomes available after GitHub provisions the SSL certificate for the custom domain — usually within an hour).

### Day to day

```bash
git push                   # → workflow runs → site deployed in ~2 min
```

The workflow is concurrency-limited: if you push twice quickly, the in-progress run is cancelled and the latest commit deploys.

---

## 4. Custom domain + DNS

The repo includes a `public/CNAME` file with `rentcheck.ca` — Astro copies this into the build output so GitHub Pages picks up the custom-domain setting automatically.

### DNS records (at your registrar — Cloudflare, Namecheap, etc.)

| Type | Host | Value | Purpose |
|---|---|---|---|
| A | `@` (apex) | `185.199.108.153` | GitHub Pages |
| A | `@` (apex) | `185.199.109.153` | GitHub Pages |
| A | `@` (apex) | `185.199.110.153` | GitHub Pages |
| A | `@` (apex) | `185.199.111.153` | GitHub Pages |
| CNAME | `www` | `ekow244.github.io` | Redirect `www` to apex |

After DNS propagates (typically 5–60 minutes):

1. Repo → Settings → Pages — confirm the custom domain shows ✓ and a green "DNS check successful" message.
2. Wait up to an hour for GitHub to provision the SSL certificate.
3. Tick **Enforce HTTPS**.

If using Cloudflare for DNS, set the records to **DNS only** (grey cloud, not proxied) for the initial SSL provisioning. You can re-enable the proxy afterward if desired.

---

## 5. Transaction flow

1. User lands on `/`, picks tenant or landlord.
2. Reads the service page, picks a tier, clicks "Start a check".
3. Fills the 4-step intake form. State persists in `sessionStorage` so refreshes don't wipe progress.
4. On submit:
   - The form POSTs to Formspree (multipart, including any file uploads).
   - Formspree emails the operator (primary destination from its dashboard) and partner (via `_cc`).
   - The browser redirects to the Stripe Payment Link for the selected tier.
5. After Stripe checkout, Stripe redirects to `/thank-you?tier=<tier>&side=<side>`. The page renders the SLA deadline dynamically and offers an `.ics` calendar download.
6. Operator manually matches the Formspree submission to the Stripe payment by email address, runs the investigation off-platform, and delivers the PDF report by email within SLA.

If a Stripe Payment Link is still `REPLACE_ME`, the form redirects to `/thank-you?pending=1` instead — useful for testing intake delivery before Stripe is configured.

**Explicitly out of scope:** user accounts, in-browser report generation, database, server-side code.

---

## 6. Project structure

```
rentcheck-site/
├── src/
│   ├── pages/
│   │   ├── index.astro                Homepage
│   │   ├── verify-landlord.astro      Tenant-facing service page
│   │   ├── verify-tenant.astro        Landlord-facing service page
│   │   ├── intake/tenant.astro        Tenant 4-step intake form
│   │   ├── intake/landlord.astro      Landlord 4-step intake form (requires consent upload)
│   │   ├── thank-you.astro            Post-payment landing with dynamic SLA + .ics
│   │   ├── pricing.astro              Tenant/landlord tab switcher
│   │   ├── how-it-works.astro         Long-form process explainer
│   │   ├── faq.astro                  18 categorized FAQs
│   │   ├── about.astro
│   │   ├── contact.astro
│   │   └── legal/
│   │       ├── terms.astro
│   │       ├── privacy.astro          (PIPEDA-aware draft)
│   │       ├── acceptable-use.astro
│   │       └── refunds.astro
│   ├── components/
│   │   ├── Header.astro               Global nav + mobile menu
│   │   ├── Footer.astro
│   │   ├── Layout.astro               (in layouts/) base HTML, fonts, OG meta
│   │   ├── LegalLayout.astro          Legal page wrapper with lawyer-review banner
│   │   ├── PricingCard.astro
│   │   ├── FeatureCard.astro          Icon + title + body card used on service pages
│   │   ├── StatCard.astro             Homepage figure + source
│   │   └── IntakeProgress.astro       4-step progress bar
│   ├── styles/global.css              Tailwind v4 @theme tokens (brand, sage, ink, risk bands)
│   └── config.ts                      Single source of truth — pricing, SLAs, endpoints, file limits
├── public/
│   ├── favicon.svg
│   ├── consent-form.pdf               Generated by scripts/generate-pdfs.mjs
│   ├── sample-report.pdf              Generated by scripts/generate-pdfs.mjs
│   ├── robots.txt
│   └── CNAME                          → rentcheck.ca
├── scripts/
│   └── generate-pdfs.mjs              Regenerates the two placeholder PDFs
├── .github/workflows/deploy.yml       Build + deploy on push to main
├── .env.example                       Local-dev env template
├── astro.config.mjs                   site: https://rentcheck.ca
└── package.json
```

---

## 7. Common changes

### Update pricing

Edit `src/config.ts → pricing.tenant.*` or `pricing.landlord.*`. Every page (service pages, intake forms, pricing page, summary blocks) reads from here. Don't forget to update the corresponding Stripe Payment Link price to match — Stripe is the source of truth for what's actually charged.

### Update the SLAs

`src/config.ts → sla.tenant.*` and `sla.landlord.*`. The `/thank-you` page deadline calculation reads these.

### Update the file upload limits

`src/config.ts → fileUpload`. Reflect your Formspree plan's actual per-submission limit. The client-side validation enforces these so users see a clean error before submitting.

### Add or replace a testimonial

Homepage section currently uses three sample placeholders. Find them in `src/pages/index.astro` under `<!-- TESTIMONIALS (sample) -->`. Replace the quote text and attribution. Drop the "Sample quotes" subtitle when you have real ones.

### Add a new FAQ

`src/pages/faq.astro` → `categories` array at the top. Add the question to the relevant category or create a new category object.

### Regenerate the placeholder PDFs

Edit `scripts/generate-pdfs.mjs` (uses `pdfkit`), then:

```bash
npm run generate-pdfs
```

Output overwrites `public/consent-form.pdf` and `public/sample-report.pdf`. The consent form should eventually be reviewed by a lawyer in your jurisdiction.

### Update legal pages

Each page in `src/pages/legal/` is a draft. The `LegalLayout` component automatically shows a "Lawyer-review TODO" banner — remove the banner from `src/components/LegalLayout.astro` once the page has been reviewed by counsel.

---

## 8. Pre-launch checklist

Things to do before the site is publicly promoted:

- [ ] Create Formspree account, configure form destination = `PUBLIC_OPERATOR_EMAIL`.
- [ ] Decide whether to upgrade Formspree to a paid plan for file attachments.
- [ ] Set `PUBLIC_OPERATOR_EMAIL`, `PUBLIC_PARTNER_EMAIL`, `PUBLIC_FORMSPREE_ENDPOINT` as GitHub repo Variables.
- [ ] Create six Stripe Payment Links and paste URLs into `src/config.ts`.
- [ ] Buy `rentcheck.ca` and set DNS records (see [section 4](#4-custom-domain--dns)).
- [ ] Have a lawyer admitted in Saskatchewan review and adapt the four legal pages.
- [ ] Have the consent form template (`public/consent-form.pdf`) reviewed by the same lawyer.
- [ ] Replace the homepage statistics with current, jurisdiction-specific citations.
- [ ] Replace the three sample testimonials on the homepage with real ones.
- [ ] Run Lighthouse locally and confirm scores ≥ 90 on Performance, Accessibility, Best Practices, SEO (`npm run build && npx serve dist`, then open Chrome DevTools → Lighthouse).
- [ ] Add a Plausible or Cloudflare Web Analytics snippet (intentionally not pre-wired — picking a provider is your call).
- [ ] Test the full flow end-to-end in Stripe test mode before going live.
- [ ] Configure a backup MX record on `rentcheck.ca` so email keeps flowing.

---

## License

All rights reserved. This is a working business site, not an open-source template — copying for substantively similar competing services is not authorized.
