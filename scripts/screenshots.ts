import "dotenv/config";
import { mkdirSync } from "fs";
import { chromium, type Browser, type Page } from "playwright";

// Faz 3 — gorsel son kontrol: TUM sayfalarin ekran goruntusu, masaustu (1440)
// ve mobil (390) genislikte, screenshots/ klasorune alinir.
const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const OUT = "screenshots";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

function futureWeekdayStr(dow: number, minDaysAhead = 14): string {
  const d = new Date();
  d.setDate(d.getDate() + minDaysAhead);
  while (d.getDay() !== dow) d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function shoot(page: Page, name: string, fullPage = true) {
  await page.waitForTimeout(700); // font/gorsel otursun
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage });
  console.log(`OK ${name}.png`);
}

async function run(browser: Browser, vp: (typeof VIEWPORTS)[number]) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    locale: "tr-TR",
  });
  const page = await ctx.newPage();

  // 1) Landing — tam sayfa. Lazy gorseller tam sayfa karesine yuklensin diye
  // once sayfa kademeli kaydirilir, tum <img>'lerin inmesi beklenir.
  await page.goto(BASE, { waitUntil: "networkidle" });
  // String olarak verilir: tsx/esbuild donusumu tarayici baglamina helper
  // sizdirmasin (__name hatasi)
  await page.evaluate(`(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const step = () => {
        y += 500;
        window.scrollTo(0, y);
        if (y < document.body.scrollHeight) setTimeout(step, 120);
        else { window.scrollTo(0, 0); resolve(); }
      };
      step();
    });
  })()`);
  await page
    .waitForFunction(
      "Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0)",
      { timeout: 20000 }
    )
    .catch(() => console.log("Uyari: bazi gorseller zamaninda yuklenmedi"));
  await page.waitForTimeout(1500); // hero videosu basliyor
  await shoot(page, `landing-${vp.name}`);

  // 2) Landing — randevu formu ACIK hali (hizmet+usta+tarih secili, saatler yuklu)
  const selects = page.locator("#randevu select");
  await selects.nth(0).selectOption({ index: 1 });
  await selects.nth(1).selectOption({ index: 1 });
  await page.locator('#randevu input[type="date"]').fill(futureWeekdayStr(3, 14));
  await page
    .locator("#randevu button", { hasText: /^\d{2}:\d{2}$/ })
    .first()
    .waitFor({ timeout: 15000 });
  await page.locator("#randevu").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.locator("#randevu").screenshot({ path: `${OUT}/landing-form-${vp.name}.png` });
  console.log(`OK landing-form-${vp.name}.png`);

  // 3) Admin giris ekrani (cerezsiz)
  await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
  await shoot(page, `admin-login-${vp.name}`);

  // 4) Giris yap -> panel ana sayfa
  await page.fill('input[type="password"]', process.env.ADMIN_PASSWORD ?? "");
  await page.click('button[type="submit"]');
  await page.waitForSelector("text=Bekleyen İstekler", { timeout: 15000 });
  await shoot(page, `admin-panel-${vp.name}`);

  // 5) Diger admin sayfalari
  const pages: Array<[string, string, string]> = [
    ["/admin/randevular", "admin-randevular", "Randevular"],
    ["/admin/musteriler", "admin-musteriler", "Müşteriler"],
    ["/admin/ayarlar", "admin-ayarlar", "Ayarlar"],
    ["/admin/raporlar", "admin-raporlar", "Raporlar"],
  ];
  for (const [path, name, heading] of pages) {
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await page.waitForSelector(`h1:has-text("${heading}")`, { timeout: 15000 });
    await shoot(page, `${name}-${vp.name}`);
  }

  await ctx.close();
}

async function main() {
  mkdirSync(OUT, { recursive: true });

  // Hero videosu H.264; acik kaynak Chromium codec icermez. Once sistem
  // Chrome'u denenir, yoksa Playwright Chromium'una dusulur.
  let browser: Browser;
  try {
    browser = await chromium.launch({ channel: "chrome" });
    console.log("Tarayici: sistem Chrome");
  } catch {
    browser = await chromium.launch();
    console.log("Tarayici: Playwright Chromium (hero videosu oynamayabilir)");
  }

  for (const vp of VIEWPORTS) {
    console.log(`--- ${vp.name} (${vp.width}px) ---`);
    await run(browser, vp);
  }

  await browser.close();
  console.log("Tum ekran goruntuleri alindi.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
