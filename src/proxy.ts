import { type NextRequest, NextResponse } from "next/server";
import { hasFilmSession } from "@/lib/film-session";

/** Until its premiere, the film is behind a password. */
export async function proxy(request: NextRequest) {
  if (await hasFilmSession(request)) return NextResponse.next();
  if (request.nextUrl.pathname === "/what-is-the-point/video") {
    return new NextResponse("The film is locked.", {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  return NextResponse.rewrite(new URL("/what-is-the-point/unlock", request.url));
}

export const config = {
  matcher: ["/what-is-the-point", "/what-is-the-point/video"],
};
