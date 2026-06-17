import { NextRequest, NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { listCustomers } from "@/lib/queries";

// GET /api/admin/customers?page=1&q=ahmet
// Arama (isim VEYA telefon) ve sayfalama sunucuda calisir.
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return unauthorized();

  const sp = req.nextUrl.searchParams;
  const result = await listCustomers({
    page: Number(sp.get("page")) || 1,
    q: sp.get("q") ?? undefined,
  });

  return NextResponse.json({
    ...result,
    items: result.items.map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      totalAppointments: c._count.appointments,
      lastAppointmentAt: c.appointments[0]?.startsAt ?? null,
    })),
  });
}
