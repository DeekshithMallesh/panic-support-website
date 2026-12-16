/**
 * Client-side rate limiting (anti-spam / anti-bot hardening).
 *
 * This is a courtesy throttle, not a security boundary: it stops
 * accidental double-submits, runaway loops, and casual scripted
 * flooding from the real UI, and it protects the free Firebase quota
 * from one client writing thousands of documents. Server-side
 * enforcement stays with Firestore rules (verified user, per-user
 * isolation, field caps) and, once enabled, Firebase App Check.
 *
 * Timestamps are kept in localStorage so a page reload does not reset
 * the window. Guest panic help never writes synced data, so nothing
 * here can block someone in distress from calm tools.
 */

export class RateLimitError extends Error {
  readonly retryAfterSeconds: number;
  constructor(retryAfterSeconds: number) {
    super(
      `Slow down a little. Please wait about ${retryAfterSeconds} second${retryAfterSeconds === 1 ? '' : 's'} and try again.`,
    );
    this.name = 'RateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export interface RateLimitRule {
  /** Minimum gap between two actions, in milliseconds. */
  minIntervalMs: number;
  /** Maximum actions inside the sliding window. */
  maxInWindow: number;
  /** Sliding window length in milliseconds. */
  windowMs: number;
}

const STORAGE_PREFIX = 'psw_rate_';

function readTimestamps(key: string, now: number, windowMs: number): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is number =>
        typeof t === 'number' && Number.isFinite(t) && now - t < windowMs,
    );
  } catch {
    return [];
  }
}

function writeTimestamps(key: string, stamps: number[]): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(stamps));
  } catch {
    // Storage full/blocked: throttle simply becomes best-effort.
  }
}

/**
 * Record an action if it is within the limit, otherwise throw
 * RateLimitError with a calm, user-readable message. Returns nothing
 * on success. `now` is injectable for tests.
 */
export function checkRateLimit(
  key: string,
  rule: RateLimitRule,
  now: number = Date.now(),
): void {
  const stamps = readTimestamps(key, now, rule.windowMs);
  const last = stamps[stamps.length - 1];
  if (last !== undefined && now - last < rule.minIntervalMs) {
    throw new RateLimitError(
      Math.max(1, Math.ceil((rule.minIntervalMs - (now - last)) / 1000)),
    );
  }
  if (stamps.length >= rule.maxInWindow) {
    const oldest = stamps[0];
    throw new RateLimitError(
      Math.max(1, Math.ceil((rule.windowMs - (now - oldest)) / 1000)),
    );
  }
  stamps.push(now);
  writeTimestamps(key, stamps);
}

/** Seconds until the next action is allowed (0 = allowed now). */
export function rateLimitWaitSeconds(
  key: string,
  rule: RateLimitRule,
  now: number = Date.now(),
): number {
  const stamps = readTimestamps(key, now, rule.windowMs);
  let waitMs = 0;
  const last = stamps[stamps.length - 1];
  if (last !== undefined) {
    waitMs = Math.max(waitMs, rule.minIntervalMs - (now - last));
  }
  if (stamps.length >= rule.maxInWindow) {
    waitMs = Math.max(waitMs, rule.windowMs - (now - stamps[0]));
  }
  return waitMs <= 0 ? 0 : Math.max(1, Math.ceil(waitMs / 1000));
}

/**
 * Synced-document creation (notes, episodes, journal, mood/sleep logs,
 * faith notes, practice, favorites, exposure steps): one save every
 * 1.5s at most, 20 per minute per collection. A person writing by
 * hand never hits this; a flooding script does.
 */
export const WRITE_RULE: RateLimitRule = {
  minIntervalMs: 1500,
  maxInWindow: 20,
  windowMs: 60_000,
};

/** All synced writes together: 60 per minute across collections. */
export const GLOBAL_WRITE_RULE: RateLimitRule = {
  minIntervalMs: 0,
  maxInWindow: 60,
  windowMs: 60_000,
};

/**
 * Chat messages are saved as two documents (user + assistant) back to
 * back, so no minimum gap, but capped at 40 documents per minute.
 */
export const CHAT_WRITE_RULE: RateLimitRule = {
  minIntervalMs: 0,
  maxInWindow: 40,
  windowMs: 60_000,
};

/** Sending a cloud AI message: 3s cooldown, 10 per minute. */
export const CHAT_SEND_RULE: RateLimitRule = {
  minIntervalMs: 3000,
  maxInWindow: 10,
  windowMs: 60_000,
};
