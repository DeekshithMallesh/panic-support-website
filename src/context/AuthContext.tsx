/**
 * Authentication state for the whole app.
 * Wraps Firebase Auth (email/password) and exposes friendly error messages.
 */
import {
  EmailAuthProvider,
  GithubAuthProvider,
  GoogleAuthProvider,
  deleteUser,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { auth } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  authError: string | null;
  signUp: (email: string, password: string, nickname: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGithub: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithGithubRedirect: () => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  reloadUser: () => Promise<void>;
  logOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateNickname: (nickname: string) => Promise<void>;
  deleteAccount: (password?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Turn a Firebase Auth error code into a calm, human-readable message. */
export function friendlyAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address does not look right. Please check it and try again.';
    case 'auth/user-not-found':
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      // One generic message so the form does not reveal whether an
      // account exists for an email address.
      return 'Those sign-in details did not work. Check your email and password, or reset your password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Please choose a password with at least 6 characters.';
    case 'auth/network-request-failed':
      return 'The app could not reach the login service. Check your connection and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a little while and try again.';
    case 'auth/operation-not-allowed':
      return 'That sign-in method is not enabled for this Firebase project yet. Enable it in Firebase Console → Authentication → Sign-in method.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup window. Please allow popups for this site and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in was closed before finishing. Click again to try once more.';
    case 'auth/account-exists-with-different-credential':
      return 'An account with this email already exists with a different sign-in method. Try signing in the way you first created it.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for OAuth popups in Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/internal-error':
      return 'Sign-in failed inside Firebase Authentication (auth/internal-error). Check the provider settings in Firebase Console and try again.';
    case 'auth/web-storage-unsupported':
      return 'Browser storage/cookies are restricted for popup sign-in. Allow cookies for Firebase Auth and try again.';
    case 'auth/credential-already-in-use':
    case 'auth/user-cancelled':
    case 'auth/missing-or-invalid-nonce':
    case 'auth/rejected-credential':
    case 'auth/invalid-oauth-provider':
    case 'auth/admin-restricted-operation':
      return `Authentication could not complete (${code}). Check Firebase Authentication provider settings or try redirect sign-in.`;
    default:
      return code
        ? `Something went wrong signing you in (${code}). Please try again.`
        : 'Something went wrong signing you in. Please try again.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [, setProfileVersion] = useState(0);

  useEffect(() => {
    let initialized = false;
    const timeout = window.setTimeout(() => {
      if (!initialized) {
        setAuthError(
          'Sign-in is taking longer than expected. Check your connection, then reload the app and try again.',
        );
        setLoading(false);
      }
    }, 10_000);

    const unsub = onAuthStateChanged(
      auth,
      (u) => {
        initialized = true;
        window.clearTimeout(timeout);
        setUser(u);
        setAuthError(null);
        setLoading(false);
      },
      (error) => {
        initialized = true;
        window.clearTimeout(timeout);
        console.error('Firebase auth state initialization failed.', error);
        setAuthError(
          'Unable to check your sign-in status. Check your connection and reload the app.',
        );
        setLoading(false);
      },
    );

    void getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          setUser(result.user);
          setProfileVersion((version) => version + 1);
        }
      })
      .catch((error: unknown) => {
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? String((error as { code: unknown }).code)
            : '';
        setAuthError(friendlyAuthError(code));
      });

    return () => {
      window.clearTimeout(timeout);
      unsub();
    };
  }, []);

  const wrap = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
    } catch (e: unknown) {
      const code =
        typeof e === 'object' && e !== null && 'code' in e
          ? String((e as { code: unknown }).code)
          : '';
      // eslint-disable-next-line preserve-caught-error -- user-facing message intentionally replaces the raw Firebase error
      throw new Error(friendlyAuthError(code));
    }
  };

  const value: AuthContextValue = {
    user,
    loading,
    authError,
    signUp: (email, password, nickname) =>
      wrap(async () => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Verify the email before the account can enter the app, so fake
        // or bot registrations cannot use synced data. Send this first
        // and independently, so a profile-update failure cannot skip it.
        // Best effort: the verification screen can resend if it fails.
        try {
          await sendEmailVerification(userCredential.user, {
            url: window.location.origin,
          });
        } catch {
          /* resend is available on the verification screen */
        }
        await updateProfile(userCredential.user, { displayName: nickname.trim() });
        setUser(auth.currentUser);
        setProfileVersion((version) => version + 1);
        return userCredential;
      }),
    signIn: (email, password) =>
      wrap(() => signInWithEmailAndPassword(auth, email, password)),
    signInWithGithub: () =>
      wrap(async () => {
        const provider = new GithubAuthProvider();
        provider.addScope('user:email');
        provider.setCustomParameters({ allow_signup: 'true' });
        const result = await signInWithPopup(auth, provider);
        setUser(result.user);
        setProfileVersion((version) => version + 1);
        return result;
      }),
    signInWithGoogle: () =>
      wrap(async () => {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        // Redirect (like GitHub): popup flow fails with auth/internal-error
        // under the site CSP/COOP headers; getRedirectResult handles return.
        await signInWithRedirect(auth, provider);
        return result;
      }),
    signInWithGithubRedirect: () =>
      wrap(async () => {
        const provider = new GithubAuthProvider();
        provider.addScope('user:email');
        provider.setCustomParameters({ allow_signup: 'true' });
        await signInWithRedirect(auth, provider);
      }),
    sendVerificationEmail: () =>
      wrap(async () => {
        if (auth.currentUser) {
          await sendEmailVerification(auth.currentUser, {
            url: window.location.origin,
          });
        }
      }),
    reloadUser: () =>
      wrap(async () => {
        if (auth.currentUser) {
          await auth.currentUser.reload();
          await auth.currentUser.getIdToken(true);
          setUser(auth.currentUser);
          setProfileVersion((version) => version + 1);
        }
      }),
    logOut: () =>
      wrap(async () => {
        const uid = auth.currentUser?.uid;
        await signOut(auth);
        // Do not leave this account's API key or emergency contacts in
        // browser storage for the next person on a shared device.
        try {
          localStorage.removeItem('psw_openrouter_key');
          localStorage.removeItem('psw_openrouter_model');
          localStorage.removeItem('psw_sync_key');
          localStorage.removeItem('psw_chat_provider');
          localStorage.removeItem('psw_keyless_model');
          if (uid) {
            localStorage.removeItem(`psw_emergency_contacts_${uid}`);
            localStorage.removeItem(`psw_trusted_contacts_${uid}`);
          }
        } catch {
          /* storage may be unavailable; sign-out already succeeded */
        }
      }),
    resetPassword: (email) => wrap(() => sendPasswordResetEmail(auth, email)),
    deleteAccount: (password) =>
      wrap(async () => {
        const current = auth.currentUser;
        if (!current) throw new Error('You are not signed in.');
        // Re-authenticate first: Firebase requires a recent login to delete.
        // Exact provider-id set (not substring matching).
        const providers = new Set(current.providerData.map((p) => p.providerId));
        if (providers.has('password')) {
          if (!current.email || !password) {
            throw new Error('Enter your password to confirm account deletion.');
          }
          await reauthenticateWithCredential(
            current,
            EmailAuthProvider.credential(current.email, password),
          );
        } else if (providers.has('github.com')) {
          await reauthenticateWithPopup(current, new GithubAuthProvider());
        } else if (providers.has('google.com')) {
          await reauthenticateWithPopup(current, new GoogleAuthProvider());
        }
        await deleteUser(current);
        setUser(null);
      }),
    updateNickname: (nickname) =>
      wrap(async () => {
        if (user) {
          await updateProfile(user, { displayName: nickname.trim() });
          await user.reload();
          setAuthError(null);
          setUser(auth.currentUser);
          setProfileVersion((version) => version + 1);
        }
      }),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
