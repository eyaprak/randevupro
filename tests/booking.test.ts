import { describe, expect, test } from "vitest";
import {
  firstStaff,
  futureWeekday,
  getService,
  postJson,
  prisma,
  uniqueTestPhone,
  ymd,
} from "./helpers";

describe("Web'den randevu istegi — kriter 6", () => {
  test("gecerli istek 201 + PENDING doner; yeni telefon musteri OLUSTURUR", async () => {
    const service = await getService("Sakal Tıraşı");
    const staff = await firstStaff();
    const phone = uniqueTestPhone();
    const day = futureWeekday(5, 15); // gelecekteki bir cuma

    const { res, json } = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: ymd(day),
      time: "13:00",
      name: "Test Müşterisi",
      phone,
    });

    expect(res.status).toBe(201);
    expect(json.appointment.status).toBe("PENDING");
    expect(json.appointment.source).toBe("WEB");

    // Yeni telefon icin musteri kaydi olustu ve randevu ona baglandi
    const customer = await prisma.customer.findUnique({
      where: { phone },
      include: { appointments: true },
    });
    expect(customer).not.toBeNull();
    expect(customer!.name).toBe("Test Müşterisi");
    expect(customer!.appointments).toHaveLength(1);
  });

  test("eksik/gecersiz alan 400 doner", async () => {
    const service = await getService("Sakal Tıraşı");
    const staff = await firstStaff();
    const { res } = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: ymd(futureWeekday(5, 15)),
      time: "14:00",
      name: "", // ad eksik
      phone: "123", // telefon gecersiz
    });
    expect(res.status).toBe(400);
  });
});
