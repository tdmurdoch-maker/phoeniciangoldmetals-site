/* Arizona petrified wood shop endpoints.
   catalogUrl: public read endpoint that returns { items: [...] } of published rows only.
   checkoutUrl: intentionally blank until checkout is deployed. Stripe Tax calculates tax at checkout. */
window.__PG_PW_SHOP__ = {
  catalogUrl: "https://iizraevxfwxsypodbfxs.supabase.co/functions/v1/petrified-wood-catalog",
  checkoutUrl: ""
};
