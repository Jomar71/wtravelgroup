"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "@/lib/types";

export function Gallery({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState<number | null>(null);

  if (images.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {images.map((image, index) => (
          <button
            key={`${image.url}-${index}`}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Ampliar imagen: ${image.alt}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-sm border border-gold/20 focus-visible:border-gold-light"
          >
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            <span className="absolute inset-0 bg-obsidian/0 transition-colors group-hover:bg-obsidian/25" />
          </button>
        ))}
      </div>

      {active !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Galería de imágenes"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/95 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-label="Cerrar galería"
            className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-sm border border-gold/50 text-gold-light hover:bg-gold/10"
          >
            <X size={20} />
          </button>
          <button
            type="button"
            onClick={() => setActive((active - 1 + images.length) % images.length)}
            aria-label="Imagen anterior"
            className="absolute left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-sm border border-gold/50 bg-obsidian/70 text-gold-light hover:bg-gold/10 sm:left-6"
          >
            <ChevronLeft size={22} />
          </button>
          <figure className="relative h-[70vh] w-full max-w-5xl">
            <Image
              src={images[active].url}
              alt={images[active].alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
            <figcaption className="mt-3 text-center text-xs text-pearl/75">
              {images[active].alt}
            </figcaption>
          </figure>
          <button
            type="button"
            onClick={() => setActive((active + 1) % images.length)}
            aria-label="Imagen siguiente"
            className="absolute right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-sm border border-gold/50 bg-obsidian/70 text-gold-light hover:bg-gold/10 sm:right-6"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </>
  );
}
