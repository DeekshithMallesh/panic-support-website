import { describe, expect, it } from 'vitest';
import { LEARNING_RESOURCES } from './learning';
import { MOTIVATIONAL_WEB_NOTES, SHEIKH_WEB_NOTES } from './webNotes';

describe('curated learning resources', () => {
  it('every resource has a Bangla summary matching the English one (#129)', () => {
    for (const r of LEARNING_RESOURCES) {
      expect(r.summaryBn.length, r.id).toBe(r.summary.length);
      for (const p of r.summaryBn) {
        // Bengali script block, and not a copy of the English text.
        expect(p, r.id).toMatch(/[\u0980-\u09FF]/);
        expect(r.summary).not.toContain(p);
      }
    }
  });

  it('every resource links to an https official source', () => {
    for (const r of LEARNING_RESOURCES) {
      expect(r.sourceUrl, r.id).toMatch(/^https:\/\//);
      expect(r.sourceChecked, r.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe('web-sourced notes (#128)', () => {
  it('every note is a labelled summary with an https source link', () => {
    for (const note of [...SHEIKH_WEB_NOTES, ...MOTIVATIONAL_WEB_NOTES]) {
      expect(note.summary, note.id).toMatch(/^Summary/);
      expect(note.sourceUrl, note.id).toMatch(/^https:\/\//);
      expect(note.sourceName.length, note.id).toBeGreaterThan(0);
    }
  });

  it('sheikh and motivational notes stay separate', () => {
    const sheikhIds = new Set(SHEIKH_WEB_NOTES.map((n) => n.id));
    for (const note of MOTIVATIONAL_WEB_NOTES) {
      expect(sheikhIds.has(note.id)).toBe(false);
    }
  });
});
