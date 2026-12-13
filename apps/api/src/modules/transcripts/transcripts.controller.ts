import { BadRequestException, ConflictException, Controller, Get, Header, HttpCode, HttpException, Inject, NotFoundException, Param, Post, Req, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { createHash, randomUUID } from "node:crypto";
import { memoryStorage } from "multer";
import { z } from "zod";
import { detectFileType, safeDisplayName, type ObjectStore } from "@baun/storage";
import { EventAccessGuard, Roles } from "../../common/event-access.guard";
import { RateLimiter } from "../../common/rate-limit";
import type { AuthedRequest } from "../../common/session";
import { STORE } from "../../common/storage.module";
import { TranscriptsRepository } from "./transcripts.repository";

export const MAX_TRANSCRIPT_BYTES = 5 * 1024 * 1024;
export const SIGNED_URL_SECONDS = 60;
const EXT_ALIASES: Record<string, string> = { jpeg: "jpg" };

@Controller("events/:slug")
@UseGuards(EventAccessGuard)
export class TranscriptsController {
  constructor(
    @Inject(TranscriptsRepository) private readonly repo: TranscriptsRepository,
    @Inject(STORE) private readonly store: ObjectStore,
    @Inject(RateLimiter) private readonly limiter: RateLimiter,
  ) {}

  /**
   * Yükleme: yetki (guard) gövde okunmadan ÖNCE denetlenir. İçerik imzası (magic byte), uzantı uyumu ve boyut kontrol edilir;
   * dosya `pending_scan` olarak saklanır ve ClamAV taraması bitmeden kimseye verilmez.
   */
  @Post("application/transcript")
  @HttpCode(201)
  @Roles("applicant")
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage(), limits: { fileSize: MAX_TRANSCRIPT_BYTES, files: 1, fields: 0 } }))
  async upload(@Req() req: AuthedRequest, @UploadedFile() file?: Express.Multer.File) {
    const access = req.eventAccess!;
    if (access.phase !== "application") throw new ConflictException("Başvuru dönemi kapalı.");
    await this.limiter.hit(`upload:${req.user!.id}`, 3600, Number(process.env.UPLOAD_RATE_MAX ?? 10));
    if (!file || file.size === 0) throw new BadRequestException({ code: "file_required", message: "Dosya seçilmedi." });
    const type = detectFileType(file.buffer);
    const claimedExt = (file.originalname.split(".").pop() ?? "").toLowerCase();
    if (!type || (EXT_ALIASES[claimedExt] ?? claimedExt) !== type.ext) throw new HttpException({ code: "unsupported_type", message: "Yalnızca PDF, JPEG veya PNG yüklenebilir." }, 415);
    const id = randomUUID();
    const storageKey = `transcripts/${access.eventId}/${id}`;
    await this.store.put(storageKey, file.buffer, type.mime);
    try {
      await this.repo.attach(access.eventId, req.user!.id, { id, storageKey, displayName: safeDisplayName(file.originalname), contentType: type.mime, size: file.size, sha256: createHash("sha256").update(file.buffer).digest("hex") });
    } catch (e) {
      await this.store.delete(storageKey).catch(() => undefined); // yetim nesne bırakma
      throw e;
    }
    return { status: "pending_scan" };
  }

  @Get("application/transcript")
  @Header("Cache-Control", "private, no-store")
  @Roles("applicant")
  async mine(@Req() req: AuthedRequest) {
    const t = await this.repo.transcriptOf(req.eventAccess!.eventId, { userId: req.user!.id });
    return this.link(t?.f ?? null);
  }

  @Get("applications/:id/transcript")
  @Header("Cache-Control", "private, no-store")
  @Roles("organizer")
  async forOrganizer(@Req() req: AuthedRequest, @Param("id") id: string) {
    if (!z.uuid().safeParse(id).success) throw new NotFoundException("Transkript bulunamadı.");
    const t = await this.repo.transcriptOf(req.eventAccess!.eventId, { applicationId: id });
    const res = await this.link(t?.f ?? null);
    await this.repo.auditView(req.eventAccess!.eventId, req.user!.id, id, t!.f.id); // hassas veri erişimi denetlenir
    return res;
  }

  /** İmzalı URL yalnız taramayı geçmiş dosya için, 60 sn ömürlü; yanıt önbelleğe/kalıcılığa alınmaz. */
  private async link(f: { storageKey: string; displayName: string; size: number; status: string } | null) {
    if (!f) throw new NotFoundException("Transkript bulunamadı.");
    if (f.status === "pending_scan") throw new ConflictException({ code: "scan_pending", message: "Dosya güvenlik taramasında; biraz sonra tekrar deneyin." });
    if (f.status !== "clean") throw new ConflictException({ code: "file_rejected", message: "Dosya güvenlik taramasını geçemedi." });
    return { url: await this.store.presignGet(f.storageKey, SIGNED_URL_SECONDS, f.displayName), expiresIn: SIGNED_URL_SECONDS, name: f.displayName, size: f.size };
  }
}
