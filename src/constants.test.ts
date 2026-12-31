import { describe, it, expect } from 'vitest';
import { BIBLE_CHAPTER_COUNTS, DAILY_SCHEDULE_2026, DAILY_SCHEDULE_2027, DEFAULT_DAILY_SCHEDULE } from './constants';
import { getDayPlan } from './utils/schedule-parser';

describe.each([[2026, DAILY_SCHEDULE_2026], [2027, DAILY_SCHEDULE_2027]])('%i daily schedule', (year, schedule) => {
  const json = JSON.stringify(schedule);
  const items = Object.keys(schedule).flatMap(k => getDayPlan(k, json));

  it('has a parseable plan for every day of the year', () => {
    const days: string[] = [];
    for (const d = new Date(Date.UTC(year, 0, 1)); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
      days.push(d.toISOString().slice(0, 10));
    }
    expect(Object.keys(schedule)).toEqual(days);
    expect(days.filter(k => getDayPlan(k, json).length === 0)).toEqual([]);
  });

  it('covers every chapter of the Bible, and no chapter that does not exist', () => {
    const read = new Set(items.map(i => `${i.book} ${i.chapter}`));
    const all = Object.entries(BIBLE_CHAPTER_COUNTS)
      .flatMap(([book, n]) => Array.from({ length: n }, (_, i) => `${book} ${i + 1}`));
    expect([...read].sort()).toEqual(all.sort());
  });

  it('reads each chapter outside Psalms and Proverbs exactly once', () => {
    const ids = items.filter(i => i.book !== 'Ps' && i.book !== 'Pr').map(i => `${i.book} ${i.chapter}`);
    expect(ids.length).toBe(new Set(ids).size);
  });
});

it('ships both years in the default schedule', () => {
  expect(Object.keys(DEFAULT_DAILY_SCHEDULE)).toHaveLength(730);
});
