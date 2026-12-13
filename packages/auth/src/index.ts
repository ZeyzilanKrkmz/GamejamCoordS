import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq } from "drizzle-orm";
import { accounts, emailDeliveries, rateLimits, sessions, users, verifications, type Db } from "@baun/db";

export interface AuthOptions {
  db: Db;
  secret: string;
  /** Tarayıcının gördüğü ana kaynak, örn. https://jam.baun.edu.tr */
  baseURL: string;
  production?: boolean;
  /** Dakikadaki giriş denemesi sınırı (varsayılan 5). */
  signInMax?: number;
}

/**
 * Better Auth yapılandırması.
 * - Cookie: HttpOnly, SameSite=Lax, üretimde Secure; tarayıcı yalnız ana origin ile konuşur (CORS yok).
 * - Oturum önbelleği kapalı: üyelik/rol iptali sonraki istekte hemen etkili olur.
 * - Genel kayıt kapalı: hesaplar başvuru/kabul akışı veya yönetici tarafından açılır.
 * - Hız sınırı sayaçları PostgreSQL'de.
 */
export function createAuth(opts: AuthOptions) {
  const { db } = opts;
  return betterAuth({
    appName: "BAÜN Game Jam",
    baseURL: opts.baseURL,
    basePath: "/api/v1/auth",
    secret: opts.secret,
    trustedOrigins: [opts.baseURL],
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user: users, session: sessions, account: accounts, verification: verifications, rateLimit: rateLimits },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 30,
      revokeSessionsOnPasswordReset: true,
      // Gönderim worker'da; burada yalnız outbox satırı yazılır (token yalnız bağlantıda, DB'de hash'li verification kaydı var).
      sendResetPassword: async ({ user, url }) => {
        await db.insert(emailDeliveries).values({ to: user.email, template: "password-reset", payload: { url } });
      },
    },
    emailVerification: {
      // Kurumsal e-posta sahipliği doğrulanmadan başvuru gönderilemez; gönderim worker'da (outbox).
      sendVerificationEmail: async ({ user, url }) => {
        await db.insert(emailDeliveries).values({ to: user.email, template: "verify-email", payload: { url } });
      },
      expiresIn: 60 * 60 * 24,
    },
    user: {
      additionalFields: {
        isSystemAdmin: { type: "boolean", required: false, defaultValue: false, input: false },
        isActive: { type: "boolean", required: false, defaultValue: true, input: false },
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24, cookieCache: { enabled: false } },
    rateLimit: { enabled: true, storage: "database", window: 60, max: 100, customRules: { "/sign-in/email": { window: 60, max: opts.signInMax ?? 5 }, "/request-password-reset": { window: 300, max: 3 } } },
    advanced: {
      database: { generateId: "uuid" },
      useSecureCookies: opts.production ?? false,
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure: opts.production ?? false },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const [u] = await db.select({ active: users.isActive }).from(users).where(eq(users.id, session.userId));
            if (!u?.active) throw new APIError("FORBIDDEN", { message: "Hesap pasif." });
            return { data: session };
          },
        },
      },
    },
  });
}
export type Auth = ReturnType<typeof createAuth>;

/**
 * Genel kayıt kapalı olduğundan hesaplar buradan açılır (seed, yönetici, kabul akışı).
 * Parola yalnız hash olarak saklanır.
 */
export async function createUserWithPassword(
  auth: Auth,
  input: { email: string; name: string; password: string; isSystemAdmin?: boolean; emailVerified?: boolean },
) {
  const ctx = await auth.$context;
  const email = input.email.trim().toLowerCase();
  const user = await ctx.internalAdapter.createUser({
    email, name: input.name, emailVerified: input.emailVerified ?? false, isSystemAdmin: input.isSystemAdmin ?? false, isActive: true,
  }, { method: "admin" });
  await ctx.internalAdapter.linkAccount({
    userId: user.id, providerId: "credential", accountId: user.id, password: await ctx.password.hash(input.password),
  });
  return user;
}
