import { NextRequest, NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/admin/services — yeni hizmet ekle (ad, sure dk, fiyat kurus).
// Landing fiyat listesi her istekte DB'den geldigi icin ANINDA gorunur.
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return unauthorized();

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const durationMin = Number(body?.durationMin);
  const priceKurus = Number(body?.priceKurus);

  if (
    name.length < 2 ||
    !Number.isInteger(durationMin) || durationMin < 5 || durationMin > 480 ||
    !Number.isInteger(priceKurus) || priceKurus <= 0
  ) {
    return NextResponse.json(
      { error: "Hizmet adı, süre (5-480 dk) ve fiyat geçerli olmalı." },
      { status: 400 }
    );
  }

  const service = await prisma.service.create({
    data: { name, durationMin, priceKurus },
  });
  return NextResponse.json({ service }, { status: 201 });
}
