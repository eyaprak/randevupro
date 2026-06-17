import { AppointmentStatus } from "@prisma/client";
import { prisma } from "./prisma";

// Ciroya yalnizca TAMAMLANDI + ONAYLI randevular sayilir (iptal ve beklemede
// sayilmaz). Tum hesaplar gercek veriden, sunucuda yapilir.
const REVENUE_STATUSES = [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED];

function startOfWeek(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = x.getDay();
  x.setDate(x.getDate() + (day === 0 ? -6 : 1 - day));
  return x;
}

export interface MonthRevenue {
  key: string; // "2026-01"
  label: string; // "Oca 26"
  totalKurus: number;
  count: number;
}

export interface ReportData {
  monthlyRevenue: MonthRevenue[];
  totalRevenueKurus: number; // tum zamanlar, tamamlandi + onayli
  serviceDistribution: {
    serviceId: number;
    name: string;
    count: number;
    percent: number;
  }[];
  staffUtilization: {
    staffId: number;
    name: string;
    busyMin: number; // bu haftaki dolu dakika (tamamlandi + onayli)
    workMin: number; // haftalik mesai dakikasi
    percent: number;
  }[];
}

const monthLabel = new Intl.DateTimeFormat("tr-TR", {
  month: "short",
  year: "2-digit",
});

export async function getReportData(): Promise<ReportData> {
  const now = new Date();

  // --- Son 6 ayin ciro grafigi -------------------------------------------
  const firstMonth = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthRows = await prisma.appointment.findMany({
    where: { status: { in: REVENUE_STATUSES }, startsAt: { gte: firstMonth } },
    select: { startsAt: true, service: { select: { priceKurus: true } } },
  });
  const monthlyRevenue: MonthRevenue[] = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return {
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: monthLabel.format(d),
      totalKurus: 0,
      count: 0,
    };
  });
  const byKey = new Map(monthlyRevenue.map((m) => [m.key, m]));
  for (const row of monthRows) {
    const k = `${row.startsAt.getFullYear()}-${String(row.startsAt.getMonth() + 1).padStart(2, "0")}`;
    const m = byKey.get(k);
    if (m) {
      m.totalKurus += row.service.priceKurus;
      m.count += 1;
    }
  }

  // --- Toplam ciro (tum zamanlar) ----------------------------------------
  const allRevenueRows = await prisma.appointment.findMany({
    where: { status: { in: REVENUE_STATUSES } },
    select: { service: { select: { priceKurus: true } } },
  });
  const totalRevenueKurus = allRevenueRows.reduce(
    (sum, r) => sum + r.service.priceKurus,
    0
  );

  // --- Hizmet dagilimi (yuzde) -------------------------------------------
  const [dist, services] = await Promise.all([
    prisma.appointment.groupBy({
      by: ["serviceId"],
      where: { status: { in: REVENUE_STATUSES } },
      _count: { serviceId: true },
    }),
    prisma.service.findMany(),
  ]);
  const distTotal = dist.reduce((s, d) => s + d._count.serviceId, 0);
  const serviceDistribution = dist
    .map((d) => ({
      serviceId: d.serviceId,
      name: services.find((s) => s.id === d.serviceId)?.name ?? `#${d.serviceId}`,
      count: d._count.serviceId,
      percent: distTotal > 0 ? Math.round((d._count.serviceId / distTotal) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // --- Calisan basina doluluk: bu haftaki dolu dk / haftalik mesai dk -----
  const weekStart = startOfWeek(now);
  const weekEnd = new Date(
    weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 7
  );
  const [staffList, weekAppts] = await Promise.all([
    prisma.staff.findMany({ include: { workingHours: true }, orderBy: { id: "asc" } }),
    prisma.appointment.findMany({
      where: {
        status: { in: REVENUE_STATUSES },
        startsAt: { gte: weekStart, lt: weekEnd },
      },
      select: { staffId: true, startsAt: true, endsAt: true },
    }),
  ]);
  const staffUtilization = staffList.map((st) => {
    const workMin = st.workingHours.reduce((s, w) => s + (w.endMin - w.startMin), 0);
    const busyMin = weekAppts
      .filter((a) => a.staffId === st.id)
      .reduce((s, a) => s + Math.round((a.endsAt.getTime() - a.startsAt.getTime()) / 60000), 0);
    return {
      staffId: st.id,
      name: st.name,
      busyMin,
      workMin,
      percent: workMin > 0 ? Math.round((busyMin / workMin) * 100) : 0,
    };
  });

  return { monthlyRevenue, totalRevenueKurus, serviceDistribution, staffUtilization };
}
