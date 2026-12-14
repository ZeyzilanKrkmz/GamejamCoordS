import type { RoleKey } from "../event-shell/types";

/** YALNIZ demo modu: kendi ekranı henüz olmayan sekmelerin örnek içeriği. API yazıldıkça silinir. */
export type DemoTone = "neutral" | "success" | "info" | "warning" | "danger";
export interface DemoItem { title: string; meta?: string; body?: string; badge?: { text: string; tone: DemoTone }; href?: string; download?: boolean }
export type DemoBlock =
  | { kind: "stats"; title: string; items: { label: string; value: string; note?: string }[] }
  | { kind: "table"; title: string; columns: string[]; rows: string[][] }
  | { kind: "list"; title: string; items: DemoItem[] };
export interface DemoPage { description: string; blocks: DemoBlock[] }

const file = (title: string, name: string, meta: string): DemoItem => ({ title, meta, href: `/demo/${name}`, download: true });
const badge = (text: string, tone: DemoTone) => ({ text, tone });

const RESOURCES: DemoBlock = { kind: "list", title: "Kaynaklar", items: [
  file("Etkinlik kuralları", "etkinlik-kurallari.md", "Katılım, takım ve teslim kuralları"),
  file("Oyun tasarım belgesi şablonu", "tasarim-belgesi-sablonu.md", "Tek sayfalık tasarım özeti"),
  file("Unity başlangıç notları", "unity-baslangic-notlari.md", "Kurulum ve ilk sahne"),
] };

const announcements: DemoBlock = { kind: "list", title: "Duyurular", items: [
  { title: "Kamp programı yayımlandı", meta: "12 Aralık 2026", body: "Oturum saatleri ve salon bilgisi Eğitim Programı sekmesinde.", badge: badge("Yeni", "info") },
  { title: "Takım eşleştirmesi 18 Aralık'ta", meta: "10 Aralık 2026", body: "Takımı olmayanlar ilgi alanına göre eşleştirilecek." },
  { title: "Laboratuvar giriş listesi", meta: "8 Aralık 2026", body: "Lab 2 girişinde öğrenci kimliğini yanında bulundur." },
] };

const program: DemoBlock = { kind: "table", title: "Haftalık program", columns: ["Tarih", "Saat", "Oturum", "Salon", "Eğitmen"], rows: [
  ["14 Aralık", "10.00-12.00", "Unity Temelleri", "Lab 2", "Mert Aydın"],
  ["15 Aralık", "13.00-15.00", "Oyun Tasarımı", "Lab 2", "Selin Koç"],
  ["16 Aralık", "10.00-12.00", "Piksel Sanatı", "Lab 3", "Selin Koç"],
  ["17 Aralık", "13.00-15.00", "Ses ve Müzik", "Lab 3", "Mert Aydın"],
] };

const materials: DemoBlock = { kind: "list", title: "Materyaller", items: [
  { ...file("Unity başlangıç notları", "unity-baslangic-notlari.md", "Oturum 1"), badge: badge("Yayında", "success") },
  { ...file("Tasarım belgesi şablonu", "tasarim-belgesi-sablonu.md", "Oturum 2"), badge: badge("Yayında", "success") },
  { title: "Piksel sanatı alıştırmaları", meta: "Oturum 3", badge: badge("Taslak", "neutral") },
] };

const questions: DemoBlock = { kind: "list", title: "Sorular", items: [
  { title: "Kendi bilgisayarımı getirebilir miyim?", meta: "Elif Kaya · 13 Aralık", body: "Evet. Kurulum notlarındaki sürümü önceden yükle.", badge: badge("Yanıtlandı", "success") },
  { title: "Oturum kayıtları paylaşılacak mı?", meta: "Can Demir · 14 Aralık", badge: badge("Yanıt bekliyor", "warning") },
  { title: "2D projede URP şart mı?", meta: "Zeynep Şahin · 14 Aralık", badge: badge("Yanıt bekliyor", "warning") },
] };

const APPLICANT: Record<string, DemoPage> = {
  genel: { description: "Başvurunun durumu ve yaklaşan tarihler.", blocks: [
    { kind: "stats", title: "Başvuru özeti", items: [
      { label: "Başvuru", value: "İncelemede" }, { label: "Transkript", value: "Kontrol edildi" }, { label: "Sonuç tarihi", value: "22 Aralık" }] },
    { kind: "list", title: "Sıradaki adımlar", items: [
      { title: "Başvuru dosyanı gözden geçir", meta: "20 Aralık'a kadar düzenlenebilir" },
      { title: "Değerlendirme durumunu takip et", meta: "Sonuç e-postayla da bildirilir" }] },
    RESOURCES,
  ] },
  duyurular: { description: "Organizasyonun adaylara duyuruları.", blocks: [announcements, RESOURCES] },
};

const PARTICIPANT: Record<string, DemoPage> = {
  destek: { description: "Teknik sorunlar ve sık sorulanlar.", blocks: [
    { kind: "list", title: "Destek taleplerim", items: [
      { title: "Git deposuna erişemiyorum", meta: "13 Aralık · Yanıtlayan: Barış Yıldız", badge: badge("Çözüldü", "success") },
      { title: "Ses dosyası içe aktarılmıyor", meta: "14 Aralık", badge: badge("İnceleniyor", "info") }] },
    questions, RESOURCES,
  ] },
};

const INSTRUCTOR: Record<string, DemoPage> = {
  genel: { description: "Bugünkü oturumların ve bekleyen işlerin.", blocks: [
    { kind: "stats", title: "Özet", items: [
      { label: "Atanan oturum", value: "4" }, { label: "Katılım oranı", value: "%86" }, { label: "Bekleyen soru", value: "2" }] },
    program, questions,
  ] },
  program: { description: "Atandığın eğitim oturumları.", blocks: [program] },
  materyaller: { description: "Oturum materyalleri ve yayın durumu.", blocks: [materials] },
  "soru-cevap": { description: "Katılımcı soruları.", blocks: [questions] },
};

const JURY: Record<string, DemoPage> = {
  genel: { description: "Atamaların ve değerlendirme takvimi.", blocks: [
    { kind: "stats", title: "Özet", items: [
      { label: "Atanan oyun", value: "2" }, { label: "Teslim edilen puan", value: "1" }, { label: "Son tarih", value: "23 Aralık" }] },
    { kind: "list", title: "Atamalar", items: [
      { title: "Tersine Dünya", meta: "Piksel Avcıları", badge: badge("Teslim edildi", "success") },
      { title: "Zıpla", meta: "Gece Ekibi", badge: badge("Bekliyor", "warning") }] },
  ] },
  kurallar: { description: "Puanlama ölçütleri ve etik ilkeler.", blocks: [
    { kind: "table", title: "Ölçütler", columns: ["Ölçüt", "Ağırlık", "Ne aranır"], rows: [
      ["Oynanış", "%40", "Kontroller anlaşılır, döngü eğlenceli"],
      ["Görsel ve ses", "%30", "Tutarlı stil, okunur arayüz"],
      ["Temaya uyum", "%30", "Tema mekaniğe yansıyor"]] },
    { kind: "list", title: "İlkeler", items: [
      { title: "Bağımsız puanlama", body: "Sonuç açıklanana kadar diğer jüri puanlarını göremezsin." },
      { title: "Çıkar çatışması", body: "Yakınlık duyduğun takımı organizatöre bildir." }] },
    RESOURCES,
  ] },
  sonuclar: { description: "Geçmiş etkinliğin açıklanan sonuçları.", blocks: [
    { kind: "table", title: "BAÜN Game Jam 2025", columns: ["Sıra", "Oyun", "Takım", "Puan"], rows: [
      ["1", "Işık Kaçağı", "Kuzey Ekibi", "87,4"], ["2", "Kablo Kâbusu", "Bit Ustaları", "82,1"], ["3", "Sessiz Orman", "Yeşil Piksel", "79,6"]] },
  ] },
};

const APPLICATIONS_TABLE: DemoBlock = { kind: "table", title: "Başvurular", columns: ["Aday", "Fakülte", "Durum"], rows: [
  ["Elif Kaya", "Mühendislik Fakültesi", "İncelemede"], ["Can Demir", "Güzel Sanatlar Fakültesi", "Asil"], ["Zeynep Şahin", "Mühendislik Fakültesi", "Yedek"]] };

const ORGANIZER: Record<string, DemoPage> = {
  genel: { description: "Etkinliğin genel durumu.", blocks: [
    { kind: "stats", title: "Özet", items: [
      { label: "Başvuru", value: "48", note: "3 karar bekliyor" }, { label: "Katılımcı", value: "30" },
      { label: "Takım", value: "8" }, { label: "Katılım oranı", value: "%80" }] },
    APPLICATIONS_TABLE, announcements,
  ] },
  kamp: { description: "Eğitim takvimi, eğitmenler ve materyaller.", blocks: [program, materials] },
  takimlar: { description: "Takımlar ve üye dağılımı.", blocks: [
    { kind: "table", title: "Takımlar", columns: ["Takım", "Üyeler", "Proje", "Durum"], rows: [
      ["Piksel Avcıları", "Deniz Arslan, Elif Kaya, Can Demir", "Tersine Dünya", "Teslim var"],
      ["Gece Ekibi", "Zeynep Şahin, Barış Yıldız", "Zıpla", "Üretimde"],
      ["Kod Kedileri", "Ayşe Çelik, Emre Aksoy, Ece Kurt", "Kayıp Anahtar", "Üretimde"]] },
  ] },
  jam: { description: "Jam takvimi ve tema durumu.", blocks: [
    { kind: "stats", title: "Jam durumu", items: [
      { label: "Tema", value: "Açıklandı" }, { label: "Kalan süre", value: "5 gün" }, { label: "Teslim", value: "1 / 3 takım" }] },
    { kind: "table", title: "Takvim", columns: ["Tarih", "Adım"], rows: [
      ["13 Aralık", "Tema açıklaması"], ["17 Aralık", "Ara kontrol"], ["20 Aralık 18.30", "Teslim kapanışı"], ["23 Aralık", "Jüri puanlaması biter"]] },
    announcements,
  ] },
  teslimler: { description: "Takımların yüklediği sürümler.", blocks: [
    { kind: "table", title: "Sürümler", columns: ["Takım", "Sürüm", "Boyut", "Durum"], rows: [
      ["Piksel Avcıları", "v1", "18 MB", "Hazır"], ["Gece Ekibi", "v2", "42 MB", "Taranıyor"], ["Kod Kedileri", "-", "-", "Yükleme yok"]] },
  ] },
  juri: { description: "Jüri üyeleri ve puanlama ilerlemesi.", blocks: [
    { kind: "table", title: "Jüri", columns: ["Üye", "Atanan", "Teslim edilen"], rows: [
      ["Dr. Hakan Er", "2", "1"], ["Gizem Polat", "3", "3"], ["Onur Taş", "2", "0"]] },
  ] },
  medya: { description: "Yayımlanacak görseller ve izin durumu.", blocks: [
    { kind: "list", title: "Medya", items: [
      { title: "Açılış fotoğrafları", meta: "24 dosya · 13 Aralık", badge: badge("İzin tamam", "success") },
      { title: "Takım tanıtım videoları", meta: "3 dosya", badge: badge("Onay bekliyor", "warning") }] },
    { kind: "list", title: "Kurumsal kaynaklar", items: [file("Medya kullanım rehberi", "medya-rehberi.md", "İzin ve yayın kuralları")] },
  ] },
};

const BY_ROLE: Record<RoleKey, Record<string, DemoPage>> = {
  applicant: APPLICANT, participant: PARTICIPANT, instructor: INSTRUCTOR, assistant_instructor: INSTRUCTOR,
  jury: JURY, organizer: ORGANIZER, system_admin: ORGANIZER,
};

export const demoArea = (role: RoleKey, segment: string): DemoPage | null => BY_ROLE[role][segment] ?? null;
