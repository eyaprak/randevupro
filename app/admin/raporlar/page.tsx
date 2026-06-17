import { isAdmin } from "@/lib/auth";
import { formatTL } from "@/lib/format";
import { getReportData } from "@/lib/reports";

export const dynamic = "force-dynamic";

// Uc gorsel blok, hepsi gercek veriden; grafikler kutuphanesiz (basit SVG/div).
export default async function ReportsPage() {
  if (!(await isAdmin())) return null;

  const data = await getReportData();
  const maxMonth = Math.max(1, ...data.monthlyRevenue.map((m) => m.totalKurus));

  // SVG cubuk grafigi olculeri
  const W = 640;
  const H = 240;
  const PAD = 16;
  const chartH = H - 56;
  const barW = 56;
  const gap = (W - PAD * 2 - barW * 6) / 5;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">
      <div>
        <h1 className="font-display text-3xl">Raporlar</h1>
        <p className="text-sm text-coal/60 mt-1">
          Tüm hesaplar gerçek randevu verisinden; ciroya yalnızca tamamlanmış ve
          onaylı randevular sayılır.
        </p>
      </div>

      {/* 1) Son 6 ayin ciro grafigi — kutuphanesiz SVG cubuklar */}
      <section className="bg-white border border-[#e5e1d8] rounded-md p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="font-display text-xl">Son 6 Ayın Cirosu</h2>
          <p className="text-sm text-coal/60">
            Toplam ciro (tüm zamanlar):{" "}
            <span className="font-semibold text-coal tabular-nums">
              {formatTL(data.totalRevenueKurus)}
            </span>
          </p>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Son 6 ayın aylık ciro çubuk grafiği"
          className="w-full max-w-3xl"
        >
          <line
            x1={PAD} y1={H - 40} x2={W - PAD} y2={H - 40}
            stroke="#d8d3c8" strokeWidth="1"
          />
          {data.monthlyRevenue.map((m, i) => {
            const h = Math.round((m.totalKurus / maxMonth) * (chartH - 30));
            const x = PAD + i * (barW + gap);
            const y = H - 40 - h;
            return (
              <g key={m.key}>
                <rect x={x} y={y} width={barW} height={h} fill="#c8a24b" rx="2" />
                <text
                  x={x + barW / 2} y={y - 8} textAnchor="middle"
                  fontSize="13" fill="#1c1b1a" fontWeight="600"
                >
                  {formatTL(m.totalKurus)}
                </text>
                <text
                  x={x + barW / 2} y={H - 20} textAnchor="middle"
                  fontSize="13" fill="#6b6760"
                >
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
      </section>

      {/* 2) Hizmet dagilimi — yuzde cubuklari */}
      <section className="bg-white border border-[#e5e1d8] rounded-md p-6">
        <h2 className="font-display text-xl mb-4">Hizmet Dağılımı</h2>
        <div className="flex flex-col gap-4 max-w-3xl">
          {data.serviceDistribution.map((s) => (
            <div key={s.serviceId}>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="font-medium">{s.name}</span>
                <span className="text-coal/60 tabular-nums">
                  {s.count} randevu · %{s.percent}
                </span>
              </div>
              <div className="h-2.5 bg-paper-2 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-gold"
                  style={{ width: `${s.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3) Calisan basina doluluk — bu haftaki dolu dk / mesai dk */}
      <section className="bg-white border border-[#e5e1d8] rounded-md p-6">
        <h2 className="font-display text-xl mb-1">Çalışan Doluluk Oranı</h2>
        <p className="text-sm text-coal/60 mb-4">
          Bu haftanın dolu dakikaları / haftalık mesai dakikası
        </p>
        <div className="flex flex-col gap-4 max-w-3xl">
          {data.staffUtilization.map((u) => (
            <div key={u.staffId}>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="font-medium">{u.name}</span>
                <span className="text-coal/60 tabular-nums">
                  {u.busyMin} / {u.workMin} dk · %{u.percent}
                </span>
              </div>
              <div className="h-2.5 bg-paper-2 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-gold"
                  style={{ width: `${Math.min(100, u.percent)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
