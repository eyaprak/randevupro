import { AppointmentStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/admin/appointments/:id/reject — bekleyen istegi reddet (CANCELLED)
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
      { error: "Yalnızca bekleyen istekler reddedilebilir." },
      { status: 400 }
    );
  }

  const updated = await prisma.appointment.update({
    where: { id: apptId },
    data: { status: AppointmentStatus.CANCELLED },
    include: { customer: true, service: true, staff: true },
  });
  return NextResponse.json({ appointment: updated });
}
