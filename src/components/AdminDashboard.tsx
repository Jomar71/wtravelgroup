"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, LogOut, Save } from "lucide-react";
import type { Order } from "@/lib/orders";
import type { ContactMessageRecord, Destination, SiteContent } from "@/lib/types";

type Tab = "general" | "destinos" | "reservas" | "mensajes";

function Field({
  label,
  value,
  onChange,
  type = "text",
  hint,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-light">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input-dark mt-1.5"
      />
      {hint && <p className="mt-1 text-[10px] text-pearl/45">{hint}</p>}
    </div>
  );
}

function LinesField({
  label,
  lines,
  onChange,
  hint,
}: {
  label: string;
  lines: string[];
  onChange: (lines: string[]) => void;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-light">
        {label}
      </label>
      <textarea
        rows={5}
        value={lines.join("\n")}
        onChange={(event) =>
          onChange(
            event.target.value
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
          )
        }
        className="input-dark mt-1.5 resize-y font-mono text-xs"
      />
      {hint && <p className="mt-1 text-[10px] text-pearl/45">{hint}</p>}
    </div>
  );
}

export function AdminDashboard({
  initialContent,
  orders,
  messages,
}: {
  initialContent: SiteContent;
  orders: Order[];
  messages: ContactMessageRecord[];
}) {
  const router = useRouter();
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [selectedSlug, setSelectedSlug] = useState(initialContent.destinations[0]?.slug ?? "");
  const [tab, setTab] = useState<Tab>("general");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const destinationIndex = content.destinations.findIndex((d) => d.slug === selectedSlug);
  const destination = content.destinations[destinationIndex];

  function updateDestination(patch: Partial<Destination>) {
    if (destinationIndex < 0) return;
    setContent((current) => ({
      ...current,
      destinations: current.destinations.map((item, index) =>
        index === destinationIndex ? { ...item, ...patch } : item
      ),
    }));
  }

  async function save() {
    setSaving(true);
    setError(null);
    setStatus(null);
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "No se pudo guardar.");
      setStatus("Cambios guardados y publicados.");
      router.refresh();
      window.setTimeout(() => setStatus(null), 4000);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.refresh();
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "general", label: "General y pagos" },
    { id: "destinos", label: "Destinos" },
    { id: "reservas", label: `Reservas (${orders.length})` },
    { id: "mensajes", label: `Mensajes (${messages.length})` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-5 border-b border-gold/25 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="section-eyebrow">W Travel Global Group · CMS</p>
          <h1 className="section-title mt-2 text-2xl sm:text-3xl">Panel de administración</h1>
          <p className="mt-2 text-xs text-pearl/60">
            Los cambios se escriben en <code className="font-mono text-gold-light">data/site.json</code> y se
            publican de inmediato.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={save} disabled={saving} className="btn-gold !py-2.5 disabled:opacity-50">
            <Save size={15} aria-hidden="true" /> {saving ? "Guardando..." : "Guardar cambios"}
          </button>
          <button type="button" onClick={logout} className="btn-outline-gold !py-2.5">
            <LogOut size={15} aria-hidden="true" /> Salir
          </button>
        </div>
      </div>

      {status && <p role="status" className="mt-5 flex items-center gap-2 text-xs text-gold-light"><Check size={15} /> {status}</p>}
      {error && <p role="alert" className="mt-5 text-xs text-red-300">{error}</p>}

      <div className="mt-8 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-sm border px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
              tab === item.id
                ? "border-gold bg-gold/15 text-gold-light"
                : "border-gold/20 text-pearl/65 hover:border-gold/50 hover:text-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "general" && (
        <div className="mt-8 space-y-10">
          <section className="gold-frame rounded-sm p-6">
            <h2 className="font-display text-lg uppercase tracking-[0.12em] text-white">Marca y contacto</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Nombre comercial" value={content.brand.name} onChange={(v) => setContent({ ...content, brand: { ...content.brand, name: v } })} />
              <Field label="Razón social" value={content.brand.legalName} onChange={(v) => setContent({ ...content, brand: { ...content.brand, legalName: v } })} />
              <Field label="Eslogan" value={content.brand.slogan} onChange={(v) => setContent({ ...content, brand: { ...content.brand, slogan: v } })} />
              <Field label="WhatsApp oficial (E.164)" value={content.brand.whatsapp} onChange={(v) => setContent({ ...content, brand: { ...content.brand, whatsapp: v } })} hint="Ejemplo: +573001234567. Aplica a todos los botones wa.me." />
              <Field label="Correo de contacto" value={content.brand.email} onChange={(v) => setContent({ ...content, brand: { ...content.brand, email: v } })} />
              <Field label="Dirección" value={content.brand.address} onChange={(v) => setContent({ ...content, brand: { ...content.brand, address: v } })} />
              <Field label="Horario" value={content.brand.hours} onChange={(v) => setContent({ ...content, brand: { ...content.brand, hours: v } })} />
            </div>
          </section>

          <section className="gold-frame rounded-sm p-6">
            <h2 className="font-display text-lg uppercase tracking-[0.12em] text-white">Pasarela y abonos</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="payment-provider" className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-light">
                  Proveedor
                </label>
                <select
                  id="payment-provider"
                  value={content.payment.provider}
                  onChange={(event) =>
                    setContent({
                      ...content,
                      payment: { ...content.payment, provider: event.target.value as SiteContent["payment"]["provider"] },
                    })
                  }
                  className="input-dark mt-1.5"
                >
                  <option value="manual" className="bg-carbon">Manual / WhatsApp</option>
                  <option value="wompi" className="bg-carbon">Wompi</option>
                  <option value="mercadopago" className="bg-carbon">Mercado Pago</option>
                  <option value="stripe" className="bg-carbon">Stripe</option>
                </select>
              </div>
              <Field label="Abono (%)" type="number" value={content.payment.depositPercent} onChange={(v) => setContent({ ...content, payment: { ...content.payment, depositPercent: Number(v) } })} />
              <Field label="Instrucciones de pago" value={content.payment.instructions} onChange={(v) => setContent({ ...content, payment: { ...content.payment, instructions: v } })} />
            </div>
          </section>

          <section className="gold-frame rounded-sm p-6">
            <h2 className="font-display text-lg uppercase tracking-[0.12em] text-white">Hero de portada</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Titular" value={content.hero.title} onChange={(v) => setContent({ ...content, hero: { ...content.hero, title: v } })} />
              <Field label="Subtítulo" value={content.hero.subtitle} onChange={(v) => setContent({ ...content, hero: { ...content.hero, subtitle: v } })} />
              <Field label="Imagen URL" value={content.hero.image} onChange={(v) => setContent({ ...content, hero: { ...content.hero, image: v } })} />
              <Field label="Texto alternativo" value={content.hero.imageAlt} onChange={(v) => setContent({ ...content, hero: { ...content.hero, imageAlt: v } })} />
            </div>
          </section>
        </div>
      )}

      {tab === "destinos" && destination && (
        <div className="mt-8 space-y-8">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="select-destination" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-light">
              Editar destino
            </label>
            <select
              id="select-destination"
              value={selectedSlug}
              onChange={(event) => setSelectedSlug(event.target.value)}
              className="input-dark max-w-sm"
            >
              {content.destinations.map((item) => (
                <option key={item.slug} value={item.slug} className="bg-carbon">
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <section className="gold-frame rounded-sm p-6">
            <h2 className="font-display text-lg uppercase tracking-[0.12em] text-white">Precios, fechas y pagos</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Precio adulto (COP)" type="number" value={destination.priceAdult} onChange={(v) => updateDestination({ priceAdult: Number(v) })} />
              <Field label="Precio niño (COP)" type="number" value={destination.priceChild} onChange={(v) => updateDestination({ priceChild: Number(v) })} />
              <Field label="Edad máx. niño" type="number" value={destination.childMaxAge} onChange={(v) => updateDestination({ childMaxAge: Number(v) })} />
              <Field label="Grupo: mínimo viajeros" type="number" value={destination.groupRate?.minTravelers ?? 6} onChange={(v) => updateDestination({ groupRate: { minTravelers: Number(v), pricePerPerson: destination.groupRate?.pricePerPerson ?? destination.priceAdult, label: destination.groupRate?.label ?? "Tarifa grupal" } })} />
              <Field label="Grupo: precio p/p (COP)" type="number" value={destination.groupRate?.pricePerPerson ?? destination.priceAdult} onChange={(v) => updateDestination({ groupRate: { minTravelers: destination.groupRate?.minTravelers ?? 6, pricePerPerson: Number(v), label: destination.groupRate?.label ?? "Tarifa grupal" } })} />
              <Field label="Link de pago directo (opcional)" value={destination.paymentLink} onChange={(v) => updateDestination({ paymentLink: v })} hint="Ej.: https://checkout.wompi.co/l/TU_LINK" />
            </div>
            <div className="mt-5">
              <LinesField
                label="Fechas disponibles (AAAA-MM-DD, una por línea)"
                lines={destination.availableDates}
                onChange={(lines) => updateDestination({ availableDates: lines })}
              />
            </div>
          </section>

          <section className="gold-frame rounded-sm p-6">
            <h2 className="font-display text-lg uppercase tracking-[0.12em] text-white">Textos y contenido</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Nombre" value={destination.name} onChange={(v) => updateDestination({ name: v })} />
              <Field label="Frase destacada" value={destination.tagline} onChange={(v) => updateDestination({ tagline: v })} />
              <Field label="Descripción" value={destination.summary} onChange={(v) => updateDestination({ summary: v })} />
              <Field label="Perfil" value={destination.profile} onChange={(v) => updateDestination({ profile: v })} />
              <Field label="SEO Título" value={destination.seoTitle} onChange={(v) => updateDestination({ seoTitle: v })} />
              <Field label="SEO Descripción" value={destination.seoDescription} onChange={(v) => updateDestination({ seoDescription: v })} />
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <LinesField label="Inclusiones (una por línea)" lines={destination.inclusions} onChange={(lines) => updateDestination({ inclusions: lines })} />
              <LinesField label="Exclusiones (una por línea)" lines={destination.exclusions} onChange={(lines) => updateDestination({ exclusions: lines })} />
            </div>
          </section>

          <section className="gold-frame rounded-sm p-6">
            <h2 className="font-display text-lg uppercase tracking-[0.12em] text-white">Itinerario</h2>
            <div className="mt-5 space-y-5">
              {destination.itinerary.map((day, index) => (
                <div key={day.day} className="rounded-sm border border-gold/20 bg-carbon p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">Día {day.day}</p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <Field label="Título" value={day.title} onChange={(v) => updateDestination({ itinerary: destination.itinerary.map((d, i) => (i === index ? { ...d, title: v } : d)) })} />
                    <Field label="Descripción" value={day.description} onChange={(v) => updateDestination({ itinerary: destination.itinerary.map((d, i) => (i === index ? { ...d, description: v } : d)) })} />
                  </div>
                  <div className="mt-4">
                    <LinesField label="Actividades" lines={day.activities} onChange={(lines) => updateDestination({ itinerary: destination.itinerary.map((d, i) => (i === index ? { ...d, activities: lines } : d)) })} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "reservas" && (
        <div className="gold-frame mt-8 overflow-x-auto rounded-sm p-6">
          <h2 className="font-display text-lg uppercase tracking-[0.12em] text-white">Reservas generadas</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-xs text-pearl/60">Aún no se han generado enlaces de separación.</p>
          ) : (
            <table className="mt-5 w-full min-w-[720px] text-left text-xs">
              <thead>
                <tr className="border-b border-gold/30 text-[10px] uppercase tracking-wider text-gold">
                  <th className="pb-3 pr-4">Referencia</th>
                  <th className="pb-3 pr-4">Destino</th>
                  <th className="pb-3 pr-4">Fecha</th>
                  <th className="pb-3 pr-4">Viajeros</th>
                  <th className="pb-3 pr-4">Monto</th>
                  <th className="pb-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.reference} className="border-b border-white/5 text-pearl/80">
                    <td className="py-3 pr-4 font-mono text-white">{order.reference}</td>
                    <td className="py-3 pr-4">{order.destinationName}</td>
                    <td className="py-3 pr-4">{order.date}</td>
                    <td className="py-3 pr-4">{order.adults}A / {order.children}N</td>
                    <td className="py-3 pr-4 text-gold-light">${order.amount.toLocaleString("es-CO")}</td>
                    <td className="py-3 uppercase tracking-wider">{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "mensajes" && (
        <div className="mt-8 space-y-4">
          {messages.length === 0 ? (
            <div className="gold-frame rounded-sm p-6 text-xs text-pearl/60">
              Aún no hay mensajes del formulario de contacto.
            </div>
          ) : (
            messages.map((message, index) => (
              <div key={`${message.createdAt}-${index}`} className="gold-frame rounded-sm p-5">
                <p className="text-xs font-semibold text-gold-light">{message.name} · {message.interest}</p>
                <p className="mt-1 text-[10px] text-pearl/50">{message.email} · {message.phone} · {message.createdAt}</p>
                <p className="mt-3 text-xs leading-6 text-pearl/80">{message.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
