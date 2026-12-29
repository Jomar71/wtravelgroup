# W Travel Global Group — Plataforma Web

Sitio web institucional y comercial para **W Travel Global Group** (*"TU PUENTE HACIA EL MUNDO"*): identidad negra/dorada basada en el emblema de la marca, fichas de destino administrables, cotizador en tiempo real, carrito de reservas, enlaces de pago, Webhooks y panel CMS protegido.

## Stack

- **Frontend:** Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS + Framer Motion + Lucide Icons.
- **Contenido (CMS ligero):** `data/site.json` editado desde `/admin` mediante `fetch` a rutas API con validación Zod y escritura atómica. Sin dependencias externas obligatorias; el esquema es portable a Supabase/Prisma.
- **Persistencia operativa:** `data/orders.json` (reservas/enlaces generados) y `data/messages.json` (formulario de contacto).
- **Pagos:** adaptador multi-proveedor (Wompi / Mercado Pago / Stripe) con enlaces directos por plan, modo manual/WhatsApp y verificación HMAC de webhooks.
- **Pruebas:** Vitest (`npm test`).

## Requisitos

- Node.js 20+ (probado con Node 24) y npm 10+.

## Instalación

```bash
npm install
cp .env.example .env.local
```

Edita `.env.local` y define al menos `ADMIN_PASSWORD` (mínimo 8 caracteres) para habilitar `/admin`.

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Panel administrativo: [http://localhost:3000/admin](http://localhost:3000/admin).

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servidor de producción |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript) |
| `npm run typecheck` | Verificación estricta de tipos |
| `npm test` | Pruebas unitarias (Vitest) |

## Variables de entorno

Ver `.env.example`:

- `NEXT_PUBLIC_SITE_URL`: dominio oficial. Alimenta canonical, OpenGraph, `sitemap.xml`, `robots.txt` y los enlaces de checkout. Ej.: `https://wtravelglobalgroup.com`.
- `NEXT_PUBLIC_WHATSAPP_NUMBER`: número oficial en E.164 (`+573001234567`). Si se define, tiene prioridad sobre el número editado en `/admin` para los `wa.me`.
- `ADMIN_PASSWORD`: contraseña del panel `/admin` (obligatoria, mínimo 8 caracteres). La sesión se guarda en una cookie `HttpOnly`, `SameSite=Strict`, firmada con HMAC-SHA256.
- `PAYMENT_PROVIDER`: `manual` | `wompi` | `mercadopago` | `stripe` (también editable en `/admin`).
- `PAYMENT_WEBHOOK_SECRET`: secreto para validar la firma en `POST /api/webhooks/payments`. Sin secreto, el webhook falla cerrado (401).
- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`: notificación opcional por correo del formulario de contacto. Siempre se ofrece además el envío por WhatsApp.

## Configuración del dominio y despliegue

1. Apunta el DNS del dominio (A/AAAA o CNAME) al proveedor de hosting (Vercel, Fly.io, contenedor propio).
2. Define `NEXT_PUBLIC_SITE_URL=https://tu-dominio.com` en las variables de entorno del despliegue.
3. Configura `ADMIN_PASSWORD`, `PAYMENT_WEBHOOK_SECRET` y las llaves de la pasarela elegida.
4. Despliega con `npm run build && npm run start` o conecta el repositorio a Vercel.
5. Verifica `https://tu-dominio.com/sitemap.xml`, `/robots.txt` y la indexación en Search Console.

> Nota de persistencia: el CMS basado en archivos requiere un filesystem persistente (VPS, contenedor con volumen, o plataforma con almacenamiento persistente). Para despliegue 100% serverless/edge con múltiples instancias, migra `getSiteContent`/`saveSiteContent` y `orders.ts` a Supabase o Prisma + PostgreSQL; las interfaces y el esquema Zod ya están separados en `src/lib/`.

## Despliegue en GitHub Pages (estático)

El workflow `.github/workflows/deploy-pages.yml` compila la app como sitio estático (`output: "export"` con `basePath=/wtravelgroup`) y publica `out/` en GitHub Pages en cada push a `main`.

1. En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions** (si está en *Deploy from a branch*, Pages sirve el `README.md` y la app no carga).
2. Para cambiar el WhatsApp sin tocar código, crea en **Settings → Secrets and variables → Actions → Variables**:
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (E.164, ej. `+573001234567`).
   - `NEXT_PUBLIC_SITE_URL` (por defecto `https://jomar71.github.io/wtravelgroup`).
   - `WTGG_BASE_PATH` (por defecto `/wtravelgroup`; usa `/` si publicas en un dominio propio en la raíz).
3. Para editar precios, fechas o textos, modifica `data/site.json` en `main` y haz push; el workflow regenera el sitio.

**Limitación de GitHub Pages:** es hosting solo estático, por lo que `/admin`, `/checkout`, `/api/*` y los webhooks no están disponibles allí. En la versión estática, el formulario de contacto, la separación de reservas y el carrito funcionan generando mensajes de WhatsApp o abriendo el **Link de Pago Directo** configurado en `data/site.json`. Para el panel CMS y cobros automáticos, despliega la app completa en Vercel/VPS con `npm run build && npm run start`.

## Gestión sin código (`/admin`)

- **General y pagos:** eslogan, WhatsApp oficial, teléfonos, correo, dirección, proveedor, porcentaje de abono e instrucciones de pago, textos del hero.
- **Destinos:** precios adulto/niño/grupal, fechas disponibles, enlace de pago directo por destino, inclusiones, exclusiones, itinerario día a día, textos SEO.
- **Reservas:** referencias, montos y estados actualizados por webhook.
- **Mensajes:** solicitudes del formulario de contacto.

## Pasarelas y enlaces de pago

1. En `/admin → General y pagos`, selecciona `wompi`, `mercadopago` o `stripe` y guarda.
2. En `/admin → Destinos`, pega el **Link de Pago Directo** de cada plan (ej. `https://checkout.wompi.co/l/...`), o déjalo vacío para usar el checkout interno `/checkout?ref=...` y confirmar el abono por WhatsApp.
3. Configura `PAYMENT_WEBHOOK_SECRET` y registra `https://tu-dominio.com/api/webhooks/payments` en la pasarela. El handler valida la firma HMAC y actualiza el estado de la orden en `data/orders.json`.
4. El botón *"Cotizar por WhatsApp"* genera el mensaje prellenado con destino, fecha, viajeros y precio estimado. El carrito permite separar múltiples planes y cotizar el conjunto.

## Estructura

```
data/site.json                 Contenido editable del CMS (2 destinos + servicios + marca)
src/app/                       Páginas App Router, metadata, sitemap.ts, robots.ts, APIs
src/components/                UI modular (Navbar, QuoteCalculator, CartClient, AdminDashboard, ...)
src/lib/                       Tipos, contenido, cotizador, WhatsApp, pagos, sesión, SEO, órdenes
tests/                         Pruebas unitarias de cotización, WhatsApp y pagos
public/Logo Oficial.png         Logo oficial del cliente (fuente original)
public/logo-oficial-transparente.png  Recorte con fondo transparente usado en UI
src/app/icon.png                Favicon 512x512 derivado del logo oficial
.github/workflows/deploy-pages.yml  Build estático + despliegue en GitHub Pages
```

## Imágenes

Las fotografías usan URLs verificadas de Unsplash servidas por `next/image` (AVIF/WebP, lazy loading, `alt` descriptivo y `remotePatterns` restringido a `images.unsplash.com`). Para reemplazarlas por activos propios, coloca los archivos en `public/images/` y actualiza las URLs desde `/admin` o `data/site.json`.

## Checklist de verificación

### SEO
- [x] `metadata` dinámica por página (título, descripción, keywords, canonical, OpenGraph, Twitter Card).
- [x] `H1` único por página y jerarquía `H2`/`H3` semántica.
- [x] Textos únicos con keywords locales: *"viajes a Rincón del Mar Sucre"*, *"planes al Desierto de la Tatacoa Huila"*.
- [x] `next/image` con AVIF/WebP, `loading="lazy"` y `alt` descriptivo; hero con `priority`.
- [x] `sitemap.xml` y `robots.txt` generados automáticamente (admin, carrito y checkout excluidos).
- [x] JSON-LD `TravelAgency` (global) y `TouristTrip` (cada destino).
- [x] Fuentes `Cinzel` y `Montserrat` con `display: swap`.

### Responsive y accesibilidad
- [x] Verificado sin desbordamiento horizontal ni errores JS en 320px, 768px, 1024px y 1440px (Home, Destinos, ficha, Carrito, Admin) con `H1` único.
- [x] Navegación por teclado: menú, modal de galería, steppers de viajeros y formularios con `aria-labels`.
- [x] Contraste oro/blanco sobre `#050505` y `#0F0F0F`; `:focus-visible` y enlace de salto al contenido.

### Funcional
- [x] Cotizador: valida fechas disponibles, calcula adultos/niños y tarifa grupal, genera `wa.me` prellenado.
- [x] Carrito persistente en `localStorage` con múltiples planes y abono configurable.
- [x] Generación de enlace de pago directo y separación con registro de orden.
- [x] Webhook con verificación de firma y actualización de estado.
- [ ] Antes de producción: reemplazar `+573001234567` por el WhatsApp real, configurar llaves de pasarela y `ADMIN_PASSWORD` fuerte.
