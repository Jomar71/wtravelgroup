import { describe, expect, it } from "vitest";
import { calculateDeposit, calculateQuote, formatCurrency, formatDateEs, isDateAvailable } from "@/lib/quote";
import type { Destination } from "@/lib/types";

const destination: Destination = {
  slug: "rincon-del-mar-sucre",
  name: "Rincón del Mar, Sucre",
  region: "Caribe",
  country: "Colombia",
  category: "Playa",
  tagline: "tagline",
  summary: "summary",
  profile: "Parejas y familias",
  focus: "Playa",
  durationDays: 4,
  durationLabel: "4 días / 3 noches",
  heroImage: "https://images.unsplash.com/photo-1",
  heroAlt: "alt",
  priceAdult: 1290000,
  priceChild: 890000,
  childMaxAge: 11,
  groupRate: { minTravelers: 6, pricePerPerson: 1150000, label: "Grupal" },
  availableDates: ["2027-01-15", "2027-02-12"],
  inclusions: [],
  exclusions: [],
  conditions: [],
  itinerary: [{ day: 1, title: "Llegada", description: "desc", activities: [] }],
  gallery: [],
  paymentLink: "",
  featured: true,
  seoTitle: "SEO",
  seoDescription: "SEO desc",
  keywords: [],
};

describe("calculateQuote", () => {
  it("calcula adultos + niños sin tarifa grupal", () => {
    const result = calculateQuote({
      destination,
      adults: 2,
      children: 1,
      date: "2027-01-15",
      depositPercent: 40,
    });
    expect(result.adultsTotal).toBe(2580000);
    expect(result.childrenTotal).toBe(890000);
    expect(result.total).toBe(3470000);
    expect(result.perPerson).toBe(1156667);
    expect(result.appliedGroupRate).toBe(false);
    expect(result.deposit).toBe(1388000);
  });

  it("aplica tarifa grupal desde 6 adultos", () => {
    const result = calculateQuote({ destination, adults: 6, children: 0, date: "2027-02-12" });
    expect(result.appliedGroupRate).toBe(true);
    expect(result.total).toBe(6900000);
    expect(result.adultsTotal).toBe(6900000);
    expect(result.deposit).toBe(2760000);
  });

  it("rechaza fechas no disponibles", () => {
    expect(() =>
      calculateQuote({ destination, adults: 2, children: 0, date: "2027-12-01" })
    ).toThrow("no está disponible");
  });

  it("rechaza 0 adultos o niños negativos", () => {
    expect(() =>
      calculateQuote({ destination, adults: 0, children: 1, date: "2027-01-15" })
    ).toThrow("al menos 1 adulto");
    expect(() =>
      calculateQuote({ destination, adults: 1, children: -1, date: "2027-01-15" })
    ).toThrow("no puede ser negativo");
  });

  it("respeta el porcentaje de abono configurado", () => {
    expect(calculateDeposit(1000000, 30)).toBe(300000);
  });
});

describe("helpers de formato y disponibilidad", () => {
  it("verifica fechas disponibles", () => {
    expect(isDateAvailable(destination, "2027-01-15")).toBe(true);
    expect(isDateAvailable(destination, "2027-01-16")).toBe(false);
  });

  it("formatea moneda COP sin decimales", () => {
    expect(formatCurrency(1290000)).toContain("1.290.000");
  });

  it("formatea fechas en español", () => {
    expect(formatDateEs("2027-01-15")).toBe("15 de enero de 2027");
  });
});
