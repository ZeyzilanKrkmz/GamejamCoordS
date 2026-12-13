# Rol ve Etkinlik Akışları

## 1. Ortak bağlam çözümleme akışı

```mermaid
flowchart TD
    A["Rota: eventSlug + alan + rol"] --> B["Oturumu çöz"]
    B --> C{"Etkinlik erişimi var mı?"}
    C -- "Hayır" --> D["Erişim durumu + Lobiye dön"]
    C -- "Evet" --> E{"Rol bu etkinlikte atanmış mı?"}
    E -- "Hayır" --> F["Geçerli role geç + açıklama"]
    E -- "Evet" --> G{"Alan role açık mı?"}
    G -- "Hayır" --> H["Genel sekmesine geç + açıklama"]
    G -- "Evet" --> I["Sayfa verisini Policy ile getir"]
```

Frontend menüleri sunucunun doğruladığı `allowedNavigation` ve yeteneklerden üretir. Ancak bu veri yalnızca görünümü düzenler; kaynak erişimi her API çağrısında yeniden Policy kontrolünden geçer.

## 2. Başvuru sahibi akışı

```mermaid
flowchart TD
    A["Etkinlik vitrini"] --> B["Başvur"]
    B --> C["Kurumsal e-posta doğrulama"]
    C --> D["Sürümlü dinamik form"]
    D --> E["Transkript yükleme"]
    E --> F{"Tarama sonucu"}
    F -- "Reddedildi" --> G["Dosya hatası + yeniden yükle"]
    F -- "Temiz" --> H["Başvuruyu gönder"]
    H --> I["Durum zaman çizgisi"]
    I --> J{"Karar"}
    J -- "Asil/Yedek" --> K["Kabulü onayla + hesap aktivasyonu"]
    J -- "Ret" --> L["Sonuç ve sonraki etkinlik bilgisi"]
```

### Kritik UX kararları

- Form adımları URL veya güvenli taslak kimliğiyle geri dönülebilir olmalıdır.
- Son tarihe kadar düzenleme durumu ve kalan zaman açıkça gösterilir.
- Yükleme sonrasında `tarama bekleniyor`, `temiz`, `reddedildi` durumları ayrıdır.
- Kabul e-postası gecikse bile paneldeki kabul durumu korunur; e-posta teslimi kararın kaynağı değildir.
- Kontenjan doluluğu nedeniyle çakışma olursa arayüz 409 sonucunu “Son kontenjan az önce doldu” diye açıklar; sahte başarı göstermez.

## 3. Katılımcı ana akışı

```mermaid
flowchart TD
    A["Lobi"] --> B["Etkinlik / Katılımcı"]
    B --> C["Genel: sıradaki görev + kritik tarih"]
    C --> D["Görev Günlüğü"]
    D --> E["Görev seç / ilerlet"]
    E --> F["Devlog veya kanıt ekle"]
    F --> G["Günlük ve katkı haritası güncellenir"]
    C --> H{"Aktif yoklama var mı?"}
    H -- "Evet" --> I["Yoklamaya katıl"]
    I --> J["QR tara / kod gir"]
    J --> K["Sunucu doğrulaması"]
    C --> L["Takım alanı"]
    L --> M["Görevler + teslim sürümleri"]
```

### Katılımcı genel sayfası öncelikleri

1. Şu an yapılması gereken tek ana eylem
2. Aktif yoklama durumu
3. Bugünün programı
4. Görev günlüğü özeti ve katkı haritası
5. Takım durumu
6. Yaklaşan teslim tarihi

## 4. “Yoklamaya katıl” akışı

Katılımcı rolünde hızlı eylem, event identity row'un sağında sabit bir konumdadır.

| Durum | Düğme | Sonraki davranış |
|---|---|---|
| Aktif oturum yok | `Yoklama kapalı` pasif | Yardım metninde sonraki oturum varsa göster |
| Aktif oturum var | `Yoklamaya katıl` birincil yeşil | Kamera/kod diyalogunu aç |
| Kamera izni yok | `Kodu elle gir` | Aynı diyalog içinde alternatif |
| Doğrulanıyor | `Doğrulanıyor…` pasif | Tekrarlı gönderimi engelle |
| Başarılı | `Katılım alındı` | Saat ve oturum adı; canlı bölgeyle duyur |
| Daha önce katılmış | `Katılım alınmış` | Kayıt saatini göster; hata gibi sunma |
| QR süresi dolmuş | `Kodun süresi doldu` | Yeni kod tarama eylemi |
| Yanlış etkinlik/oturum | `Bu kod başka oturuma ait` | Mevcut bağlamı değiştirme |
| Ağ hatası | `Tekrar dene` | Başarı varsayma; girdiyi koru |

QR 30–60 saniyelik imzalı değer taşır. İstemci QR'ı çözerek yetki kararı vermez; ham değeri API'ye gönderir. Başarılı kayıt `UNIQUE(session_id, user_id)` ile idempotent davranır.

## 5. Görev günlüğü akışı

Görev günlüğü üç görünümden oluşur:

- **Bugün:** aktif ve sıradaki görevler.
- **Günlük:** devlog kayıtları, tamamlanan görevler ve takım kilometre taşları.
- **Katkı izi:** gün bazında küçük kareler ve dönem özeti.

### Görev durumları

`Kilitli` → `Hazır` → `Devam ediyor` → `İncelemede` → `Tamamlandı`

Alternatif son durumlar: `Süresi doldu`, `İptal edildi`. Kilidin nedeni ve açılma koşulu metinle açıklanır.

### Katkı puanı

Katkı haritası ham GitHub commit sayısı değildir. Aynı gün içinde doğrulanmış farklı eylem türleri sayılır:

- Onaylı görevi tamamlamak
- Devlog yayımlamak
- Yoklamaya katılmak
- Takım kilometre taşını tamamlamak

Yoğunluk 0–4 aralığında sınırlandırılır. Aynı görevi tekrar açıp kapatmak puanı büyütmez. Kullanıcıya “puan” yerine “etkinlik düzeyi” denir. MVP'de herkese açık bireysel liderlik tablosu yoktur.

## 6. Eğitmen ve yardımcı eğitmen akışı

```mermaid
flowchart TD
    A["Program"] --> B["Oturumu aç"]
    B --> C["Dönen QR üret"]
    C --> D["Canlı katılım sayısı"]
    D --> E["Oturumu kapat"]
    E --> F["Eksik/mazeretli kayıtları incele"]
    F --> G["Gerçekleşen süreyi gönder"]
    G --> H["Organizatör onayı"]
    H --> I["Hakediş defteri"]
```

- Eğitmen yalnızca atandığı eğitimleri yönetir.
- Manuel yoklama değişikliği kişi, önceki durum, yeni durum ve gerekçe ile onaya gider/audit'e yazılır.
- Hakediş, tarife anlık kopyasını ve onaylanan dakikayı ayrı gösterir.
- Onaylanmış kayıt arayüzde yerinde düzenlenmez; “Düzeltme ekle” akışı kullanılır.

## 7. Organizatör akışı

Organizatör paneli yaşam döngüsüne göre odak değiştirir:

1. Taslakta etkinlik, form, tema, kontenjan ve rol atamaları
2. Başvuruda başvuru sağlığı ve dosya tarama durumları
3. Seçimde bağımsız puanlama, sıralama ve gerekçeli manuel düzeltme
4. Kabulde asil/yedek, onay süreleri ve e-posta teslim durumları
5. Kampta program, materyal, yoklama ve süre onayı
6. Jam'de takım kurma, tema açılması, görevler, destek ve teslim sağlığı
7. Jüride atama, kriter ağırlığı, taslak/teslim edilmiş puanlar
8. Sonuçta yayın onayı, halk oyu ve sertifika
9. Arşivde salt okunur rapor ve dondurulmuş sürümler

Organizatör ana sayfası her aşamada en fazla bir birincil CTA gösterir. Örneğin Game Jam başlamadan önce “Temayı aç” istemci düğmesi gösterilmez; açılma zamanını ve sunucu durumunu gösteren kilit kartı sunulur.

## 8. Jüri akışı

```mermaid
flowchart TD
    A["Atamalarım"] --> B["Teslimi aç"]
    B --> C["Oyun sürümü + kriterler"]
    C --> D["Taslak puan kaydet"]
    D --> E{"Tüm kriterler geçerli mi?"}
    E -- "Hayır" --> C
    E -- "Evet" --> F["Puanı teslim et"]
    F --> G["Salt okunur teslim özeti"]
```

- Jüri yalnızca kendisine atanmış teslimleri ve kendi puanlarını görür.
- Taslak ve teslim edilmiş durum görsel olarak ve metinle ayrılır.
- Kriter ağırlıkları, min/max sınırları ve toplam hesap görünürdür.
- Son gönderim öncesi özet ve açık onay gerekir.
- Başka jürilerin puanları sonuç açıklanana kadar gösterilmez.

## 9. Sistem yöneticisi akışı

- Kullanıcıyı aktif/pasif yapar, etkinlik oluşturur, organizatör atar ve audit kaydını görür.
- Bir iş akışına müdahale etmek için kendine açıkça etkinlik rolü atamalıdır.
- Rol ataması sonrasında rol değiştiricide yeni bağlam görünür ve işlem audit'e düşer.
- “Sistem yöneticisi” görünümünde aday puanlama/jüri CTA'ları bulunmaz.

## 10. Hata ve kesinti akışları

| Olay | Kullanıcı deneyimi |
|---|---|
| GitHub API kesintisi | Son güncellenme zamanı ile önbellekli veri; “yenilenemedi” etiketi |
| SMTP kesintisi | İşlem sonucu korunur; ileti teslim durumu ayrı gösterilir |
| SSE bağlantısı koptu | “Canlı güncellemeler durdu” + yeniden bağlanma; temel sayfa çalışır |
| Yetki oturum sırasında değişti | Sonraki istekte bağlam yenilenir; kayıp veri varsa güvenli taslak korunur |
| Etkinlik arşivlendi | Yazma kontrolleri kapanır; aynı URL salt okunur bağlama gider |
| Teslim zamanı doldu | Sunucu 423 sonucu; açık form salt okunur özet ve zaman bilgisi gösterir |
