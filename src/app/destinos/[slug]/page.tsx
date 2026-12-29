import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Check, ChevronRight, Info, MapPin, Minus, Users, X } from "lucide-react";
import { Gallery } from "@/components/Gallery";
import { JsonLd } from "@/components/JsonLd";
import { QuoteCalculator } from "@/components/QuoteCalculator";
import { Reveal } from "@/components/Reveal";
import { getDestinationBySlug, getSiteContent } from "@/lib/content";
import { destinationMetadata, touristTripJsonLd } from "@/lib/seo";
import { formatCurrency, formatDateEs } from "@/lib/quote";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const content = await getSiteContent();
  return content.destinations.map((destination) => ({ slug: destination.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) return { title: "Destino no encontrado" };
  return destinationMetadata(destination);
}

export default async function DestinationDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [content, destination] = await Promise.all([
    getSiteContent(),
    getDestinationBySlug(slug),
  ]);
  if (!destination) notFound();

  return (
    <>
      <JsonLd data={touristTripJsonLd(destination, content)} />

      <section className="relative min-h-[62vh] overflow-hidden">
        <Image
          src={destination.heroImage}
          alt={destination.heroAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/60 to-obsidian/30" />
        <div className="relative mx-auto flex min-h-[62vh] max-w-7xl flex-col justify-end px-4 pb-12 pt-28 sm:px-6 lg:px-8">
          <nav aria-label="Ruta de navegación" className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-pearl/60">
            <Link href="/" className="hover:text-gold-light">Inicio</Link>
            <ChevronRight size={12} aria-hidden="true" />
            <Link href="/destinos" className="hover:text-gold-light">Destinos</Link>
            <ChevronRight size={12} aria-hidden="true" />
            <span className="text-gold-light">{destination.name}</span>
          </nav>
          <p className="section-eyebrow mt-6">{destination.category} · {destination.country}</p>
          <h1 className="mt-3 max-w-4xl font-display text-4xl font-bold uppercase tracking-[0.08em] text-white sm:text-5xl lg:text-6xl">
            {destination.name}
          </h1>
          <p className="mt-4 font-display text-lg uppercase tracking-[0.14em] text-gold-light">
            {destination.tagline}
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.14em] text-pearl/80">
            <span className="flex items-center gap-2"><MapPin size={14} className="text-gold" aria-hidden="true" />{destination.region}</span>
            <span className="flex items-center gap-2"><CalendarDays size={14} className="text-gold" aria-hidden="true" />{destination.durationLabel}</span>
            <span className="flex items-center gap-2"><Users size={14} className="text-gold" aria-hidden="true" />{destination.profile}</span>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_400px] lg:items-start lg:gap-12 lg:px-8">
          <div className="space-y-10 sm:space-y-14">
            <Reveal>
              <h2 className="section-title text-2xl sm:text-3xl">Sobre este plan</h2>
              <p className="mt-4 text-sm leading-8 text-pearl/80">{destination.summary}</p>
              <dl className="mt-6 grid gap-4 border-y border-gold/20 py-5 sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.2em] text-gold">Perfil</dt>
                  <dd className="mt-1 text-sm text-white">{destination.profile}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.2em] text-gold">Enfoque</dt>
                  <dd className="mt-1 text-sm text-white">{destination.focus}</dd>
                </div>
              </dl>
            </Reveal>

            <Reveal>
              <h2 className="section-title text-2xl sm:text-3xl">Itinerario día a día</h2>
              <ol className="mt-6 space-y-5">
                {destination.itinerary.map((day) => (
                  <li key={day.day} className="gold-frame rounded-sm p-5 sm:p-6">
                    <div className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-gold/60 bg-gold/10 font-display text-sm font-semibold text-gold-light">
                        D{day.day}
                      </span>
                      <div className="flex-1">
                        <h3 className="font-display text-base font-semibold uppercase tracking-[0.08em] text-white">
                          Día {day.day}: {day.title}
                        </h3>
                        <p className="mt-2 text-xs leading-6 text-pearl/75">{day.description}</p>
                        <ul className="mt-3 space-y-1.5">
                          {day.activities.map((activity) => (
                            <li key={activity} className="flex items-start gap-2 text-xs text-pearl/65">
                              <Check size={13} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                              {activity}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal>
              <h2 className="section-title text-2xl sm:text-3xl">Precios y tarifas</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="gold-frame rounded-sm p-5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-gold">Adulto</p>
                  <p className="mt-2 font-display text-2xl font-semibold text-white">
                    {formatCurrency(destination.priceAdult)}
                  </p>
                  <p className="mt-1 text-[10px] text-pearl/50">por persona</p>
                </div>
                <div className="gold-frame rounded-sm p-5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-gold">
                    Niño (hasta {destination.childMaxAge} años)
                  </p>
                  <p className="mt-2 font-display text-2xl font-semibold text-white">
                    {formatCurrency(destination.priceChild)}
                  </p>
                  <p className="mt-1 text-[10px] text-pearl/50">por persona</p>
                </div>
                {destination.groupRate && (
                  <div className="gold-frame rounded-sm border-gold/60 bg-gold/5 p-5">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-gold-light">Grupal</p>
                    <p className="mt-2 font-display text-2xl font-semibold text-gold-light">
                      {formatCurrency(destination.groupRate.pricePerPerson)}
                    </p>
                    <p className="mt-1 text-[10px] text-pearl/65">
                      {destination.groupRate.label}
                    </p>
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal>
              <h2 className="section-title text-2xl sm:text-3xl">Inclusiones y exclusiones</h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div className="rounded-sm border border-gold/30 bg-carbon p-6">
                  <h3 className="flex items-center gap-2 font-display text-sm uppercase tracking-[0.14em] text-gold-light">
                    <Check size={16} aria-hidden="true" /> Incluye
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {destination.inclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs leading-5 text-pearl/75">
                        <Check size={13} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-sm border border-white/15 bg-carbon p-6">
                  <h3 className="flex items-center gap-2 font-display text-sm uppercase tracking-[0.14em] text-pearl">
                    <X size={16} aria-hidden="true" /> No incluye
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {destination.exclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs leading-5 text-pearl/65">
                        <Minus size={13} className="mt-0.5 shrink-0 text-pearl/45" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>

            {destination.conditions.length > 0 && (
              <Reveal>
                <h2 className="section-title text-2xl sm:text-3xl">Condiciones del plan</h2>
                <div className="mt-6 space-y-4">
                  {destination.conditions.map((condition) => (
                    <div key={condition.title} className="flex items-start gap-3 rounded-sm border border-gold/20 bg-carbon p-5">
                      <Info size={18} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                      <div>
                        <h3 className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-white">
                          {condition.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-6 text-pearl/70">
                          {condition.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}

            <Reveal>
              <h2 className="section-title text-2xl sm:text-3xl">Fechas disponibles</h2>
              <p className="mt-2 text-xs text-pearl/60">
                Selecciona una de estas salidas confirmadas en el cotizador.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {destination.availableDates.map((date) => (
                  <span
                    key={date}
                    className="inline-flex items-center gap-2 rounded-sm border border-gold/35 bg-carbon px-3 py-2 text-[11px] text-gold-light"
                  >
                    <CalendarDays size={13} aria-hidden="true" /> {formatDateEs(date)}
                  </span>
                ))}
              </div>
            </Reveal>

            <Reveal>
              <h2 className="section-title text-2xl sm:text-3xl">Galería del destino</h2>
              <div className="mt-6">
                <Gallery images={destination.gallery} />
              </div>
            </Reveal>
          </div>

          <div className="order-first lg:order-last lg:sticky lg:top-24">
            <QuoteCalculator
              destination={destination}
              whatsapp={content.brand.whatsapp}
              depositPercent={content.payment.depositPercent}
              provider={content.payment.provider}
            />
          </div>
        </div>
      </section>
    </>
  );
}
