import { filmAuth } from "@/lib/film-auth";

/** Only the unlock endpoint is exposed; Better Auth's other routes are not. */
export function POST(request: Request) {
  if (!process.env.BETTER_AUTH_SECRET) {
    return Response.json({ message: "BETTER_AUTH_SECRET is not set" }, { status: 503 });
  }
  return filmAuth.handler(request);
}
