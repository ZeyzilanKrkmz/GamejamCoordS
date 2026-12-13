# Bilgi Mimarisi ve Rota Haritası

## 1. Üç katmanlı ürün alanı

| Katman | Amaç | Ana kullanıcılar | Kabuk |
|---|---|---|---|
| Genel site | Etkinlik vitrini, arşiv, oyun sayfaları, sertifika doğrulama | Ziyaretçi, aday | Public shell |
| Lobi | Kullanıcının etkinliklerini ve rollerini seçmesi | Giriş yapmış herkes | Lobby shell |
| Etkinlik çalışma alanı | Seçilen etkinlikte role göre iş yapma | Aday, katılımcı, eğitmen, jüri, organizatör, sistem yöneticisi | Event workspace shell |

Lobi, etkinlik verisini birbirine karıştırmayı önleyen bağlam kapısıdır. Etkinlik çalışma alanı ise `eventSlug + activeRole + activeArea` üçlüsüne göre davranır.

## 2. Önerilen URL sözleşmesi

| Alan | Örnek rota | Not |
|---|---|---|
| Vitrin | `/etkinlikler` | Yayındaki ve erişilebilir etkinlikler |
| Etkinlik detayı | `/etkinlikler/[eventSlug]` | Başvuru CTA ve kamu bilgisi |
| Arşiv | `/arsiv` | Dondurulmuş geçmiş sürümler |
| Oyun sayfası | `/oyunlar/[gameSlug]` | Ayrı `play` origin'indeki iframe'i barındırır |
| Sertifika doğrulama | `/sertifika/[code]` | Herkese açık doğrulama |
| Giriş/aktivasyon | `/giris`, `/aktivasyon/[token]` | Auth shell |
| Lobi | `/lobi` | Giriş sonrası normal başlangıç |
| Etkinlik özeti | `/panel/[eventSlug]/genel?rol=participant` | Rol parametresi yalnızca görünüm bağlamıdır |
| Görev günlüğü | `/panel/[eventSlug]/gorev-gunlugu?rol=participant` | Deep link destekler |
| Yoklama | `/panel/[eventSlug]/yoklama?rol=participant` | Katılım geçmişi ve aktif oturum |

`rol` sorgu parametresi yetki vermez. Sunucu seçilen rolün kullanıcıya, ilgili etkinlikte gerçekten atanmış olduğunu doğrular. Geçersiz rol istendiğinde kullanıcının aynı etkinlikteki ilk geçerli rolüne yönlendirme yapılır ve açıklayıcı bildirim gösterilir.

## 3. Giriş ve lobi davranışı

```mermaid
flowchart TD
    A["Giriş başarılı"] --> B["/lobi"]
    B --> C{"Erişilebilir etkinlik var mı?"}
    C -- "Hayır" --> D["Boş lobi + açık etkinlikleri keşfet"]
    C -- "Evet" --> E["Etkinlik kartları"]
    E --> F["Etkinlik seç"]
    F --> G{"Bu etkinlikte kaç rol var?"}
    G -- "Bir" --> H["Çalışma alanını aç"]
    G -- "Birden fazla" --> I["Rol seçimi"]
    I --> H
```

- Son kullanılan etkinlik kartı “Son ziyaret” etiketiyle öne çıkarılır; otomatik açılmaz.
- Kullanıcının erişimi kaldırıldıysa kart gösterilmez. Eski deep link 403 sayfasına değil, bağlamı açıklayan “Bu etkinliğe erişimin artık yok” durumuna gider.
- Arşivlenmiş etkinlikler ayrı bölümde ve `Arşiv` etiketiyle listelenir.
- Sistem yöneticisi için “Yeni etkinlik oluştur” kartı ayrı ve yetki kontrollüdür.

## 4. Lobi kartı bilgi sırası

Her etkinlik kartı şunları aynı sırada gösterir:

1. Etkinlik kapak/piksel banner'ı
2. Etkinlik adı ve yılı
3. Yaşam döngüsü aşaması: Başvuru, Seçim, Kamp, Game Jam, Jüri, Sonuç veya Arşiv
4. Kullanıcının bu etkinlikteki rol rozetleri
5. Bir sonraki kritik tarih
6. Kişiye ait bekleyen iş sayısı
7. “Etkinliğe gir” birincil eylemi

Kartın tamamı tek bir büyük link olabilir; kart içinde ayrı rol düğmeleri kullanılacaksa iç içe etkileşimli öğe oluşturulmaz. Rol seçimi açılan menü/diyalogda yapılır.

## 5. Etkinlik çalışma alanı kabuğu

Yukarıdan aşağı sabit sıra:

1. **Global top bar:** ürün işareti, lobi bağlantısı, etkinlik+rol değiştirici, arama/komut, bildirim, profil.
2. **Event identity row:** etkinlik adı, aşama rozeti, kritik tarih ve role göre hızlı eylem.
3. **Repo tab bar:** URL tabanlı yatay sekmeler ve sayaçlar.
4. **Page header:** sayfa başlığı, kısa bağlam ve sayfaya özel eylemler.
5. **Content region:** maksimum genişlikli ana içerik.
6. **Companion lane:** uygun ekranlarda dinozorun dolaştığı, kontrolleri kapatmayan piksel şerit.

## 6. Etkinlik + rol değiştirici

Tek bir açık kontrol olarak top bar'da “`Game Jam 2026 / Katılımcı`” biçiminde görünür.

### Açık durum yapısı

- Sol sütun: erişilebilir etkinlikler; aktif, yaklaşan ve arşiv filtreleri.
- Sağ sütun: seçilen etkinlikteki roller.
- Alt satır: “Tüm etkinliklere dön” ile `/lobi` bağlantısı.
- Etkinlik adları, rol adları ve aktif seçim metinle belirtilir; yalnızca tik/rengin anlaşılması beklenmez.
- Klavye ile açma, ok tuşlarıyla dolaşma, Enter ile seçme, Escape ile kapatma ve odağın tetikleyiciye dönmesi gerekir.

### Bağlam değişimi kuralları

- Etkinlik değiştiğinde aynı alan yalnızca yeni rolde de izinliyse korunur; değilse `genel` sekmesine gidilir.
- Rol değiştiğinde açık sayfa yeni rolde yoksa `genel` sekmesine gidilir ve “Rol değişti; bu alan yeni rolde kullanılamıyor” mesajı gösterilir.
- Tamamlanmamış form varsa değişim öncesi kayıp uyarısı verilir.
- Seçim tercihi cihazda hatırlanabilir; fakat her sunucu isteğinde yetki yeniden doğrulanır.

## 7. GitHub depo sekmesi benzeri yatay navigasyon

Sekmeler gerçek rotalardır; tarayıcı geri/ileri, yeni sekmede açma ve deep link çalışır. Aktif sekme alt çizgi ve `aria-current`/uygun semantik ile belirlenir.

### Başvuru sahibi

`Genel` · `Başvurum` · `Durum` · `Duyurular`

### Katılımcı

`Genel` · `Görev Günlüğü` · `Eğitim` · `Yoklama` · `Takım` · `Teslim` · `Destek`

### Eğitmen / yardımcı eğitmen

`Genel` · `Program` · `Materyaller` · `Soru-Cevap` · `Yoklama` · `Hakediş`

### Jüri

`Genel` · `Atamalarım` · `Puanlama` · `Kurallar` · `Sonuçlar`

### Organizatör

`Genel` · `Başvurular` · `Kamp` · `Yoklama` · `Takımlar` · `Jam` · `Teslimler` · `Jüri` · `Medya` · `Operasyon` · `Ayarlar`

### Sistem yöneticisi

Etkinlik rolüne geçtiğinde organizatör sekmeleri rol yetkisi kadar görünür. Global sistem işleri `/sistem` altında `Kullanıcılar` · `Etkinlikler` · `Denetim` · `Servis Durumu` sekmeleridir. Sistem yöneticisi aday puanlama veya jüri işlemine otomatik yetkili değildir.

## 8. Sekme taşması ve mobil davranış

- Masaüstünde sekmeler tek satırdır; alan yetmezse sağda “Daha fazla” menüsü kullanılabilir.
- Mobilde sekme satırı yatay kayar, aktif sekme açılışta görünür alana getirilir.
- Kritik sekme sırası role göre sabittir; kişiselleştirme MVP kapsamı dışındadır.
- Gizlenen sekmeler “Daha fazla” altında aynı URL'lerle sunulur; içerik kaybolmaz.

## 9. Yaşam döngüsü navigasyona etkisi

| Aşama | Katılımcı önceliği | Organizatör önceliği |
|---|---|---|
| Başvuru | Başvurum / Durum | Başvurular / Ayarlar |
| Seçim | Durum | Başvurular / değerlendirme |
| Kabul | Onay ve aktivasyon | Asil-yedek yönetimi |
| Eğitim kampı | Eğitim / Yoklama | Kamp / Yoklama |
| Game Jam | Görev Günlüğü / Takım / Teslim | Jam / Takımlar / Teslimler |
| Jüri | Teslim özeti | Jüri / Teslimler |
| Sonuç | Sonuçlar / oyun sayfası | Sonuç yayınlama |
| Arşiv | Salt okunur geçmiş | Salt okunur raporlar |

Sekmeler yaşam döngüsünde anlamını yitirdiğinde silinmez; salt okunur duruma geçebilir veya erişim gerekçesi açıkça gösterilir.
