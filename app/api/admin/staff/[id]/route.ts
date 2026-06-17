import { NextRequest, NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// PATCH /api/admin/staff/:id — calisan duzenle (ad, uzmanlik)
export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) return unauthorized();

  const { id } = await ctx.params;
  const staffId = Number(id);
  const existing = await prisma.staff.findUnique({ where: { id: staffId } });
  if (!existing) {
    return NextResponse.json({ error: "Çalışan bulunamadı." }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const data: { name?: string; specialty?: string } = {};

  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (name.length < 2) {
      return NextResponse.json({ error: "Çalışan adı çok kısa." }, { status: 400 });
    }
    data.name = name;
  }
  if (body.specialty !== undefined) {
    const specialty = String(body.specialty).trim();
    if (specialty.length < 2) {
      return NextResponse.json({ error: "Uzmanlık alanı çok kısa." }, { status: 400 });
    }
    data.specialty = specialty;
  }

  const staff = await prisma.staff.update({ where: { id: staffId }, data });
  return NextResponse.json({ staff });
}
