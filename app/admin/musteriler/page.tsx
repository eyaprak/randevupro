import Pagination from "@/components/admin/Pagination";
import { isAdmin } from "@/lib/auth";
import { formatShortDate } from "@/lib/format";
import { listCustomers } from "@/lib/queries";

export const dynamic = "force-dynamic";

// Arama (isim VEYA telefon, kismi eslesme) ve sayfalama SUNUCUDA calisir;
// ?q= ve ?page= URL parametreleri paylasilabilir sonuc verir.
export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!(await isAdmin())) return null;

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const page = Number(typeof sp.page === "string" ? sp.page : "") || 1;

  const result = await listCustomers({ page, q });

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      <h1 className="font-display text-3xl">Müşteriler</h1>

      <form
        method="get"
        className="bg-white border border-[#e5e1d8] rounded-md p-4 flex flex-wrap items-center gap-3"
      >
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="İsim ya da telefonla ara..."
          className="flex-1 min-w-52 border border-[#d8d3c8] rounded-sm px-4 py-2.5 text-sm bg-white focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          className="bg-coal text-paper text-sm font-semibold uppercase tracking-wider px-5 py-2.5 rounded-sm hover:bg-black transition-colors duration-150"
        >
          Ara
        </button>
        {q ? (
          <a
            href="/admin/musteriler"
            className="text-sm text-coal/60 hover:text-coal px-2 transition-colors duration-150"
          >
            Temizle
          </a>
        ) : null}
      </form>

      <div className="bg-white border border-[#e5e1d8] rounded-md overflow-x-auto">
        <table className="w-full text-sm min-w-[560px]">
          <thead>
            <tr className="border-b border-[#e5e1d8] text-left text-xs uppercase tracking-wider text-coal/50">
              <th className="px-4 py-3 font-medium">Ad Soyad</th>
              <th className="px-4 py-3 font-medium">Telefon</th>
              <th className="px-4 py-3 font-medium text-right">Toplam Randevu</th>
              <th className="px-4 py-3 font-medium text-right">Son Randevu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ece3]">
            {result.items.map((c) => (
              <tr key={c.id} className="hover:bg-paper-2/60">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 tabular-nums">{c.phone}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {c._count.appointments}
                </td>
                <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                  {c.appointments[0]
                    ? formatShortDate(c.appointments[0].startsAt)
                    : "—"}
                </td>
              </tr>
            ))}
            {result.items.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-coal/50">
                  Aramayla eşleşen müşteri bulunamadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        basePath="/admin/musteriler"
        params={{ q }}
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        label="müşteri"
      />
    </div>
  );
}
