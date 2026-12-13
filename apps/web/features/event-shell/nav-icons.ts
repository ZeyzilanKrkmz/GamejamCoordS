import type { IconName } from "@/ui/Icon";

/** Sekme segmenti → ikon. Tanımsız segment `file` alır. */
const ICONS: Record<string, IconName> = {
  genel: "home", "gorev-gunlugu": "list", egitim: "book", program: "calendar", kamp: "calendar", materyaller: "book",
  "soru-cevap": "help", yoklama: "check", takim: "users", takimlar: "users", teslim: "upload", teslimler: "upload",
  destek: "help", hakedis: "chart", atamalarim: "list", puanlama: "star", juri: "star", kurallar: "file", sonuclar: "chart",
  basvurular: "users", basvurum: "file", durum: "info", duyurular: "megaphone", jam: "gamepad", medya: "image",
  operasyon: "chart", ayarlar: "settings",
};

export const navIcon = (segment: string): IconName => ICONS[segment] ?? "file";
