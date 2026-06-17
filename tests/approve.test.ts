import { AppointmentStatus } from "@prisma/client";
import { describe, expect, test } from "vitest";
import {
  adminCookie,
  firstStaff,
  futureWeekday,
  getService,
  postJson,
  prisma,
  uniqueTestPhone,
} from "./helpers";

// Onay kurali (is kurali 4): PENDING -> CONFIRMED gecisinde cakisma ve mesai
// TEKRAR dogrulanir. Cakisan iki PENDING dogrudan DB'ye yazilir (web ucu boyle
// bir cifti zaten 409'la engeller); ilki onaylanir, ikincisinin onayi 409 alir.
describe("Onay akisi — kriter 10", () => {
  async function createPendingPair() {
    const service = await getService("Saç Kesimi"); // 40 dk
    const staff = await firstStaff();
    const day = futureWeekday(2, 21); // ~3 hafta sonraki sali

    const mk = (name: string) =>
      prisma.customer.create({ data: { name, phone: uniqueTestPhone() } });
    const [c1, c2] = await Promise.all([mk("Onay Testi A"), mk("Onay Testi B")]);

    const startsA = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 14, 0);
    const endsA = new Date(startsA.getTime() + 40 * 60000);
    const startsB = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 14, 30);
    const endsB = new Date(startsB.getTime() + 40 * 60000);

    const a = await prisma.appointment.create({
      data: {
        startsAt: startsA, endsAt: endsA,
        status: AppointmentStatus.PENDING,
        staffId: staff.id, customerId: c1.id, serviceId: service.id,
      },
    });
    const b = await prisma.appointment.create({
      data: {
        startsAt: startsB, endsAt: endsB,
        status: AppointmentStatus.PENDING,
        staffId: staff.id, customerId: c2.id, serviceId: service.id,
      },
    });
    return { a, b };
  }

  test("PENDING istek onayla ucuyla CONFIRMED olur; cakisma olustuysa onay REDDEDILIR", async () => {
    const cookie = await adminCookie();
    const { a, b } = await createPendingPair();

    // Ilk istek sorunsuz onaylanir
    const ok = await postJson(`/api/admin/appointments/${a.id}/approve`, {}, cookie);
    expect(ok.res.status).toBe(200);
    expect(ok.json.appointment.status).toBe("CONFIRMED");

    // Ikinci istek artik onayli A ile cakisiyor -> 409, PENDING kalir
    const fail = await postJson(`/api/admin/appointments/${b.id}/approve`, {}, cookie);
    expect(fail.res.status).toBe(409);
    const bAfter = await prisma.appointment.findUnique({ where: { id: b.id } });
    expect(bAfter!.status).toBe("PENDING");
  });

  test("Reddet ucu PENDING istegi CANCELLED yapar", async () => {
    const cookie = await adminCookie();
    const service = await getService("Sakal Tıraşı");
    const staff = await firstStaff();
    const day = futureWeekday(2, 21);
    const c = await prisma.customer.create({
      data: { name: "Onay Testi C", phone: uniqueTestPhone() },
    });
    const starts = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 16, 0);
    const appt = await prisma.appointment.create({
      data: {
        startsAt: starts,
        endsAt: new Date(starts.getTime() + 25 * 60000),
        status: AppointmentStatus.PENDING,
        staffId: staff.id, customerId: c.id, serviceId: service.id,
      },
    });

    const { res, json } = await postJson(
      `/api/admin/appointments/${appt.id}/reject`, {}, cookie
    );
    expect(res.status).toBe(200);
    expect(json.appointment.status).toBe("CANCELLED");
  });

  test("olmayan randevu icin onay 404 doner", async () => {
    const cookie = await adminCookie();
    const { res } = await postJson(`/api/admin/appointments/9999999/approve`, {}, cookie);
    expect(res.status).toBe(404);
  });
});
