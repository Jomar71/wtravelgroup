/**
 * Capa de servicios desacoplada (Repository Pattern).
 * Fase 1: datos estáticos + localStorage + Payment Links externos.
 * Fase 2: reemplazar la implementación interna por fetch() hacia API / Neon / Supabase
 * sin modificar la interfaz consumida por cotizador.js, carrito.js ni main.js.
 */

import { DESTINATIONS, SERVICES, SITE_CONFIG } from "../../data/destinations.js";

const CONTACT_STORAGE_KEY = "wtravel_contact_drafts_v1";
const RESERVATION_STORAGE_KEY = "wtravel_reservation_drafts_v1";

function safeReadStorage(key) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function safeWriteStorage(key, value) {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Silencioso en entornos sin almacenamiento o modo privado estricto
  }
}

export const TravelRepository = {
  getSiteConfig() {
    return SITE_CONFIG;
  },

  getServices() {
    return SERVICES;
  },

  getDestinations() {
    return DESTINATIONS;
  },

  getDestinationById(id) {
    return DESTINATIONS.find((d) => d.id === id || d.slug === id) || null;
  },

  /**
   * Resuelve el Payment Link configurado para un destino o para el carrito.
   * @param {Object} params
   * @param {Object|null} params.destination
   * @param {"deposit"|"full"} params.paymentMode
   * @returns {{ url: string|null, provider: string }}
   */
  resolvePaymentLink({ destination = null, paymentMode = "deposit" } = {}) {
    const { payment } = SITE_CONFIG;
    let url = "";

    if (destination) {
      url =
        paymentMode === "deposit"
          ? destination.paymentLinkDeposit || destination.paymentLink || ""
          : destination.paymentLink || "";
    }

    if (!url && payment.defaultPaymentLink) {
      url = payment.defaultPaymentLink;
    }

    return {
      url: url.trim() || null,
      provider: payment.provider || "manual"
    };
  },

  /**
   * Registra un borrador de reserva en localStorage (Fase 1).
   * En Fase 2: POST /api/reservations (Neon / Supabase).
   */
  async createReservationDraft(payload) {
    const record = {
      id: `RES-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: "pending_payment",
      ...payload
    };
    const existing = safeReadStorage(RESERVATION_STORAGE_KEY);
    existing.unshift(record);
    safeWriteStorage(RESERVATION_STORAGE_KEY, existing.slice(0, 20));
    return record;
  },

  /**
   * Registra un mensaje de contacto en localStorage (Fase 1).
   * En Fase 2: POST /api/contact (Neon / Supabase + notificación correo).
   */
  async submitContactMessage(payload) {
    const record = {
      id: `MSG-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      ...payload
    };
    const existing = safeReadStorage(CONTACT_STORAGE_KEY);
    existing.unshift(record);
    safeWriteStorage(CONTACT_STORAGE_KEY, existing.slice(0, 20));
    return record;
  }
};
