# MEMORY.md

## Estado actual
- Sitio editorial estático para W Travel Global Group (agencia de viajes colombiana). Vanilla HTML/CSS/ES modules; sin build, sin `package.json`, sin dependencias.
- Todo el copy y contenido en español (`lang="es-CO"`).
- Páginas hechas a mano: `index.html`, `destino-rincon-del-mar.html`, `destino-tatacoa.html`; cada una carga `js/main.js` como módulo.
- Tests con Node 22+ (`node --test tests/cotizador.test.mjs`). Sin lint/typecheck/formatter.
- Rediseño 2027-01: escala tipográfica reducida (h1 máx 64px), botones/labels sentence case, nav escritorio desde 900px, menú móvil = drawer lateral claro con backdrop, cotizador = tarjeta clara con calendario/chips redondeados; `.wa-float` oculto <900px para no tapar el calendario. La marca es de **Medellín, Colombia** (no Bogotá); CSS se enlaza con `?v=` para romper caché al desplegar.

## Decisiones importantes
- **`data/destinations.js` es la fuente** de precios, fechas y `SITE_CONFIG` (marca/teléfonos/pago).
- **`js/services/repository.js` es la única capa de acceso a datos** (`localStorage` hoy; comentarios marcan dónde irán `/api/*` en Fase 2). Todas las lecturas/escrituras pasan por `TravelRepository`.
- **`js/cotizador.js`** = lógica pura de precios/WhatsApp (respaldada por tests). **`js/carrito.js`** usa `localStorage` (`wtravel_cart_v1`) y emite `wtravel:cart-change`. **`js/ui.js`** = helpers compartidos (toast, focus-trap, button-loading).
- **`data/site.js`** = URLs sociales + botón flotante de WhatsApp, inyectados por `main.js` en `[data-social-links]` / `[data-wa-float]`.
- **Páginas de destino se seleccionan** con `<body data-destination-id="rincon-del-mar|tatacoa">`; `hydrateDestinationPage()` lo busca en `data/destinations.js` y lo pasa a `initQuoteWidget()`.
- **Links de pago vacíos** (`paymentLink`/`paymentLinkDeposit`/`defaultPaymentLink`) hacen que "Pagar"/"Reservar" caigan a un resumen `wa.me`; al setearlos se abre el gateway externo. **No quitar el fallback.**
- **Assets visuales**: las páginas usan `assets/img/logo-emblem.webp`, no `Logo Oficial.png` (solo referencia). Hero/galería siguen como URLs remotas de Unsplash salvo que se pida localizarlas.
- **Deploy** (Cloudflare Pages / Netlify / GitHub Pages) publica la raíz del repo; sin directorio de build. `.nojekyll` debe quedarse para GitHub Pages.

## Errores a evitar
- **Contenido de destino duplicado**: summary, inclusiones, itinerario, galería y hero están como HTML estático en las páginas. Editar `data/destinations.js` solo actualiza el widget de cotización/checkout, **no** re-renderiza el copy. Actualizar ambos.
- **Teléfonos/WhatsApp duplicados**: `573136223071` unificado en links HTML estáticos, `data/site.js` y `SITE_CONFIG.brand.whatsapp` (links JS de cotización/carrito/contacto). Actualizar los **tres** sitios al cambiar contacto; el fijo `+57 601 555 0148` sigue siendo placeholder.
- **Cambiar `SITE_URL`/dominio** exige editar a mano `<link rel="canonical">` y tags OpenGraph en los tres HTML, `sitemap.xml` y `robots.txt`.
- **Tests con precios hardcodeados** (`1290000`, `890000`, `3470000`, `690000`) y `availableDates[0]`. Cambiar tarifas/fechas en `data/destinations.js` rompe `tests/cotizador.test.mjs`; actualizar expectativas a la par.
- **No usar `file://`** para preview: los ES modules no cargan. Usar `python -m http.server 8080`.
- **Node 18/20 falla** con los tests por detección de sintaxis ESM en `.js` sin `"type": "module"`. Usar Node 22+.
- No quitar `.nojekyll` (rompe GitHub Pages).

## Pendientes / notas
- Preview local: `python -m http.server 8080`.
- Tests: `node --test tests/cotizador.test.mjs`; uno solo: `node --test --test-name-pattern "buildWhatsAppQuoteUrl" tests/cotizador.test.mjs`.
- Verificar cargando páginas + corriendo el archivo de tests.
- Fase 2: mover lecturas/escrituras de `repository.js` a `/api/*` manteniendo `TravelRepository` como fachada.