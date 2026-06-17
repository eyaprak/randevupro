# RandevuPro — Kuaför Landing Page + Admin Dashboard

Tek lokasyonlu bir erkek kuaförü için iki yüzlü web ürünü:

- **Landing (`/`):** hizmetler, fiyatlar, galeri, ekip, yorumlar ve gerçek
  veritabanına bağlı randevu isteği formu.
- **Admin (`/admin`):** bekleyen istekleri onaylama/reddetme, haftalık takvim,
  randevu ve müşteri listeleri, panelden hızlı randevu oluşturma.

Akış: müşteri formdan istek bırakır → istek **beklemede** düşer → salon sahibi
panelden **onaylar** → randevu takvime işlenir. Onay anında çakışma ve mesai
kuralları sunucuda bir kez daha doğrulanır.

**Teknolojiler:** Next.js (App Router) + TypeScript + Tailwind CSS ·
PostgreSQL 16 (Docker Compose) · Prisma · sonner · swiper · Vitest ·
Playwright (yalnızca ekran görüntüsü).

## Sıfırdan çalıştırma

Gereksinimler: Node.js 20+, Docker Desktop (5432 portu boş olmalı).

```bash
# 1) Bağımlılıklar
npm install

# 2) Ortam değişkenleri (örnekten kopyala, istersen şifreyi değiştir)
cp .env.example .env

# 3) Veritabanı (postgres:16-alpine, 5432:5432, pg_isready healthcheck)
docker compose up -d
docker compose ps        # db servisi "healthy" görünmeli

# 4) Şema + örnek veri
npx prisma migrate dev   # migration'ları uygular
npm run seed             # 5 hizmet, 3 çalışan, 200 müşteri, 500 randevu, 6 yorum

# 5) Geliştirme sunucusu
npm run dev              # http://localhost:3000
```

- Landing: <http://localhost:3000>
- Admin paneli: <http://localhost:3000/admin>

### `ADMIN_PASSWORD`

Admin girişi tek kullanıcılıdır; üyelik sistemi yoktur. Şifre `.env` dosyasındaki
`ADMIN_PASSWORD` değişkeninden okunur (varsayılan: `kuafor2026`). Doğru şifreyle
girişte httpOnly oturum çerezi yazılır; yetkisiz API istekleri `401` alır.
Şifreyi değiştirirsen mevcut oturum çerezleri kendiliğinden geçersizleşir.

## Testler

API testleri compose'daki **gerçek Postgres'e** karşı, çalışan dev sunucusu
üzerinden koşar (mock yok):

```bash
docker compose up -d   # veritabanı ayakta olmalı
npm run seed           # testler seed verisini varsayar
npm run dev            # ayrı bir terminalde sunucu açık kalmalı
npm test               # vitest ile tüm API testleri
```

Testlerin oluşturduğu kayıtlar `0599` önekli telefonlarla işaretlenir ve koşum
sonunda otomatik temizlenir; seed sayıları (200 müşteri / 500 randevu) bozulmaz.

## Faydalı komutlar

```bash
npm run build        # production build
npx prisma studio    # veritabanını görsel incele
npx prisma migrate status
docker compose down  # veritabanını durdur (veri volume'da kalır)
```

## İş kuralları (özet)

1. Aynı çalışan için zaman aralığı kesişen ikinci randevu oluşturulamaz → `409`.
   Bitişik randevular (10:00-10:30 / 10:30-11:00) çakışma değildir.
2. Çalışanın mesaisi dışına randevu alınamaz → `422`.
3. `GET /api/availability?staff&service&date` o gün için uygun başlangıç
   saatlerini döner (mesai içi, çakışmasız, hizmet süresi sığan, 30 dk adım).
4. PENDING → CONFIRMED geçişinde kural 1 ve 2 tekrar doğrulanır.
5. Randevu bitişi = başlangıç + hizmet süresi (sunucu hesaplar).
