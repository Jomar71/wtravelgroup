"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { basePath } from "@/lib/static";
import { useCart } from "./CartProvider";

interface NavbarProps {
  brandName: string;
  whatsapp: string;
}

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/destinos", label: "Destinos" },
  { href: "/servicios", label: "Servicios" },
  { href: "/contacto", label: "Contacto" },
];

export function Navbar({ brandName, whatsapp }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open ? "glass-panel border-b border-gold/25 shadow-gold" : "bg-gradient-to-b from-black/80 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label={`${brandName} — Inicio`}>
          <Image
            src={`${basePath}/logo-oficial-transparente.png`}
            alt="Logo oficial W Travel Global Group"
            width={52}
            height={50}
            priority
            className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12"
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-base font-bold uppercase tracking-[0.16em] text-white sm:text-lg">
              <span className="gold-text">W</span> Travel
            </span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.34em] text-gold/90 sm:text-[10px]">
              Global Group
            </span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                  active ? "text-gold-light" : "text-pearl/80 hover:text-gold"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/carrito"
            aria-label={`Carrito de cotización, ${count} planes`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-sm border border-gold/40 text-gold-light transition-colors hover:border-gold hover:bg-gold/10"
          >
            <ShoppingBag size={18} aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-obsidian">
                {count}
              </span>
            )}
          </Link>

          <a
            href={buildWhatsAppUrl(whatsapp, "Hola W Travel Global Group, me gustaría recibir asesoría para mi próximo viaje.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold hidden !px-4 !py-2.5 sm:inline-flex"
          >
            WhatsApp
          </a>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-gold/40 text-gold-light lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Navegación móvil"
          className="border-t border-gold/20 bg-obsidian/98 px-4 pb-6 pt-4 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block border-b border-white/5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-pearl hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="section-eyebrow mt-5">Pilares de servicio</p>
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {[
              ["Turismo Internacional", "/servicios#turismo"],
              ["Servicios Migratorios", "/servicios#migratorios"],
              ["Viajes Ejecutivos", "/servicios#ejecutivos"],
              ["Negocios sin Fronteras", "/servicios#negocios"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="block rounded-sm border border-gold/20 bg-carbon px-3 py-2.5 text-[10px] uppercase tracking-[0.12em] text-gold-light hover:border-gold/60"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <a
            href={buildWhatsAppUrl(whatsapp, "Hola W Travel Global Group, me gustaría recibir asesoría para mi próximo viaje.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold mt-5 w-full"
          >
            Escribir por WhatsApp
          </a>
        </nav>
      )}
    </header>
  );
}
