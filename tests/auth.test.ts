import { describe, expect, test } from "vitest";
import { adminCookie, BASE, getJson, postJson } from "./helpers";

describe("Admin korumasi — kriter 9", () => {
  test("cerezsiz admin API istegi 401 doner", async () => {
    const { res } = await getJson("/api/admin/appointments");
    expect(res.status).toBe(401);
  });

  test("yanlis sifre ile giris 401 doner", async () => {
    const { res } = await postJson("/api/admin/login", { password: "yanlis-sifre" });
    expect(res.status).toBe(401);
  });

  test("dogru sifre ile giris 200 + httpOnly oturum cerezi doner", async () => {
    const res = await fetch(`${BASE}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
    });
    expect(res.status).toBe(200);
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("rp_admin=");
    expect(setCookie.toLowerCase()).toContain("httponly");
  });

  test("gecerli cerezle admin API'si 200 doner", async () => {
    const cookie = await adminCookie();
    const { res, json } = await getJson("/api/admin/appointments", cookie);
    expect(res.status).toBe(200);
    expect(typeof json.total).toBe("number");
  });

  test("girissiz /admin yalnizca giris ekranini, girisli /admin paneli gosterir", async () => {
    // Girissiz: giris formu gorunur, panel icerigi gorunmez
    const anon = await (await fetch(`${BASE}/admin`)).text();
    expect(anon).toContain("Giriş Yap");
    expect(anon).not.toContain("Bekleyen İstekler");

    // Girisli: panel acilir
    const cookie = await adminCookie();
    const authed = await (
      await fetch(`${BASE}/admin`, { headers: { cookie } })
    ).text();
    expect(authed).toContain("Bekleyen İstekler");
    expect(authed).toContain("Haftalık Takvim");
  });
});
