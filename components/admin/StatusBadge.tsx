import { STATUS_LABELS_TR } from "@/lib/format";

// Durum rozetleri: beklemede kehribar, onayli yesil, iptal gri,
// tamamlandi mavi-gri; hepsi pastel ton + koyu metin.
const STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-green-100 text-green-900",
  CANCELLED: "bg-gray-200 text-gray-700",
  COMPLETED: "bg-slate-200 text-slate-800",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block text-xs font-medium px-2.5 py-1 rounded-sm whitespace-nowrap ${STYLES[status] ?? "bg-gray-100 text-gray-700"}`}
    >
      {STATUS_LABELS_TR[status] ?? status}
    </span>
  );
}
