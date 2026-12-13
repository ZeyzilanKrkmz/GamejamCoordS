# Bileşen ve Durum Sözleşmeleri

Bu dosya bileşen API kodu değil, sorumluluk ve davranış sözleşmesidir. İsimler frontend uygulamasında tutarlı sahiplik sağlamak için önerilir.

## 1. Uygulama kabuğu bileşenleri

| Bileşen | Sorumluluk | Sahip olmadığı şey |
|---|---|---|
| `GlobalTopBar` | Marka, lobi, bağlam değiştirici, bildirim, profil | Rol yetkilendirme kararı |
| `EventContextSwitcher` | Etkinlik/rol seçeneklerini sunmak, güvenli geçiş | Rol atamak veya erişim vermek |
| `EventIdentityRow` | Etkinlik adı, aşama, kritik tarih, hızlı eylem | Sayfa içi özel toolbar |
| `RepoTabNav` | Role göre gerçek rota sekmeleri | Faux tab ile sayfa state'i saklamak |
| `PageHeader` | Başlık, açıklama, sayfa eylemleri | Global etkinlik seçimi |
| `CompanionLane` | JamDino için güvenli hareket bölgesi | Kritik mesaj veya CTA |

## 2. `EventContextSwitcher`

### Girdiler

- Aktif etkinlik kimliği/slug'ı
- Aktif rol
- Sunucu doğrulamalı erişilebilir etkinlikler ve etkinlik başına roller
- Mevcut sayfa alanı
- Kaydedilmemiş değişiklik bilgisi

### Çıktılar

- Yeni bağlama navigasyon
- Gerekirse güvenli varsayılan alana yönlendirme
- Bağlam değişikliği açıklama mesajı

### Zorunlu durumlar

`loading`, `ready-single`, `ready-multiple`, `empty`, `access-changed`, `navigation-pending`, `unsaved-confirmation`, `error`.

Menü kapandığında odak tetikleyiciye döner. Etkinlik ve rol değişimi analitik/izleme için ayrı olaylardır; biri diğerinin adıyla kaydedilmez.

## 3. `RepoTabNav`

- Her sekme `href`, görünen ad, erişilebilir ad, opsiyonel sayaç ve aktif durum taşır.
- Sayaç yalnızca anlamlı ve güncel veriyle gösterilir; `99+` görsel kısaltması erişilebilir adda gerçek değeri koruyabilir.
- Aktif durum alt çizgi + metin kontrastıyla anlaşılır.
- Mobil taşma, aktif sekmeyi görünür kılar.
- Yetkisiz sekme DOM'a hassas özet veya veriyle birlikte basılmaz.
- Geçici veri yüklenirken navigasyon kaybolmaz.

## 4. `AttendanceQuickAction`

Role göre varyant:

| Rol | Eylem |
|---|---|
| Katılımcı | `Yoklamaya katıl` / `Yoklama kapalı` |
| Eğitmen/Yardımcı | `Yoklama başlat` / `Yoklamayı yönet` |
| Organizatör | Aktif oturumu izle; doğrudan katılım eylemi yok |
| Diğer | Gösterilmez |

Katılımcı eylemi aynı oturum için tekrar gönderimi engeller. Sunucudan sonuç gelmeden `Katılım alındı` göstermez. Hata sonrası QR/kod bilgisi güvenlik süresi dolmadıkça korunabilir.

## 5. `AttendanceJoinDialog`

İki yöntem sunar:

1. Kamera ile QR tara
2. Kodu elle gir

Kamera izni istenmeden önce neden açıkça yazılır. İzin reddedilirse manuel yöntem otomatik görünür olur. Diyalog adı, odak girişi, Escape davranışı, odak hapsi ve tetikleyiciye dönüşü tanımlıdır. Mobilde tam ekran çekmece olabilir.

## 6. `ActivityGrid`

### Veri modeli

Her gün için tarih, yoğunluk 0–4, doğrulanmış eylem türleri, toplamlar ve gelecekte olup olmadığı gerekir. UI kendi başına puan hesaplamaz; sunucudan gelen özetlenmiş, yetkili veriyi gösterir.

### Etkileşim

- Fare: hover tooltip
- Klavye: kareler arasında ok tuşları; Enter/Space detay
- Dokunma: ilk dokunuş detay; ikinci eylem gerekiyorsa açık link
- Ekran okuyucu: tarih + eylem özeti

### Durumlar

`loading`, `no-range`, `empty-range`, `ready`, `partial-cache`, `error`.

## 7. `JamDino`

- Dekoratif kullanımda erişilebilir ağaçtan çıkarılır.
- Konuşma balonu ürün mesajı taşıyorsa balon normal DOM metnidir; sprite'a gömülmez.
- Animasyon durumu gerçek sunucu başarısından sonra tetiklenir.
- Arka arkaya olaylar kuyruklanıp kullanıcıyı oyalamaz; önemli olmayanlar birleştirilir.
- Sekme görünür değilken animasyon durur.
- Düşük hareket tercihinde sabit kare gösterilir.

## 8. `QuestCard` ve görev durumları

Kart içeriği:

- Görev başlığı ve kısa amaç
- Kişisel/takım etiketi
- Durum metni
- Son tarih veya açılma koşulu
- İlerleme (gerçek alt adımlar varsa)
- Birincil sonraki eylem
- İlişkili devlog/kanıt

Kilitli görevde pasif düğme yerine kilit nedeni ve tahmini açılma koşulu gösterilir. “%70” yalnız ölçülebilir alt adımlar varsa kullanılır; hayali ilerleme yüzdesi üretilmez.

## 9. `DevlogComposer`

- Kalıcı başlık etiketi, gövde, ilişkili görev, görünürlük ve ek alanı
- Otomatik taslak varsa son kaydetme zamanı
- Gönderim hatasında metin korunur
- Yinelenen gönderimi engeller
- Başarıdan sonra yeni kayıt günlük akışına sunucu kimliğiyle eklenir
- Markdown desteklenecekse güvenli render/sanitize kuralları backend ve frontend arasında açıkça tanımlanır

## 10. `StatusBadge`

Semantik durumlar: `neutral`, `info`, `success`, `warning`, `danger`, `locked`, `archived`.

Rozetler her zaman metin içerir. “Asil”, “Yedek”, “Tarama bekliyor”, “Final”, “Arşiv” gibi domain dili korunur. Renk tokenı durumdan türetilir; ekran özelinde keyfi renk verilmez.

## 11. `CriticalDate`

- Mutlak tarih/saat ve göreli süre birlikte sunulur.
- Saat dilimi kullanıcıya açık olmalıdır: Türkiye saati gibi.
- Geri sayım yalnız görseldir; gerçek kilit/açılma API sonucuna bağlıdır.
- İstemci saati sapmışsa kullanıcı yanıltılmaz; mümkün olduğunda sunucu zamanı referans alınır.

## 12. `AsyncState` ve bildirim

| Durum | Sunum |
|---|---|
| Working | Eylem üzerinde ilerleme, tekrarı engelleme |
| Success | Kısa toast + sayfa içi kalıcı yeni durum |
| Partial | Hangi bölümün tamamlandığı/tamamlanmadığı |
| Failed | Düzeltilebilir mesaj + correlation ID |
| Cancelled | Önceki güvenli durum ve yeniden başlama |

Toast tek başına kritik sonucun tek kaydı değildir. Kullanıcı toast'ı kaçırsa da sayfa yeni durumu göstermelidir.

## 13. `DataTable`

- Sütun başlıkları, sıralama yönü, filtre, sayfalama ve toplam açıkça tanımlıdır.
- Satır eylemleri adlandırılır ve klavyeyle erişilir.
- Mobilde kritik karşılaştırmayı koruyan kart görünümü veya yerel yatay kaydırma kullanılır.
- Yükleme, boş veri, filtre sonucu yok ve hata birbirinden ayrıdır.
- Toplu eylemler seçim sayısını ve etkisini gösterir.

## 14. `FileUpload`

Durumlar: `idle`, `selected`, `uploading`, `uploaded-pending-scan`, `clean`, `rejected`, `processing`, `ready`, `failed`.

Dosyanın depoya yüklenmesi “hazır” anlamına gelmez. Zararlı/uygunsuz dosya mesajı güvenli, anlaşılır ve yeniden denemeye uygundur. Boyut/uzantı kuralı seçimden önce görünür.

## 15. `PermissionBoundary`

Bu bir güvenlik katmanı değildir. Yalnız doğrulanmış yeteneklere göre uygun ekran varyantını gösterir. API 403 döndürdüğünde “beklenmeyen hata” değil, bağlamı açıklayan yetki durumu çıkar. Hassas veri istemciye önceden gönderilmez.

## 16. Paylaşılan geri bildirim ilkeleri

- İyimser güncelleme yalnız güvenli ve geri alınabilir eylemlerde kullanılır.
- Kabul, yoklama, teslim finali, jüri teslimi, ödeme ve yayın işlemlerinde sunucu onayı beklenir.
- Hata metni iç sistem ayrıntısı, stack trace veya hassas kimlik içermez.
- Destek için correlation ID kopyalanabilir biçimde gösterilebilir.
