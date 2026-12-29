"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, MessageCircle, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { useCart } from "./CartProvider";
import { calculateQuote, formatCurrency, formatDateEs } from "@/lib/quote";
import { buildQuoteWhatsAppUrl } from "@/lib/whatsapp";
import { isStaticExport } from "@/lib/static";
import type { Destination, PaymentProvider } from "@/lib/types";

interface QuoteCalculatorProps {
  destination: Destination;
  whatsapp: string;
  depositPercent: number;
  provider: PaymentProvider;
}

export function QuoteCalculator({
  destination,
  whatsapp,
  depositPercent,
  provider,
}: QuoteCalculatorProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const [date, setDate] = useState(destination.availableDates[0] ?? "");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const breakdown = useMemo(
    () =>
      calculateQuote({
        destination,
        adults,
        children,
        date,
        depositPercent,
      }),
    [destination, adults, children, date, depositPercent]
  );

  const whatsappUrl = buildQuoteWhatsAppUrl(
    whatsapp,
    destination,
    breakdown,
    adults,
    children,
    date
  );

  function notify(message: string) {
    setFeedback(message);
    window.setTimeout(() => setFeedback(null), 4000);
  }

  function handleAddToCart() {
    addItem({
      id: `${destination.slug}__${date}__${adults}__${children}`,
      slug: destination.slug,
      name: destination.name,
      image: destination.heroImage,
      date,
      adults,
      children,
      unitAdultPrice: breakdown.appliedGroupRate
        ? destination.groupRate!.pricePerPerson
        : destination.priceAdult,
      unitChildPrice: destination.priceChild,
      total: breakdown.total,
      deposit: breakdown.deposit,
    });
    notify("Plan agregado al carrito de cotización.");
  }

  async function requestPaymentLink(mode: "deposit" | "full") {
    if (isStaticExport) {
      if (destination.paymentLink) {
        window.open(destination.paymentLink, "_blank", "noopener,noreferrer");
        notify("Enlace de pago directo abierto en una pestaña nueva.");
      } else {
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        notify("WhatsApp abierto para confirmar tu reserva con nuestro equipo.");
      }
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/payments/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: destination.slug, date, adults, children, mode }),
      });
      const data = (await response.json()) as {
        link?: { url: string; reference: string; isExternal: boolean };
        error?: string;
      };
      if (!response.ok || !data.link) {
        throw new Error(data.error ?? "No se pudo generar el enlace de pago.");
      }
      if (mode === "deposit" && !data.link.isExternal) {
        router.push(data.link.url);
        return;
      }
      if (mode === "deposit" && data.link.isExternal) {
        window.open(data.link.url, "_blank", "noopener,noreferrer");
        notify(`Referencia ${data.link.reference} generada. Complete su abono en la pasarela.`);
        return;
      }
      await navigator.clipboard.writeText(data.link.url);
      notify(`Link de pago directo copiado (${data.link.reference}).`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Ocurrió un error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside
      id="cotizador"
      aria-labelledby="cotizador-titulo"
      className="gold-frame rounded-sm p-5 shadow-gold sm:p-7"
    >
      <p className="section-eyebrow">Cotizador en tiempo real</p>
      <h2
        id="cotizador-titulo"
        className="mt-2 font-display text-2xl font-semibold uppercase tracking-[0.1em] text-white"
      >
        Arma tu viaje
      </h2>
      <p className="mt-2 text-xs text-pearl/60">
        Selecciona fecha y viajeros para ver el precio final al instante.
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor="fecha-viaje" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
            Fecha de salida
          </label>
          <select
            id="fecha-viaje"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="input-dark mt-2"
          >
            {destination.availableDates.map((available) => (
              <option key={available} value={available} className="bg-carbon text-white">
                {formatDateEs(available)}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-[10px] text-pearl/50">
            {destination.availableDates.length} fechas disponibles · {destination.durationLabel}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Adultos", value: adults, min: 1, max: 20, setter: setAdults },
            { label: "Niños", value: children, min: 0, max: 10, setter: setChildren },
          ].map((control) => (
            <div key={control.label}>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
                {control.label}
              </span>
              <div className="mt-2 flex items-center justify-between rounded-sm border border-gold/25 bg-carbon-soft">
                <button
                  type="button"
                  onClick={() => control.setter(Math.max(control.min, control.value - 1))}
                  disabled={control.value <= control.min}
                  aria-label={`Reducir ${control.label.toLowerCase()}`}
                  className="inline-flex h-11 w-10 items-center justify-center text-gold-light disabled:opacity-30"
                >
                  <Minus size={15} />
                </button>
                <span className="font-display text-lg text-white" aria-live="polite">
                  {control.value}
                </span>
                <button
                  type="button"
                  onClick={() => control.setter(Math.min(control.max, control.value + 1))}
                  disabled={control.value >= control.max}
                  aria-label={`Aumentar ${control.label.toLowerCase()}`}
                  className="inline-flex h-11 w-10 items-center justify-center text-gold-light disabled:opacity-30"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {destination.groupRate && adults >= destination.groupRate.minTravelers && (
          <p className="flex items-center gap-2 rounded-sm border border-gold/40 bg-gold/10 px-3 py-2 text-[11px] text-gold-light">
            <Sparkles size={14} aria-hidden="true" /> {destination.groupRate.label} aplicada
          </p>
        )}
      </div>

      <div className="mt-6 space-y-2 border-y border-gold/25 py-5 text-xs">
        <div className="flex justify-between text-pearl/70">
          <span>Adultos ({adults} × {formatCurrency(breakdown.appliedGroupRate ? destination.groupRate!.pricePerPerson : destination.priceAdult)})</span>
          <span>{formatCurrency(breakdown.adultsTotal)}</span>
        </div>
        {children > 0 && (
          <div className="flex justify-between text-pearl/70">
            <span>Niños ({children} × {formatCurrency(destination.priceChild)})</span>
            <span>{formatCurrency(breakdown.childrenTotal)}</span>
          </div>
        )}
        <div className="flex items-end justify-between pt-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-gold">Precio total estimado</p>
            <p className="text-[10px] text-pearl/50">
              {formatCurrency(breakdown.perPerson)} promedio por persona
            </p>
          </div>
          <p className="font-display text-3xl font-semibold text-gold-light" aria-live="polite">
            {formatCurrency(breakdown.total)}
          </p>
        </div>
        <p className="pt-1 text-right text-[11px] text-pearl/60">
          Abono para separar ({depositPercent}%):{" "}
          <strong className="text-white">{formatCurrency(breakdown.deposit)}</strong>
        </p>
      </div>

      <div className="mt-6 space-y-3">
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-gold w-full">
          <MessageCircle size={16} aria-hidden="true" /> Cotizar por WhatsApp
        </a>
        <button type="button" onClick={handleAddToCart} className="btn-outline-gold w-full">
          <ShoppingBag size={16} aria-hidden="true" /> Agregar al carrito
        </button>
        <button
          type="button"
          onClick={() => requestPaymentLink("deposit")}
          disabled={loading}
          className="w-full border border-white/15 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-pearl transition-colors hover:border-gold/60 hover:text-gold-light disabled:opacity-50"
        >
          {loading ? "Generando enlace..." : isStaticExport ? `Separar / Reservar · ${formatCurrency(breakdown.deposit)}` : `Separar / Reservar ahora · ${formatCurrency(breakdown.deposit)}`}
        </button>
        <button
          type="button"
          onClick={() => requestPaymentLink("full")}
          disabled={loading}
          className="w-full py-1.5 text-[10px] uppercase tracking-[0.16em] text-pearl/55 underline decoration-gold/40 underline-offset-4 hover:text-gold-light disabled:opacity-50"
        >
          {isStaticExport ? "Pagar en enlace directo" : "Generar link de pago directo (pago total)"}
        </button>
      </div>

      {isStaticExport ? (
        <p className="mt-4 text-[10px] leading-5 text-pearl/45">
          {destination.paymentLink
            ? "El enlace directo abre la pasarela configurada para este plan; también puedes cotizar por WhatsApp."
            : "Sin pasarela en este sitio estático: confirma tu abono y disponibilidad directamente por WhatsApp."}
        </p>
      ) : (
        provider === "manual" && !destination.paymentLink && (
          <p className="mt-4 text-[10px] leading-5 text-pearl/45">
            Sin pasarela configurada: al separar podrás confirmar el abono por WhatsApp con nuestro
            equipo. Configura Wompi, Mercado Pago o Stripe en el panel admin para habilitar cobro
            automático.
          </p>
        )
      )}

      {feedback && (
        <p role="status" className="mt-4 flex items-center gap-2 text-xs text-gold-light">
          <Check size={14} aria-hidden="true" /> {feedback}
        </p>
      )}
    </aside>
  );
}
