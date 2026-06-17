import { AppointmentSource } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { BookingError, createAppointment, effectiveStatus } from "@/lib/booking";
import { listAppointments } from "@/lib/queries";

// GET /api/admin/appointments?page=1&from=&to=&staff=&service=&durum=
// Sunucu taraflı sayfalama (20 kayit/sayfa) ve filtreler.
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return unauthorized();

  const sp = req.nextUrl.searchParams;
  const result = await listAppointments({
    page: Number(sp.get("page")) || 1,
    from: sp.get("from") ?? undefined,
    to: sp.get("to") ?? undefined,
    staffId: Number(sp.get("staff")) || undefined,
    serviceId: Number(sp.get("service")) || undefined,
    status: sp.get("durum") ?? undefined,
  });

  return NextResponse.json({
    ...result,
    items: result.items.map((a) => ({ ...a, effectiveStatus: effectiveStatus(a) })),
  });
}

// POST /api/admin/appointments — panelden hizli randevu; dogrudan CONFIRMED
// (kaynak ADMIN) ama cakisma + mesai kurallari sunucuda yine uygulanir.
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return unauthorized();

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Geçersiz istek gövdesi." }, { status: 400 });
  }

  try {
    const appointment = await createAppointment({
      staffId: Number(body.staffId),
      serviceId: Number(body.serviceId),
      date: String(body.date ?? ""),
      time: String(body.time ?? ""),
      customerName: String(body.name ?? ""),
      customerPhone: String(body.phone ?? ""),
      source: AppointmentSource.ADMIN,
    });
    return NextResponse.json({ appointment }, { status: 201 });
  } catch (e) {
    if (e instanceof BookingError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
