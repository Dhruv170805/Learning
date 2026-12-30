import assert from 'node:assert/strict';
import {
  countFillerWords,
  countWords,
  estimateWpm,
  evaluateWritingTarget,
} from '../ielts';

assert.equal(countWords(''), 0);
assert.equal(countWords('   one   two\nthree  '), 3);

assert.equal(countFillerWords('Um, I actually think that, uh, it is like clear.'), 4);
assert.equal(countFillerWords('Clear, calm speech with no fillers.'), 0);

assert.equal(estimateWpm(120, 60), 120);
assert.equal(estimateWpm(0, 60), 0);
assert.equal(estimateWpm(100, 0), 0);

assert.deepEqual(evaluateWritingTarget(150, 150), {
  met: true,
  remaining: 0,
  progressPct: 100,
});

assert.deepEqual(evaluateWritingTarget(125, 250), {
  met: false,
  remaining: 125,
  progressPct: 50,
});

console.log('All IELTS helper tests passed!');
