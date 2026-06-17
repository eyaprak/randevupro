import { formatTL } from "@/lib/format";
import SectionHeading from "./SectionHeading";

interface ServiceItem {
  id: number;
  name: string;
  durationMin: number;
  priceKurus: number;
}

// Hizmetler ve fiyatlar — statik metin DEGIL, veritabanindan gelir.
export default function Services({ services }: { services: ServiceItem[] }) {
  return (
    <section id="fiyatlar" className="scroll-mt-24 bg-ink-2 py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          label="Hizmetlerimiz"
          title="Hizmetler & Fiyatlar"
          subtitle="Her hizmet, işinin ehli ustalar tarafından, randevunuza ayrılan sürede özenle uygulanır."
        />

        <div className="max-w-3xl mx-auto">
          {services.map((s) => (
            <div
              key={s.id}
              className="flex items-baseline justify-between gap-6 border-b border-cream/10 py-6 group"
            >
              <div className="flex items-baseline gap-4 min-w-0">
                <h3 className="font-display text-xl md:text-2xl text-cream group-hover:text-gold transition-colors duration-200">
                  {s.name}
                </h3>
                <span className="text-cream/50 text-sm whitespace-nowrap">
                  {s.durationMin} dk
                </span>
              </div>
              <div
                aria-hidden
                className="hidden sm:block flex-1 border-b border-dotted border-cream/20 translate-y-[-4px]"
              />
              <span className="font-display text-2xl text-gold tabular-nums whitespace-nowrap">
                {formatTL(s.priceKurus)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
