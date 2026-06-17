interface HeroProps {
  serviceNames: string[];
}

export default function Hero({ serviceNames }: HeroProps) {
  return (
    <section id="top" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-ink">
      {/* Yerel hero videosu; yuklenemezse zemin duz koyu degrade kalir */}
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src="/hero-video.mp4"
        autoPlay
        muted
        loop
        playsInline
      />
      {/* Yazi okunurlugu icin koyu degrade bindirme */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-ink" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-40 text-center flex flex-col items-center gap-8">
        <span className="inline-block border border-gold/50 text-gold text-xs uppercase tracking-[0.3em] px-5 py-2.5">
          2015&apos;ten beri
        </span>

        <h1 className="font-display text-cream text-6xl md:text-7xl lg:text-8xl leading-[1.05]">
          RandevuPro
          <span className="block text-gold text-3xl md:text-4xl lg:text-5xl mt-4">
            Erkek Kuaförü
          </span>
        </h1>

        {/* Hizmet adlarindan olusan serit (veritabanindan) */}
        <p className="text-cream/70 text-sm uppercase tracking-[0.3em] leading-relaxed">
          {serviceNames.join("  •  ")}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
          <a
            href="#randevu"
            className="bg-gold text-ink text-sm font-semibold uppercase tracking-widest px-8 py-4 rounded-sm hover:bg-gold/90 transition-colors duration-200"
          >
            Randevu Al
          </a>
          <a
            href="#fiyatlar"
            className="border border-cream/30 text-cream text-sm uppercase tracking-widest px-8 py-4 rounded-sm hover:border-gold hover:text-gold transition-colors duration-200"
          >
            Fiyatlar
          </a>
        </div>
      </div>
    </section>
  );
}
