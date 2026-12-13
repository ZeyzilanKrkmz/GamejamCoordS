# JamDino — Piksel Karakter ve Animasyon Sözleşmesi

## 1. Amaç

Bu doküman, referans görseldeki koyu gri dinozor karakterinin BAÜN Game Jam web sitesinde **piksel tabanlı, hareketli ve tekrar kullanılabilir bir arayüz karakteri** olarak uygulanması için bağlayıcı tasarım ve frontend sözleşmesidir.

Karakterin ürün içindeki adı `JamDino` olacaktır. JamDino dekoratif bir GIF değil; farklı ürün olaylarına tepki veren, kontrollü bir sprite animasyon sistemidir.

## 2. Referans karakterin korunacak özellikleri

Referans görseldeki karakterin ayırt edici görsel özellikleri:

- Sağa bakan tek renkli dinozor silüeti
- Koyu grafit gövde
- Büyük, dikdörtgene yakın kafa
- Tek beyaz kare göz
- Açık renkli yatay ağız boşluğu
- Küçük ve gövdeye yakın ön kol
- Kalın gövde ve sola doğru yükselen basamaklı kuyruk
- İki ayrı bacak
- Belirgin, keskin ve kare piksel kenarları

Karakter yeniden çizilirken silüetin genel kimliği korunmalıdır. Kenarlar yumuşatılmamalı, anti-alias uygulanmamalı ve karakter vektörel olarak pürüzsüzleştirilmemelidir.

Referans görsel doğrudan küçültülüp sprite olarak kullanılmamalıdır. Karakter sabit bir piksel ızgarasında yeniden çizilmeli ve her hareket karesi aynı ızgaraya göre üretilmelidir.

## 3. Görsel üretim standardı

### Mantıksal piksel ızgarası

- Ana çalışma alanı: `32 × 32` mantıksal piksel
- Gerektiğinde kuyruk veya sıçrama için frame alanı: `40 × 40` mantıksal piksel
- Her frame aynı genişlik ve yükseklikte olmalıdır.
- Ayakların zemine bastığı ortak bir baseline tanımlanmalıdır.
- Karakterin frame'ler arasında istemsiz sağa-sola titrememesi için gövde anchor noktası sabit tutulmalıdır.

### Renkler

| Kullanım | Önerilen değer | Açıklama |
|---|---:|---|
| Ana gövde | `#4B4F54` | Referanstaki koyu gri silüet |
| Koyu gölge | `#34383D` | En fazla 1–2 piksel derinlik; isteğe bağlı |
| Açık kenar | `#6E747B` | Koyu zeminde ayrışması gereken sınırlı pikseller |
| Göz | `#F0F6FC` | Tek kare veya 2×2 mantıksal piksel |
| Ağız boşluğu | `#D8DEE4` | Referanstaki yatay ağız detayı |
| Etkinlik vurgusu | Event accent token | Boyun bandı/sırt pikseli gibi çok sınırlı kullanım |

Karakterin ana rengi etkinlik temasına göre tamamen değiştirilmez. Etkinlik rengi yalnız küçük bir vurgu pikselinde kullanılabilir; silüetin tanınırlığı korunur.

### Piksel netliği

- Sprite PNG/WebP dışa aktarımında anti-alias kapalı olmalıdır.
- Tarayıcıda `image-rendering: pixelated` veya proje tarafından doğrulanan eşdeğer yaklaşım kullanılmalıdır.
- Ekrandaki ölçek mantıksal piksel boyutunun tam sayı katı olmalıdır: `2x`, `3x` veya `4x`.
- Kesirli transform/konum değerleri karakteri bulanıklaştırmamalıdır.
- Görselin çevresinde kaynak dosyadan kalan beyaz arka plan bulunmamalıdır; atlas şeffaf olmalıdır.

## 4. Sprite atlası

Tercih edilen çıktı tek bir şeffaf sprite atlasıdır. GIF, video veya Lottie kullanılmaz.

| Animasyon | Frame sayısı | Hedef hız | Döngü |
|---|---:|---:|---|
| `idle` | 4 | 4–6 FPS | Evet, seyrek |
| `blink` | 2 | 4 FPS | Hayır |
| `walk` | 6 | 8 FPS | Evet |
| `run` | 6 | 10–12 FPS | Kısa süreli |
| `jump` | 4 | olay süresine bağlı | Hayır |
| `land` | 2 | 8 FPS | Hayır |
| `sleep` | 4 | 2–3 FPS | Evet, düşük hareket |
| `celebrate` | 6 | 10 FPS | Hayır, en fazla 1.5 sn |

### Frame üretim kuralları

- `idle`: gövde sabit kalır; yalnız göz kırpma veya 1 piksel nefes hareketi olabilir.
- `walk`: sağ ve sol bacak dönüşümlü hareket eder; kuyruk denge için en fazla 1 piksel değişir.
- `run`: adım açıklığı artar; karakter silüeti bozulmaz.
- `jump`: karakter yukarı taşınırken bacaklar gövdeye yaklaşır; inişte baseline'a döner.
- `sleep`: gövde çömelir veya baş hafif aşağı iner; karakter tanınabilir kalır.
- `celebrate`: kısa zıplama ve etkinlik vurgu pikseli; konfeti zorunlu değildir.
- Hiçbir animasyonda karakter lastik gibi esnetilmez veya yumuşak vektör hareketine dönüşmez.

Atlasla birlikte frame adlarını ve koordinatlarını tanımlayan küçük bir metadata dosyası kullanılabilir. Metadata ile görselin frame sırası birbirinden sapmamalıdır.

## 5. Frontend bileşen sınırları

Önerilen sorumluluklar:

| Birim | Sorumluluk |
|---|---|
| `JamDino` | Sprite frame'ini, yönü ve mevcut animasyon durumunu göstermek |
| `CompanionLane` | Karakterin hareket edebileceği güvenli sahneyi ve zemini sağlamak |
| `JamDinoController` veya eşdeğeri | Ürün olaylarını animasyon durumlarına dönüştürmek |
| Sprite metadata | Frame koordinatları, süreleri ve anchor bilgileri |

`JamDino` kendi başına API isteği yapmaz, kullanıcı rolü hesaplamaz ve görev/yoklama başarısına karar vermez. Yalnız üst bileşenden aldığı doğrulanmış olaya tepki verir.

Karakter nedeniyle sayfanın tamamı client component hâline getirilmemelidir. Yalnız animasyon adası istemci tarafında çalışmalıdır.

## 6. Durum makinesi

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Walk: sahneye giriş
    Walk --> Idle: hedefe ulaştı
    Idle --> Run: aktif görev
    Run --> Idle: kısa hareket bitti
    Idle --> Jump: doğrulanmış başarı
    Jump --> Land
    Land --> Idle
    Idle --> Sleep: uzun süre etkileşim yok
    Sleep --> Idle: kullanıcı etkileşimi
    Idle --> Celebrate: kilometre taşı
    Celebrate --> Idle
```

### Olay önceliği

`celebrate` → `jump` → `land` → `run` → `walk` → `idle` → `sleep`

- Aynı anda birden fazla olay gelirse daha yüksek öncelikli kısa animasyon oynatılır.
- Başarı olayları sonsuz kuyruğa alınmaz; kısa sürede gelen aynı tür olaylar birleştirilir.
- Kullanıcı başka sekmeye geçtiğinde animasyon durur.
- Sayfa tekrar görünür olduğunda eski kutlama animasyonları yeniden oynatılmaz.

## 7. Ürün olaylarıyla eşleme

| Ürün olayı | JamDino tepkisi | Koşul |
|---|---|---|
| Lobi açıldı | `walk → idle` | CompanionLane görünürse |
| Etkinlik seçildi | Kısa `run` | Navigasyonu geciktirmez |
| Görev açıldı | `idle` ve görev yönüne bakış | Dekoratif |
| Görev tamamlandı | `jump → land` | Yalnız sunucu başarısından sonra |
| Devlog yayımlandı | Tek göz kırpma veya kısa `walk` | Sunucu başarısından sonra |
| Yoklama alındı | `jump` | Kayıt gerçekten doğrulandıysa |
| Kilometre taşı tamamlandı | `celebrate` | Bir kez |
| Günlükte görev yok | `sleep` | Boş durum metni ayrıca bulunur |
| Arşiv etkinliği | Statik `sleep` veya `idle` | Sürekli hareket yok |
| API/ağ hatası | Animasyon değiştirmez | Hata normal sistem mesajıyla gösterilir |
| Ret, düşük devam, başarısız dosya | Cezalandırıcı animasyon yok | Karakter kullanıcıyı yargılamaz |

## 8. Kullanılacağı ekranlar

### Lobi

- Etkinlik kartlarının altında veya hero alanında yatay `CompanionLane` bulunur.
- JamDino sahnenin solundan girip aktif/son ziyaret edilen etkinlik yönünde durabilir.
- Kartların üzerine çıkmaz ve kart tıklamasını engellemez.

### Etkinlik genel ekranı

- Event identity alanının altında kısa piksel zemin kullanılabilir.
- Aktif görev varsa kısa süre koşar, sonra sabitlenir.
- Sürekli header içinde hareket etmez.

### Görev Günlüğü

- Karakterin ana kullanım alanıdır.
- Görev listesinin altında ayrılmış platformda yürür.
- Tamamlanan görev ve katkı haritası olaylarına tepki verir.
- Boş durumda uyku animasyonu kullanılabilir.

### Yoklama

- Başarı mesajından sonra bir kez zıplar.
- QR kamera alanının içinde veya üstünde bulunmaz.
- Doğrulama sürerken başarı animasyonu oynatılmaz.

### Mobil

- Hareket mesafesi kısalır.
- Karakter boyutu içerik genişliğine göre tam sayı katıyla küçültülür.
- Sabit alt CTA veya safe-area ile çakışmaz.
- Gerekirse yalnız `idle`, `jump` ve `sleep` durumları kullanılır.

## 9. CompanionLane sözleşmesi

CompanionLane, JamDino'nun tüm sayfa üzerinde serbestçe dolaşmasını engelleyen ayrılmış sahnedir.

- Masaüstü hedef yüksekliği: `72–96px`
- Mobil hedef yüksekliği: `56–72px`
- Zemin: 1–2 mantıksal piksel kalınlığında basamaklı platform
- Karakterin yatay hareket sınırları lane içinden hesaplanır.
- Lane yüklenmeden önce alan ayrılır; layout shift oluşmaz.
- Lane içindeki dekoratif öğeler kullanıcı kontrollerine dönüşmez.
- `overflow` kararı kuyruk ve sıçrama frame'lerini kesmeyecek şekilde verilir.
- JamDino karakteri link, buton, input, tooltip ve modal üzerinde dolaşmaz.

## 10. Animasyon tekniği

- Frame geçişi sprite atlasında basamaklı yapılmalıdır; ara kare yumuşatma kullanılmaz.
- Sürekli yürüme/koşma yalnız CSS/Web Animations veya mevcut proje standardıyla uygulanmalıdır.
- JavaScript her frame DOM ölçümü yapmamalıdır.
- Yatay hareket yalnız `transform` üzerinden yapılmalıdır.
- Başlangıç ve bitiş koordinatları tam piksel değerlerine yuvarlanmalıdır.
- Route değişimini veya form gönderimini animasyonun bitmesi için bekletme.
- Bir sayfada aynı anda en fazla bir hareketli JamDino örneği bulunmalıdır.

## 11. Erişilebilirlik

- JamDino yalnız dekoratifse erişilebilir ağaçtan çıkarılır.
- Karakterin konuşma balonu gerçek bilgi taşıyorsa bu bilgi normal DOM metni olarak sunulur; sprite içine gömülmez.
- Önemli başarı veya hata yalnız karakter hareketiyle anlatılmaz.
- `prefers-reduced-motion: reduce` durumunda bütün yürüyüş, koşu, zıplama ve kutlama hareketleri kapanır; tek bir sabit `idle` frame'i gösterilir.
- Kullanıcı animasyonu izlemek zorunda bırakılmaz ve animasyon odak almaz.
- Yanıp sönme veya hızlı parlama kullanılmaz.

## 12. Performans bütçesi

- Tek sprite atlası hedefi: tercihen `50 KB` altında; kaliteyi bozmadan en fazla yaklaşık `100 KB`.
- Atlas yalnız JamDino'nun bulunduğu route'larda yüklenebilir.
- GIF, MP4, canvas oyun motoru veya yeni animasyon kütüphanesi eklenmez.
- Görünmeyen sekmede ve viewport dışında animasyon durdurulur.
- Sürekli layout/reflow üreten `left`, `top`, genişlik veya yükseklik animasyonu yapılmaz.
- Sprite yüklenemezse sayfa çalışmaya devam eder; boş CompanionLane kritik içerik kaybına yol açmaz.

## 13. Dosya ve asset organizasyonu

Gerçek repo incelendikten sonra mevcut asset standardına uyulur. Uygun bir karşılık yoksa önerilen sahiplik:

```text
apps/web/
├─ public/characters/jam-dino/
│  ├─ jam-dino-sprite.webp
│  └─ jam-dino-sprite.json
└─ features/jam-dino/
   ├─ JamDino
   ├─ CompanionLane
   ├─ animation-state
   └─ tests
```

Dosya adı ve uzantıları gerçek proje yapısı görülmeden kesin API kabul edilmemelidir. Yeni bir global animasyon altyapısı kurulmadan önce mevcut component ve motion sistemi incelenmelidir.

## 14. Test senaryoları

### Görsel

- Sprite frame'leri aynı baseline üzerinde mi?
- 2x, 3x ve 4x ölçekte bulanıklık var mı?
- Koyu GitHub-esintili yüzeyde silüet ayrışıyor mu?
- Mobilde kuyruk veya sıçrama kesiliyor mu?
- Karakter kontrollerin üstüne geliyor mu?

### Davranış

- Lobi açılışında `walk → idle`
- Görev başarısında yalnız bir `jump`
- Yoklama API hatasında başarı animasyonu oynatılmaması
- Çoklu başarı olaylarının sonsuz kuyruk oluşturmaması
- Route değişiminde timer/animasyon cleanup
- Sekme görünmezken animasyonun durması

### Erişilebilirlik

- Reduced motion altında statik frame
- JamDino'nun Tab sırasına girmemesi
- Başarı bilgisinin animasyondan bağımsız okunabilmesi
- %200 zoom ve 320px reflow altında sahnenin içeriği taşırmaması

### Performans

- Atlasın bir kez yüklenmesi
- Bir sayfada tek animasyon örneği
- Uzun görev günlüğü sayfasında gereksiz yeniden render olmaması
- Animasyon sırasında layout shift oluşmaması

## 15. Definition of Done

JamDino uygulaması şu koşulların tamamında bitmiş sayılır:

- Referans görseldeki karakter tanınabilir biçimde piksel ızgarasında yeniden çizilmiş.
- Beyaz arka plan kaldırılmış ve şeffaf sprite atlası üretilmiş.
- `idle`, `walk`, `run`, `jump`, `land`, `sleep` ve `celebrate` durumları tanımlı.
- Frame'ler baseline ve anchor açısından titremiyor.
- Karakter yalnız CompanionLane içinde hareket ediyor.
- Görev ve yoklama başarıları yalnız sunucu onayından sonra animasyon tetikliyor.
- Reduced motion durumunda tamamen statik alternatif var.
- Mobilde CTA, form veya navigasyonu kapatmıyor.
- Yeni ağır animasyon bağımlılığı eklenmemiş.
- Component, state machine ve kritik olay eşlemeleri test edilmiş.
- Lint, typecheck, component test ve ilgili görsel/E2E kontrolleri başarılı.

## 16. Uygulama agentına verilecek görev özeti

Referans dinozor silüetini bu dokümandaki 32×32 mantıksal piksel standardıyla yeniden çiz. Tek şeffaf sprite atlası oluştur; karakteri `JamDino`, hareket alanını `CompanionLane` sorumluluğunda uygula. Önce mevcut frontend stack, token, asset ve motion sistemini incele; yeni kütüphane ekleme. Animasyonları ürün olaylarından ayır, başarı tepkilerini yalnız doğrulanmış sunucu sonucundan sonra çalıştır ve reduced-motion için statik alternatif sağla. Karakteri lobi, görev günlüğü ve yoklama başarı durumunda kullan; hiçbir kontrolün üzerinde serbestçe dolaştırma.
