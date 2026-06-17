import { describe, expect, test } from "vitest";
import {
  firstStaff,
  futureWeekday,
  getService,
  postJson,
  uniqueTestPhone,
  ymd,
} from "./helpers";

describe("Mesai kurali — kriter 8", () => {
  test("mesai oncesi saat 422 ile reddedilir", async () => {
    const service = await getService("Saç Kesimi");
    const staff = await firstStaff();
    const { res } = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: ymd(futureWeekday(1, 15)), // pazartesi, mesai 09:00'da baslar
      time: "08:00",
      name: "Mesai Testi",
      phone: uniqueTestPhone(),
    });
    expect(res.status).toBe(422);
  });

  test("hizmet suresi mesai sonunu asarsa 422", async () => {
    const service = await getService("Saç Kesimi"); // 40 dk
    const staff = await firstStaff();
    const { res } = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: ymd(futureWeekday(1, 15)),
      time: "17:45", // 17:45 + 40 dk = 18:25 > 18:00
      name: "Mesai Testi",
      phone: uniqueTestPhone(),
    });
    expect(res.status).toBe(422);
  });

  test("calisma gunu olmayan PAZAR gunune randevu alinamaz (422)", async () => {
    const service = await getService("Saç Kesimi");
    const staff = await firstStaff();
    const { res } = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: ymd(futureWeekday(0, 15)), // pazar
      time: "11:00",
      name: "Mesai Testi",
      phone: uniqueTestPhone(),
    });
    expect(res.status).toBe(422);
  });
});
