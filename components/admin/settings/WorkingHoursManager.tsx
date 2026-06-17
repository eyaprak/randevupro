"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { WEEKDAY_NAMES_TR } from "@/lib/format";

interface HourRow {
  weekday: number;
  start: string; // "09:00"
  end: string;
}

interface StaffHours {
  id: number;
  name: string;
  hours: HourRow[];
}

const inputCls =
  "border border-[#d8d3c8] rounded-sm px-2 py-1.5 text-sm bg-white focus:border-gold focus:outline-none";

// Gunler pazartesiden baslar
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

function DayRow({ staffId, weekday, initial }: { staffId: number; weekday: number; initial?: HourRow }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(Boolean(initial));
  const [start, setStart] = useState(initial?.start ?? "09:00");
  const [end, setEnd] = useState(initial?.end ?? "18:00");

  function save() {
    setBusy(true);
    const body = open
      ? { staffId, weekday, start, end }
      : { staffId, weekday, closed: true };
    const p = fetch("/api/admin/working-hours", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async (res) => {
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Mesai kaydedilemedi.");
      return json;
    });
    toast.promise(p, {
      loading: "Kaydediliyor...",
      success: open
        ? "Mesai güncellendi; müsaitlik hesabına anında yansıdı."
        : "Gün kapalı olarak işaretlendi.",
      error: (e: Error) => e.message,
    });
    p.then(() => router.refresh()).catch(() => {}).finally(() => setBusy(false));
  }

  return (
    <div className="flex flex-wrap items-center gap-2 py-1.5">
      <span className="w-20 text-sm shrink-0">{WEEKDAY_NAMES_TR[weekday]}</span>
      <label className="flex items-center gap-1.5 text-sm text-coal/70">
        <input
          type="checkbox"
          checked={open}
          onChange={(e) => setOpen(e.target.checked)}
          className="accent-[#c8a24b]"
        />
        Açık
      </label>
      <input
        type="time" value={start} disabled={!open}
        onChange={(e) => setStart(e.target.value)}
        className={`${inputCls} disabled:opacity-40`}
      />
      <span className="text-coal/40">–</span>
      <input
        type="time" value={end} disabled={!open}
        onChange={(e) => setEnd(e.target.value)}
        className={`${inputCls} disabled:opacity-40`}
      />
      <button
        type="button" disabled={busy} onClick={save}
        className="text-xs border border-[#d8d3c8] px-3 py-1.5 rounded-sm hover:border-gold hover:text-gold transition-colors duration-150 disabled:opacity-50"
      >
        Kaydet
      </button>
    </div>
  );
}

// Calisan basina mesai saatleri (gun, baslangic, bitis). Her degisiklik
// musaitlik hesabina ANINDA yansir: mesai kisalirsa o saatler musait
// listesinden duser.
export default function WorkingHoursManager({ staff }: { staff: StaffHours[] }) {
  return (
    <section className="bg-white border border-[#e5e1d8] rounded-md p-6">
      <h2 className="font-display text-xl mb-1">Mesai Saatleri</h2>
      <p className="text-sm text-coal/60 mb-4">
        Değişiklikler randevu formundaki müsait saatlere anında yansır.
      </p>

      {/* Genis satirlar tasmasin diye en fazla iki sutun */}
      <div className="grid lg:grid-cols-2 gap-6">
        {staff.map((st) => (
          <div key={st.id} className="border border-[#eee9df] rounded-md p-4 min-w-0">
            <p className="font-medium mb-2">{st.name}</p>
            {DAY_ORDER.map((d) => (
              <DayRow
                key={`${st.id}-${d}`}
                staffId={st.id}
                weekday={d}
                initial={st.hours.find((h) => h.weekday === d)}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
