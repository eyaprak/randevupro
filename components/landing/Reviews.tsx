"use client";

import { useRef } from "react";
import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import SectionHeading from "./SectionHeading";

interface ReviewItem {
  id: number;
  author: string;
  rating: number;
  text: string;
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1 text-gold" aria-label={`${rating} yıldız`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill={n <= rating ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M12 2.5l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 17.57l-5.9 3.11 1.13-6.58-4.78-4.66 6.6-.96L12 2.5z" />
        </svg>
      ))}
    </div>
  );
}

// Musteri yorumlari (DB'den) — Swiper kaydiricisi, ALTIN renkli ozel oklarla;
// varsayilan mavi Swiper gorunumu kullanilmaz. Masaustunde 3, mobilde 1 kart.
export default function Reviews({ reviews }: { reviews: ReviewItem[] }) {
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const arrowCls =
    "w-11 h-11 flex items-center justify-center border border-gold/50 text-gold rounded-sm hover:bg-gold hover:text-ink transition-colors duration-200 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gold";

  return (
    <section id="yorumlar" className="scroll-mt-24 bg-ink-2 py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          label="Müşteri Yorumları"
          title="Bizi Anlatanlar"
        />

        <div className="flex justify-end gap-3 mb-8">
          <button ref={prevRef} type="button" aria-label="Önceki yorumlar" className={arrowCls}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button ref={nextRef} type="button" aria-label="Sonraki yorumlar" className={arrowCls}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <Swiper
          modules={[Navigation]}
          spaceBetween={24}
          slidesPerView={1}
          breakpoints={{ 1024: { slidesPerView: 3 } }}
          onBeforeInit={(swiper: SwiperType) => {
            if (typeof swiper.params.navigation === "object" && swiper.params.navigation) {
              swiper.params.navigation.prevEl = prevRef.current;
              swiper.params.navigation.nextEl = nextRef.current;
            }
          }}
          navigation
        >
          {reviews.map((r) => (
            <SwiperSlide key={r.id} className="!h-auto">
              <figure className="h-full bg-ink border border-cream/10 rounded-sm p-8 flex flex-col gap-5">
                <Stars rating={r.rating} />
                <blockquote className="text-cream/80 leading-relaxed flex-1">
                  &ldquo;{r.text}&rdquo;
                </blockquote>
                <figcaption className="text-gold text-sm uppercase tracking-widest">
                  {r.author}
                </figcaption>
              </figure>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
