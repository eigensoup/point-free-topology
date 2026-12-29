import { createHash, timingSafeEqual } from "node:crypto";
import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint, formCsrfMiddleware } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { generateId } from "better-auth";
import * as z from "zod";
import { FILM_SESSION_SECONDS } from "@/lib/film-session";

const digest = (s: string) => createHash("sha256").update(s).digest();

/** Swaps the one shared password for a session. Nobody has an account. */
const filmPassword = {
  id: "film-password",
  endpoints: {
    unlockFilm: createAuthEndpoint(
      "/film/unlock",
      {
        method: "POST",
        body: z.object({ password: z.string().max(200) }),
        use: [formCsrfMiddleware],
      },
      async (ctx) => {
        const expected = process.env.FILM_PASSWORD;
        if (!expected) {
          throw new APIError("SERVICE_UNAVAILABLE", { message: "FILM_PASSWORD is not set" });
        }
        if (!timingSafeEqual(digest(ctx.body.password), digest(expected))) {
          throw new APIError("UNAUTHORIZED", { message: "Wrong password" });
        }
        const user = await ctx.context.internalAdapter.createUser(
          { name: "Film guest", email: `${generateId()}@film.invalid`, emailVerified: false },
          { method: "film-password" },
        );
        const session = await ctx.context.internalAdapter.createSession(user.id);
        await setSessionCookie(ctx, { session, user });
        return ctx.json({ ok: true });
      },
    ),
  },
  // Counted per server instance, so this slows guessing rather than stopping it.
  rateLimit: [{ pathMatcher: (path) => path === "/film/unlock", window: 60, max: 10 }],
} satisfies BetterAuthPlugin;

/** Better Auth without a database: the session lives in a signed cookie. */
export const filmAuth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  advanced: { cookiePrefix: "film" },
  session: {
    expiresIn: FILM_SESSION_SECONDS,
    cookieCache: { enabled: true, strategy: "compact", maxAge: FILM_SESSION_SECONDS },
  },
  plugins: [filmPassword],
});
