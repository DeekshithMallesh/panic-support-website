/**
 * Firestore security rules tests (#158).
 *
 * Run with `npm run test:rules`, which starts the Firestore emulator
 * (demo project only — no production data or real credentials) and runs
 * this file under vitest.rules.config.ts. The filename deliberately does
 * not match Vitest's default *.test.* pattern, so `npm test` (jsdom unit
 * tests) never tries to run these without an emulator.
 *
 * Coverage: signed-out, owner, another user, anonymous-auth, unknown
 * collections/paths, oversized documents, and invalid field shapes for
 * every private collection/path in firestore.rules, plus adminUsers and
 * siteContent.
 */
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let testEnv: RulesTestEnvironment;

const ALICE = 'alice';
const BOB = 'bob';

/** Collections firestore.rules currently allows under users/{uid}/. */
const KNOWN_COLLECTIONS = [
  'thoughtRecords',
  'episodes',
  'reflections',
  'practiceSessions',
  'favorites',
  'faithNotes',
  'chatMessages',
  'plans',
  'copingCards',
  'moodLogs',
  'sleepLogs',
  'settings',
  'exposureSteps',
] as const;

/** A minimal valid document for a collection (fixed-shape docs differ). */
function validDoc(col: string): Record<string, unknown> {
  if (col === 'plans') {
    return { title: 'Safety plan', body: 'Call a friend.', updatedAt: 1 };
  }
  if (col === 'copingCards') {
    return { title: 'Card', steps: 'Breathe.', updatedAt: 1 };
  }
  return { text: 'hello', createdAt: 1 };
}

function validDocId(col: string): string {
  if (col === 'plans') return 'safety-plan';
  if (col === 'copingCards') return 'default';
  return 'doc1';
}

const userDoc = (db: Firestore, uid: string, col: string, id: string) =>
  doc(db, 'users', uid, col, id);

/**
 * rules-unit-testing contexts expose a compat Firestore handle; the
 * modular SDK functions accept it at runtime, but their types do not
 * line up, so cast in one place.
 */
function dbOf(ctx: { firestore: () => unknown }): Firestore {
  return ctx.firestore() as Firestore;
}

/** Verified email/password user context (rules require verification). */
function verifiedDb(uid: string): Firestore {
  return dbOf(
    testEnv.authenticatedContext(uid, {
      email: `${uid}@example.com`,
      email_verified: true,
      firebase: { sign_in_provider: 'password' },
    }),
  );
}

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'demo-panic-support',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

describe('users/{uid}/{collection}/{document}', () => {
  it('owner can create, read, update, list and delete in every known collection', async () => {
    const db = verifiedDb(ALICE);
    for (const col of KNOWN_COLLECTIONS) {
      const ref = userDoc(db, ALICE, col, validDocId(col));
      await assertSucceeds(setDoc(ref, validDoc(col)));
      await assertSucceeds(getDoc(ref));
      await assertSucceeds(getDocs(collection(db, 'users', ALICE, col)));
      await assertSucceeds(setDoc(ref, validDoc(col)));
      await assertSucceeds(deleteDoc(ref));
    }
  });

  it('signed-out users cannot read or write private data', async () => {
    const aliceDb = verifiedDb(ALICE);
    const ref = userDoc(aliceDb, ALICE, 'episodes', 'doc1');
    await assertSucceeds(setDoc(ref, validDoc('episodes')));

    const anonDb = dbOf(testEnv.unauthenticatedContext());
    await assertFails(getDoc(userDoc(anonDb, ALICE, 'episodes', 'doc1')));
    await assertFails(
      setDoc(userDoc(anonDb, ALICE, 'episodes', 'doc2'), validDoc('episodes')),
    );
    await assertFails(deleteDoc(userDoc(anonDb, ALICE, 'episodes', 'doc1')));
  });

  it("another signed-in user cannot read, write or delete someone else's data", async () => {
    const aliceDb = verifiedDb(ALICE);
    await assertSucceeds(
      setDoc(userDoc(aliceDb, ALICE, 'thoughtRecords', 'doc1'), validDoc('thoughtRecords')),
    );

    const bobDb = verifiedDb(BOB);
    await assertFails(getDoc(userDoc(bobDb, ALICE, 'thoughtRecords', 'doc1')));
    await assertFails(
      getDocs(collection(bobDb, 'users', ALICE, 'thoughtRecords')),
    );
    await assertFails(
      setDoc(userDoc(bobDb, ALICE, 'thoughtRecords', 'doc2'), validDoc('thoughtRecords')),
    );
    await assertFails(
      updateDoc(userDoc(bobDb, ALICE, 'thoughtRecords', 'doc1'), { text: 'x' }),
    );
    await assertFails(deleteDoc(userDoc(bobDb, ALICE, 'thoughtRecords', 'doc1')));
  });

  it('anonymous-auth and unverified email users cannot reach synced data', async () => {
    const anonDb = dbOf(
      testEnv.authenticatedContext(ALICE, { provider_id: 'anonymous' }),
    );
    await assertFails(
      setDoc(userDoc(anonDb, ALICE, 'moodLogs', 'doc1'), validDoc('moodLogs')),
    );

    const unverifiedDb = dbOf(
      testEnv.authenticatedContext(ALICE, {
        email: 'alice@example.com',
        email_verified: false,
        firebase: { sign_in_provider: 'password' },
      }),
    );
    await assertFails(
      setDoc(
        userDoc(unverifiedDb, ALICE, 'moodLogs', 'doc1'),
        validDoc('moodLogs'),
      ),
    );
    await assertFails(getDoc(userDoc(unverifiedDb, ALICE, 'moodLogs', 'doc1')));
  });

  it('github sign-in users can reach their own tree without verified email', async () => {
    const githubDb = dbOf(
      testEnv.authenticatedContext(ALICE, {
        email_verified: false,
        firebase: {
          sign_in_provider: 'github.com',
          identities: { 'github.com': ['12345'] },
        },
      }),
    );
    await assertSucceeds(
      setDoc(userDoc(githubDb, ALICE, 'moodLogs', 'doc1'), validDoc('moodLogs')),
    );
    await assertSucceeds(getDoc(userDoc(githubDb, ALICE, 'moodLogs', 'doc1')));
  });

  it('unknown collections and unknown paths are denied even for the owner', async () => {
    const db = verifiedDb(ALICE);
    await assertFails(
      setDoc(userDoc(db, ALICE, 'notACollection', 'doc1'), { text: 'x' }),
    );
    await assertFails(getDoc(userDoc(db, ALICE, 'notACollection', 'doc1')));
    await assertFails(setDoc(doc(db, 'users', ALICE), { text: 'x' }));
    await assertFails(setDoc(doc(db, 'randomTopLevel', 'doc1'), { text: 'x' }));
    await assertFails(
      setDoc(doc(db, 'users', ALICE, 'episodes', 'doc1', 'nested', 'deep'), {
        text: 'x',
      }),
    );
  });

  it('oversized documents and too many fields are denied', async () => {
    const db = verifiedDb(ALICE);
    await assertFails(
      setDoc(userDoc(db, ALICE, 'episodes', 'big'), {
        text: 'x'.repeat(300_000),
        createdAt: 1,
      }),
    );
    await assertFails(
      setDoc(userDoc(db, ALICE, 'chatMessages', 'big'), {
        role: 'user',
        content: 'x'.repeat(300_000),
        createdAt: 1,
      }),
    );
    await assertFails(
      setDoc(userDoc(db, ALICE, 'episodes', 'listy'), {
        symptoms: Array.from({ length: 101 }, (_, i) => `s${i}`),
        createdAt: 1,
      }),
    );
    const manyFields: Record<string, unknown> = { createdAt: 1 };
    for (let i = 0; i < 45; i += 1) manyFields[`field${i}`] = i;
    await assertFails(
      setDoc(userDoc(db, ALICE, 'episodes', 'wide'), manyFields),
    );
  });

  it('invalid createdAt shapes are denied', async () => {
    const db = verifiedDb(ALICE);
    await assertFails(
      setDoc(userDoc(db, ALICE, 'episodes', 'a'), { createdAt: 'yesterday' }),
    );
    await assertFails(
      setDoc(userDoc(db, ALICE, 'episodes', 'b'), { createdAt: 0 }),
    );
    await assertFails(
      setDoc(userDoc(db, ALICE, 'episodes', 'c'), { createdAt: -5 }),
    );
  });

  it('fixed-shape documents (safety plan, coping card) are validated', async () => {
    const db = verifiedDb(ALICE);
    // Wrong document id, extra field, oversized title, missing field.
    await assertFails(
      setDoc(userDoc(db, ALICE, 'plans', 'other-plan'), validDoc('plans')),
    );
    await assertFails(
      setDoc(userDoc(db, ALICE, 'plans', 'safety-plan'), {
        ...validDoc('plans'),
        extra: true,
      }),
    );
    await assertFails(
      setDoc(userDoc(db, ALICE, 'copingCards', 'default'), {
        title: 'x'.repeat(201),
        steps: 'Breathe.',
        updatedAt: 1,
      }),
    );
    await assertFails(
      setDoc(userDoc(db, ALICE, 'copingCards', 'default'), {
        title: 'Card',
        updatedAt: 1,
      }),
    );
  });

  it('settings documents are validated (openrouter, trustedContacts)', async () => {
    const db = verifiedDb(ALICE);
    await assertSucceeds(
      setDoc(userDoc(db, ALICE, 'settings', 'openrouter'), {
        key: 'test-key',
        model: 'test-model',
        updatedAt: 1,
      }),
    );
    await assertFails(
      setDoc(userDoc(db, ALICE, 'settings', 'openrouter'), {
        key: 'x'.repeat(501),
        model: 'm',
        updatedAt: 1,
      }),
    );
    await assertFails(
      setDoc(userDoc(db, ALICE, 'settings', 'trustedContacts'), {
        contacts: 'not-a-list',
        updatedAt: 1,
      }),
    );
    const tooManySettings: Record<string, unknown> = {};
    for (let i = 0; i < 25; i += 1) tooManySettings[`k${i}`] = i;
    await assertFails(
      setDoc(userDoc(db, ALICE, 'settings', 'misc'), tooManySettings),
    );
  });
});

function adminSummary(uid: string): Record<string, unknown> {
  return {
    uid,
    displayName: 'Alice',
    email: 'alice@example.com',
    provider: 'password',
    createdAt: 1,
    lastActiveAt: 2,
    stats: {
      episodes: 0,
      thoughtRecords: 0,
      practiceSessions: 0,
      moodLogs: 0,
      sleepLogs: 0,
      faithNotes: 0,
      reflections: 0,
    },
  };
}

describe('adminUsers/{uid}', () => {
  it('owner can write a valid summary; others cannot read it', async () => {
    const aliceDb = verifiedDb(ALICE);
    await assertSucceeds(setDoc(doc(aliceDb, 'adminUsers', ALICE), adminSummary(ALICE)));
    await assertSucceeds(getDoc(doc(aliceDb, 'adminUsers', ALICE)));

    const bobDb = verifiedDb(BOB);
    await assertFails(getDoc(doc(bobDb, 'adminUsers', ALICE)));
    await assertFails(setDoc(doc(bobDb, 'adminUsers', ALICE), adminSummary(ALICE)));

    const anonDb = dbOf(testEnv.unauthenticatedContext());
    await assertFails(getDoc(doc(anonDb, 'adminUsers', ALICE)));
  });

  it('invalid summaries are denied (uid mismatch, bad stats, extra field)', async () => {
    const aliceDb = verifiedDb(ALICE);
    await assertFails(
      setDoc(doc(aliceDb, 'adminUsers', ALICE), adminSummary(BOB)),
    );
    const badStats = adminSummary(ALICE);
    (badStats.stats as Record<string, unknown>).episodes = -1;
    await assertFails(setDoc(doc(aliceDb, 'adminUsers', ALICE), badStats));
    await assertFails(
      setDoc(doc(aliceDb, 'adminUsers', ALICE), {
        ...adminSummary(ALICE),
        role: 'admin',
      }),
    );
  });

  it('verified-email admin can read summaries; unverified cannot', async () => {
    const aliceDb = verifiedDb(ALICE);
    await assertSucceeds(setDoc(doc(aliceDb, 'adminUsers', ALICE), adminSummary(ALICE)));

    const adminDb = dbOf(
      testEnv.authenticatedContext('admin', {
        email: 'hasan.tng33@gmail.com',
        email_verified: true,
      }),
    );
    await assertSucceeds(getDoc(doc(adminDb, 'adminUsers', ALICE)));

    const unverifiedDb = dbOf(
      testEnv.authenticatedContext('mallory', {
        email: 'hasan.tng33@gmail.com',
        email_verified: false,
      }),
    );
    await assertFails(getDoc(doc(unverifiedDb, 'adminUsers', ALICE)));
  });
});

function siteContent(uid: string): Record<string, unknown> {
  return {
    section: 'general',
    title: 'Note',
    subtitle: '',
    body: 'Body text.',
    reference: '',
    sourceUrl: 'https://example.com/source',
    published: true,
    createdAt: 1,
    updatedAt: 2,
    updatedBy: uid,
  };
}

describe('siteContent/{id}', () => {
  it('verified signed-in users can read; signed-out cannot', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(dbOf(ctx), 'siteContent', 'note1'), siteContent('seed'));
    });
    const aliceDb = verifiedDb(ALICE);
    await assertSucceeds(getDoc(doc(aliceDb, 'siteContent', 'note1')));
    const anonDb = dbOf(testEnv.unauthenticatedContext());
    await assertFails(getDoc(doc(anonDb, 'siteContent', 'note1')));
  });

  it('non-admins cannot write site content, even with a valid shape', async () => {
    const aliceDb = verifiedDb(ALICE);
    await assertFails(
      setDoc(doc(aliceDb, 'siteContent', 'note1'), siteContent(ALICE)),
    );
  });

  it('github-owner admin can write valid content; invalid shapes denied', async () => {
    const adminDb = dbOf(
      testEnv.authenticatedContext('admin', {
        firebase: {
          sign_in_provider: 'github.com',
          identities: { 'github.com': ['155909255'] },
        },
      }),
    );
    await assertSucceeds(
      setDoc(doc(adminDb, 'siteContent', 'note1'), siteContent('admin')),
    );
    await assertFails(
      setDoc(doc(adminDb, 'siteContent', 'note2'), {
        ...siteContent('admin'),
        section: 'not-a-section',
      }),
    );
    await assertFails(
      setDoc(doc(adminDb, 'siteContent', 'note3'), {
        ...siteContent('admin'),
        sourceUrl: 'javascript:alert(1)',
      }),
    );
    await assertFails(
      setDoc(doc(adminDb, 'siteContent', 'note4'), siteContent(ALICE)),
    );
    await assertSucceeds(deleteDoc(doc(adminDb, 'siteContent', 'note1')));
  });
});
