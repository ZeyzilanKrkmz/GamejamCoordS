# Görsel Tasarım Sistemi

## 1. Tasarım karakteri

Anahtar kelimeler: **geliştirici çalışma alanı**, **gece modu**, **piksel oyun**, **işlevsel yoğunluk**, **ince sınırlar**, **ölçülü hareket**, **özgün karakter**.

Kaçınılacak görünüm: neon siberpunk, cam efekti, büyük mor-mavi AI gradyanları, her kartta parlama, aşırı yuvarlak mobil uygulama kartları, çocukça rozet yağmuru.

## 2. Renk sistemi

GitHub'ın koyu arayüz hissinden esinlenen, projeye ait semantik palet:

| Token amacı | Değer | Kullanım |
|---|---:|---|
| Canvas | `#0D1117` | Sayfa zemini |
| Surface 1 | `#161B22` | Kart, top bar, panel |
| Surface 2 | `#1C2128` | Yükseltilmiş/aktif yüzey |
| Surface inset | `#010409` | Kod, katkı haritası zemini |
| Border default | `#30363D` | İnce ayırıcı ve kart sınırı |
| Border muted | `#21262D` | İkincil ayırıcı |
| Text strong | `#F0F6FC` | Başlık ve kritik değer |
| Text default | `#E6EDF3` | Gövde metni |
| Text muted | `#8B949E` | Yardımcı metin |
| Link/focus | `#58A6FF` | Bağlantı ve odak halkası |
| Accent green | `#3FB950` | Birincil olumlu eylem |
| Accent green strong | `#2EA043` | Düğme zemini/hover |
| Warning | `#D29922` | Zaman, bekleme, dikkat |
| Danger | `#F85149` | Hata, iptal, zararlı dosya |
| Info | `#A5D6FF` | Bilgi ve sistem mesajı |
| Purple | `#BC8CFF` | Jüri/özel bağlam; durum rengi değildir |

Bu değerler tasarım başlangıç sözleşmesidir. Uygulama sırasında gerçek kontrast ölçümü yapılır; başarısız eşleşmeler koyulaştırılır/açılır. Başarı ve katkı yeşili dekoratif öğelerle karıştırılmamalıdır.

### Katkı haritası yoğunlukları

| Seviye | Renk | Anlam |
|---|---:|---|
| 0 | `#161B22` + `#30363D` sınır | Doğrulanmış etkinlik yok |
| 1 | `#0E4429` | 1 eylem türü |
| 2 | `#006D32` | 2 eylem türü |
| 3 | `#26A641` | 3 eylem türü |
| 4 | `#39D353` | 4+ eylem türü |

Her kare focus/hover ile “12 Aralık · 2 görev, 1 yoklama” gibi metin verir. Lejantta `Az` ve `Çok` yanında 0–4 sayıları bulunur; yalnız renk ezberlenmez.

## 3. Etkinlik teması sınırı

`packages/theme-engine` üzerinden gelen etkinlik tema sürümü yalnızca şu alanları değiştirebilir:

- Etkinlik banner/kapak görseli
- Vurgu rengi ve güvenli kontrast çifti
- Piksel desen/zemin varyantı
- Etkinlik logosu

Şunları değiştiremez:

- Hata, başarı, uyarı gibi semantik renkler
- Form alanlarının davranışı
- Odak görünürlüğü
- Ana metin kontrastı
- Yetki veya görünürlük

Arşive alınan etkinlik, dondurulmuş tema sürümüyle görüntülenir.

## 4. Tipografi

| Rol | Öneri | Not |
|---|---|---|
| Gövde/UI | `Inter` veya projede seçilecek okunaklı sans | Türkçe karakter kapsamı doğrulanır |
| Kod, sayaç, tarih | `Geist Mono` benzeri monospace | Teknik değer ve küçük etiketler |
| Piksel vurgu | Türkçe karakter destekli doğrulanmış piksel font | Yalnız logo, kısa başlık, rozet |

Piksel font paragraf, form etiketi, tablo veya uzun başlıkta kullanılmaz. Font dosyaları mümkünse self-host edilir; yüklenmezse metin kaybolmaz.

### Ölçek

| Stil | Boyut / satır | Kullanım |
|---|---|---|
| Display | 32 / 40 | Lobi karşılama, sınırlı kullanım |
| H1 | 24 / 32 | Sayfa başlığı |
| H2 | 20 / 28 | Bölüm başlığı |
| H3 | 16 / 24, 600 | Kart/bölüm |
| Body | 14 / 22 | Varsayılan yoğunluk |
| Small | 12 / 18 | Meta bilgi; kritik bilgi için tek başına kullanılmaz |
| Mono label | 12 / 16 | Durum, sayı, kısa teknik veri |

## 5. Boşluk, boyut ve yerleşim

- Temel boşluk ölçeği: `4, 8, 12, 16, 24, 32, 48`.
- Masaüstü içerik üst sınırı: `1280px`; operasyon tabloları gerektiğinde kontrollü geniş alan kullanabilir.
- Top bar: masaüstü `64px`, mobil `56px` hedefi.
- Repo sekme satırı: yaklaşık `48px`, sticky olabilir.
- Form okunabilir genişliği: `720px` civarı.
- Dokunma hedefi: mümkün olduğunda yaklaşık `44×44px`; WCAG 2.2 AA için ilgili minimum/istisnalar ayrıca değerlendirilir.
- Kart iç boşluğu: yoğun kartta `16px`, ana içerikte `24px`.

## 6. Köşeler, sınırlar ve gölge

- Varsayılan radius: `6px`.
- Büyük diyalog/çekmece: `12px`.
- Piksel rozet veya dino platformu: `0–4px`, basamaklı köşe detayı kullanılabilir.
- Sınır: çoğunlukla `1px solid Border default`.
- Gölge, yalnız katman ayrımı için düşük yoğunlukta kullanılır; kartları “havada” gösteren ağır gölgeler yoktur.
- Aktif görev kartında yeşil sol kenar + metin etiketi vardır; yalnız yeşil çerçeveye güvenilmez.

## 7. İkon ve piksel sanatı

- İşlev ikonları tek bir çizgi ikon ailesinden gelir.
- Piksel ikonlar yalnız oyunlaştırma ve dekorasyon alanındadır.
- İkon-only düğmeler erişilebilir ada ve tooltip'e sahip olur.
- `JamDino` ve piksel objeler 1x kaynak ızgarasına göre üretilir; ölçekler tam sayı katlarıyla yapılır ve bulanıklaştırılmaz.
- Oyun karakteriyle sistem ikonlarının stili karıştırılmaz.

## 8. Özgün piksel dinozor: JamDino

### Görsel tanım

- 24–32 piksel yüksekliğinde özgün koyu yeşil/gri gövde
- BAÜN/Game Jam kimliğine ait küçük bir boyun bandı veya sırt pikseli
- Chrome dinozorunun birebir silüeti, oranı veya kareleri kullanılmaz
- Koyu yüzeyde okunması için açık kenar pikseli

### Durum makinesi

| Durum | Tetikleyici | Davranış |
|---|---|---|
| Idle | Kullanıcı etkileşimi yok | Nefes/göz kırpma, düşük frekans |
| Walk | Sayfa girişi veya bölüm geçişi | Ayrılmış şeritte kısa yürüyüş |
| Run | Jam başlamış ve aktif görev var | Kısa süreli koşu; sürekli değil |
| Jump | Görev/yoklama sunucuda başarıyla tamamlandı | Bir kez zıplama |
| Sleep | Günlük boş veya arşiv | Statik uyku pozu |
| Celebrate | Kilometre taşı tamamlandı | En fazla 1–1.5 saniye |

Hata, ret veya düşük devam için cezalandırıcı/alaycı karakter animasyonu yoktur.

### Hareket alanı

Karakter serbestçe tüm ekran üzerinde dolaşmaz. `CompanionLane` adlı ayrılmış piksel platformunda, lobi hero'sunda veya görev günlüğü alt şeridinde hareket eder. Form, tablo, düğme, tooltip veya metin üzerine gelmez. `pointer-events` davranışı, karakter dekoratif olduğunda etkileşimi engellemeyecek şekilde ele alınır.

## 9. GitHub katkı haritası uyarlaması: Katkı İzi

Katkı İzi, görünüm dilini ödünç alır fakat “commit” verisi taklit etmez.

- Kare boyutu masaüstünde yaklaşık `11–12px`, aralık `3–4px`.
- Haftalar yatay, günler dikeydir.
- Etkinlik 52 haftadan kısaysa yalnız ilgili tarih aralığı gösterilir.
- Mobilde 12–14 haftalık pencere veya yatay kaydırma; dönem seçici bulunur.
- Gün karesi klavye odağı alabilir; detay yalnız hover'a bağlı değildir.
- Görselin yanında metinsel toplamlar bulunur.
- Gelecek tarihler “veri yok” ile karışmayacak desen/etiket alır.

## 10. Düğmeler ve kontrol hiyerarşisi

| Tür | Kullanım | Örnek |
|---|---|---|
| Primary | Sayfadaki tek ana sonraki adım | Yoklamaya katıl, Başvuruyu gönder |
| Secondary | Güvenli yardımcı eylem | Taslak kaydet, Devlog ekle |
| Tertiary/Link | Navigasyon ve düşük öncelik | Tümünü gör |
| Danger | Yıkıcı eylem | Kullanıcıyı pasifleştir |
| Icon | Sık, bağlamı açık yardımcı eylem | Bildirim, kopyala |

Bir kart içinde birden fazla primary kullanılmaz. Pasif düğme nedenini yakın metin/tooltip ile açıklar. Linkler düğme, eylemler link gibi stillenmez.

## 11. Form dili

- Etiketler kalıcıdır; placeholder etiket yerine geçmez.
- Yardım metni hata oluşmadan önce de görünür olabilir.
- Hata, alanın altında düzeltme yoluyla birlikte verilir.
- Zorunlu/isteğe bağlı ayrımı metinle belirtilir.
- Başarı rengi kullanılsa da “Yüklendi”, “Doğrulandı” gibi metin bulunur.

## 12. Veri görselleştirme

- Yoğunluk haritası dışındaki grafikler yalnız gerçek karar ihtiyacı varsa kullanılır.
- Pasta grafik yerine karşılaştırılabilir bar veya sayısal özet tercih edilir.
- Grafiklerin metinsel eşdeğeri bulunur.
- Animasyonlu sayaç, gerçek değer değişimini geciktirmemeli veya sahte ilerleme hissi vermemelidir.
