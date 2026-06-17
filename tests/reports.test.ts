import { AppointmentStatus } from "@prisma/client";
import { readFileSync } from "fs";
import { describe, expect, test } from "vitest";
import { adminCookie, BASE, getJson, prisma } from "./helpers";

const REVENUE_STATUSES = [AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED];

describe("Raporlar gercek veriden — kriter 18", () => {
  test("ciro toplami = tamamlandi + onayli randevularin fiyat toplami (DB ile birebir)", async () => {
    const cookie = await adminCookie();
    const { res, json } = await getJson("/api/admin/reports", cookie);
    expect(res.status).toBe(200);

    // Ayni hesabi dogrudan veritabanindan yap
    const rows = await prisma.appointment.findMany({
      where: { status: { in: REVENUE_STATUSES } },
      select: { service: { select: { priceKurus: true } } },
    });
    const expected = rows.reduce((s, r) => s + r.service.priceKurus, 0);

    expect(json.totalRevenueKurus).toBe(expected);
    expect(expected).toBeGreaterThan(0); // seed'de 400 tamamlandi + 35 onayli var

    // Aylik kirilim da ayni statulerle tutarli: 6 ay doner
    expect(json.monthlyRevenue).toHaveLength(6);
  });

  test("doluluk orani = bu haftaki dolu dakika / haftalik mesai dakikasi", async () => {
    const cookie = await adminCookie();
    const { json } = await getJson("/api/admin/reports", cookie);

    const staffList = await prisma.staff.findMany({
      include: { workingHours: true },
    });

    for (const u of json.staffUtilization) {
      const st = staffList.find((s) => s.id === u.staffId)!;
      const workMin = st.workingHours.reduce(
        (s, w) => s + (w.endMin - w.startMin),
        0
      );
      // Mesai dakikasi DB ile birebir; yuzde = dolu / mesai
      expect(u.workMin).toBe(workMin);
      expect(u.percent).toBe(
        workMin > 0 ? Math.round((u.busyMin / workMin) * 100) : 0
      );
    }
  });

  test("/admin/raporlar 200 doner, SVG grafik HTML'dedir, harici grafik kutuphanesi YOKTUR", async () => {
    const cookie = await adminCookie();
    const res = await fetch(`${BASE}/admin/raporlar`, { headers: { cookie } });
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("<svg");
    expect(html).toContain("Son 6 Ayın Cirosu");

    // Grafikler kutuphanesiz: package.json'da grafik kutuphanesi yok
    const pkg = JSON.parse(readFileSync("package.json", "utf-8"));
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    for (const banned of ["recharts", "chart.js", "echarts", "d3", "victory", "nivo"]) {
      expect(deps).not.toContain(banned);
    }
  });
});
