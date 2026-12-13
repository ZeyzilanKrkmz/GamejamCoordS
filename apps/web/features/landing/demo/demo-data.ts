/** DEMO VERİSİ: gerçek etkinlik, kişi ya da sayı değildir. Metinler MDs/09 sözlüğünden. */
export const APPLICATION_STEPS = [
  { label: "Taslak", message: "Başvurun taslak olarak kaydedildi." },
  { label: "Tarama", message: "Transkriptin güvenlik kontrolünde." },
  { label: "Gönderildi", message: "Başvurun alındı." },
  { label: "Asil", message: "Asil listeden kabul edildin." },
];

export const TEAM = [
  { name: "Demo Üye 1", role: "Kod" },
  { name: "Demo Üye 2", role: "Tasarım" },
  { name: "Demo Üye 3", role: "Ses" },
  { name: "Demo Üye 4", role: "Oyun tasarımı" },
];

export const SAMPLE_THEME = {
  text: "Sinyal Kayboldu",
  constraints: ["Tek tuşla oynanabilmeli", "En fazla 4 renk", "Bir tur 3 dakikayı geçmemeli"],
};

export const QUEST_STATES = ["Hazır", "Devam ediyor", "İncelemede", "Tamamlandı"] as const;

export const DEVLOG = [
  { time: "09.40", kind: "Devlog", title: "Zıplama hissi ayarlandı" },
  { time: "11.15", kind: "Yoklama", title: "Sabah oturumuna katılım" },
  { time: "14.05", kind: "Görev", title: "İlk oynanabilir sahne hazır" },
];

export const METRICS = [
  { label: "Kayıtlı takım", value: "24" },
  { label: "Katılımcı", value: "96" },
  { label: "Açık görev", value: "58" },
  { label: "Teslim", value: "0" },
];
