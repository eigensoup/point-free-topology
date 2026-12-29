import { getCookieCache } from "better-auth/cookies";

/** How long one unlock lasts, in seconds. */
export const FILM_SESSION_SECONDS = 60 * 60 * 24 * 30;

/**
 * Has this visitor entered the film's password? Checks the signature and
 * expiry of the Better Auth session cookie; there is no database to consult.
 * Without BETTER_AUTH_SECRET nobody gets in.
 */
export async function hasFilmSession(request: Request) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) return false;
  try {
    return (await getCookieCache(request, { secret, cookiePrefix: "film" })) !== null;
  } catch {
    return false;
  }
}
