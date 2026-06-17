const BADGES = [
  {
    title: "10+ Yıl Tecrübe",
    text: "2015'ten beri aynı özen, aynı makas disiplini.",
  },
  {
    title: "%100 Hijyen",
    text: "Her müşteriden sonra sterilize edilen ekipman.",
  },
  {
    title: "Profesyonel Ekip",
    text: "Alanında uzmanlaşmış, belgeli ustalar.",
  },
  {
    title: "Memnuniyet Garantisi",
    text: "Koltuktan memnun kalkmadıysan, telafisi bizden.",
  },
];

export default function TrustBadges() {
  return (
    <section className="bg-ink py-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {BADGES.map((b) => (
            <div
              key={b.title}
              className="border border-cream/10 border-t-gold/60 border-t-2 rounded-sm p-7 flex flex-col gap-3"
            >
              <h3 className="font-display text-lg text-cream">{b.title}</h3>
              <p className="text-cream/50 text-sm leading-relaxed">{b.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
