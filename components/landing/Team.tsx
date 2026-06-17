import Image from "next/image";
import SectionHeading from "./SectionHeading";

interface StaffItem {
  id: number;
  name: string;
  specialty: string;
}

// 3 calisan karti: Pexels'ten indirilmis yerel portre + ad + uzmanlik (DB'den)
export default function Team({ staff }: { staff: StaffItem[] }) {
  return (
    <section id="ekip" className="scroll-mt-24 bg-ink py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          label="Ekibimiz"
          title="Ustalarımız"
          subtitle="Her biri kendi alanında yıllarını vermiş, işine saygılı ustalar."
        />

        <div className="grid sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {staff.map((s, i) => (
            <div key={s.id} className="group">
              <div className="relative aspect-[3/4] overflow-hidden rounded-sm border border-cream/10">
                <Image
                  src={`/images/staff-${i + 1}.jpg`}
                  alt={s.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                />
              </div>
              <div className="pt-5 text-center">
                <h3 className="font-display text-xl text-cream">{s.name}</h3>
                <p className="text-gold text-xs uppercase tracking-[0.2em] mt-2">
                  {s.specialty}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
