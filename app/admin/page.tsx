import { AppointmentStatus } from "@prisma/client";
import { isAdmin } from "@/lib/auth";
import NewAppointmentForm from "@/components/admin/NewAppointmentForm";
import PendingRequests from "@/components/admin/PendingRequests";
import WeekCalendar from "@/components/admin/WeekCalendar";
import { formatDate, formatTime, formatTL } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function addDays(d: Date, n: number) {
  const x = startOfDay(d);
  x.setDate(x.getDate() + n);
  return x;
}
function startOfWeek(d: Date) {
  const x = startOfDay(d);
  const day = x.getDay();
  x.setDate(x.getDate() + (day === 0 ? -6 : 1 - day));
  return x;
}

const DAY_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

export default async function AdminDashboard() {
  // Girissiz istekte sayfa hicbir veri sorgulamaz ve render etmez;
  // layout zaten giris ekranini gosteriyor.
  if (!(await isAdmin())) return null;

  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = addDays(now, 1);
  const weekStart = startOfWeek(now);
  const weekEnd = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 7);

  const [
    todayCount,
    pendingCount,
    weekCount,
    weekRevenueRows,
    popularGroup,
    pendingList,
    weekConfirmed,
    staff,
    services,
  ] = await Promise.all([
    prisma.appointment.count({
      where: {
        startsAt: { gte: todayStart, lt: todayEnd },
        status: { in: [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED] },
      },
    }),
    prisma.appointment.count({ where: { status: AppointmentStatus.PENDING } }),
    prisma.appointment.count({
      where: {
        startsAt: { gte: weekStart, lt: weekEnd },
        status: { not: AppointmentStatus.CANCELLED },
      },
    }),
    prisma.appointment.findMany({
      where: {
        startsAt: { gte: weekStart, lt: weekEnd },
        status: { in: [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED] },
      },
      select: { service: { select: { priceKurus: true } } },
    }),
    prisma.appointment.groupBy({
      by: ["serviceId"],
      where: { status: { not: AppointmentStatus.CANCELLED } },
      _count: { serviceId: true },
      orderBy: { _count: { serviceId: "desc" } },
      take: 1,
    }),
    prisma.appointment.findMany({
      where: { status: AppointmentStatus.PENDING },
      include: { customer: true, service: true, staff: true },
      orderBy: { startsAt: "asc" },
    }),
    prisma.appointment.findMany({
      where: {
        startsAt: { gte: weekStart, lt: weekEnd },
        status: AppointmentStatus.CONFIRMED,
      },
      include: { customer: true, service: true },
      orderBy: { startsAt: "asc" },
    }),
    prisma.staff.findMany({ orderBy: { id: "asc" } }),
    prisma.service.findMany({ orderBy: { id: "asc" } }),
  ]);

  const weekRevenue = weekRevenueRows.reduce((sum, r) => sum + r.service.priceKurus, 0);
  const popularService = popularGroup[0]
    ? services.find((s) => s.id === popularGroup[0].serviceId)?.name ?? "—"
    : "—";

  // Ozet kartlari (5)
  const cards = [
    { label: "Bugünkü Randevu", value: String(todayCount) },
    { label: "Bekleyen İstek", value: String(pendingCount) },
    { label: "Bu Hafta Randevu", value: String(weekCount) },
    { label: "Bu Hafta Tahmini Ciro", value: formatTL(weekRevenue) },
    { label: "En Popüler Hizmet", value: popularService, small: true },
  ];

  // Takvim: pazartesi-cumartesi
  const dayLabels = Array.from({ length: 6 }, (_, i) => {
    const d = addDays(weekStart, i);
    return `${DAY_SHORT[d.getDay()]} ${d.getDate()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const entries = weekConfirmed
    .filter((a) => a.startsAt.getDay() !== 0)
    .map((a) => ({
      staffId: a.staffId,
      day: a.startsAt.getDay() === 0 ? 6 : a.startsAt.getDay() - 1,
      time: formatTime(a.startsAt),
      customer: a.customer.name,
      service: a.service.name,
    }));

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Panel</h1>
          <p className="text-sm text-coal/60 mt-1">{formatDate(now)}</p>
        </div>
        <NewAppointmentForm
          services={services.map(({ id, name }) => ({ id, name }))}
          staff={staff.map(({ id, name }) => ({ id, name }))}
        />
      </div>

      {/* Ozet kartlari — rakamlar tabular-nums ile hizali */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-white border border-[#e5e1d8] rounded-md px-5 py-4"
          >
            <p className="text-xs uppercase tracking-widest text-coal/50">
              {c.label}
            </p>
            <p
              className={`mt-2 font-semibold tabular-nums ${c.small ? "text-lg leading-snug" : "text-3xl"}`}
            >
              {c.value}
            </p>
          </div>
        ))}
      </div>

      {/* Bekleyen istekler */}
      <section className="bg-white border border-[#e5e1d8] rounded-md p-6">
        <h2 className="font-display text-xl mb-3">
          Bekleyen İstekler
          <span className="ml-2 text-sm font-body text-coal/50 tabular-nums">
            ({pendingCount})
          </span>
        </h2>
        <PendingRequests
          items={pendingList.map((a) => ({
            id: a.id,
            customer: a.customer.name,
            phone: a.customer.phone,
            service: a.service.name,
            staffName: a.staff.name,
            when: `${formatDate(a.startsAt)} ${formatTime(a.startsAt)}`,
            price: formatTL(a.service.priceKurus),
          }))}
        />
      </section>

      {/* Haftalik takvim — sadece ONAYLI randevular */}
      <section className="bg-white border border-[#e5e1d8] rounded-md p-6">
        <h2 className="font-display text-xl mb-4">Haftalık Takvim</h2>
        <WeekCalendar
          staff={staff.map(({ id, name }) => ({ id, name }))}
          dayLabels={dayLabels}
          entries={entries}
        />
      </section>
    </div>
  );
}
