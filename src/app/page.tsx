import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Compass, Globe2, ShieldCheck } from "lucide-react";
import { BeeIcon } from "@/components/BeeIcon";
import { DestinationCard } from "@/components/DestinationCard";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { getSiteContent } from "@/lib/content";
import { travelAgencyJsonLd } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { basePath } from "@/lib/static";
import { ServiceIcon } from "@/components/ServiceIcon";

export default async function HomePage() {
  const content = await getSiteContent();
  const featured = content.destinations.filter((destination) => destination.featured);

  return (
    <>
      <JsonLd data={travelAgencyJsonLd(content)} />

      <section
        aria-labelledby="hero-titulo"
        className="relative flex min-h-[calc(100vh-5rem)] items-center overflow-hidden"
      >
        <Image
          src={content.hero.image}
          alt={content.hero.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-hero-veil" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,175,55,0.12),transparent_60%)]" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-8 inline-flex items-center gap-3 rounded-sm border border-gold/40 bg-obsidian/60 px-4 py-2 glass-panel">
              <Image src={`${basePath}/logo-oficial-transparente.png`} alt="" width={34} height={32} className="h-7 w-7 object-contain" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light">
                {content.hero.eyebrow}
              </span>
            </div>

            <p className="section-eyebrow">{content.brand.slogan}</p>
            <h1
              id="hero-titulo"
              className="mt-4 font-display text-4xl font-bold uppercase leading-[1.12] tracking-[0.1em] text-white sm:text-6xl lg:text-7xl"
            >
              {content.hero.title.split(" ").slice(0, 2).join(" ")}{" "}
              <span className="gold-text">hacia el mundo</span>
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-pearl/85 sm:text-base">
              {content.hero.subtitle}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={buildWhatsAppUrl(
                  content.brand.whatsapp,
                  "Hola W Travel Global Group, quiero cotizar mi viaje. ¿Me ayudan con las opciones disponibles?"
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                Cotizar mi viaje <ArrowRight size={16} aria-hidden="true" />
              </a>
              <Link href="/destinos" className="btn-outline-gold">
                Explorar Destinos
              </Link>
            </div>

            <dl className="mt-14 grid max-w-xl grid-cols-3 gap-4 border-t border-gold/30 pt-6">
              {[
                ["4", "Pilares de servicio"],
                ["24/7", "Asistencia al viajero"],
                ["100%", "Gestión personalizada"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="font-display text-2xl font-semibold text-gold-light sm:text-3xl">
                    {value}
                  </dt>
                  <dd className="mt-1 text-[10px] uppercase tracking-[0.14em] text-pearl/60">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
          <span className="text-[9px] uppercase tracking-[0.35em] text-gold/70">Descubre</span>
          <span className="h-10 w-px bg-gradient-to-b from-gold to-transparent" />
        </div>
      </section>

      <section aria-labelledby="servicios-titulo" className="relative py-12 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="section-eyebrow">Nuestros pilares</p>
            <h2 id="servicios-titulo" className="section-title mt-3">
              Un puente integral para cada propósito
            </h2>
            <p className="mt-4 text-sm leading-7 text-pearl/70">
              Del descanso a la expansión internacional: cuatro especialidades bajo un mismo
              estándar de precisión, confianza y servicio.
            </p>
          </Reveal>

          <div className="mt-9 grid gap-5 sm:mt-14 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {content.services.map((service, index) => (
              <Reveal key={service.id} delay={index * 0.08}>
                <article className="gold-frame group flex h-full flex-col overflow-hidden rounded-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-gold">
                  <div className="relative h-40 overflow-hidden">
                    <Image
                      src={service.image}
                      alt={service.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-carbon to-transparent" />
                    <span className="absolute left-4 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-gold/60 bg-obsidian/80 text-gold-light">
                      <ServiceIcon name={service.icon} />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-base font-semibold uppercase tracking-[0.1em] text-white">
                      {service.title}
                    </h3>
                    <p className="mt-3 flex-1 text-xs leading-6 text-pearl/70">
                      {service.description}
                    </p>
                    <ul className="mt-5 space-y-1.5 border-t border-gold/20 pt-4">
                      {service.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-center gap-2 text-[11px] text-gold-light/85">
                          <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
                          {highlight}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/servicios#${service.id}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold transition-colors hover:text-gold-light"
                    >
                      Conocer más <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="destinos-titulo" className="border-y border-gold/20 bg-carbon py-12 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="section-eyebrow">Escapadas curadas</p>
              <h2 id="destinos-titulo" className="section-title mt-3">
                Destinos destacados
              </h2>
              <p className="mt-4 text-sm leading-7 text-pearl/70">
                Planes completos con itinerario día a día, precios transparentes, fechas
                confirmadas y cotización inmediata.
              </p>
            </div>
            <Link href="/destinos" className="btn-outline-gold self-start md:self-auto">
              Ver todos los planes <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </Reveal>

          <div className="mt-8 grid gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-2">
            {featured.map((destination, index) => (
              <Reveal key={destination.slug} delay={index * 0.1}>
                <DestinationCard destination={destination} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="confianza-titulo" className="py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="section-eyebrow">El sello W Travel</p>
            <h2 id="confianza-titulo" className="section-title mt-3">
              Precisión de abeja, alcance global
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {[
              { icon: BeeIcon, title: "Trabajo y precisión", text: "Cada traslado, reserva y documento se revisa al detalle antes de tu salida." },
              { icon: Globe2, title: "Alcance sin fronteras", text: "Conectamos destinos nacionales e internacionales con alianzas verificadas." },
              { icon: ShieldCheck, title: "Confianza y respaldo", text: "Precios claros, inclusiones explícitas y acompañamiento durante todo el viaje." },
              { icon: Award, title: "Experiencia a medida", text: "Diseñamos planes para parejas, familias, grupos y agendas corporativas." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-sm border border-gold/20 bg-carbon p-6">
                <Icon size={26} className="text-gold" aria-hidden="true" />
                <h3 className="mt-4 font-display text-sm font-semibold uppercase tracking-[0.12em] text-white">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-pearl/65">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="cta-titulo" className="relative overflow-hidden border-t border-gold/30 py-12 sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.13),transparent_70%)]" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Compass size={34} className="mx-auto text-gold" aria-hidden="true" />
          <p className="section-eyebrow mt-5">{content.brand.slogan}</p>
          <h2 id="cta-titulo" className="section-title mt-3">
            Tu próximo viaje empieza aquí
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-pearl/75">
            Cuéntanos qué buscas y recibe una propuesta personalizada con disponibilidad y precio
            final en pocas horas.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={buildWhatsAppUrl(
                content.brand.whatsapp,
                "Hola W Travel Global Group, quiero cotizar mi viaje."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold"
            >
              Cotizar ahora
            </a>
            <Link href="/contacto" className="btn-outline-gold">
              Formulario de contacto
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
