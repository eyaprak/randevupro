import { minutesToHHMM, WEEKDAY_NAMES_TR } from "@/lib/format";
import SectionHeading from "./SectionHeading";

interface WorkingHourItem {
  weekday: number;
  startMin: number;
  endMin: number;
}

const PHONE_DISPLAY = "0216 345 67 89";
const PHONE_TEL = "+902163456789";
const WHATSAPP = "905323456789";
const ADDRESS = "Caferağa Mah. Moda Cad. No: 112/A, Kadıköy / İstanbul";

// Haftalik calisma saatleri tablosu veritabanindaki mesai kayitlarindan gelir
export default function Contact({ workingHours }: { workingHours: WorkingHourItem[] }) {
  const byDay = new Map(workingHours.map((w) => [w.weekday, w]));
  // Pazartesi'den pazara
  const days = [1, 2, 3, 4, 5, 6, 0];

  return (
    <section id="iletisim" className="scroll-mt-24 bg-ink-2 py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          label="İletişim"
          title="Bize Ulaşın"
          subtitle="Sorun, danışın ya da WhatsApp randevu hattından yazın."
        />

        <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
          <div className="flex flex-col gap-7">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-gold mb-3">Adres</p>
              <p className="text-cream/80 leading-relaxed">{ADDRESS}</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-gold mb-3">Telefon</p>
              <a
                href={`tel:${PHONE_TEL}`}
                className="text-cream/80 hover:text-gold transition-colors duration-200 tabular-nums"
              >
                {PHONE_DISPLAY}
              </a>
            </div>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-gold text-ink text-sm font-semibold uppercase tracking-widest px-6 py-4 rounded-sm hover:bg-gold/90 transition-colors duration-200 self-start"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.66 15L2 22l5.13-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.04.77.8-2.96-.2-.31A8.2 8.2 0 1 1 12 20.2zm4.5-6.13c-.25-.13-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.77.96-.14.16-.29.18-.53.06a6.7 6.7 0 0 1-3.35-2.93c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.42-.55-.43h-.47c-.16 0-.43.06-.65.3-.22.25-.86.84-.86 2.05 0 1.2.88 2.37 1 2.53.12.16 1.73 2.64 4.2 3.7.59.26 1.05.41 1.4.52.6.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.28z" />
              </svg>
              WhatsApp Randevu Hattı
            </a>
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-gold mb-3">
              Çalışma Saatleri
            </p>
            <table className="w-full text-sm">
              <tbody>
                {days.map((d) => {
                  const wh = byDay.get(d);
                  return (
                    <tr key={d} className="border-b border-cream/10">
                      <td className="py-3 text-cream/80">{WEEKDAY_NAMES_TR[d]}</td>
                      <td className="py-3 text-right tabular-nums">
                        {wh ? (
                          <span className="text-cream/80">
                            {minutesToHHMM(wh.startMin)} – {minutesToHHMM(wh.endMin)}
                          </span>
                        ) : (
                          <span className="text-cream/40">Kapalı</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
