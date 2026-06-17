"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface Option {
  id: number;
  name: string;
}

const inputCls =
  "w-full border border-[#d8d3c8] rounded-sm px-3 py-2.5 text-sm focus:border-gold focus:outline-none transition-colors duration-150 bg-white";

// Panelden hizli randevu: dogrudan ONAYLI kaydedilir (kaynak ADMIN) ama
// cakisma ve mesai kurallari sunucuda yine uygulanir (cakisirsa 409 + toast).
export default function NewAppointmentForm({
  services,
  staff,
}: {
  services: Option[];
  staff: Option[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    serviceId: "",
    staffId: "",
    date: "",
    time: "",
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    const request = fetch("/api/admin/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        phone: form.phone,
        serviceId: Number(form.serviceId),
        staffId: Number(form.staffId),
        date: form.date,
        time: form.time,
      }),
    }).then(async (res) => {
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Randevu oluşturulamadı.");
      return json;
    });

    toast.promise(request, {
      loading: "Randevu oluşturuluyor...",
      success: "Randevu oluşturuldu ve takvime işlendi.",
      error: (err: Error) => err.message,
    });

    request
      .then(() => {
        setForm({ name: "", phone: "", serviceId: "", staffId: "", date: "", time: "" });
        setOpen(false);
        router.refresh();
      })
      .catch(() => {})
      .finally(() => setSubmitting(false));
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="bg-coal text-paper text-sm font-semibold uppercase tracking-wider px-5 py-2.5 rounded-sm hover:bg-black transition-colors duration-150"
      >
        {open ? "Formu Kapat" : "+ Yeni Randevu"}
      </button>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 bg-white border border-[#e5e1d8] rounded-md p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-widest text-coal/60">Müşteri Adı</span>
            <input required type="text" value={form.name} onChange={set("name")} className={inputCls} placeholder="Ad Soyad" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-widest text-coal/60">Telefon</span>
            <input required type="tel" value={form.phone} onChange={set("phone")} className={inputCls} placeholder="05xx xxx xx xx" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-widest text-coal/60">Hizmet</span>
            <select required value={form.serviceId} onChange={set("serviceId")} className={inputCls}>
              <option value="" disabled>Hizmet seç</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-widest text-coal/60">Usta</span>
            <select required value={form.staffId} onChange={set("staffId")} className={inputCls}>
              <option value="" disabled>Usta seç</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-widest text-coal/60">Tarih</span>
            <input required type="date" value={form.date} onChange={set("date")} className={inputCls} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-widest text-coal/60">Saat</span>
            <input required type="time" step={1800} value={form.time} onChange={set("time")} className={inputCls} />
          </label>

          <div className="sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={submitting}
              className="bg-green-700 text-white text-sm font-semibold uppercase tracking-wider px-6 py-3 rounded-sm hover:bg-green-800 transition-colors duration-150 disabled:opacity-50"
            >
              {submitting ? "Oluşturuluyor..." : "Randevuyu Oluştur (Onaylı)"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
