import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Users } from "lucide-react";
import { formatCurrency } from "@/lib/quote";
import type { Destination } from "@/lib/types";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <article className="gold-frame group overflow-hidden rounded-sm transition-all duration-500 hover:shadow-gold-lg">
      <Link href={`/destinos/${destination.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={destination.heroImage}
            alt={destination.heroAlt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent" />
          <span className="absolute left-4 top-4 rounded-sm border border-gold/50 bg-obsidian/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-light">
            {destination.category}
          </span>
          <div className="absolute bottom-4 left-4 right-4">
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-gold-light">
              <MapPin size={13} aria-hidden="true" /> {destination.region}
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold uppercase tracking-[0.08em] text-white">
              {destination.name}
            </h3>
          </div>
        </div>

        <div className="p-6">
          <p className="text-sm leading-6 text-pearl/75">{destination.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.12em] text-pearl/60">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={14} className="text-gold" aria-hidden="true" />
              {destination.durationLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <Users size={14} className="text-gold" aria-hidden="true" />
              {destination.profile}
            </span>
          </div>
          <div className="mt-6 flex items-end justify-between border-t border-gold/20 pt-5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-pearl/50">Desde</p>
              <p className="font-display text-2xl font-semibold text-gold-light">
                {formatCurrency(destination.priceAdult)}
              </p>
              <p className="text-[10px] text-pearl/50">por persona · COP</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light transition-colors group-hover:text-white">
              Ver plan <ArrowUpRight size={16} aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
