# UI Implementation Backlog

> Tarih: 2026-12-08 · Kaynak: `MDs/00–09` + Mimari Defteri v0.1 + `.claude/ui-profile.md`
> **Önemli:** Repo şu an frontend kodu içermiyor (commit yok, `apps/web` yok). "Yeniden kullanılacak mevcut componentler" bu yüzden her maddede **yok** ya da önceki UI maddesinin ürettiği şeydir. API/contract alanları dokümandan **kavramsal** alınmıştır; gerçek endpoint ve Zod şemaları backend sahibinden teyit edilmeden prop/şema **uydurulmaz**.

## 0. Nasıl kullanılır

- Etiketler: **[DOC]** doküman kararı · **[?]** doğrulanacak/açık.
- Her madde, `08` §2 agent görev kartının karşılığıdır. İmplementation agentı kapanış raporunu `08` §8 biçiminde yazar; commit/push/deploy yapmaz.
- Önkoşul (tüm maddeler): `ui-profile.md` §14'teki **B-0 (repo iskeleti)** kapanmış olmalı.

### 0.1 `08` numaralandırması ile eşleme

| Bu backlog | `08` karşılığı |
|---|---|
| UI-1 | UI-1 |
| UI-2, UI-3 | UI-2 |
| UI-4 | UI-3 (genel sayfa kısmı) |
| UI-5 | UI-3 (görev günlüğü, ActivityGrid, JamDino) |
| UI-6 | UI-3 (yoklamaya katıl) + UI-5 (eğitmen QR/yoklama yönetimi) |
| UI-7 | UI-4 |
| UI-8 | UI-5 (program/materyal/hakediş) + UI-6 |
| UI-9 | UI-7 (jüri) + organizatör ekranları (E09, E10) |
| UI-10 | UI-7 (sonuç/arşiv/sistem/sertifika) + UI-8 (sertleştirme) |

### 0.2 Ortak durum şablonu (her veri ekranı için geçerli — `03` sonu)

İlk yükleme: iskelet (yerleşim sıçramaz) · Yenileme: veri kalır + küçük ilerleme · Boş: neden + role uygun sonraki eylem · Filtre sonucu yok: filtreyi temizle · Hata: güvenli mesaj + correlation ID + tekrar dene · Yetki yok: bağlam açıklaması + güvenli dönüş · Salt okunur: neden + tarih, kontroller mümkünse kaldırılmış · Başarılı mutasyon: sunucu onayı sonrası toast + kalıcı sayfa içi durum · Kısmi kesinti: yalnız etkilenen bölüm.
Aşağıda yalnız **maddeye özgü** durumlar yazılır.

### 0.3 Ortak güvenlik invariantları (her maddeye uygulanır)

1. `rol` query'si yetki vermez; görünmeyen nav güvenlik değil; sunucu `RoleGuard + Policy` doğrular.
2. Hassas veri client preload/cache/hidden DOM'a girmez; etkinlik değişiminde eski cache gösterilmez.
3. Tema/sonuç/teslim kilitleri sunucu saatine göre; istemci saati yalnız görsel geri sayım.
4. Frontend PostgreSQL/S3/pg-boss/GitHub API ile konuşmaz; yalnız `/api/v1` (typed client + contracts).
5. Kritik mutasyonlarda (kabul, yoklama, teslim finali, jüri teslimi, ödeme, yayın) iyimser güncelleme yok.
6. Hata mesajı iç ayrıntı (SQL, stack, yol, token) göstermez.

### 0.4 Ortak erişilebilirlik ve responsive taban (her maddeye uygulanır)

WCAG 2.2 AA hedefi; tek `h1`; landmark'lar; label'lı form; dialog Escape/odak hapsi/odak dönüşü; renk tek başına anlam taşımaz; `prefers-reduced-motion`; 320/360-390/768/1280-1440 genişlikleri; %200 zoom; uzun Türkçe adlar sarılır; sayfa genelinde yatay scroll yok.

### 0.5 Ortak DoD (`08` §3) kısa

Gerçek route/paket içinde · yeni gereksiz bağımlılık yok · durumlar tamam · tarayıcıda gerçek ana akış denendi (yalnız build'e güvenme) · lint/type/test/build sonuçları dürüstçe raporlandı · ilgisiz refactor yok · kısa karar notu güncellendi.

---

## UI-1 — Design tokenlar ve temel primitive'ler

- **Amaç:** Tüm sonraki ekranların kullanacağı token sözleşmesini ve erişilebilir primitive'leri kurmak.
- **Route:** Yok (bir kitaplık/örnek sayfa veya Storybook-eşdeğeri; araç seçimi B-1/B-2 sonrası). Üretim route'u eklenmez.
- **Sahip:** `packages/ui-tokens` (tokenlar), `apps/web/ui/` (primitive'ler). Tema scope mantığı `packages/theme-engine` ile sınırlı (yalnız arayüz sözleşmesi; motor ayrı iş).
- **Roller:** Yok (rolden bağımsız).
- **Yeniden kullanılacak:** Yok (repo boş). Üretilecek: Button (primary/secondary/tertiary/danger/icon), Link, Input/Textarea/Field (label+help+error), Dialog, Drawer, Tabs/Nav primitive'i, Badge (`StatusBadge` temeli), Tooltip, Toast, Skeleton, Empty/Error state, `CriticalDate` temeli, `PermissionBoundary` kabuğu.
- **API/contract:** Yok. Tokenlar `04` §2–6'dan: renk (canvas…purple), katkı L0–L4, tipografi ölçeği, spacing 4–48, radius 6/12/0–4, border, gölge, motion 120–180/180–240 ms, focus halkası, breakpoint (B-5).
- **Durumlar:** Primitive başına: default/hover/focus-visible/active/disabled(+neden metni)/loading/error; Dialog/Drawer: açık/kapalı/dönüş odağı; Toast: success/failed + kalıcı durum yedeği; Skeleton; Empty/Error/Permission/Readonly varyantları.
- **Responsive:** Dialog→mobilde tam ekran/alt çekmece; dokunma hedefi ~44 (min 24×24); token breakpoint'leri.
- **Erişilebilirlik:** Odak halkası `#58A6FF` ≥3:1; kontrast gerçek ölçümle (başarısız çift ayarlanır); ikon-only düğme erişilebilir ad + tooltip; pasif düğme nedeni yakın metinle; piksel font yalnız logo/rozet/kısa başlık (fallback ile metin kaybolmaz).
- **Güvenlik:** `PermissionBoundary` güvenlik katmanı değildir (dokümanda belirtilir); tema scope'u semantik renk/odak/kontrastı değiştiremez.
- **Test/kabul:** Component test veya eşdeğer örnek sayfa (tüm durumlar) · klavye testleri (Dialog/Drawer/Tabs) · kontrast ölçüm tablosu · reduced-motion · lint/type/build. Kabul: ikinci agent hiçbir değer uydurmadan tokenları tüketebilir.
- **Bağımlılıklar:** B-0, B-1, B-2, B-3, B-4, B-5, B-9, B-15.
- **Açık bilinmeyenler:** styling sistemi · headless kütüphane izni · font/lisans · ikon ailesi · breakpoint değerleri · tema allowlist (B-12) · metin kataloğu.

## UI-2 — Lobi ve event workspace shell

- **Amaç:** Giriş sonrası `/lobi`'de etkinlik seçmek; etkinlik çalışma alanı kabuğunu (top bar, identity row, sekme çubuğu iskeleti, page header, content, companion lane yer tutucu) kurmak.
- **Route:** `/lobi`; `/panel/[eventSlug]/layout` (kabuk) + `/panel/[eventSlug]/genel` iskeleti. Auth/giriş akışının varlığı **[?]**.
- **Sahip:** `features/lobby`, `features/event-shell`; layout `app/lobi`, `app/panel/[eventSlug]`.
- **Roller:** Giriş yapmış herkes (lobi); etkinlik rolleri (workspace). Sistem yöneticisi için "Etkinlik oluştur" kartı ayrı, yetki kontrollü.
- **Yeniden kullanılacak:** UI-1 çıktıları (Card yok → kart yüzeyi tokenı, Badge, Button, Skeleton, Empty/Error state). Mevcut dış component yok.
- **API/contract [?]:** Lobi listesi (etkinlik: ad, yıl, aşama, kullanıcı rolleri, sonraki kritik tarih, bekleyen iş sayısı, kapak, "son ziyaret"); event-role özet (`01` §5/`06` §7: etkinlik kimliği+slug+aşama+tema sürümü, doğrulanmış roller, aktif rol, izinli alanlar, kritik tarihler, aktif yoklama özeti, sayaçlar). Gerçek şema B-6/B-7.
- **Durumlar:** Lobi: yükleniyor · normal · son ziyaret · bekleyen iş · erişim süresi yaklaşan · arşiv (ayrı bölüm "Geçmiş etkinlikler") · boş ("Henüz atanmış bir etkinliğin yok." + varsa "Açık etkinlikleri keşfet") · hata · çok rol ("Rol seçerek devam et"). Kabuk: erişim kaybı ("Bu etkinliğe erişimin artık yok" + Lobiye dön), arşiv salt okunur, geçersiz rol yönlendirmesi + bildirim.
- **Responsive:** Lobi kartları mobilde tek sütun, "Etkinliğe gir" kolay erişim; top bar 64/56, marka daralır ama etkinlik/rol bağlamı metinle erişilebilir; skeletonlar nihai boyuta yakın.
- **Erişilebilirlik:** Kart tek büyük link; iç içe etkileşimli öğe yok (rol seçimi menü/diyalogda); aşama etiketi metin; kartta tarih mutlak+göreli; landmark: header/nav/main.
- **Güvenlik:** Lobi ilk render sunucuda; erişimi kaldırılmış etkinlik kartı gösterilmez; son-ziyaret otomatik açılmaz; bağlam çözümü sunucuda (`02` §1 akışı); layout hassas özet içermez; tema tokenları workspace köküne scope'lu (auth/sistem etkilenmez).
- **Test/kabul:** E2E: giriş→lobi→etkinlik→(rol)→workspace; deep link; geri/ileri; erişim kaybı; boş lobi; görsel: lobi çok etkinlikli masaüstü + etkinliksiz mobil. Kabul: `08` §4 "Lobi" maddeleri.
- **Bağımlılıklar:** UI-1; B-6, B-7, B-8; auth/oturum (Better Auth) hazır.
- **Açık bilinmeyenler:** yaşam döngüsü etiketleri (`ui-profile` §11-1) · aşama → kart etiketi eşlemesi · "bekleyen iş" tanımı · lobiye JamDino/CompanionLane yerleşimi UI-5'e ertelenir (yer tutucu şerit) · `/giris` yönlendirme sahipliği.

## UI-3 — Event-role switcher ve repo tab navigation

- **Amaç:** Her zaman görünür etkinlik+rol değiştirici ve URL tabanlı yatay depo sekmeleri.
- **Route:** `/panel/[eventSlug]/**` tüm alanlar (kabuk bileşenleri).
- **Sahip:** `features/event-shell` (`EventContextSwitcher`, `RepoTabNav`, `EventIdentityRow`, `PageHeader`).
- **Roller:** Başvuru sahibi, katılımcı, eğitmen/yrd., jüri, organizatör, sistem yöneticisi (etkinlik rolü atanmışsa).
- **Yeniden kullanılacak:** UI-1 Dialog/Drawer/Tabs-Nav/Badge/Tooltip/Skeleton; UI-2 top bar ve layout.
- **API/contract [?]:** Event-role özeti + `allowedNavigation`/yetenekler (B-6); sekme sayaçları. Statik alan kataloğu (rota, etiket, sıra, ikon) ∩ sunucu yetenekleri.
- **Durumlar:** Switcher: `loading`, `ready-single`, `ready-multiple`, `empty`, `access-changed`, `navigation-pending`, `unsaved-confirmation`, `error`; masaüstü iki sütun popover, mobil alt çekmece (etkinlik arama + rol listesi); "Tüm etkinliklere dön" `/lobi`. Sekmeler: aktif, sayaçlı (`99+` + erişilebilir gerçek değer), yüklenirken kaybolmaz, taşma "Daha fazla", salt okunur (arşiv). Mesajlar: "Bu rol artık bu etkinlikte kullanılamıyor. Geçerli rolüne geçtik." / "Rolün değiştiği için Genel sayfasına geçtik." / kaydedilmemiş veri uyarısı.
- **Responsive:** Sekmeler mobilde yatay kayar, aktif sekme görünür alana getirilir; gizlenenler aynı URL'lerle "Daha fazla"; sekme sırası role göre sabit; sayaç gelince genişlik sıçramaz; %200 zoom'da top bar/sekme üst üste binmez.
- **Erişilebilirlik:** Tetikleyici `{Etkinlik} / {Rol}`; açma, ok tuşları, Enter, Escape, odak dönüşü; aktif sekme `aria-current` + alt çizgi + metin kontrastı; sekmeler **link** (ARIA tab değil); sticky çubuk odağı örtmez; uzun Türkçe ad sarılır/tam metin erişilir.
- **Güvenlik:** Yetkisiz sekme DOM'a hassas veri/özetle basılmaz; rol kombinasyonlarında yanlış sekme sızıntısı yok (katalog ∩ yetenek); cihaz tercihi yetki değil; her istekte yeniden doğrulama; bağlam değişince önceki etkinlik cache'i gösterilmez; etkinlik ve rol değişimi ayrı analitik olay.
- **Test/kabul:** Component: switcher klavye/Escape/odak; E2E: lobi→etkinlik→rol→sekme, geçersiz `?rol=`, rol değişince alan yoksa `genel`, kaydedilmemiş form uyarısı, geri/ileri/yeni sekme; görsel: çoklu rol + mobil sekme taşması. Kabul: `08` §4 "Etkinlik/rol değiştirici" ve "Repo sekmeleri".
- **Bağımlılıklar:** UI-1, UI-2; B-6; rota segmentlerinin kesinleşmesi (`ui-profile` §11-2).
- **Açık bilinmeyenler:** rol anahtarları · rota slug'ları · sayaç kaynakları · kaydedilmemiş form sinyalinin kabuğa nasıl iletileceği (ortak mekanizma) · sistem yöneticisinin rol atama sonrası bağlam yenileme.

## UI-4 — Katılımcı genel ekranı

- **Amaç:** "Şimdi ne yapmalıyım?" — tek ana eylem, aktif yoklama, bugünün programı, görev özeti, takım, teslim tarihi.
- **Route:** `/panel/[eventSlug]/genel?rol=participant`.
- **Sahip:** `features/event-shell` (ortak bölümler) + rol varyantı kompozisyonu; özet kartları ilgili feature'lardan.
- **Roller:** Katılımcı (varyant). Diğer rollerin genel sayfaları ayrı maddelerde.
- **Yeniden kullanılacak:** UI-1 + UI-3 (`EventIdentityRow`, `PageHeader`, `CriticalDate`, `StatusBadge`).
- **API/contract [?]:** Aşama + kritik geri sayım, sıradaki eylem, güncel duyuru, bugünün programı, aktif yoklama özeti, görev özeti, katkı izi mini, takım durumu, yaklaşan teslim (sunucu saatli), son aktivite akışı.
- **Durumlar:** Bölüm başına bağımsız loading/empty/error (kısmi kesinti), aktif yoklama var/yok, görev yok ("Bugün için açık görevin yok."), takım yok (takım kurulmadı), aşama bazlı farklı birincil eylem (**tek** primary), arşiv salt okunur.
- **Responsive:** Tek sütun mobil; öncelik sırası `02` §3 (1 tek ana eylem → 2 yoklama → 3 program → 4 görev/katkı → 5 takım → 6 teslim); sabit CTA (varsa) safe-area ve içerik çakışması yok.
- **Erişilebilirlik:** Tek `h1`; geri sayım mutlak+göreli+"Türkiye saati"; kritik bilgi piksel fontla değil.
- **Güvenlik:** Genel sayfa yalnız katılımcının yetkili verisi; açıklanmamış tema metni SSR/HTML/cache'e girmez; teslim kilidi/tarihi sunucudan; takım üyeliği sunucuda (`left_at`).
- **Test/kabul:** E2E aktif/pasif yoklama durumu, görsel: "Katılımcı genel — aktif yoklama"; kısmi hata. Kabul: tek baskın primary; bölüm hatası tüm sayfayı kapatmaz.
- **Bağımlılıklar:** UI-1, UI-2, UI-3; mini ActivityGrid için UI-5 ile paylaşılan bileşen (önce yer tutucu bölüm, UI-5 sonrası dolar); B-10.
- **Açık bilinmeyenler:** "sıradaki tek ana eylem" önceliklendirmesi sunucuda mı hesaplanır · duyuru/program endpoint'leri · lobi JamDino ile ilişkisi.

## UI-5 — Görev Günlüğü, ActivityGrid ve JamDino

- **Amaç:** Görev, devlog ve katkı izini tek yerde sunmak; özgün piksel dinozor ile ölçülü geri bildirim.
- **Route:** `/panel/[eventSlug]/gorev-gunlugu?rol=participant` (+ lobi hero ve alt şeritte `CompanionLane`).
- **Sahip:** `features/task-journal` (`QuestCard`, `DevlogComposer`, `ActivityGrid`); `JamDino`/`CompanionLane` sahipliği **[?]** (B-14).
- **Roller:** Katılımcı (kişi + takım filtresi); organizatör özeti ayrı yetkiyle (izle); diğer roller yok.
- **Yeniden kullanılacak:** UI-1 (Badge, Skeleton, Tooltip, Toast, Empty), UI-3 shell, UI-2 CompanionLane yer tutucusu.
- **API/contract [?]:** Görevler (durum: Kilitli/Hazır/Devam ediyor/İncelemede/Tamamlandı/Süresi doldu/İptal edildi, kilit nedeni, açılma koşulu, gerçek alt adımlar), devlog (başlık, gövde, görev, görünürlük, ek, taslak), ActivityGrid (gün: tarih, yoğunluk 0–4, doğrulanmış eylem türleri, toplamlar, `isFuture`; **UI puan hesaplamaz**), özet (aktif gün, tamamlanan/toplam, sonraki kilometre taşı). Endpoint'ler B-10.
- **Durumlar:** Günlük boş ("Bugün için açık görevin yok." + uyuyan dino + "Göreve başla"); `ActivityGrid`: `loading`, `no-range`, `empty-range`, `ready`, `partial-cache` ("yenilenemedi" + son güncellenme), `error`; kilitli görev (neden metni, pasif düğme değil); görev ilerletme sunucu onayı; DevlogComposer: otomatik taslak (son kayıt zamanı), gönderim hatasında metin korunur, çift gönderim engeli, başarıda sunucu kimliğiyle akışa ekleme; SSE koptu: "Canlı güncellemeler durdu" + yeniden bağlan; arşiv: uyuyan dino, salt okunur. JamDino durumları: idle, walk, run, jump, sleep, celebrate (`04` §8).
- **Responsive:** ActivityGrid masaüstü hafta×gün (kare ~11–12px, boşluk 3–4px), mobilde 12–14 haftalık pencere/yerel kaydırma + dönem seçici; sayfa genelinde yatay scroll yok (320); CompanionLane yüksekliği önceden ayrılı (CLS yok); Bugün/Günlük/Katkı izi görünümleri.
- **Erişilebilirlik:** Grid roving tabindex + ok tuşları, Enter/Space detay, hover+focus+dokunma (ilk dokunuş detay), kare ≥24×24 etkileşim hedefi, kare adı "12 Aralık · 2 görev, 1 yoklama", lejant 0–4 sayılı, metinsel dönem özeti, gelecek/boş/veri-yok metinle ayrı; JamDino dekoratifse erişilebilir ağaçtan çıkar, balon DOM metni ve tekrarlı anons yok; reduced-motion = sabit idle karesi; sekme gizliyken animasyon durur; Dino kontrol/metin üzerine çıkmaz.
- **Güvenlik:** Katkı sunucu özetinden; tekrar aç-kapa şişirmez (sunucu); aynı gün "etkinlik düzeyi", puan/liderlik tablosu yok; JamDino tetikleyicisi yalnız sunucu başarısından sonra ve yakın feature olayıyla; sayfa client'a dönmez (JamDino/grid ada); Markdown render/sanitize kuralı frontend–backend arası açık (B-10); gamification kabul/jüri/ödeme/akademik değerlendirmeyi etkilemez; JamDino özgün asset (Chrome kopyası yok); sayfada tek örnek.
- **Test/kabul:** Unit: görev durum eşleme, tarih anahtarı (Türkiye saati)/yoğunluk dönüşümü; Component: grid klavye, devlog hata durumu; E2E: görev ilerlet→günlük+grid güncellenir; Görsel: dolu katkı izi; boş+sleeping dino; reduced-motion varyantı; performans: tek küçük sprite atlası. Kabul: `08` §4 "Görev günlüğü ve katkı izi" + "JamDino".
- **Bağımlılıklar:** UI-1, UI-3; B-10, B-13, B-14; sprite asset'i (özgün, lisans temiz).
- **Açık bilinmeyenler:** görev durum enum'u ve geçiş yetkisi · devlog Markdown mu · takım filtresi yetkisi · organizatör özet endpoint'i · JamDino atlası ve paket sahipliği · "kilometre taşı" tanımı.

## UI-6 — Yoklamaya katıl ve yoklama yönetimi

- **Amaç:** Katılımcının güvenli QR/kod ile katılması + geçmiş; eğitmenin dönen QR, canlı sayı, manuel değişiklik.
- **Route:** `/panel/[eventSlug]/yoklama?rol=participant|instructor|organizer`; hızlı eylem tüm workspace'te `EventIdentityRow` sağında (katılımcı/eğitmen).
- **Sahip:** `features/attendance` (`AttendanceQuickAction`, `AttendanceJoinDialog`, eğitmen QR yönetimi E06).
- **Roller:** Katılımcı (katıl, geçmiş), eğitmen/yardımcı (oturum aç/QR/manuel), organizatör (izleme; katılım eylemi yok), diğer roller: eylem gösterilmez.
- **Yeniden kullanılacak:** UI-1 Dialog/Drawer/Toast/Badge/Skeleton; UI-3 `EventIdentityRow`; `CriticalDate`.
- **API/contract [?]:** Aktif oturum özeti; katıl (ham QR/kod değeri → sonuç: başarılı/mükerrer/süresi dolmuş/yanlış oturum/hata); geçmiş (devam `8/10 oturum · %80`, mazeret); eğitmen: oturum aç/kapat, dönen QR (30–60 sn HMAC), canlı sayı, manuel değişiklik (kişi, önceki/yeni durum, gerekçe). B-11, B-13.
- **Durumlar:** Hızlı eylem: pasif (`Yoklama kapalı` + sonraki oturum yardımı), aktif (`Yoklamaya katıl`), `Kodu elle gir`, `Doğrulanıyor…`, `Katılım alındı`, `Katılım alınmış`, `Kodun süresi doldu`, `Bu kod başka oturuma ait`, `Tekrar dene` (ağ hatası, başarı varsayılmaz, girdi korunur); kamera izni reddi → manuel görünür; eğitmen: tam ekran QR (Escape), yenilenme süresi metinle, oturum kapalı, onaylı kayıt değiştirilemez ("Düzeltme ekle").
- **Responsive:** Join diyalogu mobilde tam ekran çekmece; `Yoklamaya katıl` alta sabitlenirse safe-area ve içerik çakışmaz; eğitmen QR büyük, canlı liste mobilde kart/yerel kaydırma.
- **Erişilebilirlik:** Diyalog adı, odak girişi, Escape, odak hapsi, tetikleyiciye dönüş; kamera izni öncesi neden metni; tarama alanı durum metni; canlı bölge ölçülü; kamera diyalog kapanınca durur; devam yüzdesi sayı+yüzde; elle kod her zaman var.
- **Güvenlik:** Başarı yalnız sunucu onayından sonra; QR'ı istemci çözmez/yetkilendirmez (ham değer API'ye); tekrar gönderim engeli, `UNIQUE(session_id,user_id)` idempotansı; sonuç kendi mutation yanıtından doğrulanır (SSE değil); yanlış kod mevcut bağlamı değiştirmez; manuel değişiklikte gerekçe zorunlu + audit; eğitmen yalnız atandığı eğitimler; JamDino "Jump" yalnız sunucu başarısı.
- **Test/kabul:** Component: join dialog tüm hata durumları; E2E: QR tekrar/mükerrer, süresi dolmuş, yanlış oturum, ağ hatası, kamera reddi→elle kod, yalnız klavye akışı; a11y: ekran okuyucu duyuruları. Kabul: `08` §4 "Yoklama".
- **Bağımlılıklar:** UI-1, UI-3; UI-5 (JamDino tepkisi opsiyonel); B-11, B-13; QR tarama kütüphanesi seçimi (yeni bağımlılık onayı gerekir).
- **Açık bilinmeyenler:** kod formatı/uzunluğu · QR tarama kütüphanesi · tarayıcı/kamera desteği alt sınırı · mazeret iş akışı · organizatör "izleme" görünümü kapsamı.

## UI-7 — Başvuru ve kabul ekranları

- **Amaç:** Başvuru sahibinin başvuru yapması/izlemesi; organizatör değerlendirme (E09) ve kabul; kabul onayı/aktivasyon.
- **Route:** `/etkinlikler/[eventSlug]` (public CTA), `/giris`, `/aktivasyon/[token]`, `/panel/[eventSlug]/{genel,basvurum,durum,duyurular}?rol=applicant`; organizatör `basvurular`. Başvuru/Durum slug'ları **[?]** (`ui-profile` §11-2).
- **Sahip:** `features/applications`, `features/admissions`; auth ekranları `app/(auth)`.
- **Roller:** Başvuru sahibi; organizatör (değerlendirme/asil-yedek); ziyaretçi/aday (public).
- **Yeniden kullanılacak:** UI-1 Field/Input/FileUpload/Badge/Dialog/Skeleton; UI-3 shell; `DataTable`, `FileUpload` (bu madde veya UI-1'de üretilir — karar: UI-7'de, UI-8 ile paylaşılır).
- **API/contract [?]:** Sürümlü dinamik form (`form_version`, alan şeması, zorunluluk, fakülte/bölüm listesi, e-posta domaini etkinlik başına), taslak (güvenli kimlik), dosya yükleme + tarama durumu, başvuru zaman çizgisi, karar (asil/yedek/ret), kabul onayı + son tarih, aktivasyon token'ı; organizatör: aday listesi, kriter, puan, özel not, sıralama, gerekçeli düzeltme, kabul/yedek; imzalı transkript URL'si (kısa ömür, istek anında).
- **Durumlar:** Form: taslak kaydedildi/gönderildi, düzenleme tarihine kadar, adımlar URL/taslak kimliğiyle geri dönülebilir; dosya: `tarama bekleniyor / temiz / reddedildi`; durum: asil, yedek, ret (+sonraki etkinlik bilgisi), onay süresi, e-posta gecikmesi ("Karar kaydedildi. Bildirim e-postası yeniden gönderilmeyi bekliyor."); kontenjan 409 ("Son kontenjan az önce doldu…"); filtre sonucu yok; organizatör tablo yükleme/boş/hata; arşiv salt okunur.
- **Responsive:** Form tek sütun ~720px; tablo→kart veya yerel yatay kaydırma, kritik karşılaştırma korunur; stepper mobilde sıkışmaz.
- **Erişilebilirlik:** Her alan etiketli, zorunlu/opsiyonel metinle; hata alanla ilişkili + hata özeti → alana gidiş; ilk hataya kontrollü odak; hata sonrası veri korunur; çift gönderim engeli; zaman çizgisi metinle.
- **Güvenlik:** Transkript kalıcı URL'yle açılmaz, imzalı URL (≈60 sn) state/log'a yazılmaz, başkasının transkripti Policy ile engelli; özel not başka aday/rol bağlamına sızmaz; yüklenmiş ≠ temiz; kabul sunucu sonucuyla kesinleşir (iyimser yok); e-posta teslimi karar kaynağı değil; geçici şifre/token UI'da saklanmaz; eski taslak yanlış form sürümüne bağlanmaz; sistem yöneticisi aday puanlama CTA'sı görmez.
- **Test/kabul:** Contract: Zod form şeması; E2E: başvuru→dosya tarama→gönder→durum→kabul onayı; 409 kontenjan; e-posta kesintisi; form hatasında veri korunması; görsel: yükleme durumları. Kabul: `08` UI-4 çıkış kriteri.
- **Bağımlılıklar:** UI-1, UI-3; backend F2; B-6; auth ekranları.
- **Açık bilinmeyenler:** public vitrin (`/etkinlikler`) kapsamı bu maddede mi · rol anahtarı `applicant` vs · OBS yok (kurumsal e-posta + transkript) akışı · sistem yöneticisinin transkript görme yetkisi (B-16) · "önceki ret işareti" görünürlüğü · şifre/aktivasyon akışı sahipliği.

## UI-8 — Eğitim, takım ve teslim

- **Amaç:** Program/materyal/S-C ve hakediş (eğitmen); takım alanı, tema kilidi, destek; zip teslim, tarama, sürüm, ön izleme, final.
- **Route:** `/panel/[eventSlug]/{egitim,program,materyaller,soru-cevap,hakedis,takim,takimlar,destek,teslim,teslimler,jam}`. Birçok slug **[?]**.
- **Sahip:** `features/training`, `features/teams`, `features/submissions` (+ destek/devlog için `task-journal`).
- **Roller:** Katılımcı (takım/teslim/eğitim/destek), eğitmen/yrd. (program, materyal, S/C, hakediş kendi), organizatör (takımlar, jam, teslimler izle/onay), jüri yok.
- **Yeniden kullanılacak:** UI-1; UI-6 (devam geçmişi); UI-7 `FileUpload`/`DataTable`; UI-5 `ActivityGrid` (takım katkı izi), `CriticalDate`.
- **API/contract [?]:** Eğitim program/materyal/soru-cevap; hakediş defteri (tarife anlık kopyası, onaylı dakika, düzeltme satırı); takım (üye, rol, `left_at`), takım kuralı uygunluk sonucu, tema açıklama endpoint'i (yalnız `now() ≥ reveal_at`), teslim: sunucu son tarihi + uzatma, upload→tarama→işleme→ön izleme→final, sürüm geçmişi (hash, zaman), 423 kilit.
- **Durumlar:** Teslim: yükleniyor, taranıyor, reddedildi (güvenli, eyleme dönük neden), açılıyor, ön izlemeye hazır, final, kilitli, organizatör onayı bekliyor, yayınlandı; süre dolunca form kaybolmaz, kilit nedeni + mevcut sürümler; tema: kilitli kart (açılma zamanı + sunucu durumu; istemci "Temayı aç" düğmesi yok); takım: ayrılan üye `Ayrıldı` etiketi/işlem yok; hakediş: onaylı satır değişmez ("Düzeltme ekle"); SSE bildirimi sonrası gerçek endpoint yeniden çağrılır.
- **Responsive:** Takım panosu mobilde liste; teslim ilerlemesi dikey; tablo→kart/yerel kaydırma; önizleme iframe lazy.
- **Erişilebilirlik:** Yükleme ilerlemesi ve durum canlı bölgede ölçülü; boyut/uzantı kuralı seçimden önce görünür; sürükle-bırak varsa düğme alternatifi; sürüm listesi tablo semantiği; kilit nedeni metin.
- **Güvenlik:** Açıklanmamış tema metni HTML/SSR/cache/preload'a girmez; teslim süresi sunucu saati+uzatma; yüklendi ≠ hazır (tarama bitmeden başarı yok); sürüm klasörü değişmez; önizleme **ayrı origin** iframe sandbox (ana cookie erişimi yok), kullanıcı açana kadar lazy; ayrılan üyenin yetkisi sunucuda; hakediş değişmez/düzeltme=yeni satır; final kesinleştirme sunucu onayı.
- **Test/kabul:** E2E: teslim kilidi (423), zararlı zip reddi, tarama bekleniyor, final; takım kural uygunsuzluğu; tema erken okunamaz (ağ isteği incelemesi); eğitmen manuel yoklama audit; görsel: "Teslim — tarama bekliyor ve 423 kilit". Kabul: `08` UI-6 + UI-5 çıkış kriterleri.
- **Bağımlılıklar:** UI-1, UI-3, UI-6, UI-7 (`FileUpload`); backend F3/F4; B-12, B-13.
- **Açık bilinmeyenler:** tema allowlist · zip kuralları metni (limit değerleri) · ön izleme iframe izinleri (tam ekran/ses) · destek talebi UI kapsamı · yaratıcı girdi (creative-inputs) UI'ı hangi sayfada · takım algoritması sonucu gösterimi.

## UI-9 — Jüri ve organizatör ekranları

- **Amaç:** Jüri atama/puanlama (E11); organizatör operasyon merkezi (E10), aday değerlendirme (E09 ile UI-7 koordineli), yaşam döngüsü odaklı genel.
- **Route:** `/panel/[eventSlug]/{juri,atamalarim,puanlama,kurallar,sonuclar,operasyon,ayarlar,jam,teslimler,medya}`. Slug'lar **[?]**.
- **Sahip:** `features/judging`, `features/operations`; organizatör genel için `features/event-shell`.
- **Roller:** Jüri (yalnız atamaları/kendi puanı), organizatör (atama, kriter ağırlığı, izleme, yayın), sistem yöneticisi **görmez** (aday puanlama/jüri CTA'sı yok).
- **Yeniden kullanılacak:** UI-1; UI-7 `DataTable`; UI-3 shell; `StatusBadge`, `AsyncState`.
- **API/contract [?]:** Jüri: atamalar, oyun/teslim bilgisi, kriterler (min/max/ağırlık), taslak kaydet, doğrulama sonucu, final gönder; organizatör: aşama sağlığı, bekleyen kararlar, e-posta hata sayıları, yoklama durumu, takım uygunluğu, tarama kuyruğu, jüri ilerlemesi, bütçe/envanter uyarıları (önem sıralı: Şimdi/Yakında/İzle).
- **Durumlar:** Puanlama: taslak vs teslim edilmiş (görsel + metin), alan bazında eksik kriter, ağırlıklı toplam görünür, teslim öncesi özet + açık onay, salt okunur teslim özeti, "Puanın teslim edildi."; iframe önizleme açılış durumu; operasyon: kısmi servis hatası (yalnız etkilenen kart), kuyruk gecikmesi, e-posta başarısızlığı; organizatör genel her aşamada **en fazla bir** primary (Game Jam öncesi "Temayı aç" yerine kilit kartı).
- **Responsive:** Puan formu mobilde tek sütun, iframe lazy; operasyon kartları mobilde tek sütun, tablolar yerel kaydırma/kart.
- **Erişilebilirlik:** Puan formu iframe odağından bağımsız klavye erişimi; kriter hataları alan bazlı + özet; zorunlu/opsiyonel; grup başlıkları (Şimdi/Yakında/İzle) metin; Purple jüri bağlamı durum rengi değildir.
- **Güvenlik:** Jüri yalnız `jury_id = me` kayıtlarını alır; başkasının puanı sonuç açıklanana kadar istemciye hiç gelmez; ağırlık/aralık sunucuda doğrulanır (CHECK + Zod); jüri teslimi sunucu onayı (iyimser yok); oyun iframe ayrı origin, cookie yok; sistem yöneticisine jüri/aday puan CTA'sı render edilmez; operasyon kartları hassas aday verisi taşımaz.
- **Test/kabul:** E2E: jüri taslak→doğrulama hatası→final; başka jüri puanına erişim denemesi (403 → bağlam açıklayan durum); organizatör operasyon kısmi hata; görsel: "Jüri puanlama — validation hatası", "Organizatör operasyon — kısmi servis hatası". Kabul: `08` UI-7 (jüri) + E10.
- **Bağımlılıklar:** UI-1, UI-3, UI-7, UI-8; backend F5/F6.
- **Açık bilinmeyenler:** halk oyu/medya UI kapsamı (B-16) · sonuç yayını onay akışı · eşitlik (tie-break) gösterimi · bütçe/sponsor/envanter UI derinliği · jüri "Sonuçlar" sekmesi içeriği.

## UI-10 — Arşiv, sistem yönetimi ve sertleştirme

- **Amaç:** Arşiv + oyun sayfası + sertifika doğrulama + sistem yönetimi; ardından E2E/görsel/a11y/performans sertleştirmesi.
- **Route:** `/arsiv`, `/oyunlar/[gameSlug]`, `/sertifika/[code]`, `/sistem` (Kullanıcılar · Etkinlikler · Denetim · Servis Durumu — alt rotalar **[?]**).
- **Sahip:** `app/(site)` public feature'ları; `app/sistem`; `e2e/` (Playwright/k6).
- **Roller:** Ziyaretçi (public), tüm giriş yapmış roller (arşiv gezme), sistem yöneticisi (`/sistem`).
- **Yeniden kullanılacak:** UI-1; UI-7 `DataTable`; UI-3 kabuk (arşiv salt okunur panel görünümü); `StatusBadge` (`archived`, `locked`).
- **API/contract [?]:** Arşiv (dondurulmuş tema+kural sürümü, sonuçlar, oyunlar), oyun sayfası (ayrı origin iframe URL'si), sertifika doğrulama (geçerli/iptal), sistem: kullanıcı aktif/pasif, etkinlik oluştur, organizatör ata, denetim listesi (kişi, etkinlik, eylem, kaynak, zaman, correlation ID filtreleri), servis durumu.
- **Durumlar:** Arşiv: yazma eylemi yok, "Bu etkinlik arşivlendiği için değişiklik yapılamaz…" + dondurulmuş sürüm görünür; sertifika: geçerli/iptal edilmiş/bulunamadı; sistem: yüksek riskli eylemde hedef+etki+geri alma, kullanıcı pasifleştirme onay diyaloğu, denetim yükleme/boş/filtre sonucu yok/hata, rol atama sonrası "Rol atandı ve denetim kaydına eklendi."; oyun sayfası iframe izinleri sınırlı.
- **Responsive:** Public sayfalar tek sütun; denetim tablosu kart/yerel kaydırma; oyun iframe oranı korunur.
- **Erişilebilirlik:** Dondurulmuş sürüm metinle; iframe başlığı; danger eylem onay diyaloğu odak yönetimi; tablo filtre/sıralama etiketli.
- **Güvenlik:** İptal sertifika doğrulanmaz (sunucu kararı); arşiv tema = kilitli sürüm (aktif tema değil); oyun iframe ayrı eTLD+1, cookie yok, `frame-ancestors`; sistem yöneticisi görev ayrılığı (aday puanlama/jüri yok; gerekirse etkinlik rolü atar → audit); denetim ayrıntısında iç sistem verisi yok; `/sistem` tema/auth stilinden bağımsız.
- **Test/kabul:** E2E (Playwright): lobi→etkinlik→rol→sekme→yoklama akışı klavye ile; arşiv yazma yok; iptal sertifika; sistem rol atama+audit; görsel regresyon (lobi, görev günlüğü, katkı izi, mobil sekme taşması, reduced-motion); a11y (klavye, ekran okuyucu, %200 zoom, 320 reflow, kontrast); performans profili (JamDino sprite, ActivityGrid, lazy iframe); k6/yük (backend ile). Kabul: `08` §3–§6 kapıları, UI-7/UI-8 çıkış kriterleri.
- **Bağımlılıklar:** UI-1…UI-9; backend F6–F7.
- **Açık bilinmeyenler:** oyun sayfası tam ekran/ses izinleri · public vitrin kapsamı · sistem alt rota adları · browser destek matrisi (B-5) · görsel regresyon aracı seçimi.

---

## Önerilen ilk görev (ikinci agent için)

**Önce B-0/B-1/B-2/B-3/B-4/B-5/B-9/B-15 kapatılır**, ardından **UI-1**: Token sözleşmesini `packages/ui-tokens`'a ve primitive'leri `apps/web/ui/`'ye, `04` §2–6 ve `07` §2–4 kurallarıyla, tüm durumlarıyla ve klavye/kontrast testleriyle üret. UI-2'ye ancak UI-1 çıkış kriteri sağlanınca geç.
