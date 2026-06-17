---
title: "PRD — RandevuPro: Kuaför Landing Page + Admin Dashboard (Fable 5 + /goal gece görevi)"
created: 2026-06-10
updated: 2026-06-10
type: prd
ilgili: outline.md · prompts.md
---

# PRD: RandevuPro — Tek Salonluk Kuaför Sitesi + Yönetim Paneli

> **Bu belgenin video içindeki rolü:** PRD, tempo için ÇEKİMDEN ÖNCE Fable 5'e
> yazdırılır (ekran kaydı alınır, videoya 20 saniyelik flashback olarak girer);
> Sahne 11'de kamera önünde HAZIR gösterilir. Bu dosya o üretimin hedef yapısını
> gösteren referanstır ve videonun "ücretsiz indir" materyalidir (link açıklamada).
> Brief'teki kritik kural: Claude PRD'yi yazmadan ÖNCE eksik/belirsiz kararları
> **AskUserQuestion aracıyla sorar** (salon adı, fiyatlar, mesai, hero havası...);
> boşlukları varsayımla doldurmaz. Aşağıdaki somut değerler (salon adı, saatler,
> seed sayıları) o soru-cevap turunun ÖRNEK sonucudur; senin cevaplarınla değişebilir. Gece boyunca /goal'un
> hakemlik edeceği sözleşme, sondaki 20 kabul kriteridir (üç faz): her kriter bir komuta ve
> beklenen çıktıya bağlıdır, çünkü /goal'un kontrolcü modeli dosya okuyamaz; yalnızca
> Claude'un terminale yazdığı çıktıyı görür.
>
> **Tasarım referansı:** barberstown.com (koyu, prestijli berber vitrini; hero +
> hizmet/fiyat + galeri + yorumlar + WhatsApp randevu hattı). Biz bunun TEK salonluk,
> randevusu gerçek veritabanına bağlı halini yapıyoruz.

---

## 1. Ürün özeti ve nihai hedef

**NİHAİ HEDEF (her kararın ölçüsü):** Sabah masada DEMO değil, uçtan uca ÇALIŞAN
bir ürün olacak: landing gerçek tarayıcıda kusursuz açılır, admin paneli işlevseldir
ve randevu akışı uçtan uca doğru işler: müşteri müsait saati görür → istek bırakır →
beklemeye düşer → admin onaylar → takvime işlenir → aynı dilim bir daha satılamaz.
Aşağıdaki 20 kabul kriteri bu hedefin kanıtlarıdır; kriterler geçse bile akışı bozan
bir durum varsa hedef tamamlanmış SAYILMAZ. İş ÜÇ FAZ halinde yürür: önce Faz 1'in
tüm kriterleri (çekirdek ürün, 1-15) tamamlanır ve doğrulanır, sonra Faz 2'ye
(derinlik, 16-19) geçilir, en sonda Faz 3 (görsel son kontrol, 20) yapılır.
Bir faz bitmeden sonrakine başlanmaz.

Tek lokasyonlu bir erkek kuaförü için iki yüzlü web ürünü:

1. **Landing page (`/`):** müşterinin gördüğü vitrin; hizmetler, fiyatlar, yorumlar
   ve içinden GERÇEK randevu isteği bırakılan bir form.
2. **Admin dashboard (`/admin`):** salon sahibinin paneli; bekleyen istekleri
   onaylar/reddeder, haftalık takvimi ve listeleri görür.

Müşteri formdan randevu isteği bırakır → istek **"beklemede"** düşer → salon sahibi
panelden **onaylar** → randevu takvime işlenir. Onay anında çakışma ve mesai kuralları
sunucuda bir kez daha doğrulanır.

## 2. Teknoloji seçimi (sabit, tartışmaya kapalı)

- **Veritabanı:** PostgreSQL 16, Docker Compose ile (`postgres:16-alpine`).
  Standart port eşlemesi **5432:5432** (başlamadan önce 5432'nin boş olduğu
  doğrulanır; doluysa compose'u 5433'e çevirmek tek satırlık iş). `pg_isready`
  healthcheck zorunlu.
- **ORM:** Prisma (migration + seed + Prisma Studio).
- **Web:** Next.js (App Router) + TypeScript + Tailwind CSS. Tek repo, tek uygulama;
  landing ve admin aynı Next.js projesinde.
- **Admin girişi:** tek kullanıcı; şifre `.env`'den (`ADMIN_PASSWORD`), oturum
  httpOnly cookie ile. Üyelik sistemi YOK.
- **Test:** API testleri compose'daki GERÇEK Postgres'e karşı koşar (mock yok).
- **Görsel kontrol aracı:** Playwright, YALNIZCA ekran görüntüsü almak için
  (dev bağımlılığı; e2e test zorunluluğu yok). Faz 3'te kullanılır.
- **Hero medyası:** proje kökündeki `public/hero-video.mp4` dosyası (kullanıcı
  tarafından önceden konur; Claude bu dosyayı OLUŞTURMAZ, var olanı kullanır).
- **Fotoğraflar (otonom indirme):** galeri ve ekip görsellerini Claude
  https://www.pexels.com/ üzerinden KENDİSİ bulur ve indirir (berber, kuaför salonu
  ve erkek portre temalı, ücretsiz lisanslı fotoğraflar; Pexels lisansı atıfsız
  ücretsiz kullanım verir). İndirilenler `public/images/` altına kaydedilir ve
  SADECE yerelden servis edilir; sayfada hotlink (dış URL) kullanılmaz.
- **Bildirimler:** tüm kullanıcı geri bildirimleri **sonner** kütüphanesiyle toast
  olarak verilir (tarayıcı `alert()`/`confirm()` KULLANILMAZ). Ayrıntı: bölüm 3.5.
- **İzinli UI kütüphaneleri (yalnızca bu üçü, hepsi temaya boyanır):**
  bildirimler için **sonner**, yorum kaydırıcısı için **swiper**, galeri
  lightbox'ı için (özel bileşen yetmezse) **yet-another-react-lightbox**.
- **Yasak:** bunların dışında harici takvim/UI kütüphanesi (takvim basit CSS
  grid), ödeme, e-posta/SMS, çoklu şube, ÇALIŞMA ANINDA harici servis çağrısı
  (kurulum sırasında Pexels'ten indirme serbest ve zorunlu; sonrası tamamen
  yerel), CMS. Kapsamı şişirme.

## 3. Tasarım dili (pazarlık yok — "AI şablonu" görünümü kabul edilmez)

Hedef his: pahalı bir berber salonunun vitrini. Koyu, az renkli, bol boşluklu,
tipografisi güçlü. Barberstown'ın prestij hissi, ama daha temiz ve modern.

### 3.1 Tipografi (en kritik madde)

- **İki font ailesi, `next/font/google` ile** (build sırasında gömülür, çalışma
  anında dış çağrı yapmaz):
  - **Başlık/Display:** `Playfair Display` (zarif, yüksek kontrastlı serif).
    Hero başlığı, bölüm başlıkları, fiyat rakamları bununla.
  - **Gövde/Arayüz:** `Inter`. Paragraflar, form, butonlar, admin panelinin tamamı.
- **Hiyerarşi sabit:** hero başlığı çok büyük (örn. `text-6xl`+, masaüstünde daha
  büyük); bölüm başlıkları `text-3xl/4xl`; bölüm üstü küçük etiket satırı
  (örn. "HİZMETLERİMİZ") `text-sm` + **büyük harf + geniş harf aralığı**
  (`uppercase tracking-[0.3em]`) + altın renkte.
- **Admin tarafında rakamlar hizalı:** özet kartları ve fiyat sütunlarında
  `tabular-nums`; rakam fontu kaymaz.
- Varsayılan Tailwind görünümüne bırakmak (font ayarsız Inter-benzeri + mor/mavi
  vurgu) kabul edilmez.

### 3.2 Renk paleti (landing)

- Zemin: neredeyse siyah antrasit (`#0B0B0C` civarı) + bölüm ayrımı için bir ton
  açığı (`#141416` civarı).
- Vurgu: **altın/pirinç** tek vurgu rengi (`#C8A24B` civarı); butonlar, etiketler,
  yıldızlar, ince ayraç çizgileri.
- Metin: krem/kırık beyaz (`#F3EFE6` civarı), ikincil metin gri.
- **Mor/mavi gradyan, gökkuşağı kart, emoji yığını YASAK.** Renk sayısı: zemin +
  altın + krem, başka renk yok.

### 3.3 Renk paleti (admin)

- Açık, nötr ve okunur: kırık beyaz zemin, koyu metin, ince gri çizgiler;
  altın yalnızca aktif durum/vurgu olarak az miktarda.
- Durum rozetleri: beklemede (kehribar), onaylı (yeşil), iptal (gri), tamamlandı
  (mavi-gri); hepsi pastel ton + koyu metin.

### 3.4 Düzen ve boşluk ritmi

- İçerik genişliği: `max-w-6xl mx-auto`; kenarlarda nefes (`px-6`+).
- Bölüm ritmi: her landing bölümü dikeyde geniş (`py-24` ve üzeri); bölümler
  arasında ince altın ayraç ya da etiket satırı.
- Hero tam ekran (`min-h-screen`), içerik dikeyde ortalı; arka planda
  `public/hero-video.mp4` (otomatik oynar, sessiz, döngülü, `playsInline`),
  üzerine koyu degrade bindirme (yazı okunurluğu için). Video yüklenemezse
  zemin düz koyu degrade kalır (sayfa kırılmaz).
- Kartlar: ince kenarlık (`border` + altın/şeffaf ton), büyük köşe yarıçapı YOK
  (keskin ya da hafif yumuşatılmış köşe, `rounded-sm/md` en fazla); gölge çok az.
- Hover/geçişler: yumuşak (`transition`, 150-300ms); zıplayan animasyon yok.
- Admin: kenar çubuğu + içerik düzeni; tablolar sıkışık değil (`py-3` satır),
  filtre çubuğu üstte tek satır.

### 3.5 Bildirimler (toast — sonner)

- Kütüphane: **sonner** (`<Toaster />` + `toast()`); tarayıcı `alert()` yasak.
- Hangi olaylar toast üretir: randevu isteği başarıyla alındı (başarı), müsait
  olmayan/çakışan saat (hata), mesai dışı (uyarı), admin giriş hatası (hata),
  admin onayladı/reddetti (başarı/bilgi), onay anında çakışma çıktı (hata),
  admin panelden yeni randevu oluşturdu (başarı).
- **İşlem anı geri bildirimi (zayıf bildirim YASAK):** sonuç bekleyen her eylem
  (randevu formu gönderimi, Onayla, Reddet, admin'den randevu oluşturma)
  `toast.promise` kalıbıyla üç aşamalı verilir: işlem sürerken "Gönderiliyor..." /
  "Onaylanıyor..." yükleniyor toast'ı, bitince aynı toast başarıya ya da hataya
  dönüşür. İşlem sürerken ilgili buton devre dışı kalır (çift tıklama koruması).
  Sessiz bekleme anı OLMAZ: butona basıldığı an kullanıcı bir şey gördüğünden
  emin olunur.
- **Tema uyumu zorunlu:** landing'de toast koyu zeminli (`#141416` civarı), krem
  metin, altın vurgu çizgisi/ikon; Inter fontu; keskin köşe (tasarım diliyle aynı).
  Admin'de açık zemin, koyu metin, durum rengine göre ince sol şerit (başarı yeşil,
  hata kırmızı-kahve, bilgi altın). İki yüzde de varsayılan sonner görünümü OLDUĞU
  GİBİ bırakılmaz, temaya boyanır.
- Metinler Türkçe ve insan diliyle ("Randevu isteğin alındı; salon onaylayınca
  kesinleşecek." gibi), teknik hata kodu gösterilmez.

## 4. Sayfalar

### 4.1 Landing page (`/`) — bölüm sırası (barberstown düzeni, tek salon)

0. **Header (yapışkan gezinme çubuğu, tüm sayfanın üstünde — onaylanmış tasarım):**
   - **Logo (solda, iki tonlu ve İKİ KADEMELİ, Playfair Display):** ana ad krem ve
     büyük ("RandevuPro"); devamı altın ve **belirgin şekilde daha küçük**
     ("Erkek Kuaförü", ana adın yaklaşık %55-60 puntosu; aynı boyutta yazmak
     KABUL EDİLMEZ). İki parça aynı satırda, alt hizadan (baseline) hizalı.
   - **Bölüm linkleri (ortada/sağda):** sırasıyla **Fiyatlar, Galeri, Ekip,
     Yorumlar, İletişim**; BÜYÜK HARF, küçük punto, geniş harf aralığı (`text-sm
uppercase tracking-widest` hissi); tıklanınca ilgili bölüme yumuşak kaydırma.
   - **En sağda:** altın dolgulu, büyük harfli **"RANDEVU AL"** butonu (koyu metin).
   - **Scroll davranışı (kritik):** sayfanın EN ÜSTÜNDEYKEN arka plan tamamen
     **şeffaf** (hero videosunun üzerinde durur, yalnızca yazılar ve buton görünür);
     aşağı kaydırınca (örn. 50px eşiğinden sonra) arka plan **yarı saydam koyu**
     zemine döner (blur'lü, `bg-black/80 backdrop-blur` hissi) ve alta ince bir
     altın/şeffaf çizgi gelir. Geçiş yumuşak (200-300ms).
   - Header `fixed` durur; her bölüm başlığı scroll hedeflemesinde header'ın
     altında kalmaz (scroll-margin ayarı).
   - Mobilde sade: solda salon adı, sağda yalnızca "Randevu Al" butonu
     (hamburger menü YOK, kapsam şişmesin).

1. **Hero:** tam ekran; arka planda yerel `hero-video.mp4` (otomatik, sessiz,
   döngülü; barberstown'daki video hero hissi) + koyu degrade bindirme. Üstte
   salon adı ("RandevuPro Erkek Kuaförü"), "2015'ten beri" rozeti, hizmet
   adlarından oluşan şerit, iki buton: **"Randevu Al"** (forma kaydırır) ve
   **"Fiyatlar"**.
2. **Hizmetler & Fiyatlar:** veritabanındaki hizmet listesi; ad, süre, fiyat
   (₺, Türkçe biçim). Statik metin DEĞİL, DB'den gelir.
3. **Randevu Al (sistemin kalbi):** form: hizmet seç → çalışan seç → tarih seç →
   sistem o gün için yalnızca **MÜSAİT saat dilimlerini** listeler (mesai içi +
   mevcut onaylı/bekleyen randevularla çakışmayan + hizmet süresine sığan) →
   ad + telefon → gönder. Başarıda Türkçe onay mesajı: isteğin alındığı ve salonun
   onayından sonra kesinleşeceği.
4. **Galeri (lightbox'lı):** Pexels'ten indirilmiş 6 gerçek berber/salon fotoğrafı
   (`public/images/` altından, yerel servis). **Bir görsele tıklanınca lightbox
   açılır:** karartılmış tam ekran arka plan üzerinde büyük görsel, sol/sağ oklarla
   galeri içinde gezinme, sağ üstte çarpı ve ESC ile kapanma, açıkken arka sayfa
   scroll kilitli. Lightbox temaya uyar (koyu zemin, altın ok/çarpı ikonları,
   yumuşak açılma geçişi). Basit özel bileşen tercih edilir; istenirse
   `yet-another-react-lightbox` kullanılabilir, başka kütüphane denenmez.
5. **Ekip:** 3 çalışan kartı: Pexels'ten indirilmiş erkek portre fotoğrafı + ad +
   uzmanlık (veritabanından).
6. **Müşteri yorumları (Swiper ile kaydırmalı):** veritabanındaki yorumlar (ad,
   yıldız, metin) **Swiper** kütüphanesiyle kurulmuş bir kaydırıcıda gösterilir:
   **sol/sağ ok butonlarıyla** ilerler (oklar altın renkli, temaya boyanmış;
   Swiper'ın varsayılan mavi görünümü olduğu gibi BIRAKILMAZ), masaüstünde aynı
   anda 3 kart, mobilde 1 kart görünür, parmakla/sürükleyerek de kaydırılabilir,
   uçlarda durur ya da yumuşak döngü yapar.
7. **Güven rozetleri:** 4 adet (örn. "10+ Yıl Tecrübe", "%100 Hijyen", "Profesyonel
   Ekip", "Memnuniyet Garantisi").
8. **İletişim:** adres, telefon (tıklanabilir `tel:`), **WhatsApp butonu**
   (`wa.me` linki), haftalık çalışma saatleri tablosu, footer.

### 4.2 Admin (`/admin`)

- **Giriş ekranı:** şifre alanı; yanlış şifre Türkçe hata, doğru şifre panele alır.
  API tarafında yetkisiz istekler `401` döner.
- **Panel ana sayfa:**
  - **Özet kartları (5):** bugünkü randevu sayısı · bekleyen istek sayısı · bu hafta
    toplam randevu · bu haftanın tahmini cirosu (onaylı randevuların hizmet fiyatları
    toplamı) · en popüler hizmet.
  - **Bekleyen istekler kutusu:** istek satırı: müşteri, hizmet, çalışan, saat;
    **Onayla / Reddet** butonları. Onay anında çakışma ve mesai TEKRAR kontrol edilir;
    bu arada çakışma oluştuysa Türkçe uyarı verir, onaylamaz.
  - **Haftalık takvim:** satırlar çalışanlar, sütunlar günler; sadece ONAYLI
    randevular; kartta müşteri + hizmet + saat.
  - **Yeni randevu (admin):** panelden hızlı randevu oluşturma formu/butonu
    (çalışan, müşteri, hizmet, tarih-saat); admin'in oluşturduğu randevu doğrudan
    ONAYLI kaydedilir (kaynak: ADMIN) ama çakışma ve mesai kuralları yine sunucuda
    uygulanır (çakışırsa 409 + hata toast'ı). Sabah demosundaki "aynı saate
    panelden ikinci randevu reddi" bu form üzerinden gösterilir.
- **Randevular listesi (`/admin/randevular`):** tablo + filtreler: tarih aralığı,
  çalışan, hizmet, durum (beklemede/onaylı/tamamlandı/iptal). Filtreler sunucuda
  (sorgu parametresi), istemci hilesi değil. **Sunucu taraflı sayfalama** (20
  kayıt/sayfa, toplam sayı görünür). Satırda **İptal** butonu (Faz 2'deki yaşam
  döngüsü kuralına göre).
- **Müşteriler listesi (`/admin/musteriler`):** ad, telefon, toplam randevu sayısı,
  son randevu tarihi. **Toplam randevu sayısı müşteri BAŞINA doğru hesaplanır**
  (ilişki üzerinden sayım; tüm satırlarda aynı sayının görünmesi hata demektir).
  **Arama kutusu:** isim VEYA telefonla kısmi eşleşme; arama sunucuda çalışır ve
  sayfalama ile birlikte işler (arama sonucu da sayfalanır).
  **Sunucu taraflı sayfalama** (20 kayıt/sayfa).
- **Sorgu disiplini (tüm liste sayfaları için):** sayfa numarası, arama ve tüm
  filtreler URL sorgu parametresi olarak sunucuya gider
  (`?page=2&q=ahmet&durum=onayli` gibi); sayfa yenilenince aynı sonuç gelir
  (paylaşılabilir URL). İstemci tarafında tüm listeyi çekip JavaScript ile
  filtrelemek/sayfalamak YASAK; her filtre/sayfa değişikliği sunucuya yeni,
  daraltılmış bir istek atar.
- **Ayarlar (`/admin/ayarlar`) — Faz 2:** üç yönetim bloğu: hizmet ekle/düzenle
  (ad, süre, fiyat), çalışan ekle/düzenle (ad, uzmanlık), çalışan başına mesai
  saatleri düzenleme (gün, başlangıç, bitiş). Buradaki her değişiklik müsaitlik
  hesabına ANINDA yansır (örn. mesai kısalırsa o saatler müsait listesinden düşer).
- **Raporlar (`/admin/raporlar`) — Faz 2:** üç görsel blok, hepsi gerçek veriden:
  son 6 ayın ciro grafiği (kütüphanesiz, basit SVG çubuklar; yalnızca tamamlandı +
  onaylı randevular sayılır), hizmet dağılımı (yüzde çubukları) ve çalışan başına
  doluluk oranı (haftalık dolu dakika / mesai dakikası).
- **Randevu yaşam döngüsü — Faz 2:** admin onaylı bir randevuyu iptal edebilir;
  iptal edilen slot yeniden müsait hale gelir. Geçmişte kalan onaylı randevular
  otomatik olarak "tamamlandı" gösterilir.

## 5. Veri modeli (6 tablo)

| Model         | Alanlar (özet)                                                                              | İlişkiler                                        |
| ------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `Service`     | ad, süre (dk), fiyat (kuruş)                                                                | randevular                                       |
| `Staff`       | ad, uzmanlık                                                                                | randevular, çalışma saatleri                     |
| `Customer`    | ad, telefon (benzersiz)                                                                     | randevular                                       |
| `Appointment` | başlangıç, bitiş, **durum** (PENDING/CONFIRMED/COMPLETED/CANCELLED), **kaynak** (WEB/ADMIN) | Staff + Customer + Service (zorunlu üçlü ilişki) |
| `WorkingHour` | haftanın günü, başlangıç, bitiş                                                             | Staff                                            |
| `Review`      | müşteri adı, yıldız (1-5), metin                                                            | —                                                |

- Web formundan gelen telefon mevcutsa müşteri EŞLEŞTİRİLİR, yoksa oluşturulur.

## 6. İş kuralları (sistemin kalbi)

1. **Çakışma kuralı:** Aynı çalışan için zaman aralığı KESİŞEN ikinci randevu
   oluşturulamaz; API `409 Conflict` döner. Bekleyen VE onaylı randevular çakışma
   hesabına dahildir. (Bitişik randevular, örn. 10:00-10:30 ve 10:30-11:00, çakışma
   DEĞİLDİR.)
2. **Mesai kuralı:** Çalışanın o günkü çalışma saatleri dışına randevu alınamaz;
   API `422` döner.
3. **Müsaitlik ucu:** `GET /api/availability?staff&service&date` o gün için uygun
   başlangıç saatlerini döner (mesai içi, çakışmasız, hizmet süresi sığan; 30 dk
   adımlarla).
4. **Onay kuralı:** PENDING → CONFIRMED geçişinde kural 1 ve 2 TEKRAR doğrulanır.
5. Randevu bitişi = başlangıç + hizmet süresi (sunucu hesaplar, istemciye güvenilmez).

## 7. Örnek veri (seed, sayılar SABİT)

5 hizmet · 3 çalışan (hafta içi 09:00-18:00, cumartesi 10:00-16:00 mesai) ·
**200 müşteri** · son 6 aya dağılmış **500 randevu** (**400 tamamlandı + 60 iptal +
35 bu haftaya onaylı + 5 beklemede**) · 6 yorum. Geçmiş randevular raporlar
sayfasının (ciro, doluluk, dağılım) gerçek veri kaynağıdır.

**GERÇEKÇİ DAĞILIM ŞARTI (tekdüzelik YASAK):** randevular müşterilere, çalışanlara,
hizmetlere ve tarihlere EŞİT dağıtılMAZ; gerçek bir salon gibi görünür:

- Müşteri başına randevu sayısı 1 ile 15 arasında DEĞİŞİR (sadık müşteriler 10+,
  çoğunluk 1-3); müşterilerin bir kısmı (örn. 40 kadarı) hiç randevusu olmayan
  kayıtlı müşteridir.
- Çalışan yükleri birbirinden farklıdır (örn. %45 / %35 / %20 civarı), hizmet ve
  saat dağılımı çeşitlidir (yoğun cumartesi, sakin salı gibi).
- Listede alt alta gelen satırlarda aynı sayıların tekrarlaması (örn. her müşteride
  aynı randevu toplamı) KABUL EDİLMEZ; bu, ya seed'in ya da sorgunun hatalı
  olduğunun işaretidir.

Seed script sonunda birebir şunu yazar:
`Seed OK: 5 services, 3 staff, 200 customers, 500 appointments (400 completed, 60 cancelled, 35 confirmed, 5 pending), 6 reviews`.

---

## 8. KABUL KRİTERLERİ (20 madde, üç faz — /goal'un hakem listesi)

Her kriterin yanında kanıt komutu var. Hedef tamamlandı sayılmak için Claude her
kriterin komutunu çalıştırıp çıktısını göstermeli ve listeyi ✅ işaretleriyle
özetlemelidir. **Sıra zorunlu:** önce Faz 1 (1-15) tamamen ✅ olur, sonra Faz 2
(16-19), en sonda Faz 3 (20).

### Faz 1 — Çekirdek ürün (1-15)

1. ✅/❌ **Docker ayakta:** `docker compose up -d` sonrası `docker compose ps`
   çıktısında veritabanı servisi **healthy** görünür.
2. ✅/❌ **Şema geçerli ve uygulanmış:** `npx prisma validate` geçer ve
   `npx prisma migrate status` bekleyen migration olmadığını söyler; şemada 6 model
   (Service, Staff, Customer, Appointment, WorkingHour, Review) vardır.
3. ✅/❌ **Seed (gerçekçi dağılımla):** `npm run seed` çıktısı birebir şunu içerir:
   `Seed OK: 5 services, 3 staff, 200 customers, 500 appointments (400 completed, 60 cancelled, 35 confirmed, 5 pending), 6 reviews`.
   Dağılım kanıtı: seed sonrası bir sorguyla en çok randevusu olan 5 müşterinin
   adları ve toplamları gösterilir; toplamlar birbirinden FARKLIDIR (tekdüze
   dağılım = kriter başarısız) ve hiç randevusu olmayan müşteri sayısı da yazılır.
4. ✅/❌ **Landing render:** test, `/` sayfasının `200` döndüğünü ve HTML'de
   seed'deki en az 3 hizmet adının VE en az 1 yorum metninin geçtiğini kanıtlar.
5. ✅/❌ **Müsaitlik ucu:** test, `GET /api/availability`'nin mesai içi ve çakışmasız
   saat listesi döndüğünü; dolu bir saatin listede OLMADIĞINI kanıtlar.
6. ✅/❌ **Web'den istek:** API testi, landing formunun ucuna geçerli istekle
   `201` + durumun `PENDING` olduğunu ve yeni telefonun müşteri oluşturduğunu kanıtlar.
7. ✅/❌ **Çakışma reddi:** API testi, kesişen saatte ikinci randevunun `409` ile
   reddedildiğini VE bitişik randevunun kabul edildiğini kanıtlar.
8. ✅/❌ **Mesai dışı reddi:** API testi, mesai dışı randevunun `422` ile
   reddedildiğini kanıtlar.
9. ✅/❌ **Admin koruması:** test, şifresiz/yanlış şifreli admin API isteğinin `401`
   döndüğünü, doğru girişten sonra panelin açıldığını kanıtlar.
10. ✅/❌ **Onay akışı:** API testi, PENDING bir isteğin onayla ucuyla `CONFIRMED`
    olduğunu VE bu sırada çakışma oluşmuşsa onayın reddedildiğini kanıtlar.
11. ✅/❌ **Tüm testler:** `npm test` çıktısında EN AZ 26 test vardır (Faz 2
    sonunda) ve TAMAMI geçer (gerçek Postgres'e karşı). Faz 1 kapanışında en az
    16 test yeterlidir.
12. ✅/❌ **Çalıştırma belgesi:** README'de sıfırdan çalıştırma komutları (compose,
    migrate, seed, dev) ve `ADMIN_PASSWORD` açıklaması vardır; `npm run dev` çıktısı
    sunucunun hazır olduğunu gösterir.
13. ✅/❌ **Tasarım dili uygulanmış:** `npm run build` temiz geçer; kanıt olarak
    layout dosyası gösterilir: `next/font/google` ile **Playfair Display** (başlık)
    ve **Inter** (gövde) tanımlı ve kullanılıyor; hero bölümünde `tracking` sınıflı
    büyük harf etiket satırı, admin kartlarında `tabular-nums` mevcut (ilgili
    bileşen kodu terminalde gösterilir). İzinli kütüphaneler kuralına uyum:
    `package.json`'da **sonner** ve **swiper** vardır (başka UI kütüphanesi
    YOKTUR); temalı `<Toaster />` kodu ve altın oklu, temaya boyanmış Swiper
    yorum kaydırıcısının kodu gösterilir; grep ile kodda `alert(` çağrısı
    OLMADIĞI kanıtlanır.
14. ✅/❌ **Görseller indirilmiş, yerel ve lightbox'lı:** `ls public/images`
    çıktısında Pexels'ten indirilmiş EN AZ 9 fotoğraf vardır (6 galeri + 3 portre);
    test ya da grep ile sayfada `images.pexels.com` gibi dış görsel URL'i OLMADIĞI
    (tüm `src`'lerin yerel olduğu) kanıtlanır. Galeri lightbox bileşeninin kodu
    gösterilir: tıklayınca açılma, sol/sağ ok gezinmesi, ESC/çarpı ile kapanma ve
    açıkken scroll kilidi kodda görünür.
15. ✅/❌ **Header ve scroll davranışı:** test, landing HTML'inde gezinme
    çubuğunun (bölüm linkleri + Randevu Al butonu) var olduğunu kanıtlar; header
    bileşeninin kodu terminalde gösterilir ve şunlar görünür: `fixed` konum,
    en üstte şeffaf arka plan, scroll eşiğinden sonra koyu/blur'lü arka plana
    geçiş (scroll dinleyicisi ya da eşdeğeri).

### Faz 2 — Derinlik (16-19; Faz 1 bitmeden başlanmaz)

16. ✅/❌ **Yönetim CRUD'u çalışıyor:** API testleri kanıtlar: yeni hizmet
    eklenince fiyat listesinde görünür; çalışan mesaisi kısaltılınca o saatler
    müsaitlik listesinden DÜŞER (mesai-müsaitlik bağlantı testi); hizmet
    fiyatı güncellenince yeni randevular yeni fiyattan hesaplanır.
17. ✅/❌ **Randevu yaşam döngüsü:** API testleri kanıtlar: onaylı randevu iptal
    edilince durumu CANCELLED olur VE aynı slot müsaitlik listesine geri döner;
    geçmiş tarihli onaylı randevular listede "tamamlandı" görünür.
18. ✅/❌ **Raporlar gerçek veriden:** test, bilinen seed verisiyle `/admin/raporlar`
    hesaplarını doğrular: ciro toplamı seed'deki tamamlandı + onaylı randevuların
    fiyat toplamına eşittir; doluluk oranı mesai dakikasına bölümle hesaplanır;
    sayfa `200` döner ve SVG grafik HTML'de vardır (harici grafik kütüphanesi YOK).
19. ✅/❌ **Sayfalama, arama ve sunucu taraflı sorgular:** testler kanıtlar:
    (a) randevular ve müşteriler listeleri 20 kayıt/sayfa sunucu taraflı sayfalanır, 2. sayfa farklı kayıtlar döner, toplam kayıt sayısı doğru görünür (200 müşteri,
    500 randevu); (b) müşteri araması isimle VE telefonla daraltılmış sonuç döner
    (örn. `?q=` parametresiyle sunucuya istek atılır, dönen kayıt sayısı toplamdan
    KÜÇÜKTÜR); (c) sayfa + arama + filtreler URL sorgu parametresi olarak sunucuya
    gider; aynı parametreli istek aynı sonucu döndürür (paylaşılabilir URL);
    (d) müşteri listesindeki toplam randevu sayıları müşteri başına doğrudur:
    bilinen bir müşterinin listedeki toplamı, veritabanındaki gerçek sayısına
    eşittir ve farklı müşterilerde farklı değerler görünür.

### Faz 3 — Görsel son kontrol (20; tüm diğer kriterler ✅ olmadan başlanmaz)

20. ✅/❌ **Ekran görüntüsüyle görsel onay (kendi gözüyle kontrol):** Playwright
    ile TÜM sayfaların ekran görüntüsü `screenshots/` klasörüne alınır: landing
    (tam sayfa + randevu formu açık hali), admin giriş, panel ana sayfa,
    randevular, müşteriler, ayarlar, raporlar; her biri masaüstü (1440px) ve
    mobil (390px) genişlikte. Claude her görüntüyü AÇIP görerek analiz eder:
    tasarım diline uygunluk (Playfair/Inter, siyah + altın palet, boşluk ritmi),
    kırık ya da taşmış düzen, üst üste binen öğeler, yüklenmemiş görsel, okunmayan
    metin, header'ın şeffaf/koyu halleri. **Bulduğu her sorunu düzeltir, yeniden
    görüntü alır ve yeniden bakar; bu döngü son analizde sorun kalmayana kadar
    sürer.** Kanıt: `ls screenshots` çıktısı + her sayfa için tek satırlık görsel
    değerlendirme özeti ("landing masaüstü: temiz; mobil: hero başlığı taşıyordu,
    düzeltildi" gibi) terminalde gösterilir.

## 9. Kapsam dışı (gece görevi sapmasın)

Üyelik/kayıt, çoklu şube, SMS/e-posta/WhatsApp API bildirimi (buton sadece `wa.me`
linki), ödeme, video DOSYASI üretme/dönüştürme (hero-video.mp4 hazır verilir),
harici görsel/video servisi, mobil uygulama, çok dillilik, SEO/analitik. Bunlardan
herhangi birine girilmeyecek; kalan turlar kriter listesine harcanacak.
