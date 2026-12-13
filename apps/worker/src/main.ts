import { PgBoss } from "pg-boss";
import { createDb } from "@baun/db";
import { drainOutbox } from "./email/outbox";
import { smtpMailer } from "./email/smtp";
import { s3FromEnv } from "@baun/storage";
import { clamdScanner } from "./scan/clamd";
import { drainScans } from "./scan/scan";

/** pg-boss kuyrukları sonraki fazlar içindir (GitHub senkronu F4). E-posta ve dosya taraması DB kiralamalı outbox kalıbıyla çalışır. */
export const QUEUES = ["github.sync"] as const;

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL gerekli");
  const { db, pool } = createDb(url, 4);
  const mailer = smtpMailer(process.env.SMTP_URL ?? "smtp://localhost:1025", process.env.MAIL_FROM ?? "BAÜN Game Jam <noreply@jam.baun.edu.tr>");

  const store = s3FromEnv();
  const scanner = clamdScanner(process.env.CLAMD_HOST ?? "localhost", Number(process.env.CLAMD_PORT ?? 3310));

  const boss = new PgBoss(url);
  boss.on("error", (e) => console.error("[worker] pg-boss hatası", e));
  await boss.start();
  for (const q of QUEUES) {
    await boss.createQueue(q);
    await boss.work(q, async (jobs) => {
      for (const job of jobs) console.warn(`[worker] ${q} işleyicisi henüz yok; iş ${job.id} bekletiliyor`);
      throw new Error("handler_not_implemented"); // iş yeniden denensin, kaybolmasın
    });
  }

  let stopping = false, running = false;
  const tick = async () => {
    if (running || stopping) return;
    running = true;
    try {
      const s = await drainScans(db, store, scanner);
      if (s.clean + s.infected + s.retried + s.failed > 0) console.log(`[worker] tarama: ${s.clean} temiz, ${s.infected} zararlı, ${s.retried} yeniden denenecek, ${s.failed} başarısız`);
      const r = await drainOutbox(db, mailer);
      if (r.sent + r.retried + r.failed > 0) console.log(`[worker] e-posta: ${r.sent} gönderildi, ${r.retried} yeniden denenecek, ${r.failed} başarısız`);
    } catch (e) { console.error("[worker] outbox hatası", e instanceof Error ? e.message : e); }
    finally { running = false; }
  };
  const timer = setInterval(tick, Number(process.env.OUTBOX_POLL_MS ?? 5000));
  console.log("[worker] hazır");
  const stop = async () => { stopping = true; clearInterval(timer); await boss.stop(); await pool.end(); process.exit(0); };
  process.on("SIGTERM", stop); process.on("SIGINT", stop);
}
main().catch((e) => { console.error(e); process.exit(1); });
