# W Travel Global Group — Web Oficial (Stack Ligero)

Sitio web estático de diseño editorial para **W Travel Global Group** (*"TU PUENTE HACIA EL MUNDO"*), construido con **HTML5 semántico**, **CSS3 moderno** y **JavaScript vanilla (ES Modules)** sin frameworks pesados ni dependencias de compilación.

## Estructura del proyecto

```text
wtravelgroup/
├── index.html                   # Portada editorial (Hero, 4 Servicios, Destinos, Contacto)
├── destino-rincon-del-mar.html  # Ficha Rincón del Mar, Sucre (parejas y familias)
├── destino-tatacoa.html         # Ficha Desierto de la Tatacoa, Huila (naturaleza y grupos)
├── sitemap.xml                  # Mapa del sitio para buscadores
├── robots.txt                   # Directivas de rastreo
├── .nojekyll                    # Evita procesamiento Jekyll en GitHub Pages
├── assets/img/
│   ├── Logo Oficial.png         # Arte original de respaldo
│   ├── logo-oficial.webp        # Logo oficial completo optimizado sobre negro absoluto
│   ├── logo-emblem.webp         # Emblema oficial para barra sticky, hero y footer
│   └── favicon.png              # Favicon 128x128
├── css/
│   └── styles.css               # Sistema visual editorial (< 20 KB)
├── data/
│   └── destinations.js          # Configuración global, teléfonos, tarifas y fechas
├── js/
│   ├── services/repository.js   # Capa de servicios lista para conectar Neon/Supabase en Fase 2
│   ├── cotizador.js             # Motor de cotización en tiempo real + generador URL WhatsApp
│   ├── carrito.js               # Carrito persistente (localStorage) + Payment Links
│   └── main.js                  # Navegación, lightbox de galería y formulario validado
└── tests/
    └── cotizador.test.mjs       # Pruebas unitarias nativas con Node.js (node --test)
```

## Cómo editar datos, precios, fechas y enlaces de pago

Todos los parámetros de negocio viven en [`data/destinations.js`](data/destinations.js):

1. **Dominio oficial (`SITE_URL`):** actualiza `SITE_URL` en `data/destinations.js`, las etiquetas `<link rel="canonical">` / OpenGraph en los HTML y las URLs de `sitemap.xml` y `robots.txt`.
2. **Teléfonos y WhatsApp:** edita `SITE_CONFIG.brand.whatsapp` y `SITE_CONFIG.brand.phones`.
3. **Tarifas y fechas disponibles:** modifica `priceAdult`, `priceChild`, `groupRate` y el arreglo `availableDates` (formato `YYYY-MM-DD`) dentro de cada destino en `DESTINATIONS`.
4. **Payment Links (Wompi / Mercado Pago / Stripe):**
   - Para un enlace global, pega tu URL en `SITE_CONFIG.payment.defaultPaymentLink`.
   - Para enlaces por destino, completa `paymentLink` (pago total) y `paymentLinkDeposit` (abono 40%).
   - Si los campos están vacíos, el botón **"Separar / Reservar ahora"** genera automáticamente el resumen estructurado por WhatsApp para confirmar cupo y enviar enlace de pago.

## Pruebas locales y verificación

No requiere `npm install`. Solo necesitas Node.js 18+ para ejecutar las pruebas y servir el sitio localmente:

```bash
# Ejecutar pruebas del cotizador y generación de enlaces WhatsApp
node --test tests/cotizador.test.mjs

# Levantar servidor estático local (ejemplo con Python o npx serve)
python -m http.server 8080
```

## Despliegue estático

El proyecto es 100% estático (sin paso de build):

- **Cloudflare Pages:** conecta el repositorio, deja *Build command* vacío y *Build output directory* en `/`.
- **Netlify:** conecta el repositorio o arrastra la carpeta raíz; *Publish directory*: `.`.
- **GitHub Pages:** en *Settings → Pages*, selecciona la rama `main` y carpeta `/ (root)`. El archivo `.nojekyll` ya está incluido.

## Preparación para Fase 2 (Backend Neon / Supabase)

Toda la lectura y escritura pasa por [`js/services/repository.js`](js/services/repository.js):
- `TravelRepository.getDestinations()` / `getDestinationById(id)`
- `TravelRepository.createReservationDraft(payload)` → en Fase 2 apunta a `POST /api/reservations`
- `TravelRepository.submitContactMessage(payload)` → en Fase 2 apunta a `POST /api/contact`
- `TravelRepository.resolvePaymentLink(...)` → en Fase 2 puede solicitar una sesión de checkout firmada (Wompi / Mercado Pago / Stripe) y recibir webhooks de confirmación.
