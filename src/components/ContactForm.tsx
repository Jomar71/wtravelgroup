"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { isStaticExport } from "@/lib/static";

export function ContactForm({ interests, whatsapp }: { interests: string[]; whatsapp: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError(null);
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    if (isStaticExport) {
      const message = [
        "Hola W Travel Global Group, quiero enviar esta solicitud de viaje:",
        `Nombre: ${data.name}`,
        `Correo: ${data.email}`,
        `Teléfono: ${data.phone}`,
        `Interés: ${data.interest}`,
        `Mensaje: ${data.message}`,
      ].join("\n");
      setWhatsappUrl(buildWhatsAppUrl(whatsapp, message));
      setStatus("success");
      form.reset();
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = (await response.json()) as { ok?: boolean; whatsappUrl?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "No se pudo enviar el mensaje.");
      setWhatsappUrl(result.whatsappUrl ?? null);
      setStatus("success");
      form.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Error inesperado.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="gold-frame space-y-5 rounded-sm p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
            Nombre completo *
          </label>
          <input id="contact-name" name="name" type="text" required minLength={2} autoComplete="name" placeholder="Tu nombre" className="input-dark mt-2" />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
            Correo electrónico *
          </label>
          <input id="contact-email" name="email" type="email" required autoComplete="email" placeholder="tu@correo.com" className="input-dark mt-2" />
        </div>
        <div>
          <label htmlFor="contact-phone" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
            Teléfono / WhatsApp *
          </label>
          <input id="contact-phone" name="phone" type="tel" required minLength={7} autoComplete="tel" placeholder="+57 300 000 0000" className="input-dark mt-2" />
        </div>
        <div>
          <label htmlFor="contact-interest" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
            Interés *
          </label>
          <select id="contact-interest" name="interest" required className="input-dark mt-2">
            {interests.map((interest) => (
              <option key={interest} value={interest} className="bg-carbon text-white">
                {interest}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
          Cuéntanos sobre tu viaje *
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          rows={5}
          placeholder="Destino, fechas aproximadas, número de viajeros y cualquier necesidad especial..."
          className="input-dark mt-2 resize-y"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      )}
      {status === "success" && (
        <div role="status" className="rounded-sm border border-gold/40 bg-gold/10 p-4 text-xs text-gold-light">
          <p className="flex items-center gap-2 font-semibold">
            <Check size={15} aria-hidden="true" /> {isStaticExport ? "Solicitud lista para enviar." : "Mensaje registrado correctamente."}
          </p>
          <p className="mt-1 text-pearl/75">
            {isStaticExport
              ? "Presiona el botón para enviarlo por WhatsApp y recibir respuesta inmediata."
              : "Para respuesta inmediata, envíalo también por WhatsApp con un clic."}
          </p>
          {whatsappUrl && (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-gold mt-3 !py-2.5">
              Enviar por WhatsApp
            </a>
          )}
        </div>
      )}

      <button type="submit" disabled={status === "sending"} className="btn-gold w-full disabled:opacity-60">
        <Send size={15} aria-hidden="true" />
        {status === "sending" ? "Enviando..." : "Enviar solicitud"}
      </button>
      <p className="text-[10px] text-pearl/45">
        Tus datos se usan únicamente para atender tu solicitud de viaje.
      </p>
    </form>
  );
}
