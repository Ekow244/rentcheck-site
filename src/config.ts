// Single source of truth for environment-dependent values.
// Anything marked REPLACE_ME is non-functional until set.
//
// Email recipients are sourced from build-time env vars so they can be driven
// by a GitHub repo variable without editing code. See README for setup.
//   - PUBLIC_OPERATOR_EMAIL — primary inbox; also used in mailto links and footer.
//   - PUBLIC_PARTNER_EMAIL  — second recipient. Injected as Formspree `_cc` on every intake.
//
// The `as const` was removed because env-var reads produce dynamic strings.

const env = import.meta.env;

export const CONFIG = {
  brandName: "RentCheck",
  jurisdiction: "Saskatchewan, Canada",
  domain: "rentcheck.ca",

  // Public-facing email shown in the footer, contact links, and email correspondence.
  // Also the address Formspree should be configured to deliver to (set in Formspree dashboard).
  // Using `||` (not `??`) so an empty env var still falls through to the default —
  // GitHub Actions injects unset repo Variables as empty strings, not undefined.
  contactEmail: env.PUBLIC_OPERATOR_EMAIL || "hello@rentcheck.ca",

  // Partner email — receives every intake as a CC via Formspree's `_cc` field.
  // Leave blank to disable the CC.
  partnerEmail: env.PUBLIC_PARTNER_EMAIL || "",

  // Formspree project endpoint. Create at https://formspree.io and paste the form URL here.
  // File uploads require a paid Formspree plan (Gold or higher) — free plans drop file attachments.
  formspreeEndpoint: env.PUBLIC_FORMSPREE_ENDPOINT || "https://formspree.io/f/REPLACE_ME",

  // Stripe Payment Links — one per tier per side. Create at
  // https://dashboard.stripe.com/payment-links with the success URL pointing to
  // https://rentcheck.ca/thank-you?tier={TIER}&side={SIDE}
  stripePaymentLinks: {
    tenant: {
      quick: "https://buy.stripe.com/REPLACE_ME_TENANT_QUICK",
      full: "https://buy.stripe.com/REPLACE_ME_TENANT_FULL",
      deep: "https://buy.stripe.com/REPLACE_ME_TENANT_DEEP",
    },
    landlord: {
      standard: "https://buy.stripe.com/REPLACE_ME_LANDLORD_STANDARD",
      full: "https://buy.stripe.com/REPLACE_ME_LANDLORD_FULL",
      premium: "https://buy.stripe.com/REPLACE_ME_LANDLORD_PREMIUM",
    },
  },

  // Client-side file upload limits enforced before submission.
  // Adjust to match your Formspree plan's per-submission limit.
  fileUpload: {
    maxFiles: 10,
    maxTotalMb: 25,
    acceptedTypes: ".png,.jpg,.jpeg,.heic,.webp,.pdf,.docx,.txt",
  },

  // SLA hours per tier — used in UI and on the thank-you page deadline calculation.
  sla: {
    tenant: { quick: 24, full: 48, deep: 72 },
    landlord: { standard: 48, full: 48, premium: 72 },
  },

  // Pricing in CAD. Single source of truth — pricing pages read from here.
  pricing: {
    tenant: {
      quick: { name: "Quick Check", price: 49, slaHours: 24, popular: false },
      full: { name: "Full Check", price: 129, slaHours: 48, popular: true },
      deep: { name: "Deep Check", price: 249, slaHours: 72, popular: false },
    },
    landlord: {
      standard: { name: "Standard Screen", price: 69, slaHours: 48, popular: false },
      full: { name: "Full Screen", price: 149, slaHours: 48, popular: true },
      premium: { name: "Premium Screen", price: 279, slaHours: 72, popular: false },
    },
  },
};

export type TenantTier = "quick" | "full" | "deep";
export type LandlordTier = "standard" | "full" | "premium";
