/**
 * Motor de cotización, calendario accesible y generador de mensajes WhatsApp (ES Module).
 */

import { SITE_CONFIG } from "../data/destinations.js";
import { TravelRepository } from "./services/repository.js";
import { showToast, setButtonLoading, escapeHtml } from "./ui.js";

const QUOTE_STORAGE_KEY = "wtravel_quote_state_v1";

const DATE_FORMATTER = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  year: "numeric"
});
const MONTH_FORMATTER = new Intl.DateTimeFormat("es-CO", { month: "long" });
const WEEKDAY_FORMATTER = new Intl.DateTimeFormat("es-CO", { weekday: "short" });

function parseIsoDate(isoDate) {
  if (!isoDate || typeof isoDate !== "string") return null;
  const parts = isoDate.split("-");
  if (parts.length !== 3) return null;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!year || monthIdx < 0 || monthIdx > 11 || !day) return null;
  const date = new Date(year, monthIdx, day);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function monthName(monthIdx) {
  return MONTH_FORMATTER.format(new Date(2020, monthIdx, 1));
}

const WEEKDAYS_SHORT = Array.from({ length: 7 }, (_, i) => {
  const label = WEEKDAY_FORMATTER.format(new Date(2021, 0, 4 + i));
  return label.charAt(0).toUpperCase() + label.slice(1, 2);
});

export function formatCOP(amount) {
  const safe = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(safe);
}

export function formatDateES(isoDate) {
  if (!isoDate || typeof isoDate !== "string") return "";
  const date = parseIsoDate(isoDate);
  if (!date) return isoDate;
  const parts = DATE_FORMATTER.formatToParts(date);
  const day = parts.find((p) => p.type === "day")?.value || "";
  const month = (parts.find((p) => p.type === "month")?.value || "").replace(".", "");
  const year = parts.find((p) => p.type === "year")?.value || "";
  return `${day} ${month} ${year}`.trim();
}

export function isDateAvailable(destination, isoDate) {
  if (!destination || !Array.isArray(destination.availableDates)) return false;
  return destination.availableDates.includes(isoDate);
}

export function calculateQuote(
  destination,
  { adults = 2, children = 0, date = "", depositPercent = SITE_CONFIG.payment.depositPercent } = {}
) {
  const errors = [];
  const safeAdults = Math.max(0, Math.floor(Number(adults) || 0));
  const safeChildren = Math.max(0, Math.floor(Number(children) || 0));
  const totalTravelers = safeAdults + safeChildren;

  if (!destination) {
    return {
      valid: false,
      errors: ["Destino no encontrado."],
      total: 0,
      depositAmount: 0,
      totalTravelers: 0
    };
  }

  if (safeAdults < 1) {
    errors.push("Debes viajar con al menos 1 adulto.");
  }

  if (date && !isDateAvailable(destination, date)) {
    errors.push("La fecha seleccionada no está disponible para este destino.");
  }

  if (!date) {
    errors.push("Selecciona una fecha de salida disponible.");
  }

  const groupRule = destination.groupRate || null;
  let groupDiscountApplied = false;
  let unitAdultPrice = Number(destination.priceAdult) || 0;
  let unitChildPrice =
    destination.priceChild != null ? Number(destination.priceChild) : unitAdultPrice;

  if (groupRule && groupRule.minTravelers > 0) {
    const qualifyingCount =
      groupRule.appliesTo === "adults" ? safeAdults : totalTravelers;
    if (qualifyingCount >= groupRule.minTravelers) {
      groupDiscountApplied = true;
      unitAdultPrice = Number(groupRule.pricePerPerson);
      if (groupRule.appliesTo === "all") {
        unitChildPrice = Math.min(unitChildPrice, Number(groupRule.pricePerPerson));
      }
    }
  }

  const subtotalAdults = safeAdults * unitAdultPrice;
  const subtotalChildren = safeChildren * unitChildPrice;
  const total = subtotalAdults + subtotalChildren;
  const pct = Math.min(100, Math.max(10, Number(depositPercent) || 40));
  const depositAmount = Math.round((total * pct) / 100);

  return {
    valid: errors.length === 0,
    errors,
    adults: safeAdults,
    children: safeChildren,
    totalTravelers,
    date,
    unitAdultPrice,
    unitChildPrice,
    groupDiscountApplied,
    groupLabel: groupRule?.label || "",
    subtotalAdults,
    subtotalChildren,
    total,
    depositPercent: pct,
    depositAmount
  };
}

export function buildWhatsAppQuoteMessage({
  destination,
  date,
  adults,
  children = 0,
  quote,
  mode = "quote"
}) {
  const destName = destination?.name || "Plan de viaje";
  const dateLabel = date ? formatDateES(date) : "Por definir";
  const travelersText =
    children > 0
      ? `${adults} adulto(s) y ${children} niño(s)`
      : `${adults} adulto(s)`;
  const totalText = formatCOP(quote?.total || 0);
  const depositText = formatCOP(quote?.depositAmount || 0);

  const intro =
    mode === "reserve"
      ? `Hola W Travel Global Group, deseo separar/reservar el plan *${destName}*.`
      : `Hola W Travel Global Group, solicito cotización para *${destName}*.`;

  const lines = [
    intro,
    `- Fecha de salida: ${dateLabel}`,
    `- Viajeros: ${travelersText}`,
    `- Total estimado: ${totalText}`
  ];

  if (quote?.groupDiscountApplied) {
    lines.push(`- Tarifa aplicada: ${quote.groupLabel}`);
  }

  if (mode === "reserve") {
    lines.push(`- Abono sugerido (${quote?.depositPercent || 40}%): ${depositText}`);
  }

  lines.push("Quedo atento(a) para confirmar disponibilidad y pasos de pago.");
  return lines.join("\n");
}

export function buildWhatsAppQuoteUrl({
  whatsappNumber = SITE_CONFIG.brand.whatsapp,
  destination,
  date,
  adults,
  children = 0,
  quote,
  mode = "quote"
}) {
  const cleanPhone = String(whatsappNumber || "").replace(/[^\d]/g, "");
  const message = buildWhatsAppQuoteMessage({
    destination,
    date,
    adults,
    children,
    quote,
    mode
  });
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/* Persistencia de la cotización en localStorage */
function loadSavedQuote(destId, fallbackDate) {
  try {
    const all = JSON.parse(window.localStorage.getItem(QUOTE_STORAGE_KEY) || "{}");
    const saved = all[destId];
    if (saved && typeof saved === "object") {
      return {
        date: saved.date || fallbackDate,
        adults: Math.min(20, Math.max(1, Number(saved.adults) || 2)),
        children: Math.min(12, Math.max(0, Number(saved.children) || 0))
      };
    }
  } catch {
    // Fallback silencioso
  }
  return { date: fallbackDate, adults: 2, children: 0 };
}

function saveQuoteState(destId, state) {
  try {
    const all = JSON.parse(window.localStorage.getItem(QUOTE_STORAGE_KEY) || "{}");
    all[destId] = state;
    window.localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Fallback silencioso
  }
}

/* Animación numérica suave de 300ms para el total */
function animateCurrency(el, fromVal, toVal, durationMs = 300) {
  if (!el) return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduced || fromVal === toVal) {
    el.textContent = formatCOP(toVal);
    return;
  }

  const start = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(fromVal + (toVal - fromVal) * eased);
    el.textContent = formatCOP(current);
    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      el.textContent = formatCOP(toVal);
    }
  }
  requestAnimationFrame(frame);
}

/* Calendario custom accesible (teclado + ARIA) */
function mountAccessibleCalendar(container, destination, selectedDate, onSelect) {
  if (!container) return;

  const availableSet = new Set(destination.availableDates || []);
  const sortedDates = [...availableSet].sort();
  const initialIso = availableSet.has(selectedDate) ? selectedDate : sortedDates[0] || "";
  const now = new Date();
  let viewYear = initialIso ? Number(initialIso.slice(0, 4)) : now.getFullYear();
  let viewMonth = initialIso ? Number(initialIso.slice(5, 7)) - 1 : now.getMonth();
  let currentSelected = initialIso;

  const monthKeys = [...new Set(sortedDates.map((iso) => iso.slice(0, 7)))];
  const monthKey = () => `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const hasPrevMonth = () => monthKeys.some((key) => key < monthKey());
  const hasNextMonth = () => monthKeys.some((key) => key > monthKey());

  function toIso(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function jumpMonth(direction) {
    const current = monthKey();
    const target = direction > 0
      ? monthKeys.find((key) => key > current)
      : [...monthKeys].reverse().find((key) => key < current);
    if (!target) return;
    viewYear = Number(target.slice(0, 4));
    viewMonth = Number(target.slice(5, 7)) - 1;
  }

  function selectDate(iso, origin = "day") {
    currentSelected = iso;
    viewYear = Number(iso.slice(0, 4));
    viewMonth = Number(iso.slice(5, 7)) - 1;
    renderCalendar();
    const selector =
      origin === "chip" ? `[data-cal-pick="${iso}"]` : `[data-cal-iso="${iso}"]`;
    container.querySelector(selector)?.focus();
    onSelect(iso);
  }

  function renderCalendar() {
    if (!sortedDates.length) {
      container.innerHTML = `
        <div class="cal-widget">
          <p class="cal-hint">No hay salidas programadas por el momento. Escríbenos por WhatsApp para diseñar tu viaje a medida.</p>
        </div>
      `;
      return;
    }

    const monthLabel = `${monthName(viewMonth)} ${viewYear}`;
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Lunes = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(`<div class="cal-cell" role="gridcell" aria-hidden="true"></div>`);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toIso(viewYear, viewMonth, day);
      const isAvail = availableSet.has(iso);
      const isSel = iso === currentSelected;
      const label = `${day} de ${monthName(viewMonth)} de ${viewYear}${isAvail ? ", disponible" : ", no disponible"}`;
      const button = isAvail
        ? `<button type="button" class="cal-day cal-day--available${isSel ? " cal-day--selected" : ""}" data-cal-iso="${iso}" aria-label="${label}" aria-pressed="${isSel}">${day}</button>`
        : `<button type="button" class="cal-day" disabled aria-disabled="true" aria-label="${label}">${day}</button>`;

      cells.push(
        `<div class="cal-cell" role="gridcell" aria-selected="${isSel}">${button}</div>`
      );
    }

    const rows = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(`<div class="cal-row" role="row">${cells.slice(i, i + 7).join("")}</div>`);
    }

    const monthHasAvailability = monthKeys.includes(monthKey());

    container.innerHTML = `
      <div class="cal-widget">
        <div class="cal-header">
          <button type="button" class="cal-nav-btn" data-cal-nav="-1" aria-label="Mes anterior con salidas disponibles" ${hasPrevMonth() ? "" : "disabled"}>&lsaquo;</button>
          <span class="cal-month" aria-live="polite">${monthLabel}</span>
          <button type="button" class="cal-nav-btn" data-cal-nav="1" aria-label="Mes siguiente con salidas disponibles" ${hasNextMonth() ? "" : "disabled"}>&rsaquo;</button>
        </div>
        <div class="cal-grid" role="grid" aria-label="Fechas disponibles en ${monthLabel}">
          <div class="cal-row" role="row">
            ${WEEKDAYS_SHORT.map((w) => `<span class="cal-weekday" role="columnheader">${w}</span>`).join("")}
          </div>
          ${rows.join("")}
        </div>
        ${monthHasAvailability ? "" : `<p class="cal-hint">No hay salidas programadas en este mes.</p>`}
        <p class="cal-selected-label" aria-live="polite">Salida seleccionada: <strong>${formatDateES(currentSelected) || "Por definir"}</strong></p>
        <div class="cal-quick">
          <span class="cal-quick__title">Próximas salidas (${sortedDates.length})</span>
          <div class="cal-quick__list" role="group" aria-label="Seleccionar fecha de salida">
            ${sortedDates
              .map(
                (iso) =>
                  `<button type="button" class="cal-chip${iso === currentSelected ? " is-active" : ""}" data-cal-pick="${iso}" aria-pressed="${iso === currentSelected}">${formatDateES(iso)}</button>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  container.addEventListener("click", (e) => {
    const navBtn = e.target.closest("[data-cal-nav]");
    if (navBtn && !navBtn.disabled) {
      const direction = Number(navBtn.getAttribute("data-cal-nav"));
      jumpMonth(direction);
      renderCalendar();
      const nextFocus =
        container.querySelector(`[data-cal-nav="${direction}"]:not(:disabled)`) ||
        container.querySelector("[data-cal-iso]") ||
        container.querySelector(`[data-cal-nav="${-direction}"]:not(:disabled)`);
      nextFocus?.focus();
      return;
    }

    const pickBtn = e.target.closest("[data-cal-pick]");
    if (pickBtn) {
      selectDate(pickBtn.getAttribute("data-cal-pick"), "chip");
      return;
    }

    const dayBtn = e.target.closest("[data-cal-iso]");
    if (dayBtn) {
      selectDate(dayBtn.getAttribute("data-cal-iso"), "day");
    }
  });

  container.addEventListener("keydown", (e) => {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"];
    if (!keys.includes(e.key)) return;
    const availButtons = Array.from(container.querySelectorAll("[data-cal-iso]"));
    const idx = availButtons.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    const nextIdx =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (idx + 1) % availButtons.length
        : (idx - 1 + availButtons.length) % availButtons.length;
    availButtons[nextIdx]?.focus();
  });

  renderCalendar();
}

export function initQuoteWidget(destination, { onAddToCart } = {}) {
  const root = document.querySelector("[data-quote-widget]");
  if (!root || !destination) return;

  const fallbackDate = destination.availableDates[0] || "";
  const state = loadSavedQuote(destination.id, fallbackDate);
  if (!isDateAvailable(destination, state.date)) {
    state.date = fallbackDate;
  }

  let prevTotal = 0;
  let prevDeposit = 0;

  const calendarMount = root.querySelector("[data-quote-calendar]");
  const adultsValEl = root.querySelector("[data-adults-value]");
  const childrenValEl = root.querySelector("[data-children-value]");
  const adultsDecBtn = root.querySelector('[data-stepper="adults:dec"]');
  const childrenDecBtn = root.querySelector('[data-stepper="children:dec"]');
  const summaryEl = root.querySelector("[data-quote-summary]");
  const feedbackEl = root.querySelector("[data-quote-feedback]");
  const waBtn = root.querySelector("[data-quote-whatsapp]");
  const copyBtn = root.querySelector("[data-quote-copy]");
  const addCartBtn = root.querySelector("[data-quote-add-cart]");
  const reserveBtn = root.querySelector("[data-quote-reserve]");
  const ratesEl = root.querySelector("[data-quote-rates]");

  if (ratesEl) {
    const rateParts = [];
    if (destination.priceChild != null) {
      const childLabel = destination.childMaxAge != null ? `3–${destination.childMaxAge}` : "niños";
      rateParts.push(`Niños (${childLabel}): ${formatCOP(destination.priceChild)}`);
    }
    if (destination.groupRate?.pricePerPerson) {
      rateParts.push(`${destination.groupRate.label}: ${formatCOP(destination.groupRate.pricePerPerson)} c/u`);
    }
    ratesEl.textContent = rateParts.join(" / ");
  }

  function setFeedback(message, type = "") {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
    feedbackEl.className = `form-feedback${type ? ` form-feedback--${type}` : ""}`;
  }

  function render(animate = true) {
    saveQuoteState(destination.id, state);
    const quote = calculateQuote(destination, state);

    if (adultsValEl) adultsValEl.textContent = String(state.adults);
    if (childrenValEl) childrenValEl.textContent = String(state.children);
    if (adultsDecBtn) adultsDecBtn.disabled = state.adults <= 1;
    if (childrenDecBtn) childrenDecBtn.disabled = state.children <= 0;

    if (summaryEl) {
      const groupBadge = quote.groupDiscountApplied
        ? `<div class="quote-summary__row quote-summary__row--badge"><span>${escapeHtml(quote.groupLabel)}</span><span>Aplicada</span></div>`
        : "";
      const childrenRow =
        state.children > 0
          ? `<div class="quote-summary__row"><span>${state.children} niño(s) × ${formatCOP(quote.unitChildPrice)}</span><span>${formatCOP(quote.subtotalChildren)}</span></div>`
          : "";

      summaryEl.innerHTML = `
        ${groupBadge}
        <div class="quote-summary__row">
          <span>${state.adults} adulto(s) × ${formatCOP(quote.unitAdultPrice)}</span>
          <span>${formatCOP(quote.subtotalAdults)}</span>
        </div>
        ${childrenRow}
        <div class="quote-summary__total">
          <span class="quote-summary__total-label">Total estimado</span>
          <strong class="quote-summary__total-amount" data-quote-total-num>${formatCOP(prevTotal || quote.total)}</strong>
        </div>
        <p class="quote-summary__deposit">
          Abono (${quote.depositPercent}%): <strong data-quote-deposit-num>${formatCOP(prevDeposit || quote.depositAmount)}</strong>
        </p>
      `;

      const totalNumEl = summaryEl.querySelector("[data-quote-total-num]");
      const depositNumEl = summaryEl.querySelector("[data-quote-deposit-num]");

      if (animate && prevTotal > 0) {
        animateCurrency(totalNumEl, prevTotal, quote.total, 300);
        animateCurrency(depositNumEl, prevDeposit, quote.depositAmount, 300);
      } else {
        if (totalNumEl) totalNumEl.textContent = formatCOP(quote.total);
        if (depositNumEl) depositNumEl.textContent = formatCOP(quote.depositAmount);
      }

      prevTotal = quote.total;
      prevDeposit = quote.depositAmount;
    }

    if (waBtn) {
      waBtn.href = buildWhatsAppQuoteUrl({
        destination,
        date: state.date,
        adults: state.adults,
        children: state.children,
        quote,
        mode: "quote"
      });
    }

    return quote;
  }

  mountAccessibleCalendar(calendarMount, destination, state.date, (iso) => {
    state.date = iso;
    setFeedback("");
    render(true);
  });

  root.querySelectorAll("[data-stepper]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [field, dir] = btn.getAttribute("data-stepper").split(":");
      const delta = dir === "inc" ? 1 : -1;
      if (field === "adults") {
        state.adults = Math.min(20, Math.max(1, state.adults + delta));
      } else if (field === "children") {
        state.children = Math.min(12, Math.max(0, state.children + delta));
      }
      setFeedback("");
      render(true);
    });
  });

  copyBtn?.addEventListener("click", async () => {
    const quote = calculateQuote(destination, state);
    const msg = buildWhatsAppQuoteMessage({
      destination,
      date: state.date,
      adults: state.adults,
      children: state.children,
      quote,
      mode: "quote"
    });
    try {
      await navigator.clipboard.writeText(msg);
      showToast("Mensaje copiado al portapapeles");
    } catch {
      setFeedback("No se pudo copiar automáticamente; usa el botón de WhatsApp.", "error");
    }
  });

  addCartBtn?.addEventListener("click", () => {
    const quote = calculateQuote(destination, state);
    if (!quote.valid) {
      setFeedback(quote.errors[0], "error");
      return;
    }
    if (typeof onAddToCart === "function") {
      onAddToCart({
        destinationId: destination.id,
        date: state.date,
        adults: state.adults,
        children: state.children
      });
      showToast("Plan agregado al carrito");
    }
  });

  reserveBtn?.addEventListener("click", async () => {
    const quote = calculateQuote(destination, state);
    if (!quote.valid) {
      setFeedback(quote.errors[0], "error");
      return;
    }

    setButtonLoading(reserveBtn, true, "Procesando…");

    await TravelRepository.createReservationDraft({
      source: "destination_page",
      items: [{ destinationId: destination.id, ...state }],
      total: quote.total,
      depositAmount: quote.depositAmount
    });

    const payment = TravelRepository.resolvePaymentLink({
      destination,
      paymentMode: "deposit"
    });

    window.setTimeout(() => {
      setButtonLoading(reserveBtn, false);
      if (payment.url) {
        window.open(payment.url, "_blank", "noopener,noreferrer");
        showToast("Abriendo pasarela de pago");
      } else {
        const url = buildWhatsAppQuoteUrl({
          destination,
          date: state.date,
          adults: state.adults,
          children: state.children,
          quote,
          mode: "reserve"
        });
        window.open(url, "_blank", "noopener,noreferrer");
        showToast("Reserva lista por WhatsApp");
      }
    }, 450);
  });

  render(false);
}
