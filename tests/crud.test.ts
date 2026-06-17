import { describe, expect, test } from "vitest";
import {
  adminCookie,
  BASE,
  futureWeekday,
  getJson,
  postJson,
  uniqueTestPhone,
  ymd,
} from "./helpers";

async function putJson(path: string, body: unknown, cookie: string) {
  const res = await fetch(`${BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  return { res, json };
}

async function patchJson(path: string, body: unknown, cookie: string) {
  const res = await fetch(`${BASE}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  return { res, json };
}

async function slotsFor(staffId: number, serviceId: number, date: string) {
  const res = await fetch(
    `${BASE}/api/availability?staff=${staffId}&service=${serviceId}&date=${date}`
  );
  expect(res.status).toBe(200);
  return (await res.json()).slots as string[];
}

describe("Yonetim CRUD'u — kriter 16", () => {
  test("yeni hizmet eklenince landing fiyat listesinde gorunur", async () => {
    const cookie = await adminCookie();
    const name = `TEST-Damat Paketi ${Math.floor(Math.random() * 10000)}`;

    const created = await postJson(
      "/api/admin/services",
      { name, durationMin: 90, priceKurus: 150000 },
      cookie
    );
    expect(created.res.status).toBe(201);

    // Landing her istekte DB'den okur -> yeni hizmet ANINDA listede
    const html = await (await fetch(`${BASE}/`)).text();
    expect(html).toContain(name);
  });

  test("calisan mesaisi kisaltilinca o saatler musaitlikten DUSER; kapali gun bos doner", async () => {
    const cookie = await adminCookie();

    // Izole test calisani (varsayilan mesai: hafta ici 09-18, cumartesi 10-16)
    const staffRes = await postJson(
      "/api/admin/staff",
      { name: "TEST-Mesai Calisani", specialty: "Test" },
      cookie
    );
    expect(staffRes.res.status).toBe(201);
    const staffId = staffRes.json.staff.id as number;

    const serviceRes = await postJson(
      "/api/admin/services",
      { name: "TEST-Mesai Hizmeti", durationMin: 25, priceKurus: 10000 },
      cookie
    );
    const serviceId = serviceRes.json.service.id as number;

    const saturday = ymd(futureWeekday(6, 15));

    // Varsayilan cumartesi mesaisi 10:00-16:00: 13:00 musait
    const before = await slotsFor(staffId, serviceId, saturday);
    expect(before).toContain("10:00");
    expect(before).toContain("13:00");

    // Mesaiyi 10:00-12:00'a kisalt -> ogleden sonraki saatler DUSER
    const put = await putJson(
      "/api/admin/working-hours",
      { staffId, weekday: 6, start: "10:00", end: "12:00" },
      cookie
    );
    expect(put.res.status).toBe(200);

    const after = await slotsFor(staffId, serviceId, saturday);
    expect(after).toContain("10:00");
    expect(after).toContain("11:30"); // 11:30 + 25 dk <= 12:00
    expect(after).not.toContain("12:00");
    expect(after).not.toContain("13:00"); // mesai kisaldi, listeden dustu

    // Pazartesiyi tamamen kapat -> o gun musait saat kalmaz
    const monday = ymd(futureWeekday(1, 15));
    expect(await slotsFor(staffId, serviceId, monday)).not.toHaveLength(0);
    await putJson(
      "/api/admin/working-hours",
      { staffId, weekday: 1, closed: true },
      cookie
    );
    expect(await slotsFor(staffId, serviceId, monday)).toHaveLength(0);
  });

  test("hizmet fiyati guncellenince yeni randevular yeni fiyattan hesaplanir", async () => {
    const cookie = await adminCookie();

    const staffId = (
      await postJson(
        "/api/admin/staff",
        { name: "TEST-Fiyat Calisani", specialty: "Test" },
        cookie
      )
    ).json.staff.id as number;
    const serviceId = (
      await postJson(
        "/api/admin/services",
        { name: "TEST-Fiyat Hizmeti", durationMin: 30, priceKurus: 10000 },
        cookie
      )
    ).json.service.id as number;

    // Fiyati guncelle: 100 TL -> 200 TL
    const patched = await patchJson(
      `/api/admin/services/${serviceId}`,
      { priceKurus: 20000 },
      cookie
    );
    expect(patched.res.status).toBe(200);
    expect(patched.json.service.priceKurus).toBe(20000);

    // Yeni randevu yeni fiyati tasir
    const day = ymd(futureWeekday(2, 15)); // sali
    const created = await postJson(
      "/api/admin/appointments",
      {
        serviceId,
        staffId,
        date: day,
        time: "10:00",
        name: "Fiyat Testi",
        phone: uniqueTestPhone(),
      },
      cookie
    );
    expect(created.res.status).toBe(201);
    expect(created.json.appointment.service.priceKurus).toBe(20000);

    // Liste API'sinde de tutar yeni fiyattan okunur
    const list = await getJson(
      `/api/admin/appointments?from=${day}&to=${day}&staff=${staffId}`,
      cookie
    );
    expect(list.res.status).toBe(200);
    const row = list.json.items.find(
      (i: { id: number }) => i.id === created.json.appointment.id
    );
    expect(row.service.priceKurus).toBe(20000);
  });
});
