// Single source of truth for environment-dependent values.
// Update these before launch. Anything marked REPLACE_ME is non-functional until set.

export const CONFIG = {
  brandName: "RentCheck",
  contactEmail: "hello@rentcheck.ca",
  supportEmail: "support@rentcheck.ca",
  jurisdiction: "Saskatchewan, Canada",
  domain: "rentcheck.ca",

  // Formspree project endpoint — one endpoint handles both flows; the `_form` field distinguishes.
  // Create at https://formspree.io and paste the project URL here.
  formspreeEndpoint: "https://formspree.io/f/REPLACE_ME",

  // Dropbox File Request URL (or Google Drive intake folder) used for screenshot / consent uploads.
  // We do NOT accept uploads on the static site — link out instead.
  fileUploadUrl: "https://www.dropbox.com/request/REPLACE_ME",

  // Stripe Payment Links — one per tier per side. Create at
  // https://dashboard.stripe.com/payment-links with success_url set to https://rentcheck.ca/thank-you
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
} as const;

export type TenantTier = keyof typeof CONFIG.stripePaymentLinks.tenant;
export type LandlordTier = keyof typeof CONFIG.stripePaymentLinks.landlord;
