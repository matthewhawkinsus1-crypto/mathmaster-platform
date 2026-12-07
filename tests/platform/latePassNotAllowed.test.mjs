// WHERE A LATE PASS IS NOT ALLOWED, SHOWN TO THE TEACHER AHEAD OF TIME
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 6).
//
// The list groups a class's assignments by the server's own refusals that are
// about the assignment: a test (never), a make-up (exempt by default), turned
// off by the teacher. The browser cannot import the server's two predicates
// (their module reads the database), so it has its own; they must say the
// same thing about every assignment, or the list would promise a student
// something the server refuses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LATE_PASS_INELIGIBLE, evaluateLatePassEligibility } from '../../functions/shared/latePass.mjs';
import { isTeamsMakeupAssignment, latePassIsAssessment } from '../../functions/shared/latePassStore.mjs';
import {
  NOT_ALLOWED_GROUP, isLatePassAssessment, latePassNotAllowed, teamsMakeupAssignmentIds,
} from '../../src/platform/rewards/latePassNotAllowed.js';
import { executableSource } from './helpers/sourceContract.mjs';

const lesson = (id, extra = {}) => ({
  id, title: `Lesson ${id}`,
  sections: [{ role: 'warmup', questions: [{ activityRole: 'warmup' }] }, { role: 'classwork', questions: [{ activityRole: 'classwork' }] }, { role: 'practice', questions: [] }],
  ...extra,
});
const ASSIGNMENTS = [
  lesson('plain'),
  lesson('quiz-section', { sections: [{ role: 'quiz', questions: [] }] }),
  lesson('test-question', { sections: [{ role: 'practice', questions: [{ activityRole: 'test' }] }] }),
  lesson('retest', { sections: [{ role: 'retest', questions: [] }] }),
  lesson('corrections-loose', { sections: [], questions: [{ activityRole: 'corrections' }] }),
  lesson('secure', { secure: true }),
  lesson('cycle', { gradingPurpose: 'test', sections: [{ role: 'review', questions: [] }, { role: 'test', questions: [] }] }),
  lesson('makeup-default'),
  lesson('makeup-allowed', { rewardPolicy: { latePassEligible: true } }),
  lesson('makeup-off', { rewardPolicy: { latePassEligible: false } }),
  lesson('off', { rewardPolicy: { latePassEligible: false, practicePassEligible: true } }),
  lesson('explicit-on', { rewardPolicy: { latePassEligible: true } }),
];
// The class's TEAMS make-up rules, in both stored shapes.
const SYNC_STATE = {
  makeupRules: { '15001/01|col-9': { options: [{ assignmentId: 'makeup-default', section: '' }, { assignmentId: 'makeup-allowed', section: 'practice' }], need: 1, cap: 70, effect: 'raise' } },
  makeups: { '15001/01|col-4': { assignmentId: 'makeup-off', title: 'Make-up' } },
};

test('the browser\'s two predicates say what the server\'s say, for every assignment', () => {
  const ids = teamsMakeupAssignmentIds(SYNC_STATE);
  for (const assignment of ASSIGNMENTS) {
    for (const secureMode of [false, true]) {
      assert.equal(isLatePassAssessment(assignment, { secureMode }), latePassIsAssessment(assignment, { secureMode }), `${assignment.id} test? (secure ${secureMode})`);
    }
    assert.equal(ids.has(assignment.id), isTeamsMakeupAssignment(SYNC_STATE, assignment.id), `${assignment.id} make-up?`);
  }
  assert.deepEqual([...ids].sort(), ['makeup-allowed', 'makeup-default', 'makeup-off']);
  assert.deepEqual([...teamsMakeupAssignmentIds(null)], []);
  assert.equal(isLatePassAssessment(null), false);
});

test('each listed assignment is one the server refuses, with that group\'s reason; each unlisted one is not refused for the assignment', () => {
  const makeupIds = teamsMakeupAssignmentIds(SYNC_STATE);
  const view = latePassNotAllowed({ assignments: ASSIGNMENTS, makeupIds });
  const listed = new Map(view.groups.flatMap((group) => group.items.map((item) => [item.assignmentId, group.code])));
  const ABOUT_THE_ASSIGNMENT = [LATE_PASS_INELIGIBLE.TEST, LATE_PASS_INELIGIBLE.MAKEUP, LATE_PASS_INELIGIBLE.POLICY_DISABLED];
  for (const assignment of ASSIGNMENTS) {
    // A student for whom nothing else stands in the way: closed yesterday, a pass in hand.
    const now = Date.parse('2026-12-09T18:00:00Z');
    const answer = evaluateLatePassEligibility({
      assignedToClass: true, assignment, isAssessment: latePassIsAssessment(assignment), isMakeup: isTeamsMakeupAssignment(SYNC_STATE, assignment.id),
      classDueAtMs: now - 86_400_000, finalCloseAtMs: now - 86_400_000, passesHeld: 1, passExpiresAtMs: now + 5 * 86_400_000, nowMs: now,
      sections: [{ role: 'classwork', manuallyClosed: false, complete: false }],
    });
    if (listed.has(assignment.id)) assert.equal(answer.code, listed.get(assignment.id), `${assignment.id} is listed under the server's own reason`);
    else assert.ok(!ABOUT_THE_ASSIGNMENT.includes(answer.code), `${assignment.id} is not listed, and the server does not refuse it for what it is (${answer.code || 'eligible'})`);
  }
});

test('three groups, by rule; an empty group is left out; the count adds up', () => {
  const view = latePassNotAllowed({ assignments: ASSIGNMENTS, makeupIds: teamsMakeupAssignmentIds(SYNC_STATE), refusedByAssignment: { off: 3 } });
  const ids = (group) => view.groups.find((entry) => entry.id === group)?.items.map((item) => item.assignmentId);
  assert.deepEqual(view.groups.map((group) => group.id), [NOT_ALLOWED_GROUP.TEST, NOT_ALLOWED_GROUP.MAKEUP, NOT_ALLOWED_GROUP.OFF]);
  assert.deepEqual(ids(NOT_ALLOWED_GROUP.TEST), ['corrections-loose', 'cycle', 'quiz-section', 'retest', 'secure', 'test-question']);
  assert.deepEqual(ids(NOT_ALLOWED_GROUP.MAKEUP), ['makeup-default'], 'a make-up with no choice stored');
  assert.deepEqual(ids(NOT_ALLOWED_GROUP.OFF), ['makeup-off', 'off'], 'the teacher\'s own "off", on a make-up too');
  assert.equal(view.total, 9);
  assert.equal(view.groups[0].change, null, 'a test cannot be changed');
  assert.equal(view.groups[1].change, 'allow');
  assert.equal(view.groups[2].items.find((item) => item.assignmentId === 'off').refused, 3);
  assert.equal(view.classOff, false);
  assert.equal(view.makeupsKnown, true);

  const none = latePassNotAllowed({ assignments: [lesson('a'), lesson('b')], makeupIds: new Set() });
  assert.deepEqual(none.groups, []);
  assert.equal(none.total, 0);
});

test('make-up rules that could not be read are said to be unknown, not "no make-ups"; a class with passes off says so', () => {
  const unknown = latePassNotAllowed({ assignments: ASSIGNMENTS, makeupIds: null, classPolicy: { enabled: false } });
  assert.equal(unknown.makeupsKnown, false);
  assert.equal(unknown.groups.some((group) => group.id === NOT_ALLOWED_GROUP.MAKEUP), false);
  assert.equal(unknown.classOff, true);
  assert.equal(latePassNotAllowed({ classPolicy: null }).classOff, false, 'no saved settings: the default is on');
  // A secure assignment the caller knows about is a test.
  const secure = latePassNotAllowed({ assignments: [lesson('s')], makeupIds: new Set(), secureModeOf: () => true });
  assert.deepEqual(secure.groups.map((group) => group.id), [NOT_ALLOWED_GROUP.TEST]);
});

test('the page writes nothing: it reads, and "Change" opens the assignment\'s own setup', () => {
  const page = executableSource(readFileSync(new URL('../../src/components/teacher/next/PointsAndPasses.jsx', import.meta.url), 'utf8'));
  assert.doesNotMatch(page, /setLatePassClassPolicy|setTeamsSync|updateDoc|setDoc|addDoc|deleteDoc/);
  assert.match(page, /onClick=\{\(\) => onChangeAssignment\(assignment\)\}/);
  // The rewards and pass controls are the class page's own components, handed in.
  assert.match(page, /const \{ ClassRewardRequestsPanel, ClassRewardCatalogEditor, PracticePassLimitSetting, LatePassClassSettings, LatePassClassLine \} = parts;/);
  const workspace = executableSource(readFileSync(new URL('../../src/app/teacher/TeacherWorkspace.jsx', import.meta.url), 'utf8'));
  assert.match(workspace, /\{teacherTab === 'rewards' && \(\s*<PointsAndPasses\b/);
  assert.match(workspace, /onChangeAssignment=\{beginEditAssignmentSetup\}/);
});
