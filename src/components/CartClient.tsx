"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MessageCircle, Trash2 } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatCurrency, formatDateEs } from "@/lib/quote";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { isStaticExport } from "@/lib/static";

export function CartClient({
  whatsapp,
  depositPercent,
  paymentLinks,
}: {
  whatsapp: string;
  depositPercent: number;
  paymentLinks: Record<string, string>;
}) {
  const router = useRouter();
  const { items, hydrated, removeItem, clearCart, total, depositTotal } = useCart();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function separate(itemId: string, slug: string, date: string, adults: number, children: number, mode: "deposit" | "full") {
    if (isStaticExport) {
      const link = paymentLinks[slug];
      if (link) {
        window.open(link, "_blank", "noopener,noreferrer");
      } else {
        const item = items.find((entry) => entry.id === itemId);
        const message = item
          ? `Hola W Travel Global Group, quiero separar ${item.name} para ${formatDateEs(item.date)}, ${item.adults} adultos${item.children > 0 ? ` y ${item.children} niños` : ""}. Total ${formatCurrency(item.total)}, abono ${formatCurrency(item.deposit)} (${depositPercent}%). ¿Me confirman disponibilidad?`
          : "Hola W Travel Global Group, quiero separar un plan de mi carrito.";
        window.open(buildWhatsAppUrl(whatsapp, message), "_blank", "noopener,noreferrer");
      }
      return;
    }
    setLoadingId(itemId);
    setError(null);
    try {
      const response = await fetch("/api/payments/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, date, adults, children, mode }),
      });
      const data = (await response.json()) as {
        link?: { url: string; isExternal: boolean };
        error?: string;
      };
      if (!response.ok || !data.link) throw new Error(data.error ?? "No se pudo generar el enlace.");
      if (data.link.isExternal) window.open(data.link.url, "_blank", "noopener,noreferrer");
      else router.push(data.link.url);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Error inesperado.");
    } finally {
      setLoadingId(null);
    }
  }

  const summaryMessage =
    "Hola W Travel Global Group, quiero cotizar los siguientes planes de mi carrito:\n" +
    items
      .map(
        (item) =>
          `• ${item.name} | ${formatDateEs(item.date)} | ${item.adults} adultos, ${item.children} niños | ${formatCurrency(item.total)}`
      )
      .join("\n") +
    `\nTotal estimado: ${formatCurrency(total)}. Abono (${depositPercent}%): ${formatCurrency(depositTotal)}. ¿Me confirman disponibilidad?`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="section-eyebrow">Tu selección</p>
      <h1 className="section-title mt-3">Carrito de cotización</h1>
      <p className="mt-3 max-w-2xl text-sm text-pearl/70">
        Reúne varios planes, consulta el total estimado y separa tus reservas con un abono del{" "}
        {depositPercent}% o envía todo el detalle por WhatsApp.
      </p>

      {!hydrated && <p className="mt-10 text-xs text-pearl/50">Cargando tu carrito...</p>}

      {hydrated && items.length === 0 && (
        <div className="gold-frame mt-10 rounded-sm p-10 text-center">
          <p className="font-display text-xl uppercase tracking-[0.12em] text-white">
            Tu carrito está vacío
          </p>
          <p className="mt-3 text-xs text-pearl/65">
            Explora nuestros destinos y agrega el plan que mejor se adapte a ti.
          </p>
          <Link href="/destinos" className="btn-gold mt-6">
            Explorar destinos <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      )}

      {hydrated && items.length > 0 && (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
          <ul className="space-y-4">
            {items.map((item) => (
              <li key={item.id} className="gold-frame flex flex-col gap-5 rounded-sm p-4 sm:flex-row sm:p-5">
                <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-sm sm:h-28 sm:w-40">
                  <Image src={item.image} alt={item.name} fill sizes="160px" className="object-cover" loading="lazy" />
                </div>
                <div className="flex-1">
                  <h2 className="font-display text-base font-semibold uppercase tracking-[0.08em] text-white">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-xs text-pearl/65">
                    {formatDateEs(item.date)} · {item.adults} adultos
                    {item.children > 0 ? `, ${item.children} niños` : ""}
                  </p>
                  <p className="mt-3 font-display text-xl text-gold-light">
                    {formatCurrency(item.total)}
                  </p>
                  <p className="text-[10px] text-pearl/50">
                    Abono {depositPercent}%: {formatCurrency(item.deposit)}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={loadingId === item.id}
                      onClick={() =>
                        separate(item.id, item.slug, item.date, item.adults, item.children, "deposit")
                      }
                      className="btn-gold !px-4 !py-2.5 !text-[10px] disabled:opacity-50"
                    >
                      {loadingId === item.id ? "Generando..." : "Separar ahora"}
                    </button>
                    <button
                      type="button"
                      disabled={loadingId === item.id}
                      onClick={() =>
                        separate(item.id, item.slug, item.date, item.adults, item.children, "full")
                      }
                      className="btn-outline-gold !px-4 !py-2.5 !text-[10px] disabled:opacity-50"
                    >
                      Link pago total
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Eliminar ${item.name} del carrito`}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-2 text-[10px] uppercase tracking-wider text-pearl/60 hover:border-red-400/60 hover:text-red-300"
                    >
                      <Trash2 size={13} aria-hidden="true" /> Quitar
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="gold-frame rounded-sm p-6 lg:sticky lg:top-24">
            <p className="section-eyebrow">Resumen</p>
            <h2 className="mt-2 font-display text-xl uppercase tracking-[0.1em] text-white">
              Total de tu selección
            </h2>
            <div className="mt-5 space-y-2 border-y border-gold/20 py-5 text-xs">
              <div className="flex justify-between text-pearl/70">
                <span>Planes ({items.length})</span>
                <span>{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between text-gold-light">
                <span>Abono estimado ({depositPercent}%)</span>
                <span>{formatCurrency(depositTotal)}</span>
              </div>
            </div>
            <p className="mt-4 font-display text-2xl font-semibold text-gold-light">
              {formatCurrency(total)}
            </p>
            <p className="mt-1 text-[10px] text-pearl/50">Precio final en pesos colombianos (COP)</p>

            {error && <p role="alert" className="mt-4 text-xs text-red-300">{error}</p>}

            <a
              href={buildWhatsAppUrl(whatsapp, summaryMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold mt-6 w-full"
            >
              <MessageCircle size={16} aria-hidden="true" /> Cotizar carrito por WhatsApp
            </a>
            <button
              type="button"
              onClick={clearCart}
              className="mt-3 w-full py-2 text-[10px] uppercase tracking-[0.16em] text-pearl/50 hover:text-gold-light"
            >
              Vaciar carrito
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
