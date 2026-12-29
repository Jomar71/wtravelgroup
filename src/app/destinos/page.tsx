import type { Metadata } from "next";
import { DestinationCard } from "@/components/DestinationCard";
import { Reveal } from "@/components/Reveal";
import { getSiteContent } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const url = `${siteUrl()}/destinos`;
  return {
    title: "Destinos y planes de viaje",
    description:
      "Explora los paquetes de W Travel Global Group: Rincón del Mar, Sucre y Desierto de la Tatacoa, Huila. Itinerarios, precios, fechas y cotización inmediata.",
    alternates: { canonical: url },
    openGraph: {
      title: "Destinos y planes | W Travel Global Group",
      description: "Paquetes curados con precios transparentes y fechas disponibles.",
      url,
      locale: "es_CO",
    },
  };
}

export default async function DestinosPage() {
  const content = await getSiteContent();

  return (
    <>
      <section className="relative overflow-hidden border-b border-gold/20 py-20 sm:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_65%)]" />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="section-eyebrow">Cartera de viajes</p>
          <h1 className="section-title mt-4">Destinos que inspiran</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-pearl/75">
            Cada plan incluye itinerario detallado, precios por persona y tarifas grupales,
            inclusiones y exclusiones claras, fechas confirmadas y galería del destino.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          {content.destinations.map((destination, index) => (
            <Reveal key={destination.slug} delay={index * 0.1}>
              <DestinationCard destination={destination} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
