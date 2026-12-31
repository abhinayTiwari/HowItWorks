import { describe, expect, it } from 'vitest';
import { lessons, searchLessons } from '../src/content/lessons';
import { lessonSchema } from '../src/content/schema';
import { defaultPreferences, preferencesSchema } from '../src/storage/preferences';

describe('lesson registry and discovery', () => {
  it('validates complete lessons and internal relationships', () => {
    const ids = lessons.map(l => l.id);
    expect(new Set(ids).size).toBe(lessons.length);
    for (const lesson of lessons) {
      expect(lessonSchema.safeParse(lesson).success).toBe(true);
      expect(lesson.related.every(id => ids.includes(id) && id !== lesson.id)).toBe(true);
      expect(lesson.steps.every(s => s.focus === 'overview' || lesson.components.some(c => c.id === s.focus))).toBe(true);
    }
  });
  it('matches everyday questions and filters without remote search', () => {
    expect(searchLessons('Why is my fridge hot?')[0].id).toBe('refrigerator');
    expect(searchLessons('toilet', 'Electricity')).toEqual([]);
    expect(searchLessons('', 'All subjects', 'Bathroom').map(l => l.id)).toEqual(['toilet']);
    expect(searchLessons('orbital spacecraft')).toEqual([]);
  });
});
describe('progress import validation', () => {
  it('round-trips the current storage version', () => {
    expect(preferencesSchema.parse(JSON.parse(JSON.stringify(defaultPreferences)))).toEqual(defaultPreferences);
  });
  it('rejects unsupported versions and out-of-range lesson positions', () => {
    expect(preferencesSchema.safeParse({ ...defaultPreferences, version: 99 }).success).toBe(false);
    expect(preferencesSchema.safeParse({ ...defaultPreferences, progress: { refrigerator: { step: 800, completed: false, answers: {}, updated: 'today' } } }).success).toBe(false);
    expect(preferencesSchema.safeParse({ ...defaultPreferences, bookmarks: ['unknown'] }).success).toBe(false);
  });
});
