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
import { createRequire } from 'node:module';
import { decideLatePassUse, isTeamsMakeupAssignment, latePassInCurrentMarkingPeriod, latePassIsAssessment, teamsCurrentPeriodStart } from '../../functions/shared/latePassStore.mjs';
import { manualSectionCloseAt } from '../../functions/shared/sectionDeadline.mjs';
import {
  NOT_ALLOWED_GROUP, READ, inLatePassMarkingPeriod, isLatePassAssessment, latePassAssignmentRefusal, latePassListAssignments, latePassListStatus, latePassNotAllowed,
  latePassNotAllowedView, latePassSectionFacts, teamsMakeupAssignmentIds, teamsPeriodStartKey,
} from '../../src/platform/rewards/latePassNotAllowed.js';
import { createVisitReads } from '../../src/platform/gradeTransfer/visitReads.js';
import * as visitReadsModule from '../../src/platform/gradeTransfer/visitReads.js';
import * as notAllowedModule from '../../src/platform/rewards/latePassNotAllowed.js';
import { TEACHER_TABS } from '../../src/app/routes/appUrl.js';
import { NEW_VIEW_ONLY_TEACHER_TABS } from '../../src/app/teacher/useNewTeacherView.js';
import { TEACHER_PLACES } from '../../src/platform/teacher/nextView/teacherPlaces.js';
import { executableSource } from './helpers/sourceContract.mjs';

const { runtimeIncludedQuestionIndicesForSection, runtimeQuestionsFromAssignment } = createRequire(import.meta.url)('../../functions/lib/assignmentRuntime.js');
const NOW = Date.parse('2026-12-09T18:00:00Z');
// FIXED INPUTS (re-review, finding 15). The marking period these tests are about began on this day, and each
// test says so itself: handed in as `periodStartKey`, or read from the class's TEAMS marking periods
// (PERIOD_TEAMS). Left out, the model falls back to LATE_PASS_FALLBACK_PERIOD_START, which moves forward
// when marking period 4 begins: every lesson here would then be "from an earlier marking period".
const PERIOD_START = '2026-11-02';
const PERIOD_TEAMS = { teamsColumns: { '15001/01': { markingPeriods: [{ start: '2026-08-12' }, { start: PERIOD_START }] } } };
const notAllowed = (input) => latePassNotAllowed({ periodStartKey: PERIOD_START, nowMs: NOW, ...input });

// A lesson as stored: schema 5, due last week (so it is closed), in the current marking period.
const lesson = (id, extra = {}) => ({
  id, title: `Lesson ${id}`, schemaVersion: 5, dueDate: '2026-12-02',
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
  const view = notAllowed({ assignments: ASSIGNMENTS, makeupIds });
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
  const view = notAllowed({ assignments: ASSIGNMENTS, makeupIds: teamsMakeupAssignmentIds(SYNC_STATE), refusedByAssignment: { off: 3 } });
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

  const none = notAllowed({ assignments: [lesson('a'), lesson('b')], makeupIds: new Set() });
  assert.deepEqual(none.groups, []);
  assert.equal(none.total, 0);
});

test('make-up rules that could not be read are said to be unknown, not "no make-ups"; a class with passes off says so', () => {
  const unknown = notAllowed({ assignments: ASSIGNMENTS, makeupIds: null, classPolicy: { enabled: false } });
  assert.equal(unknown.makeupsKnown, false);
  assert.equal(unknown.groups.some((group) => group.id === NOT_ALLOWED_GROUP.MAKEUP), false);
  assert.equal(unknown.classOff, true);
  assert.equal(notAllowed({ classPolicy: null }).classOff, false, 'no saved settings: the default is on');
  // A secure assignment the caller knows about is a test.
  const secure = notAllowed({ assignments: [lesson('s')], makeupIds: new Set(), secureModeOf: () => true });
  assert.deepEqual(secure.groups.map((group) => group.id), [NOT_ALLOWED_GROUP.TEST]);
});

test('the page writes nothing: it reads, and "Change" opens the assignment\'s own setup', () => {
  const page = executableSource(readFileSync(new URL('../../src/components/teacher/next/PointsAndPasses.jsx', import.meta.url), 'utf8'));
  assert.doesNotMatch(page, /setLatePassClassPolicy\(|setTeamsSync|updateDoc|setDoc|addDoc|deleteDoc/);
  assert.match(page, /onClick=\{\(\) => onChangeAssignment\(assignment\)\}/);
  // The rewards and pass controls are the class page's own components, handed in.
  assert.match(page, /const \{ ClassRewardRequestsPanel, ClassRewardCatalogEditor, PracticePassLimitSetting, LatePassClassSettings, LatePassClassLine \} = parts;/);
  const workspace = executableSource(readFileSync(new URL('../../src/app/teacher/TeacherWorkspace.jsx', import.meta.url), 'utf8'));
  // Drawn by the new view's own module (fetched with the switch), which the workspace draws only with the switch on.
  const screens = executableSource(readFileSync(new URL('../../src/app/teacher/newViewScreens.jsx', import.meta.url), 'utf8'));
  assert.match(screens, /\{screen === 'rewards' && \(\s*<PointsAndPasses\b/);
  assert.match(screens, /onChangeAssignment=\{w\.beginEditAssignmentSetup\}/);
  assert.match(workspace, /const nv = newView\.on \? \{[^}]*\bbeginEditAssignmentSetup\b/);
});

// REVIEW FINDING (#754, the important one): a read that failed used to end in
// "A Late Pass can be used on every assignment": a failed settings read became
// "no settings saved" (passes on), a failed make-up read became "no make-ups".
// The server would still refuse. Missing or failed data never reads as allowed.
const ready = (value) => ({ status: READ.READY, value });
const SETTINGS = { currentPeriodId: 'mp3', periods: [{ id: 'mp2', label: 'MP2', order: 2 }, { id: 'mp3', label: 'MP3', order: 3 }] };
// `fresh`: the make-up rules were read from the server for this look at the list (re-review, finding 5).
const freshMakeups = (ids = []) => ({ ...ready(new Set(ids)), fresh: true });
const ALL_READY = { policy: ready(null), makeups: freshMakeups(), periods: ready(SETTINGS), teams: ready(PERIOD_TEAMS), assignments: ready() };
const PLAIN = [lesson('a'), lesson('b')];

test('nothing is said to be allowed until every read is in, and never after a failed one', () => {
  const allowed = latePassNotAllowedView({ reads: ALL_READY, assignments: PLAIN, nowMs: NOW });
  assert.equal(allowed.status, READ.READY);
  assert.equal(allowed.allAllowed, true, 'every read in, passes on, nothing refused');

  for (const name of ['policy', 'makeups', 'periods', 'teams', 'assignments']) {
    for (const status of [READ.LOADING, READ.FAILED]) {
      const view = latePassNotAllowedView({ reads: { ...ALL_READY, [name]: { status } }, assignments: PLAIN });
      assert.equal(view.status, status, `${name} ${status}`);
      assert.equal(view.allAllowed, false, `${name} ${status}: not "allowed"`);
      assert.deepEqual(view.groups, [], 'a partial list would read as "the rest are allowed"');
      assert.equal(view.total, null);
    }
    // A read nobody reported is loading, not ready.
    const { [name]: _left, ...rest } = ALL_READY;
    assert.equal(latePassNotAllowedView({ reads: rest, assignments: PLAIN }).allAllowed, false);
  }
  assert.equal(latePassNotAllowedView({ assignments: PLAIN }).status, READ.LOADING);
  // A failure wins over a read still out, and names what failed.
  const failed = latePassListStatus({ policy: { status: READ.FAILED }, makeups: { status: READ.LOADING }, assignments: ready() });
  assert.equal(failed.status, READ.FAILED);
  assert.equal(failed.failed.length, 1);
  assert.match(failed.failed[0], /Late Pass settings/);
});

test('with every read in, the refusals are the server\'s; a class with no assignments or with passes off is not "allowed on every assignment"', () => {
  const off = latePassNotAllowedView({ reads: { ...ALL_READY, policy: ready({ enabled: false }) }, assignments: PLAIN });
  assert.equal(off.classOff, true);
  assert.equal(off.allAllowed, false);
  const none = latePassNotAllowedView({ reads: ALL_READY, assignments: [] });
  assert.equal(none.assignmentCount, 0);
  assert.equal(none.allAllowed, false);
  const makeup = latePassNotAllowedView({ reads: { ...ALL_READY, makeups: ready(new Set(['a'])) }, assignments: PLAIN });
  assert.deepEqual(makeup.groups.map((group) => group.id), [NOT_ALLOWED_GROUP.MAKEUP]);
  assert.equal(makeup.allAllowed, false);
});

test('the page draws the list from that view: an error with Try again, and "every assignment" only when the view says so', () => {
  const page = executableSource(readFileSync(new URL('../../src/components/teacher/next/PointsAndPasses.jsx', import.meta.url), 'utf8'));
  // The one place the sentence is drawn is behind the view's own flag.
  assert.match(page, /\{view\.allAllowed && <p className="tn-empty">A Late Pass can be used on every assignment\.<\/p>\}/);
  assert.equal(page.split('A Late Pass can be used on every assignment').length, 2);
  // A failed read is a failed read: no catch turns it into a value.
  assert.match(page, /loadLatePassClassPolicy\(\{ db, classId \}\)\s*\.then\([^\n]*\)\s*\.catch\(\(\) => \{ if \(live\) setPolicyRead\(\{ status: READ\.FAILED \}\); \}\)/);
  assert.match(page, /readTeamsMakeupRules\(\{ classId \}\)\s*\.then\([^\n]*\)\s*\.catch\(\(\) => \{ if \(live\) setMakeupsRead\(\{ status: READ\.FAILED \}\); \}\)/);
  assert.match(page, /getTeamsSyncStateForVisit\(\{ classId, fresh \}\)\s*\.then\([^\n]*\)\s*\.catch\(\(\) => \{ if \(live\) setTeamsRead\(\{ status: READ\.FAILED \}\); \}\)/);
  assert.match(page, /const fresh = attempt > 0;/, 'Try again asks the server, not the visit\'s kept answer');
  assert.match(page, /view\.status === READ\.FAILED && \(\s*<div role="alert"[\s\S]{0,400}?onClick=\{\(\) => setAttempt\(\(value\) => value \+ 1\)\}>Try again<\/button>/);
  assert.match(page, /\}, \[classId, attempt\]\);/, 'Try again reads both again');
  // The assignments are the workspace's live list, taken as it is (a signal for "arrived" would have to ride in
  // every student's first load). So an empty list must never read as allowed, whether none exist or none came yet.
  assert.match(page, /assignments: \{ status: READ\.READY \}/);
  const none = latePassNotAllowedView({ reads: ALL_READY, assignments: [] });
  assert.deepEqual([none.allAllowed, none.assignmentCount], [false, 0]);
  assert.match(page, /\{ready && view\.assignmentCount === 0 && <p className="tn-empty">\{view\.currentPeriod \? 'No assignments in this class this marking period\.' : 'No assignments in this class\.'\}<\/p>\}/);
  const shell = executableSource(readFileSync(new URL('../../src/app/shell/useAssignmentListeners.js', import.meta.url), 'utf8'));
  assert.doesNotMatch(shell, /onTeacherAssignmentsStatus/, 'nothing was added to the shell for this page');
});

// REVIEW FINDING (#754): the list kept the settings read when the class was
// chosen, so after "Students can use Late Passes" was switched off and saved it
// still said a pass could be used. The form now tells the page what it saved.
test('the list follows a save of the class\'s Late Pass settings', () => {
  const form = executableSource(readFileSync(new URL('../../src/components/rewards/LatePassClassSettings.jsx', import.meta.url), 'utf8'));
  assert.match(form, /const next = normalizeLatePassPolicy\(result\?\.policy \|\| draft\);[\s\S]{0,120}?if \(onSaved\) onSaved\(next\);/);
  const page = executableSource(readFileSync(new URL('../../src/components/teacher/next/PointsAndPasses.jsx', import.meta.url), 'utf8'));
  assert.match(page, /<LatePassClassSettings [^>]*onSaved=\{\(policy\) => setSavedPolicy\(\{ classId: classRecord\.classId, policy \}\)\}/);
  assert.match(page, /if \(savedPolicy\?\.classId === classId\) setPolicyRead\(\{ status: READ\.READY, value: savedPolicy\.policy \}\);\s*\}, \[savedPolicy, classId\]\);/);
  // What the form hands over is what the list reads: passes off, said at once.
  const saved = { enabled: false, openAtOnce: 1, perWeek: 2 };
  assert.equal(latePassNotAllowedView({ reads: { ...ALL_READY, policy: ready(saved) }, assignments: PLAIN }).classOff, true);
});

// ---------------------------------------------------------------- the review of the whole stack (2026-12-08)
// 6. The list knew three of the server's six refusals that are about the
// assignment, so it could say "a Late Pass can be used on every assignment"
// where the server refuses.
const warmupOnly = lesson('warmup-only', { sections: [{ role: 'warmup', questions: [{}] }] });
const dolOnly = lesson('dol-only', { sections: [{ role: 'dol', questions: [{}] }] });
const excludedOnly = lesson('excluded', { sections: [{ role: 'classwork', questions: [{ teacherExcluded: true }] }, { role: 'warmup', questions: [{}] }] });
const closedByHand = lesson('closed-by-hand', {
  sections: [{ role: 'classwork', questions: [{}] }, { role: 'practice', questions: [{}] }],
  sectionAccess: {
    classwork: { overridesByClassId: { c3: { state: 'closed', changedAt: '2026-12-01T15:00:00Z' } } },
    practice: { overridesByClassId: { c3: { state: 'closed', changedAt: '2026-12-01T15:00:00Z' } } },
  },
});
const oneClosed = lesson('one-closed', {
  sections: [{ role: 'classwork', questions: [{}] }, { role: 'practice', questions: [{}] }],
  sectionAccess: { classwork: { overridesByClassId: { c3: { state: 'closed', changedAt: '2026-12-01T15:00:00Z' } } } },
});
const noDue = lesson('no-due', { dueDate: undefined });
const unstampedOld = lesson('unstamped-september', { dueDate: '2026-09-18' });
const unstampedNew = lesson('unstamped-december');
const stampedNow = lesson('stamped-mp3', { gradingPeriod: { id: 'mp3' }, dueDate: '2026-09-18' });
const notSchema5 = { id: 'legacy', title: 'Legacy', dueDate: '2026-12-02', sections: [{ role: 'classwork', questions: [{}] }] };
const FINDING_6 = [warmupOnly, dolOnly, excludedOnly, closedByHand, oneClosed, noDue, unstampedOld, unstampedNew, stampedNow, notSchema5, ...ASSIGNMENTS];
const TEAMS_STATE = { teamsColumns: { '15001/01': { markingPeriods: [{ start: '2026-08-12' }, { start: '2026-11-02T00:00:00' }, { start: '2027-01-05' }] } } };

test('finding 6: the browser reads each fact as the server does (sections, closed by hand, the marking period, the period\'s start)', () => {
  for (const assignment of FINDING_6) {
    const facts = latePassSectionFacts(assignment, 'c3');
    const serverRoles = ['warmup', 'classwork', 'practice', 'dol'].filter((role) => runtimeIncludedQuestionIndicesForSection(assignment, role).length > 0);
    assert.deepEqual(facts.map((entry) => entry.role), serverRoles, `${assignment.id}: the sections with a question`);
    for (const entry of facts) {
      const closed = ['classwork', 'practice'].includes(entry.role) && manualSectionCloseAt({ assignment, activityRole: entry.role, classId: 'c3' }) !== null;
      assert.equal(entry.manuallyClosed, closed, `${assignment.id} ${entry.role}: closed by hand`);
    }
    for (const settings of [SETTINGS, null, { currentPeriodId: 'mp2', periods: SETTINGS.periods }, { currentPeriodId: 'gone', periods: [{ id: 'mp1' }, { id: 'mp2', archived: true }] }]) {
      for (const dueAtMs of [null, Date.parse('2026-09-18T22:00:00Z'), Date.parse('2026-11-02T22:00:00Z'), Date.parse('2026-12-02T22:00:00Z')]) {
        for (const periodStartKey of ['2026-11-02', '2026-10-01', '']) {
          assert.equal(
            inLatePassMarkingPeriod(assignment, settings, { dueAtMs, periodStartKey: periodStartKey || undefined }),
            latePassInCurrentMarkingPeriod(assignment, settings, { dueAtMs, periodStartKey: periodStartKey || undefined }),
            `${assignment.id}: in the current marking period? (${dueAtMs}, ${periodStartKey})`,
          );
        }
      }
    }
  }
  assert.ok(runtimeQuestionsFromAssignment(closedByHand).length === 2);
  for (const state of [TEAMS_STATE, null, {}, { teamsColumns: { a: { markingPeriods: [{ start: 'soon' }] } } }]) {
    for (const today of ['2026-12-09', '2026-10-15', '2026-08-01', 'today']) {
      assert.equal(teamsPeriodStartKey(state, today), teamsCurrentPeriodStart(state, today), `the period's start on ${today}`);
    }
  }
  assert.equal(teamsPeriodStartKey(TEAMS_STATE, '2026-12-09'), '2026-11-02');
});

test('finding 6: every assignment-level refusal of the server is on the list under the server\'s own code, and nothing unlisted is refused for what it is', () => {
  const makeupIds = teamsMakeupAssignmentIds(SYNC_STATE);
  const view = notAllowed({ assignments: FINDING_6, makeupIds, classId: 'c3', periodSettings: SETTINGS, periodStartKey: '2026-11-02', nowMs: NOW });
  const listed = new Map(view.groups.flatMap((group) => group.items.map((item) => [item.assignmentId, group.code])));
  const ABOUT_THE_ASSIGNMENT = [
    LATE_PASS_INELIGIBLE.TEST, LATE_PASS_INELIGIBLE.MAKEUP, LATE_PASS_INELIGIBLE.POLICY_DISABLED,
    LATE_PASS_INELIGIBLE.EARLIER_MARKING_PERIOD, LATE_PASS_INELIGIBLE.NO_DUE_DATE, LATE_PASS_INELIGIBLE.NOTHING_REOPENS,
  ];
  for (const assignment of FINDING_6) {
    // THE SERVER'S ONE DECISION (decideLatePassUse), for a student of the class with a pass in hand and nothing else in the way.
    const indicesByRole = Object.fromEntries(['warmup', 'classwork', 'practice', 'dol'].map((role) => [role, runtimeIncludedQuestionIndicesForSection(assignment, role)]));
    const answer = decideLatePassUse({
      assignment, gradeData: {}, studentId: 's1', nowMs: NOW,
      facts: {
        assignedToClass: true, isAssessment: latePassIsAssessment(assignment), indicesByRole, questions: runtimeQuestionsFromAssignment(assignment),
        manuallyClosedRoles: ['classwork', 'practice'].filter((role) => manualSectionCloseAt({ assignment, activityRole: role, classId: 'c3' }) !== null),
      },
      policy: null, syncState: { ...SYNC_STATE, ...TEAMS_STATE }, periods: SETTINGS,
      grants: [{ grantId: 'g1', rewardCode: 'latePass', status: 'available', expiresAt: null }], uses: [],
    });
    const code = answer.decision.code;
    if (listed.has(assignment.id)) assert.equal(code, listed.get(assignment.id), `${assignment.id} is listed under the server's own reason`);
    else assert.ok(!ABOUT_THE_ASSIGNMENT.includes(code), `${assignment.id} is not listed, and the server does not refuse it for what it is (${code || 'allowed'})`);
  }
  const ids = (group) => view.groups.find((entry) => entry.id === group)?.items.map((item) => item.assignmentId) || [];
  assert.deepEqual(ids(NOT_ALLOWED_GROUP.EARLIER), ['unstamped-september'], 'no stamp, due before the period began: the gradebook files it in this period, the server does not');
  assert.deepEqual(ids(NOT_ALLOWED_GROUP.NO_DUE_DATE), ['no-due']);
  assert.deepEqual(ids(NOT_ALLOWED_GROUP.NOTHING_REOPENS).sort(), ['closed-by-hand', 'dol-only', 'excluded', 'legacy', 'warmup-only']);
  assert.ok(!listed.has('one-closed') && !listed.has('unstamped-december') && !listed.has('stamped-mp3'));
  // The sentence the review quoted: never with one of these in the class.
  for (const assignment of [warmupOnly, noDue, unstampedOld, closedByHand]) {
    const one = latePassNotAllowedView({ reads: ALL_READY, assignments: [assignment], classId: 'c3', nowMs: NOW });
    assert.equal(one.allAllowed, false, `${assignment.id}: not "a Late Pass can be used on every assignment"`);
    assert.equal(one.total, 1);
  }
  // The class's TEAMS dates, when read, set where the period begins.
  const earlyStart = { teamsColumns: { a: { markingPeriods: [{ start: '2026-09-01' }] } } };
  assert.equal(latePassNotAllowedView({ reads: { ...ALL_READY, teams: ready(earlyStart) }, assignments: [unstampedOld], classId: 'c3', nowMs: NOW }).total, 0);
  // The decision itself is the server's function, not a second set of rules.
  const model = executableSource(readFileSync(new URL('../../src/platform/rewards/latePassNotAllowed.js', import.meta.url), 'utf8'));
  assert.match(model, /const decision = evaluateLatePassEligibility\(\{/);
  assert.match(model, /return ABOUT_THE_ASSIGNMENT\.includes\(decision\.code\) \? decision\.code : null;/);
  assert.equal(latePassAssignmentRefusal({ assignment: lesson('still-open', { dueDate: '2027-01-15' }), classId: 'c3', periodSettings: SETTINGS, periodStartKey: PERIOD_START, nowMs: NOW }), null, '"still open" is about the day, not the assignment');
});

// 7. The marking-period settings were the workspace's copy, which falls back
// to "no current period" when its read fails: the list then showed the whole
// year, with no error.
test('finding 7: the marking-period settings are a read like the others: loading, failed with Try again, and only then a list', () => {
  for (const status of [READ.LOADING, READ.FAILED]) {
    const view = latePassNotAllowedView({ reads: { ...ALL_READY, periods: { status } }, assignments: PLAIN, nowMs: NOW });
    assert.deepEqual([view.status, view.groups.length, view.total, view.allAllowed], [status, 0, null, false]);
  }
  assert.match(latePassListStatus({ ...ALL_READY, periods: { status: READ.FAILED } }).failed[0], /marking periods/);
  // Read: this marking period's assignments only; with none set as current, all of them, and the page says which.
  const other = lesson('mp2-lesson', { gradingPeriod: { id: 'mp2' } });
  assert.deepEqual(latePassListAssignments([other, ...PLAIN], SETTINGS).map((entry) => entry.id), ['a', 'b']);
  assert.equal(latePassListAssignments([other, ...PLAIN], { periods: [] }).length, 3);
  assert.equal(latePassNotAllowedView({ reads: ALL_READY, assignments: [other, ...PLAIN], nowMs: NOW }).assignmentCount, 2);
  assert.equal(latePassNotAllowedView({ reads: ALL_READY, assignments: PLAIN, nowMs: NOW }).currentPeriod, true);
  assert.equal(latePassNotAllowedView({ reads: { ...ALL_READY, periods: ready({ periods: [] }) }, assignments: PLAIN, nowMs: NOW }).currentPeriod, false);
  const page = executableSource(readFileSync(new URL('../../src/components/teacher/next/PointsAndPasses.jsx', import.meta.url), 'utf8'));
  assert.match(page, /loadMarkingPeriodSettings\(\)\s*\.then\([^\n]*setPeriodsRead\(\{ status: READ\.READY, value: settings \}\)[^\n]*\)\s*\.catch\(\(\) => \{ if \(live\) setPeriodsRead\(\{ status: READ\.FAILED \}\); \}\)/);
  assert.match(page, /reads: \{ policy: policyRead, makeups: makeupsRead, periods: periodsRead, teams: teamsRead, assignments: \{ status: READ\.READY \} \}/);
  assert.doesNotMatch(page, /gradingPeriodSettings/, 'the workspace\'s copy, which cannot say that its read failed, is not what the list reads');
});

// 8. Cost: the whole TEAMS mirror on every draw, and two folded forms that read while closed.
test('finding 8: a kept answer is shared and dropped by a write, the mirror is never kept whole, and a folded form mounts when opened', async () => {
  let clock = 0;
  let asked = 0;
  const reads = createVisitReads({ now: () => clock });
  const load = async () => { asked += 1; return { n: asked }; };
  const first = reads.read('makeups|c3', load, { maxAgeMs: 1000 });
  assert.equal(reads.read('makeups|c3', load, { maxAgeMs: 1000 }), first, 'two screens that ask at once share one request');
  assert.deepEqual(await first, { n: 1 });
  clock = 900;
  assert.deepEqual(await reads.read('makeups|c3', load, { maxAgeMs: 1000 }), { n: 1 });
  assert.equal(reads.ageMs('makeups|c3'), 900);
  clock = 1500;
  assert.deepEqual(await reads.read('makeups|c3', load, { maxAgeMs: 1000 }), { n: 2 }, 'too old: asked again');
  assert.deepEqual(await reads.read('makeups|c3', load, { maxAgeMs: 1000, fresh: true }), { n: 3 }, 'Try again always asks');
  await reads.read('makeups|c5', load, { maxAgeMs: 1000 });
  reads.forget((key) => key.endsWith('|c3'));
  assert.deepEqual([reads.ageMs('makeups|c3'), reads.ageMs('makeups|c5')], [null, 0], 'a write to one class drops that class\'s answers only');
  // A failed request is not kept.
  await assert.rejects(reads.read('state|c9', async () => { throw new Error('offline'); }));
  assert.equal(reads.ageMs('state|c9'), null);
  assert.deepEqual(await reads.read('state|c9', async () => 'ok'), 'ok');

  const store = executableSource(readFileSync(new URL('../../src/platform/gradeTransfer/teamsSyncStore.js', import.meta.url), 'utf8'));
  assert.match(store, /if \(afterWrite && !READ_ONLY_CALLS\.includes\(name\) && data\?\.dryRun !== true\) afterWrite\(data\?\.classId\);/, 'a write tells whoever keeps answers');
  assert.doesNotMatch(store, /visitReads/, 'the store every teacher loads keeps nothing itself');
  const kept = executableSource(readFileSync(new URL('../../src/platform/gradeTransfer/teamsVisitReads.js', import.meta.url), 'utf8'));
  assert.match(kept, /onTeamsSyncWrite\(forgetTeamsSyncReads\);/);
  assert.deepEqual(await visitReadsModule.makeupRulesFromServer(async () => ({ makeups: { a: 1 }, makeupRules: { b: 2 }, sections: [{ big: true }] }), 'c3'), { makeups: { a: 1 }, makeupRules: { b: 2 }, fresh: true }, 'the sections\' mirrors and gradebook copies are not kept');
  // What is kept is what the make-up reader needs.
  assert.deepEqual([...teamsMakeupAssignmentIds({ makeups: SYNC_STATE.makeups, makeupRules: SYNC_STATE.makeupRules })].sort(), ['makeup-allowed', 'makeup-default', 'makeup-off']);
  const page = executableSource(readFileSync(new URL('../../src/components/teacher/next/PointsAndPasses.jsx', import.meta.url), 'utf8'));
  assert.doesNotMatch(page, /getTeamsSyncMirror\(/, 'the page does not ask for the whole mirror');
  assert.match(page, /<details className="tn-fold" onToggle=\{\(event\) => \{ if \(event\.currentTarget\.open\) setOpened\(true\); \}\}>\s*<summary>\{title\}<\/summary>\s*\{opened && children\}/);
  assert.match(page, /<Fold key=\{`late:\$\{classRecord\.classId\}`\} title="Late Pass settings">\s*<LatePassClassSettings\b/);
  assert.match(page, /<Fold key=\{`practice:\$\{classRecord\.classId\}`\} title="Practice Pass limit">\s*<PracticePassLimitSetting\b/);
  assert.doesNotMatch(page, /<details className="tn-fold">\s*<summary>[^<]*<\/summary>\s*<(LatePassClassSettings|PracticePassLimitSetting)/, 'neither form is mounted inside a closed fold');
});

// B. /teacher/rewards opened the new page in the classic view.
test('finding B: with the switch off, Points & passes is not drawn and its address shows Home', () => {
  assert.deepEqual(NEW_VIEW_ONLY_TEACHER_TABS, ['rewards']);
  assert.doesNotMatch(executableSource(readFileSync(new URL('../../src/app/teacher/useNewTeacherView.js', import.meta.url), 'utf8')), /routes\/appUrl/, 'the switch does not import the routes (that split them out of the student\'s first file)');
  // Every tab the classic view has no screen for is named: a tab of the new view that is not one of main's.
  const MAIN_TABS = ['home', 'classesWorkspace', 'attendanceHistory', 'discipline', 'actionCenter', 'parentContacts', 'students', 'assignments', 'library', 'weeklyPath', 'pacing', 'grades', 'gradeTransfer', 'standards', 'analytics', 'exams', 'liveChallenge', 'mathTools', 'simulator', 'demo', 'classes', 'classroom', 'access'];
  assert.deepEqual(TEACHER_TABS.filter((tab) => !MAIN_TABS.includes(tab)), [...NEW_VIEW_ONLY_TEACHER_TABS]);
  assert.ok(TEACHER_PLACES.some((place) => place.tabs.some((entry) => entry.id === 'rewards')));
  const workspace = executableSource(readFileSync(new URL('../../src/app/teacher/TeacherWorkspace.jsx', import.meta.url), 'utf8'));
  assert.match(workspace, /const newView = useNewTeacherView\(auth\.session\?\.uid \|\| user\.uid \|\| '', teacherTab, setTeacherTab\);/);
  const hook = executableSource(readFileSync(new URL('../../src/app/teacher/useNewTeacherView.js', import.meta.url), 'utf8'));
  assert.match(hook, /if \(!on && setTeacherTab && NEW_VIEW_ONLY_TEACHER_TABS\.includes\(teacherTab\)\) setTeacherTab\('home'\);\s*\}, \[on, teacherTab, setTeacherTab\]\);/);
  // A new-view-only tab is drawn by the new view's own module, which the workspace draws only with the switch on;
  // the workspace itself draws nothing on it.
  const screens = executableSource(readFileSync(new URL('../../src/app/teacher/newViewScreens.jsx', import.meta.url), 'utf8'));
  assert.match(workspace, /\{nv && <NewViewScreens w=\{nv\} \/>\}/);
  assert.match(workspace, /const nv = newView\.on \? \{/, 'null with the switch off');
  for (const draw of workspace.matchAll(/<NewViewScreens\b[^>]*>/g)) assert.match(draw[0], /^<NewViewScreens w=\{nv\}/, 'drawn only with what the switch gives');
  for (const tab of NEW_VIEW_ONLY_TEACHER_TABS) {
    assert.doesNotMatch(workspace, new RegExp(`teacherTab === '${tab}'`), `${tab} is not drawn by the workspace itself`);
    assert.match(screens, new RegExp(`if \\(teacherTab === '${tab}'\\) return '`), `${tab} is one of the new view's screens`);
  }
});

// ---------------------------------------------------------------- the re-review with the switch on (2026-12-08)
// 5. The make-up rules were kept for ten minutes. A make-up named meanwhile (another tab, another device, the
// extension) is refused by the server with makeup-assignment, and the list still said a pass could be used.
test('re-review 5: the make-up rules are asked of the server each time the list is opened or refreshed, and a kept answer never says "every assignment"', async () => {
  // The server's make-up rules, as another tab changes them between two looks at the list.
  const server = { asked: 0, makeups: {}, makeupRules: {} };
  const load = async ({ classId }) => { server.asked += 1; return { classId, makeups: server.makeups, makeupRules: server.makeupRules, sections: [] }; };
  const openList = async () => {
    const rules = await visitReadsModule.makeupRulesFromServer(load, 'c3');
    return latePassNotAllowedView({
      reads: { ...ALL_READY, makeups: { status: READ.READY, value: teamsMakeupAssignmentIds(rules), fresh: rules.fresh === true } },
      assignments: [lesson('makeup-default'), lesson('plain')], classId: 'c3', nowMs: NOW,
    });
  };
  const first = await openList();
  assert.equal(first.allAllowed, true, 'read from the server, and nothing refused');
  // Meanwhile, elsewhere: the lesson becomes a make-up.
  server.makeupRules = SYNC_STATE.makeupRules;
  const second = await openList();
  assert.equal(server.asked, 2, 'opened again within ten minutes: asked again');
  assert.equal(second.allAllowed, false);
  assert.deepEqual(second.groups.map((group) => [group.id, group.items.map((item) => item.assignmentId)]), [[NOT_ALLOWED_GROUP.MAKEUP, ['makeup-default']]]);

  // An answer that is not this look's own (kept from before) lists what it knows and never says "every assignment".
  const kept = latePassNotAllowedView({ reads: { ...ALL_READY, makeups: ready(new Set()) }, assignments: PLAIN, classId: 'c3', nowMs: NOW });
  assert.equal(kept.total, 0);
  assert.equal(kept.allAllowed, false);
  assert.equal(kept.makeupsFresh, false);
  assert.equal(latePassNotAllowedView({ reads: ALL_READY, assignments: PLAIN, classId: 'c3', nowMs: NOW }).allAllowed, true);
});

// 15. "No due date" was said of the whole class when one student has a final date of their own.
test('re-review 15: work with no class due date is not "no due date" for a student with an individual extension, and the row says so', () => {
  const noDue = lesson('no-due-extended', { dueDate: null, studentOverrides: { s7: { lateDueAt: '2026-12-05' }, s8: { excused: true } } });
  const plainNoDue = lesson('no-due-plain', { dueDate: null });
  const view = notAllowed({ assignments: [noDue, plainNoDue], makeupIds: new Set(), classId: 'c3', periodSettings: SETTINGS });
  const group = view.groups.find((entry) => entry.id === NOT_ALLOWED_GROUP.NO_DUE_DATE);
  assert.deepEqual(group.items.map((item) => [item.assignmentId, item.exceptStudents]), [['no-due-extended', 1], ['no-due-plain', 0]]);
  assert.deepEqual(notAllowedModule.studentsWithOwnFinalDate(noDue), ['s7'], 'an excusal moves no date');

  // The server's own decision for each student: refused for "no due date" only where there is none for THEM.
  const decide = (studentId) => decideLatePassUse({
    assignment: noDue, gradeData: {}, studentId, nowMs: NOW,
    facts: {
      assignedToClass: true, isAssessment: false, questions: runtimeQuestionsFromAssignment(noDue), manuallyClosedRoles: [],
      indicesByRole: Object.fromEntries(['warmup', 'classwork', 'practice', 'dol'].map((role) => [role, runtimeIncludedQuestionIndicesForSection(noDue, role)])),
    },
    policy: null, syncState: PERIOD_TEAMS, periods: SETTINGS,
    grants: [{ grantId: 'g1', rewardCode: 'latePass', status: 'available', expiresAt: null }], uses: [],
  }).decision.code;
  assert.equal(decide('s9'), 'no-due-date');
  assert.notEqual(decide('s7'), 'no-due-date', 'the student with the extension is not refused for it');
});
