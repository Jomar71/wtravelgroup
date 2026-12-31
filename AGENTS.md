# AGENTS.md

Static editorial site for W Travel Global Group (Colombian travel agency). Vanilla HTML/CSS/ES modules, no build step, no `package.json`, no dependencies. All UI copy and content are in Spanish (`lang="es-CO"`); keep new copy in Spanish.

## Commands

- Tests (Node 22+; current code relies on ESM syntax detection for `.js` files, which fails on Node 18/20 without `"type": "module"`):
  - `node --test tests/cotizador.test.mjs`
  - single test: `node --test --test-name-pattern "buildWhatsAppQuoteUrl" tests/cotizador.test.mjs`
- Local preview (required for ES modules — `file://` won't load them): `python -m http.server 8080`
- No lint/typecheck/formatter configured. Verify by loading pages and running the test file.

## Structure / wiring

- Pages are hand-authored, not generated: `index.html`, `destino-rincon-del-mar.html`, `destino-tatacoa.html`. Each loads `js/main.js` as a module; `main.js` bootstraps nav, lightbox, contact form, cart drawer, social links, and destination quote widget.
- Destination pages are selected via `<body data-destination-id="rincon-del-mar|tatacoa">`; `hydrateDestinationPage()` looks it up in `data/destinations.js` and passes it to `initQuoteWidget()`.
- `data/destinations.js` is the source for pricing, dates, and `SITE_CONFIG` (brand/phones/payment). `js/services/repository.js` is the only data-access layer (currently `localStorage`; comments mark where Phase 2 `/api/*` calls go). Keep all reads/writes behind `TravelRepository`.
- `js/cotizador.js` is the pure pricing/WhatsApp logic backing tests; `js/carrito.js` uses `localStorage` (`wtravel_cart_v1`) and emits `wtravel:cart-change`; `js/ui.js` holds shared toast/focus-trap/button-loading helpers.
- `data/site.js` holds social URLs + floating WhatsApp button target, injected by `main.js` into `[data-social-links]` / `[data-wa-float]`.

## Gotchas

- Destination content (summary, inclusions, itinerary, gallery, hero) is duplicated as static HTML in the destination pages. Editing `data/destinations.js` updates the quote widget/checkout only — it does NOT re-render the page copy. Update both when changing destination details.
- Phone/WhatsApp numbers are duplicated across static HTML links, `data/site.js` (social/floating button), and `SITE_CONFIG.brand.whatsapp` in `data/destinations.js` (JS-generated quote/cart/contact links); all now use `573136223071` (office landline still placeholder). Update all three places when changing contact info.
- Changing `SITE_URL` / domain requires manual edits to `<link rel="canonical">` and OpenGraph tags in all three HTML files, `sitemap.xml`, and `robots.txt`.
- Tests assert hardcoded fixture prices (`1290000`, `890000`, `3470000`, `690000`) and use `availableDates[0]`. Changing destination rates or dates in `data/destinations.js` breaks `tests/cotizador.test.mjs`; update test expectations alongside.
- Payment links: empty `paymentLink`/`paymentLinkDeposit`/`defaultPaymentLink` intentionally make "Pagar"/"Reservar" fall back to a `wa.me` summary; setting them switches to opening the external gateway. Don't remove the fallback.
- Three visual assets: pages use `assets/img/logo-emblem.webp`, not `Logo Oficial.png` (source reference only). Keep hero/gallery images as remote Unsplash URLs unless asked to localize.
- Deploy targets (Cloudflare Pages / Netlify / GitHub Pages) publish repo root; no build output directory. `.nojekyll` must stay for GitHub Pages.

## Memoria - Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones tomadas. - Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su porqué) y errores a evitar. - Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte. - Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de dejarlo en la memoria. - No guardes nunca datos sensibles (claves, tokens, datos personales).
