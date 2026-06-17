import { Toaster } from "sonner";
import BookingForm from "@/components/landing/BookingForm";
import Contact from "@/components/landing/Contact";
import Gallery from "@/components/landing/Gallery";
import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import Reviews from "@/components/landing/Reviews";
import Services from "@/components/landing/Services";
import Team from "@/components/landing/Team";
import TrustBadges from "@/components/landing/TrustBadges";
import { prisma } from "@/lib/prisma";

// Icerik (hizmetler, ekip, yorumlar, mesai) her istekte veritabanindan gelir
export const dynamic = "force-dynamic";

export default async function Home() {
  const [services, staff, reviews, workingHours] = await Promise.all([
    prisma.service.findMany({ orderBy: { id: "asc" } }),
    prisma.staff.findMany({ orderBy: { id: "asc" } }),
    prisma.review.findMany({ orderBy: { id: "asc" } }),
    prisma.workingHour.findMany({
      orderBy: { weekday: "asc" },
      distinct: ["weekday"],
    }),
  ]);

  return (
    <main className="bg-ink text-cream font-body">
      <Header />
      <Hero serviceNames={services.map((s) => s.name)} />
      <Services services={services} />
      <BookingForm
        services={services.map(({ id, name, durationMin }) => ({ id, name, durationMin }))}
        staff={staff.map(({ id, name, specialty }) => ({ id, name, specialty }))}
      />
      <Gallery />
      <Team staff={staff.map(({ id, name, specialty }) => ({ id, name, specialty }))} />
      <Reviews reviews={reviews} />
      <TrustBadges />
      <Contact
        workingHours={workingHours.map(({ weekday, startMin, endMin }) => ({
          weekday,
          startMin,
          endMin,
        }))}
      />

      <footer className="bg-ink border-t border-cream/10 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-display text-cream">
            RandevuPro <span className="text-gold text-sm">Erkek Kuaförü</span>
          </p>
          <p className="text-cream/40 text-sm">
            © 2026 RandevuPro. Tüm hakları saklıdır.
          </p>
        </div>
      </footer>

      {/* Landing toast'lari: koyu zemin, krem metin, altin vurgu (tema uyumu) */}
      <Toaster position="top-center" toastOptions={{ className: "toast-dark" }} />
    </main>
  );
}
