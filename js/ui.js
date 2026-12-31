/**
 * Utilidades de UI accesibles:
 * - Toast discreto (esquina inferior izquierda, 2s, sin modal salvo acción "Deshacer")
 * - Focus trap para menú full-screen, drawers y lightbox
 * - Fondo inerte (inert) mientras hay un modal abierto
 * - Estado de carga en botones de pago ("Procesando…")
 */

let toastRegion = null;

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[ch];
  });
}

export function showToast(message, durationMs = 2000, action = null) {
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
  const text = document.createElement("span");
  text.textContent = message;
  el.appendChild(text);

  let timeoutId = null;

  function dismiss() {
    if (!el.isConnected) return;
    window.clearTimeout(timeoutId);
    el.classList.remove("is-visible");
    window.setTimeout(() => el.remove(), 220);
  }

  if (action && action.label && typeof action.onClick === "function") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toast__action";
    btn.textContent = action.label;
    btn.addEventListener("click", () => {
      action.onClick();
      dismiss();
    });
    el.appendChild(btn);
  }

  toastRegion.appendChild(el);
  requestAnimationFrame(() => el.classList.add("is-visible"));
  timeoutId = window.setTimeout(dismiss, durationMs);
}

/**
 * Atrapa el foco con Tab / Shift+Tab dentro de un contenedor modal.
 * Escucha a nivel de documento para recuperar el foco si cae fuera del contenedor.
 * Devuelve una función para liberar el listener.
 */
export function trapFocus(container) {
  const selector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function getFocusable() {
    return Array.from(container.querySelectorAll(selector)).filter(
      (el) => el.getClientRects().length > 0 && el.getAttribute("aria-hidden") !== "true"
    );
  }

  function handleKeydown(e) {
    if (e.key !== "Tab") return;
    const focusables = getFocusable();
    if (!focusables.length) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (!container.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  document.addEventListener("keydown", handleKeydown);
  return () => document.removeEventListener("keydown", handleKeydown);
}

/**
 * Marca como inert todo el resto del contenido de <body> mientras hay un modal abierto.
 * Devuelve una función para restaurar el estado anterior.
 */
export function setInertSiblings(activeEls) {
  const actives = Array.isArray(activeEls) ? activeEls : [activeEls];
  const changed = [];
  Array.from(document.body.children).forEach((el) => {
    if (!el || actives.includes(el)) return;
    if (el.tagName === "SCRIPT" || el.classList.contains("toast-region")) return;
    if (!el.inert) {
      el.inert = true;
      changed.push(el);
    }
  });
  return () => changed.forEach((el) => { el.inert = false; });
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
