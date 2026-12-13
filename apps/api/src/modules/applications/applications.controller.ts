import type { Request } from "express";
import { BadRequestException, ConflictException, Controller, Get, Header, HttpCode, Inject, NotFoundException, Param, Post, Put, Body, Query, Req, UseGuards } from "@nestjs/common";
import { ApplicationInput, CreateFormInput, RegisterApplicantInput, emailDomainAllowed, validateApplication, type FormResponse } from "@baun/contracts";
import { createUserWithPassword, type Auth } from "@baun/auth";
import { AUTH } from "../../common/auth.module";
import { AuthGuard, EventAccessGuard, Roles } from "../../common/event-access.guard";
import type { AuthedRequest } from "../../common/session";
import { parse } from "../../common/zod";
import { EventsRepository } from "../events/events.repository";
import { RateLimiter } from "../../common/rate-limit";
import { ApplicationsRepository, uniqueViolation } from "./applications.repository";

@Controller()
export class ApplicationsController {
  constructor(
    @Inject(ApplicationsRepository) private readonly repo: ApplicationsRepository,
    @Inject(EventsRepository) private readonly events: EventsRepository,
    @Inject(AUTH) private readonly auth: Auth,
    @Inject(RateLimiter) private readonly limiter: RateLimiter,
  ) {}

  /** Başvuru açık bir etkinlik ve yayımlanmış form; yoksa aynı 404 (aşama bilgisi sızmaz). */
  private async openEvent(slug: string) {
    const ev = await this.events.findBySlug(slug);
    const form = ev ? await this.repo.latestForm(ev.id) : null;
    if (!ev || !form || ev.phase !== "application") throw new NotFoundException("Başvuru açık bir etkinlik bulunamadı.");
    return { ev, form };
  }

  // ---- Organizatör: form sürümü ----
  @Post("events/:slug/forms")
  @HttpCode(201)
  @UseGuards(EventAccessGuard)
  @Roles("organizer")
  async createForm(@Req() req: AuthedRequest, @Body() body: unknown) {
    if (req.eventAccess!.phase === "archive") throw new ConflictException("Arşivlenmiş etkinlik salt okunurdur.");
    return { version: await this.repo.createForm(req.eventAccess!.eventId, parse(CreateFormInput, body), req.user!.id) };
  }

  // ---- Herkese açık: form + kayıt ----
  @Get("public/events/:slug/form")
  @Header("Cache-Control", "public, max-age=30")
  async publicForm(@Param("slug") slug: string): Promise<FormResponse> {
    const { ev, form } = await this.openEvent(slug);
    return { version: form.version, eventTitle: ev.title, fields: form.fields, faculties: form.faculties, allowedEmailDomains: form.allowedEmailDomains, requireTranscript: form.requireTranscript };
  }

  /** Yeni hesap + başvuru sahibi rolü. Var olan e-posta için aynı yanıt döner (hesap numaralandırma yok). */
  @Post("public/events/:slug/register")
  @HttpCode(202)
  async register(@Req() req: Request, @Param("slug") slug: string, @Body() body: unknown) {
    // Her deneme sayılır (başarısız olanlar dahil): toplu hesap açma ve alan adı denemesi yavaşlar.
    await this.limiter.hit(`register:${req.ip}`, 3600, Number(process.env.REGISTER_RATE_MAX ?? 10));
    const { ev, form } = await this.openEvent(slug);
    const input = parse(RegisterApplicantInput, body);
    if (!emailDomainAllowed(input.email, form.allowedEmailDomains)) throw new BadRequestException("Kurumsal e-posta adresi gerekli.");
    const accepted = { ok: true, message: "E-postanıza doğrulama bağlantısı gönderildi." };
    if (await this.repo.findUserByEmail(input.email)) return accepted;
    let userId: string;
    try {
      userId = (await createUserWithPassword(this.auth, { email: input.email, name: input.name, password: input.password })).id;
    } catch (e) {
      if (await this.repo.findUserByEmail(input.email)) return accepted; // eş zamanlı kayıt yarışı
      throw e;
    }
    await this.events.assignRole(ev.id, userId, "applicant", userId);
    await this.auth.api.sendVerificationEmail({ body: { email: input.email } });
    return accepted;
  }

  /** Oturumu olan (önceki etkinlikten) kullanıcı bu etkinlikte başvuru sahibi olur. */
  @Post("events/:slug/join-application")
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async join(@Req() req: AuthedRequest, @Param("slug") slug: string) {
    const { ev, form } = await this.openEvent(slug);
    const u = await this.repo.userById(req.user!.id);
    if (!u || !emailDomainAllowed(u.email, form.allowedEmailDomains)) throw new BadRequestException("Kurumsal e-posta adresi gerekli.");
    await this.events.assignRole(ev.id, u.id, "applicant", u.id);
    return { ok: true };
  }

  // ---- Başvuru sahibi ----
  @Get("events/:slug/application")
  @Header("Cache-Control", "private, no-store")
  @UseGuards(EventAccessGuard)
  @Roles("applicant")
  async mine(@Req() req: AuthedRequest) {
    const a = await this.repo.mine(req.eventAccess!.eventId, req.user!.id);
    if (!a) return null;
    return { id: a.id, status: a.status, studentNo: a.studentNo, faculty: a.faculty, department: a.department, answers: a.answers, submittedAt: a.submittedAt?.toISOString() ?? null, transcript: a.transcript ? { name: a.transcript.name, size: a.transcript.size, status: a.transcript.status } : null };
  }

  @Put("events/:slug/application")
  @UseGuards(EventAccessGuard)
  @Roles("applicant")
  async save(@Req() req: AuthedRequest, @Body() body: unknown) {
    const access = req.eventAccess!;
    if (access.phase !== "application") throw new ConflictException("Başvuru dönemi kapalı.");
    const input = parse(ApplicationInput, body);
    const form = await this.repo.latestForm(access.eventId);
    if (!form) throw new NotFoundException("Başvuru formu henüz yayımlanmadı.");
    const issues = validateApplication(form, input);
    if (issues.length) throw new BadRequestException({ code: "validation_failed", message: "Gönderilen veri geçersiz.", details: issues });
    if (input.submit) {
      const u = await this.repo.userById(req.user!.id);
      if (!u?.emailVerified) throw new ConflictException("Başvuruyu göndermeden önce e-posta adresinizi doğrulayın.");
    }
    if (input.submit && form.requireTranscript) {
      const cur = await this.repo.mine(access.eventId, req.user!.id);
      if (!cur?.transcript || cur.transcript.status === "infected" || cur.transcript.status === "failed") throw new ConflictException({ code: "transcript_required", message: "Başvuruyu göndermeden önce geçerli bir transkript yükleyin." });
    }
    try {
      const r = await this.repo.save(access.eventId, req.user!.id, form.id, input);
      if (r.locked) throw new ConflictException("Başvurunuz değerlendirildi; artık değiştirilemez.");
      return { id: r.row.id, status: r.row.status };
    } catch (e) {
      if (e instanceof ConflictException) throw e;
      const c = uniqueViolation(e);
      if (c) throw new ConflictException("Bu öğrenci numarasıyla bu etkinliğe zaten başvuru yapılmış.");
      throw e;
    }
  }

  // ---- Organizatör: liste ----
  @Get("events/:slug/applications")
  @Header("Cache-Control", "private, no-store")
  @UseGuards(EventAccessGuard)
  @Roles("organizer")
  async list(@Req() req: AuthedRequest, @Query("status") status?: string, @Query("before") before?: string, @Query("limit") limitRaw?: string) {
    const limit = Math.min(Math.max(Number(limitRaw) || 50, 1), 200);
    const b = before ? new Date(before) : undefined;
    const rows = await this.repo.list(req.eventAccess!.eventId, { status, before: b && !Number.isNaN(b.getTime()) ? b : undefined, limit });
    const page = rows.slice(0, limit);
    return { applications: page.map((r) => ({ ...r, submittedAt: r.submittedAt?.toISOString() ?? null, createdAt: r.createdAt.toISOString() })), next: rows.length > limit ? page[page.length - 1]!.createdAt.toISOString() : null };
  }
}
