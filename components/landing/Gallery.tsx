"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import SectionHeading from "./SectionHeading";

// Pexels'ten indirilmis, SADECE yerelden servis edilen 6 fotograf
const IMAGES = [1, 2, 3, 4, 5, 6].map((n) => ({
  src: `/images/gallery-${n}.jpg`,
  alt: `Salondan kare ${n}`,
}));

export default function Gallery() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const prev = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i + IMAGES.length - 1) % IMAGES.length)),
    []
  );
  const next = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i + 1) % IMAGES.length)),
    []
  );

  // ESC ile kapanma, ok tuslariyla gezinme
  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, close, prev, next]);

  // Lightbox acikken arka sayfanin scroll'u kilitlenir
  useEffect(() => {
    document.body.style.overflow = openIndex !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [openIndex]);

  return (
    <section id="galeri" className="scroll-mt-24 bg-ink-2 py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          label="Galeri"
          title="Salondan Kareler"
          subtitle="Makasın, usturanın ve ustalığın konuştuğu yerden seçtiklerimiz."
        />

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {IMAGES.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setOpenIndex(i)}
              className="relative aspect-[4/3] overflow-hidden rounded-sm group cursor-pointer"
              aria-label={`${img.alt} — büyüt`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover group-hover:scale-105 group-hover:opacity-85 transition-all duration-300"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox: karartilmis tam ekran, sol/sag ok, carpi + ESC, scroll kilidi */}
      {openIndex !== null && (
        <div
          className="lightbox-enter fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Kapat"
            className="absolute top-5 right-5 text-gold hover:text-cream transition-colors duration-200 p-2"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Önceki görsel"
            className="absolute left-3 md:left-8 text-gold hover:text-cream transition-colors duration-200 p-3"
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div
            className="relative w-[88vw] h-[82vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={IMAGES[openIndex].src}
              alt={IMAGES[openIndex].alt}
              fill
              sizes="88vw"
              className="object-contain"
              priority
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Sonraki görsel"
            className="absolute right-3 md:right-8 text-gold hover:text-cream transition-colors duration-200 p-3"
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <p className="absolute bottom-5 text-cream/60 text-sm tracking-widest tabular-nums">
            {openIndex + 1} / {IMAGES.length}
          </p>
        </div>
      )}
    </section>
  );
}
