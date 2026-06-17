import { AppointmentStatus } from "@prisma/client";
import { describe, expect, test } from "vitest";
import {
  adminCookie,
  BASE,
  firstStaff,
  futureWeekday,
  getJson,
  getService,
  postJson,
  prisma,
  uniqueTestPhone,
  ymd,
} from "./helpers";

async function slotsFor(staffId: number, serviceId: number, date: string) {
  const res = await fetch(
    `${BASE}/api/availability?staff=${staffId}&service=${serviceId}&date=${date}`
  );
  expect(res.status).toBe(200);
  return (await res.json()).slots as string[];
}

describe("Randevu yasam dongusu — kriter 17", () => {
  test("onayli randevu iptal edilince CANCELLED olur ve slot yeniden MUSAIT olur", async () => {
    const cookie = await adminCookie();
    const service = await getService("Saç Kesimi"); // 40 dk
    const staff = await firstStaff();
    const day = ymd(futureWeekday(5, 15)); // gelecekteki bir cuma

    // Onayli randevu olustur -> 11:00 dolu
    const created = await postJson(
      "/api/admin/appointments",
      {
        serviceId: service.id,
        staffId: staff.id,
        date: day,
        time: "11:00",
        name: "Yaşam Döngüsü Testi",
        phone: uniqueTestPhone(),
      },
      cookie
    );
    expect(created.res.status).toBe(201);
    const apptId = created.json.appointment.id as number;

    expect(await slotsFor(staff.id, service.id, day)).not.toContain("11:00");

    // Iptal -> CANCELLED + slot geri doner
    const cancelled = await postJson(
      `/api/admin/appointments/${apptId}/cancel`,
      {},
      cookie
    );
    expect(cancelled.res.status).toBe(200);
    expect(cancelled.json.appointment.status).toBe("CANCELLED");

    expect(await slotsFor(staff.id, service.id, day)).toContain("11:00");
  });

  test("gecmis tarihli onayli randevu listede 'tamamlandi' gorunur", async () => {
    const cookie = await adminCookie();
    const service = await getService("Sakal Tıraşı");
    const staff = await firstStaff();

    // Gecmise onayli randevu (dogrudan DB'ye — durum DB'de CONFIRMED kalir)
    const customer = await prisma.customer.create({
      data: { name: "Geçmiş Onaylı", phone: uniqueTestPhone() },
    });
    const past = new Date();
    past.setDate(past.getDate() - 10);
    const startsAt = new Date(past.getFullYear(), past.getMonth(), past.getDate(), 11, 0);
    const appt = await prisma.appointment.create({
      data: {
        startsAt,
        endsAt: new Date(startsAt.getTime() + 25 * 60000),
        status: AppointmentStatus.CONFIRMED,
        staffId: staff.id,
        customerId: customer.id,
        serviceId: service.id,
      },
    });

    const day = ymd(startsAt);

    // "tamamlandi" filtresinde GORUNUR ve etkin durumu COMPLETED'dir
    const done = await getJson(
      `/api/admin/appointments?from=${day}&to=${day}&durum=tamamlandi`,
      cookie
    );
    expect(done.res.status).toBe(200);
    const row = done.json.items.find((i: { id: number }) => i.id === appt.id);
    expect(row).toBeDefined();
    expect(row.effectiveStatus).toBe("COMPLETED");

    // "onayli" filtresinde (gelecektekiler) GORUNMEZ
    const confirmed = await getJson(
      `/api/admin/appointments?from=${day}&to=${day}&durum=onayli`,
      cookie
    );
    expect(
      confirmed.json.items.find((i: { id: number }) => i.id === appt.id)
    ).toBeUndefined();
  });
});
