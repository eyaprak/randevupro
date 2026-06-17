interface CalendarEntry {
  staffId: number;
  day: number; // 0..5 (pazartesi..cumartesi)
  time: string;
  customer: string;
  service: string;
}

interface WeekCalendarProps {
  staff: { id: number; name: string }[];
  dayLabels: string[]; // ["Pzt 9 Haz", ...] 6 adet
  entries: CalendarEntry[];
}

// Haftalik takvim: satirlar calisanlar, sutunlar gunler; SADECE onayli
// randevular gosterilir (musteri + hizmet + saat karti).
export default function WeekCalendar({ staff, dayLabels, entries }: WeekCalendarProps) {
  return (
    <div className="overflow-x-auto">
      <div
        className="grid min-w-[900px]"
        style={{ gridTemplateColumns: `140px repeat(${dayLabels.length}, 1fr)` }}
      >
        <div className="border-b border-[#e5e1d8] px-3 py-2" />
        {dayLabels.map((d) => (
          <div
            key={d}
            className="border-b border-l border-[#e5e1d8] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-coal/60"
          >
            {d}
          </div>
        ))}

        {staff.map((st) => (
          <div key={st.id} className="contents">
            <div className="border-b border-[#eee9df] px-3 py-3 text-sm font-medium">
              {st.name}
            </div>
            {dayLabels.map((_, dayIdx) => {
              const cell = entries
                .filter((e) => e.staffId === st.id && e.day === dayIdx)
                .sort((a, b) => a.time.localeCompare(b.time));
              return (
                <div
                  key={dayIdx}
                  className="border-b border-l border-[#eee9df] px-2 py-2 min-h-16 flex flex-col gap-1.5"
                >
                  {cell.map((e, i) => (
                    <div
                      key={i}
                      className="bg-paper-2 border-l-2 border-gold rounded-sm px-2 py-1.5 text-xs leading-snug"
                    >
                      <p className="font-semibold tabular-nums">
                        {e.time} · {e.customer}
                      </p>
                      <p className="text-coal/60 mt-0.5">{e.service}</p>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
