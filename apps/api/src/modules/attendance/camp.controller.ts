import { Body, ConflictException, Controller, ForbiddenException, Get, Header, HttpCode, Inject, NotFoundException, Param, Post, Req, UseGuards, BadRequestException } from "@nestjs/common";
import { z } from "zod";
import { CheckinInput, CreateTrainingInput, ManualAttendanceInput, OpenAttendanceInput, type EventRole } from "@baun/contracts";
import { EventAccessGuard, Roles } from "../../common/event-access.guard";
import { RateLimiter } from "../../common/rate-limit";
import type { AuthedRequest } from "../../common/session";
import { parse } from "../../common/zod";
import { CampRepository } from "./camp.repository";
import { manualCode, parseQr, qrPayload, slotOf, verifyManual, verifyQr } from "./codes";

const STAFF: EventRole[] = ["organizer", "trainer", "assistant_trainer"];
const uuid = (v: string, what = "Kayıt") => { if (!z.uuid().safeParse(v).success) throw new NotFoundException(`${what} bulunamadı.`); return v; };

@Controller("events/:slug")
@UseGuards(EventAccessGuard)
export class CampController {
  constructor(@Inject(CampRepository) private readonly repo: CampRepository, @Inject(RateLimiter) private readonly limiter: RateLimiter) {}

  // ---- Eğitim takvimi ----
  @Get("trainings")
  @Header("Cache-Control", "private, no-store")
  @Roles("organizer", "trainer", "assistant_trainer", "participant")
  async list(@Req() req: AuthedRequest) {
    return { trainings: await this.repo.listTrainings(req.eventAccess!.eventId) };
  }

  @Post("trainings")
  @HttpCode(201)
  @Roles("organizer")
  async create(@Req() req: AuthedRequest, @Body() body: unknown) {
    if (req.eventAccess!.phase === "archive") throw new ConflictException("Arşivlenmiş etkinlik salt okunurdur.");
    const input = parse(CreateTrainingInput, body);
    if (!(await this.repo.staffRolesOk(req.eventAccess!.eventId, input.staffIds))) throw new BadRequestException({ code: "invalid_staff", message: "Atanan kişiler bu etkinlikte eğitmen veya yardımcı eğitmen olmalı." });
    return { id: await this.repo.createTraining(req.eventAccess!.eventId, input, req.user!.id) };
  }

  // ---- Yoklama: eğitmen tarafı ----
  /** Katman 2 (Policy): organizatör her eğitimi, eğitmen/yardımcı yalnız atandığı eğitimi yönetir. */
  private async assertCanManage(req: AuthedRequest, trainingId: string) {
    if (req.eventAccess!.roles.includes("organizer")) return;
    if (!(await this.repo.isStaffOf(trainingId, req.user!.id))) throw new ForbiddenException("Bu eğitim için yetkiniz yok.");
  }
  private async managedSession(req: AuthedRequest, sid: string) {
    const s = await this.repo.session(req.eventAccess!.eventId, uuid(sid, "Oturum"));
    if (!s) throw new NotFoundException("Oturum bulunamadı.");
    await this.assertCanManage(req, s.trainingId);
    return s;
  }

  /** Açık oturumlar ve oturum açılabilecek eğitimler; eğitmen/yardımcı yalnız atandıklarını görür. */
  @Get("attendance/open-sessions")
  @Header("Cache-Control", "private, no-store")
  @Roles(...STAFF)
  async openSessions(@Req() req: AuthedRequest) {
    const a = req.eventAccess!;
    if (a.phase !== "camp") return { sessions: [], trainings: [] };
    const staffId = a.roles.includes("organizer") ? null : req.user!.id;
    const [sessions, trainings] = await Promise.all([this.repo.openSessionsFor(a.eventId, staffId), this.repo.manageableTrainings(a.eventId, staffId)]);
    return { sessions, trainings };
  }

  @Post("trainings/:id/attendance/open")
  @HttpCode(201)
  @Roles(...STAFF)
  async open(@Req() req: AuthedRequest, @Param("id") id: string, @Body() body: unknown) {
    const a = req.eventAccess!;
    if (a.phase !== "camp") throw new ConflictException({ code: "wrong_phase", message: "Yoklama yalnızca kamp aşamasında alınır." });
    const t = await this.repo.training(a.eventId, uuid(id, "Eğitim"));
    if (!t) throw new NotFoundException("Eğitim bulunamadı.");
    await this.assertCanManage(req, t.id);
    const input = parse(OpenAttendanceInput, body ?? {});
    try {
      const s = await this.repo.openSession(a.eventId, t.id, req.user!.id, input.durationMinutes, input.codeTtlSeconds);
      return { sessionId: s.id, closesAt: s.closesAt.toISOString() };
    } catch (e) {
      if ((e as { cause?: { code?: string } }).cause?.code === "23505") throw new ConflictException({ code: "already_open", message: "Bu eğitim için açık bir yoklama oturumu var." });
      throw e;
    }
  }

  @Post("attendance/:sid/close")
  @HttpCode(200)
  @Roles(...STAFF)
  async close(@Req() req: AuthedRequest, @Param("sid") sid: string) {
    const s = await this.managedSession(req, sid);
    await this.repo.close(s.id, req.user!.id, req.eventAccess!.eventId);
    return { ok: true };
  }

  /** Eğitmen ekranı bu ucu yoklar: dönen QR/kod her `codeTtlSeconds` değişir. */
  @Get("attendance/:sid/code")
  @Header("Cache-Control", "private, no-store")
  @Roles(...STAFF)
  async code(@Req() req: AuthedRequest, @Param("sid") sid: string) {
    const s = await this.managedSession(req, sid);
    const now = await this.repo.nowSeconds();
    if (s.closedAt || s.closesAt.getTime() / 1000 <= now) throw new ConflictException({ code: "session_closed", message: "Yoklama oturumu kapandı." });
    const slot = slotOf(now, s.codeTtlSeconds);
    return { qr: qrPayload(s.id, s.secret, slot), code: manualCode(s.id, s.secret, slot), expiresInSeconds: Math.max(1, Math.ceil((slot + 1) * s.codeTtlSeconds - now)) };
  }

  /** Elle değişiklik oturum kapandıktan sonra da yapılır (eksik/mazeretli incelemesi); gerekçe zorunludur. */
  @Post("attendance/:sid/manual")
  @HttpCode(201)
  @Roles(...STAFF)
  async manual(@Req() req: AuthedRequest, @Param("sid") sid: string, @Body() body: unknown) {
    const s = await this.managedSession(req, sid);
    if (req.eventAccess!.phase === "archive") throw new ConflictException("Arşivlenmiş etkinlik salt okunurdur.");
    const { userId, status, reason } = parse(ManualAttendanceInput, body);
    if (!(await this.repo.isParticipant(req.eventAccess!.eventId, userId))) throw new BadRequestException({ code: "not_participant", message: "Kişi bu etkinliğin katılımcısı değil." });
    if (!(await this.repo.setStatus(req.eventAccess!.eventId, s.id, userId, status, reason, req.user!.id))) throw new ConflictException({ code: "no_change", message: "Kişinin durumu zaten bu; değişiklik yapılmadı." });
    return { ok: true };
  }

  @Get("attendance/:sid/records")
  @Header("Cache-Control", "private, no-store")
  @Roles(...STAFF)
  async records(@Req() req: AuthedRequest, @Param("sid") sid: string) {
    const s = await this.managedSession(req, sid);
    const [records, absent] = await Promise.all([this.repo.records(s.id), this.repo.absentParticipants(req.eventAccess!.eventId, s.id)]);
    return { records: records.map((r) => ({ ...r, at: r.at.toISOString() })), absent };
  }

  // ---- Yoklama: katılımcı tarafı ----
  /** Karar tamamen sunucuda: istemci yalnız okuduğu QR yükünü / yazdığı kodu gönderir. */
  @Post("attendance/checkin")
  @HttpCode(201)
  @Roles("participant")
  async checkin(@Req() req: AuthedRequest, @Body() body: unknown) {
    const a = req.eventAccess!;
    if (a.phase !== "camp") throw new ConflictException({ code: "wrong_phase", message: "Yoklama yalnızca kamp aşamasında alınır." });
    await this.limiter.hit(`checkin:${req.user!.id}`, 60, Number(process.env.CHECKIN_RATE_MAX ?? 20)); // 6 haneli kodu kaba kuvvetle denemeyi yavaşlatır
    const { code } = parse(CheckinInput, body);
    const now = await this.repo.nowSeconds();
    const invalid = () => new BadRequestException({ code: "invalid_code", message: "Kod geçersiz veya süresi dolmuş." });
    let sessionId: string, method: "qr" | "code";
    let session;
    if (/^\d{6}$/.test(code)) {
      method = "code";
      session = (await this.repo.openSessions(a.eventId)).find((s) => verifyManual(code, s.id, s.secret, slotOf(now, s.codeTtlSeconds)));
      if (!session) throw invalid();
    } else {
      method = "qr";
      const p = parseQr(code);
      if (!p) throw invalid();
      session = await this.repo.session(a.eventId, p.sessionId); // başka etkinliğin oturumu da "geçersiz" görünür
      if (!session) throw invalid();
      const v = verifyQr(p, session.secret, slotOf(now, session.codeTtlSeconds));
      if (v === "invalid") throw invalid();
      if (v === "expired") throw new ConflictException({ code: "code_expired", message: "QR kodun süresi doldu; ekrandaki yeni kodu okutun." });
    }
    sessionId = session.id;
    if (session.closedAt || session.closesAt.getTime() / 1000 <= now) throw new ConflictException({ code: "session_closed", message: "Yoklama oturumu kapandı." });
    const added = await this.repo.record(sessionId, req.user!.id, method, null);
    const { sessionName, at, status } = await this.repo.receipt(sessionId, req.user!.id);
    // Eğitmenin "katılmadı/mazeretli" kararı kodu yeniden okutarak ezilemez.
    if (!added && status !== "present") throw new ConflictException({ code: "status_overridden", message: "Bu oturumdaki durumunu eğitmen belirledi. Hatalıysa eğitmenine başvur." });
    if (!added) throw new ConflictException({ code: "already_checked_in", message: "Yoklamanız zaten kayıtlı.", sessionName, firstAt: at });
    return { ok: true, sessionName, at };
  }

  /** Hızlı eylem için: şu an açık oturumlar ve kendi katılım saatim. Sır ve başkasının kaydı dönmez. */
  @Get("attendance/active")
  @Header("Cache-Control", "private, no-store")
  @Roles("participant")
  async active(@Req() req: AuthedRequest) {
    const a = req.eventAccess!;
    if (a.phase !== "camp") return { sessions: [], next: null };
    const [sessions, next] = await Promise.all([this.repo.activeSessions(a.eventId, req.user!.id), this.repo.nextTraining(a.eventId)]);
    return { sessions, next };
  }

  @Get("attendance/me")
  @Header("Cache-Control", "private, no-store")
  @Roles("participant")
  async mine(@Req() req: AuthedRequest) {
    return this.repo.summary(req.eventAccess!.eventId, req.user!.id);
  }
}
