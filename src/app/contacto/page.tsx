import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getSiteContent } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Contacto",
    description:
      "Contacta a W Travel Global Group para cotizar viajes, turismo internacional, trámites migratorios o agendas ejecutivas. Atención por WhatsApp, teléfono y correo.",
    alternates: { canonical: `${siteUrl()}/contacto` },
  };
}

export default async function ContactoPage() {
  const content = await getSiteContent();
  const interests = [
    ...content.services.map((service) => service.title),
    ...content.destinations.map((destination) => `Plan: ${destination.name}`),
    "Otro asunto",
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b border-gold/20 py-20 sm:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_65%)]" />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="section-eyebrow">Hablemos de tu próximo viaje</p>
          <h1 className="section-title mt-4">Estamos listos para acompañarte</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-pearl/75">
            Completa el formulario o escríbenos directamente por WhatsApp. Nuestro equipo te
            responderá con disponibilidad, condiciones y presupuesto claro.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_400px] lg:px-8">
          <ContactForm interests={interests} whatsapp={content.brand.whatsapp} />

          <aside className="space-y-6">
            <div className="gold-frame rounded-sm p-6">
              <p className="section-eyebrow">Canales oficiales</p>
              <h2 className="mt-2 font-display text-xl uppercase tracking-[0.1em] text-white">
                Atención directa
              </h2>
              <ul className="mt-6 space-y-4 text-xs text-pearl/75">
                {content.brand.phones.map((phone) => (
                  <li key={phone.number} className="flex items-start gap-3">
                    <Phone size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-pearl/50">{phone.label}</p>
                      <a href={`tel:${phone.number.replace(/\s/g, "")}`} className="text-white hover:text-gold-light">
                        {phone.number}
                      </a>
                    </div>
                  </li>
                ))}
                <li className="flex items-start gap-3">
                  <Mail size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  <a href={`mailto:${content.brand.email}`} className="hover:text-gold-light">
                    {content.brand.email}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  <span>{content.brand.address}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  <span>{content.brand.hours}</span>
                </li>
              </ul>
              <a
                href={buildWhatsAppUrl(
                  content.brand.whatsapp,
                  "Hola W Travel Global Group, quisiera hablar con un asesor."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold mt-7 w-full"
              >
                WhatsApp oficial
              </a>
            </div>
            <div className="rounded-sm border border-gold/20 bg-carbon p-6">
              <h2 className="font-display text-lg uppercase tracking-[0.12em] text-gold-light">
                {content.brand.slogan}
              </h2>
              <p className="mt-2 text-xs leading-6 text-pearl/65">
                Trabajamos con precisión de abeja y visión global para que cada experiencia sea
                simple de recordar y segura de ejecutar.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
