import { NextResponse } from "next/server";
import { isAdmin, unauthorized } from "@/lib/auth";
import { getReportData } from "@/lib/reports";

// GET /api/admin/reports — raporlar sayfasiyla AYNI hesap fonksiyonunu kullanir;
// testler ciro/doluluk hesaplarini bu uc uzerinden dogrular.
export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return NextResponse.json(await getReportData());
}
