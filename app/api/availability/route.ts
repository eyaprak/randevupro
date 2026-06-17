import { NextRequest, NextResponse } from "next/server";
import { BookingError, getAvailableSlots, parseLocalDate } from "@/lib/booking";

// GET /api/availability?staff=1&service=2&date=2026-06-15
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const staffId = Number(sp.get("staff"));
  const serviceId = Number(sp.get("service"));
  const day = parseLocalDate(sp.get("date") ?? "");

  if (!Number.isInteger(staffId) || staffId <= 0 || !Number.isInteger(serviceId) || serviceId <= 0 || !day) {
    return NextResponse.json(
      { error: "staff, service ve date (YYYY-AA-GG) parametreleri zorunlu." },
      { status: 400 }
    );
  }

  try {
    const slots = await getAvailableSlots(staffId, serviceId, day);
    return NextResponse.json({ slots });
  } catch (e) {
    if (e instanceof BookingError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
