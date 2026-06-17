import { NextRequest, NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/admin/staff — yeni calisan (ad, uzmanlik). Yeni calisana salonun
// standart mesaisi otomatik tanimlanir (hafta ici 09-18, cumartesi 10-16);
// ayarlardan gun gun degistirilebilir.
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return unauthorized();

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const specialty = typeof body?.specialty === "string" ? body.specialty.trim() : "";

  if (name.length < 2 || specialty.length < 2) {
    return NextResponse.json(
      { error: "Çalışan adı ve uzmanlık alanı zorunlu." },
      { status: 400 }
    );
  }

  const staff = await prisma.staff.create({
    data: {
      name,
      specialty,
      workingHours: {
        create: [1, 2, 3, 4, 5, 6].map((weekday) => ({
          weekday,
          startMin: weekday === 6 ? 10 * 60 : 9 * 60,
          endMin: weekday === 6 ? 16 * 60 : 18 * 60,
        })),
      },
    },
    include: { workingHours: true },
  });
  return NextResponse.json({ staff }, { status: 201 });
}
