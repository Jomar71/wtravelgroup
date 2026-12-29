import type { Destination, QuoteBreakdown, QuoteRequest } from "./types";

export function formatCurrency(amount: number, currency = "COP"): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\u00A0/g, "");
}

export function formatDateEs(date: string): string {
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function isDateAvailable(destination: Destination, date: string): boolean {
  return destination.availableDates.includes(date);
}

export function calculateDeposit(total: number, depositPercent: number): number {
  const percent = Math.min(100, Math.max(0, depositPercent));
  return Math.round((total * percent) / 100);
}

export function calculateQuote(request: QuoteRequest): QuoteBreakdown {
  const { destination, adults, children, date, depositPercent = 40 } = request;

  if (!Number.isInteger(adults) || adults < 1) {
    throw new Error("Debe seleccionar al menos 1 adulto.");
  }
  if (!Number.isInteger(children) || children < 0) {
    throw new Error("El número de niños no puede ser negativo.");
  }
  if (!isDateAvailable(destination, date)) {
    throw new Error("La fecha seleccionada no está disponible para este plan.");
  }

  const appliedGroupRate =
    Boolean(destination.groupRate) && adults >= destination.groupRate!.minTravelers;

  const adultUnitPrice = appliedGroupRate
    ? destination.groupRate!.pricePerPerson
    : destination.priceAdult;

  const adultsTotal = adultUnitPrice * adults;
  const childrenTotal = destination.priceChild * children;
  const total = adultsTotal + childrenTotal;
  const perPerson = Math.round(total / (adults + children));

  return {
    adultsTotal,
    childrenTotal,
    total,
    perPerson,
    appliedGroupRate,
    deposit: calculateDeposit(total, depositPercent),
  };
}
