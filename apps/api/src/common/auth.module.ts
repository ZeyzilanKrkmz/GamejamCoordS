import { Global, Module } from "@nestjs/common";
import { createAuth, type Auth } from "@baun/auth";
import { DB, type Db } from "./db.module";
import { type SessionResolver, type SessionUser, SESSION_RESOLVER } from "./session";
import { fromNodeHeaders } from "better-auth/node";
import type { Request } from "express";

export const AUTH = Symbol("AUTH");

export function authFromEnv(db: Db): Auth {
  const production = process.env.NODE_ENV === "production";
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (production) throw new Error("BETTER_AUTH_SECRET (en az 32 karakter) gerekli");
  }
  return createAuth({
    db, production, signInMax: process.env.AUTH_SIGNIN_MAX ? Number(process.env.AUTH_SIGNIN_MAX) : undefined,
    secret: secret ?? "dev-only-secret-dev-only-secret-0000",
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  });
}

/** Her istekte oturumu veritabanından çözer; kullanıcı pasifse oturumsuz sayılır. */
export class BetterAuthSessionResolver implements SessionResolver {
  constructor(private readonly auth: Auth) {}
  async resolve(req: Request): Promise<SessionUser | null> {
    const s = await this.auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!s) return null;
    const u = s.user as { id: string; isSystemAdmin?: boolean; isActive?: boolean };
    if (u.isActive === false) return null;
    return { id: u.id, isSystemAdmin: u.isSystemAdmin === true };
  }
}

@Global()
@Module({
  providers: [
    { provide: AUTH, useFactory: authFromEnv, inject: [DB] },
    { provide: SESSION_RESOLVER, useFactory: (a: Auth) => new BetterAuthSessionResolver(a), inject: [AUTH] },
  ],
  exports: [AUTH, SESSION_RESOLVER],
})
export class AuthModule {}
