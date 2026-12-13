// Edit these to set your own pricing & copy. priceEnvKey points at the
// Stripe Price ID you create in the Stripe dashboard (see README).
export const PLANS = {
  BASIC: {
    key: "BASIC",
    name: "Basic Listing",
    priceEnvKey: "STRIPE_PRICE_BASIC",
    displayPrice: "$99/yr", // cosmetic only — real price is set in Stripe
    description: "Standard directory listing with your business details, services and contact info.",
    features: [
      "Listed in search & location results",
      "Business profile page",
      "Contact details & website link",
      "Renews annually",
    ],
  },
  FEATURED: {
    key: "FEATURED",
    name: "Featured Listing",
    priceEnvKey: "STRIPE_PRICE_FEATURED",
    displayPrice: "$249/yr",
    description: "Everything in Basic, plus priority placement and a highlighted card.",
    features: [
      "Everything in Basic",
      "Priority placement above standard listings",
      "Highlighted card styling",
      "Featured badge",
    ],
  },
};
