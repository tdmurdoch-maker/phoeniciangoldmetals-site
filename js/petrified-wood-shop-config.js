/* Arizona petrified wood shop endpoints.
   catalogUrl: public read endpoint that returns { items: [...] } of published rows only.
   checkoutUrl: live Stripe Tax Checkout Session endpoint (acct_1UJeZFHYIic53AQH). */
window.__PG_PW_SHOP__ = {
  catalogUrl: "https://iizraevxfwxsypodbfxs.supabase.co/functions/v1/petrified-wood-catalog",
  checkoutUrl: "https://iizraevxfwxsypodbfxs.supabase.co/functions/v1/petrified-wood-checkout"
};
