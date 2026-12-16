/**
 * PIN lock screen (issue #80). Shown on a fresh load when a device PIN
 * is set. Calm tools stay reachable without the PIN (guest mode), and a
 * forgotten PIN is recovered by signing out and back in with the
 * account password — nobody is ever locked away from help or their
 * account.
 */
import { useEffect, useState } from 'react';
import { pinLockoutSeconds, verifyPin } from '../lib/pinLock';
import { Card, Field, LogoMark, PrimaryButton, SafetyNote } from './ui';

export default function PinLockScreen({
  onUnlock,
  onGuestHelp,
  onForgotPin,
}: {
  onUnlock: () => void;
  onGuestHelp: () => void;
  /** Clears the PIN and signs out; signing back in needs the password. */
  onForgotPin: () => void;
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmForgot, setConfirmForgot] = useState(false);
  const [waitSeconds, setWaitSeconds] = useState(() => pinLockoutSeconds());

  const waiting = waitSeconds > 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setInterval(
      () => setWaitSeconds(pinLockoutSeconds()),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [waiting]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pinLockoutSeconds() > 0) {
      setWaitSeconds(pinLockoutSeconds());
      return;
    }
    setBusy(true);
    setError('');
    try {
      if (await verifyPin(pin)) {
        setPin('');
        onUnlock();
      } else {
        const wait = pinLockoutSeconds();
        setWaitSeconds(wait);
        setError(
          wait > 0
            ? `Too many wrong PINs. Please wait ${wait} seconds and try again. Calm help below stays open.`
            : 'That PIN does not match. Please try again.',
        );
        setPin('');
      }
    } catch {
      setError('PIN check could not run in this browser context.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm rise-in">
        <div className="text-center mb-9">
          <div className="flex justify-center mb-5">
            <LogoMark size="lg" />
          </div>
          <h1 className="font-display text-3xl text-mist-50 font-medium">
            Locked on this device
          </h1>
          <p className="text-mist-500 mt-3 text-sm leading-relaxed">
            Enter your PIN to open your space. This PIN only guards this
            device — your account password still protects your account.
          </p>
        </div>

        <Card className="bg-glow-500/5">
          <form onSubmit={submit}>
            <Field label="PIN">
              <input
                type="password"
                inputMode="numeric"
                autoComplete="off"
                required
                value={pin}
                onChange={(e) =>
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="••••"
                aria-describedby={error ? 'pin-lock-error' : undefined}
              />
            </Field>
            {error && (
              <p
                id="pin-lock-error"
                role="alert"
                className="text-sm text-rosesoft-300 bg-rosesoft-300/10 border border-rosesoft-300/25 rounded-2xl px-3.5 py-2.5 mb-3"
              >
                {error}
              </p>
            )}
            <PrimaryButton
              type="submit"
              disabled={busy || pin.length < 4 || waitSeconds > 0}
            >
              {busy
                ? 'Checking…'
                : waitSeconds > 0
                  ? `Wait ${waitSeconds}s`
                  : 'Unlock'}
            </PrimaryButton>
          </form>

          <div className="mt-5 text-center text-sm space-y-2">
            {!confirmForgot ? (
              <button
                type="button"
                className="text-mist-500 hover:text-mist-300 block w-full"
                onClick={() => setConfirmForgot(true)}
              >
                Forgot your PIN?
              </button>
            ) : (
              <div className="rounded-2xl border border-night-700 px-3.5 py-3 text-left">
                <p className="mb-3 text-sm leading-relaxed text-mist-300">
                  You can remove this PIN by signing out, then signing back
                  in with your account password. Your data stays in your
                  account.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="min-h-11 flex-1 rounded-full border border-rosesoft-300/40 bg-rosesoft-300/15 px-3 text-sm font-semibold text-rosesoft-300"
                    onClick={onForgotPin}
                  >
                    Remove PIN &amp; sign out
                  </button>
                  <button
                    type="button"
                    className="min-h-11 rounded-full border border-night-700 px-3 text-sm text-mist-300"
                    onClick={() => setConfirmForgot(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </Card>

        <button
          type="button"
          onClick={onGuestHelp}
          className="mt-5 w-full rounded-2xl border border-glow-400/30 bg-glow-400/10 px-4 py-3.5 text-sm font-medium text-glow-300 transition hover:bg-glow-400/20"
        >
          I need help now — open a calm space without unlocking
        </button>

        <SafetyNote />
      </div>
    </div>
  );
}
