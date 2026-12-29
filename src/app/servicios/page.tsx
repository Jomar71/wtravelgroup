import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { ServiceIcon } from "@/components/ServiceIcon";
import { getSiteContent } from "@/lib/content";
import { siteUrl } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Servicios",
    description:
      "Turismo internacional, servicios migratorios, viajes ejecutivos y negocios sin fronteras con W Travel Global Group: Tu puente hacia el mundo.",
    alternates: { canonical: `${siteUrl()}/servicios` },
  };
}

export default async function ServiciosPage() {
  const content = await getSiteContent();
  return (
    <>
      <section className="relative overflow-hidden border-b border-gold/20 py-20 sm:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_65%)]" />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="section-eyebrow">{content.brand.slogan}</p>
          <h1 className="section-title mt-4">Cuatro pilares, un solo estándar</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-pearl/75">
            Soluciones integrales para viajeros, familias y organizaciones que requieren rigor,
            puntualidad y acompañamiento humano en cada etapa.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          {content.services.map((service, index) => (
            <Reveal key={service.id}>
              <article
                id={service.id}
                className="gold-frame grid scroll-mt-28 overflow-hidden rounded-sm md:grid-cols-2"
              >
                <div className="relative min-h-[260px] md:min-h-[360px]">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className={`object-cover ${index % 2 === 1 ? "md:order-2" : ""}`}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 to-transparent" />
                </div>
                <div className="flex flex-col justify-center p-7 sm:p-10">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-sm border border-gold/60 bg-gold/10 text-gold-light">
                    <ServiceIcon name={service.icon} />
                  </span>
                  <p className="section-eyebrow mt-5">Pilar 0{index + 1}</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold uppercase tracking-[0.1em] text-white sm:text-3xl">
                    {service.title}
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-pearl/75">{service.description}</p>
                  <ul className="mt-6 space-y-2 border-t border-gold/20 pt-5">
                    {service.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-center gap-2 text-xs text-gold-light">
                        <Check size={14} aria-hidden="true" /> {highlight}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={buildWhatsAppUrl(
                      content.brand.whatsapp,
                      `Hola W Travel Global Group, quiero información sobre ${service.title}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold mt-7 self-start"
                  >
                    Solicitar asesoría <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
