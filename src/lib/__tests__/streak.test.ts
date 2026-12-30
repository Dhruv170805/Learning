import assert from 'node:assert/strict';
import { computeStreak, isWeekendDate } from '../../services/state.service';

// Weekend detection (2026-12-26 is Saturday, 2026-12-27 is Sunday, 2026-12-28 is Monday)
assert.equal(isWeekendDate('2026-12-26'), true);
assert.equal(isWeekendDate('2026-12-27'), true);
assert.equal(isWeekendDate('2026-12-28'), false);

// Daily mode: weekend gap breaks streak
assert.equal(
  computeStreak(['2026-12-24', '2026-12-25', '2026-12-28'], '2026-12-28', {
    skipWeekends: false,
  }),
  1
);

// Weekly (5d) mode: Fri + Thu + Mon stays connected across Sat/Sun rest days
assert.equal(
  computeStreak(['2026-12-24', '2026-12-25', '2026-12-28'], '2026-12-28', {
    skipWeekends: true,
  }),
  3
);

// Empty activity returns 0 in both modes
assert.equal(computeStreak([], '2026-12-28', { skipWeekends: false }), 0);
assert.equal(computeStreak([], '2026-12-28', { skipWeekends: true }), 0);

// Checking on Sunday after a Friday session preserves streak in weekly mode
assert.equal(
  computeStreak(['2026-12-24', '2026-12-25'], '2026-12-27', {
    skipWeekends: true,
  }),
  2
);

console.log('All streak & weekly plan tests passed!');
