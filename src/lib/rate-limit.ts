const hits = new Map<string, { count: number; resetAt: number }>();

/** Per-process limiter: enough to protect speech credits on a single demo server. */
export function allow(request: Request, bucket: string, limit: number, windowMs = 60_000) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

export const tooMany = () =>
  Response.json({ error: "Too many requests. Wait a minute and try again." }, { status: 429 });
