"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export interface PendingItem {
  id: number;
  customer: string;
  phone: string;
  service: string;
  staffName: string;
  when: string;
  price: string;
}

// Bekleyen istekler kutusu: Onayla / Reddet. Onay aninda cakisma ve mesai
// sunucuda TEKRAR kontrol edilir; cakisma ciktiysa Turkce hata toast'i gelir.
export default function PendingRequests({ items }: { items: PendingItem[] }) {
  const router = useRouter();
  const [actingId, setActingId] = useState<number | null>(null);

  function act(id: number, action: "approve" | "reject") {
    setActingId(id);
    const request = fetch(`/api/admin/appointments/${id}/${action}`, {
      method: "POST",
    }).then(async (res) => {
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "İşlem tamamlanamadı.");
      return json;
    });

    toast.promise(request, {
      loading: action === "approve" ? "Onaylanıyor..." : "Reddediliyor...",
      success:
        action === "approve"
          ? "Randevu onaylandı ve takvime işlendi."
          : "İstek reddedildi.",
      error: (err: Error) => err.message,
    });

    request
      .then(() => router.refresh())
      .catch(() => router.refresh())
      .finally(() => setActingId(null));
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-coal/50 py-6 text-center">
        Bekleyen istek yok. Yeni istekler burada görünecek.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-[#eee9df]">
      {items.map((it) => (
        <li
          key={it.id}
          className="py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="font-medium">
              {it.customer}
              <span className="text-coal/40 font-normal text-sm ml-2 tabular-nums">
                {it.phone}
              </span>
            </p>
            <p className="text-sm text-coal/60 mt-0.5">
              {it.service} · {it.staffName} ·{" "}
              <span className="tabular-nums">{it.when}</span> ·{" "}
              <span className="tabular-nums">{it.price}</span>
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              disabled={actingId === it.id}
              onClick={() => act(it.id, "approve")}
              className="bg-green-700 text-white text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-sm hover:bg-green-800 transition-colors duration-150 disabled:opacity-50"
            >
              Onayla
            </button>
            <button
              type="button"
              disabled={actingId === it.id}
              onClick={() => act(it.id, "reject")}
              className="border border-[#d8d3c8] text-coal/70 text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-sm hover:border-red-800 hover:text-red-800 transition-colors duration-150 disabled:opacity-50"
            >
              Reddet
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
