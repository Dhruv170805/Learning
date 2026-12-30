import assert from 'node:assert/strict';
import {
  countFillerWords,
  countWords,
  estimateWpm,
  evaluateWritingTarget,
  scoreQuiz,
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

assert.deepEqual(
  scoreQuiz(
    [
      { id: 'q1', question: 'Q1', options: ['a', 'b'], correctIndex: 1, explanation: '' },
      { id: 'q2', question: 'Q2', options: ['a', 'b'], correctIndex: 0, explanation: '' },
    ],
    { q1: 1, q2: 1 }
  ),
  { correct: 1, total: 2, pct: 50 }
);

console.log('All IELTS helper tests passed!');
