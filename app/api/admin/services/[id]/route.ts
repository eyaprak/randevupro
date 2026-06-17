import { NextRequest, NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// PATCH /api/admin/services/:id — hizmet duzenle (ad, sure, fiyat).
// Fiyat guncellenince yeni randevular yeni fiyattan hesaplanir (randevu
// tutarlari hizmet kaydi uzerinden okunur).
export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) return unauthorized();

  const { id } = await ctx.params;
  const serviceId = Number(id);
  const existing = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!existing) {
    return NextResponse.json({ error: "Hizmet bulunamadı." }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const data: { name?: string; durationMin?: number; priceKurus?: number } = {};

  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (name.length < 2) {
      return NextResponse.json({ error: "Hizmet adı çok kısa." }, { status: 400 });
    }
    data.name = name;
  }
  if (body.durationMin !== undefined) {
    const d = Number(body.durationMin);
    if (!Number.isInteger(d) || d < 5 || d > 480) {
      return NextResponse.json({ error: "Süre 5-480 dk arasında olmalı." }, { status: 400 });
    }
    data.durationMin = d;
  }
  if (body.priceKurus !== undefined) {
    const p = Number(body.priceKurus);
    if (!Number.isInteger(p) || p <= 0) {
      return NextResponse.json({ error: "Fiyat geçerli olmalı." }, { status: 400 });
    }
    data.priceKurus = p;
  }

  const service = await prisma.service.update({ where: { id: serviceId }, data });
  return NextResponse.json({ service });
}
