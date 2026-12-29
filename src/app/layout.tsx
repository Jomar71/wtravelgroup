import type { Metadata, Viewport } from "next";
import { Cinzel, Montserrat } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { Navbar } from "@/components/Navbar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getSiteContent } from "@/lib/content";
import { baseMetadata, travelAgencyJsonLd } from "@/lib/seo";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return baseMetadata(content);
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent();

  return (
    <html lang="es" className={`${cinzel.variable} ${montserrat.variable}`}>
      <body className="min-h-screen bg-obsidian text-pearl antialiased">
        <a href="#contenido" className="skip-link">
          Saltar al contenido principal
        </a>
        <CartProvider>
          <Navbar brandName={content.brand.name} whatsapp={content.brand.whatsapp} />
          <main id="contenido" className="pt-20">
            {children}
          </main>
          <Footer content={content} />
          <WhatsAppFloat phone={content.brand.whatsapp} />
        </CartProvider>
        <JsonLd data={travelAgencyJsonLd(content)} />
      </body>
    </html>
  );
}
