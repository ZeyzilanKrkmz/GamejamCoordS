# İçerik ve Mikro Metin Sözlüğü

## 1. Ton

Dil kısa, doğrudan, sakin ve teknik olarak dürüst olmalıdır. Oyunlaştırma enerjik olabilir; fakat kullanıcıyı küçümsemez, suçlamaz veya yanıltmaz.

Tercih edilen yapı: **ne oldu + veri korunuyor mu + sonraki adım**.

## 2. Ortak navigasyon etiketleri

| Kavram | Kullanılacak metin |
|---|---|
| Lobby | `Lobi` |
| Overview | `Genel` |
| Quest journal | `Görev Günlüğü` |
| Attendance | `Yoklama` |
| Team | `Takım` |
| Submission | `Teslim` / bağlama göre `Teslimler` |
| Support | `Destek` |
| Judging | `Jüri` veya eylemde `Puanlama` |
| Archive | `Arşiv` |
| Audit log | `Denetim Kaydı` |

## 3. Etkinlik yaşam döngüsü etiketleri

`Taslak` · `Başvuru` · `Seçim` · `Kabul ve Onay` · `Eğitim Kampı` · `Game Jam` · `Jüri` · `Sonuç` · `Tamamlandı` · `Arşiv`

Kod enum'u ile kullanıcı etiketi karıştırılmaz. Örneğin `live` kullanıcıya tek başına “Canlı” diye gösterilmez; iç aşama etiketi gösterilir.

## 4. Lobi metinleri

- Başlık: `Bugün hangi etkinlikte çalışacaksın?`
- Son ziyaret: `Son ziyaret ettiğin etkinlik`
- Bekleyen iş: `3 iş seni bekliyor`
- Birincil eylem: `Etkinliğe gir`
- Çoklu rol: `Rol seçerek devam et`
- Boş durum: `Henüz atanmış bir etkinliğin yok.`
- Açık etkinlik eylemi: `Açık etkinlikleri keşfet`
- Arşiv bölümü: `Geçmiş etkinlikler`

## 5. Context switcher metinleri

- Tetikleyici: `{Etkinlik adı} / {Rol}`
- Arama: `Etkinlik ara`
- Bölüm: `Bu etkinlikteki rollerin`
- Lobi bağlantısı: `Tüm etkinliklere dön`
- Geçersiz rol: `Bu rol artık bu etkinlikte kullanılamıyor. Geçerli rolüne geçtik.`
- Alan uyumsuzluğu: `Rolün değiştiği için Genel sayfasına geçtik.`
- Kaydedilmemiş veri: `Kaydedilmemiş değişikliklerin var. Bağlamı değiştirirsen bu değişiklikler kaybolabilir.`

## 6. Yoklama metinleri

| Durum | Başlık | Yardımcı metin |
|---|---|---|
| Kapalı | `Yoklama kapalı` | `Şu anda katılabileceğin aktif bir oturum yok.` |
| Aktif | `Yoklamaya katıl` | `{Oturum adı} için yoklama açık.` |
| İşleniyor | `Doğrulanıyor…` | `Kodu sunucuda kontrol ediyoruz.` |
| Başarılı | `Katılımın alındı` | `{saat} itibarıyla bu oturumda varsın.` |
| Mükerrer | `Katılımın zaten alınmış` | `İlk kayıt saati: {saat}.` |
| Süresi dolmuş | `Kodun süresi doldu` | `Eğitmenin ekranındaki güncel kodu yeniden tara.` |
| Yanlış oturum | `Bu kod başka bir oturuma ait` | `Bulunduğun etkinliğin aktif yoklama kodunu kullan.` |
| Ağ hatası | `Katılım doğrulanamadı` | `Kaydın başarıyla alınmış sayılmıyor. Bağlantını kontrol edip tekrar dene.` |

## 7. Görev günlüğü metinleri

- Boş başlık: `Bugün için açık görevin yok.`
- Boş yardımcı: `Yeni görev geldiğinde burada göreceksin. Takım günlüğüne bir not da ekleyebilirsin.`
- Eylem: `Yeni devlog yaz`
- Durumlar: `Kilitli`, `Hazır`, `Devam ediyor`, `İncelemede`, `Tamamlandı`, `Süresi doldu`, `İptal edildi`
- Seri: `{n} aktif gün`
- Seri kesildi: `Yeni bir seri bugün başlayabilir.`
- Katkı özeti: `Bu dönemde {n} aktif gün`
- Kare detayı: `{tarih} · {görev} görev · {devlog} devlog · {yoklama} yoklama`

“Tembel kaldın”, “seriyi bozdun”, “takımını geride bıraktın” gibi manipülatif metinler kullanılmaz.

## 8. Dosya ve teslim metinleri

| Durum | Metin |
|---|---|
| Upload | `Dosya yükleniyor…` |
| Tarama | `Güvenlik taraması sürüyor` |
| Temiz | `Dosya güvenlik kontrolünden geçti` |
| Reddedildi | `Dosya kabul edilmedi` |
| İşleniyor | `Oyun sürümü hazırlanıyor` |
| Hazır | `Ön izlemeye hazır` |
| Final | `Jüri için kesinleştirildi` |
| Kilit | `Teslim süresi sona erdi` |
| Yayın bekliyor | `Organizatör onayı bekleniyor` |
| Yayında | `Oyun yayınlandı` |

Reddedilen dosyanın nedeni güvenli ve eyleme dönük verilir: `ZIP içinde desteklenmeyen bir dosya türü bulundu. İzin verilen türleri kontrol edip yeni sürüm yükle.`

## 9. Başvuru ve kabul metinleri

- Taslak: `Başvurun taslak olarak kaydedildi.`
- Gönderildi: `Başvurun alındı.`
- Düzenleme: `{tarih} tarihine kadar güncelleyebilirsin.`
- Tarama: `Transkriptin güvenlik kontrolünde.`
- Asil: `Asil listeden kabul edildin.`
- Yedek: `Yedek listedesin.`
- Onay süresi: `Katılımını {tarih} tarihine kadar onayla.`
- Kontenjan çakışması: `Son kontenjan az önce doldu. Adayı yedek listeye alma seçeneğini değerlendirebilirsin.`
- E-posta gecikmesi: `Karar kaydedildi. Bildirim e-postası yeniden gönderilmeyi bekliyor.`

## 10. Hata şablonları

### Genel veri hatası

`Bu bölüm şu anda yüklenemedi. Diğer alanları kullanmaya devam edebilirsin. Tekrar dene.`

### Mutation hatası

`İşlem tamamlanmadı. Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene.`

### Yetki değişimi

`Bu alana erişimin değişmiş. Güncel rol ve izinlerini yeniledik.`

### Arşiv/salt okunur

`Bu etkinlik arşivlendiği için değişiklik yapılamaz. Kayıtları salt okunur olarak inceleyebilirsin.`

### Destek kimliği

`Sorun sürerse destek ekibine şu kodu ilet: {correlationId}`

İç hata mesajı, SQL, stack trace, dosya yolu veya token gösterilmez.

## 11. Başarı metinleri

Başarı mesajları yapılmış eylemi adlandırır:

- `Görev tamamlandı.`
- `Devlog yayımlandı.`
- `Taslak kaydedildi.`
- `Puanın teslim edildi.`
- `Final sürüm kesinleştirildi.`
- `Rol atandı ve denetim kaydına eklendi.`

“Başarılı!” gibi tek başına bağlamsız mesaj kullanılmaz.

## 12. Tarih ve sayı biçimi

- Kullanıcıya gösterilen saat dilimi açıkça `Türkiye saati` olarak belirtilebilir.
- Tam tarih örneği: `12 Aralık 2026, 18.30`
- Göreli süre yanında mutlak tarih erişilebilir olmalıdır: `2 saat kaldı · 12 Aralık 2026, 18.30`
- Oran: `%80 · 8/10 oturum`
- Para birimi ve hakedişlerde yerel biçim, tarife ve süre ayrı satırlarda gösterilir.

## 13. Dinozor konuşma balonları

Kısa, yardımcı ve seyrek:

- Lobi: `Bir etkinlik seç, piste çıkalım.`
- İlk görev: `Bugünün ilk görevi hazır.`
- Yoklama başarısı: `Kaydın tamam.`
- Kilometre taşı: `Takım bir kilometre taşını geçti.`
- Boş günlük: `Şimdilik pist sakin.`

Dinozor güvenlik, ret, disiplin, ödeme veya hata kararlarını “konuşmaz”; bu mesajlar normal sistem bileşenlerinden gelir.
