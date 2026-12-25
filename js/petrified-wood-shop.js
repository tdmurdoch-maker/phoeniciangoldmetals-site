/* DRAFT — Arizona petrified wood shop shelf. Loads only published catalog rows.
   If the catalog is not configured, not reachable, or has no published rows, the static "Pieces coming soon" shelf stays. */
(function () {
  'use strict';
  var cfg = window.__PG_PW_SHOP__ || {};
  var grid = document.querySelector('[data-pw-products]');
  var empty = document.querySelector('[data-pw-empty]');
  var filters = document.querySelector('[data-pw-filters]');
  if (!grid || !cfg.catalogUrl) return;

  var TABS = [
    { key: 'all', label: 'All', cats: [] },
    { key: 'loose', label: 'Loose bags', cats: ['loose-bag'] },
    { key: 'specimens', label: 'Specimens & slabs', cats: ['specimen', 'slab', 'round', 'bookend', 'carved', 'jewelry'] },
    { key: 'crafts', label: 'Crafts & mosaics', cats: ['mosaic'] },
    { key: 'boxes', label: 'Infinity shadow boxes', cats: ['infinity-shadow-box'] },
    { key: 'furniture', label: 'Furniture', cats: ['furniture'] }
  ];
  var items = [];
  var active = 'all';

  function money(c) {
    return (c / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }
  function stock(p) {
    if (p.is_quote_only || p.sold_by === 'quote') return { state: 'quote', label: 'Made to order · quote' };
    if (p.stock_qty === null || p.stock_qty === undefined) return { state: 'mto', label: 'Made to order' };
    if (p.stock_qty <= 0) return { state: 'sold', label: 'Sold out' };
    return { state: 'in', label: 'In stock: ' + p.stock_qty + ' left' };
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function disabledBtn(label) {
    var b = el('button', 'button button-soon', label);
    b.type = 'button';
    b.disabled = true;
    return b;
  }
  function checkoutError(code) {
    if (code === 'sold_out') return 'This piece just sold out.';
    if (code === 'checkout_closed') return 'Checkout is closed for this piece.';
    return 'Checkout is not open yet.';
  }
  function buy(p, card) {
    var st = stock(p).state;
    if (st === 'quote' || p.shipping_tier === 'ltl-freight') {
      var q = el('a', 'button', 'Request quote');
      q.href = 'contact.html';
      return q;
    }
    if (p.checkout_open !== true) return disabledBtn('Not for sale yet');
    if (st === 'sold') return disabledBtn('Sold out');
    if (!p.price_cents || p.price_cents <= 0) return disabledBtn('Not for sale yet');
    if (cfg.checkoutUrl) {
      var wrap = el('div', 'pw-buy');
      wrap.appendChild(el('p', 'pw-src pw-tax-line', 'Sales tax calculated at checkout (if applicable).'));
      var b = el('button', 'button', 'Buy');
      b.type = 'button';
      b.addEventListener('click', function () {
        b.disabled = true;
        fetch(cfg.checkoutUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: p.slug, quantity: 1 })
        }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (res) {
            if (res.ok && res.j && res.j.url) { window.location.assign(res.j.url); return; }
            throw new Error(checkoutError(res.j && res.j.error));
          })
          .catch(function (e) {
            b.disabled = false;
            var note = card.querySelector('[data-pw-err]') || card.appendChild(el('p', 'pw-src'));
            note.setAttribute('data-pw-err', '');
            note.textContent = e.message || 'Checkout is not open yet.';
          });
      });
      wrap.appendChild(b);
      return wrap;
    }
    if (p.stripe_link_active === true && p.stripe_payment_link_url && /^https:\/\/buy\.stripe\.com\//.test(p.stripe_payment_link_url)) {
      var linkWrap = el('div', 'pw-buy');
      linkWrap.appendChild(el('p', 'pw-src pw-tax-line', 'Sales tax calculated at checkout (if applicable).'));
      var a = el('a', 'button', 'Buy');
      a.href = p.stripe_payment_link_url;
      a.rel = 'noopener noreferrer';
      linkWrap.appendChild(a);
      return linkWrap;
    }
    return disabledBtn('Not for sale yet');
  }
  function card(p) {
    var c = el('article', 'card product-card pw-card');
    c.setAttribute('data-category', p.category);
    if (p.photo_urls && p.photo_urls[0] && /^https:\/\//.test(p.photo_urls[0])) {
      var img = el('img', 'pw-photo');
      img.src = p.photo_urls[0];
      img.alt = p.title;
      img.loading = 'lazy';
      c.appendChild(img);
    } else {
      c.appendChild(el('div', 'pw-photo-slot', 'Photo coming soon'));
    }
    c.appendChild(el('h3', null, p.title));
    var meta = [];
    if (p.dimensions) meta.push(p.dimensions);
    if (p.weight_lb) meta.push(p.weight_lb + ' lb');
    if (meta.length) c.appendChild(el('p', 'pw-src', meta.join(' · ')));
    if (p.description) c.appendChild(el('p', null, p.description));
    if (p.packaging_note) c.appendChild(el('p', 'pw-src', p.packaging_note));
    c.appendChild(el('p', 'pw-src', p.provenance_label || 'Legally sourced Arizona rainbow petrified wood'));
    var st = stock(p);
    if (st.state !== 'quote' && p.price_cents) {
      var price = el('p', 'pw-price', money(p.price_cents));
      if (p.compare_at_cents && p.compare_at_cents > p.price_cents) {
        var was = el('s', 'pw-src', money(p.compare_at_cents));
        price.appendChild(document.createTextNode(' '));
        price.appendChild(was);
      }
      c.appendChild(price);
    }
    c.appendChild(el('p', 'pw-badge pw-badge-' + st.state, st.label));
    c.appendChild(buy(p, c));
    return c;
  }
  function render() {
    var tab = TABS.filter(function (t) { return t.key === active; })[0] || TABS[0];
    grid.textContent = '';
    var shown = items.filter(function (p) { return tab.key === 'all' || tab.cats.indexOf(p.category) >= 0; });
    shown.forEach(function (p) { grid.appendChild(card(p)); });
    if (!shown.length) grid.appendChild(el('p', 'pw-src', 'No pieces in this group yet.'));
    if (filters) {
      Array.prototype.forEach.call(filters.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-tab') === active ? 'true' : 'false');
      });
    }
  }
  function buildFilters() {
    if (!filters) return;
    TABS.forEach(function (t) {
      var b = el('button', 'pw-chip', t.label);
      b.type = 'button';
      b.setAttribute('data-tab', t.key);
      b.addEventListener('click', function () { active = t.key; render(); });
      filters.appendChild(b);
    });
  }

  fetch(cfg.catalogUrl, { headers: { Accept: 'application/json' } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      var rows = data && Array.isArray(data.items) ? data.items : (Array.isArray(data) ? data : []);
      items = rows.filter(function (p) { return p && typeof p.title === 'string'; });
      if (!items.length) return;
      if (empty) empty.hidden = true;
      grid.hidden = false;
      buildFilters();
      if (filters) filters.hidden = false;
      render();
    })
    .catch(function () { /* keep the static coming-soon shelf */ });
})();
