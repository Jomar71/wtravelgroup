import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { Destination, SiteContent } from "./types";

const gallerySchema = z.object({
  url: z.string().min(1),
  alt: z.string().min(1),
});

const itinerarySchema = z.object({
  day: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string().min(1),
  activities: z.array(z.string().min(1)),
});

const destinationSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  region: z.string().min(1),
  country: z.string().min(1),
  category: z.string().min(1),
  tagline: z.string().min(1),
  summary: z.string().min(1),
  profile: z.string().min(1),
  focus: z.string().min(1),
  durationDays: z.number().int().positive(),
  durationLabel: z.string().min(1),
  heroImage: z.string().min(1),
  heroAlt: z.string().min(1),
  priceAdult: z.number().nonnegative(),
  priceChild: z.number().nonnegative(),
  childMaxAge: z.number().int().nonnegative(),
  groupRate: z
    .object({
      minTravelers: z.number().int().positive(),
      pricePerPerson: z.number().nonnegative(),
      label: z.string().min(1),
    })
    .optional(),
  availableDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  inclusions: z.array(z.string().min(1)),
  exclusions: z.array(z.string().min(1)),
  conditions: z.array(z.object({ title: z.string().min(1), description: z.string().min(1) })),
  itinerary: z.array(itinerarySchema).min(1),
  gallery: z.array(gallerySchema),
  paymentLink: z.string(),
  featured: z.boolean(),
  seoTitle: z.string().min(1),
  seoDescription: z.string().min(1),
  keywords: z.array(z.string().min(1)),
});

export const siteContentSchema = z.object({
  brand: z.object({
    name: z.string().min(1),
    legalName: z.string().min(1),
    slogan: z.string().min(1),
    whatsapp: z.string().min(7),
    phones: z.array(z.object({ label: z.string().min(1), number: z.string().min(1) })),
    email: z.string().email(),
    address: z.string().min(1),
    hours: z.string().min(1),
  }),
  hero: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    image: z.string().min(1),
    imageAlt: z.string().min(1),
  }),
  services: z.array(
    z.object({
      id: z.enum(["turismo", "migratorios", "ejecutivos", "negocios"]),
      title: z.string().min(1),
      shortTitle: z.string().min(1),
      description: z.string().min(1),
      image: z.string().min(1),
      imageAlt: z.string().min(1),
      highlights: z.array(z.string().min(1)),
      icon: z.enum(["globe", "passport", "plane", "briefcase"]),
    })
  ).length(4),
  destinations: z.array(destinationSchema).min(2),
  payment: z.object({
    provider: z.enum(["wompi", "mercadopago", "stripe", "manual"]),
    depositPercent: z.number().int().min(0).max(100),
    instructions: z.string(),
  }),
});

const DATA_FILE = path.join(process.cwd(), "data", "site.json");

export async function getSiteContent(): Promise<SiteContent> {
  const raw = await fs.readFile(DATA_FILE, "utf8");
  const parsed = siteContentSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    throw new Error(`Contenido del sitio inválido: ${parsed.error.issues[0]?.message}`);
  }
  const content = parsed.data as SiteContent;
  const envWhatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  if (envWhatsapp) content.brand.whatsapp = envWhatsapp;
  return content;
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  const parsed = siteContentSchema.safeParse(content);
  if (!parsed.success) {
    throw new Error(`No se pudo guardar: ${parsed.error.issues[0]?.message}`);
  }
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(parsed.data, null, 2) + "\n", "utf8");
  await fs.rename(tempFile, DATA_FILE);
}

export async function getDestinationBySlug(slug: string): Promise<Destination | undefined> {
  const content = await getSiteContent();
  return content.destinations.find((destination) => destination.slug === slug);
}
