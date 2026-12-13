# Uygulama Planı ve Done Kriterleri

Bu plan, Mimari Defter'deki F0–F7 yol haritasına paralel frontend dilimleri tanımlar. Her dilim yalnız ekran maketi değil, gerçek sözleşme ve durumlarla tamamlanır.

## 1. Agent çalışma sırası

### UI-0 — Keşif ve sözleşme doğrulama

- Repo talimatları, package manifestleri, lockfile ve mevcut UI kaynaklarını incele.
- Gerçek framework/styling/bileşen yapısını doğrula; varsayma.
- Mevcut token, primitive, route, auth ve test komutlarını çıkar.
- Bu paketteki bilinmeyenleri ürün/backend sahipleriyle kapat.
- Mevcut insan kararlarını koruyan bir UI profilini repo içinde kaydet.

**Çıkış kriteri:** Gerçek dosya yolları, kullanılacak bileşenler, mevcut test komutları ve açık belirsizlikler belgelenmiş.

### UI-1 — Tokenlar ve temel primitive'ler

- Koyu renk tokenları, tipografi, spacing, border, radius, focus ve motion tokenları.
- Button, Link, Input, Dialog/Drawer, Badge, Tooltip, Tabs/Nav, Toast, Skeleton, Empty/Error state.
- Kontrast ve klavye temel kontrolleri.

**Çıkış kriteri:** Temel durumlar ve erişilebilir etkileşimler component test/stories veya eşdeğer örneklerle doğrulanmış.

### UI-2 — Lobi ve event shell

- Lobi kartları ve boş/hata/arşiv durumları.
- Global top bar.
- Etkinlik+rol değiştirici.
- Event identity row.
- Repo tab navigation.
- Role göre allowed navigation.

**Çıkış kriteri:** Kullanıcı lobiye gelir, etkinlik/rol seçer, deep link açar, geri/ileri navigasyonu ve erişim değişimi güvenli çalışır.

### UI-3 — Katılımcı çekirdeği

- Genel sayfa.
- Görev günlüğü.
- ActivityGrid.
- JamDino + CompanionLane.
- Yoklamaya katıl akışı.

**Çıkış kriteri:** Görev, devlog, katkı izi ve QR/kod yoklama akışlarının loading/empty/error/success halleri; reduced motion ve mobil varyantlar hazır.

### UI-4 — Başvuru ve kabul

- Sürümlü dinamik form.
- Transkript upload/tarama durumları.
- Başvuru zaman çizgisi.
- Asil/yedek kabul ve aktivasyon.

**Çıkış kriteri:** Form hatasında veri korunur, dosya “upload edildi” ile “temiz” ayrılır, kontenjan 409 ve e-posta kesintisi doğru ifade edilir.

### UI-5 — Kamp ve eğitmen

- Program ve materyal.
- Eğitmen QR yönetimi.
- Katılımcı devam geçmişi.
- Süre onayı ve hakediş.

**Çıkış kriteri:** Manuel yoklama audit gerekçeli, onaylı hakediş değiştirilemez ve düzeltme satırıyla ele alınır.

### UI-6 — Takım, jam ve teslim

- Takım alanı.
- Tema kilidi/açılışı.
- Destek.
- Zip upload, tarama, sürüm, ön izleme ve final.

**Çıkış kriteri:** Açıklanmamış tema istemciye ulaşmaz; teslim süresi sunucudan gelir; zararlı/uygunsuz zip ve 423 kilit durumları tamamdır.

### UI-7 — Jüri, sonuç, arşiv ve sistem

- Jüri atama/puanlama.
- Halk oyu.
- Sonuç ve oyun sayfası.
- Sertifika doğrulama.
- Arşiv.
- Sistem kullanıcı/rol/audit ekranları.

**Çıkış kriteri:** Jüri yalnız kendi taslağını görür; iframe ayrı origin; iptal sertifika doğrulanmaz; sistem yöneticisi görev ayrılığını korur.

### UI-8 — Sertleştirme

- Playwright kritik E2E akışları.
- Görsel regresyon.
- Klavye, reduced motion, zoom ve responsive testleri.
- Performans profili.
- Gerçek hata ve kısmi servis kesintisi senaryoları.

## 2. Agent görev kartı şablonu

Her uygulama agentına verilen görev şu alanları içermelidir:

| Alan | İçerik |
|---|---|
| Target | Route ve gerçek sahip paket |
| User outcome | Kullanıcı neyi tamamlayacak? |
| Roles | Hangi etkinlik rolleri? |
| Lifecycle | Hangi etkinlik aşamaları? |
| Existing pieces | Kullanılacak mevcut component/token |
| API contracts | Gerçek endpoint ve Zod şema |
| States | Loading, empty, error, success, disabled, permission, readonly |
| Responsive | Mobil/tablet/desktop davranışı |
| Accessibility | Klavye, focus, label, live status, reduced motion |
| Security invariants | Event/role/policy, hassas veri, server time |
| Verification | Çalıştırılacak lint/type/test/E2E/visual kontroller |
| Out of scope | Dokunulmayacak alanlar |

## 3. Genel Definition of Done

Bir ekran veya akış aşağıdakilerin tamamı sağlanmadan tamamlanmış sayılmaz:

- Gerçek route/paket içinde, mevcut mimariye uyumlu.
- Yeni gereksiz bağımlılık eklenmemiş.
- API/auth/cache sözleşmeleri korunmuş.
- Role göre görünürlük ile sunucu yetkisi birbirine karıştırılmamış.
- Loading, empty, error, retry, success, disabled, permission ve gerekiyorsa readonly durumları uygulanmış.
- Mobil, masaüstü ve 320px reflow kontrol edilmiş.
- Klavye sırası, focus, dialog ve form etiketleri kontrol edilmiş.
- Reduced motion uygulanmış.
- Uzun Türkçe içerik ve yüksek sayılar test edilmiş.
- İlgili lint/type/test/build komutları çalışmış; başarısızlıklar doğru raporlanmış.
- Tarayıcıda gerçek ana akış denenmiş; yalnız build başarısına dayanarak görsel doğruluk iddia edilmemiş.
- İlgisiz dosyalar/refactor'lar dahil edilmemiş.
- Yapılan değişikliğin kısa karar notu güncellenmiş.

## 4. Özellik bazlı kabul kriterleri

### Lobi

- Giriş sonrası normal rota `/lobi`.
- Devam eden, yaklaşan ve arşiv ayrımı var.
- Kart, rol ve bekleyen iş bilgisini doğru gösteriyor.
- Hiç etkinlik yok durumu çalışıyor.
- Event seçimi URL bağlamını doğru kuruyor.

### Etkinlik/rol değiştirici

- Her zaman top bar'da erişilebilir.
- Etkinliğe göre rol listesi değişiyor.
- Geçersiz rol yetki sağlamıyor.
- Kaydedilmemiş formda uyarıyor.
- Klavye/Escape/odak dönüşü çalışıyor.
- Mobil drawer varyantı var.

### Repo sekmeleri

- Sekmeler gerçek URL.
- Aktif durum metin/semantik ile anlaşılır.
- Yetkisiz hassas alan render edilmiyor.
- Mobil taşma kullanılabilir.
- Geri/ileri ve deep link çalışıyor.

### Görev günlüğü ve katkı izi

- Görev durumları backend durumuyla eşleşiyor.
- Tekrarlı eylem katkıyı şişirmiyor.
- Karelerin klavye/dokunma detayı var.
- Metinsel özet mevcut.
- Takım ve kişi filtresi yetkiye uygun.
- Liderlik tablosu yok veya ayrıca onaylı kapsam olarak ele alınmış.

### JamDino

- Özgün asset; kopya Chrome sprite'ı değil.
- CompanionLane dışına çıkmıyor.
- Kontrol/metin kapatmıyor.
- Reduced motion'da sabit.
- Başarı animasyonu yalnız sunucu başarısından sonra.
- Sayfa performansını belirgin biçimde etkilemiyor.

### Yoklama

- Aktif/pasif hızlı eylem durumu açık.
- QR ve manuel kod alternatifleri var.
- Süresi dolmuş, mükerrer, yanlış etkinlik ve ağ hatası ayrışıyor.
- Başarı server confirmation sonrası.
- Devam özeti sayı + yüzde ile erişilebilir.

### Teslim

- Sunucu son tarihi ve uzatma gösteriliyor.
- Upload/tarama/işleme/final ayrı.
- Sürüm geçmişi değişmez olarak sunuluyor.
- 423 kilit ve zararlı dosya durumları var.
- Oyun ön izlemesi ayrı origin sandbox.

## 5. Görsel kalite kapısı

- Canvas/surface/border hiyerarşisi tutarlı.
- Aynı tür kartlarda padding, başlık ve eylem yeri aynı.
- Piksel dil yalnız vurgu/oyunlaştırma alanında; form ve tablo okunabilir.
- Bir ekran tek bir baskın primary action içeriyor.
- Jenerik gradyan/glass kullanılmamış.
- GitHub esini belirgin fakat birebir kopya değil.
- Dinozor platformun karakterine ait görünüyor ve dekoratif gürültü oluşturmuyor.

## 6. Güvenlik kalite kapısı

- `rol` query parametresi tek başına yetki vermiyor.
- Hassas veri hidden DOM, preload veya client cache'e sızmıyor.
- Tema ve sonuçlar server time/policy öncesinde gelmiyor.
- İmzalı URL'ler kalıcılaştırılmıyor.
- QR doğrulaması istemcide karar vermiyor.
- Iframe ana origin cookie'sine erişemiyor.
- Hata mesajı iç sistem ayrıntısı taşımıyor.

## 7. Tasarım incelemesinde alınacak ekranlar

En az şu görünümler karşılaştırılır:

1. Lobi — çok etkinlikli masaüstü
2. Lobi — etkinliksiz mobil
3. Katılımcı genel — aktif yoklama
4. Görev günlüğü — dolu katkı izi
5. Görev günlüğü — empty + sleeping dino
6. Event/role switcher — çoklu rol
7. Teslim — tarama bekliyor ve 423 kilit
8. Organizatör operasyon — kısmi servis hatası
9. Jüri puanlama — validation hatası
10. Reduced motion varyantı

## 8. Agent kapanış raporu

Her agent kısa olarak şunları raporlar:

- Ne değişti ve kullanıcı sonucu
- Hangi mevcut component/tokenlar kullanıldı
- Hangi route/API sözleşmesi korundu
- Çalıştırılan kontroller ve sonuçları
- Çalıştırılamayan önemli kontroller
- Kalan ürün kararı veya risk

Agent commit, push veya deploy işlemini ayrıca istenmedikçe yapmaz.
