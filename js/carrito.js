/**
 * Carrito de planes persistente con localStorage + Drawer lateral (250ms) + Pago con spinner.
 */

import { SITE_CONFIG } from "../data/destinations.js";
import { TravelRepository } from "./services/repository.js";
import { calculateQuote, formatCOP, formatDateES } from "./cotizador.js";
import { showToast, trapFocus, setButtonLoading } from "./ui.js";

const CART_STORAGE_KEY = "wtravel_cart_v1";

function readCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Fallback silencioso
  }
}

export function getCartItems() {
  return readCart();
}

export function addToCart({ destinationId, date, adults = 2, children = 0 }) {
  const items = readCart();
  const key = `${destinationId}__${date}`;
  const existing = items.find((item) => item.key === key);

  if (existing) {
    existing.adults = Math.min(20, existing.adults + adults);
    existing.children = Math.min(12, existing.children + children);
  } else {
    items.push({
      key,
      destinationId,
      date,
      adults: Math.max(1, adults),
      children: Math.max(0, children)
    });
  }

  writeCart(items);
  dispatchCartChange();
  return items;
}

export function updateCartItem(key, { adults, children }) {
  const items = readCart();
  const target = items.find((item) => item.key === key);
  if (!target) return items;

  if (adults !== undefined) target.adults = Math.min(20, Math.max(1, adults));
  if (children !== undefined) target.children = Math.min(12, Math.max(0, children));

  writeCart(items);
  dispatchCartChange();
  return items;
}

export function removeCartItem(key) {
  const items = readCart().filter((item) => item.key !== key);
  writeCart(items);
  dispatchCartChange();
  showToast("Plan eliminado del carrito");
  return items;
}

function dispatchCartChange() {
  window.dispatchEvent(new CustomEvent("wtravel:cart-change"));
}

export function calculateCartTotals(items = readCart()) {
  let total = 0;
  let totalTravelers = 0;
  const enriched = [];

  for (const item of items) {
    const destination = TravelRepository.getDestinationById(item.destinationId);
    if (!destination) continue;
    const quote = calculateQuote(destination, {
      adults: item.adults,
      children: item.children,
      date: item.date
    });
    total += quote.total;
    totalTravelers += quote.totalTravelers;
    enriched.push({ ...item, destination, quote });
  }

  const depositPercent = SITE_CONFIG.payment.depositPercent || 40;
  const depositAmount = Math.round((total * depositPercent) / 100);

  return {
    items: enriched,
    count: enriched.length,
    totalTravelers,
    total,
    depositPercent,
    depositAmount
  };
}

export function buildCartWhatsAppUrl(summary, paymentMode = "deposit") {
  const cleanPhone = String(SITE_CONFIG.brand.whatsapp).replace(/[^\d]/g, "");
  const amountToPay = paymentMode === "deposit" ? summary.depositAmount : summary.total;
  const modeLabel =
    paymentMode === "deposit"
      ? `Abono (${summary.depositPercent}%)`
      : "Pago total (100%)";

  const lines = ["Hola W Travel Global Group, deseo separar/reservar mi carrito de viaje:"];
  summary.items.forEach((entry, idx) => {
    const pax =
      entry.children > 0
        ? `${entry.adults} adulto(s), ${entry.children} niño(s)`
        : `${entry.adults} adulto(s)`;
    lines.push(
      `${idx + 1}. *${entry.destination.name}* — Salida: ${formatDateES(entry.date)} | ${pax} | ${formatCOP(entry.quote.total)}`
    );
  });

  lines.push(`- Total consolidado: ${formatCOP(summary.total)}`);
  lines.push(`- Modalidad elegida: ${modeLabel} — ${formatCOP(amountToPay)}`);
  lines.push("Por favor envíenme el enlace de pago o datos para confirmar la reserva.");

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function initCartDrawer() {
  let paymentMode = "deposit";
  let releaseTrap = null;
  let lastTrigger = null;

  const backdrop = document.createElement("div");
  backdrop.className = "drawer-backdrop";

  const drawer = document.createElement("aside");
  drawer.className = "cart-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-label", "Carrito de planes de viaje");
  drawer.innerHTML = `
    <div class="cart-drawer__header">
      <h2 class="h3">Tu itinerario</h2>
      <button type="button" class="icon-close" data-cart-close aria-label="Cerrar carrito">&times;</button>
    </div>
    <div class="cart-drawer__body" data-cart-body></div>
    <div class="cart-drawer__footer" data-cart-footer></div>
  `;

  document.body.append(backdrop, drawer);

  const bodyEl = drawer.querySelector("[data-cart-body]");
  const footerEl = drawer.querySelector("[data-cart-footer]");
  const closeBtn = drawer.querySelector("[data-cart-close]");

  function openDrawer(trigger = null) {
    lastTrigger = trigger || document.activeElement;
    backdrop.classList.add("is-open");
    drawer.classList.add("is-open");
    document.body.style.overflow = "hidden";
    releaseTrap = trapFocus(drawer);
    closeBtn?.focus();
  }

  function closeDrawer() {
    backdrop.classList.remove("is-open");
    drawer.classList.remove("is-open");
    document.body.style.overflow = "";
    releaseTrap?.();
    releaseTrap = null;
    lastTrigger?.focus?.();
  }

  function renderCart() {
    const summary = calculateCartTotals();

    document.querySelectorAll("[data-cart-count]").forEach((badge) => {
      badge.textContent = String(summary.count);
    });

    if (summary.count === 0) {
      bodyEl.innerHTML = `
        <div class="cart-empty">
          <p>Aún no has agregado planes a tu carrito.</p>
          <p>Explora Rincón del Mar o el Desierto de la Tatacoa y calcula tu viaje en vivo.</p>
        </div>
      `;
      footerEl.innerHTML = `
        <a href="index.html#destinos" class="btn btn--outline btn--block" data-cart-close-link>Explorar destinos</a>
      `;
      footerEl.querySelector("[data-cart-close-link]")?.addEventListener("click", closeDrawer);
      return;
    }

    bodyEl.innerHTML = summary.items
      .map(
        (entry) => `
        <article class="cart-item" data-cart-item="${entry.key}">
          <div class="cart-item__top">
            <div>
              <h3 class="cart-item__title">${entry.destination.name}</h3>
              <p class="cart-item__meta">Salida: ${formatDateES(entry.date)} / ${entry.destination.durationLabel}</p>
            </div>
            <button type="button" class="cart-item__remove" data-remove="${entry.key}" aria-label="Eliminar ${entry.destination.name}">Quitar</button>
          </div>
          <div class="cart-item__controls">
            <div>
              <span class="form-label">Adultos</span>
              <div class="stepper">
                <button type="button" class="stepper__btn" data-qty="${entry.key}:adults:dec" ${entry.adults <= 1 ? "disabled" : ""} aria-label="Reducir adultos">−</button>
                <span class="stepper__value">${entry.adults}</span>
                <button type="button" class="stepper__btn" data-qty="${entry.key}:adults:inc" aria-label="Aumentar adultos">+</button>
              </div>
            </div>
            <div>
              <span class="form-label">Niños</span>
              <div class="stepper">
                <button type="button" class="stepper__btn" data-qty="${entry.key}:children:dec" ${entry.children <= 0 ? "disabled" : ""} aria-label="Reducir niños">−</button>
                <span class="stepper__value">${entry.children}</span>
                <button type="button" class="stepper__btn" data-qty="${entry.key}:children:inc" aria-label="Aumentar niños">+</button>
              </div>
            </div>
          </div>
          <div class="cart-item__footer">
            <span class="cart-item__meta">${entry.quote.groupDiscountApplied ? entry.quote.groupLabel : "Tarifa vigente"}</span>
            <strong class="cart-item__subtotal">${formatCOP(entry.quote.total)}</strong>
          </div>
        </article>
      `
      )
      .join("");

    const payable = paymentMode === "deposit" ? summary.depositAmount : summary.total;

    footerEl.innerHTML = `
      <div class="pay-mode" role="group" aria-label="Modalidad de pago">
        <button type="button" class="pay-mode__btn${paymentMode === "deposit" ? " is-active" : ""}" data-pay-mode="deposit">
          Abono ${summary.depositPercent}%
        </button>
        <button type="button" class="pay-mode__btn${paymentMode === "full" ? " is-active" : ""}" data-pay-mode="full">
          Pago total 100%
        </button>
      </div>
      <div class="quote-summary__row">
        <span>Total planes (${summary.count})</span>
        <span>${formatCOP(summary.total)}</span>
      </div>
      <div class="quote-summary__row">
        <strong>A pagar ahora</strong>
        <strong style="color: var(--ink); font-family: var(--font-serif); font-size: 1.35rem;">${formatCOP(payable)}</strong>
      </div>
      <button type="button" class="btn btn--ink btn--block" data-cart-checkout>
        Pagar
      </button>
      <a class="btn btn--outline btn--block" target="_blank" rel="noopener noreferrer" href="${buildCartWhatsAppUrl(summary, paymentMode)}">
        Separar reserva
      </a>
    `;

    footerEl.querySelectorAll("[data-pay-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        paymentMode = btn.getAttribute("data-pay-mode");
        renderCart();
      });
    });

    const payBtn = footerEl.querySelector("[data-cart-checkout]");
    payBtn?.addEventListener("click", async () => {
      setButtonLoading(payBtn, true, "Procesando…");
      const singleDest = summary.count === 1 ? summary.items[0].destination : null;

      await TravelRepository.createReservationDraft({
        source: "cart_drawer",
        paymentMode,
        total: summary.total,
        payable,
        items: summary.items.map((i) => ({
          destinationId: i.destinationId,
          date: i.date,
          adults: i.adults,
          children: i.children
        }))
      });

      const payment = TravelRepository.resolvePaymentLink({
        destination: singleDest,
        paymentMode
      });

      window.setTimeout(() => {
        setButtonLoading(payBtn, false);
        if (payment.url) {
          window.open(payment.url, "_blank", "noopener,noreferrer");
          showToast("Redirigiendo a pasarela de pago");
        } else {
          window.open(
            buildCartWhatsAppUrl(summary, paymentMode),
            "_blank",
            "noopener,noreferrer"
          );
          showToast("Resumen de pago enviado a WhatsApp");
        }
      }, 500);
    });
  }

  bodyEl.addEventListener("click", (e) => {
    const removeBtn = e.target.closest("[data-remove]");
    if (removeBtn) {
      removeCartItem(removeBtn.getAttribute("data-remove"));
      return;
    }

    const qtyBtn = e.target.closest("[data-qty]");
    if (qtyBtn) {
      const [key, field, dir] = qtyBtn.getAttribute("data-qty").split(":");
      const item = readCart().find((i) => i.key === key);
      if (!item) return;
      const delta = dir === "inc" ? 1 : -1;
      updateCartItem(key, { [field]: item[field] + delta });
    }
  });

  document.querySelectorAll("[data-cart-open]").forEach((trigger) => {
    trigger.addEventListener("click", () => openDrawer(trigger));
  });

  closeBtn?.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) {
      closeDrawer();
    }
  });

  window.addEventListener("wtravel:cart-change", renderCart);
  window.addEventListener("storage", (e) => {
    if (e.key === CART_STORAGE_KEY) renderCart();
  });

  renderCart();

  return { openDrawer, closeDrawer, renderCart };
}
