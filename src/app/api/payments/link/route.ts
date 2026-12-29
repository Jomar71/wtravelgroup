import { NextResponse } from "next/server";
import { z } from "zod";
import { getDestinationBySlug, getSiteContent } from "@/lib/content";
import { saveOrder } from "@/lib/orders";
import { createPaymentLink, generatePaymentReference } from "@/lib/payments";
import { calculateQuote } from "@/lib/quote";
import { siteUrl } from "@/lib/seo";

const requestSchema = z.object({
  slug: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  adults: z.number().int().min(1).max(40),
  children: z.number().int().min(0).max(40),
  mode: z.enum(["deposit", "full"]).default("deposit"),
  customerName: z.string().max(120).optional(),
  customerEmail: z.string().email().optional(),
});

export async function POST(request: Request) {
  try {
    const body = requestSchema.safeParse(await request.json());
    if (!body.success) {
      return NextResponse.json({ error: "Datos de reserva inválidos." }, { status: 400 });
    }

    const { slug, date, adults, children, mode, customerName, customerEmail } = body.data;
    const [content, destination] = await Promise.all([
      getSiteContent(),
      getDestinationBySlug(slug),
    ]);
    if (!destination) {
      return NextResponse.json({ error: "Destino no encontrado." }, { status: 404 });
    }

    const breakdown = calculateQuote({
      destination,
      adults,
      children,
      date,
      depositPercent: content.payment.depositPercent,
    });
    const reference = generatePaymentReference(destination.slug);
    const now = new Date().toISOString();
    const link = createPaymentLink({
      reference,
      destination,
      adults,
      children,
      date,
      total: breakdown.total,
      deposit: breakdown.deposit,
      mode,
      provider: content.payment.provider,
      baseUrl: siteUrl(),
      customerName,
      customerEmail,
    });

    await saveOrder({
      reference,
      slug: destination.slug,
      destinationName: destination.name,
      date,
      adults,
      children,
      total: breakdown.total,
      amount: link.amount,
      mode,
      currency: "COP",
      provider: content.payment.provider,
      paymentUrl: link.url,
      status: "pending",
      customerName,
      customerEmail,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ link, total: breakdown.total, deposit: breakdown.deposit });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo generar el enlace de pago.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
