import { describe, expect, test } from "vitest";
import { BASE } from "./helpers";

describe("Landing (/) — kriter 4, 14, 15", () => {
  test("200 doner; en az 3 hizmet adi VE 1 yorum metni HTML'de gecer (DB'den)", async () => {
    const res = await fetch(`${BASE}/`);
    expect(res.status).toBe(200);
    const html = await res.text();
    // Seed'deki hizmet adlari (statik metin degil, veritabanindan)
    expect(html).toContain("Saç Kesimi");
    expect(html).toContain("Sakal Tıraşı");
    expect(html).toContain("Çocuk Tıraşı");
    // Seed'deki yorum metninden bir parca
    expect(html).toContain("makasıyla sanat yapıyor");
  });

  test("gezinme cubugu: bes bolum linki ve Randevu Al butonu HTML'dedir", async () => {
    const html = await (await fetch(`${BASE}/`)).text();
    for (const anchor of ["#fiyatlar", "#galeri", "#ekip", "#yorumlar", "#iletisim", "#randevu"]) {
      expect(html).toContain(`href="${anchor}"`);
    }
    expect(html).toContain("Randevu Al");
  });

  test("gorseller SADECE yerelden servis edilir; pexels hotlink'i yoktur", async () => {
    const html = await (await fetch(`${BASE}/`)).text();
    expect(html).not.toContain("images.pexels.com");
    // Yerel galeri ve portre dosyalari sayfada kullanilir
    expect(html).toContain("gallery-1.jpg");
    expect(html).toContain("staff-1.jpg");
  });
});
