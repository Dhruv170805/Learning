import assert from 'node:assert/strict';
import { calculateNextSrs } from '../srs';
import { LogUpdateSchema, RemindersSchema } from '../schemas';

const now = new Date('2026-12-30T12:00:00.000Z');

// 1. First successful recall -> 1 day interval
const first = calculateNextSrs({ easeFactor: 2.5, intervalDays: 0, repetitions: 0 }, 4, now);
assert.equal(first.repetitions, 1);
assert.equal(first.intervalDays, 1);
assert.equal(first.nextReviewAt, '2026-12-31T12:00:00.000Z');

// 2. Second successful recall -> 6 days interval
const second = calculateNextSrs(first, 5, now);
assert.equal(second.repetitions, 2);
assert.equal(second.intervalDays, 6);

// 3. Lapse (quality < 3) resets repetitions to 0 and interval to 1
const lapse = calculateNextSrs(second, 2, now);
assert.equal(lapse.repetitions, 0);
assert.equal(lapse.intervalDays, 1);

// 4. Schema validation checks
assert.equal(
  RemindersSchema.safeParse({
    en: '08:30',
    fr: '13:00',
    de: '19:30',
    notificationsEnabled: true,
    dailyTargetMinutes: 20,
  }).success,
  true
);

assert.equal(
  LogUpdateSchema.safeParse({
    date: '2026-12-30',
    lang: 'fr',
    addSeconds: 300,
    speakingDone: true,
  }).success,
  true
);

console.log('All SRS and schema tests passed!');
