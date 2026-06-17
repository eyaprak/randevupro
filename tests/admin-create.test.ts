import { describe, expect, test } from "vitest";
import {
  adminCookie,
  firstStaff,
  futureWeekday,
  getService,
  postJson,
  uniqueTestPhone,
  ymd,
} from "./helpers";

describe("Admin'den randevu olusturma", () => {
  test("admin randevusu dogrudan CONFIRMED + kaynak ADMIN kaydedilir", async () => {
    const cookie = await adminCookie();
    const service = await getService("Cilt Bakımı & Maske"); // 45 dk
    const staff = await firstStaff();
    const day = ymd(futureWeekday(3, 21)); // ~3 hafta sonraki carsamba

    const { res, json } = await postJson(
      "/api/admin/appointments",
      {
        serviceId: service.id,
        staffId: staff.id,
        date: day,
        time: "10:00",
        name: "Panel Müşterisi",
        phone: uniqueTestPhone(),
      },
      cookie
    );
    expect(res.status).toBe(201);
    expect(json.appointment.status).toBe("CONFIRMED");
    expect(json.appointment.source).toBe("ADMIN");
  });

  test("ayni saate panelden IKINCI randevu 409 ile reddedilir (sabah demosu)", async () => {
    const cookie = await adminCookie();
    const service = await getService("Cilt Bakımı & Maske");
    const staff = await firstStaff();
    const day = ymd(futureWeekday(3, 21));

    const { res } = await postJson(
      "/api/admin/appointments",
      {
        serviceId: service.id,
        staffId: staff.id,
        date: day,
        time: "10:00", // ilk testte dolduruldu
        name: "Panel Müşterisi 2",
        phone: uniqueTestPhone(),
      },
      cookie
    );
    expect(res.status).toBe(409);
  });

  test("admin randevusunda da mesai kurali uygulanir (422)", async () => {
    const cookie = await adminCookie();
    const service = await getService("Cilt Bakımı & Maske");
    const staff = await firstStaff();
    const { res } = await postJson(
      "/api/admin/appointments",
      {
        serviceId: service.id,
        staffId: staff.id,
        date: ymd(futureWeekday(3, 21)),
        time: "20:00", // mesai disi
        name: "Panel Müşterisi 3",
        phone: uniqueTestPhone(),
      },
      cookie
    );
    expect(res.status).toBe(422);
  });

  test("cerezsiz admin randevu istegi 401 doner", async () => {
    const service = await getService("Cilt Bakımı & Maske");
    const staff = await firstStaff();
    const { res } = await postJson("/api/admin/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: ymd(futureWeekday(3, 21)),
      time: "11:00",
      name: "Yetkisiz",
      phone: uniqueTestPhone(),
    });
    expect(res.status).toBe(401);
  });
});
