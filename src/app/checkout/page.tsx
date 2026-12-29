import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { CheckoutActions } from "@/components/CheckoutActions";
import { getSiteContent } from "@/lib/content";
import { getOrderByReference } from "@/lib/orders";
import { formatCurrency, formatDateEs } from "@/lib/quote";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Confirmación de reserva",
  robots: { index: false, follow: false },
  alternates: { canonical: `${siteUrl()}/checkout` },
};

interface PageProps {
  searchParams: Promise<{ ref?: string }>;
}

export default async function CheckoutPage({ searchParams }: PageProps) {
  const { ref } = await searchParams;
  const [content, order] = await Promise.all([getSiteContent(), ref ? getOrderByReference(ref) : undefined]);

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="section-title text-2xl">Reserva no encontrada</h1>
        <p className="mt-4 text-sm text-pearl/70">
          Verifica el enlace de pago o solicita uno nuevo desde la ficha del destino.
        </p>
        <Link href="/destinos" className="btn-gold mt-8">Ver destinos</Link>
      </div>
    );
  }

  const statusMap = {
    pending: { label: "Pendiente de confirmación", icon: Clock3, color: "text-gold-light" },
    approved: { label: "Pago aprobado", icon: CheckCircle2, color: "text-emerald-300" },
    rejected: { label: "Pago rechazado", icon: XCircle, color: "text-red-300" },
  } as const;
  const status = statusMap[order.status];
  const StatusIcon = status.icon;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="gold-frame rounded-sm p-7 sm:p-10">
        <p className="section-eyebrow">Reserva W Travel Global Group</p>
        <h1 className="section-title mt-3 text-2xl sm:text-3xl">Detalle de tu separación</h1>
        <p className={`mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] ${status.color}`}>
          <StatusIcon size={17} aria-hidden="true" /> {status.label}
        </p>

        <dl className="mt-7 space-y-3 border-y border-gold/25 py-6 text-xs">
          <div className="flex justify-between gap-4">
            <dt className="text-pearl/55">Referencia</dt>
            <dd className="font-mono text-white">{order.reference}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-pearl/55">Plan</dt>
            <dd className="text-right text-white">{order.destinationName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-pearl/55">Fecha</dt>
            <dd className="text-white">{formatDateEs(order.date)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-pearl/55">Viajeros</dt>
            <dd className="text-white">{order.adults} adultos{order.children > 0 ? `, ${order.children} niños` : ""}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-pearl/55">Total del plan</dt>
            <dd className="text-white">{formatCurrency(order.total)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-pearl/55">{order.mode === "deposit" ? "Abono a pagar" : "Pago total"}</dt>
            <dd className="font-display text-lg text-gold-light">{formatCurrency(order.amount)}</dd>
          </div>
        </dl>

        <p className="mt-5 text-xs leading-6 text-pearl/65">{content.payment.instructions}</p>

        <CheckoutActions
          paymentUrl={order.paymentUrl}
          whatsapp={content.brand.whatsapp}
          reference={order.reference}
          amountLabel={formatCurrency(order.amount)}
          destinationName={order.destinationName}
          dateLabel={formatDateEs(order.date)}
        />
      </div>
    </div>
  );
}
