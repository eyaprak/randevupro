import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE = "rp_admin";

function secret(): string {
  return process.env.ADMIN_PASSWORD ?? "";
}

// Tek kullanicili oturum: ADMIN_PASSWORD'den turetilmis sabit HMAC imzasi.
// Sifre degisirse eski cerezler kendiliginden gecersizlesir.
export function sessionToken(): string {
  return createHmac("sha256", secret())
    .update("randevupro-admin-session")
    .digest("hex");
}

export function isValidToken(token: string | undefined): boolean {
  if (!token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(sessionToken());
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return isValidToken(store.get(ADMIN_COOKIE)?.value);
}

export function unauthorized(): NextResponse {
  return NextResponse.json(
    { error: "Yetkisiz erişim. Lütfen giriş yapın." },
    { status: 401 }
  );
}
