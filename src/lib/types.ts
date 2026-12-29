export type Currency = "COP";

export type PaymentProvider = "wompi" | "mercadopago" | "stripe" | "manual";

export type ServiceId = "turismo" | "migratorios" | "ejecutivos" | "negocios";

export interface Service {
  id: ServiceId;
  title: string;
  shortTitle: string;
  description: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  icon: "globe" | "passport" | "plane" | "briefcase";
}

export interface GalleryImage {
  url: string;
  alt: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  activities: string[];
}

export interface PlanCondition {
  title: string;
  description: string;
}

export interface GroupRate {
  minTravelers: number;
  pricePerPerson: number;
  label: string;
}

export interface Destination {
  slug: string;
  name: string;
  region: string;
  country: string;
  category: string;
  tagline: string;
  summary: string;
  profile: string;
  focus: string;
  durationDays: number;
  durationLabel: string;
  heroImage: string;
  heroAlt: string;
  priceAdult: number;
  priceChild: number;
  childMaxAge: number;
  groupRate?: GroupRate;
  availableDates: string[];
  inclusions: string[];
  exclusions: string[];
  conditions: PlanCondition[];
  itinerary: ItineraryDay[];
  gallery: GalleryImage[];
  paymentLink: string;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

export interface ContactPhone {
  label: string;
  number: string;
}

export interface SiteContent {
  brand: {
    name: string;
    legalName: string;
    slogan: string;
    whatsapp: string;
    phones: ContactPhone[];
    email: string;
    address: string;
    hours: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    image: string;
    imageAlt: string;
  };
  services: Service[];
  destinations: Destination[];
  payment: {
    provider: PaymentProvider;
    depositPercent: number;
    instructions: string;
  };
}

export interface QuoteRequest {
  adults: number;
  children: number;
  date: string;
  destination: Destination;
  depositPercent?: number;
}

export interface ContactMessageRecord {
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  createdAt: string;
}

export interface QuoteBreakdown {
  adultsTotal: number;
  childrenTotal: number;
  total: number;
  perPerson: number;
  appliedGroupRate: boolean;
  deposit: number;
}
