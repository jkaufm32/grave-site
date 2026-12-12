import { HttpError } from "./errors";

const buckets = new Map<string, { n: number; reset: number }>();

export function clientKey(request: Request): string {
  // The first addresses in this header are whatever the caller sent. The host
  // appends the address it actually saw, so only that last hop is usable.
  const forwarded = request.headers.get("x-forwarded-for");
  const hops = forwarded?.split(",").map((part) => part.trim()).filter(Boolean) ?? [];
  const ip = hops.length > 0 ? hops[hops.length - 1]! : "local";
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
