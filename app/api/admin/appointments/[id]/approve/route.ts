import { AppointmentStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { assertSlotAllowed, BookingError } from "@/lib/booking";
import { prisma } from "@/lib/prisma";

// POST /api/admin/appointments/:id/approve
// PENDING -> CONFIRMED gecisinde cakisma ve mesai kurallari TEKRAR dogrulanir.
export async function POST(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) return unauthorized();

  const { id } = await ctx.params;
  const apptId = Number(id);
  if (!Number.isInteger(apptId)) {
    return NextResponse.json({ error: "Geçersiz randevu numarası." }, { status: 400 });
  }

  const appt = await prisma.appointment.findUnique({ where: { id: apptId } });
  if (!appt) {
    return NextResponse.json({ error: "Randevu bulunamadı." }, { status: 404 });
  }
  if (appt.status !== AppointmentStatus.PENDING) {
    return NextResponse.json(
      { error: "Yalnızca bekleyen istekler onaylanabilir." },
      { status: 400 }
    );
  }

  try {
    await assertSlotAllowed({
      staffId: appt.staffId,
      startsAt: appt.startsAt,
      endsAt: appt.endsAt,
      excludeAppointmentId: appt.id,
      onlyConfirmed: true,
    });
  } catch (e) {
    if (e instanceof BookingError) {
      return NextResponse.json(
        {
          error:
            e.status === 409
              ? "Bu saat için araya başka bir randevu girmiş; istek onaylanamadı."
              : e.message,
        },
        { status: e.status }
      );
    }
    throw e;
  }

  const updated = await prisma.appointment.update({
    where: { id: apptId },
    data: { status: AppointmentStatus.CONFIRMED },
    include: { customer: true, service: true, staff: true },
  });
  return NextResponse.json({ appointment: updated });
}
