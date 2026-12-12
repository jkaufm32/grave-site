import { NextResponse } from "next/server";
import { HttpError } from "./errors";

const SESSION_COOKIE = "tend_session";

export function json(data: unknown, status = 200): NextResponse {
  const response = NextResponse.json(data, { status });
  response.headers.set("cache-control", "no-store");
  return response;
}

export function withSession(response: NextResponse, request: Request, token: string | null): NextResponse {
  const secure = new URL(request.url).protocol === "https:";
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token ?? "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: token ? 60 * 60 * 24 * 30 : 0,
    secure,
  });
  return response;
}

export function readSessionCookie(request: Request): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) {
      const value = decodeURIComponent(rest.join("="));
      return value || null;
    }
  }
  return null;
}

export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > 100_000) throw new HttpError(413, "Request body is too large");
  if (text.trim() === "") throw new HttpError(400, "Expected JSON");
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new HttpError(400, "Expected JSON");
  }
}

/** Cookie writes must come from this site. Do not compare Origin to Host. */
export function assertSameOrigin(request: Request): void {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return;
  if (site !== null && site !== "") throw new HttpError(403, "Cross-site request blocked");
  const origin = request.headers.get("origin");
  if (origin === null || origin.trim() === "" || origin === "null") {
    throw new HttpError(403, "Cross-site request blocked");
  }
}

export function handle(fn: () => Promise<Response>): Promise<Response> {
  return fn().catch((error: unknown) => {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code: unknown }).code)
        : error instanceof Error
          ? error.name
          : "error";
    console.error("request failed", code);
    return json({ error: "Something went wrong" }, 500);
  });
}

export function mutation(request: Request, fn: () => Promise<Response>): Promise<Response> {
  return handle(async () => {
    assertSameOrigin(request);
    return fn();
  });
}
