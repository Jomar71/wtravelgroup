/**
 * Controlador principal de W Travel Global Group.
 * Gestiona menú móvil full-screen con focus trap, scroll reveal, fallback scroll-driven,
 * lightbox y formulario de contacto con errores junto al campo.
 */

import { SITE_CONFIG } from "../data/destinations.js";
import { SITE_DATA } from "../data/site.js";
import { TravelRepository } from "./services/repository.js";
import { formatCOP, initQuoteWidget } from "./cotizador.js";
import { addToCart, initCartDrawer } from "./carrito.js";
import { showToast, trapFocus, setInertSiblings } from "./ui.js";

function initMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-mobile]");
  const closeBtn = document.querySelector("[data-nav-close]");
  if (!toggle || !menu) return;

  let releaseTrap = null;
  let releaseInert = null;

  function openMenu() {
    menu.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    releaseTrap = trapFocus(menu);
    releaseInert = setInertSiblings(menu);
    requestAnimationFrame(() => closeBtn?.focus());
  }

  function closeMenu() {
    if (!menu.classList.contains("is-open")) return;
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    releaseTrap?.();
    releaseTrap = null;
    releaseInert?.();
    releaseInert = null;
    toggle.focus();
  }

  toggle.addEventListener("click", () => {
    if (menu.classList.contains("is-open")) closeMenu();
    else openMenu();
  });

  closeBtn?.addEventListener("click", closeMenu);
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      closeMenu();
    }
  });
}

/**
 * Fallback JS para transición hero -> servicios cuando CSS animation-timeline: scroll()
 * no está soportado. Degrada limpiamente con prefers-reduced-motion.
 */
function initHeroScrollFallback() {
  const anchor = document.querySelector(".hero__title-anchor");
  if (!anchor) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  if (CSS?.supports?.("animation-timeline", "scroll()")) return;

  let ticking = false;
  function update() {
    const progress = Math.min(1, Math.max(0, window.scrollY / 420));
    const scale = 1 - progress * 0.16;
    const translateY = -progress * 24;
    const opacity = 1 - progress * 0.28;
    anchor.style.transform = `translateY(${translateY}px) scale(${scale})`;
    anchor.style.opacity = String(opacity);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
}

function initScrollObservers() {
  document.documentElement.classList.add("js-ready");
  const nodes = document.querySelectorAll(".js-reveal, .js-photo-zoom");
  if (!nodes.length) return;

  if (!("IntersectionObserver" in window)) {
    nodes.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
  );

  nodes.forEach((el) => observer.observe(el));
}

function initLightbox() {
  const triggers = document.querySelectorAll("[data-gallery-img]");
  if (!triggers.length) return;

  const modal = document.createElement("div");
  modal.className = "lightbox";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", "Vista ampliada de fotografía");
  modal.innerHTML = `
    <button type="button" class="icon-close lightbox__close" data-lightbox-close aria-label="Cerrar imagen">&times;</button>
    <figure class="lightbox__figure">
      <img class="lightbox__img" src="" alt="" width="1200" height="800" decoding="async" />
      <figcaption class="lightbox__caption"></figcaption>
    </figure>
  `;
  document.body.appendChild(modal);

  const imgEl = modal.querySelector(".lightbox__img");
  const capEl = modal.querySelector(".lightbox__caption");
  const closeBtn = modal.querySelector("[data-lightbox-close]");
  let lastTrigger = null;
  let releaseTrap = null;
  let releaseInert = null;

  function close() {
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
    releaseTrap?.();
    releaseTrap = null;
    releaseInert?.();
    releaseInert = null;
    lastTrigger?.focus?.();
  }

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      lastTrigger = btn;
      imgEl.src = btn.getAttribute("data-gallery-img") || "";
      const thumb = btn.querySelector("img");
      if (thumb && thumb.naturalWidth && thumb.naturalHeight) {
        imgEl.width = thumb.naturalWidth;
        imgEl.height = thumb.naturalHeight;
      }
      const alt = btn.getAttribute("data-gallery-alt") || "";
      imgEl.alt = alt;
      capEl.textContent = alt;
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
      releaseTrap = trapFocus(modal);
      releaseInert = setInertSiblings(modal);
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener("click", close);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) close();
  });
}

function initContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const feedback = form.querySelector("[data-contact-feedback]");

  function setFieldError(fieldName, message) {
    const input = form.querySelector(`[name="${fieldName}"]`);
    const errEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
    if (errEl) errEl.textContent = message || "";
  }

  function clearErrors() {
    ["name", "phone", "email", "message"].forEach((f) => setFieldError(f, ""));
    if (feedback) feedback.textContent = "";
  }

  let isDirty = false;
  let submitted = false;
  form.addEventListener("input", () => {
    isDirty = true;
  });

  function handleBeforeUnload(e) {
    if (isDirty && !submitted) {
      e.preventDefault();
      e.returnValue = "";
    }
  }
  window.addEventListener("beforeunload", handleBeforeUnload);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const interest = String(data.get("interest") || "").trim();
    const message = String(data.get("message") || "").trim();

    let firstInvalid = null;

    if (name.length < 2) {
      setFieldError("name", "Ingresa tu nombre completo.");
      firstInvalid = firstInvalid || form.querySelector('[name="name"]');
    }

    if (phone.replace(/[^\d]/g, "").length < 7) {
      setFieldError("phone", "Ingresa un teléfono o WhatsApp válido.");
      firstInvalid = firstInvalid || form.querySelector('[name="phone"]');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("email", "Ingresa un correo electrónico válido.");
      firstInvalid = firstInvalid || form.querySelector('[name="email"]');
    }

    if (message.length < 10) {
      setFieldError("message", "Describe brevemente tu viaje o solicitud (mínimo 10 caracteres).");
      firstInvalid = firstInvalid || form.querySelector('[name="message"]');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    await TravelRepository.submitContactMessage({
      name,
      email,
      phone,
      interest,
      message
    });

    const cleanWa = SITE_CONFIG.brand.whatsapp.replace(/[^\d]/g, "");
    const waText = [
      `Hola W Travel Global Group, mi nombre es ${name}.`,
      `- Servicio/Destino: ${interest}`,
      `- Correo: ${email}`,
      `- Teléfono: ${phone}`,
      `- Mensaje: ${message}`
    ].join("\n");

    if (feedback) {
      feedback.textContent = "Solicitud registrada. También puedes enviarla por WhatsApp.";
      feedback.className = "form-feedback form-feedback--ok";
    }

    const waShortcut = form.querySelector("[data-contact-wa-shortcut]");
    if (waShortcut) {
      waShortcut.href = `https://wa.me/${cleanWa}?text=${encodeURIComponent(waText)}`;
      waShortcut.hidden = false;
    }

    showToast("Solicitud enviada");
    submitted = true;
    isDirty = false;
    window.removeEventListener("beforeunload", handleBeforeUnload);
    form.reset();
  });
}

function hydrateDestinationPage(cartApi) {
  const destId = document.body.getAttribute("data-destination-id");
  if (!destId) return;

  const destination = TravelRepository.getDestinationById(destId);
  if (!destination) return;

  const unitPriceEl = document.querySelector("[data-dest-unit-price]");
  if (unitPriceEl) {
    unitPriceEl.textContent = formatCOP(destination.priceAdult);
  }

  initQuoteWidget(destination, {
    onAddToCart(item) {
      addToCart(item);
      cartApi.openDrawer();
    }
  });
}

const SOCIAL_ICONS = {
  instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 21v-8h2.7l.5-3.2h-3.2V7.8c0-.95.3-1.6 1.7-1.6h1.6V3.3c-.3-.04-1.3-.12-2.4-.12-2.4 0-4 1.45-4 4.15V9.8H8.8V13h2.6v8h3.1z"/></svg>`,
  tiktok: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4v10.5a3.5 3.5 0 1 1-2.5-3.35"/><path d="M14 4c.8 2.2 2.7 3.8 5 4"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.8z"/><path d="M9.4 8.9c.2-.4.5-.4.8-.4h.6c.2 0 .4.1.5.4l.7 1.7c.1.2.1.5-.1.7l-.5.6c-.1.2-.2.4 0 .6.5.9 1.3 1.7 2.2 2.2.2.1.4.1.6 0l.6-.5c.2-.2.5-.2.7-.1l1.7.7c.3.1.4.3.4.5v.6c0 .3 0 .6-.4.8-.6.4-1.9.6-3.7-.2-2-.9-3.7-2.6-4.6-4.6-.8-1.8-.6-3.1-.2-3.7z"/></svg>`
};

const SOCIAL_META = [
  { key: "instagram", label: `Instagram de ${SITE_DATA.brandName}` },
  { key: "facebook", label: `Facebook de ${SITE_DATA.brandName}` },
  { key: "tiktok", label: `TikTok de ${SITE_DATA.brandName}` },
  { key: "whatsapp", label: `WhatsApp de ${SITE_DATA.brandName}` }
];

function initSocialLinks() {
  const containers = document.querySelectorAll("[data-social-links]");
  containers.forEach((container) => {
    const html = SOCIAL_META.filter((item) => SITE_DATA.social[item.key])
      .map(
        (item) =>
          `<a class="social-link" href="${SITE_DATA.social[item.key]}" target="_blank" rel="noopener noreferrer" aria-label="${item.label}">${SOCIAL_ICONS[item.key]}</a>`
      )
      .join("");
    container.innerHTML = html;
  });

  const waFloat = document.querySelector("[data-wa-float]");
  if (!waFloat) return;

  waFloat.href = SITE_DATA.social.whatsapp;
  waFloat.setAttribute("aria-label", `WhatsApp de ${SITE_DATA.brandName}`);
  waFloat.innerHTML = SOCIAL_ICONS.whatsapp;

  let waTicking = false;
  function toggleWaFloat() {
    waFloat.classList.toggle("is-visible", window.scrollY >= 300);
    waTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!waTicking) {
        waTicking = true;
        requestAnimationFrame(toggleWaFloat);
      }
    },
    { passive: true }
  );
  toggleWaFloat();
}

document.addEventListener("DOMContentLoaded", () => {
  initSocialLinks();
  initMobileNav();
  initHeroScrollFallback();
  initScrollObservers();
  const cartApi = initCartDrawer();
  hydrateDestinationPage(cartApi);
  initLightbox();
  initContactForm();
});
