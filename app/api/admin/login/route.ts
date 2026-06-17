import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, sessionToken } from "@/lib/auth";

// POST /api/admin/login — tek kullanici, sifre .env'deki ADMIN_PASSWORD
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const password = typeof body.password === "string" ? body.password : "";

  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: "Şifre hatalı. Lütfen tekrar deneyin." },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
