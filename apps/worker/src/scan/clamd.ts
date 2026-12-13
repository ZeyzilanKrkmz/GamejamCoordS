import net from "node:net";

export type ScanResult = { clean: true } | { clean: false; signature: string };
export interface Scanner { scan(body: Buffer): Promise<ScanResult> }

const CHUNK = 64 * 1024;

/** clamd INSTREAM protokolü: `zINSTREAM\0`, ardından [4 bayt BE uzunluk][veri]..., sonda sıfır uzunluk. */
export function clamdScanner(host: string, port: number, timeoutMs = 30_000): Scanner {
  return {
    scan: (body) => new Promise<ScanResult>((resolve, reject) => {
      const sock = net.connect({ host, port });
      const chunks: Buffer[] = [];
      sock.setTimeout(timeoutMs, () => { sock.destroy(); reject(new Error("clamd zaman aşımı")); });
      sock.on("error", (e) => reject(new Error(`clamd bağlantı hatası: ${e.message}`)));
      sock.on("data", (d) => chunks.push(d));
      sock.on("close", () => {
        const reply = Buffer.concat(chunks).toString("utf8").replace(/\0/g, "").trim();
        if (reply.endsWith("OK")) return resolve({ clean: true });
        const m = /^stream: (.+) FOUND$/.exec(reply);
        if (m) return resolve({ clean: false, signature: m[1]! });
        reject(new Error(`clamd beklenmeyen yanıt: ${reply.slice(0, 120) || "(boş)"}`)); // ERROR / boş = geçici hata, temiz sayılmaz
      });
      sock.on("connect", () => {
        sock.write("zINSTREAM\0");
        for (let i = 0; i < body.length; i += CHUNK) {
          const part = body.subarray(i, i + CHUNK);
          const len = Buffer.alloc(4); len.writeUInt32BE(part.length);
          sock.write(len); sock.write(part);
        }
        sock.write(Buffer.alloc(4));
      });
    }),
  };
}
