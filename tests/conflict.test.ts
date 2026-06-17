import { describe, expect, test } from "vitest";
import {
  firstStaff,
  futureWeekday,
  getService,
  postJson,
  uniqueTestPhone,
  ymd,
} from "./helpers";

describe("Cakisma kurali — kriter 7", () => {
  test("kesisen saat 409 ile reddedilir, BITISIK saat kabul edilir", async () => {
    const service = await getService("Çocuk Tıraşı"); // 30 dk
    const staff = await firstStaff();
    const day = ymd(futureWeekday(4, 15)); // gelecekteki bir persembe

    // 11:00-11:30 ilk randevu
    const first = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: day,
      time: "11:00",
      name: "Çakışma Testi 1",
      phone: uniqueTestPhone(),
    });
    expect(first.res.status).toBe(201);

    // Ayni saat: kesisir -> 409 Conflict
    const sameSlot = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: day,
      time: "11:00",
      name: "Çakışma Testi 2",
      phone: uniqueTestPhone(),
    });
    expect(sameSlot.res.status).toBe(409);

    // 10:45-11:15: kismen kesisir -> 409
    const overlapping = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: day,
      time: "10:45",
      name: "Çakışma Testi 3",
      phone: uniqueTestPhone(),
    });
    expect(overlapping.res.status).toBe(409);

    // 11:30-12:00: BITISIK randevu cakisma DEGILDIR -> 201
    const adjacent = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: day,
      time: "11:30",
      name: "Çakışma Testi 4",
      phone: uniqueTestPhone(),
    });
    expect(adjacent.res.status).toBe(201);
  });

  test("farkli calisanda ayni saat cakisma sayilmaz", async () => {
    const service = await getService("Çocuk Tıraşı");
    const staffAll = await import("./helpers").then((h) => h.prisma.staff.findMany({ orderBy: { id: "asc" } }));
    const day = ymd(futureWeekday(4, 15));

    const onSecond = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staffAll[1].id,
      date: day,
      time: "11:00",
      name: "Çakışma Testi 5",
      phone: uniqueTestPhone(),
    });
    expect(onSecond.res.status).toBe(201);
  });
});
