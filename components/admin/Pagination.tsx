import Link from "next/link";

interface PaginationProps {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  pageSize: number;
  total: number;
  label: string;
}

function hrefFor(basePath: string, params: Record<string, string | undefined>, page: number) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

// Sunucu tarafli sayfalama: sayfa numarasi URL sorgu parametresi olarak gider,
// ayni URL ayni sonucu dondurur (paylasilabilir).
export default function Pagination({
  basePath,
  params,
  page,
  pageSize,
  total,
  label,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const linkCls =
    "px-4 py-2 text-sm border border-[#d8d3c8] rounded-sm hover:border-gold hover:text-gold transition-colors duration-150";
  const disabledCls =
    "px-4 py-2 text-sm border border-[#e5e1d8] rounded-sm text-coal/30 cursor-not-allowed";

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
      <p className="text-sm text-coal/60 tabular-nums">
        Toplam <span className="font-semibold text-coal">{total}</span> {label} ·
        Sayfa {page} / {totalPages}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={hrefFor(basePath, params, page - 1)} className={linkCls}>
            ← Önceki
          </Link>
        ) : (
          <span className={disabledCls}>← Önceki</span>
        )}
        {page < totalPages ? (
          <Link href={hrefFor(basePath, params, page + 1)} className={linkCls}>
            Sonraki →
          </Link>
        ) : (
          <span className={disabledCls}>Sonraki →</span>
        )}
      </div>
    </div>
  );
}
