// "ABOVE LEVEL" ONLY WHEN COURSE-LEVEL WORK HOLDS TOO (Q605).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { courseLevelHoldsToo } from '../../src/platform/mastery/aboveLevelRule.js';
import { buildStudentLearningProfile } from '../../src/platform/profile/studentLearningProfile.js';

// `[difficulty, right, answers]`: a finished answer each, over three standards and two kinds of work.
const profileOf = (...work) => buildStudentLearningProfile({
  evidenceEvents: work.flatMap(([difficulty, right, answers]) => Array.from({ length: answers }, (_, index) => ({
    alignmentKeys: [`A.${(index % 3) + 1}A`],
    source: { activityRole: index % 2 ? 'practice' : 'dol' },
    questionSnapshot: { difficultyBand: difficulty, dok: difficulty >= 4 ? 3 : difficulty === 3 ? 2 : 1 },
    performance: { isCorrect: index < right, status: 'finalized' },
  }))),
});
const both = (...work) => [profileOf(...work), courseLevelHoldsToo(profileOf(...work))].map((profile) => profile.instructionalBandLabel);

test('without the rule and with it: hard questions alone no longer read "Above Level"', () => {
  // 15 easy, 39 at course level, 7 hard, as one student of the made-up school has them.
  assert.deepEqual(both([2, 7, 15], [3, 12, 39], [4, 5, 7]), ['Above Level', 'Below Level']);
  // At 70% course-level work holds; one answer under, it does not.
  assert.deepEqual(both([3, 14, 20], [4, 6, 7]), ['Above Level', 'Above Level']);
  assert.deepEqual(both([3, 13, 20], [4, 6, 7]), ['Above Level', 'Below Level']);
  // Too few answers there to say: three, however they went, and none.
  assert.deepEqual(both([2, 6, 6], [3, 0, 3], [4, 6, 7]), ['Above Level', 'On Level']);
  assert.deepEqual(both([2, 6, 6], [3, 3, 4], [4, 6, 7]), ['Above Level', 'Above Level']);
  assert.deepEqual(both([4, 12, 12]), ['Above Level', 'On Level']);
});

test('"Below Level" is what the same course-level work reads today without the harder answers', () => {
  assert.equal(profileOf([2, 7, 15], [3, 12, 39]).instructionalBandLabel, 'Below Level');
});

test('no other level moves, and nothing else on the profile does', () => {
  for (const work of [[[3, 14, 20]], [[3, 5, 20]], [[2, 15, 15]], [[3, 2, 2]]]) {
    const profile = profileOf(...work);
    assert.equal(courseLevelHoldsToo(profile), profile);
  }
  const before = profileOf([3, 5, 20], [4, 6, 7]);
  const { instructionalBand, instructionalBandLabel, bandStability, ...rest } = courseLevelHoldsToo(before);
  for (const [name, value] of Object.entries(rest)) assert.equal(value, before[name], name);
  assert.equal(bandStability.band, instructionalBand);
  assert.equal(instructionalBandLabel, 'Below Level');
});

test('who asks it: the week My Math Path plans, and the explainer of that week', () => {
  const root = new URL('../../', import.meta.url);
  const asks = ['src', 'functions'].flatMap((directory) => readdirSync(new URL(directory, root), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(js|jsx|mjs|cjs)$/.test(entry.name) && !/node_modules|\/vendor\//.test(entry.parentPath))
    .map((entry) => `${entry.parentPath}/${entry.name}`)
    .filter((file) => readFileSync(file, 'utf8').includes('aboveLevelRule.js\''))
    .map((file) => file.slice(root.pathname.length)));
  assert.deepEqual(asks.sort(), ['src/components/teacher/WeeklyPathExplainer.jsx', 'src/platform/path/weeklyPathPlan.js']);
});
