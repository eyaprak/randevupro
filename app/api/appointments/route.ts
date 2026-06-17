import { AppointmentSource } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { BookingError, createAppointment } from "@/lib/booking";

// POST /api/appointments — landing formundan randevu ISTEGI (PENDING dusulur)
export async function POST(req: NextRequest) {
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
      source: AppointmentSource.WEB,
    });
    return NextResponse.json(
      {
        appointment,
        message:
          "Randevu isteğin alındı; salon onaylayınca kesinleşecek.",
      },
      { status: 201 }
    );
  } catch (e) {
    if (e instanceof BookingError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
