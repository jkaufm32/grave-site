import { HttpError } from "./errors";

const buckets = new Map<string, { n: number; reset: number }>();

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0]!.trim() : "local";
  return ip.slice(0, 80);
}

export function rateLimit(key: string, limit: number, windowMs: number): void {
  const now = Date.now();
  if (buckets.size > 1000) {
    for (const [entryKey, entry] of buckets) {
      if (entry.reset < now) buckets.delete(entryKey);
    }
  }
  const entry = buckets.get(key);
  if (!entry || entry.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs });
    return;
  }
  entry.n += 1;
  if (entry.n > limit) throw new HttpError(429, "Too many attempts. Try again in a minute.");
}
