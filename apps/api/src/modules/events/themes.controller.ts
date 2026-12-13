import { Body, ConflictException, Controller, Get, Header, HttpCode, Inject, Post, Req, UseGuards } from "@nestjs/common";
import { CreateThemeInput, type ThemeResponse } from "@baun/contracts";
import { EventAccessGuard, Roles } from "../../common/event-access.guard";
import type { AuthedRequest } from "../../common/session";
import { parse } from "../../common/zod";
import { ThemesRepository } from "./themes.repository";

@Controller("events/:slug")
@UseGuards(EventAccessGuard)
export class ThemesController {
  constructor(@Inject(ThemesRepository) private readonly repo: ThemesRepository) {}

  /** Tema metni SSR/CDN önbelleğine girmesin diye no-store. Organizatör kendi koyduğu metni her zaman görür. */
  @Get("theme")
  @Header("Cache-Control", "private, no-store")
  async get(@Req() req: AuthedRequest): Promise<ThemeResponse | null> {
    const t = await this.repo.latest(req.eventAccess!.eventId);
    if (!t) return null;
    const mayRead = t.revealed || req.eventAccess!.roles.includes("organizer");
    return { version: t.version, theme: t.theme as Record<string, string>, revealed: t.revealed, secretTheme: mayRead ? t.secretTheme : null, revealAt: mayRead ? (t.revealAt?.toISOString() ?? null) : null };
  }

  @Post("themes")
  @HttpCode(201)
  @Roles("organizer")
  async create(@Req() req: AuthedRequest, @Body() body: unknown) {
    if (req.eventAccess!.phase === "archive") throw new ConflictException("Arşivlenmiş etkinlik salt okunurdur.");
    const input = parse(CreateThemeInput, body);
    const version = await this.repo.createVersion(req.eventAccess!.eventId, { ...input, revealAt: new Date(input.revealAt) }, req.user!.id);
    return { version };
  }
}
