/*
 * WHERE A LATE PASS IS NOT ALLOWED, FOR THE TEACHER
 * (docs/plans/2026-12-07-teacher-view-redesign.md, section 6; the owner's
 * deferred idea of 2026-12-07).
 *
 * The server decides whether a student may use a Late Pass
 * (functions/shared/latePass.mjs evaluateLatePassEligibility). Three of its
 * refusals are about the ASSIGNMENT, not the student or the moment, so a
 * teacher can be shown them ahead of time, grouped by the rule:
 *
 *   test       a quiz, test, Test Cycle, retest or corrections. Never; no
 *              switch reaches past it.                      ('test-assignment')
 *   makeup     a make-up in one of the class's TEAMS make-up rules, with no
 *              choice stored: exempt by default.            ('makeup-assignment')
 *   off        the teacher turned Late Passes off on it.    ('reward-policy-disabled')
 *
 * and one is about the class: Late Passes off for the whole class
 * ('class-disabled').
 *
 * The two predicates here say what the server's say
 * (functions/shared/latePassStore.mjs latePassIsAssessment and
 * isTeamsMakeupAssignment), which the browser cannot import: that module
 * reads the database. tests/platform/latePassNotAllowed.test.mjs runs both
 * over the same assignments and fails if they part.
 *
 * Pure: no React, no Firebase.
 */
import { LATE_PASS_INELIGIBLE, latePassAssignmentAllowed, normalizeLatePassPolicy } from '../../../functions/shared/latePass.mjs';
import { declaresTestCycle } from '../../../functions/shared/testCyclePolicy.mjs';
import { effectiveTeamsMakeupRules } from '../../../functions/shared/teamsMakeupRules.mjs';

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

/*
 * WHAT THE LIST MAY SAY, GIVEN WHAT HAS BEEN READ.
 *
 * The list is built from three reads: the class's Late Pass settings, its
 * TEAMS make-up rules, and the assignments. A read that has not come back, or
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
  assignments: 'the assignments',
});
const readStatus = (read) => (Object.values(READ).includes(read?.status) ? read.status : READ.LOADING);

/**
 * `reads`: `{ policy, makeups, assignments }`, each `{ status, value }`.
 * Returns `{ status, failed: [label] }`: 'failed' when any read failed,
 * else 'loading' while any is out, else 'ready'. A read left out is loading.
 */
export const latePassListStatus = (reads = {}) => {
  const names = Object.keys(READ_LABEL);
  const failed = names.filter((name) => readStatus(reads?.[name]) === READ.FAILED).map((name) => READ_LABEL[name]);
  if (failed.length) return { status: READ.FAILED, failed };
  return { status: names.every((name) => readStatus(reads?.[name]) === READ.READY) ? READ.READY : READ.LOADING, failed: [] };
};

/**
 * The list as the page draws it. Until every read is in: no groups, no
 * count, `allAllowed` false. `allAllowed` ("a Late Pass can be used on every
 * assignment") needs every read in, at least one assignment, passes on for
 * the class and nothing refused.
 */
export const latePassNotAllowedView = ({ reads = {}, assignments = [], secureModeOf, refusedByAssignment } = {}) => {
  const { status, failed } = latePassListStatus(reads);
  if (status !== READ.READY) {
    return { status, failed, classOff: false, makeupsKnown: false, total: null, groups: [], assignmentCount: null, allAllowed: false };
  }
  const makeupIds = reads.makeups.value instanceof Set ? reads.makeups.value : new Set();
  const list = latePassNotAllowed({
    assignments, classPolicy: reads.policy.value || null, makeupIds, secureModeOf, refusedByAssignment,
  });
  const assignmentCount = (Array.isArray(assignments) ? assignments : []).filter((entry) => isObject(entry) && text(entry.id)).length;
  return {
    ...list, status, failed, assignmentCount,
    allAllowed: assignmentCount > 0 && list.total === 0 && list.classOff === false,
  };
};

export const NOT_ALLOWED_GROUP = Object.freeze({ TEST: 'test', MAKEUP: 'makeup', OFF: 'off' });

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
]);

/**
 * `assignments`: the class's assignments to list (the caller chooses which:
 * the current marking period's). `makeupIds`: teamsMakeupAssignmentIds of the
 * class's sync state, or null when it could not be read: make-ups are then
 * not known, and `makeupsKnown` says so. `refusedByAssignment`: tries the
 * server refused, per assignment, when it has counted them.
 *
 * Returns `{ classOff, makeupsKnown, total, groups: [{ id, code, title, rule,
 * change, items: [{ assignmentId, title, refused }] }] }`; a group with
 * nothing in it is left out.
 */
export const latePassNotAllowed = ({
  assignments = [], classPolicy = null, makeupIds = null, secureModeOf = () => false, refusedByAssignment = {},
} = {}) => {
  const known = makeupIds instanceof Set;
  const items = { [NOT_ALLOWED_GROUP.TEST]: [], [NOT_ALLOWED_GROUP.MAKEUP]: [], [NOT_ALLOWED_GROUP.OFF]: [] };
  (Array.isArray(assignments) ? assignments : []).filter(isObject).forEach((assignment) => {
    const assignmentId = text(assignment.id);
    if (!assignmentId) return;
    const entry = { assignmentId, title: text(assignment.title) || assignmentId, refused: Number(refusedByAssignment?.[assignmentId]) || 0 };
    // In the server's order: a test first, then the make-up default, then the switch.
    if (isLatePassAssessment(assignment, { secureMode: secureModeOf(assignment) === true })) { items[NOT_ALLOWED_GROUP.TEST].push(entry); return; }
    const isMakeup = known && makeupIds.has(assignmentId);
    if (latePassAssignmentAllowed(assignment, { isMakeup })) return;
    const byDefault = isMakeup && typeof assignment?.rewardPolicy?.latePassEligible !== 'boolean';
    items[byDefault ? NOT_ALLOWED_GROUP.MAKEUP : NOT_ALLOWED_GROUP.OFF].push(entry);
  });
  const byTitle = (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }) || a.assignmentId.localeCompare(b.assignmentId);
  const groups = GROUPS.map((group) => ({ ...group, items: items[group.id].sort(byTitle) })).filter((group) => group.items.length > 0);
  return {
    classOff: normalizeLatePassPolicy(classPolicy).enabled === false,
    makeupsKnown: known,
    total: groups.reduce((sum, group) => sum + group.items.length, 0),
    groups,
  };
};
