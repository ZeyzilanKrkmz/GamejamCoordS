# Frontend Mimarisi

## 1. Mevcut mimariye uyum

Kaynak mimari kararları:

- `pnpm + Turborepo`
- `apps/web`: Next.js 16 App Router
- `apps/api`: NestJS 12, `/api/v1`
- `packages/contracts`: ortak Zod şemaları
- `packages/theme-engine`: tema JSON → güvenli CSS değişkenleri
- `packages/ui-tokens`: renk, tipografi, boşluk
- Better Auth ve first-party HttpOnly cookie
- Tarayıcı yalnız ana origin ile konuşur; `/api/*` Traefik üzerinden API'ye gider

Frontend hiçbir özellik için doğrudan PostgreSQL, pg-boss veya S3 erişimi yapmaz.

## 2. Önerilen route sahipliği

```text
apps/web/
├─ app/
│  ├─ (site)/
│  │  ├─ etkinlikler/
│  │  ├─ arsiv/
│  │  ├─ oyunlar/[gameSlug]/
│  │  └─ sertifika/[code]/
│  ├─ (auth)/
│  │  ├─ giris/
│  │  └─ aktivasyon/[token]/
│  ├─ lobi/
│  ├─ panel/[eventSlug]/
│  │  ├─ genel/
│  │  ├─ gorev-gunlugu/
│  │  ├─ egitim/
│  │  ├─ yoklama/
│  │  ├─ takim/
│  │  ├─ teslim/
│  │  ├─ basvurular/
│  │  ├─ kamp/
│  │  ├─ juri/
│  │  ├─ operasyon/
│  │  └─ ayarlar/
│  └─ sistem/
├─ features/
└─ ui/
```

Bu ağaç hedef sahipliği anlatır; mevcut repo oluşturulduğunda gerçek klasörler incelenmeden dosya adı/uzantısı varsayılmaz.

## 3. Özellik dilimleri

| Feature | UI kapsamı | API domaini |
|---|---|---|
| `lobby` | Etkinlik kartları, filtre, boş durum | identity, events |
| `event-shell` | Bağlam değiştirici, role göre nav, event identity | identity, events |
| `task-journal` | Görev, devlog, katkı izi | jam, tasks, devlog |
| `attendance` | Katılım, QR/kod, geçmiş, yönetim | attendance |
| `applications` | Dinamik form, dosya, durum | applications, forms |
| `admissions` | Asil/yedek, onay, davet | admissions, invitations |
| `training` | Program, materyal, S/C | trainings, materials, qa |
| `teams` | Üyeler, kurma sonucu, görev alanı | teams, creative-inputs |
| `submissions` | Yükleme, tarama, sürüm, final | submissions, games |
| `judging` | Atamalar, kriter, taslak, teslim | judging, awards |
| `operations` | Bütçe, sponsor, envanter, rapor | budget, sponsors, inventory, reports |
| `notifications` | Merkez, teslim durumu, SSE | notifications |

Bir feature başka feature'ın özel veri erişim katmanını doğrudan kullanmamalı; ortak sözleşmeler veya açık feature arayüzleri tercih edilir. Bu, API modüllerinin birbirinin repository'sine dokunmaması kuralının frontend karşılığıdır.

## 4. UI katmanları

```mermaid
flowchart TD
    A["App Router route/layout"] --> B["Feature page/composition"]
    B --> C["Feature components"]
    C --> D["Shared UI primitives"]
    C --> E["Typed API client"]
    E --> F["/api/v1 + contracts"]
    D --> G["ui-tokens + theme-engine"]
```

- Route/layout: oturum, event/role bağlamı, metadata ve genel kabuk.
- Feature composition: use-case'e ait veri ve sayfa bölümleri.
- Feature components: domain davranışı olan bileşenler.
- Shared UI: Button, Dialog, Tabs, Badge, Table gibi domain bağımsız primitifler.
- Typed API client: `packages/contracts` şemalarıyla istek/yanıt doğrulaması.

## 5. Server ve client sınırı

### Server tarafında tercih edilenler

- İlk oturum ve etkinlik/rol bağlamı çözümü
- Lobi etkinlik listesinin ilk render'ı
- Role göre `allowedNavigation`
- Hassas kaynağa erişim kararı
- Sayfa ilk verisi ve hata/403 yönlendirmesi
- Arşiv ve public içerik

### Client tarafı gerekenler

- Etkinlik/rol değiştiricinin açık/kapalı etkileşimi
- QR kamera akışı
- Form etkileşimi ve güvenli taslak deneyimi
- Katkı haritası tooltip/klavye dolaşımı
- JamDino animasyon durumu
- SSE bağlantısı ve canlı, kısmi güncelleme
- Dosya yükleme ilerlemesi

Client component sınırı sayfanın tamamına yayılmaz; etkileşimli ada olarak tutulur. JamDino nedeniyle ana sayfa içeriği client component'e dönüştürülmez.

## 6. Veri akışı ve cache

- İlk render verisi, route'un izin verilen bağlamıyla birlikte alınır.
- Mutasyonlar `/api/v1` sözleşmelerini kullanır.
- Kullanıcının rolü/izinleri için uzun ömürlü istemci cache'i yetki kaynağı değildir.
- Kabul, yoklama, teslim, jüri ve ödeme mutasyonları sunucu sonucuyla kesinleşir.
- Etkinlik değişiminde eski etkinliğe ait query/cache anahtarları yeni ekranda gösterilmez.
- Tema açıklama endpoint'i, açıklama zamanından önce veri döndürmez ve genel SSR cache'e girmez.
- GitHub verisi “son güncellendi” bilgisiyle backend önbelleğinden gelir; frontend doğrudan GitHub API'ye gitmez.
- İmzalı dosya URL'leri ihtiyaç anında alınır ve kalıcı state/log içine yazılmaz.

## 7. Event-role UI sözleşmesi

Route kabuğunun ihtiyaç duyduğu özet veri kavramsal olarak şunları içerir:

- Aktif etkinlik: kimlik, slug, ad, yıl, yaşam aşaması, tema sürümü
- Kullanıcının bu etkinlikteki doğrulanmış rolleri
- Aktif rol
- Role göre izin verilen alanlar/yetenekler
- Kritik tarihler
- Aktif yoklama özeti
- Bekleyen iş sayaçları

Bu özet, hassas aday verileri, özel notlar, jüri puanları veya açıklanmamış tema metni içermez.

## 8. Navigasyon üretimi

Sekme konfigürasyonu rol adı ile frontend'de körlemesine eşleştirilmez. Sunucunun doğruladığı yetenekler ile ürünün statik alan kataloğu kesiştirilir:

1. Statik katalog alanın rota, etiket, sıra ve ikonunu tanımlar.
2. Sunucu yetenekleri kullanıcının bu etkinlikte hangi alanları kullanabildiğini söyler.
3. UI kesişimi gösterir.
4. API yine her kaynakta Policy uygular.

Bu yöntem yeni rol kombinasyonlarında yanlış sekme sızıntısını azaltır.

## 9. Tema motoru

- `event_theme_versions.tokens` yalnız allowlist'teki görsel tokenlara çevrilir.
- Şema `packages/contracts` ile doğrulanır.
- Kontrast kontrolünden geçmeyen çift uygulanmaz; güvenli varsayılan kullanılır.
- Tema tokenları event workspace kökünde scope edilir; sistem paneli ve auth ekranını etkilemez.
- Arşiv rotası aktif tema değil, kilitlenmiş sürümü kullanır.

## 10. JamDino teknik yönü

Önerilen uygulama, özgün sprite atlasını CSS `steps()` benzeri basamaklı animasyonla kullanan küçük bir client component'tir.

- Canvas veya ağır oyun motoru gerekmez.
- Yalnız `transform` ve uygun sprite konumu değişir; layout tetikleyen sürekli animasyon yapılmaz.
- Görünmeyen sekmede durur.
- Bir sayfada tek örnek bulunur.
- Hareket olayları event bus karmaşıklığı kurmadan, yakın feature'ın doğrulanmış başarı olayıyla tetiklenir.
- Görsel asset ve davranış durum makinesi birbirinden ayrıdır.

## 11. ActivityGrid teknik yönü

- Sunucu gün bazında normalize edilmiş tarih ve yoğunluk verir.
- İstemci saat dilimi kaymalarına karşı tarih anahtarı açıkça tanımlanır; ürün raporları için Türkiye saat dilimi kullanılır.
- Kareler semantik bir liste/grid olarak erişilebilir; binlerce odak noktası yaratmamak için roving tabindex uygulanabilir.
- Mobil dönem penceresi UI tercihidir; API veri kaybı oluşturmaz.
- Görsel render başarısız olsa bile metinsel özet gösterilebilir.

## 12. Form ve doğrulama

- Ortak Zod sözleşmesi istemci ergonomisi ve sunucu doğrulaması için kullanılır.
- Sunucu doğrulaması nihai karardır.
- Dinamik başvuru formu `form_version` ile gönderilir; aktif form değişse bile eski taslak yanlış şemaya bağlanmaz.
- Hata eşlemesi alan bazında ve form özetiyle yapılır.
- Dosya yükleme, form gönderimi ve worker taraması ayrı durum makineleridir.

## 13. SSE ve canlı güncellemeler

SSE yalnız canlı deneyimi iyileştirir; kritik işlemin tek doğrulama kanalı değildir.

- Tema açıldı bildirimi geldiğinde gerçek tema endpoint'i tekrar çağrılır.
- Yoklama sayısı güncellenebilir; kayıt sonucu kendi mutation yanıtından doğrulanır.
- Bağlantı koptuğunda sayfa statik verisi çalışmaya devam eder.
- Yeniden bağlanma üstel beklemeli ve görünür durumlu olur.

## 14. Test sahipliği

| Seviye | Örnek |
|---|---|
| Unit | görev durum eşleme, tarih/yoğunluk dönüştürme |
| Component | context switcher klavye, join dialog hata durumu |
| Contract | API yanıtının ortak Zod şeması |
| E2E | lobi→etkinlik→rol, QR tekrar, teslim kilidi, jüri final |
| Visual | lobi, görev günlüğü, katkı izi, mobil sekme taşması |

## 15. Bilinmeyenler — kodlamadan önce doğrulanacak

- Gerçek repo ve mevcut bileşen kütüphanesi var mı?
- Paket yöneticisi/Next sürümü mimari defterdeki haliyle kurulmuş mu?
- Seçilen fontların lisansı ve Türkçe karakter kapsamı
- Etkinlik tema JSON şemasının kesin allowlist'i
- QR katılımın kamera dışında numeric/alphanumeric kod biçimi
- Görev günlüğü puan özetinin backend'de hangi endpoint'ten geleceği
- Mobil destek alt sınırı ve desteklenen tarayıcılar
- SSE kanal adları ve reconnect sözleşmesi

Bu bilinmeyenler çözülmeden agent API veya component prop'u uydurmamalıdır.
