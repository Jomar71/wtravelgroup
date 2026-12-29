import type { Metadata } from "next";
import type { Destination, SiteContent } from "./types";

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://wtravelglobalgroup.com").replace(/\/$/, "");
}

export function baseMetadata(content: SiteContent): Metadata {
  const url = siteUrl();
  return {
    metadataBase: new URL(url),
    title: {
      default: `${content.brand.name} | ${content.brand.slogan}`,
      template: `%s | ${content.brand.name}`,
    },
    description: content.hero.subtitle,
    keywords: [
      "W Travel Global Group",
      "agencia de viajes",
      "turismo internacional",
      "servicios migratorios",
      "viajes ejecutivos",
      "Rincón del Mar Sucre",
      "Desierto de la Tatacoa Huila",
    ],
    openGraph: {
      type: "website",
      locale: "es_CO",
      url,
      siteName: content.brand.name,
      title: `${content.brand.name} | ${content.brand.slogan}`,
      description: content.hero.subtitle,
      images: [{ url: content.hero.image, alt: content.hero.imageAlt, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${content.brand.name} | ${content.brand.slogan}`,
      description: content.hero.subtitle,
      images: [content.hero.image],
    },
    robots: { index: true, follow: true },
  };
}

export function destinationMetadata(destination: Destination): Metadata {
  const url = `${siteUrl()}/destinos/${destination.slug}`;
  return {
    title: destination.seoTitle,
    description: destination.seoDescription,
    keywords: destination.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "es_CO",
      url,
      title: destination.seoTitle,
      description: destination.seoDescription,
      images: [
        { url: destination.heroImage, alt: destination.heroAlt, width: 1200, height: 630 },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: destination.seoTitle,
      description: destination.seoDescription,
      images: [destination.heroImage],
    },
  };
}

export function travelAgencyJsonLd(content: SiteContent) {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: content.brand.name,
    legalName: content.brand.legalName,
    slogan: content.brand.slogan,
    url,
    telephone: content.brand.phones[0]?.number ?? content.brand.whatsapp,
    email: content.brand.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bogotá",
      addressCountry: "CO",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:30",
      closes: "18:30",
    },
    image: content.hero.image,
  };
}

export function touristTripJsonLd(destination: Destination, content: SiteContent) {
  const url = `${siteUrl()}/destinos/${destination.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: destination.name,
    description: destination.seoDescription,
    image: [destination.heroImage, ...destination.gallery.map((item) => item.url)],
    url,
    touristType: destination.profile,
    itinerary: destination.itinerary.map((day) => ({
      "@type": "ItemList",
      name: `Día ${day.day}: ${day.title}`,
      description: day.description,
    })),
    offers: {
      "@type": "Offer",
      priceCurrency: "COP",
      price: destination.priceAdult,
      availability: "https://schema.org/InStock",
      url,
      seller: { "@type": "TravelAgency", name: content.brand.name },
    },
  };
}
