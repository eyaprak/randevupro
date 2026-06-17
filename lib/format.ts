const tlFormatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const formatTL = (kurus: number) => tlFormatter.format(kurus / 100);

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("tr-TR", {
  hour: "2-digit",
  minute: "2-digit",
});

const weekdayFormatter = new Intl.DateTimeFormat("tr-TR", { weekday: "long" });

export const formatDate = (d: Date) => dateFormatter.format(d);
export const formatShortDate = (d: Date) => shortDateFormatter.format(d);
export const formatTime = (d: Date) => timeFormatter.format(d);
export const formatWeekday = (d: Date) => weekdayFormatter.format(d);

export const minutesToHHMM = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export const WEEKDAY_NAMES_TR = [
  "Pazar",
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
];

export const STATUS_LABELS_TR: Record<string, string> = {
  PENDING: "Beklemede",
  CONFIRMED: "Onaylı",
  COMPLETED: "Tamamlandı",
  CANCELLED: "İptal",
};
