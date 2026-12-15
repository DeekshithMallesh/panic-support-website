/**
 * Opt-in gate for Islamic comfort content (issue #125).
 *
 * Islamic reflections (Qur'an verses, duas, sheikh notes, dhikr) are hidden
 * by default and shown only after the user explicitly opts in. The choice is
 * stored ONLY in this device's localStorage: it is never synced to the
 * account, never shared, and can be turned off at any time. General
 * motivational content stays completely separate and is unaffected.
 */
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';

export const ISLAMIC_COMFORT_STORAGE_KEY = 'psw_islamic_comfort_opt_in';

interface IslamicComfort {
  optedIn: boolean;
  setOptedIn: (optedIn: boolean) => void;
}

const IslamicComfortContext = createContext<IslamicComfort | null>(null);

export function readIslamicComfortOptIn(): boolean {
  try {
    return localStorage.getItem(ISLAMIC_COMFORT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeIslamicComfortOptIn(optedIn: boolean) {
  try {
    localStorage.setItem(ISLAMIC_COMFORT_STORAGE_KEY, String(optedIn));
  } catch {
    // Storage unavailable (private mode): the in-memory choice still applies
    // for this session, and content stays hidden on the next visit.
  }
}

export function IslamicComfortProvider({ children }: { children: ReactNode }) {
  const [optedIn, setOptedInState] = useState(readIslamicComfortOptIn);

  const setOptedIn = useCallback((next: boolean) => {
    writeIslamicComfortOptIn(next);
    setOptedInState(next);
  }, []);

  return (
    <IslamicComfortContext.Provider value={{ optedIn, setOptedIn }}>
      {children}
    </IslamicComfortContext.Provider>
  );
}

export function useIslamicComfort(): IslamicComfort {
  const value = useContext(IslamicComfortContext);
  if (value) return value;
  // Safe fallback for isolated renders/tests: hidden by default, and opting
  // in still records the choice on this device.
  return {
    optedIn: readIslamicComfortOptIn(),
    setOptedIn: writeIslamicComfortOptIn,
  };
}
