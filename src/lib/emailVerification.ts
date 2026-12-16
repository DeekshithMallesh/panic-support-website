import type { User } from 'firebase/auth';

/**
 * Email/password accounts must verify their email before entering the
 * app, so fake or bot registrations cannot use synced data. GitHub and
 * Google sign-in are already verified identity providers, so those users
 * are not gated even when Firebase has no verified email for them.
 */
export function needsEmailVerification(
  user: Pick<User, 'emailVerified' | 'providerData'> | null | undefined,
): boolean {
  if (!user || user.emailVerified) return false;
  // Real Firebase users always carry providerData; if it is missing or
  // empty we cannot prove a trusted provider, so gate (fail closed)
  // instead of crashing or letting an unknown account through.
  const providers = new Set((user.providerData ?? []).map((p) => p.providerId));
  if (providers.has('github.com') || providers.has('google.com')) {
    return false;
  }
  return true;
}

/** Seconds to wait before the verification email can be resent. */
export const RESEND_COOLDOWN_SECONDS = 60;
