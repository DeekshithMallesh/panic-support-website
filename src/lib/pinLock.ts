/**
 * Optional device-local PIN lock (issue #80).
 *
 * This is a privacy screen for a shared/lost device, not account
 * security: the PIN itself is never stored — only a salted SHA-256 hash
 * in this device's localStorage. It is off by default, never synced,
 * and forgetting it is recoverable by signing out and back in with the
 * account password (which removes the PIN). Calm/emergency tools stay
 * reachable from the lock screen via guest mode, so help is never
 * blocked behind the PIN.
 */

export const PIN_STORAGE_KEY = 'psw_pin_lock';
export const PIN_SESSION_KEY = 'psw_pin_unlocked';
export const PIN_LOCK_EVENT = 'psw-lock-now';
export const PIN_ATTEMPTS_KEY = 'psw_pin_attempts';

/** Wrong PINs allowed before the unlock screen starts backing off. */
export const PIN_MAX_FREE_ATTEMPTS = 5;
/** First lockout after the free attempts; doubles each further miss. */
export const PIN_BASE_LOCKOUT_MS = 30_000;
export const PIN_MAX_LOCKOUT_MS = 15 * 60_000;

interface PinAttempts {
  fails: number;
  lockedUntil: number;
}

function readAttempts(): PinAttempts {
  try {
    const raw = localStorage.getItem(PIN_ATTEMPTS_KEY);
    if (!raw) return { fails: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<PinAttempts>;
    return {
      fails: typeof parsed.fails === 'number' ? parsed.fails : 0,
      lockedUntil:
        typeof parsed.lockedUntil === 'number' ? parsed.lockedUntil : 0,
    };
  } catch {
    return { fails: 0, lockedUntil: 0 };
  }
}

function writeAttempts(attempts: PinAttempts): void {
  try {
    localStorage.setItem(PIN_ATTEMPTS_KEY, JSON.stringify(attempts));
  } catch {
    // Best effort only; the PIN hash itself still guards the screen.
  }
}

/** Seconds the unlock screen must wait before another try (0 = now). */
export function pinLockoutSeconds(now: number = Date.now()): number {
  const { lockedUntil } = readAttempts();
  return lockedUntil <= now
    ? 0
    : Math.max(1, Math.ceil((lockedUntil - now) / 1000));
}

function recordFailedAttempt(now: number = Date.now()): void {
  const attempts = readAttempts();
  attempts.fails += 1;
  if (attempts.fails >= PIN_MAX_FREE_ATTEMPTS) {
    const over = attempts.fails - PIN_MAX_FREE_ATTEMPTS;
    const lockMs = Math.min(
      PIN_BASE_LOCKOUT_MS * 2 ** over,
      PIN_MAX_LOCKOUT_MS,
    );
    attempts.lockedUntil = now + lockMs;
  }
  writeAttempts(attempts);
}

function clearAttempts(): void {
  try {
    localStorage.removeItem(PIN_ATTEMPTS_KEY);
  } catch {
    // Ignore; a stale counter only adds a short wait.
  }
}

interface StoredPin {
  v: 1;
  salt: string;
  hash: string;
}

export function isValidPinFormat(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

function toHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPin(pin: string, salt: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error(
      'PIN lock needs a secure browser context (HTTPS or localhost).',
    );
  }
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return toHex(new Uint8Array(digest));
}

function readStoredPin(): StoredPin | null {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredPin>;
    if (
      parsed.v === 1 &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string'
    ) {
      return parsed as StoredPin;
    }
    return null;
  } catch {
    return null;
  }
}

export function hasPin(): boolean {
  return readStoredPin() !== null;
}

export async function setPin(pin: string): Promise<void> {
  if (!isValidPinFormat(pin)) {
    throw new Error('Use a PIN of 4 to 6 digits.');
  }
  const saltBytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(saltBytes);
  const salt = toHex(saltBytes);
  const hash = await hashPin(pin, salt);
  const stored: StoredPin = { v: 1, salt, hash };
  localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(stored));
  clearAttempts();
  markUnlocked();
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = readStoredPin();
  if (!stored || !isValidPinFormat(pin)) return false;
  // Brute-force backoff: after 5 wrong tries, wait 30s, then 60s,
  // 120s... up to 15 minutes. Guest calm help is never locked.
  if (pinLockoutSeconds() > 0) return false;
  const hash = await hashPin(pin, stored.salt);
  // Constant-length comparison; both are 64-char hex digests.
  let diff = hash.length ^ stored.hash.length;
  for (let i = 0; i < Math.min(hash.length, stored.hash.length); i += 1) {
    diff |= hash.charCodeAt(i) ^ stored.hash.charCodeAt(i);
  }
  if (diff === 0) {
    clearAttempts();
    return true;
  }
  recordFailedAttempt();
  return false;
}

export function clearPin(): void {
  clearAttempts();
  try {
    localStorage.removeItem(PIN_STORAGE_KEY);
  } catch {
    // Nothing else to do; the lock screen offers sign-out recovery.
  }
  lockNow();
}

export function isUnlockedForSession(): boolean {
  try {
    return sessionStorage.getItem(PIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markUnlocked(): void {
  try {
    sessionStorage.setItem(PIN_SESSION_KEY, 'true');
  } catch {
    // Session storage unavailable: PIN will be asked again next load.
  }
}

/** Lock again: next render of the shell shows the PIN screen. */
export function lockNow(): void {
  try {
    sessionStorage.removeItem(PIN_SESSION_KEY);
  } catch {
    // Ignore; a fresh tab still starts locked.
  }
}

export function requestLockNow(): void {
  lockNow();
  window.dispatchEvent(new Event(PIN_LOCK_EVENT));
}
