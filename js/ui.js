/**
 * Utilidades de UI accesibles:
 * - Toast discreto (esquina inferior izquierda, 2s, sin modal)
 * - Focus trap para menú full-screen y drawers
 * - Estado de carga en botones de pago ("Procesando…")
 */

let toastRegion = null;

export function showToast(message, durationMs = 2000) {
  if (typeof document === "undefined") return;
  if (!toastRegion) {
    toastRegion = document.createElement("div");
    toastRegion.className = "toast-region";
    toastRegion.setAttribute("role", "status");
    toastRegion.setAttribute("aria-live", "polite");
    document.body.appendChild(toastRegion);
  }

  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  toastRegion.appendChild(el);

  requestAnimationFrame(() => el.classList.add("is-visible"));

  window.setTimeout(() => {
    el.classList.remove("is-visible");
    window.setTimeout(() => el.remove(), 220);
  }, durationMs);
}

/**
 * Atrapa el foco con Tab / Shift+Tab dentro de un contenedor modal.
 * Devuelve una función para liberar el listener.
 */
export function trapFocus(container) {
  const selector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function handleKeydown(e) {
    if (e.key !== "Tab") return;
    const focusables = Array.from(container.querySelectorAll(selector));
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  container.addEventListener("keydown", handleKeydown);
  return () => container.removeEventListener("keydown", handleKeydown);
}

/**
 * Activa estado visual y accesible de carga en un botón ("Procesando…").
 */
export function setButtonLoading(button, isLoading, loadingLabel = "Procesando…") {
  if (!button) return;
  if (isLoading) {
    if (!button.dataset.originalLabel) {
      button.dataset.originalLabel = button.textContent.trim();
    }
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span><span>${loadingLabel}</span>`;
  } else {
    button.disabled = false;
    button.removeAttribute("aria-busy");
    button.textContent = button.dataset.originalLabel || "Pagar";
  }
}
