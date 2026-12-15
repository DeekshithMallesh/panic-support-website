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
  markUnlocked();
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = readStoredPin();
  if (!stored || !isValidPinFormat(pin)) return false;
  const hash = await hashPin(pin, stored.salt);
  // Constant-length comparison; both are 64-char hex digests.
  let diff = hash.length ^ stored.hash.length;
  for (let i = 0; i < Math.min(hash.length, stored.hash.length); i += 1) {
    diff |= hash.charCodeAt(i) ^ stored.hash.charCodeAt(i);
  }
  return diff === 0;
}

export function clearPin(): void {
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
