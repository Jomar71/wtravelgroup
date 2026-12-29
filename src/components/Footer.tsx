import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { basePath, isStaticExport } from "@/lib/static";
import type { SiteContent } from "@/lib/types";

export function Footer({ content }: { content: SiteContent }) {
  const { brand, services } = content;
  return (
    <footer className="border-t border-gold/25 bg-carbon">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <Image
              src={`${basePath}/logo-oficial-transparente.png`}
              alt="Logo oficial W Travel Global Group"
              width={56}
              height={53}
              className="h-12 w-12 object-contain"
            />
            <span className="flex flex-col">
              <span className="font-display text-lg font-bold uppercase tracking-[0.15em] text-white">
                <span className="gold-text">W</span> Travel
              </span>
              <span className="text-[10px] uppercase tracking-[0.3em] text-gold">Global Group</span>
            </span>
          </Link>
          <p className="mt-5 font-display text-sm uppercase tracking-[0.2em] text-gold-light">
            {brand.slogan}
          </p>
          <p className="mt-3 text-xs leading-6 text-pearl/65">
            Curaduría de viajes, gestión migratoria y soluciones corporativas con la precisión de
            quienes abren puentes hacia el mundo.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">Nuestros pilares</h2>
          <ul className="mt-5 space-y-3">
            {services.map((service) => (
              <li key={service.id}>
                <Link
                  href={`/servicios#${service.id}`}
                  className="text-xs text-pearl/75 transition-colors hover:text-gold-light"
                >
                  {service.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/destinos" className="text-xs text-pearl/75 hover:text-gold-light">
                Destinos destacados
              </Link>
            </li>
            {!isStaticExport && (
              <li>
                <Link href="/admin" className="text-xs text-pearl/50 hover:text-gold-light">
                  Panel administrativo
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">Contacto</h2>
          <ul className="mt-5 space-y-3 text-xs text-pearl/75">
            {brand.phones.map((phone) => (
              <li key={phone.number} className="flex items-start gap-2.5">
                <Phone size={14} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                <span>
                  <span className="block text-[10px] uppercase tracking-wider text-pearl/45">
                    {phone.label}
                  </span>
                  <a href={`tel:${phone.number.replace(/\s/g, "")}`} className="hover:text-gold-light">
                    {phone.number}
                  </a>
                </span>
              </li>
            ))}
            <li className="flex items-start gap-2.5">
              <Mail size={14} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
              <a href={`mailto:${brand.email}`} className="hover:text-gold-light">
                {brand.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin size={14} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
              <span>{brand.address}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock size={14} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
              <span>{brand.hours}</span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">
            Atención inmediata
          </h2>
          <p className="mt-5 text-xs leading-6 text-pearl/70">
            Cuéntanos tu destino, fechas y número de viajeros. Respondemos con una propuesta
            personalizada.
          </p>
          <a
            href={buildWhatsAppUrl(
              brand.whatsapp,
              "Hola W Travel Global Group, quisiera cotizar un viaje con su equipo."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-gold mt-6 w-full"
          >
            Cotizar por WhatsApp
          </a>
        </div>
      </div>

      <div className="border-t border-gold/15 px-4 py-6">
        <p className="mx-auto max-w-7xl text-center text-[11px] tracking-wide text-pearl/45">
          © {new Date().getFullYear()} {brand.legalName}. Todos los derechos reservados. ·{" "}
          {brand.slogan}
        </p>
      </div>
    </footer>
  );
}
