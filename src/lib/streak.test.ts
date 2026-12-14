import { describe, expect, it } from 'vitest';
import { localDateKey, streakOf } from './streak';

const day = (offset: number) => {
  const d = new Date(2026, 11, 14); // local date, not UTC
  d.setDate(d.getDate() + offset);
  return localDateKey(d);
};
const today = new Date(2026, 11, 14);

describe('streakOf', () => {
  it('returns 0 for an empty set', () => {
    expect(streakOf(new Set(), today)).toBe(0);
  });
  it('counts consecutive days including today', () => {
    expect(streakOf(new Set([day(0), day(-1), day(-2)]), today)).toBe(3);
  });
  it('counts a streak ending yesterday', () => {
    expect(streakOf(new Set([day(-1), day(-2)]), today)).toBe(2);
  });
  it('a gap day breaks the streak', () => {
    expect(streakOf(new Set([day(0), day(-2), day(-3)]), today)).toBe(1);
  });
});
