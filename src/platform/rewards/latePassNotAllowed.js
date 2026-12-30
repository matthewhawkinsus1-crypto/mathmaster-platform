/*
 * WHERE A LATE PASS IS NOT ALLOWED, FOR THE TEACHER
 * (docs/plans/2026-12-07-teacher-view-redesign.md, section 6; the owner's
 * deferred idea of 2026-12-07).
 *
 * The server decides whether a student may use a Late Pass
 * (functions/shared/latePass.mjs evaluateLatePassEligibility, fed by
 * functions/shared/latePassStore.mjs decideLatePassUse). Six of its refusals
 * are about the ASSIGNMENT, not the student or the moment, so a teacher can
 * be shown them ahead of time, grouped by the rule:
 *
 *   test       a quiz, test, Test Cycle, retest or corrections. Never; no
 *              switch reaches past it.                      ('test-assignment')
 *   makeup     a make-up in one of the class's TEAMS make-up rules, with no
 *              choice stored: exempt by default.            ('makeup-assignment')
 *   off        the teacher turned Late Passes off on it.    ('reward-policy-disabled')
 *   earlier    work of an earlier marking period: no stamp, and due before
 *              the current period began.                    ('earlier-marking-period')
 *   noDue      no due date, so it never closes.             ('no-due-date')
 *   nothing    nothing a pass reopens: no Classwork and no Practice (a
 *              Warm-Up or exit ticket only), or both closed by hand.
 *                                                           ('nothing-reopens')
 *
 * and one is about the class: Late Passes off for the whole class
 * ('class-disabled').
 *
 * THE DECISION IS THE SERVER'S OWN FUNCTION (review of #754, finding 6: the
 * list knew three of the six, so it could say "a Late Pass can be used on
 * every assignment" where the server refuses). latePassAssignmentRefusal
 * hands evaluateLatePassEligibility the assignment's facts and a student for
 * whom nothing else stands in the way (a pass in hand, no use this week, the
 * work closed), so the reason and the ORDER of the reasons are the server's
 * and cannot drift. The facts are read as the server reads them:
 *
 *   the due dates          resolveStudentDeadlines, the server's module
 *   closed by hand         manualSectionCloseAt, the server's module
 *   which sections exist   functions/lib/latePassFacts.js createLatePassAssessor
 *                          (`indicesByRole`, one list per role from
 *                          lib/assignmentRuntime.js
 *                          runtimeIncludedQuestionIndicesForSection), which
 *                          latePassStore.mjs decideLatePassUse turns into
 *                          the `sections` it hands the decision
 *   a test, a make-up,     functions/shared/latePassStore.mjs latePassIsAssessment,
 *   the marking period     isTeamsMakeupAssignment, teamsCurrentPeriodStart,
 *                          latePassInCurrentMarkingPeriod
 *
 * The last two lines are restated here, and cannot be imported instead:
 * latePassFacts.js and assignmentRuntime.js are CommonJS for the Functions
 * runtime, and latePassStore.mjs (where the role rule latePassIsAssessment
 * lives) imports node:crypto and firebase-admin, which a browser build cannot
 * hold. tests/platform/latePassNotAllowed.test.mjs runs each pair over the
 * same assignments and fails if they part.
 *
 * Pure: no React, no Firebase.
 */
import {
  LATE_PASS_FALLBACK_PERIOD_START, LATE_PASS_INELIGIBLE, LATE_PASS_TIME_ZONE, evaluateLatePassEligibility, normalizeLatePassPolicy,
} from '../../../functions/shared/latePass.mjs';
import { resolveStudentDeadlines, resolveStudentOverride } from '../../../functions/shared/studentAssignmentOverrides.mjs';
import { manualSectionCloseAt } from '../../../functions/shared/sectionDeadline.mjs';
import { zonedDateKey } from '../../../functions/shared/instructionalCalendar.mjs';
import { resolveAssignmentGradingPeriod } from '../student/gradingPeriods.js';
import { declaresTestCycle } from '../../../functions/shared/testCyclePolicy.mjs';
import { effectiveTeamsMakeupRules } from '../../../functions/shared/teamsMakeupRules.mjs';
import { lacksGradebook } from './practicePassWords.js';

const text = (value) => String(value ?? '').trim();
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const ASSESSMENT_ROLES = Object.freeze(['quiz', 'test', 'retest', 'corrections']);

/** A test of any kind, as the server reads it. `secureMode`: a secure exam or assignment. */
export const isLatePassAssessment = (assignment = null, { secureMode = false } = {}) => {
  if (!isObject(assignment)) return false;
  if (secureMode || assignment.secure === true || declaresTestCycle(assignment)) return true;
  const roleOf = (value) => text(value?.role ?? value?.activityRole).toLowerCase();
  const sections = Array.isArray(assignment.sections) ? assignment.sections : [];
  if (sections.some((section) => ASSESSMENT_ROLES.includes(roleOf(section)))) return true;
  const questions = [
    ...sections.flatMap((section) => (Array.isArray(section?.questions) ? section.questions : [])),
    ...(Array.isArray(assignment.questions) ? assignment.questions : []),
  ];
  return questions.some((question) => ASSESSMENT_ROLES.includes(text(question?.activityRole).toLowerCase()));
};

/** The assignments that are a make-up in one of the class's TEAMS make-up rules. */
export const teamsMakeupAssignmentIds = (syncState = null) => new Set(
  Object.values(effectiveTeamsMakeupRules(syncState || {}))
    .flatMap((rule) => (rule?.options || []).map((option) => text(option?.assignmentId)))
    .filter(Boolean),
);

/** The start of the TEAMS marking period in force today, as the server reads it (latePassStore.mjs teamsCurrentPeriodStart). */
export const teamsPeriodStartKey = (syncState = null, todayKey = '') => {
  const today = text(todayKey);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) return null;
  const columns = isObject(syncState?.teamsColumns) ? Object.values(syncState.teamsColumns) : [];
  const starts = columns
    .flatMap((section) => (Array.isArray(section?.markingPeriods) ? section.markingPeriods : []))
    .map((period) => text(period?.start).slice(0, 10))
    .filter((start) => /^\d{4}-\d{2}-\d{2}$/.test(start) && start <= today);
  return starts.length ? starts.sort().at(-1) : null;
};

/**
 * In the current marking period, as the server reads it (latePassStore.mjs
 * latePassInCurrentMarkingPeriod). An assignment with no stamp (stamping
 * began 2026-09-30) is current only when its class due date is on or after
 * the period's start; the gradebook's own rule
 * (resolveAssignmentGradingPeriod) puts every unstamped assignment in the
 * current period, which is where the two parted.
 */
export const inLatePassMarkingPeriod = (assignment = null, settings = null, {
  dueAtMs = null, periodStartKey = LATE_PASS_FALLBACK_PERIOD_START, timeZone = LATE_PASS_TIME_ZONE,
} = {}) => {
  const stamped = text(assignment?.gradingPeriod?.id);
  if (!stamped) {
    if (dueAtMs === null || dueAtMs === undefined || !Number.isFinite(Number(dueAtMs))) return true;
    const start = text(periodStartKey) || LATE_PASS_FALLBACK_PERIOD_START;
    return zonedDateKey(Number(dueAtMs), timeZone) >= start;
  }
  const periods = (Array.isArray(settings?.periods) ? settings.periods : [])
    .map((period, index) => ({ id: text(period?.id), order: Number.isFinite(Number(period?.order)) ? Number(period.order) : index + 1, archived: period?.archived === true, label: text(period?.label) }))
    .filter((period) => period.id)
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
  const asked = periods.find((period) => period.id === text(settings?.currentPeriodId));
  const current = asked && !asked.archived ? asked.id : (periods.filter((period) => !period.archived).slice(-1)[0]?.id || null);
  return !current || stamped === current;
};

/**
 * The sections a pass could reopen, as the server lists them
 * (latePassStore.mjs decideLatePassUse `sections`, built from the
 * `indicesByRole` that functions/lib/latePassFacts.js createLatePassAssessor
 * reads with assignmentRuntime.js's runtimeIncludedQuestionIndicesForSection):
 * one entry per role that has a question the teacher did not exclude. `complete` is the student's own
 * (full marks, a Practice Pass) and is never true here.
 */
const SECTION_ROLES = Object.freeze(['warmup', 'classwork', 'practice', 'dol']);
export const latePassSectionFacts = (assignment = null, classId = null) => {
  if (!isObject(assignment) || Number(assignment.schemaVersion) !== 5) return [];
  const sections = Array.isArray(assignment.sections) ? assignment.sections : [];
  const roles = new Set(sections.flatMap((section) => (Array.isArray(section?.questions) ? section.questions : [])
    .filter((question) => question?.teacherExcluded !== true)
    .map((question) => text(question?.activityRole || section?.role || 'classwork').toLowerCase())));
  return SECTION_ROLES.filter((role) => roles.has(role)).map((role) => ({
    role,
    manuallyClosed: ['classwork', 'practice'].includes(role) && manualSectionCloseAt({ assignment, activityRole: role, classId }) !== null,
    complete: false,
  }));
};

// The refusals that are about the assignment; any other answer (still open,
// a student's own limit) is not this list's to say.
const ABOUT_THE_ASSIGNMENT = Object.freeze([
  LATE_PASS_INELIGIBLE.TEST, LATE_PASS_INELIGIBLE.MAKEUP, LATE_PASS_INELIGIBLE.POLICY_DISABLED,
  LATE_PASS_INELIGIBLE.EARLIER_MARKING_PERIOD, LATE_PASS_INELIGIBLE.NO_DUE_DATE, LATE_PASS_INELIGIBLE.NOTHING_REOPENS,
]);

/**
 * Why the server would refuse a Late Pass on this assignment whoever asks
 * (one of the six codes above), or null. Decided by the server's own
 * evaluateLatePassEligibility, for a student in the class with a pass in
 * hand and nothing else in the way, at a moment after the work closed.
 *
 *   classId, isMakeup, secureMode   the class, and what the caller read
 *   periodSettings                  the marking-period settings (settings/gradingPeriods)
 *   periodStartKey                  teamsPeriodStartKey of the class's sync state, or null
 */
export const latePassAssignmentRefusal = ({
  assignment = null, classId = null, isMakeup = false, secureMode = false, periodSettings = null, periodStartKey = null, nowMs = Date.now(),
} = {}) => {
  if (!isObject(assignment)) return null;
  const timeZone = LATE_PASS_TIME_ZONE;
  const override = resolveStudentOverride({ assignment, studentId: '', privateOverride: null });
  const deadlines = resolveStudentDeadlines({ assignment, override, timeZone });
  // After the work closed, so "still open" (a matter of the day, not of the assignment) is not the answer.
  const after = Math.max(Number(nowMs) || 0, (Number(deadlines.finalCloseAtMs) || 0) + 1);
  const decision = evaluateLatePassEligibility({
    assignedToClass: true,
    // The class's own switch is said once, above the list (`classOff`), not on every row.
    policy: { enabled: true },
    assignment,
    isAssessment: isLatePassAssessment(assignment, { secureMode }),
    isMakeup,
    inCurrentMarkingPeriod: inLatePassMarkingPeriod(assignment, periodSettings, {
      dueAtMs: deadlines.classDueAtMs, periodStartKey: periodStartKey || LATE_PASS_FALLBACK_PERIOD_START, timeZone,
    }),
    classDueAtMs: deadlines.classDueAtMs,
    finalCloseAtMs: deadlines.finalCloseAtMs,
    sections: latePassSectionFacts(assignment, classId),
    uses: [],
    passesHeld: 1,
    passExpiresAtMs: null,
    nowMs: after,
    timeZone,
  });
  return ABOUT_THE_ASSIGNMENT.includes(decision.code) ? decision.code : null;
};

/**
 * The students who have a final date of their own on this assignment (an
 * individual extension: the teacher's copy of a lesson carries each
 * student's, `studentOverrides`). For them an assignment with no class due
 * date does close, so "no due date" is not the server's answer to them
 * (re-review, finding 15: the list said it of the whole class).
 */
export const studentsWithOwnFinalDate = (assignment = null) => (
  isObject(assignment?.studentOverrides) ? Object.keys(assignment.studentOverrides) : []
).filter((studentId) => resolveStudentDeadlines({
  assignment: { ...assignment, dueAt: null, dueDate: null, lateDueAt: null, lateDueDate: null },
  override: resolveStudentOverride({ assignment, studentId }),
  timeZone: LATE_PASS_TIME_ZONE,
}).finalCloseAtMs !== null);

/*
 * WHAT THE LIST MAY SAY, GIVEN WHAT HAS BEEN READ.
 *
 * The list is built from five reads: the class's Late Pass settings, its
 * TEAMS make-up rules, the marking-period settings, the class's TEAMS
 * marking-period dates, and the assignments. A read that has not come back, or
 * that failed, is NOT the same as "nothing saved": a class whose settings
 * could not be read may have passes off, and a make-up nobody could look up
 * is refused by the server all the same. So the list is drawn only when every
 * read is in ('ready'); until then it says it is checking, and after a failure
 * it says which read failed and offers Try again. Nothing is ever said to be
 * allowed from missing data.
 */
export const READ = Object.freeze({ LOADING: 'loading', READY: 'ready', FAILED: 'failed' });
const READ_LABEL = Object.freeze({
  policy: 'this class\'s Late Pass settings',
  makeups: 'this class\'s TEAMS make-up rules',
  periods: 'the marking periods',
  teams: 'this class\'s TEAMS marking-period dates',
  assignments: 'the assignments',
});
const readStatus = (read) => (Object.values(READ).includes(read?.status) ? read.status : READ.LOADING);

/**
 * `reads`: `{ policy, makeups, periods, teams, assignments }`, each `{ status, value }`
 * (`periods.value`: the marking-period settings; `teams.value`: the class's
 * TEAMS sync state, or null for a class not linked to TEAMS).
 * Returns `{ status, failed: [label] }`: 'failed' when any read failed,
 * else 'loading' while any is out, else 'ready'. A read left out is loading.
 */
export const latePassListStatus = (reads = {}) => {
  const names = Object.keys(READ_LABEL);
  const failed = names.filter((name) => readStatus(reads?.[name]) === READ.FAILED).map((name) => (globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksGradebook() ? READ_LABEL[name].replace('TEAMS ', '') : READ_LABEL[name]));
  if (failed.length) return { status: READ.FAILED, failed };
  return { status: names.every((name) => readStatus(reads?.[name]) === READ.READY) ? READ.READY : READ.LOADING, failed: [] };
};

/**
 * This marking period's assignments, as the gradebook files them
 * (resolveAssignmentGradingPeriod): the ones the list is about. With no
 * current period set up, all of them.
 */
export const latePassListAssignments = (assignments = [], periodSettings = null) => {
  const currentId = text(periodSettings?.currentPeriodId);
  const list = (Array.isArray(assignments) ? assignments : []).filter(isObject);
  return currentId ? list.filter((assignment) => resolveAssignmentGradingPeriod(assignment, periodSettings)?.id === currentId) : list;
};

/**
 * The list as the page draws it. `assignments`: the class's, of every
 * marking period (the view keeps the current one's, once the settings are
 * read). Until every read is in: no groups, no count, `allAllowed` false.
 * `allAllowed` ("a Late Pass can be used on every assignment") needs every
 * read in, at least one assignment, passes on for the class and nothing
 * refused, AND the make-up rules read from the server for this look at the
 * list (`reads.makeups.fresh`): a make-up named in another tab, on another
 * device or by the extension since an earlier read is refused by the server
 * (makeup-assignment), so an answer kept from before never says "every
 * assignment" (re-review, finding 5). `makeupsFresh` says which it was.
 */
export const latePassNotAllowedView = ({ reads = {}, assignments = [], classId = null, secureModeOf, refusedByAssignment, nowMs = Date.now() } = {}) => {
  const { status, failed } = latePassListStatus(reads);
  if (status !== READ.READY) {
    return { status, failed, classOff: false, makeupsKnown: false, makeupsFresh: false, total: null, groups: [], assignmentCount: null, allAllowed: false, currentPeriod: null };
  }
  const makeupIds = reads.makeups.value instanceof Set ? reads.makeups.value : new Set();
  const periodSettings = reads.periods.value || null;
  const listed = latePassListAssignments(assignments, periodSettings);
  const list = latePassNotAllowed({
    assignments: listed, classPolicy: reads.policy.value || null, makeupIds, secureModeOf, refusedByAssignment,
    classId, periodSettings, periodStartKey: teamsPeriodStartKey(reads.teams.value, zonedDateKey(nowMs, LATE_PASS_TIME_ZONE)), nowMs,
  });
  const assignmentCount = listed.filter((entry) => text(entry.id)).length;
  return {
    ...list, status, failed, assignmentCount,
    // False when no marking period is set up: the list is then every assignment of the class, and says so.
    currentPeriod: Boolean(text(periodSettings?.currentPeriodId)),
    makeupsFresh: reads.makeups.fresh === true,
    allAllowed: assignmentCount > 0 && list.total === 0 && list.classOff === false && reads.makeups.fresh === true,
  };
};

export const NOT_ALLOWED_GROUP = Object.freeze({ TEST: 'test', MAKEUP: 'makeup', OFF: 'off', EARLIER: 'earlier', NO_DUE_DATE: 'noDue', NOTHING_REOPENS: 'nothing' });

const GROUPS = Object.freeze([
  {
    id: NOT_ALLOWED_GROUP.TEST, code: LATE_PASS_INELIGIBLE.TEST, title: 'Tests',
    rule: 'A quiz, test, Test Cycle, retest or corrections never takes a Late Pass.', change: null,
  },
  {
    id: NOT_ALLOWED_GROUP.MAKEUP, code: LATE_PASS_INELIGIBLE.MAKEUP, title: 'Make-ups',
    rule: 'A make-up does not take a Late Pass unless you allow it.', change: 'allow',
  },
  {
    id: NOT_ALLOWED_GROUP.OFF, code: LATE_PASS_INELIGIBLE.POLICY_DISABLED, title: 'Turned off by you',
    rule: 'You turned Late Passes off on these.', change: 'default',
  },
  {
    id: NOT_ALLOWED_GROUP.EARLIER, code: LATE_PASS_INELIGIBLE.EARLIER_MARKING_PERIOD, title: 'From an earlier marking period',
    rule: 'Due before this marking period began. A Late Pass does not reach back.', change: null,
  },
  {
    id: NOT_ALLOWED_GROUP.NO_DUE_DATE, code: LATE_PASS_INELIGIBLE.NO_DUE_DATE, title: 'No due date',
    rule: 'With no due date the work never closes, so there is nothing for a Late Pass to reopen.', change: null,
  },
  {
    id: NOT_ALLOWED_GROUP.NOTHING_REOPENS, code: LATE_PASS_INELIGIBLE.NOTHING_REOPENS, title: 'Nothing to reopen',
    rule: 'A Late Pass reopens Classwork and Practice only. These have neither, or you closed both by hand.', change: null,
  },
]);

/**
 * `assignments`: the class's assignments to list (the caller chooses which:
 * the current marking period's). `makeupIds`: teamsMakeupAssignmentIds of the
 * class's sync state, or null when it could not be read: make-ups are then
 * not known, and `makeupsKnown` says so. `classId`, `periodSettings`,
 * `periodStartKey`, `nowMs`: latePassAssignmentRefusal's. `refusedByAssignment`:
 * tries the server refused, per assignment, when it has counted them.
 *
 * Returns `{ classOff, makeupsKnown, total, groups: [{ id, code, title, rule,
 * change, items: [{ assignmentId, title, refused, exceptStudents }] }] }`; a
 * group with nothing in it is left out. `exceptStudents`: how many students
 * the group's rule does not hold for (an individual extension on work with
 * no class due date).
 */
export const latePassNotAllowed = ({
  assignments = [], classPolicy = null, makeupIds = null, secureModeOf = () => false, refusedByAssignment = {},
  classId = null, periodSettings = null, periodStartKey = null, nowMs = Date.now(),
} = {}) => {
  const known = makeupIds instanceof Set;
  const items = Object.fromEntries(GROUPS.map((group) => [group.code, []]));
  (Array.isArray(assignments) ? assignments : []).filter(isObject).forEach((assignment) => {
    const assignmentId = text(assignment.id);
    if (!assignmentId) return;
    const code = latePassAssignmentRefusal({
      assignment, classId, isMakeup: known && makeupIds.has(assignmentId), secureMode: secureModeOf(assignment) === true,
      periodSettings, periodStartKey, nowMs,
    });
    if (!code) return;
    // "No due date" is true of the class; a student with a final date of their own is not refused for it.
    const exceptStudents = code === LATE_PASS_INELIGIBLE.NO_DUE_DATE ? studentsWithOwnFinalDate(assignment).length : 0;
    items[code].push({ assignmentId, title: text(assignment.title) || assignmentId, refused: Number(refusedByAssignment?.[assignmentId]) || 0, exceptStudents });
  });
  const byTitle = (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }) || a.assignmentId.localeCompare(b.assignmentId);
  const groups = GROUPS.map((group) => ({ ...group, items: items[group.code].sort(byTitle) })).filter((group) => group.items.length > 0);
  return {
    classOff: normalizeLatePassPolicy(classPolicy).enabled === false,
    makeupsKnown: known,
    total: groups.reduce((sum, group) => sum + group.items.length, 0),
    groups,
  };
};
