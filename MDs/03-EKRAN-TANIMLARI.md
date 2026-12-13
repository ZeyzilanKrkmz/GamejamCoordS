# Ekran Tanımları

## E01 — Lobi

**Amaç:** Kullanıcının hangi etkinlikte, hangi rolle çalışacağını seçmesi.

**Bölümler:**

1. Selamlama ve kısa bağlam: “Bugün hangi etkinlikte çalışacaksın?”
2. Devam eden etkinlikler
3. Yaklaşan etkinlikler
4. Arşivlenmiş etkinlikler
5. Yetkiye bağlı “Etkinlik oluştur” eylemi
6. Yatay piksel zemin üzerinde yürüyen `JamDino`

**Kart durumları:** normal, son ziyaret, bekleyen iş, erişim süresi yaklaşan, arşiv, yükleniyor, hata.

**Boş durum:** “Henüz atanmış bir etkinliğin yok.” Alt eylem, varsa açık etkinlikleri keşfetmek; yoksa yalnızca açıklama.

## E02 — Etkinlik genel sayfası

**Amaç:** Role ve yaşam döngüsüne göre “şimdi ne yapmalıyım?” sorusunu cevaplamak.

**Ortak bölümler:**

- Etkinlik aşaması ve kritik geri sayım
- Birincil sıradaki eylem
- Güncel duyuru
- Bugünün programı
- Role özel özet kartları
- Katkı izi mini görünümü
- Son etkinlik/devlog akışı

**Katılımcı varyantı:** Yoklamaya katıl, görev günlüğü, takım ve teslim.

**Organizatör varyantı:** aşama sağlığı, bekleyen kararlar, hata/kuyruk durumları, kontenjan ve teslim metrikleri.

## E03 — Etkinlik/rol değiştirici

**Amaç:** Kullanıcının bağlamı kaybetmeden erişebildiği etkinlik ve role geçmesi.

**Masaüstü:** top bar'a bağlı, iki sütunlu popover/diyalog.

**Mobil:** alt çekmece; üstte etkinlik arama, altında rol listesi.

**İçerik:** etkinlik adı, yılı, aşaması, rol listesi, aktif seçim ve `/lobi` bağlantısı.

**Durumlar:** tek etkinlik, çok etkinlik, tek rol, çok rol, arşiv, erişim kaybı, kaydedilmemiş form uyarısı.

## E04 — Görev günlüğü

**Amaç:** Katılımcının ve takımın işini görev, devlog ve günlük katkı olarak tek yerde toplamak.

### Üst özet

- Gün/etkinlik ilerlemesi
- Tamamlanan / toplam görev
- Aktif seri; seri kaçırıldığında suçlayıcı dil kullanılmaz
- Bir sonraki kilometre taşı
- `Yeni devlog` ikincil eylemi

### Bugün sütunu

- Sıradaki görev
- Devam eden görevler
- İnceleme bekleyenler
- Zamanı yaklaşanlar

### Günlük akışı

Her kayıt: zaman, eylem türü, başlık, kişi/takım, ilişkili görev, görünürlük ve varsa kanıt bağlantısı.

### Katkı izi

- Masaüstünde etkinlik tarih aralığını kapsayan 7 satırlı hafta matrisi
- 0–4 yoğunluk seviyesi
- Hover/focus detayında tarih ve doğrulanmış eylemler
- Metinsel özet: aktif gün, tamamlanan görev, katılım ve devlog sayısı
- Filtre: Ben / Takımım; organizatör için etkinlik özeti ayrı yetkiyle

### `JamDino` davranışı

- Yeni görev tamamlanınca bir kez zıplar.
- Günlük boşsa uyur; “Göreve başla” eylemi görünür.
- Hata olduğunda üzgün animasyon yerine kısa duraklama ve yardımcı mesaj kullanılır; kullanıcı utandırılmaz.
- Dinozor hiçbir zaman görev kartının veya düğmenin üstüne çıkmaz.

## E05 — Yoklama katılım ekranı

**Amaç:** Katılımcının aktif oturuma güvenli ve hızlı şekilde katılması, geçmişini görmesi.

**Bölümler:**

1. Aktif oturum kartı
2. `Yoklamaya katıl` eylemi
3. Kamera ile QR / elle kod alternatifi
4. Son doğrulama sonucu
5. Devam oranı ve oturum listesi
6. Mazeret durumları

Devam yüzdesi tek başına renk ile verilmez; `8/10 oturum · %80` biçimi kullanılır.

## E06 — Eğitmen yoklama yönetimi

**Amaç:** Oturum açmak, dönen QR göstermek ve katılımı izlemek.

**Bölümler:** oturum özeti, büyük QR, yenilenme süresi, canlı katılım sayısı, katılımcı listesi, manuel değişiklik ve oturumu kapatma.

QR yanında kodun geçici olduğu belirtilir. Tam ekran QR modu Escape ile kapanır. Manuel değişiklikte gerekçe zorunludur.

## E07 — Takım alanı

**Amaç:** Üyeler, görevler, devlog, destek ve teslim bağlamını birleştirmek.

**Bölümler:**

- Takım başlığı, rol dağılımı ve üye durumu
- Takım görev panosu/listesi
- Takım katkı izi
- Son devloglar
- Aktif destek talepleri
- Teslim sürümü özeti

Ayrılan üye, geçmiş kayıtlarda görünmeye devam eder fakat `Ayrıldı` etiketi alır; yeni işlem yapamaz.

## E08 — Teslim ekranı

**Amaç:** Takımın zip sürümü yüklemesi, tarama sonucunu takip etmesi ve final sürümü seçmesi.

**Sıra:**

1. Sunucu kaynaklı son tarih ve varsa uzatma
2. Dosya kuralları
3. Yükleme
4. Tarama/işleme ilerlemesi
5. Sürüm geçmişi, hash ve zaman
6. Ön izleme
7. Final sürümü kesinleştirme

**Durumlar:** yükleniyor, taranıyor, reddedildi, açılıyor, ön izlemeye hazır, final, kilitli, organizatör onayı bekliyor, yayınlandı.

Tarama tamamlanmadan başarı gösterilmez. Süre geçtiğinde form kaybolmaz; kilit nedeni ve mevcut sürümler gösterilir.

## E09 — Başvuru değerlendirme

**Amaç:** Organizatörün adayları bağımsız puanlaması ve sıralamayı güvenli biçimde yönetmesi.

**Bölümler:** filtreler, aday listesi, değerlendirme paneli, kriterler, özel not, geçmiş ret işareti, sıralama ve gerekçeli düzeltme.

Transkript doğrudan kalıcı URL ile açılmaz; kısa ömürlü imzalı URL istek anında alınır. Özel not başka aday/rol bağlamında sızdırılmaz.

## E10 — Organizatör operasyon merkezi

**Amaç:** Etkinlik aşamasındaki riskleri ve bekleyen işleri tek ekranda göstermek.

**Kartlar:**

- Aşama ve bir sonraki geçiş
- Başvuru/kabul sağlığı
- E-posta teslim hataları
- Eğitim/yoklama durumu
- Takım kural uygunluğu
- Teslim tarama kuyruğu
- Jüri ilerlemesi
- Bütçe ve envanter uyarıları

Kartlarda birbiriyle yarışan çok sayıda birincil düğme bulunmaz. Kritik olaylar önem sırasına göre “Şimdi”, “Yakında”, “İzle” gruplarına ayrılır.

## E11 — Jüri puanlama

**Amaç:** Atanmış oyunu incelemek, taslak kaydetmek ve doğrulanmış puanı teslim etmek.

**Bölümler:** oyun/teslim bilgisi, güvenli iframe ön izlemesi, kriter formu, ağırlıklı toplam, not, taslak durumu ve teslim onayı.

Iframe ayrı origin'dedir. Jüri puan formu iframe odağından bağımsız klavye erişimine sahiptir. “Gönder” öncesi eksik kriterler alan bazında gösterilir.

## E12 — Arşiv ve oyun sayfası

**Amaç:** Dondurulmuş etkinliği, sonuçları ve yayınlanmış oyunları kalıcı biçimde sunmak.

Arşiv ekranı, aktif panel gibi görünse de yazma eylemi sunmaz. Hangi tema/kural sürümünün dondurulduğu görünürdür. Oyun sayfasında iframe izinleri sınırlıdır; tam ekran ve ses gibi izinler ürün kararıyla açıkça yönetilir.

## E13 — Sistem yönetimi

**Amaç:** Kullanıcı, etkinlik, rol ve denetim kayıtlarını yönetmek.

Yüksek riskli eylemlerde hedef, etki ve geri alma olanağı açıkça gösterilir. Kullanıcıyı pasifleştirme onay ister. Audit listesi kişi, etkinlik, eylem, kaynak, zaman ve correlation ID ile filtrelenir.

## Ortak sayfa durum şablonu

Her veri ekranı, uygun olan şu durumların tasarımını içerir:

| Durum | Beklenen sunum |
|---|---|
| İlk yükleme | İskelet; yerleşim sıçraması yaratmaz |
| Yenileme | Mevcut veri kalır, küçük ilerleme işareti |
| Boş | Neden + role uygun sonraki eylem |
| Filtre sonucu yok | Filtreleri temizleme eylemi |
| Hata | Güvenli mesaj + correlation ID + tekrar dene |
| Yetki yok | Hangi bağlamda izin olmadığı + güvenli dönüş |
| Salt okunur | Neden ve tarih; kontroller pasif değil, mümkünse kaldırılmış |
| Başarılı mutasyon | Sunucu onayı sonrası kısa bildirim ve sayfa içi güncelleme |
| Kısmi kesinti | Etkilenen bölüm ayrı; tüm sayfa gereksiz yere kapanmaz |
