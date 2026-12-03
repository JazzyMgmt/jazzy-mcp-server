/**
 * Lightweight in-memory sliding-window IP rate limiter.
 * Protects $0 Google Cloud Run free-tier quotas (minInstances=0, maxInstances=2, 256Mi RAM)
 * without external Redis/Firestore dependencies.
 */

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxTrackedKeys?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtEpochSec: number;
  retryAfterSec: number;
}

export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, number[]>();
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly maxTrackedKeys: number;

  constructor(options: RateLimiterOptions) {
    this.windowMs = options.windowMs;
    this.maxRequests = options.maxRequests;
    this.maxTrackedKeys = options.maxTrackedKeys ?? 2000;
  }

  check(key: string, nowMs = Date.now()): RateLimitResult {
    const windowStart = nowMs - this.windowMs;
    const existing = this.buckets.get(key);
    const active = existing ? existing.filter((ts) => ts > windowStart) : [];

    if (active.length >= this.maxRequests) {
      const oldest = active[0];
      const resetMs = oldest + this.windowMs;
      this.buckets.set(key, active);
      return {
        allowed: false,
        limit: this.maxRequests,
        remaining: 0,
        resetAtEpochSec: Math.ceil(resetMs / 1000),
        retryAfterSec: Math.max(1, Math.ceil((resetMs - nowMs) / 1000)),
      };
    }

    active.push(nowMs);
    this.buckets.set(key, active);

    // Opportunistic pruning so memory stays bounded under 256Mi limit
    if (this.buckets.size > this.maxTrackedKeys) {
      this.prune(nowMs);
    }

    const resetMs = active[0] + this.windowMs;
    return {
      allowed: true,
      limit: this.maxRequests,
      remaining: Math.max(0, this.maxRequests - active.length),
      resetAtEpochSec: Math.ceil(resetMs / 1000),
      retryAfterSec: 0,
    };
  }

  prune(nowMs = Date.now()): void {
    const windowStart = nowMs - this.windowMs;
    for (const [k, timestamps] of this.buckets.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        this.buckets.delete(k);
      } else {
        this.buckets.set(k, active);
      }
    }
    // Hard cap fallback if flooded with unique IPs
    while (this.buckets.size > this.maxTrackedKeys) {
      const firstKey = this.buckets.keys().next().value;
      if (firstKey === undefined) break;
      this.buckets.delete(firstKey);
    }
  }
}
