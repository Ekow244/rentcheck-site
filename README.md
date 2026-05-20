# RentCheck — verification intake site

Static marketing + intake website. Built with [Astro 5](https://astro.build) and [Tailwind 4](https://tailwindcss.com). No backend, no database, no auth — intake goes to Formspree, payment goes to Stripe Payment Links, files go to Formspree as attachments.

> Status — tenant-side slice complete. Landlord flow, /pricing, /how-it-works, /faq, legal pages, deploy workflow, and full polish README are Phase 2.

## Local development

```bash
npm install
cp .env.example .env   # fill in the values you have
npm run dev            # http://localhost:4321
npm run build          # static output to ./dist
npm run preview        # serve the built site
```

## Configuration

Three things need to be set before the site is functional in production. All three are documented inline in [`src/config.ts`](src/config.ts).

### 1. Email recipients (repo variables)

Every intake submission is delivered to **two** addresses:

- **Primary recipient** — configured *in the Formspree dashboard* (the destination email on your form).
- **CC recipient** — set as a GitHub repo Variable, injected into the form as a `_cc` field at build time.

**Repo variables to add** (Settings → Secrets and variables → Actions → **Variables** tab):

| Variable | Used for | Example |
|---|---|---|
| `PUBLIC_OPERATOR_EMAIL` | Footer, contact links, `mailto:` everywhere | `hello@rentcheck.ca` |
| `PUBLIC_PARTNER_EMAIL` | Formspree `_cc` on every intake | `partner@rentcheck.ca` |
| `PUBLIC_FORMSPREE_ENDPOINT` | The form's POST target | `https://formspree.io/f/abc123xyz` |

These are **not** secrets — they're injected into the static build output and will appear in the page source. Use Variables, not Secrets, so they're easy to view and rotate.

The deploy workflow (Phase 2) will read these via:

```yaml
- run: npm run build
  env:
    PUBLIC_OPERATOR_EMAIL: ${{ vars.PUBLIC_OPERATOR_EMAIL }}
    PUBLIC_PARTNER_EMAIL: ${{ vars.PUBLIC_PARTNER_EMAIL }}
    PUBLIC_FORMSPREE_ENDPOINT: ${{ vars.PUBLIC_FORMSPREE_ENDPOINT }}
```

For local dev, copy [`.env.example`](.env.example) to `.env` and fill in the values.

### 2. Formspree

1. Create an account at https://formspree.io.
2. Create a new form. Set the **destination email** to your operator address (the same as `PUBLIC_OPERATOR_EMAIL`).
3. Copy the form endpoint (looks like `https://formspree.io/f/abc123xyz`) and set it as `PUBLIC_FORMSPREE_ENDPOINT`.
4. **Important — file uploads:** the intake form includes a file picker (screenshots, listing PDFs, lease drafts). Files only attach to the email if you're on a **paid Formspree plan** (currently Gold or higher). On the free plan, the rest of the submission still arrives but file attachments are silently dropped.

   The form enforces a `25 MB total, 10 files max` limit client-side. Adjust `fileUpload` in [`src/config.ts`](src/config.ts) to match your Formspree plan's per-submission limit.

### 3. Stripe Payment Links

> **Heads-up — the Stripe links in `config.ts` are placeholders.** Until you replace them, the form will redirect to `/thank-you?pending=1` after submission instead of taking the user to Stripe. The intake still arrives in your inbox, but no payment is collected.

For each of the six tiers (3 tenant + 3 landlord), create a Payment Link in your Stripe dashboard:

1. Stripe Dashboard → Payment Links → **New**.
2. Create a one-off product matching the tier (e.g. "Tenant Full Check — $129 CAD").
3. **After payment**, set the redirect to:
   ```
   https://rentcheck.ca/thank-you?tier=<TIER>&side=<SIDE>
   ```
   For example, the Tenant Full Check should redirect to `https://rentcheck.ca/thank-you?tier=full&side=tenant`. The thank-you page reads these query params to show the correct SLA deadline and add-to-calendar event.
4. Copy the generated `https://buy.stripe.com/...` URL.
5. Paste it into the matching slot in [`src/config.ts`](src/config.ts) under `stripePaymentLinks.tenant.*` or `stripePaymentLinks.landlord.*`. Commit and push — the next deploy picks it up.

Stripe Payment Links can be edited in the dashboard later (price, success URL, etc.) without changing the URL itself, so you only update `config.ts` once per tier.

## Transaction flow (end to end)

1. User lands on `/`, picks tenant or landlord.
2. Reads the service page, picks a tier, clicks "Start a check".
3. Fills the 4-step intake form (state persisted in `sessionStorage` so refreshes don't wipe it).
4. On submit, the form POSTs to Formspree with all fields + file attachments.
5. Formspree emails the operator (primary) and partner (`_cc`).
6. User is redirected to the Stripe Payment Link for the selected tier.
7. After payment, Stripe redirects to `/thank-you?tier=...&side=...`. The page shows a dynamic SLA deadline and offers an `.ics` calendar download.
8. Operator manually matches Formspree submission to Stripe payment by email, runs the investigation off-platform, and delivers the PDF report by email within SLA.

Out of scope: user accounts, in-browser report generation, any server-side code.

## Project structure

```
rentcheck-site/
├── src/
│   ├── pages/              # routes (file-based)
│   │   ├── index.astro
│   │   ├── verify-landlord.astro
│   │   ├── verify-tenant.astro       # stub — Phase 2
│   │   ├── intake/tenant.astro       # the 4-step form
│   │   ├── thank-you.astro
│   │   ├── pricing.astro             # stub — Phase 2
│   │   ├── how-it-works.astro        # stub — Phase 2
│   │   ├── faq.astro                 # stub — Phase 2
│   │   ├── about.astro               # stub — Phase 2
│   │   ├── contact.astro             # stub — Phase 2
│   │   └── legal/*.astro             # stubs — Phase 2
│   ├── components/         # Header, Footer, PricingCard, FeatureCard, StatCard, IntakeProgress
│   ├── layouts/Layout.astro
│   ├── styles/global.css   # Tailwind v4 @theme tokens (brand, sage, ink, risk bands)
│   └── config.ts           # SINGLE SOURCE OF TRUTH — endpoints, pricing, SLAs, file limits
├── public/                 # static assets (favicon, future PDFs)
├── .env.example
├── astro.config.mjs
├── tsconfig.json
└── package.json
```

## Phase 2 (pending)

- `/verify-tenant` landlord-facing service page + `/intake/landlord` form with consent-upload requirement
- `/pricing` comparison page with tenant/landlord tab switcher
- `/how-it-works` long-form process explainer
- `/faq` (15-20 questions)
- `/about`, `/contact`
- Legal pages — Terms, Privacy, Acceptable Use, Refunds — drafts with lawyer-review TODO banners
- Placeholder `consent-form.pdf` and `sample-report.pdf` in `/public`
- GitHub Pages deploy workflow + `CNAME` for `rentcheck.ca`
- DNS instructions for apex + www
- Full README polish (testimonial workflow, pricing change workflow, etc.)
