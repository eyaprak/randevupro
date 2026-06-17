import CancelButton from "@/components/admin/CancelButton";
import Pagination from "@/components/admin/Pagination";
import StatusBadge from "@/components/admin/StatusBadge";
import { isAdmin } from "@/lib/auth";
import { effectiveStatus } from "@/lib/booking";
import { formatShortDate, formatTime, formatTL } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { listAppointments } from "@/lib/queries";

export const dynamic = "force-dynamic";

const inputCls =
  "border border-[#d8d3c8] rounded-sm px-3 py-2 text-sm bg-white focus:border-gold focus:outline-none";

// Filtreler ve sayfa numarasi URL sorgu parametresi olarak SUNUCUYA gider
// (?page=2&durum=onayli gibi); ayni URL ayni sonucu dondurur.
export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!(await isAdmin())) return null;

  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  const params = {
    page: get("page"),
    from: get("from"),
    to: get("to"),
    staff: get("staff"),
    service: get("service"),
    durum: get("durum"),
  };

  const [result, staff, services] = await Promise.all([
    listAppointments({
      page: Number(params.page) || 1,
      from: params.from,
      to: params.to,
      staffId: Number(params.staff) || undefined,
      serviceId: Number(params.service) || undefined,
      status: params.durum,
    }),
    prisma.staff.findMany({ orderBy: { id: "asc" } }),
    prisma.service.findMany({ orderBy: { id: "asc" } }),
  ]);

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      <h1 className="font-display text-3xl">Randevular</h1>

      {/* Filtre cubugu — native GET formu: filtreler sunucuda calisir */}
      <form
        method="get"
        className="bg-white border border-[#e5e1d8] rounded-md p-4 flex flex-wrap items-end gap-3"
      >
        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-widest text-coal/50">Başlangıç</span>
          <input type="date" name="from" defaultValue={params.from} className={inputCls} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-widest text-coal/50">Bitiş</span>
          <input type="date" name="to" defaultValue={params.to} className={inputCls} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-widest text-coal/50">Usta</span>
          <select name="staff" defaultValue={params.staff ?? ""} className={inputCls}>
            <option value="">Tümü</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-widest text-coal/50">Hizmet</span>
          <select name="service" defaultValue={params.service ?? ""} className={inputCls}>
            <option value="">Tümü</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-widest text-coal/50">Durum</span>
          <select name="durum" defaultValue={params.durum ?? ""} className={inputCls}>
            <option value="">Tümü</option>
            <option value="beklemede">Beklemede</option>
            <option value="onayli">Onaylı</option>
            <option value="tamamlandi">Tamamlandı</option>
            <option value="iptal">İptal</option>
          </select>
        </label>
        <button
          type="submit"
          className="bg-coal text-paper text-sm font-semibold uppercase tracking-wider px-5 py-2.5 rounded-sm hover:bg-black transition-colors duration-150"
        >
          Filtrele
        </button>
        <a
          href="/admin/randevular"
          className="text-sm text-coal/60 hover:text-coal px-2 py-2.5 transition-colors duration-150"
        >
          Temizle
        </a>
      </form>

      <div className="bg-white border border-[#e5e1d8] rounded-md overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead>
            <tr className="border-b border-[#e5e1d8] text-left text-xs uppercase tracking-wider text-coal/50">
              <th className="px-4 py-3 font-medium">Tarih</th>
              <th className="px-4 py-3 font-medium">Saat</th>
              <th className="px-4 py-3 font-medium">Müşteri</th>
              <th className="px-4 py-3 font-medium">Hizmet</th>
              <th className="px-4 py-3 font-medium">Usta</th>
              <th className="px-4 py-3 font-medium text-right">Tutar</th>
              <th className="px-4 py-3 font-medium">Durum</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ece3]">
            {result.items.map((a) => (
              <tr key={a.id} className="hover:bg-paper-2/60">
                <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                  {formatShortDate(a.startsAt)}
                </td>
                <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                  {formatTime(a.startsAt)}–{formatTime(a.endsAt)}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium">{a.customer.name}</p>
                  <p className="text-coal/50 text-xs tabular-nums">{a.customer.phone}</p>
                </td>
                <td className="px-4 py-3">{a.service.name}</td>
                <td className="px-4 py-3">{a.staff.name}</td>
                <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                  {formatTL(a.service.priceKurus)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={effectiveStatus(a)} />
                </td>
                <td className="px-4 py-3 text-right">
                  {/* Yasam dongusu: yalnizca bekleyen ve (gelecekteki) onayli
                      randevular iptal edilebilir */}
                  {["PENDING", "CONFIRMED"].includes(effectiveStatus(a)) ? (
                    <CancelButton id={a.id} />
                  ) : null}
                </td>
              </tr>
            ))}
            {result.items.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-coal/50">
                  Bu filtrelerle eşleşen randevu yok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        basePath="/admin/randevular"
        params={{
          from: params.from,
          to: params.to,
          staff: params.staff,
          service: params.service,
          durum: params.durum,
        }}
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        label="randevu"
      />
    </div>
  );
}
