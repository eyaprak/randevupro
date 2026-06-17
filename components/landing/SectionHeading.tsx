interface SectionHeadingProps {
  label: string;
  title: string;
  subtitle?: string;
}

// Bolum ustu kucuk etiket satiri (buyuk harf + genis harf araligi + altin)
// ve Playfair Display bolum basligi — tasarim dilinin sabit hiyerarsisi.
export default function SectionHeading({ label, title, subtitle }: SectionHeadingProps) {
  return (
    <div className="text-center flex flex-col items-center gap-4 mb-16">
      <p className="text-sm uppercase tracking-[0.3em] text-gold">{label}</p>
      <h2 className="font-display text-3xl md:text-4xl text-cream">{title}</h2>
      {subtitle ? (
        <p className="text-cream/60 max-w-xl leading-relaxed">{subtitle}</p>
      ) : null}
      <div className="w-16 h-px bg-gold/60 mt-2" />
    </div>
  );
}
