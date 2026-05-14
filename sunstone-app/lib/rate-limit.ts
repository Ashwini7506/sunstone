/**
 * Rate limiting via Upstash Redis. @upstash/ratelimit + @upstash/redis are
 * installed but were never wired before — this is the integration.
 *
 * Usage in an API route:
 *   import { rateLimitOrThrow } from "@/lib/rate-limit";
 *   await rateLimitOrThrow(req, "scope:user", { limit: 10, window: "1m" });
 *
 * Gracefully degrades — if Upstash env vars aren't set, rate limiting is a
 * no-op and the request proceeds. Useful for local dev.
 */

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextRequest, NextResponse } from "next/server";
import { log } from "./logger";

let redisInstance: Redis | null = null;

function getRedis(): Redis | null {
  if (redisInstance) return redisInstance;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  redisInstance = new Redis({ url, token });
  return redisInstance;
}

type Duration = `${number}${"ms" | "s" | "m" | "h" | "d"}`;

interface RateLimitOptions {
  limit: number;
  window: Duration;
}

const limiters = new Map<string, Ratelimit>();

function getLimiter(opts: RateLimitOptions): Ratelimit | null {
  const key = `${opts.limit}:${opts.window}`;
  if (limiters.has(key)) return limiters.get(key)!;
  const redis = getRedis();
  if (!redis) return null;
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(opts.limit, opts.window),
    analytics: true,
    prefix: "sunstone:rl",
  });
  limiters.set(key, limiter);
  return limiter;
}

/**
 * Extract a stable identifier for rate-limit bucketing. Falls back through:
 *   provided scope → x-forwarded-for header → "anonymous"
 */
function getIdentifier(req: NextRequest, scope: string): string {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "anonymous";
  return `${scope}:${ip}`;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Soft check — returns result, doesn't throw. Use when you want custom
 * handling (e.g., degraded mode instead of 429).
 */
export async function checkRateLimit(
  req: NextRequest,
  scope: string,
  opts: RateLimitOptions
): Promise<RateLimitResult> {
  const limiter = getLimiter(opts);
  if (!limiter) {
    // Upstash not configured — allow everything (dev mode)
    return { success: true, limit: opts.limit, remaining: opts.limit, reset: 0 };
  }
  const id = getIdentifier(req, scope);
  const res = await limiter.limit(id);
  if (!res.success) {
    log.warn("ratelimit.exceeded", { scope, id, limit: opts.limit, window: opts.window });
  }
  return res;
}

/**
 * Hard gate — throws a 429 NextResponse if exceeded. Returns void on success.
 *
 * Usage:
 *   const blocked = await rateLimitGate(req, "scope:auth", { limit: 5, window: "1m" });
 *   if (blocked) return blocked;
 */
export async function rateLimitGate(
  req: NextRequest,
  scope: string,
  opts: RateLimitOptions
): Promise<NextResponse | null> {
  const res = await checkRateLimit(req, scope, opts);
  if (res.success) return null;
  return NextResponse.json(
    {
      error: "Too many requests",
      retryAfter: Math.ceil((res.reset - Date.now()) / 1000),
    },
    {
      status: 429,
      headers: {
        "X-RateLimit-Limit": String(res.limit),
        "X-RateLimit-Remaining": String(res.remaining),
        "X-RateLimit-Reset": String(res.reset),
        "Retry-After": String(Math.ceil((res.reset - Date.now()) / 1000)),
      },
    }
  );
}
