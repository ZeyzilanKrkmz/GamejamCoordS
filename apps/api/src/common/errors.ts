import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from "@nestjs/common";
import { ZodError } from "zod";

/** İç sistem ayrıntısı sızdırmayan tek biçimli hata gövdesi. */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly log = new Logger("ApiException");
  catch(err: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    if (err instanceof ZodError) {
      return res.status(400).json({ code: "validation_failed", message: "Gönderilen veri geçersiz.", details: err.issues.map((i) => ({ path: i.path, message: i.message })) });
    }
    if (err instanceof HttpException) {
      const s = err.getStatus();
      const r = err.getResponse();
      if (typeof r === "object" && r !== null && "code" in r && "message" in r) { if (s === 429 && "retryAfter" in r) res.setHeader("Retry-After", String((r as { retryAfter: number }).retryAfter)); return res.status(s).json(r); }
      const code = ({ 400: "bad_request", 401: "unauthenticated", 403: "forbidden", 404: "not_found", 409: "conflict", 423: "locked", 429: "rate_limited" } as Record<number, string>)[s] ?? "error";
      return res.status(s).json({ code, message: err.message });
    }
    this.log.error(err instanceof Error ? err.stack : String(err));
    return res.status(500).json({ code: "internal", message: "Beklenmeyen bir hata oluştu." });
  }
}
