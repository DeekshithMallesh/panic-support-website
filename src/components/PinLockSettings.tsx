/**
 * Settings card for the optional device PIN lock (issue #80).
 * Off by default; set/change/remove here, plus "Lock now".
 */
import { useState } from 'react';
import {
  clearPin,
  hasPin,
  isValidPinFormat,
  requestLockNow,
  setPin,
  verifyPin,
} from '../lib/pinLock';
import { Card, Field, PrimaryButton } from './ui';

export default function PinLockSettings() {
  const [enabled, setEnabled] = useState(hasPin);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const digitsOnly = (value: string) =>
    value.replace(/\D/g, '').slice(0, 6);

  const save = async () => {
    setMsg('');
    setError('');
    if (!isValidPinFormat(newPin)) {
      setError('Use a PIN of 4 to 6 digits.');
      return;
    }
    if (newPin !== confirmPin) {
      setError('The two PINs do not match.');
      return;
    }
    setBusy(true);
    try {
      if (enabled && !(await verifyPin(currentPin))) {
        setError('Your current PIN does not match.');
        return;
      }
      await setPin(newPin);
      setEnabled(true);
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setMsg(
        'PIN lock is on for this device. You will be asked for it when the app loads fresh.',
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'PIN could not be saved.',
      );
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setMsg('');
    setError('');
    setBusy(true);
    try {
      if (!(await verifyPin(currentPin))) {
        setError('Enter your current PIN to remove the lock.');
        return;
      }
      clearPin();
      setEnabled(false);
      setCurrentPin('');
      setMsg('PIN lock is off on this device.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <h3 className="mb-1 font-display text-lg text-mist-50">
        PIN lock on this device
      </h3>
      <p className="mb-4 text-sm leading-relaxed text-mist-500">
        Optional privacy screen for a shared device. It is off unless you
        set a PIN, the PIN is never stored or synced (only a salted hash
        stays on this device), and calm tools remain reachable from the
        lock screen without it. If you forget the PIN, signing out and
        back in with your account password removes it.
      </p>

      {enabled && (
        <Field label="Current PIN">
          <input
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={currentPin}
            onChange={(e) => setCurrentPin(digitsOnly(e.target.value))}
            placeholder="••••"
          />
        </Field>
      )}
      <Field label={enabled ? 'New PIN (4–6 digits)' : 'PIN (4–6 digits)'}>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          value={newPin}
          onChange={(e) => setNewPin(digitsOnly(e.target.value))}
          placeholder="••••"
        />
      </Field>
      <Field label="Repeat PIN">
        <input
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          value={confirmPin}
          onChange={(e) => setConfirmPin(digitsOnly(e.target.value))}
          placeholder="••••"
        />
      </Field>

      {error && (
        <p role="alert" className="mb-3 text-sm text-rosesoft-300">
          {error}
        </p>
      )}
      {msg && (
        <p role="status" className="mb-3 text-sm text-glow-300">
          {msg}
        </p>
      )}

      <PrimaryButton onClick={save} disabled={busy}>
        {busy
          ? 'Saving…'
          : enabled
            ? 'Change PIN'
            : 'Turn on PIN lock'}
      </PrimaryButton>

      {enabled && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={requestLockNow}
            className="min-h-11 rounded-full border border-glow-400/35 bg-glow-500/15 px-4 py-2 text-sm font-semibold text-glow-300"
          >
            Lock now
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="min-h-11 rounded-full border border-rosesoft-300/40 bg-rosesoft-300/10 px-4 py-2 text-sm font-semibold text-rosesoft-300 disabled:opacity-50"
          >
            Remove PIN lock
          </button>
        </div>
      )}
    </Card>
  );
}
