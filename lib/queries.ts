import { AppointmentStatus, Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { normalizePhone, parseLocalDate } from "./booking";

export const PAGE_SIZE = 20;

// Turkce durum filtresi -> sorgu kosulu. "Gecmiste kalan onayli = tamamlandi
// gosterilir" kurali filtrelere de yansir: onayli yalnizca gelecektekiler,
// tamamlandi ise COMPLETED + suresi gecmis CONFIRMED'lardir.
function statusWhere(status: string | undefined, now: Date): Prisma.AppointmentWhereInput {
  switch (status) {
    case "beklemede":
      return { status: AppointmentStatus.PENDING };
    case "onayli":
      return { status: AppointmentStatus.CONFIRMED, endsAt: { gte: now } };
    case "tamamlandi":
      return {
        OR: [
          { status: AppointmentStatus.COMPLETED },
          { status: AppointmentStatus.CONFIRMED, endsAt: { lt: now } },
        ],
      };
    case "iptal":
      return { status: AppointmentStatus.CANCELLED };
    default:
      return {};
  }
}

export interface AppointmentListParams {
  page?: number;
  from?: string;
  to?: string;
  staffId?: number;
  serviceId?: number;
  status?: string;
}

export async function listAppointments(params: AppointmentListParams) {
  const page = Math.max(1, params.page ?? 1);
  const now = new Date();

  const and: Prisma.AppointmentWhereInput[] = [statusWhere(params.status, now)];
  const fromDay = params.from ? parseLocalDate(params.from) : null;
  const toDay = params.to ? parseLocalDate(params.to) : null;
  if (fromDay) and.push({ startsAt: { gte: fromDay } });
  if (toDay) {
    const end = new Date(toDay.getFullYear(), toDay.getMonth(), toDay.getDate() + 1);
    and.push({ startsAt: { lt: end } });
  }
  if (params.staffId) and.push({ staffId: params.staffId });
  if (params.serviceId) and.push({ serviceId: params.serviceId });

  const where: Prisma.AppointmentWhereInput = { AND: and };
  const [items, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      include: { customer: true, service: true, staff: true },
      orderBy: { startsAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.appointment.count({ where }),
  ]);
  return { items, total, page, pageSize: PAGE_SIZE };
}

export interface CustomerListParams {
  page?: number;
  q?: string;
}

export async function listCustomers(params: CustomerListParams) {
  const page = Math.max(1, params.page ?? 1);
  const q = (params.q ?? "").trim();

  let where: Prisma.CustomerWhereInput = {};
  if (q) {
    const or: Prisma.CustomerWhereInput[] = [
      { name: { contains: q, mode: "insensitive" } },
    ];
    const phoneQ = normalizePhone(q);
    if (phoneQ.length >= 3) or.push({ phone: { contains: phoneQ } });
    where = { OR: or };
  }

  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      include: {
        _count: { select: { appointments: true } },
        appointments: {
          orderBy: { startsAt: "desc" },
          take: 1,
          select: { startsAt: true },
        },
      },
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.customer.count({ where }),
  ]);
  return { items, total, page, pageSize: PAGE_SIZE };
}
