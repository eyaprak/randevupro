"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

// Iptal butonu iki asamalidir (tarayici confirm() YASAK): ilk tik onay ister,
// ikinci tik iptali gonderir. Iptal edilen slot yeniden musait olur.
export default function CancelButton({ id }: { id: number }) {
  const router = useRouter();
  const [arming, setArming] = useState(false);
  const [busy, setBusy] = useState(false);

  function cancel() {
    if (!arming) {
      setArming(true);
      setTimeout(() => setArming(false), 3000);
      return;
    }
    setBusy(true);
    const p = fetch(`/api/admin/appointments/${id}/cancel`, { method: "POST" }).then(
      async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error ?? "İptal edilemedi.");
        return json;
      }
    );
    toast.promise(p, {
      loading: "İptal ediliyor...",
      success: "Randevu iptal edildi; saat yeniden müsait.",
      error: (e: Error) => e.message,
    });
    p.then(() => router.refresh()).catch(() => {}).finally(() => {
      setBusy(false);
      setArming(false);
    });
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={cancel}
      className={`text-xs font-medium px-3 py-1.5 rounded-sm border transition-colors duration-150 disabled:opacity-50 whitespace-nowrap ${
        arming
          ? "border-red-800 bg-red-800 text-white"
          : "border-[#d8d3c8] text-coal/60 hover:border-red-800 hover:text-red-800"
      }`}
    >
      {arming ? "Emin misin?" : "İptal"}
    </button>
  );
}
