# UI Profile — BAÜN Game Jam Platformu

> Keşif tarihi: 2026-12-08 · Kapsam: UI-0 (keşif). Bu dosya kod değil, doğrulanmış gerçeklerin ve bağlayıcı kararların kaydıdır.
> Her satır şu etiketlerden birini taşır: **[REPO]** repoda doğrulandı · **[DOC]** UI/UX dokümanlarından bağlayıcı karar · **[YOK]** repoda bulunmadı · **[?]** doğrulanmamış varsayım yasak, sahibine sorulacak.

## 0. Kritik bulgu: repo şu an frontend içermiyor

- **[REPO]** Git dalı `main`, **hiç commit yok**. Takip edilmeyen tek içerik `MDs/` klasörü.
- **[REPO]** `MDs/` içinde: `00`–`09` Markdown dosyaları (10 adet) ve `BAÜN Game Jam Platformu · Mimari Defteri.html`.
- **[YOK]** `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `turbo.json`, `next.config.*`, `apps/`, `packages/`, `AGENTS.md`, `CLAUDE.md`, `.claude/` (bu dosyadan önce), `docs/` (bu görevden önce) bulunmuyor.
- **Sonuç:** Mevcut component, token, route, auth, API client, test komutu, stil sistemi **yoktur**. Aşağıdaki "hedef" bilgileri **[DOC]** kaynaklıdır; hiçbiri koda karşı doğrulanmamıştır. İlk implementation agentı önce monorepo iskeletinin (Mimari Defter F0) kimde/hangi dalda olduğunu öğrenmelidir (bkz. §14).

## 1. Hedef frontend package ve route sahipliği

- **[DOC]** Monorepo: `pnpm + Turborepo`. Frontend: `apps/web` (Next.js 16, App Router). API: `apps/api` (NestJS 12, `/api/v1`). Worker: `apps/worker` (pg-boss).
- **[DOC]** Paketler: `packages/contracts` (Zod, ortak tipler), `packages/theme-engine` (tema JSON → CSS değişkenleri), `packages/ui-tokens` (renk/tipografi/boşluk), `packages/auth` (Better Auth), `packages/config` (tsconfig, oxlint, prettier), `e2e/` (Playwright + k6).
- **[DOC]** `apps/web` içinde: `app/`, `features/`, `ui/` ("kendi tasarım sistemi" — harici bileşen kütüphanesi varsayılmaz).
- **[DOC]** Hedef route ağacı (06 §2 + defter §2). Dosya adı/uzantısı repo oluşunca doğrulanır:

| Alan | Route grubu | Sahip |
|---|---|---|
| Vitrin / arşiv / oyun / sertifika | `app/(site)/etkinlikler`, `arsiv`, `oyunlar/[gameSlug]`, `sertifika/[code]` | `apps/web`, public shell |
| Giriş / aktivasyon | `app/(auth)/giris`, `aktivasyon/[token]` | auth shell |
| Lobi | `app/lobi` | feature `lobby`, lobby shell |
| Etkinlik çalışma alanı | `app/panel/[eventSlug]/{genel,gorev-gunlugu,egitim,yoklama,takim,teslim,basvurular,kamp,juri,operasyon,ayarlar}` | event workspace layout + feature dilimleri |
| Sistem | `app/sistem` | feature (henüz adlandırılmamış), system shell |

- **[DOC]** Feature dilimleri → API domain: `lobby`(identity,events) · `event-shell`(identity,events) · `task-journal`(jam,tasks,devlog) · `attendance` · `applications`(applications,forms) · `admissions`(admissions,invitations) · `training`(trainings,materials,qa) · `teams`(teams,creative-inputs) · `submissions`(submissions,games) · `judging`(judging,awards) · `operations`(budget,sponsors,inventory,reports) · `notifications`.
- **Sahiplik kararları (hedef):**
  - `/lobi` → `features/lobby`; layout `app/lobi/layout`.
  - `/panel/[eventSlug]/**` → `app/panel/[eventSlug]/layout` = **Event workspace shell** (`GlobalTopBar`, `EventContextSwitcher`, `EventIdentityRow`, `RepoTabNav`) → `features/event-shell`.
  - `/panel/[eventSlug]/genel` → `features/event-shell` (ortak bölümler) + rol varyantı kompozisyonları ilgili feature'lardan.
  - Görev Günlüğü, ActivityGrid, `QuestCard`, `DevlogComposer`, JamDino/CompanionLane → `features/task-journal` (JamDino/CompanionLane gerçekten paylaşılacaksa `ui/` veya `features/companion` — **karar bekliyor**).
  - Yoklamaya katıl / `AttendanceQuickAction` / `AttendanceJoinDialog` / eğitmen QR → `features/attendance`.
  - Takım → `features/teams`; Teslim/sürüm → `features/submissions`; Jüri → `features/judging`; Organizatör operasyon → `features/operations`; Sistem yönetimi → `app/sistem` + (feature adı belirlenecek).
  - Domain-bağımsız primitifler (Button, Dialog, Drawer, Tabs/Nav, Badge, Tooltip, Toast, Skeleton, DataTable, FileUpload…) → `apps/web/ui/`. Tokenlar → `packages/ui-tokens`; tema → `packages/theme-engine`.

## 2. Framework, styling ve render modeli

- **[DOC]** Next.js 16 App Router. **[?]** Gerçek sürüm, React sürümü, TypeScript — repo yok.
- **[?] Styling sistemi (CSS Modules / Tailwind / vanilla-extract / diğer) dokümanlarda seçilmemiş ve repoda yok.** Hiçbir agent bir teknoloji varsaymamalı; UI-1 başlamadan sahipten alınmalı (bkz. §14, B-1). `packages/ui-tokens` + `theme-engine`'in "CSS değişkenleri" üretmesi **[DOC]** → token tüketimi CSS custom property tabanlı olacak; bu, Tailwind'i dışlamaz ama seçmez.
- **[DOC]** Render modeli: sunucu bileşenleri varsayılan; client bileşenler **etkileşimli ada** olarak kalır. JamDino yüzünden sayfa client'a dönmez.
  - Server: oturum ve event/rol bağlamı, lobi ilk render, `allowedNavigation`, ilk sayfa verisi, 403 yönlendirmesi, arşiv/public.
  - Client: EventContextSwitcher açma/kapama, QR kamera, form etkileşimi, ActivityGrid tooltip/klavye, JamDino animasyon durumu, SSE, dosya yükleme ilerlemesi.

## 3. Design tokenlar (hedef sözleşme — **[DOC]**, kodda henüz yok)

Kaynak: `04-GORSEL-TASARIM-SISTEMI.md`. Bu değerler başlangıç sözleşmesidir; uygulamada gerçek kontrast ölçümü yapılır, başarısız çiftler ayarlanır.

**Renk (koyu tek tema):** canvas `#0D1117` · surface-1 `#161B22` · surface-2 `#1C2128` · surface-inset `#010409` · border `#30363D` · border-muted `#21262D` · text-strong `#F0F6FC` · text `#E6EDF3` · text-muted `#8B949E` · link/focus `#58A6FF` · green `#3FB950` · green-strong `#2EA043` · warning `#D29922` · danger `#F85149` · info `#A5D6FF` · purple `#BC8CFF` (jüri/özel bağlam, durum rengi değil).

**Katkı yoğunluğu:** L0 `#161B22`+`#30363D` sınır · L1 `#0E4429` · L2 `#006D32` · L3 `#26A641` · L4 `#39D353`.

**Tipografi:** UI `Inter` veya seçilecek okunaklı sans (Türkçe kapsamı doğrulanacak) · mono `Geist Mono` benzeri · piksel font yalnız logo/kısa başlık/rozet (Türkçe karakter destekli, lisanslı — **[?]** henüz seçilmedi). Ölçek: Display 32/40 · H1 24/32 · H2 20/28 · H3 16/24 600 · Body 14/22 · Small 12/18 · Mono label 12/16.

**Boşluk:** 4, 8, 12, 16, 24, 32, 48. **Yerleşim:** içerik max 1280px · top bar 64 (mobil 56) · repo sekme satırı ~48 sticky · form genişliği ~720 · dokunma hedefi ~44 (ve WCAG 2.2 24×24 minimum) · kart iç boşluğu 16 (yoğun) / 24.

**Radius:** 6 varsayılan · 12 büyük diyalog/drawer · piksel öğeler 0–4. **Sınır:** çoğunlukla 1px border. **Gölge:** yalnız katman ayrımı, düşük yoğunluk.

**Motion:** mikro 120–180 ms · panel/drawer 180–240 ms · JamDino `steps()` basamaklı · `prefers-reduced-motion` altında JamDino sabit idle, zıplama/koşu/konfeti/parallax kapalı.

**Breakpoint:** token olarak **tanımlı değil**. 07 §9 yalnızca test genişlikleri verir: 1440/1280, 1024/768, 390/360, 320 (reflow). Gerçek breakpoint'ler UI-1'de `ui-tokens`'a kararlaştırılarak eklenir (B-5).

**Tema sınırı:** `theme-engine` yalnız banner/kapak, vurgu rengi + güvenli kontrast çifti, piksel desen varyantı, logo değiştirebilir. Semantik renkler, odak, ana metin kontrastı, form davranışı, yetki/görünürlük değiştirilemez. Tokenlar event workspace kökünde scope edilir; `/sistem` ve auth etkilenmez. Arşiv kilitli tema sürümünü kullanır.

## 4. Yeniden kullanılabilecek componentler

**Repoda yeniden kullanılabilir hiçbir component yok.** Button, Input, Dialog, Drawer, Tabs, Badge, Tooltip, Toast, Table, Card, Skeleton, navigation — hepsi **[YOK]**. UI-1 bunları `apps/web/ui/` altında üretecek (kendi tasarım sistemi **[DOC]**; harici kütüphane/shadcn/Radix **varsayılmaz**, seçim ayrıca onaylanır — B-2).

Doküman sözleşmesiyle adlandırılmış (05) component'ler — hepsi üretilecek:

| Katman | Bileşenler |
|---|---|
| Kabuk | `GlobalTopBar`, `EventContextSwitcher`, `EventIdentityRow`, `RepoTabNav`, `PageHeader`, `CompanionLane` |
| Domain | `AttendanceQuickAction`, `AttendanceJoinDialog`, `ActivityGrid`, `JamDino`, `QuestCard`, `DevlogComposer`, `CriticalDate`, `PermissionBoundary` |
| Ortak | `StatusBadge` (neutral/info/success/warning/danger/locked/archived), `AsyncState`/bildirim, `DataTable`, `FileUpload` (idle→selected→uploading→uploaded-pending-scan→clean/rejected→processing→ready/failed) |

## 5. Layout ve navigasyon kuralları (bağlayıcı)

- **[DOC]** Üç katman: Public shell · Lobby shell · Event workspace shell.
- **[DOC]** Workspace sırası: Global top bar → Event identity row → Repo tab bar → Page header → Content (max genişlik) → Companion lane.
- **[DOC]** Repo sekmeleri **gerçek URL rotası/link**; sahte sekmeyle state saklanmaz. Aktif: alt çizgi + `aria-current`. Mobilde yatay kaydırma, aktif sekme görünür alana getirilir; taşan sekmeler "Daha fazla" altında aynı URL'lerle.
- **[DOC]** Rol sekme setleri (01 §7): Başvuru sahibi: Genel·Başvurum·Durum·Duyurular · Katılımcı: Genel·Görev Günlüğü·Eğitim·Yoklama·Takım·Teslim·Destek · Eğitmen/Yrd.: Genel·Program·Materyaller·Soru-Cevap·Yoklama·Hakediş · Jüri: Genel·Atamalarım·Puanlama·Kurallar·Sonuçlar · Organizatör: Genel·Başvurular·Kamp·Yoklama·Takımlar·Jam·Teslimler·Jüri·Medya·Operasyon·Ayarlar · Sistem: `/sistem` → Kullanıcılar·Etkinlikler·Denetim·Servis Durumu.
- **[DOC]** Nav üretimi: statik alan kataloğu ∩ sunucu yetenekleri; rol adı → sekme körlemesine eşleştirilmez. Yetkisiz sekme DOM'a hassas veri ile basılmaz.
- **[DOC]** Bağlam değişimi: etkinlik değişince alan yeni rolde izinliyse korunur, değilse `genel`; rol değişince alan yoksa `genel` + açıklama; kaydedilmemiş form varsa uyarı. Kaydedilmiş seçim tercihi yetki sayılmaz.
- **[DOC]** URL: `/panel/[eventSlug]/<alan>?rol=<role>`; `rol` yalnız görünüm bağlamı. Geçersiz rol → kullanıcının aynı etkinlikteki ilk geçerli rolüne yönlendirme + bildirim. Erişim kalkmış deep link → "Bu etkinliğe erişimin artık yok" durumu (403 sayfası değil).
- **[DOC]** Giriş sonrası normal akış `/lobi`; yetkili deep link doğrudan açılabilir. Lobi zorunlu ara yönlendirme değildir.
- **[DOC]** Sayfa başına tek baskın primary action; kartta birden fazla primary yok.

## 6. Auth, API, state ve cache sınırları

- **[DOC]** Better Auth, first-party `HttpOnly · Secure · SameSite=Lax` cookie. Tarayıcı yalnız ana origin ile konuşur; `/api/*` Traefik üzerinden NestJS'e gider (CORS yok). Oyunlar ayrı `play` alan adında (aynı eTLD+1 değil, cookie yok, CSP `frame-ancestors`).
- **[DOC]** Yetki: `RoleGuard` (bu etkinlikte bu rol var mı) + `Policy` (kaynak ona açık mı) — **sunucuda**. UI görünürlüğü güvenlik değildir.
- **[DOC]** Typed API client, `packages/contracts` Zod şemalarıyla istek/yanıt doğrulaması. Sunucu doğrulaması nihai.
- **[YOK/?]** API client, contract şemaları, event-role özet endpoint'i, hata zarfı (`correlationId` alanı vs.), `allowedNavigation` biçimi — gerçek tanım yok; **uydurulmayacak**.
- **[DOC]** Workspace shell'in ihtiyaç duyduğu özet: aktif etkinlik (id, slug, ad, yıl, aşama, tema sürümü), doğrulanmış roller, aktif rol, izinli alanlar/yetenekler, kritik tarihler, aktif yoklama özeti, bekleyen iş sayaçları. **Aday verisi, özel not, jüri puanı, açıklanmamış tema içermez.**
- **[DOC]** Cache/state: izin/rol için uzun ömürlü istemci cache'i yetki kaynağı değil; etkinlik değişince eski etkinliğe ait cache anahtarları gösterilmez; kabul/yoklama/teslim/jüri/ödeme mutasyonları sunucu sonucuyla kesinleşir (iyimser güncelleme yok); tema endpoint'i açıklama zamanından önce veri döndürmez ve genel SSR cache'ine girmez; imzalı URL'ler anında alınır, state/log'a yazılmaz; GitHub verisi backend önbelleğinden ("son güncellendi").
- **[DOC]** Frontend doğrudan PostgreSQL, S3, pg-boss veya GitHub API ile konuşmaz.
- **[DOC]** SSE yalnız canlı iyileştirme; kritik doğrulama kanalı değil; üstel bekleme ile yeniden bağlanma, görünür durum. **[?]** Kanal adları/reconnect sözleşmesi tanımsız.
- **[?]** State/data-fetching kütüphanesi (React Query/SWR/yalnız RSC) seçilmedi.
- **[DOC]** Formlar: Zod ortak sözleşme; dinamik başvuru formu `form_version` ile; dosya yükleme/form gönderimi/worker taraması ayrı durum makineleri.

## 7. Responsive ve erişilebilirlik yaklaşımı

- **[DOC]** Hedef WCAG 2.2 AA (sertifika iddiası değil; gerçek test gerekir). Normal metin ≥4.5:1, non-text ≥3:1, odak halkası ≥3:1, renk tek başına anlam taşımaz.
- **[DOC]** Landmark'lar (header/nav/main), tek `h1`, link=navigasyon/button=eylem, dialog/drawer: Escape + odak hapsi + tetikleyiciye dönüş, sticky çubuklar odağı örtmez.
- **[DOC]** ActivityGrid: roving tabindex + ok tuşları, hover+focus+dokunma, metinsel özet, gelecek/boş/veri-yok metinle ayrı, etkileşim hedefi ≥24×24.
- **[DOC]** QR: kamera tek yöntem değil, elle kod her zaman; izin öncesi neden açıklaması; diyalog kapanınca kamera durur; canlı bölge ölçülü.
- **[DOC]** Reflow 320'de sayfa yatay kaymaz (grid/tablo yerel kayar); %200 zoom'da top bar/sekmeler üst üste binmez; skeletonlar nihai boyuta yakın; CompanionLane yüksekliği önceden ayrılır (CLS yok).
- **[DOC]** Performans: JamDino tek küçük sprite atlası (GIF/video yok), kapaklar lazy, görünmeyen animasyon durur, oyun iframe lazy.
- **[YOK]** Localization altyapısı: i18n kütüphanesi yok. UI Türkçe, metinler `09-ICERIK-VE-MIKRO-METIN.md` sözlüğünden; **[?]** metinlerin sabit mi kataloglu mu tutulacağı karara bağlanmalı (B-9). Saat dilimi: Türkiye saati (ActivityGrid günlük anahtarı dahil).

## 8. Test / build / lint komutları

- **[YOK]** Repoda hiçbir script yok; komut uydurulmaz.
- **[DOC]** Hedef araçlar: oxlint + prettier (`packages/config`), typecheck, birim/component/contract testleri, Playwright E2E (+ k6), görsel regresyon, CI'da gitleaks (F0). Gerçek komut adları iskelet kurulunca bu dosyaya eklenmeli.
- **[DOC]** Test sahipliği: Unit (görev durum eşleme, tarih/yoğunluk dönüşümü) · Component (switcher klavye, join dialog hata) · Contract (Zod) · E2E (lobi→etkinlik→rol, QR tekrar, teslim kilidi, jüri final) · Visual (lobi, görev günlüğü, katkı izi, mobil sekme taşması).

## 9. Bağlayıcı ürün/güvenlik kararları (özet)

1. `rol` query'si yetki değil; görünmeyen nav güvenlik değil; event-role erişimi sunucuda.
2. Hassas veri (aday, özel not, jüri puanı, açıklanmamış tema, transkript) client preload/cache/hidden DOM'a girmez.
3. Tema, sonuç, teslim kilidi **sunucu/DB saatiyle**; istemci saati karar vermez. Geri sayım yalnız görsel.
4. Yoklama başarısı yalnız sunucu doğrulamasından sonra; QR'ı istemci çözümleyip yetki kararı vermez, ham değeri API'ye yollar; mükerrer = hata değil ("Katılımın zaten alınmış").
5. Tarama tamamlanmadan upload başarı sayılmaz; teslim sürümleri değişmez; süre dolunca 423 → form kaybolmaz, kilit nedeni + mevcut sürümler görünür.
6. Kabul, yoklama, teslim finali, jüri teslimi, ödeme, yayın: iyimser güncelleme yok. Kontenjan 409 → "Son kontenjan az önce doldu", sahte başarı yok. E-posta teslimi kararın kaynağı değil.
7. Jüri yalnız kendi atamaları/puanları; başkasının puanı sonuç açıklanana kadar yok; iframe ayrı origin; puan formu iframe'den bağımsız klavye erişimli.
8. Sistem yöneticisi aday puanlama/jüri CTA'sı görmez; gerekirse kendine etkinlik rolü atar (audit).
9. Gamification kabul/jüri/ödeme/akademik değerlendirmeyi etkilemez. Katkı = sunucu özetlediği "etkinlik düzeyi" 0–4; UI puan hesaplamaz; herkese açık bireysel liderlik tablosu yok.
10. JamDino: özgün asset (Chrome dinozoru kopyası yok), `CompanionLane` dışına çıkmaz, sayfada tek örnek, animasyon yalnız sunucu başarısından sonra, hata/ret/ödeme/disiplin mesajı vermez, dekoratifse erişilebilir ağaçtan çıkar.
    - **İstisna (2026-12-13):** yalnızca `/` (landing) rotasında giriş sekansı ve scroll ilerleme rayı için istisna tanınmıştır; `/panel` altında katı kurallar devam eder. Aynı kapsamda madde 13'teki neon yasağı da landing için esnetilmiştir (tema kasası çerçevesi panelde neonsuz kullanılır).
    - **Karakter sapması (2026-12-13, kullanıcı onayı):** JamDino proje sahibinin verdiği 26×24 mor tonlu VR gözlüklü çizimdir (`features/companion/JamDinoArt.tsx`). Parlama, diken dönüşümü ve süzülme yalnız landing'de (`glow`); panelde durağan ve parlamasız.
11. Ton: suçlamayan; ne oldu + veri korunuyor mu + sonraki adım. Hata mesajı iç ayrıntı içermez, `correlationId` kopyalanabilir.
12. Kullanıcının hatalı form girdisi hata sonrası silinmez. Kaydedilmemiş form → bağlam değişiminde uyarı.
13. Kaçınılacak görünüm: neon, glass, mor-mavi AI gradyanı, ağır gölge, her kartta parlama, GitHub birebir kopya.
14. Karar önceliği (00): güvenlik/yetki/veri bütünlüğü > Mimari Defter yaşam döngüsü ve modül sınırları > paket akış kararları > ortak bileşen/tasarım sistemi > ekran estetiği.

## 10. Gözlenen eksikler (repo ↔ doküman)

- Frontend iskeleti, lockfile, CI, lint/test altyapısı, token paketi, primitive'ler: **hiçbiri yok**.
- Styling, state/fetch kütüphanesi, i18n, font dosyaları/lisansları, ikon ailesi, sprite asset'i: seçilmemiş/yok.
- Contract/API şemaları ve event-role özet endpoint'i: yok.

## 11. Dokümanlar arası çelişki ve boşluklar (sessizce uyarlanmadı)

1. **Yaşam döngüsü etiketleri tutarsız:** 01 §4 lobi kartı aşamaları = Başvuru, Seçim, Kamp, Game Jam, Jüri, Sonuç, Arşiv (7); 01 §9 ayrıca "Kabul" ekler; 09 §3 = Taslak, Başvuru, Seçim, Kabul ve Onay, Eğitim Kampı, Game Jam, Jüri, Sonuç, Tamamlandı, Arşiv (10). Backend enum'u ve tek etiket sözlüğü netleşmeli.
2. **Rota ağacı eksik:** 06 §2 yalnız 11 panel segmenti listeler; 01 §7'deki sekmelerin çoğu (`basvurum`, `durum`, `duyurular`, `destek`, `program`, `materyaller`, `soru-cevap`, `hakedis`, `atamalarim`, `puanlama`, `kurallar`, `sonuclar`, `takimlar`, `jam`, `teslimler`, `medya`) için rota segmenti tanımlı değil. `/sistem` alt rotaları da tanımsız. `/lobi` ve `/panel` için `(workspace)` grup düzeni belirtilmemiş. Slug'lar öneri; uydurulmadan onaylanmalı.
3. **Route param adı:** Defter `app/panel/[event]/...`, 06 `panel/[eventSlug]`. 06 sürümü esas alındı; teyit gerek.
4. **`rol` parametresi değerleri:** yalnız `participant` örneği var; diğer rol anahtarları (ör. `organizer`, `jury`) tanımsız.
5. **Sistem yöneticisi transkripti:** Defter yetki matrisinde "Transkript görüntüle" Sistem yön. = ● (tam), 02/03 görev ayrılığı vurgusu ile gerilim; UI için "sistem yöneticisi aday verisini görür mü?" netleşmeli.
6. **Halkın favorisi oyu ve Medya/duvar:** Defter yetki matrisinde var; UI belgelerinde ekran/sekme tanımı yok (E01–E13 dışı). Jüri "Sonuçlar" sekmesi mi, ayrı alan mı belirsiz.
7. **JamDino hata davranışı:** 03 E04 "kısa duraklama + yardımcı mesaj", 04 §8 "hata/ret için karakter animasyonu yok", 09 §13 "hata kararlarını konuşmaz" → birlikte okunursa uyumlu (animasyon yok, yardım mesajı normal bileşenden); not edildi.
8. **Backlog numaralandırması:** `08` UI-0…UI-8 (9 adım); bu görevin backlog'u UI-1…UI-10. Eşleme `docs/ui/10-UI-IMPLEMENTATION-BACKLOG.md` başındaki tabloda.
9. **Organizatör yoklama hızlı eylemi:** 01 yalnız katılımcıyı sayar, 05 organizatör ve eğitmen varyantlarını da tanımlar → 05 esas alındı (organizatör = izleme).
10. **Stack sürümleri (Next 16, NestJS 12):** yalnızca dokümanda; repoda doğrulanamadı.

## 12. Hedef sahiplik özeti (kısa)

| Kavram | Sahip (hedef) |
|---|---|
| `/lobi` | `app/lobi` + `features/lobby` |
| Etkinlik+rol değiştirici, EventIdentityRow, RepoTabNav | `features/event-shell` (client ada: yalnız switcher) |
| Workspace shell | `app/panel/[eventSlug]/layout` |
| Görev Günlüğü, ActivityGrid | `features/task-journal` |
| JamDino/CompanionLane | `features/task-journal` veya paylaşılan `ui/` (karar bekliyor) |
| Yoklama | `features/attendance` |
| Takım / Teslim | `features/teams` / `features/submissions` |
| Jüri puanlama | `features/judging` |
| Organizatör operasyon | `features/operations` |
| Sistem yönetimi | `app/sistem` |

## 13. Güncelleme kuralı

İskelet/ilk kod gelince §0, §2, §4, §8 **repo gerçeğiyle** yeniden yazılmalı ve **[DOC]** etiketli satırlar **[REPO]**'ya çevrilmeli veya çelişki olarak §11'e taşınmalı.

## 13.1 Alınan kararlar (2026-12-08, kullanıcı)

- **B-0:** İskeleti Claude kurdu (kök manifestler, `apps/web`, `packages/ui-tokens`); bağımlılık kurulumunu (`pnpm install`, Docker vb.) kullanıcı yapar.
- **B-1:** Styling = **CSS Modules + CSS custom properties** (`packages/ui-tokens/src/tokens.css`).
- **B-2:** Primitive'ler **Radix UI Primitives** (headless) üzerine kurulur: Dialog (Drawer dahil), Tooltip, Tabs, Toast. Stil CSS Modules ile; navigasyon sekmeleri Radix Tabs değil gerçek link (`RepoTabNav`).
- **B-3 (iskelet sürümleri, npm'den):** next ^16.5.1, react ^19.3.1, typescript ^5.9.3 (7.x bilinçli kullanılmadı), turbo ^2.11, oxlint ^1.97. `pnpm` sürümü `packageManager`'da 10.0.0 olarak varsayıldı — **makinedeki pnpm çalışmıyor, doğrulanmadı**.
- **B-5:** Breakpointler 360 / 768 / 1024 / 1280 (`tokens.css` içinde `--bp-*`; media query'lerde literal px). Test genişlikleri ayrıca 320 reflow, 390, 1440.
- **UI-1 durumu (yazıldı, DERLENMEDİ/TEST EDİLMEDİ):** `apps/web/ui/` altında Button/IconButton, Field, StatusBadge, Skeleton, StateMessage, Dialog (+drawer varyantı), Tooltip, Toast. Eksik: Tabs/Nav (`RepoTabNav` UI-3), kontrast ölçümü, component testleri, örnek/galeri sayfası, çizgi ikon ailesi (B-15), font (B-4).
- **UI-2 durumu (typecheck/lint/build geçti; tarayıcıda görsel/klavye testi YOK):** `features/event-shell` (WorkspaceShell, GlobalTopBar, EventIdentityRow, PageHeader, CompanionLane yer tutucu, WorkspaceFrame, geçici tipler/etiketler), `features/lobby` (LobbyView, EventCard, RoleChooser), rotalar `/lobi`, `/panel/[eventSlug]/genel`; `ui/CriticalDate`, `ButtonLink`.
  - Veri katmanı **uydurulmadı**: `features/lobby/data.ts` ve `features/event-shell/data.ts` bağlanana kadar `unavailable` döner → gerçek rotalar hata durumunu gösterir. Sahte veri yalnız dev önizlemede (`/ui-galerisi/lobi`, `/ui-galerisi/shell`, `fixtures.ts`).
  - **Next 16 gerçeği (docs/ okundu):** `params`/`searchParams` Promise; layout'lar gezintide yeniden render olmaz ve `searchParams` okuyamaz → bağlam çözümü layout'ta değil **sayfada** `WorkspaceFrame` ile yapılır (yetki bayatlamasını önler). `?rol=` yalnız ipucudur.
  - Geçici varsayımlar (B-8): lobi gruplama (arşiv→Geçmiş, `draft`→Yaklaşan, kalan→Devam eden), aşama/rol enum anahtarları, `accessExpiresAt` alanı.
  - Bilerek eksik: göreli süre ("2 saat kaldı") — istemci saatine bağlı olacağı için ayrı client bileşeni gerekir; tema scope (`theme-engine`) bağlanmadı; auth/oturum yok; `/giris` yok; sekmeler/switcher UI-3.
- **UI-3 durumu (typecheck/lint/build geçti; tarayıcı etkileşim testi YOK):** `RepoTabNav` (link sekmeleri, `usePathname` ile aktif — layout'ta değil sayfada render edildiği için `useSelectedLayoutSegment` kullanılmadı), `EventContextSwitcher` (masaüstü diyalog / mobil drawer, arama, rol listesi, `bildirim` anahtarlı bağlam mesajı, kaydedilmemiş form onayı via `useRegisterUnsaved`), `nav-catalog.ts` (statik katalog ∩ `allowedAreas`; segment adları GEÇİCİ).
- **UI-4 durumu (typecheck/lint/build geçti; tarayıcı testi YOK):** `features/participant-overview` (7 bağımsız bölüm: loading/ready/empty/error), `/panel/[eventSlug]/genel` yalnız `participant` rolü için; diğer roller yalnız başlık. Veri `unavailable` → sayfa hata kartı. Önizleme: `/ui-galerisi/genel?durum=aktif|pasif|bos|kismi-hata|yukleniyor`.
  - **Doküman gerilimi:** 01 §/04 "sayfada tek baskın primary" ↔ 02/05 "Yoklamaya katıl birincil yeşil hızlı eylem". Aktif yoklamada iki primary çıkar. Önizlemede hızlı eylem secondary yapıldı; **ürün kararı gerekli**.
  - Katkı izi mini görünümü `activityGridSlot` ile UI-5'te bağlanacak.
- **UI-5 durumu (typecheck/lint/build geçti; sunucu render doğrulandı; TARAYICIDA animasyon/klavye/dokunma testi YOK):**
  - `features/companion`: özgün piksel sprite (`sprite.ts`, 24×14, SVG rect — yer tutucu sanat, tasarımcı değiştirebilir), `JamDino` (idle/walk/run/jump/sleep/celebrate), `CompanionProvider` (tek örnek, olay kuyruğu, `trigger()` yalnız sunucu başarısından sonra çağrılmalı), `CompanionLane` (workspace + lobi), `CompanionMood`. Reduced-motion = sabit idle; sekme gizliyken animasyon duraklar.
  - `features/task-journal`: `ActivityGrid` (role=grid, roving tabindex, ok tuşları/Home/End, hover+odak+tıklama aynı detay satırı, lejant 0–4, gelecek=çapraz desen, 6 durum), `QuestCard`, `DevlogComposer`/`DevlogDialog` (gönderim fonksiyonu prop; sahte API yok; hatada metin korunur), `TaskJournalView` (Bugün/Günlük/Katkı izi + Ben/Takımım linkleri), rota `/panel/[eventSlug]/gorev-gunlugu`. `devlogAction` API (B-10) gelene kadar bağlı değil.
  - Önizleme: `/ui-galerisi/gorev-gunlugu?gorunum=…&kapsam=…&durum=dolu|bos|hata|yukleniyor|onbellek|aralik-yok|bos-aralik` (+ dinozor tetik düğmeleri).
  - Bilerek eksik: dönem seçici/mobil 12–14 hafta penceresi (şimdilik yerel yatay kaydırma + sona kaydır), ay etiketleri, "Zamanı yaklaşanlar" grubu (istemci saati gerektirir), dosya eki, Markdown, organizatör özet kapsamı, konuşma balonunun lobi metni.
  - Not: grid etkileşim hedefi 12px (coarse pointer'da 16px); WCAG 2.2 hedef boyutu "eşdeğer" yolla (tek tab durağı + ok tuşları) karşılanıyor — gerçek denetimle doğrulanmalı.
- **UI-6 durumu (typecheck/lint/build geçti; sunucu render doğrulandı; KAMERA/QR TARAMA, odak ve klavye gerçek tarayıcıda TEST EDİLMEDİ):**
  - Yeni bağımlılıklar (kullanıcı onayıyla): `jsqr` (yalnız çözümleme; kamera akışı `QrScanner`'da `getUserMedia`+canvas), `qrcode` + `@types/qrcode` (eğitmen QR üretimi). `qr-scanner` bilerek seçilmedi (2022'den beri güncel değil, worker/Turbopack riski).
  - `features/attendance`: `AttendanceQuickAction` (rol varyantları), `AttendanceJoinDialog` (kamera/elle kod, izin öncesi açıklama, reddedilince elle girişe geçiş, 09 §6 metinleri, hatada girdi korunur, çift gönderim yok), `ParticipantAttendanceView` (`%80 · 8/10 oturum`, tablo→mobilde kart), `InstructorSessionPanel` (QR, geri sayım yalnız görsel, tam ekran, canlı sayı, manuel değişiklik gerekçe zorunlu, onaylı kayıt → "Düzeltme ekle", oturum kapatma onayı), `actions.ts` (`joinAttendance` server action: **bağlanana kadar asla başarı döndürmez** → UI "Katılım doğrulanamadı… kaydın alınmış sayılmıyor").
  - Rota `/panel/[eventSlug]/yoklama` (participant/instructor/organizer varyantları; veri `unavailable`), hızlı eylem `WorkspaceFrame` içinden `context.attendance` ile bağlandı (alan GEÇİCİ).
  - Önizleme: `/ui-galerisi/yoklama?gorunum=katilimci|egitmen|organizator&durum=active|closed|joined&sonuc=basari|duplicate|expired|wrong|invalid|hata|yavas`.
  - Bilerek eksik: yazma API'leri (`onManualChange`/`onCloseSession` gerçek bağlama), "Yoklama başlat" oturum açma akışı, mazeret iş akışı, SSE ile canlı sayı (B-13), organizatör izleme ayrıntısı, sistem saati sapmasına karşı sunucu zamanı referansı (geri sayım istemci saatine bakar; yalnız görsel), QR yenileme kanalı.
  - Gerilim sürüyor: hızlı eylem varsayılan primary (02/05); genel sayfadaki "Şimdi yapılacak" da primary (04) → ürün kararı.
- **UI-7 durumu (typecheck/lint/build geçti; sunucu render doğrulandı; dosya seçimi, adım gezintisi, odak/klavye gerçek tarayıcıda TEST EDİLMEDİ):**
  - Yeni ortak primitive'ler: `ui/FileUpload` (idle→selected→uploading→uploaded-pending-scan→clean/rejected→processing→ready/failed; yükleme ≠ temiz), `ui/DataTable` (ready/loading/empty/filtered-empty/error, `aria-sort`, sayfalama, mobilde kart).
  - `features/applications`: `ApplicationForm` (sürümlü dinamik form, URL'de `?adim=`, hata özeti + odak, hata sonrası veri korunur, transkript `clean` olmadan gönderim engeli), `ApplicationFormConnected` + `actions.ts` (sunucu eylemleri bağlanana kadar HİÇBİR ZAMAN başarı döndürmez), `ApplicantStatusView` (zaman çizgisi, Asil/Yedek/Ret, e-posta gecikmesi, kabul onayı sunucu sonucuyla), `CandidateReview` (kriter puanı, ağırlıklı toplam, özel not, imzalı transkript URL'si istek anında ve kalıcılaştırılmaz, karar + 409 kontenjan → yedek önerisi).
  - Rotalar: `/panel/[eventSlug]/basvurum` · `durum` · `basvurular` (yalnız organizer; `system_admin` için yetki yok durumu — sunucu da reddetmeli). Segment adları GEÇİCİ.
  - Önizleme: `/ui-galerisi/basvuru?gorunum=form|durum|aday` + alt parametreler (sayfa kaynağındaki yorumda).
  - **Hata dersi:** `"use client"` dosyasından dışa aktarılan DEĞER (sabit/obje) sunucu bileşeninde `undefined` gelir → bu tür sabitler istemci olmayan `labels.ts` dosyalarında tutulmalı (`CANDIDATE_STATUS` düzeltildi).
  - Bilerek eksik: `/etkinlikler/[eventSlug]` public vitrin + Başvur CTA, `/giris`, `/aktivasyon/[token]` (auth sağlayıcısı yok), kurumsal e-posta doğrulama adımı, Duyurular sekmesi, tarama durumu yoklaması (B-13), organizatör aday filtreleri/sıralama düzeltmesi (gerekçeli manuel sıra), asil/yedek toplu yönetimi, aday sıralama listesi, dosya sürükle-bırak.
- **UI-8 durumu (typecheck/lint/build geçti; sunucu render doğrulandı; yükleme, final onayı, iframe ön izleme gerçek tarayıcıda TEST EDİLMEDİ):**
  - Ortak: `lib/result.ts` (`Result<T>`, `unavailable()`), `event-shell/RolePage` (rol varyantı → yükle → hazır/hata iskeleti).
  - `features/submissions`: `SubmissionPanel` (sunucu kaynaklı son tarih/uzatma, kilit (423) → yükleme formu kalkar, sürüm tablosu değişmez sürümler + hash, durumlar 09 §8 metinleriyle, "Final yap" onaylı ve geri alınamaz uyarılı, yalnız `ready` sürüm final olabilir), `SubmissionPanelConnected` (File→FormData), `actions.ts` (başarı döndürmez). Ön izleme iframe'i `sandbox="allow-scripts allow-pointer-lock"`, `referrerPolicy=no-referrer`, URL istek anında alınır ve ANA ORIGIN ile aynıysa reddedilir (ayrı alan adı bekleniyor).
  - `features/training` (program/materyal/S-C, sunucu bileşeni) ve `features/teams` (üyeler, kurma sonucu, tema kilidi: `locked` iken tema metni HİÇ render edilmez; payload'da da olmamalı).
  - Rotalar: `/panel/[eventSlug]/egitim` · `takim` · `teslim` (segment adları GEÇİCİ). Önizleme: `/ui-galerisi/teslim?gorunum=teslim|egitim|takim` + alt parametreler (sayfa yorumunda).
  - Bilerek eksik: eğitmen/organizatör eğitim yönetimi (oturum/materyal oluşturma), S/C soru sorma formu, takım içi görev alanı düzenleme, teslim için SSE tarama durumu (B-13), oyun yayın onayı (organizatör), tema açıldığında yeniden getirme (SSE), eğitim ve takım için organizatör görünümleri.
  - Açık bloker: oyun ön izlemesi için ayrı origin/alan adı kararı (B-12).
- **UI-9 durumu (typecheck/lint geçti; `next build` bu dilimde ÇALIŞTIRILMADI; sunucu render dev'de doğrulandı; puan formu etkileşimi/klavye/iframe gerçek tarayıcıda TEST EDİLMEDİ):**
  - `features/judging`: `AssignmentList` (ilerleme sayacı, durum metinle: Puanlanmadı/Taslak/Teslim edildi), `ScoringForm` (kriter başına min/max/ağırlık, ağırlıklı toplam, hata özeti + odak, taslak ≠ teslim, teslim öncesi özet + açık onay, iyimser güncelleme yok, teslim sonrası salt okunur, 423/403/doğrulama ayrı mesaj, ön izleme iframe sandbox + aynı-origin reddi), `ScoringFormConnected`, `actions.ts` (başarı döndürmez).
  - `features/operations`: `OperationsCenter` (Şimdi/Yakında/İzle metin başlıkları, kart bazında loading/error/ready → kısmi kesinti, en fazla bir primary veya kilit kartı, kartlar yalnız sayaç/durum taşır).
  - Rotalar: `/panel/[eventSlug]/atamalarim` · `puanlama?oyun=` · `operasyon`. `puanlama` yalnız `jury` rolü için içerik üretir (sistem yöneticisine jüri CTA'sı yok). Önizleme: `/ui-galerisi/juri?gorunum=atamalar|bos-atama|puan|ops` + alt parametreler (yorumda).
  - Bilerek eksik: jüri `kurallar`/`sonuclar` sekmeleri, organizatör jüri atama/kriter ağırlığı yönetimi, `teslimler`/`medya`/`ayarlar`/`jam` rotaları, bütçe/sponsor/envanter derinliği, sonuç yayın onayı, eşitlik gösterimi, halk oyu (B-16), organizatör genel (yaşam döngüsü odaklı) sayfası, kart yenileme (SSE), "Puanın teslim edildi" toast'ı (şimdilik sayfa içi durum).
  - Açık: jüri puanı iframe odağı/klavye tuzağı testi; kart başına bağımsız Suspense akışı (şu an tek `load`).
- **UI-10 durumu (typecheck/lint/BUILD geçti; sunucu render doğrulandı; hiçbir etkileşim/E2E/a11y aracı/görsel regresyon/performans ölçümü ÇALIŞTIRILMADI):**
  - `features/site/PublicShell` (tema/auth'tan bağımsız sade kabuk), `features/archive` (`ArchiveList` salt okunur + dondurulmuş sürümler metinle, `GameView` iframe `sandbox="allow-scripts allow-pointer-lock"` — `allow-same-origin` VERİLMEZ, `CertificateView` valid/revoked/not_found; iptal sertifika "doğrulandı" göstermez), `features/system` (`UserList` pasifleştirme onaylı: hedef+etki+geri alma, sunucu onayı olmadan durum değişmez; `AuditLog` GET formu filtreleri + `DataTable`; `ServiceStatus`).
  - Rotalar: `/arsiv`, `/oyunlar/[gameSlug]`, `/sertifika/[code]` (robots noindex), `/sistem?bolum=kullanicilar|denetim|servis`. `/sistem` yetkiyi kendisi çözmez (API 403 → yetki yok durumu bağlanacak). Önizleme: `/ui-galerisi/genel-site?gorunum=arsiv|oyun|sertifika|kullanicilar|denetim|servis` + alt parametreler.
  - Sertleştirme: "Ana içeriğe geç" bağlantısı (kök layout) + tüm `main` öğelerinde `id="icerik"`.
  - **Hata dersi:** sunucu bileşeninden istemci bileşene satır içi fonksiyon prop'u geçirilemez (önizleme 500) → istemci sarmalayıcı kullan.
  - Bilerek eksik: `/sistem` etkinlik oluşturma/organizatör atama ("Rol atandı ve denetim kaydına eklendi."), public vitrin `/etkinlikler`, arşivde salt okunur panel görünümü (event shell arşiv modu), Playwright E2E, görsel regresyon, axe/a11y taraması, %200 zoom/320 reflow, kontrast ölçümü, JamDino/ActivityGrid performans profili, CSP `frame-ancestors`/oyun origin kararı (B-12), `/giris` ve auth.
- Henüz yok: `apps/api`, `packages/contracts`, `theme-engine`, test/Playwright kurulumu.

## 14. Doğrulanması gereken bilinmeyenler (blokerler)

| # | Soru | Sahip | Bloklar |
|---|---|---|---|
| B-0 | Monorepo iskeleti (F0) hangi dalda/repoda? `apps/web` var mı? | Proje sahibi | Her şey |
| B-1 | Styling sistemi (CSS Modules/Tailwind/başka) | Frontend lead | UI-1 |
| B-2 | Primitive'ler tamamen özel mi, headless kütüphane (ör. Radix) izinli mi? | Frontend lead | UI-1 |
| B-3 | Gerçek Next/React/TS/NestJS sürümleri, pnpm sürümü | Repo | UI-1 |
| B-4 | Font seçimi + lisans + Türkçe kapsam; piksel font | Tasarım | UI-1 |
| B-5 | Breakpoint token değerleri, desteklenen tarayıcı/mobil alt sınırı | Tasarım/Frontend | UI-1, UI-2 |
| B-6 | `allowedNavigation`/event-role özet endpoint'i ve Zod şeması; rol anahtarları | Backend | UI-2, UI-3 |
| B-7 | Lobi endpoint'i (kart alanları: kapak, sonraki tarih, bekleyen iş sayısı) | Backend | UI-2 |
| B-8 | Yaşam döngüsü enum ↔ kullanıcı etiketi eşlemesi | Backend/Ürün | UI-2 |
| B-9 | Metin kataloğu/i18n yaklaşımı | Frontend lead | UI-1 |
| B-10 | Görev günlüğü + ActivityGrid endpoint'i, görev durum enum'u, devlog Markdown politikası | Backend | UI-5 |
| B-11 | QR/kod biçimi (numeric/alfanümerik), kamera dışı kod uzunluğu, QR kütüphanesi seçimi | Backend/Frontend | UI-6 |
| B-12 | Tema JSON allowlist şeması, kontrast kuralı | Backend/Tasarım | UI-2 (tema kapsamı), UI-8 |
| B-13 | SSE kanal adları, reconnect sözleşmesi | Backend | UI-5/6/9 |
| B-14 | JamDino sprite asset'i kim çizecek, JamDino/CompanionLane paket sahibi | Tasarım/Frontend | UI-5 |
| B-15 | İkon ailesi seçimi | Tasarım | UI-1 |
| B-16 | Sistem yöneticisi transkript erişimi, halk oyu/medya UI kapsamı | Ürün | UI-9, UI-10 |
