/**
 * Carrito de planes persistente con localStorage + Drawer lateral (250ms) + Pago con spinner.
 */

import { SITE_CONFIG } from "../data/destinations.js";
import { TravelRepository } from "./services/repository.js";
import { calculateQuote, formatCOP, formatDateES } from "./cotizador.js";
import { showToast, trapFocus, setButtonLoading, escapeHtml, setInertSiblings } from "./ui.js";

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
  const items = readCart();
  const removed = items.find((item) => item.key === key) || null;
  if (!removed) return null;
  writeCart(items.filter((item) => item.key !== key));
  dispatchCartChange();
  return removed;
}

export function restoreCartItem(item) {
  if (!item) return;
  const items = readCart();
  if (!items.some((existing) => existing.key === item.key)) {
    items.push(item);
    writeCart(items);
    dispatchCartChange();
  }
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
  let releaseInert = null;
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
    releaseInert = setInertSiblings([drawer, backdrop]);
    requestAnimationFrame(() => closeBtn?.focus());
  }

  function closeDrawer() {
    backdrop.classList.remove("is-open");
    drawer.classList.remove("is-open");
    document.body.style.overflow = "";
    releaseTrap?.();
    releaseTrap = null;
    releaseInert?.();
    releaseInert = null;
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
      .map((entry) => {
        const key = escapeHtml(entry.key);
        const name = escapeHtml(entry.destination.name);
        return `
        <article class="cart-item" data-cart-item="${key}">
          <div class="cart-item__top">
            <div>
              <h3 class="cart-item__title">${name}</h3>
              <p class="cart-item__meta">Salida: ${escapeHtml(formatDateES(entry.date))} / ${escapeHtml(entry.destination.durationLabel)}</p>
            </div>
            <button type="button" class="cart-item__remove" data-remove="${key}" aria-label="Eliminar ${name}">Quitar</button>
          </div>
          <div class="cart-item__controls">
            <div>
              <span class="form-label">Adultos</span>
              <div class="stepper" role="group" aria-label="Adultos para ${name}">
                <button type="button" class="stepper__btn" data-qty="${key}:adults:dec" ${entry.adults <= 1 ? "disabled" : ""} aria-label="Reducir adultos">−</button>
                <span class="stepper__value">${entry.adults}</span>
                <button type="button" class="stepper__btn" data-qty="${key}:adults:inc" aria-label="Aumentar adultos">+</button>
              </div>
            </div>
            <div>
              <span class="form-label">Niños</span>
              <div class="stepper" role="group" aria-label="Niños para ${name}">
                <button type="button" class="stepper__btn" data-qty="${key}:children:dec" ${entry.children <= 0 ? "disabled" : ""} aria-label="Reducir niños">−</button>
                <span class="stepper__value">${entry.children}</span>
                <button type="button" class="stepper__btn" data-qty="${key}:children:inc" aria-label="Aumentar niños">+</button>
              </div>
            </div>
          </div>
          <div class="cart-item__footer">
            <span class="cart-item__meta">${escapeHtml(entry.quote.groupDiscountApplied ? entry.quote.groupLabel : "Tarifa vigente")}</span>
            <strong class="cart-item__subtotal">${formatCOP(entry.quote.total)}</strong>
          </div>
        </article>
      `;
      })
      .join("");

    const payable = paymentMode === "deposit" ? summary.depositAmount : summary.total;

    footerEl.innerHTML = `
      <div class="pay-mode" role="group" aria-label="Modalidad de pago">
        <button type="button" class="pay-mode__btn${paymentMode === "deposit" ? " is-active" : ""}" data-pay-mode="deposit" aria-pressed="${paymentMode === "deposit"}">
          Abono ${summary.depositPercent}%
        </button>
        <button type="button" class="pay-mode__btn${paymentMode === "full" ? " is-active" : ""}" data-pay-mode="full" aria-pressed="${paymentMode === "full"}">
          Pago total 100%
        </button>
      </div>
      <div class="quote-summary__row">
        <span>Total planes (${summary.count})</span>
        <span>${formatCOP(summary.total)}</span>
      </div>
      <div class="quote-summary__row">
        <strong>A pagar ahora</strong>
        <strong class="cart-drawer__payable">${formatCOP(payable)}</strong>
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
        footerEl.querySelector(`[data-pay-mode="${paymentMode}"]`)?.focus();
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
      const removed = removeCartItem(removeBtn.getAttribute("data-remove"));
      if (removed) {
        showToast("Plan eliminado del carrito", 6000, {
          label: "Deshacer",
          onClick: () => restoreCartItem(removed)
        });
      }
      const nextRemove = bodyEl.querySelector("[data-remove]");
      if (nextRemove) nextRemove.focus();
      else closeBtn?.focus();
      return;
    }

    const qtyBtn = e.target.closest("[data-qty]");
    if (qtyBtn) {
      const qtyId = qtyBtn.getAttribute("data-qty");
      const [key, field, dir] = qtyId.split(":");
      const item = readCart().find((i) => i.key === key);
      if (!item) return;
      const delta = dir === "inc" ? 1 : -1;
      updateCartItem(key, { [field]: item[field] + delta });
      const sameBtn = bodyEl.querySelector(`[data-qty="${qtyId}"]:not(:disabled)`);
      const fallbackBtn = bodyEl.querySelector(`[data-qty^="${key}:${field}:"]:not(:disabled)`);
      (sameBtn || fallbackBtn)?.focus();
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
