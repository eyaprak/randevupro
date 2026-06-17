import {
  PrismaClient,
  AppointmentStatus,
  AppointmentSource,
} from "@prisma/client";

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Deterministik RNG (mulberry32): her kosumda ayni gercekci dagilim uretilir,
// "Seed OK" satirindaki sayilar her zaman tutar.
// ---------------------------------------------------------------------------
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260612);
const randInt = (min: number, max: number) =>
  min + Math.floor(rand() * (max - min + 1));

function pickWeighted<T>(items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------------------------------------------------------------------------
// Sabit icerik
// ---------------------------------------------------------------------------
const SERVICES = [
  { name: "Saç Kesimi", durationMin: 40, priceKurus: 40000 },
  { name: "Sakal Tıraşı", durationMin: 25, priceKurus: 25000 },
  { name: "Saç & Sakal Paketi", durationMin: 60, priceKurus: 60000 },
  { name: "Çocuk Tıraşı", durationMin: 30, priceKurus: 25000 },
  { name: "Cilt Bakımı & Maske", durationMin: 45, priceKurus: 45000 },
];
const SERVICE_WEIGHTS = [0.34, 0.22, 0.24, 0.12, 0.08];

const STAFF = [
  { name: "Murat Demir", specialty: "Usta Berber & Salon Kurucusu" },
  { name: "Emre Kaya", specialty: "Saç Tasarımı & Fade Uzmanı" },
  { name: "Hakan Yıldız", specialty: "Sakal Tasarımı & Cilt Bakımı" },
];
const STAFF_WEIGHTS = [0.45, 0.35, 0.2];

// Hafta ici 09:00-18:00, cumartesi 10:00-16:00; pazar kapali
const WEEKDAY_HOURS = { startMin: 9 * 60, endMin: 18 * 60 };
const SATURDAY_HOURS = { startMin: 10 * 60, endMin: 16 * 60 };

const REVIEWS = [
  {
    author: "Serkan A.",
    rating: 5,
    text: "Yıllardır gittiğim tek yer. Murat usta makasıyla sanat yapıyor; randevu sistemi de ayrı güzel, beklemek yok.",
  },
  {
    author: "Oğuzhan K.",
    rating: 5,
    text: "Fade tıraşı için Emre'ye geliyorum, her seferinde milimetrik iş çıkarıyor. Salon tertemiz, çay ikramı da cabası.",
  },
  {
    author: "Mehmet T.",
    rating: 5,
    text: "Sakal tasarımı ve cilt bakımı sonrası kendimi yeni biri gibi hissettim. Hakan Bey'in eli çok hafif.",
  },
  {
    author: "Burak Ç.",
    rating: 4,
    text: "Cumartesileri yoğun oluyor ama randevuyla gidince hiç sorun yaşamadım. Fiyatlar verilen hizmete göre gayet makul.",
  },
  {
    author: "Emir D.",
    rating: 5,
    text: "Oğlumu çocuk tıraşına getirdim, sabırla ve güler yüzle ilgilendiler. Artık ailecek müşterisiyiz.",
  },
  {
    author: "Kaan Y.",
    rating: 5,
    text: "Damat tıraşımı burada oldum, fotoğraflarda bile fark belli oluyor. Ekibin tamamı işinin ehli.",
  },
];

const FIRST_NAMES = [
  "Ahmet", "Mehmet", "Mustafa", "Ali", "Hüseyin", "Hasan", "İbrahim", "Osman",
  "Yusuf", "Murat", "Ömer", "Ramazan", "Halil", "Süleyman", "Abdullah", "Mahmut",
  "Recep", "Salih", "Kemal", "Adem", "Burak", "Emre", "Serkan", "Tolga",
  "Volkan", "Onur", "Kaan", "Berk", "Cem", "Deniz", "Efe", "Furkan",
  "Gökhan", "Hakan", "Kerem", "Levent", "Oğuz", "Selim", "Taner", "Umut",
];
const LAST_NAMES = [
  "Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Yıldız", "Yıldırım", "Öztürk",
  "Aydın", "Özdemir", "Arslan", "Doğan", "Kılıç", "Aslan", "Çetin", "Kara",
  "Koç", "Kurt", "Özkan", "Şimşek", "Polat", "Erdoğan", "Güneş", "Akın",
  "Bulut", "Duman", "Erdem", "Güler", "Keskin", "Turan",
];

// ---------------------------------------------------------------------------
// Tarih yardimcilari (hep yerel saat)
// ---------------------------------------------------------------------------
function startOfWeek(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = x.getDay(); // 0 = pazar
  x.setDate(x.getDate() + (day === 0 ? -6 : 1 - day));
  return x;
}
function addDays(d: Date, n: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
}
const dateKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// Gun agirliklari: cumartesi yogun, sali sakin, pazar kapali
const DAY_WEIGHTS = [0, 1.0, 0.55, 1.0, 1.1, 1.4, 1.8];

async function main() {
  const today = new Date();
  const monday = startOfWeek(today);

  // -------------------------------------------------------------------------
  // Temizlik (iliski sirasina gore)
  // -------------------------------------------------------------------------
  await prisma.appointment.deleteMany();
  await prisma.workingHour.deleteMany();
  await prisma.review.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.service.deleteMany();

  // -------------------------------------------------------------------------
  // Hizmetler, calisanlar, mesai saatleri, yorumlar
  // -------------------------------------------------------------------------
  const services = [];
  for (const s of SERVICES) services.push(await prisma.service.create({ data: s }));

  const staff = [];
  for (const s of STAFF) staff.push(await prisma.staff.create({ data: s }));

  for (const st of staff) {
    for (let weekday = 1; weekday <= 6; weekday++) {
      const hours = weekday === 6 ? SATURDAY_HOURS : WEEKDAY_HOURS;
      await prisma.workingHour.create({
        data: { staffId: st.id, weekday, ...hours },
      });
    }
  }

  await prisma.review.createMany({ data: REVIEWS });

  // -------------------------------------------------------------------------
  // 200 musteri (benzersiz ad-soyad ve telefon)
  // -------------------------------------------------------------------------
  const nameSet = new Set<string>();
  while (nameSet.size < 200) {
    nameSet.add(
      `${FIRST_NAMES[randInt(0, FIRST_NAMES.length - 1)]} ${LAST_NAMES[randInt(0, LAST_NAMES.length - 1)]}`
    );
  }
  const names = [...nameSet];
  const prefixes = ["532", "533", "535", "536", "542", "543", "544", "505", "506", "507", "551", "552", "553", "554", "555"];
  const customerData = names.map((name, i) => ({
    name,
    phone: "0" + prefixes[i % prefixes.length] + String(1000000 + i * 3517).slice(-7),
  }));
  await prisma.customer.createMany({ data: customerData });
  const customers = await prisma.customer.findMany({ orderBy: { id: "asc" } });

  // -------------------------------------------------------------------------
  // Gercekci randevu dagilimi:
  //  - 40 musteri hic randevusuz, 160 aktif musteri
  //  - sadiklar 10-15, duzenliler 5-9, cogunluk 1-3 randevu; toplam tam 500
  // -------------------------------------------------------------------------
  const activeCustomers = shuffle([...customers]).slice(0, 160);
  const counts: number[] = [];
  for (let i = 0; i < 160; i++) {
    if (i < 8) counts.push([15, 14, 13, 12, 11, 10, 10, 10][i]);
    else if (i < 30) counts.push(randInt(5, 9));
    else counts.push(randInt(1, 3));
  }
  let total = counts.reduce((a, b) => a + b, 0);
  while (total !== 500) {
    const i = randInt(30, 159); // sadiklarin tepe degerlerine dokunma
    if (total > 500 && counts[i] > 1) {
      counts[i]--;
      total--;
    } else if (total < 500 && counts[i] < 4) {
      counts[i]++;
      total++;
    }
  }

  // 500 dilim: her musteri counts kadar tekrarlanir, sonra karistirilir
  const customerSlots: number[] = [];
  activeCustomers.forEach((c, i) => {
    for (let k = 0; k < counts[i]; k++) customerSlots.push(c.id);
  });
  shuffle(customerSlots);

  // Statu listesi: 400 + 60 + 35 + 5 = 500
  const statusList: AppointmentStatus[] = [
    ...Array(400).fill(AppointmentStatus.COMPLETED),
    ...Array(60).fill(AppointmentStatus.CANCELLED),
    ...Array(35).fill(AppointmentStatus.CONFIRMED),
    ...Array(5).fill(AppointmentStatus.PENDING),
  ];

  // Calisan+gun bazinda dolu araliklar (cakismasiz seed icin)
  const occupied = new Map<string, Array<[number, number]>>();
  const hoursFor = (weekday: number) =>
    weekday === 0 ? null : weekday === 6 ? SATURDAY_HOURS : WEEKDAY_HOURS;

  function tryPlaceOnDay(staffId: number, day: Date, durationMin: number): Date | null {
    const wh = hoursFor(day.getDay());
    if (!wh) return null;
    const key = `${staffId}|${dateKey(day)}`;
    const busy = occupied.get(key) ?? [];
    const candidates: number[] = [];
    for (let s = wh.startMin; s + durationMin <= wh.endMin; s += 30) {
      const e = s + durationMin;
      if (!busy.some(([bs, be]) => s < be && e > bs)) candidates.push(s);
    }
    if (candidates.length === 0) return null;
    const startMin = candidates[Math.floor(rand() * candidates.length)];
    busy.push([startMin, startMin + durationMin]);
    occupied.set(key, busy);
    return new Date(
      day.getFullYear(), day.getMonth(), day.getDate(),
      Math.floor(startMin / 60), startMin % 60
    );
  }

  function randomDayFor(status: AppointmentStatus): Date {
    if (status === AppointmentStatus.CONFIRMED) {
      // bu haftanin pazartesi-cumartesi gunleri
      const offsets = [0, 1, 2, 3, 4, 5];
      const weights = offsets.map((o) => DAY_WEIGHTS[addDays(monday, o).getDay()]);
      return addDays(monday, pickWeighted(offsets, weights));
    }
    if (status === AppointmentStatus.PENDING) {
      // yarindan itibaren 9 gun icinde (pazar haric)
      for (;;) {
        const d = addDays(today, randInt(1, 9));
        if (d.getDay() !== 0) return d;
      }
    }
    // COMPLETED / CANCELLED: son 6 ay, bu haftadan once, gun agirlikli
    for (;;) {
      const d = addDays(today, -randInt(5, 180));
      if (d >= monday || d.getDay() === 0) continue;
      if (rand() < DAY_WEIGHTS[d.getDay()] / 1.8) return d;
    }
  }

  const appointmentData = [];
  for (let k = 0; k < 500; k++) {
    const status = statusList[k];
    const customerId = customerSlots[k];
    const service = pickWeighted(services, SERVICE_WEIGHTS);

    let placed: { staffId: number; startsAt: Date } | null = null;
    for (let attempt = 0; attempt < 300 && !placed; attempt++) {
      const st = pickWeighted(staff, STAFF_WEIGHTS);
      const day = randomDayFor(status);
      const startsAt = tryPlaceOnDay(st.id, day, service.durationMin);
      if (startsAt) placed = { staffId: st.id, startsAt };
    }
    if (!placed) throw new Error(`Randevu ${k} yerlestirilemedi (kapasite?)`);

    const endsAt = new Date(placed.startsAt.getTime() + service.durationMin * 60000);
    const createdAt = new Date(
      placed.startsAt.getTime() - randInt(1, 14) * 24 * 60 * 60000
    );
    appointmentData.push({
      startsAt: placed.startsAt,
      endsAt,
      status,
      source: AppointmentSource.WEB,
      createdAt,
      staffId: placed.staffId,
      customerId,
      serviceId: service.id,
    });
  }
  await prisma.appointment.createMany({ data: appointmentData });

  // -------------------------------------------------------------------------
  // Ozet ve dagilim kaniti
  // -------------------------------------------------------------------------
  const [nServices, nStaff, nCustomers, nReviews] = await Promise.all([
    prisma.service.count(),
    prisma.staff.count(),
    prisma.customer.count(),
    prisma.review.count(),
  ]);
  const byStatus = Object.fromEntries(
    (
      await prisma.appointment.groupBy({ by: ["status"], _count: true })
    ).map((g) => [g.status, g._count])
  );
  const nAppointments = await prisma.appointment.count();

  console.log(
    `Seed OK: ${nServices} services, ${nStaff} staff, ${nCustomers} customers, ` +
      `${nAppointments} appointments (${byStatus.COMPLETED ?? 0} completed, ` +
      `${byStatus.CANCELLED ?? 0} cancelled, ${byStatus.CONFIRMED ?? 0} confirmed, ` +
      `${byStatus.PENDING ?? 0} pending), ${nReviews} reviews`
  );

  const top5 = await prisma.customer.findMany({
    include: { _count: { select: { appointments: true } } },
    orderBy: { appointments: { _count: "desc" } },
    take: 5,
  });
  const zeroCount = await prisma.customer.count({
    where: { appointments: { none: {} } },
  });
  console.log("En cok randevusu olan 5 musteri:");
  top5.forEach((c, i) =>
    console.log(`  ${i + 1}. ${c.name}: ${c._count.appointments} randevu`)
  );
  console.log(`Hic randevusu olmayan musteri sayisi: ${zeroCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
