import { NextRequest, NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { parseTime } from "@/lib/booking";
import { prisma } from "@/lib/prisma";

// PUT /api/admin/working-hours — calisan basina mesai duzenle.
// Body: { staffId, weekday, start: "09:00", end: "18:00" } ya da
//       { staffId, weekday, closed: true } (o gun kapali).
// Degisiklik musaitlik hesabina ANINDA yansir: mesai kisalirsa o saatler
// musait listesinden duser.
export async function PUT(req: NextRequest) {
  if (!(await isAdmin())) return unauthorized();

  const body = await req.json().catch(() => null);
  const staffId = Number(body?.staffId);
  const weekday = Number(body?.weekday);

  if (!Number.isInteger(staffId) || !Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
    return NextResponse.json(
      { error: "staffId ve weekday (0-6) zorunlu." },
      { status: 400 }
    );
  }
  const staff = await prisma.staff.findUnique({ where: { id: staffId } });
  if (!staff) {
    return NextResponse.json({ error: "Çalışan bulunamadı." }, { status: 404 });
  }

  if (body.closed === true) {
    await prisma.workingHour.deleteMany({ where: { staffId, weekday } });
    return NextResponse.json({ ok: true, closed: true });
  }

  const startMin = parseTime(String(body.start ?? ""));
  const endMin = parseTime(String(body.end ?? ""));
  if (startMin == null || endMin == null || startMin >= endMin) {
    return NextResponse.json(
      { error: "Başlangıç ve bitiş saatleri geçerli olmalı (başlangıç < bitiş)." },
      { status: 400 }
    );
  }

  const workingHour = await prisma.workingHour.upsert({
    where: { staffId_weekday: { staffId, weekday } },
    update: { startMin, endMin },
    create: { staffId, weekday, startMin, endMin },
  });
  return NextResponse.json({ workingHour });
}
