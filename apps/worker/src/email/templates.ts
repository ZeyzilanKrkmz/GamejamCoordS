export interface Rendered { subject: string; text: string }

const str = (p: unknown, k: string): string => {
  const v = (p as Record<string, unknown> | null)?.[k];
  if (typeof v !== "string" || !v) throw new PermanentError(`payload.${k} eksik`);
  return v;
};

/** Yeniden denemenin anlamsız olduğu hata (bilinmeyen şablon, bozuk payload). */
export class PermanentError extends Error {}

/** Şablon metinleri Türkçe mikro-metin dilini izler. Bağlantılar payload'dan gelir, burada üretilmez. */
export function render(template: string, payload: unknown): Rendered {
  switch (template) {
    case "verify-email":
      return { subject: "E-posta adresinizi doğrulayın", text: `Başvurunuzu gönderebilmek için e-posta adresinizi doğrulayın:\n\n${str(payload, "url")}\n\nBağlantı 24 saat geçerlidir. Bu isteği siz yapmadıysanız mesajı yok sayabilirsiniz.` };
    case "password-reset":
      return { subject: "Parola sıfırlama", text: `Parolanızı sıfırlamak için bağlantıyı kullanın:\n\n${str(payload, "url")}\n\nBağlantı 30 dakika geçerlidir. Bu isteği siz yapmadıysanız mesajı yok sayabilirsiniz.` };
    case "admission-accepted":
      return { subject: `${str(payload, "eventTitle")}: başvurunuz kabul edildi`, text: `Tebrikler! ${str(payload, "eventTitle")} etkinliğine kabul edildiniz.

Katılımınızı onaylamak veya vazgeçmek için bağlantıyı kullanın:

${str(payload, "url")}

Bağlantı tek kullanımlıktır ve ${typeof (payload as Record<string, unknown>).validDays === "number" ? (payload as Record<string, number>).validDays : 7} gün geçerlidir; süre dolarsa yeriniz yedek adaya açılabilir.` };
    case "admission-waitlisted":
      return { subject: `${str(payload, "eventTitle")}: yedek listedesiniz`, text: `${str(payload, "eventTitle")} başvurunuz yedek listeye alındı. Kontenjan açılırsa size ayrıca haber vereceğiz.` };
    case "admission-rejected":
      return { subject: `${str(payload, "eventTitle")}: başvuru sonucu`, text: `${str(payload, "eventTitle")} başvurunuz bu kez kabul edilmedi. İlginiz için teşekkür ederiz.` };
    default:
      throw new PermanentError(`bilinmeyen şablon: ${template}`);
  }
}
