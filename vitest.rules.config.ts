import { defineConfig } from 'vitest/config';

/**
 * Firestore rules tests only (#158). Run via `npm run test:rules`, which
 * wraps this in the Firestore emulator. Kept separate from vite.config.ts
 * so the default jsdom unit suite never needs an emulator or Java.
 */
export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/firestore-rules.ts'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
