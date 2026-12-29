import type { Metadata } from "next";
import { CartClient } from "@/components/CartClient";
import { getSiteContent } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Carrito de cotización",
  robots: { index: false, follow: false },
  alternates: { canonical: `${siteUrl()}/carrito` },
};

export default async function CarritoPage() {
  const content = await getSiteContent();
  const paymentLinks = Object.fromEntries(
    content.destinations.map((destination) => [destination.slug, destination.paymentLink])
  );
  return (
    <CartClient
      whatsapp={content.brand.whatsapp}
      depositPercent={content.payment.depositPercent}
      paymentLinks={paymentLinks}
    />
  );
}
