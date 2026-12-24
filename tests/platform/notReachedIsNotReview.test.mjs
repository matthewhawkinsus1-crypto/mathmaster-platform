// The week calls a skill "Review" when no other reason fits. One the class has not reached is "Extra practice" (Q451).
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStudentPathOptions } from '../../src/platform/path/studentPathOptions.js';
import { buildWeeklyPathPlan } from '../../src/platform/path/weeklyPathPlan.js';
import { attachWeeklyAlternatives, chooseWeeklyAlternative } from '../../src/platform/path/weeklyPathChoice.js';
import { weeklySessionLaunchOptions } from '../../src/platform/path/pathSessionLaunch.js';
import { PURPOSE } from '../../src/platform/path/recommendationV2.js';

const weekOf = (courseId, day) => {
  const now = Date.parse(`${day}T15:00:00Z`);
  const options = buildStudentPathOptions({ student: {}, assignments: [], courseId, nowValue: now });
  const plan = buildWeeklyPathPlan({ options, courseId, sessions: 4, now });
  const timing = Object.fromEntries(Object.values(options).flat().filter((row) => row?.skillId).map((row) => [row.skillId, row.curriculumTiming]));
  return { plan, timing };
};

test('the label follows whether the class has reached the skill, and nothing else moves', () => {
  const seen = new Set();
  for (const [courseId, day] of [['algebra1', '2026-08-20'], ['algebra1', '2026-09-15'], ['algebra1', '2026-12-24'], ['algebra2', '2026-09-15'], ['grade8', '2026-09-15']]) {
    const { plan, timing } = weekOf(courseId, day);
    plan.considered.filter((entry) => entry.purpose === PURPOSE.RESPONSIVE_REVIEW).forEach((entry) => {
      const label = timing[entry.skillId] === 'ahead' ? 'Extra practice' : 'Review';
      assert.equal(entry.purposeLabel, label, `${courseId} ${day} ${entry.teksCode}`);
      seen.add(label);
    });
    plan.considered.filter((entry) => entry.purpose === PURPOSE.CURRENT_LEARNING).forEach((entry) => assert.equal(entry.purposeLabel, 'Current learning'));
  }
  assert.deepEqual([...seen].sort(), ['Extra practice', 'Review']);
});

test('a swap brings its own label, and the practice opens under the label on its card', () => {
  const session = {
    skillId: 'teks:A.2A', teksCode: 'A.2A', slot: 3, weeklySlotKey: 'k', purpose: PURPOSE.RESPONSIVE_REVIEW, purposeLabel: 'Review',
    alternatives: [{ skillId: 'teks:A.9A', teksCode: 'A.9A', purposeLabel: 'Extra practice' }, { skillId: 'teks:A.3A', teksCode: 'A.3A' }],
  };
  const swapped = chooseWeeklyAlternative(session, 'teks:A.9A');
  assert.equal(swapped.purposeLabel, 'Extra practice');
  assert.equal(weeklySessionLaunchOptions(swapped).weeklyLabel, 'Extra practice');
  assert.equal(weeklySessionLaunchOptions(swapped).weeklyPurpose, PURPOSE.RESPONSIVE_REVIEW);
  assert.equal(chooseWeeklyAlternative(session, 'teks:A.3A').purposeLabel, 'Review', 'an option with no label keeps the slot\'s');
});

test('a planned swap across the two carries the right label', () => {
  const { plan, timing } = weekOf('algebra1', '2026-12-24');
  attachWeeklyAlternatives({ sessions: plan.sessions, considered: plan.considered }).forEach((session) => (session.alternatives || []).forEach((option) => {
    if (option.purpose === PURPOSE.RESPONSIVE_REVIEW) assert.equal(option.purposeLabel, timing[option.skillId] === 'ahead' ? 'Extra practice' : 'Review');
  }));
});
