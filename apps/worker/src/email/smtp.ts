import nodemailer from "nodemailer";
import type { Mailer } from "./outbox";

export function smtpMailer(url: string, from: string): Mailer {
  const t = nodemailer.createTransport(url, { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 });
  return { send: async (m) => { await t.sendMail({ from, to: m.to, subject: m.subject, text: m.text }); } };
}
