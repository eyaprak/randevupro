import { describe, expect, test } from "vitest";
import {
  BASE,
  firstStaff,
  futureWeekday,
  getService,
  postJson,
  uniqueTestPhone,
  ymd,
} from "./helpers";

async function fetchSlots(staffId: number, serviceId: number, date: string) {
  const res = await fetch(
    `${BASE}/api/availability?staff=${staffId}&service=${serviceId}&date=${date}`
  );
  expect(res.status).toBe(200);
  const json = await res.json();
  return json.slots as string[];
}

describe("Musaitlik ucu — kriter 5", () => {
  test("mesai ici ve hizmet suresine sigan saatleri 30 dk adimlarla doner", async () => {
    const service = await getService("Saç Kesimi"); // 40 dk
    const staff = await firstStaff();
    const day = futureWeekday(3, 15); // gelecekteki bir carsamba (hafta ici 09:00-18:00)

    const slots = await fetchSlots(staff.id, service.id, ymd(day));
    expect(slots.length).toBeGreaterThan(0);
    expect(slots).toContain("09:00"); // mesai baslangici
    expect(slots).toContain("17:00"); // son sigan baslangic: 17:00 + 40 dk <= 18:00
    expect(slots).not.toContain("08:30"); // mesai oncesi listelenmez
    expect(slots).not.toContain("17:30"); // 17:30 + 40 dk mesaiyi asar, listelenmez
  });

  test("dolu saat musait listesinden DUSER", async () => {
    const service = await getService("Saç Kesimi");
    const staff = await firstStaff();
    const day = futureWeekday(3, 15);

    const before = await fetchSlots(staff.id, service.id, ymd(day));
    expect(before).toContain("10:00");

    const { res } = await postJson("/api/appointments", {
      serviceId: service.id,
      staffId: staff.id,
      date: ymd(day),
      time: "10:00",
      name: "Müsaitlik Testi",
      phone: uniqueTestPhone(),
    });
    expect(res.status).toBe(201);

    const after = await fetchSlots(staff.id, service.id, ymd(day));
    expect(after).not.toContain("10:00");
  });
});
