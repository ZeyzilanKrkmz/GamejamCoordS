import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable, NotFoundException, SetMetadata, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { EventRole } from "@baun/contracts";
import { type AuthedRequest, SESSION_RESOLVER, type SessionResolver } from "./session";

export const REQUIRED_ROLES = "required_roles";
/** Bu rotaya etkinlikte yalnızca verilen rollerden birine sahip kullanıcı girer. */
export const Roles = (...roles: EventRole[]) => SetMetadata(REQUIRED_ROLES, roles);

export const EVENT_ACCESS_REPO = Symbol("EVENT_ACCESS_REPO");
export interface EventAccessRepo {
  findAccess(slug: string, userId: string): Promise<import("./session").EventAccess | null>;
}

/** Katman 1: "Bu etkinlikte bu role sahip mi?" Rol sorgu parametresinden değil DB'den gelir. */
@Injectable()
export class EventAccessGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(SESSION_RESOLVER) private readonly sessions: SessionResolver,
    @Inject(EVENT_ACCESS_REPO) private readonly repo: EventAccessRepo,
  ) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const user = req.user ?? (await this.sessions.resolve(req));
    if (!user) throw new UnauthorizedException("Oturum gerekli.");
    req.user = user;
    const slug = req.params?.slug;
    if (typeof slug !== "string") throw new NotFoundException();
    const access = await this.repo.findAccess(slug, user.id);
    // Etkinlik yok ya da erişim yok: aynı yanıt (varlık sızdırma yok).
    if (!access || access.roles.length === 0) throw new NotFoundException("Etkinlik bulunamadı.");
    const required = this.reflector.get<EventRole[] | undefined>(REQUIRED_ROLES, ctx.getHandler());
    if (required?.length && !required.some((r) => access.roles.includes(r))) throw new ForbiddenException("Bu işlem için yetkiniz yok.");
    req.eventAccess = access;
    return true;
  }
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(SESSION_RESOLVER) private readonly sessions: SessionResolver) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const user = await this.sessions.resolve(req);
    if (!user) throw new UnauthorizedException("Oturum gerekli.");
    req.user = user;
    return true;
  }
}

@Injectable()
export class SystemAdminGuard extends AuthGuard {
  override async canActivate(ctx: ExecutionContext) {
    await super.canActivate(ctx);
    if (!ctx.switchToHttp().getRequest<AuthedRequest>().user?.isSystemAdmin) throw new ForbiddenException("Bu işlem için yetkiniz yok.");
    return true;
  }
}
