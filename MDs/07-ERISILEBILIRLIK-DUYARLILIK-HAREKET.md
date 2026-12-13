# Erişilebilirlik, Duyarlılık ve Hareket

## 1. Hedef

İlgili WCAG 2.2 AA ölçütleri hedeflenir. Bu doküman sertifika iddiası değildir; uygulama gerçek ekran, klavye, zoom ve kontrast testleriyle doğrulanmalıdır.

## 2. Semantik ve klavye

- Sayfada bir adet ana `h1`; bölüm başlıkları sırayla ilerler.
- Global header, event nav, main ve yardımcı alanlar landmark olarak ayrılır.
- Navigasyon için link, işlem için button kullanılır.
- Repo sekmeleri gerçek rotaysa link semantiğini korur; yalnız panel değiştiren tab ile karıştırılmaz.
- Görünür focus stili koyu ve yeşil yüzeylerde en az 3:1 ayrışır.
- Sticky top bar/sekme satırı odaklanan öğeyi tamamen örtmez.
- Context switcher, dialog ve drawer Escape/odak dönüşü kurallarına uyar.
- Sürükle-bırak varsa düğme/menü alternatifi bulunur.

## 3. Renk ve içerik

- Normal metin hedefi en az 4.5:1; büyük metin en az 3:1.
- Kontrol ve durum göstergelerinde ilgili 3:1 non-text hedefi kontrol edilir.
- Başarı, gecikme, hata, aktif sekme ve katkı yoğunluğu yalnız renkle anlatılmaz.
- Kritik metin piksel fontla yazılmaz.
- Uzun Türkçe rol ve etkinlik adları sarılır veya tam metne erişim sağlar.
- Tarih, yüzde ve sayaçlar anlaşılır metinle sunulur.

## 4. Hareket

### Varsayılan

- Mikro geçiş: 120–180 ms
- Panel/drawer: 180–240 ms
- JamDino basamaklı animasyon: kısa ve aralıklı
- Sürekli parlayan, zıplayan veya takip eden CTA yok

### Reduced motion

`prefers-reduced-motion: reduce` durumunda:

- JamDino sabit idle karesine geçer.
- Konfeti, koşu, zıplama ve parallax kapatılır.
- Drawer/dialog anlık veya çok kısa fade ile açılır.
- İçerik ve başarı mesajı eksiksiz kalır.

Animasyonu kapatmak hiçbir görevi veya bilgiyi ortadan kaldırmaz.

## 5. Dinozor güvenlik alanı

- `CompanionLane` yüksekliği önceden ayrılır; layout shift oluşmaz.
- Karakter ana içeriğin üzerinde serbest absolute dolaşmaz.
- Tıklanabilir öğelerden ve metinden fiziksel olarak ayrıdır.
- Dekoratifse ekran okuyucuya okunmaz.
- Konuşma balonu varsa DOM metni ve uygun canlılık seviyesidir; tekrarlı anons yapılmaz.

## 6. Katkı haritası erişilebilirliği

- Her kare için tarih ve özet adı bulunur.
- Ok tuşlarıyla günler arasında dolaşma desteklenir; Tab ile yüzlerce kareye tek tek girmek zorunda bırakılmaz.
- Tooltip hover yanında focus ve dokunmayla açılır.
- Görselin yanında dönem toplamlarının metinsel listesi vardır.
- Gelecek gün, boş gün ve veri alınamayan gün birbirinden metinle ayrılır.
- Küçük kareler doğrudan tek hedefse 24×24 hedef/boşluk ölçütü değerlendirilir; görsel kare küçük kalabilir, etkileşim hedefi büyütülür.

## 7. QR/kamera erişilebilirliği

- Kamera tek yöntem değildir; elle kod girişi her zaman vardır.
- Kamera izni neden istendiği izin öncesi açıklanır.
- Tarama alanı tek başına görsel çerçeveye dayanmaz; durum metni bulunur.
- Başarı/hata canlı bölgede ölçülü biçimde duyurulur.
- Kamera akışı diyalog kapanınca durur.
- QR yenilenme süresi eğitmen ekranında metinle görünür.

## 8. Formlar

- Her alanın kalıcı etiketi vardır.
- Hata alanla programatik ilişkilidir; hata özetinden alana gidilebilir.
- İlk geçersiz alana veya hata özetine kontrollü odak taşınır.
- Hata sonrası kullanıcı verisi korunur.
- Zorunlu/opsiyonel bilgisi ekrana ve erişilebilir ada yansır.
- Gönderim sırasında çift tıklama engellenir; uzun işlem durumu açıklanır.

## 9. Responsive yerleşim matrisi

| Genişlik | Kabuğun davranışı |
|---|---|
| 1440/1280 | Tam top bar, açık context switcher, tüm uygun sekmeler |
| 1024/768 | Daha sıkı kart grid'i, sekme taşması, iki sütun korunabildiği yerde |
| 390/360 | Tek sütun, mobil context drawer, yatay repo tabs, sabit CTA çakışmaz |
| 320 reflow | Tüm kritik içerik tek sütun; katkı grid'i yerel kayar, sayfa geneli yatay kaymaz |

Ölçüler test örnekleridir; gerçek breakpoint'ler proje tokenlarıyla tanımlanır.

## 10. Mobil özel kararlar

- Lobi kartları tek sütun; “Etkinliğe gir” kolay erişilir.
- Top bar'da marka daralabilir, fakat etkinlik/rol bağlamı metinle erişilebilir kalır.
- Sekmeler yatay kayar; active tab görünür konuma getirilir.
- `Yoklamaya katıl` ekranın altına sabitlenirse safe-area dikkate alınır ve içerik kapatılmaz.
- Katkı haritası tüm sayfayı yatay taşırmaz; kendi konteynerinde kayar.
- Büyük operasyon tabloları kritik alanları koruyan kart/yerel overflow çözümü kullanır.

## 11. Zoom ve uzun içerik

- %200 metin zoom'da top bar ve sekmeler üst üste binmez.
- Etkinlik adı, kişi adı ve görev başlığı için sabit tek satır zorlaması yapılmaz.
- Gerekli truncation varsa tam değer focus/tooltip/detayda erişilir.
- 320 CSS px'de iki boyutlu tablo dışında sayfa genelinde yatay scroll oluşmaz.

## 12. Yükleme ve layout shift

- Lobi kartı, event header ve sekme satırı iskeletleri nihai boyuta yakındır.
- JamDino asset'i yüklenmese ayrılmış şerit çökmez.
- Sayaçlar geldiğinde sekme genişliği aşırı sıçramaz.
- Görsel boyutları önceden ayrılır.

## 13. Performans bütçesi yönü

- JamDino tek küçük sprite atlası; ağır GIF/video yok.
- Lobi kapakları responsive ve gecikmeli yüklenir.
- ActivityGrid gereksiz client yeniden render üretmez.
- Görünmeyen animasyonlar durur.
- Oyun iframe'i kullanıcı ön izlemeyi açana kadar lazy yüklenebilir.
- Sistem font fallback'i içerik görünürlüğünü engellemez.

## 14. Test kontrol listesi

- Yalnız klavyeyle lobi → etkinlik → rol → sekme → yoklama akışı
- Context switcher açma, kapama, Escape ve odak dönüşü
- Ekran okuyucuyla active tab, rozet ve activity day adı
- Kamera izni reddi sonrası elle kod
- Reduced motion altında JamDino ve panel geçişleri
- 320, 360/390, 768, 1280/1440 genişlikler
- %200 metin zoom
- Uzun Türkçe etkinlik/görev adları
- Renk körlüğü simülasyonuna ek olarak metin/simge doğrulaması
- Koyu tema kontrast ölçümü

## 15. İçerik tonu ve bilişsel erişilebilirlik

- Kullanıcıyı suçlayan “başarısız oldun”, “seriyi bozdun” dili yoktur.
- Hata mesajı ne olduğunu, verinin korunup korunmadığını ve sonraki adımı söyler.
- Aynı domain durumu her ekranda aynı terimle adlandırılır.
- Birincil görev görünür; eşit ağırlıkta çok sayıda CTA ile karar yükü artırılmaz.
