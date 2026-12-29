"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppFloat({ phone }: { phone: string }) {
  return (
    <a
      href={buildWhatsAppUrl(
        phone,
        "Hola W Travel Global Group, estoy en su sitio web y quisiera más información."
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chatear con W Travel Global Group por WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2.5 rounded-full border border-gold-light/60 bg-gold-gradient px-4 text-obsidian shadow-gold-lg transition-transform hover:scale-105 focus-visible:scale-105 sm:px-5"
    >
      <MessageCircle size={22} aria-hidden="true" />
      <span className="hidden text-[11px] font-bold uppercase tracking-[0.14em] sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
