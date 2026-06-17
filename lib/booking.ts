import { AppointmentSource, AppointmentStatus } from "@prisma/client";
import { prisma } from "./prisma";

export const SLOT_STEP_MIN = 30;

export class BookingError extends Error {
  constructor(
    public status: 400 | 404 | 409 | 422,
    message: string
  ) {
    super(message);
  }
}

export function parseLocalDate(dateStr: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr ?? "");
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return isNaN(d.getTime()) ? null : d;
}

export function parseTime(timeStr: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(timeStr ?? "");
  if (!m) return null;
  const min = +m[1] * 60 + +m[2];
  return min < 24 * 60 ? min : null;
}

const minutesOfDay = (d: Date) => d.getHours() * 60 + d.getMinutes();

const fmtTime = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export function normalizePhone(raw: string): string {
  return (raw ?? "").replace(/\D/g, "");
}

// Gecmiste kalan onayli randevular "tamamlandi" gosterilir (durum DB'de degismez)
export function effectiveStatus(a: {
  status: AppointmentStatus;
  endsAt: Date;
}): AppointmentStatus {
  if (a.status === AppointmentStatus.CONFIRMED && a.endsAt < new Date()) {
    return AppointmentStatus.COMPLETED;
  }
  return a.status;
}

// O gun icin uygun baslangic saatleri: mesai ici + cakismasiz + hizmet suresi
// sigan, 30 dk adimlarla. Bekleyen VE onayli randevular dolu sayilir.
export async function getAvailableSlots(
  staffId: number,
  serviceId: number,
  day: Date
): Promise<string[]> {
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) throw new BookingError(404, "Hizmet bulunamadı.");

  const wh = await prisma.workingHour.findUnique({
    where: { staffId_weekday: { staffId, weekday: day.getDay() } },
  });
  if (!wh) return [];

  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
  const appts = await prisma.appointment.findMany({
    where: {
      staffId,
      status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
      startsAt: { lt: dayEnd },
      endsAt: { gt: dayStart },
    },
    select: { startsAt: true, endsAt: true },
  });
  const busy = appts.map(
    (a) => [minutesOfDay(a.startsAt), minutesOfDay(a.endsAt)] as const
  );

  const now = new Date();
  const isToday =
    dayStart.getTime() ===
    new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const slots: string[] = [];
  for (let s = wh.startMin; s + service.durationMin <= wh.endMin; s += SLOT_STEP_MIN) {
    const e = s + service.durationMin;
    if (isToday && s <= minutesOfDay(now)) continue;
    if (!busy.some(([bs, be]) => s < be && e > bs)) slots.push(fmtTime(s));
  }
  return slots;
}

// Is kurallari 1 ve 2: mesai disi -> 422, kesisen randevu -> 409.
// Bitisik randevular (10:00-10:30 / 10:30-11:00) cakisma DEGILDIR.
// Yeni istek alirken bekleyen VE onayli randevular dolu sayilir; ONAY aninda
// ise yalnizca onaylilarla cakismaya bakilir (onlyConfirmed) — aksi halde
// cakisan iki bekleyen istekten hicbiri asla onaylanamazdi.
export async function assertSlotAllowed(opts: {
  staffId: number;
  startsAt: Date;
  endsAt: Date;
  excludeAppointmentId?: number;
  onlyConfirmed?: boolean;
}): Promise<void> {
  const { staffId, startsAt, endsAt, excludeAppointmentId } = opts;

  const wh = await prisma.workingHour.findUnique({
    where: { staffId_weekday: { staffId, weekday: startsAt.getDay() } },
  });
  const startMin = minutesOfDay(startsAt);
  const endMin =
    startMin + Math.round((endsAt.getTime() - startsAt.getTime()) / 60000);
  if (!wh || startMin < wh.startMin || endMin > wh.endMin) {
    throw new BookingError(
      422,
      "Seçilen saat çalışma saatleri dışında. Lütfen mesai içinden bir saat seçin."
    );
  }

  const conflict = await prisma.appointment.findFirst({
    where: {
      staffId,
      status: {
        in: opts.onlyConfirmed
          ? [AppointmentStatus.CONFIRMED]
          : [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED],
      },
      startsAt: { lt: endsAt },
      endsAt: { gt: startsAt },
      ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}),
    },
    select: { id: true },
  });
  if (conflict) {
    throw new BookingError(
      409,
      "Bu saat dolu ya da az önce alındı. Lütfen başka bir saat seçin."
    );
  }
}

// Web formu ve admin formu icin ortak randevu olusturma.
// Bitis saatini SUNUCU hesaplar (baslangic + hizmet suresi); istemciye guvenilmez.
export async function createAppointment(opts: {
  staffId: number;
  serviceId: number;
  date: string;
  time: string;
  customerName: string;
  customerPhone: string;
  source: AppointmentSource;
}) {
  const day = parseLocalDate(opts.date);
  const timeMin = parseTime(opts.time);
  if (!day || timeMin == null) {
    throw new BookingError(400, "Tarih ya da saat geçersiz.");
  }
  const name = (opts.customerName ?? "").trim();
  const phone = normalizePhone(opts.customerPhone);
  if (name.length < 2 || phone.length < 10) {
    throw new BookingError(400, "Ad ve geçerli bir telefon numarası zorunlu.");
  }

  const [service, staffMember] = await Promise.all([
    prisma.service.findUnique({ where: { id: opts.serviceId } }),
    prisma.staff.findUnique({ where: { id: opts.staffId } }),
  ]);
  if (!service || !staffMember) {
    throw new BookingError(404, "Hizmet ya da çalışan bulunamadı.");
  }

  const startsAt = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    0,
    timeMin
  );
  const endsAt = new Date(startsAt.getTime() + service.durationMin * 60000);

  await assertSlotAllowed({ staffId: opts.staffId, startsAt, endsAt });

  // Telefon mevcutsa musteri eslestirilir, yoksa olusturulur
  const customer = await prisma.customer.upsert({
    where: { phone },
    update: {},
    create: { name, phone },
  });

  return prisma.appointment.create({
    data: {
      startsAt,
      endsAt,
      status:
        opts.source === AppointmentSource.ADMIN
          ? AppointmentStatus.CONFIRMED
          : AppointmentStatus.PENDING,
      source: opts.source,
      staffId: opts.staffId,
      customerId: customer.id,
      serviceId: service.id,
    },
    include: { customer: true, service: true, staff: true },
  });
}
