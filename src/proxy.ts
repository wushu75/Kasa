import { NextResponse, type NextRequest } from "next/server";

/** Basic auth for the dashboard, only when DASHBOARD_PASSWORD is set. */
export function proxy(request: NextRequest) {
  const password = process.env.DASHBOARD_PASSWORD;
  if (!password) return NextResponse.next();
  const [scheme, encoded] = (request.headers.get("authorization") ?? "").split(" ");
  if (scheme === "Basic" && encoded) {
    try {
      const decoded = Buffer.from(encoded, "base64").toString("utf8");
      if (decoded.slice(decoded.indexOf(":") + 1) === password) return NextResponse.next();
    } catch {
      // Malformed header: ask again.
    }
  }
  // Only a real page visit should open the browser's password box. Without this
  // check, Next.js prefetching a dashboard link would open it on the home page.
  const mode = request.headers.get("sec-fetch-mode");
  const headers: HeadersInit = !mode || mode === "navigate" ? { "WWW-Authenticate": 'Basic realm="Kasa dashboard", charset="UTF-8"' } : {};
  return new NextResponse("Sign in to see the dashboard.", { status: 401, headers });
}

export const config = { matcher: ["/dashboard", "/dashboard/:path*"] };
