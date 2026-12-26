// My Math Path calls a skill "Review" when no other reason fits, without looking at whether the student has
// worked on it. So its sentence, the swap's and the teacher's say nothing about recent work.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildStudentPathOptions } from '../../src/platform/path/studentPathOptions.js';
import { buildWeeklyPathPlan } from '../../src/platform/path/weeklyPathPlan.js';
import { attachWeeklyAlternatives } from '../../src/platform/path/weeklyPathChoice.js';
import { PURPOSE } from '../../src/platform/path/recommendationV2.js';

const now = Date.parse('2026-12-24T15:00:00Z');

test('a brand-new student is told of no recent work, in the week or in the swaps', () => {
  for (const courseId of ['algebra1', 'algebra2', 'grade8', 'grade7', 'grade6']) {
    const options = buildStudentPathOptions({ student: {}, assignments: [], courseId, nowValue: now });
    const week = buildWeeklyPathPlan({ options, courseId, sessions: 4, now });
    const sessions = attachWeeklyAlternatives({ sessions: week.sessions, considered: week.considered });
    const review = sessions.filter((session) => session.purpose === PURPOSE.RESPONSIVE_REVIEW);
    assert.ok(review.length, `${courseId}: the week has a skill no other reason fits`);
    review.forEach((session) => {
      assert.equal(session.studentExplanation, 'Extra practice with a skill from your course.');
      (session.alternatives || []).forEach((option) => assert.equal(option.swapReason, 'Another skill from your course.'));
    });
    assert.ok(!/recent work/i.test(JSON.stringify(sessions)), `${courseId}: nothing speaks of recent work`);
  }
});

test('some of those weeks do offer a swap, so its sentence was read', () => {
  const options = buildStudentPathOptions({ student: {}, assignments: [], courseId: 'algebra1', nowValue: now });
  const week = buildWeeklyPathPlan({ options, courseId: 'algebra1', sessions: 4, now });
  const sessions = attachWeeklyAlternatives({ sessions: week.sessions, considered: week.considered });
  assert.ok(sessions.some((session) => session.alternatives?.length));
});

test('the teacher reads the same reason about the student', () => {
  const view = readFileSync(new URL('../../src/components/teacher/StudentLearningProfileView.jsx', import.meta.url), 'utf8');
  assert.match(view, /responsiveReview: 'Extra practice with a skill from the course\.'/);
});
