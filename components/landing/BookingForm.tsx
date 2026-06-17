"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import SectionHeading from "./SectionHeading";

interface ServiceItem {
  id: number;
  name: string;
  durationMin: number;
}
interface StaffItem {
  id: number;
  name: string;
  specialty: string;
}

const inputCls =
  "w-full bg-ink border border-cream/20 text-cream placeholder:text-cream/40 px-4 py-3 rounded-sm focus:border-gold focus:outline-none transition-colors duration-200";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Sistemin kalbi: hizmet -> calisan -> tarih -> yalnizca MUSAIT saatler ->
// ad + telefon -> istek birak (PENDING). Geri bildirim toast.promise ile.
export default function BookingForm({
  services,
  staff,
}: {
  services: ServiceItem[];
  staff: StaffItem[];
}) {
  const [serviceId, setServiceId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const ready = serviceId && staffId && date;

  const loadSlots = useCallback(async () => {
    if (!serviceId || !staffId || !date) {
      setSlots([]);
      return;
    }
    setSlotsLoading(true);
    setTime("");
    try {
      const res = await fetch(
        `/api/availability?staff=${staffId}&service=${serviceId}&date=${date}`
      );
      const json = await res.json();
      setSlots(res.ok ? (json.slots ?? []) : []);
      if (!res.ok) toast.error(json.error ?? "Müsait saatler alınamadı.");
    } catch {
      setSlots([]);
      toast.error("Müsait saatler alınamadı. Lütfen tekrar deneyin.");
    } finally {
      setSlotsLoading(false);
    }
  }, [serviceId, staffId, date]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!time) {
      toast.warning("Lütfen müsait saatlerden birini seç.");
      return;
    }
    if (name.trim().length < 2 || phone.replace(/\D/g, "").length < 10) {
      toast.warning("Adını ve geçerli bir telefon numarası girmen gerekiyor.");
      return;
    }

    // Islem ani geri bildirimi: gonderim suresince yukleniyor toast'i,
    // bitince ayni toast basariya ya da hataya donusur; buton kilitlenir.
    setSubmitting(true);
    const request = fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId: Number(serviceId),
        staffId: Number(staffId),
        date,
        time,
        name: name.trim(),
        phone,
      }),
    }).then(async (res) => {
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "İstek gönderilemedi.");
      return json;
    });

    toast.promise(request, {
      loading: "Gönderiliyor...",
      success: (json: { message?: string }) =>
        json.message ?? "Randevu isteğin alındı; salon onaylayınca kesinleşecek.",
      error: (err: Error) => err.message,
    });

    request
      .then(() => {
        setTime("");
        setName("");
        setPhone("");
        loadSlots();
      })
      .catch(() => {
        // Cakisan saat secilmis olabilir; listeyi tazele
        loadSlots();
      })
      .finally(() => setSubmitting(false));
  }

  return (
    <section id="randevu" className="scroll-mt-24 bg-ink py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          label="Online Randevu"
          title="Randevu Al"
          subtitle="Sana uyan saati seç, isteğini bırak; salon onaylayınca randevun kesinleşsin."
        />

        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto bg-ink-2 border border-gold/20 rounded-sm p-8 md:p-10 flex flex-col gap-6"
        >
          <div className="grid md:grid-cols-2 gap-6">
            <label className="flex flex-col gap-2">
              <span className="text-sm uppercase tracking-widest text-cream/60">
                Hizmet
              </span>
              <select
                required
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className={inputCls}
              >
                <option value="" disabled>
                  Hizmet seç
                </option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.durationMin} dk)
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm uppercase tracking-widest text-cream/60">
                Usta
              </span>
              <select
                required
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className={inputCls}
              >
                <option value="" disabled>
                  Usta seç
                </option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-sm uppercase tracking-widest text-cream/60">
              Tarih
            </span>
            <input
              required
              type="date"
              min={todayStr()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${inputCls} [color-scheme:dark]`}
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-sm uppercase tracking-widest text-cream/60">
              Müsait Saatler
            </span>
            {!ready ? (
              <p className="text-cream/40 text-sm py-2">
                Saatleri görmek için hizmet, usta ve tarih seç.
              </p>
            ) : slotsLoading ? (
              <p className="text-cream/40 text-sm py-2">Saatler yükleniyor...</p>
            ) : slots.length === 0 ? (
              <p className="text-cream/40 text-sm py-2">
                Bu gün için müsait saat kalmamış. Başka bir gün dene.
              </p>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {slots.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTime(s)}
                    className={`py-2.5 text-sm rounded-sm border transition-colors duration-150 tabular-nums ${
                      time === s
                        ? "bg-gold text-ink border-gold font-semibold"
                        : "border-cream/20 text-cream/80 hover:border-gold hover:text-gold"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <label className="flex flex-col gap-2">
              <span className="text-sm uppercase tracking-widest text-cream/60">
                Ad Soyad
              </span>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Adın Soyadın"
                className={inputCls}
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm uppercase tracking-widest text-cream/60">
                Telefon
              </span>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05xx xxx xx xx"
                className={inputCls}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-gold text-ink text-sm font-semibold uppercase tracking-widest px-8 py-4 rounded-sm hover:bg-gold/90 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {submitting ? "Gönderiliyor..." : "Randevu İsteği Bırak"}
          </button>
          <p className="text-cream/40 text-xs text-center">
            İsteğin salona düşer; onaylanınca randevun kesinleşir.
          </p>
        </form>
      </div>
    </section>
  );
}
