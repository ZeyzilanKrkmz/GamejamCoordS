# BAÜN Game Jam Platformu — UI/UX Agent Başlangıç Dosyası

## Amaç

Bu klasör, `BAÜN Game Jam Platformu · Mimari Defteri v0.1` ile uyumlu arayüzü tasarlayacak ve daha sonra geliştirecek agentlar için bağlayıcı ürün/UI sözleşmesidir. Bu sürüm yalnızca karar ve tasarım dokümantasyonudur; frontend kodu içermez.

## Tek cümlelik ürün deneyimi

Kullanıcı giriş yaptıktan sonra önce kendisine açık etkinlikleri gördüğü **Lobi**ye gelir; bir etkinlik ve o etkinlikteki rolünü seçerek GitHub depo sayfası yoğunluğunda, piksel oyun karakteri taşıyan, görev günlüğü merkezli etkinlik çalışma alanına geçer.

## Tasarım yönü: “Commit & Run”

Arayüz iki dili birleştirir:

1. **GitHub çalışma alanı dili:** koyu grafit yüzeyler, ince sınırlar, yatay depo sekmeleri, sayaç rozetleri, yoğun fakat düzenli bilgi sunumu ve küçük yeşil karelerden oluşan katkı haritası.
2. **Piksel oyun dili:** özgün bir piksel dinozor (`JamDino`), görev/seri/ilerleme geri bildirimi, basamaklı animasyonlar ve oyunlaştırılmış görev günlüğü.

`JamDino`, Google Chrome çevrimdışı dinozorunun fikrinden esinlenir; ancak şekli, sprite kareleri ve animasyonları projeye özgü üretilir. Üçüncü taraf görsel dosya kopyalanmaz.

## Değiştirilemez ürün kararları

- Oturum açan kullanıcı normal akışta önce `/lobi` ekranını görür.
- Yetkili bir derin bağlantı doğrudan etkinlik ekranına gidebilir; lobi zorunlu bir ara yönlendirme değildir.
- Etkinlik çalışma alanının üst çubuğunda her zaman görünür bir **etkinlik + rol değiştirici** bulunur.
- Rol, etkinlik bazlıdır. Kullanıcının bir etkinlikteki rolü başka etkinliğe taşınmaz.
- Etkinlik içi birincil navigasyon, GitHub depo sekmeleri gibi **yatay ve URL tabanlı sekmelerden** oluşur.
- Katılımcının çalışma alanında **Görev Günlüğü** birincil sekmelerden biridir.
- Katılımcı bağlamında üst alanda **Yoklamaya katıl** hızlı eylemi bulunur. Aktif oturum yoksa görünür fakat pasif olabilir.
- Arayüzde bir öğeyi saklamak yetkilendirme sayılmaz. Tüm erişim `RoleGuard + Policy` tarafından sunucuda doğrulanır.
- Tema, sonuç ve teslim tarihi istemci saatine göre açılmaz; sunucunun/DB'nin kararı gösterilir.
- Oyunlaştırma; kabul, jüri puanı, ödeme veya akademik değerlendirme üzerinde avantaj sağlamaz.
- Renk tek başına durum anlatmaz; metin, simge veya desenle ikinci bir işaret verilir.
- Animasyonlar bilgi taşımak zorunda değildir ve `prefers-reduced-motion` ile durur.

## Doküman okuma sırası

1. `00-BURADAN-BASLA.md` — karar hiyerarşisi ve ürün özeti
2. `01-BILGI-MIMARISI-VE-ROTA-HARITASI.md` — lobi, çalışma alanı, URL ve sekmeler
3. `02-ROL-VE-ETKINLIK-AKISLARI.md` — rol bazlı uçtan uca kullanıcı akışları
4. `03-EKRAN-TANIMLARI.md` — ekranların bölüm bölüm içerik sözleşmesi
5. `04-GORSEL-TASARIM-SISTEMI.md` — renk, tipografi, katkı haritası ve piksel karakter
6. `05-BILESEN-VE-DURUM-SOZLESMELERI.md` — paylaşılan bileşenler ve tüm durumları
7. `06-FRONTEND-MIMARISI.md` — Next.js sahipliği, veri sınırları ve klasör önerisi
8. `07-ERISILEBILIRLIK-DUYARLILIK-HAREKET.md` — klavye, mobil, hareket ve dayanıklılık
9. `08-UYGULAMA-PLANI-VE-DONE-KRITERLERI.md` — agent çalışma sırası ve kabul kriterleri
10. `09-ICERIK-VE-MIKRO-METIN.md` — ortak Türkçe metin ve durum dili

## Karar önceliği

Çelişki olduğunda sıralama şöyledir:

1. Güvenlik, yetki ve veri bütünlüğü kararları
2. Mimari Defter'deki yaşam döngüsü ve modül sınırları
3. Bu paketteki açık kullanıcı akışı kararları
4. Ortak bileşen ve tasarım sistemi sözleşmeleri
5. Ekrana özel estetik tercih

## Agentların yapmaması gerekenler

- Yeni bir frontend frameworkü veya bileşen kütüphanesini varsaymak
- API yanıtı, puan, tarih, rol ya da durum uydurmak
- Rolü yalnızca istemci state'i veya URL sorgusuyla yetkilendirmek
- Tema açıklanmadan tema metnini HTML/SSR/cache içine koymak
- GitHub arayüzünü birebir kopyalamak veya Chrome dinozor görselini almak
- Her ekrana farklı renk, radius veya animasyon sistemi eklemek
- Sırf oyunlaştırma için gereksiz bildirim, konfeti ya da dikkat dağıtan hareket kullanmak
- Mobilde kritik sekmeleri veya rol/etkinlik değiştiriciyi gizlemek
- Kullanıcının hatalı form girdisini hata sonrası silmek

## Çıktı tanımı

Bu kararlar uygulandığında ürün; kurumsal bir etkinlik yönetim sistemi kadar güvenilir, bir geliştirici çalışma alanı kadar yoğun ve bir game jam kadar karakterli görünmelidir. “Çocuk oyunu” görünümü veya jenerik AI dashboard estetiği hedef değildir.
