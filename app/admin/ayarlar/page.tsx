import ServicesManager from "@/components/admin/settings/ServicesManager";
import StaffManager from "@/components/admin/settings/StaffManager";
import WorkingHoursManager from "@/components/admin/settings/WorkingHoursManager";
import { isAdmin } from "@/lib/auth";
import { minutesToHHMM } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Uc yonetim blogu: hizmet ekle/duzenle, calisan ekle/duzenle, calisan basina
// mesai duzenleme. Buradaki her degisiklik musaitlik hesabina ANINDA yansir.
export default async function SettingsPage() {
  if (!(await isAdmin())) return null;

  const [services, staff] = await Promise.all([
    prisma.service.findMany({ orderBy: { id: "asc" } }),
    prisma.staff.findMany({
      include: { workingHours: { orderBy: { weekday: "asc" } } },
      orderBy: { id: "asc" },
    }),
  ]);

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">
      <h1 className="font-display text-3xl">Ayarlar</h1>

      <ServicesManager
        services={services.map(({ id, name, durationMin, priceKurus }) => ({
          id, name, durationMin, priceKurus,
        }))}
      />

      <StaffManager
        staff={staff.map(({ id, name, specialty }) => ({ id, name, specialty }))}
      />

      <WorkingHoursManager
        staff={staff.map((st) => ({
          id: st.id,
          name: st.name,
          hours: st.workingHours.map((w) => ({
            weekday: w.weekday,
            start: minutesToHHMM(w.startMin),
            end: minutesToHHMM(w.endMin),
          })),
        }))}
      />
    </div>
  );
}
