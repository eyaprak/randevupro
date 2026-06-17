"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface ServiceRow {
  id: number;
  name: string;
  durationMin: number;
  priceKurus: number;
}

const inputCls =
  "border border-[#d8d3c8] rounded-sm px-3 py-2 text-sm bg-white focus:border-gold focus:outline-none";

function useApiAction(router: ReturnType<typeof useRouter>) {
  const [busy, setBusy] = useState(false);
  function run(promise: Promise<unknown>, loading: string, success: string) {
    setBusy(true);
    toast.promise(promise, { loading, success, error: (e: Error) => e.message });
    promise
      .then(() => router.refresh())
      .catch(() => {})
      .finally(() => setBusy(false));
  }
  return { busy, run };
}

async function send(url: string, method: string, body: unknown) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "İşlem tamamlanamadı.");
  return json;
}

function EditRow({ service }: { service: ServiceRow }) {
  const router = useRouter();
  const { busy, run } = useApiAction(router);
  const [name, setName] = useState(service.name);
  const [duration, setDuration] = useState(String(service.durationMin));
  const [priceTL, setPriceTL] = useState(String(service.priceKurus / 100));

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <input
        value={name} onChange={(e) => setName(e.target.value)}
        className={`${inputCls} flex-1 min-w-44`}
      />
      <input
        type="number" min={5} max={480} value={duration}
        onChange={(e) => setDuration(e.target.value)}
        className={`${inputCls} w-20`} title="Süre (dk)"
      />
      <input
        type="number" min={1} value={priceTL}
        onChange={(e) => setPriceTL(e.target.value)}
        className={`${inputCls} w-24`} title="Fiyat (₺)"
      />
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          run(
            send(`/api/admin/services/${service.id}`, "PATCH", {
              name,
              durationMin: Number(duration),
              priceKurus: Math.round(Number(priceTL) * 100),
            }),
            "Kaydediliyor...",
            "Hizmet güncellendi; fiyat listesine anında yansıdı."
          )
        }
        className="text-sm border border-[#d8d3c8] px-4 py-2 rounded-sm hover:border-gold hover:text-gold transition-colors duration-150 disabled:opacity-50"
      >
        Kaydet
      </button>
    </div>
  );
}

// Hizmet ekle/duzenle (ad, sure, fiyat) — degisiklikler landing fiyat
// listesine ve yeni randevu hesaplarina ANINDA yansir.
export default function ServicesManager({ services }: { services: ServiceRow[] }) {
  const router = useRouter();
  const { busy, run } = useApiAction(router);
  const [name, setName] = useState("");
  const [duration, setDuration] = useState("30");
  const [priceTL, setPriceTL] = useState("");

  return (
    <section className="bg-white border border-[#e5e1d8] rounded-md p-6">
      <h2 className="font-display text-xl mb-1">Hizmetler</h2>
      <p className="text-sm text-coal/60 mb-4">Ad · süre (dk) · fiyat (₺)</p>

      <div className="flex flex-col gap-2">
        {services.map((s) => (
          <EditRow key={s.id} service={s} />
        ))}
      </div>

      <div className="border-t border-[#eee9df] mt-5 pt-5">
        <p className="text-xs uppercase tracking-widest text-coal/50 mb-3">
          Yeni Hizmet Ekle
        </p>
        <div className="flex flex-wrap gap-2 items-center">
          <input
            placeholder="Hizmet adı" value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${inputCls} flex-1 min-w-44`}
          />
          <input
            type="number" min={5} max={480} value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className={`${inputCls} w-20`}
          />
          <input
            type="number" min={1} placeholder="₺" value={priceTL}
            onChange={(e) => setPriceTL(e.target.value)}
            className={`${inputCls} w-24`}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              run(
                send("/api/admin/services", "POST", {
                  name,
                  durationMin: Number(duration),
                  priceKurus: Math.round(Number(priceTL) * 100),
                }).then((j) => {
                  setName("");
                  setPriceTL("");
                  return j;
                }),
                "Ekleniyor...",
                "Yeni hizmet eklendi; fiyat listesinde görünür."
              )
            }
            className="bg-coal text-paper text-sm font-semibold px-4 py-2 rounded-sm hover:bg-black transition-colors duration-150 disabled:opacity-50"
          >
            Ekle
          </button>
        </div>
      </div>
    </section>
  );
}
