"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function CheckoutActions({
  paymentUrl,
  whatsapp,
  reference,
  amountLabel,
  destinationName,
  dateLabel,
}: {
  paymentUrl: string;
  whatsapp: string;
  reference: string;
  amountLabel: string;
  destinationName: string;
  dateLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(paymentUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 3000);
  }

  const message = `Hola W Travel Global Group, he generado la reserva ${reference} para ${destinationName} (${dateLabel}) por ${amountLabel}. Adjunto comprobante para confirmar mi disponibilidad.`;

  return (
    <div className="mt-8 flex flex-col gap-3">
      <a href={paymentUrl} target="_blank" rel="noopener noreferrer" className="btn-gold w-full">
        Ir al enlace de pago
      </a>
      <a
        href={buildWhatsAppUrl(whatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-outline-gold w-full"
      >
        <MessageCircle size={16} aria-hidden="true" /> Enviar comprobante por WhatsApp
      </a>
      <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 py-2 text-[11px] uppercase tracking-[0.16em] text-pearl/65 hover:text-gold-light">
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? "Enlace copiado" : "Copiar link de pago directo"}
      </button>
    </div>
  );
}
