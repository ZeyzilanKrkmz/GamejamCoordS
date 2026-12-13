import { createHmac, timingSafeEqual } from "node:crypto";

/** Yoklama kodları oturum sırrından HMAC ile türetilir; zaman dilimi (slot) sunucu saatinden gelir. */
export const slotOf = (epochSeconds: number, ttl: number) => Math.floor(epochSeconds / ttl);

const mac = (secret: string, label: string) => createHmac("sha256", Buffer.from(secret, "hex")).update(label).digest();

export const qrPayload = (sessionId: string, secret: string, slot: number) =>
  `baun-att.${sessionId}.${slot}.${mac(secret, `qr:${sessionId}:${slot}`).subarray(0, 12).toString("base64url")}`;

/** Elle girilen 6 haneli alternatif; QR okutamayanlar için. */
export const manualCode = (sessionId: string, secret: string, slot: number) =>
  String(mac(secret, `code:${sessionId}:${slot}`).readUInt32BE(0) % 1_000_000).padStart(6, "0");

const eq = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export type QrParse = { sessionId: string; slot: number; mac: string } | null;
export function parseQr(payload: string): QrParse {
  const m = /^baun-att\.([0-9a-f-]{36})\.(\d{1,12})\.([A-Za-z0-9_-]{16})$/.exec(payload.trim());
  return m ? { sessionId: m[1]!, slot: Number(m[2]), mac: m[3]! } : null;
}

export type Verdict = "ok" | "invalid" | "expired";
/** İmza geçerliyse ama slot çok eskiyse "expired" (kullanıcıya doğru ileti), imza geçersizse "invalid". Mevcut ve bir önceki slot kabul edilir. */
export function verifyQr(p: NonNullable<QrParse>, secret: string, nowSlot: number): Verdict {
  const good = mac(secret, `qr:${p.sessionId}:${p.slot}`).subarray(0, 12).toString("base64url");
  if (!eq(good, p.mac)) return "invalid";
  return p.slot >= nowSlot - 1 && p.slot <= nowSlot ? "ok" : "expired";
}
export function verifyManual(code: string, sessionId: string, secret: string, nowSlot: number): boolean {
  return [nowSlot, nowSlot - 1].some((s) => eq(manualCode(sessionId, secret, s), code));
}
