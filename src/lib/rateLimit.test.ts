import { beforeEach, describe, expect, it } from 'vitest';
import {
  RateLimitError,
  checkRateLimit,
  rateLimitWaitSeconds,
  type RateLimitRule,
} from './rateLimit';

const rule: RateLimitRule = {
  minIntervalMs: 1500,
  maxInWindow: 3,
  windowMs: 60_000,
};

describe('checkRateLimit', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('allows actions spaced beyond the minimum interval', () => {
    checkRateLimit('k', rule, 0);
    checkRateLimit('k', rule, 2000);
    checkRateLimit('k', rule, 4000);
  });

  it('blocks actions inside the minimum interval', () => {
    checkRateLimit('k', rule, 0);
    expect(() => checkRateLimit('k', rule, 500)).toThrow(RateLimitError);
    expect(rateLimitWaitSeconds('k', rule, 500)).toBe(1);
  });

  it('blocks after maxInWindow inside the window, then recovers', () => {
    checkRateLimit('k', rule, 0);
    checkRateLimit('k', rule, 2000);
    checkRateLimit('k', rule, 4000);
    expect(() => checkRateLimit('k', rule, 6000)).toThrow(RateLimitError);
    // After the window slides past the first stamp it allows again.
    checkRateLimit('k', rule, 61_000);
  });

  it('keeps separate buckets per key', () => {
    checkRateLimit('a', rule, 0);
    checkRateLimit('b', rule, 100);
  });

  it('survives corrupted storage', () => {
    localStorage.setItem('psw_rate_k', 'not json');
    checkRateLimit('k', rule, 0);
  });
});
