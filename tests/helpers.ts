import "dotenv/config";
import { PrismaClient } from "@prisma/client";

// Testler calisan Next.js sunucusuna HTTP istegi atar ve compose'daki GERCEK
// Postgres'e karsi dogrulama yapar (mock yok).
export const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3000";

export const prisma = new PrismaClient();

// Testlerin yarattigi tum musteriler bu on ekle baslar; her kosum sonunda
// temizlenir ki seed sayilari (200 musteri / 500 randevu) bozulmasin.
export const TEST_PHONE_PREFIX = "0599";

export function uniqueTestPhone(): string {
  return TEST_PHONE_PREFIX + String(Math.floor(1000000 + Math.random() * 9000000));
}

export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

// Bugunden en az minDaysAhead gun sonraki, istenen haftanin gunu (JS getDay).
// Seed'in gelecekteki randevulari +9 gunu gecmez; testler 14+ gun sonrasini
// kullanarak seed verisiyle cakismaz.
export function futureWeekday(dow: number, minDaysAhead = 14): Date {
  const d = new Date();
  d.setDate(d.getDate() + minDaysAhead);
  while (d.getDay() !== dow) d.setDate(d.getDate() + 1);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export async function adminCookie(): Promise<string> {
  const res = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
  });
  if (!res.ok) {
    throw new Error("Admin girisi basarisiz — .env'deki ADMIN_PASSWORD dogru mu?");
  }
  const setCookie = res.headers.get("set-cookie") ?? "";
  return setCookie.split(";")[0];
}

export async function postJson(path: string, body: unknown, cookie?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  return { res, json };
}

export async function getJson(path: string, cookie?: string) {
  const res = await fetch(`${BASE}${path}`, {
    headers: cookie ? { cookie } : {},
  });
  const json = await res.json().catch(() => ({}));
  return { res, json };
}

export async function getService(name: string) {
  const s = await prisma.service.findFirst({ where: { name } });
  if (!s) throw new Error(`Seed hizmeti bulunamadi: ${name} — once 'npm run seed' calistirin.`);
  return s;
}

export async function firstStaff() {
  const s = await prisma.staff.findFirst({ orderBy: { id: "asc" } });
  if (!s) throw new Error("Seed calisani bulunamadi — once 'npm run seed' calistirin.");
  return s;
}

// Testlerin yarattigi her sey silinir: 0599'lu musteriler + randevulari,
// "TEST-" onekli hizmet ve calisanlar (+ mesaileri). Seed verisi bozulmaz.
export async function cleanupTestData() {
  const [testCustomers, testServices, testStaff] = await Promise.all([
    prisma.customer.findMany({
      where: { phone: { startsWith: TEST_PHONE_PREFIX } },
      select: { id: true },
    }),
    prisma.service.findMany({
      where: { name: { startsWith: "TEST-" } },
      select: { id: true },
    }),
    prisma.staff.findMany({
      where: { name: { startsWith: "TEST-" } },
      select: { id: true },
    }),
  ]);
  const customerIds = testCustomers.map((c) => c.id);
  const serviceIds = testServices.map((s) => s.id);
  const staffIds = testStaff.map((s) => s.id);

  await prisma.appointment.deleteMany({
    where: {
      OR: [
        { customerId: { in: customerIds } },
        { serviceId: { in: serviceIds } },
        { staffId: { in: staffIds } },
      ],
    },
  });
  await prisma.workingHour.deleteMany({ where: { staffId: { in: staffIds } } });
  await prisma.customer.deleteMany({ where: { id: { in: customerIds } } });
  await prisma.service.deleteMany({ where: { id: { in: serviceIds } } });
  await prisma.staff.deleteMany({ where: { id: { in: staffIds } } });
}
