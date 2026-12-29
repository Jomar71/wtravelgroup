import { describe, expect, it } from "vitest";
import {
  buildContactMessage,
  buildQuoteMessage,
  buildQuoteWhatsAppUrl,
  buildWhatsAppUrl,
  normalizePhone,
} from "@/lib/whatsapp";
import type { Destination, QuoteBreakdown } from "@/lib/types";

const destination = {
  name: "Desierto de la Tatacoa, Huila",
  availableDates: ["2027-03-12"],
} as Destination;

const breakdown = { total: 1560000 } as QuoteBreakdown;

describe("WhatsApp", () => {
  it("normaliza números colombianos a formato E.164", () => {
    expect(normalizePhone("+57 300 123 4567")).toBe("573001234567");
    expect(normalizePhone("3001234567")).toBe("573001234567");
    expect(normalizePhone("00573001234567")).toBe("573001234567");
  });

  it("codifica el mensaje en la URL wa.me", () => {
    const url = buildWhatsAppUrl("+57 300 123 4567", "Hola W Travel");
    expect(url).toBe("https://wa.me/573001234567?text=Hola%20W%20Travel");
  });

  it("genera el mensaje de cotización con el formato profesional", () => {
    const message = buildQuoteMessage(destination, breakdown, 2, 0, "2027-03-12");
    expect(message).toBe(
      "Hola W Travel Global Group, quiero cotizar el plan a Desierto de la Tatacoa, Huila. Fecha: 12 de marzo de 2027, Viajeros: 2 (2 adultos), Precio estimado: $1.560.000. ¿Me confirman disponibilidad?"
    );
  });

  it("incluye niños cuando aplica y construye la URL completa", () => {
    const url = buildQuoteWhatsAppUrl("573001234567", destination, breakdown, 2, 1, "2027-03-12");
    expect(url).toContain("https://wa.me/573001234567?text=");
    expect(decodeURIComponent(url)).toContain("3 (2 adultos, 1 niño)");
    expect(decodeURIComponent(url)).toContain("$1.560.000");
  });

  it("genera mensaje de contacto", () => {
    expect(buildContactMessage("Ana", "Quiero información", "ana@mail.com")).toContain(
      "soy Ana (ana@mail.com)"
    );
  });
});
