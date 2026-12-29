import { NextResponse } from "next/server";
import { getSiteContent } from "@/lib/content";
import { updateOrderStatus } from "@/lib/orders";
import { verifyPaymentWebhook } from "@/lib/payments";

function extractReference(provider: string, payload: Record<string, unknown>): string | undefined {
  const data = (payload.data ?? payload) as Record<string, unknown>;
  const transaction = data.transaction as Record<string, unknown> | undefined;
  const metadata = data.metadata as Record<string, unknown> | undefined;
  const raw =
    transaction?.reference ??
    data.external_reference ??
    metadata?.reference ??
    data.reference;
  return typeof raw === "string" ? raw : undefined;
}

function mapStatus(provider: string, payload: Record<string, unknown>): "approved" | "rejected" | "pending" {
  const data = (payload.data ?? payload) as Record<string, unknown>;
  const transaction = data.transaction as Record<string, unknown> | undefined;
  const raw = String(
    transaction?.status ?? data.status ?? data.payment_status ?? ""
  ).toUpperCase();
  if (["APPROVED", "PAID", "SUCCEEDED", "CONFIRMED", "ACCREDITED"].includes(raw)) {
    return "approved";
  }
  if (["DECLINED", "REJECTED", "FAILED", "CANCELLED", "ERROR"].includes(raw)) {
    return "rejected";
  }
  return "pending";
}

export async function POST(request: Request) {
  try {
    const content = await getSiteContent();
    const provider = content.payment.provider;
    const rawBody = await request.text();
    const headers = Object.fromEntries(request.headers.entries());
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;

    if (!verifyPaymentWebhook(provider, rawBody, headers, secret)) {
      return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as Record<string, unknown>;
    const reference = extractReference(provider, payload);
    if (!reference) {
      return NextResponse.json({ error: "Referencia ausente" }, { status: 400 });
    }

    const status = mapStatus(provider, payload);
    const order = await updateOrderStatus(reference, status);
    if (!order) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
    }

    return NextResponse.json({ received: true, reference, status });
  } catch {
    return NextResponse.json({ error: "Webhook mal formado" }, { status: 400 });
  }
}
