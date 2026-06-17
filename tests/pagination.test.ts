import { describe, expect, test } from "vitest";
import { adminCookie, BASE, getJson, prisma, TEST_PHONE_PREFIX } from "./helpers";

describe("Sayfalama, arama ve sunucu tarafli sorgular — kriter 19", () => {
  test("(a) randevular: 20 kayit/sayfa, 2. sayfa FARKLI kayitlar, toplam 500", async () => {
    const cookie = await adminCookie();

    const p1 = await getJson("/api/admin/appointments?page=1", cookie);
    const p2 = await getJson("/api/admin/appointments?page=2", cookie);
    expect(p1.res.status).toBe(200);

    expect(p1.json.items).toHaveLength(20);
    expect(p2.json.items).toHaveLength(20);
    expect(p1.json.total).toBe(500); // seed: 500 randevu

    const ids1 = new Set(p1.json.items.map((i: { id: number }) => i.id));
    for (const item of p2.json.items) {
      expect(ids1.has(item.id)).toBe(false);
    }
  });

  test("(a) musteriler: 20 kayit/sayfa, toplam 200", async () => {
    const cookie = await adminCookie();
    const p1 = await getJson("/api/admin/customers?page=1", cookie);
    const p2 = await getJson("/api/admin/customers?page=2", cookie);

    expect(p1.json.items).toHaveLength(20);
    expect(p1.json.total).toBe(200); // seed: 200 musteri

    const ids1 = new Set(p1.json.items.map((i: { id: number }) => i.id));
    for (const item of p2.json.items) {
      expect(ids1.has(item.id)).toBe(false);
    }
  });

  test("(b) arama isimle VE telefonla daraltilmis sonuc doner", async () => {
    const cookie = await adminCookie();
    const known = await prisma.customer.findFirst({
      where: { NOT: { phone: { startsWith: TEST_PHONE_PREFIX } } },
      orderBy: { id: "asc" },
    });
    expect(known).not.toBeNull();

    // Isimle kismi eslesme
    const namePart = known!.name.split(" ")[1] ?? known!.name; // soyad (ASCII-guvenli olmayabilir, encode ediyoruz)
    const byName = await getJson(
      `/api/admin/customers?q=${encodeURIComponent(namePart)}`,
      cookie
    );
    expect(byName.res.status).toBe(200);
    expect(byName.json.total).toBeGreaterThanOrEqual(1);
    expect(byName.json.total).toBeLessThan(200); // toplam listeden KUCUK
    expect(
      byName.json.items.some((c: { id: number }) => c.id === known!.id)
    ).toBe(true);

    // Telefonla kismi eslesme
    const phonePart = known!.phone.slice(4, 10);
    const byPhone = await getJson(`/api/admin/customers?q=${phonePart}`, cookie);
    expect(byPhone.json.total).toBeGreaterThanOrEqual(1);
    expect(byPhone.json.total).toBeLessThan(200);
    expect(
      byPhone.json.items.some((c: { id: number }) => c.id === known!.id)
    ).toBe(true);
  });

  test("(c) ayni URL parametreleri ayni sonucu dondurur (paylasilabilir URL)", async () => {
    const cookie = await adminCookie();

    const a = await getJson("/api/admin/appointments?page=3&durum=tamamlandi", cookie);
    const b = await getJson("/api/admin/appointments?page=3&durum=tamamlandi", cookie);
    expect(a.json.items.map((i: { id: number }) => i.id)).toEqual(
      b.json.items.map((i: { id: number }) => i.id)
    );
    expect(a.json.total).toBe(b.json.total);

    // Sayfa da ayni parametrelerle sunucuda calisir (dogrudan acilabilir URL)
    const pageRes = await fetch(`${BASE}/admin/musteriler?q=ahmet&page=1`, {
      headers: { cookie },
    });
    expect(pageRes.status).toBe(200);
    const html = await pageRes.text();
    expect(html).toContain("Toplam");
  });

  test("(d) musteri basina randevu toplami DOGRU ve satirlar arasinda FARKLI", async () => {
    const cookie = await adminCookie();

    // Bilinen bir musterinin listedeki toplami = veritabanindaki gercek sayisi
    const known = await prisma.customer.findFirst({
      where: { NOT: { phone: { startsWith: TEST_PHONE_PREFIX } } },
      orderBy: { id: "asc" },
      include: { _count: { select: { appointments: true } } },
    });
    const found = await getJson(
      `/api/admin/customers?q=${known!.phone.slice(1)}`,
      cookie
    );
    const row = found.json.items.find((c: { id: number }) => c.id === known!.id);
    expect(row).toBeDefined();
    expect(row.totalAppointments).toBe(known!._count.appointments);

    // Tekduzelik kontrolu: ilk iki sayfada farkli toplamlar gorunmeli
    const [p1, p2] = await Promise.all([
      getJson("/api/admin/customers?page=1", cookie),
      getJson("/api/admin/customers?page=2", cookie),
    ]);
    const totals = new Set(
      [...p1.json.items, ...p2.json.items].map(
        (c: { totalAppointments: number }) => c.totalAppointments
      )
    );
    expect(totals.size).toBeGreaterThan(1); // her satirda ayni sayi = hata
  });
});
