import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { clamdScanner } from "../src/scan/clamd";

/** Gerçek clamd protokolünü konuşan sahte sunucu: çerçeveleme doğrulanır, EICAR benzeri imza bulunca FOUND döner. */
function fakeClamd(reply: (data: Buffer) => string | null) {
  const seen: { command: string; payload: Buffer }[] = [];
  const server = net.createServer((sock) => {
    let buf = Buffer.alloc(0);
    sock.on("data", (d) => {
      buf = Buffer.concat([buf, d]);
      const cmdEnd = buf.indexOf(0);
      if (cmdEnd < 0) return;
      const command = buf.subarray(0, cmdEnd).toString();
      let off = cmdEnd + 1; const parts: Buffer[] = [];
      for (;;) {
        if (buf.length < off + 4) return;
        const len = buf.readUInt32BE(off); off += 4;
        if (len === 0) break;
        if (buf.length < off + len) return;
        parts.push(buf.subarray(off, off + len)); off += len;
      }
      const payload = Buffer.concat(parts);
      seen.push({ command, payload });
      const r = reply(payload);
      if (r === null) { sock.destroy(); return; }
      sock.end(r + "\0");
    });
  });
  return new Promise<{ port: number; seen: typeof seen; close: () => void }>((res) => server.listen(0, "127.0.0.1", () => res({ port: (server.address() as net.AddressInfo).port, seen, close: () => server.close() })));
}

test("INSTREAM çerçevelemesi: büyük dosya parçalanır, bayt bayt aynı gelir; OK → temiz", async () => {
  const s = await fakeClamd(() => "stream: OK");
  const body = Buffer.alloc(200_000, 7);
  assert.deepEqual(await clamdScanner("127.0.0.1", s.port).scan(body), { clean: true });
  assert.equal(s.seen[0]!.command, "zINSTREAM");
  assert.ok(s.seen[0]!.payload.equals(body));
  s.close();
});
test("FOUND → imza ile zararlı", async () => {
  const s = await fakeClamd((p) => (p.includes("EICAR") ? "stream: Eicar-Test-Signature FOUND" : "stream: OK"));
  assert.deepEqual(await clamdScanner("127.0.0.1", s.port).scan(Buffer.from("xx EICAR xx")), { clean: false, signature: "Eicar-Test-Signature" });
  s.close();
});
test("ERROR yanıtı, boş yanıt ve bağlantı hatası temiz SAYILMAZ (hata fırlatır)", async () => {
  const e = await fakeClamd(() => "INSTREAM size limit exceeded. ERROR");
  await assert.rejects(clamdScanner("127.0.0.1", e.port).scan(Buffer.from("a")), /beklenmeyen yanıt/);
  e.close();
  const empty = await fakeClamd(() => null);
  await assert.rejects(clamdScanner("127.0.0.1", empty.port).scan(Buffer.from("a")));
  empty.close();
  await assert.rejects(clamdScanner("127.0.0.1", 1).scan(Buffer.from("a")), /bağlantı hatası/);
});
