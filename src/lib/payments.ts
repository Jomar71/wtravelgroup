import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { Destination, PaymentProvider } from "./types";

export interface PaymentIntent {
  reference: string;
  destination: Destination;
  adults: number;
  children: number;
  date: string;
  total: number;
  deposit: number;
  mode: "deposit" | "full";
  provider: PaymentProvider;
  baseUrl: string;
  customerName?: string;
  customerEmail?: string;
}

export interface PaymentLink {
  url: string;
  provider: PaymentProvider;
  reference: string;
  amount: number;
  isExternal: boolean;
}

export function generatePaymentReference(slug: string): string {
  const short = randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `WTGG-${slug.slice(0, 6).toUpperCase()}-${short}`;
}

export function createPaymentLink(intent: PaymentIntent): PaymentLink {
  const amount = intent.mode === "deposit" ? intent.deposit : intent.total;
  if (intent.destination.paymentLink.trim()) {
    return {
      url: intent.destination.paymentLink.trim(),
      provider: intent.provider,
      reference: intent.reference,
      amount,
      isExternal: true,
    };
  }
  const params = new URLSearchParams({
    ref: intent.reference,
    plan: intent.destination.slug,
    date: intent.date,
    adults: String(intent.adults),
    children: String(intent.children),
    mode: intent.mode,
  });
  return {
    url: `${intent.baseUrl.replace(/\/$/, "")}/checkout?${params.toString()}`,
    provider: intent.provider,
    reference: intent.reference,
    amount,
    isExternal: false,
  };
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  return bufA.length > 0 && bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export function verifyPaymentWebhook(
  provider: PaymentProvider,
  rawBody: string,
  headers: Record<string, string | undefined>,
  secret: string | undefined
): boolean {
  if (!secret) return false;

  try {
    if (provider === "wompi") {
      const timestamp = headers["x-timestamp"] ?? "";
      const signature = headers["x-signature"] ?? "";
      const payload = JSON.parse(rawBody) as {
        data?: { transaction?: { reference?: string; status?: string; amount_in_cents?: number } };
      };
      const tx = payload.data?.transaction;
      if (!timestamp || !tx?.reference || !tx.status || tx.amount_in_cents === undefined) {
        return false;
      }
      const signed = `${tx.reference}${tx.status}${tx.amount_in_cents}${timestamp}${secret}`;
      return safeEqualHex(signature, createHmac("sha256", secret).update(signed).digest("hex"));
    }

    if (provider === "mercadopago") {
      const header = headers["x-signature"] ?? "";
      const ts = header.match(/ts=(\d+)/)?.[1] ?? "";
      const v1 = header.match(/v1=([a-f0-9]+)/i)?.[1] ?? "";
      const dataId = headers["x-request-id"] ?? "";
      if (!ts || !v1 || !dataId) return false;
      const signed = `${ts}.${dataId}.${secret}`;
      return safeEqualHex(v1, createHmac("sha256", secret).update(signed).digest("hex"));
    }

    if (provider === "stripe") {
      const header = headers["stripe-signature"] ?? "";
      const t = header.match(/t=(\d+)/)?.[1] ?? "";
      const v1 = header.match(/v1=([a-f0-9]+)/i)?.[1] ?? "";
      if (!t || !v1) return false;
      const signed = `${t}.${rawBody}`;
      return safeEqualHex(v1, createHmac("sha256", secret).update(signed).digest("hex"));
    }
  } catch {
    return false;
  }

  return false;
}
