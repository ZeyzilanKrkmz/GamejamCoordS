const TZ = "Europe/Istanbul";

/** "12 Aralık 2026, 18.30" (Türkiye saati). Yalnız görüntüleme; kilit/açılma kararı sunucudadır. */
export function formatTrDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const date = new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" }).format(d);
  const time = new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(d).filter((p) => p.type === "hour" || p.type === "minute" || p.type === "literal")
    .map((p) => (p.type === "literal" ? "." : p.value)).join("");
  return `${date}, ${time}`;
}

/** "18.30" (Türkiye saati). */
export function formatTrTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .format(d).replace(":", ".");
}
