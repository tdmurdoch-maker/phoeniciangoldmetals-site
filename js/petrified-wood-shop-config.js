/* Arizona petrified wood shop endpoints.
   catalogUrl: public read endpoint that returns { items: [...] } of published rows only.
   checkoutUrl: intentionally blank until the AZ-only sales tax flow and PG_STRIPE_* secrets are wired. */
window.__PG_PW_SHOP__ = {
  catalogUrl: "https://iizraevxfwxsypodbfxs.supabase.co/functions/v1/petrified-wood-catalog",
  checkoutUrl: ""
};
