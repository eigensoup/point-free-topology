import { getVercelOidcToken } from "@vercel/oidc";
import { filmObject } from "@/data/film";
import { hasFilmSession } from "@/lib/film-session";
import { googleToken, signFilmUrl } from "@/lib/film-url";

const headers = { "Cache-Control": "private, no-store" };

/** Sends an unlocked viewer to a temporary link for the film file. */
export async function GET(request: Request) {
  // proxy.ts checks this too; the file shouldn't depend on its matcher alone.
  if (!(await hasFilmSession(request))) {
    return new Response("The film is locked.", { status: 401, headers });
  }
  try {
    const url = await signFilmUrl(filmObject, await googleToken(await getVercelOidcToken()));
    return new Response(null, { status: 302, headers: { ...headers, Location: url } });
  } catch (error) {
    console.error("Could not sign the film link", error);
    return new Response("The film is unavailable just now.", { status: 503, headers });
  }
}
