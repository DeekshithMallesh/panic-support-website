/**
 * Cloud Firestore database handle.
 *
 * Kept separate from ./firebase.ts (app + Auth) so importing Auth for the
 * sign-in/guest first screen does not pull the Firestore SDK into the
 * entry chunk; this module is only reached from signed-in screens (#123).
 */
import { getFirestore } from 'firebase/firestore';
import { app } from './firebase';

/** Cloud Firestore database. */
export const db = getFirestore(app);
