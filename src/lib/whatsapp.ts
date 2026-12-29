import { formatCurrency, formatDateEs } from "./quote";
import type { Destination, QuoteBreakdown } from "./types";

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.length === 10 && digits.startsWith("3")) return `57${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
}

export function buildTravelerLabel(adults: number, children: number): string {
  const parts = [`${adults} ${adults === 1 ? "adulto" : "adultos"}`];
  if (children > 0) {
    parts.push(`${children} ${children === 1 ? "niño" : "niños"}`);
  }
  return `${adults + children} (${parts.join(", ")})`;
}

export function buildQuoteMessage(
  destination: Destination,
  breakdown: QuoteBreakdown,
  adults: number,
  children: number,
  date: string
): string {
  return `Hola W Travel Global Group, quiero cotizar el plan a ${destination.name}. Fecha: ${formatDateEs(date)}, Viajeros: ${buildTravelerLabel(adults, children)}, Precio estimado: ${formatCurrency(breakdown.total)}. ¿Me confirman disponibilidad?`;
}

export function buildQuoteWhatsAppUrl(
  phone: string,
  destination: Destination,
  breakdown: QuoteBreakdown,
  adults: number,
  children: number,
  date: string
): string {
  return buildWhatsAppUrl(
    phone,
    buildQuoteMessage(destination, breakdown, adults, children, date)
  );
}

export function buildSeparationMessage(
  destination: Destination,
  breakdown: QuoteBreakdown,
  adults: number,
  children: number,
  date: string,
  depositPercent: number
): string {
  return `Hola W Travel Global Group, quiero SEPARAR el plan a ${destination.name}. Fecha: ${formatDateEs(date)}, Viajeros: ${buildTravelerLabel(adults, children)}, Total: ${formatCurrency(breakdown.total)}, Abono (${depositPercent}%): ${formatCurrency(breakdown.deposit)}. ¿Me confirman disponibilidad y comparten los datos de pago?`;
}

export function buildContactMessage(name: string, message: string, email: string): string {
  return `Hola W Travel Global Group, soy ${name} (${email}). ${message}`;
}
