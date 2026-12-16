import { describe, expect, it } from 'vitest';
import { needsEmailVerification } from './emailVerification';

const user = (emailVerified: boolean, providers: string[]) =>
  ({
    emailVerified,
    providerData: providers.map((providerId) => ({ providerId })),
  }) as never;

describe('needsEmailVerification', () => {
  it('gates unverified email/password users', () => {
    expect(needsEmailVerification(user(false, ['password']))).toBe(true);
  });

  it('allows verified email/password users', () => {
    expect(needsEmailVerification(user(true, ['password']))).toBe(false);
  });

  it('does not gate GitHub users without a verified email', () => {
    expect(needsEmailVerification(user(false, ['github.com']))).toBe(false);
  });

  it('does not gate Google users without a verified email', () => {
    expect(needsEmailVerification(user(false, ['google.com']))).toBe(false);
  });

  it('gates unverified users with missing or empty providerData', () => {
    expect(
      needsEmailVerification({ emailVerified: false } as never),
    ).toBe(true);
    expect(needsEmailVerification(user(false, []))).toBe(true);
  });

  it('handles signed-out state', () => {
    expect(needsEmailVerification(null)).toBe(false);
    expect(needsEmailVerification(undefined)).toBe(false);
  });
});
