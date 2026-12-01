import { assignmentIsForStudent, getAssignmentDate, getIncludedQuestionIndices } from '../../assignmentLifecycle.js';
import { projectTeacherOverridesForDisplay } from '../grading/canonicalGradeProjection.js';
import { TEST_CYCLE_DISCOVERY, describeTestCycleForStudent } from './testCycleDiscovery.js';
import { SECTION_LABEL } from './lessonSections.js';
import { exitTicketInSentence } from './studentWords.js';
import { assignmentIsArchived, assignmentIsUnpublished } from '../../../functions/shared/assessmentAvailability.mjs';
import { isUnpublishedDraft } from '../assignments/assignmentAvailability.js';

/*
 * "WHAT CHANGED" — READ FROM WHAT THE PLATFORM ALREADY RECORDS.
 *
 * Product decision 6: a read-only list of the things that happened to a
 * student's work since they last looked — results released, a grade their
 * teacher changed (with the teacher's fixed-list reason when there is one),
 * work reopened / extended / excused, new assignments, a retest opening.
 *
 * It is NOT an inbox. Nothing here writes to the server, and nothing here can
 * carry a free-form teacher sentence: every line of text is built from a fixed
 * template, a title and a date. The override records on the student-readable
 * grades document are deliberately free of teacher identity (an integrity
 * zero's `note`, `actor` and `participantRole` live only on the teacher-only
 * incident, functions/shared/integrityOverridePrivacy.mjs) — this module reads
 * the fields it names (`reason`, `at`, `updatedAt`, `score`, `active`,
 * `source`, `sectionRole`, `incidentId`) and never spreads a record, so a note
 * or a teacher's email cannot reach the student's screen through it.
 *
 * Sources (all already on the student's device):
 *   assignments[]                      feedbackReleased / feedbackReleasedAt,
 *                                      createdAt / releaseAt
 *   testCycleGrades[assignmentId]      the server's Test Cycle projection
 *   teacherGradeOverridesByAssignment  per-question and integrity overrides
 *   trackerByAssignment                the student's own question records
 *                                      (grades/{sid}.gradesByAssignment — the
 *                                      raw tracker, before any projection)
 *   controlsByAssignmentId             this student's own controls
 *                                      (studentAssignmentControls.byAssignmentId)
 */

export const WHAT_CHANGED_KIND = Object.freeze({
  RELEASED: 'released',
  GRADE_CHANGED: 'gradeChanged',
  EXCUSED: 'excused',
  EXTENDED: 'extended',
  MORE_ATTEMPTS: 'moreAttempts',
  NEW: 'new',
  RETEST: 'retest',
});

export const WHAT_CHANGED_DEFAULT_LIMIT = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

const ASSIGNMENT_OVERRIDE_KEY = '__assignment';
const SECTION_INTEGRITY_PREFIX = '__sectionIntegrity_';
const SECTION_ZERO_SOURCE = 'teacher-section-zero';

const clean = (value) => String(value ?? '').trim();
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** Any stored time (ms, ISO, Firestore Timestamp or its plain {seconds}) → ms, or null. */
export const toMillis = (value) => {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? value : null;
  if (typeof value?.toMillis === 'function') {
    const ms = Number(value.toMillis());
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value?.toDate === 'function') {
    const date = value.toDate();
    return date instanceof Date && !Number.isNaN(date.getTime()) ? date.getTime() : null;
  }
  if (isObject(value)) {
    const seconds = Number(value.seconds ?? value._seconds);
    if (!Number.isFinite(seconds)) return null;
    const nanos = Number(value.nanoseconds ?? value._nanoseconds) || 0;
    return seconds * 1000 + Math.floor(nanos / 1e6);
  }
  const text = clean(value);
  if (/^\d+$/.test(text)) return Number(text) || null;
  const parsed = Date.parse(text);
  return Number.isNaN(parsed) ? null : parsed;
};

const titleOf = (assignment) => clean(assignment?.title) || clean(assignment?.name) || 'an assignment';

const sectionName = (role) => SECTION_LABEL[clean(role)] || (clean(role) ? clean(role).charAt(0).toUpperCase() + clean(role).slice(1) : '');

const formatDue = (ms) => new Date(ms).toLocaleString('en-US', {
  weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
});

const questionList = (numbers) => {
  const sorted = [...numbers].sort((a, b) => a - b);
  if (sorted.length === 1) return `Question ${sorted[0]}`;
  if (sorted.length === 2) return `Questions ${sorted[0]} and ${sorted[1]}`;
  return `Questions ${sorted.slice(0, -1).join(', ')} and ${sorted[sorted.length - 1]}`;
};

/*
 * Work the teacher has hidden from students — archived, PAUSED (`unpublished`)
 * or still an authoring draft — is never news: Home does not list it either
 * (studentDashboardModel `visible`), and "New: <title>" for a paused lesson
 * would announce work the student cannot open.
 */
const assignmentHidden = (assignment) => assignmentIsArchived(assignment)
  || assignmentIsUnpublished(assignment)
  || isUnpublishedDraft(assignment)
  || ['archived', 'draft', 'deleted'].includes(clean(assignment?.status).toLowerCase());

/*
 * THE ONLY REASONS A STUDENT IS SHOWN: the fixed integrity labels the server
 * writes (functions/index.js ASSIGNMENT_ZERO_REASONS; asserted equal by
 * tests/platform/studentVerifyFixes.test.mjs). Anything else in `reason` — an
 * older record, a hand-edited one — is not shown, so a teacher's free-typed
 * sentence can never reach the student's screen through this list.
 */
export const STUDENT_VISIBLE_REASONS = Object.freeze([
  'Prohibited cellphone use',
  'Unauthorized assistance / cheating',
  'Account or laptop switching',
]);
const fixedReason = (value) => (STUDENT_VISIBLE_REASONS.includes(clean(value)) ? clean(value) : null);

/*
 * WHY A TEACHER CHANGED ONE QUESTION'S GRADE (NV15).
 *
 * A per-question correction carries the fixed reason the teacher picked
 * (responseInspector.mjs OVERRIDE_REASONS) — the label only, never the
 * teacher's note. "Other" tells a student nothing, so it is not shown;
 * corrections saved before the label was kept show none.
 */
export const CORRECTION_REASONS = Object.freeze([
  'Correct response was incorrectly graded',
  'Equivalent answer accepted by teacher',
  'Partial credit awarded',
  'Platform/grader issue',
]);
const correctionReason = (value) => (CORRECTION_REASONS.includes(clean(value)) ? clean(value) : null);

// One reason for every changed question, or each reason with its questions.
const correctionReasonText = (reasonByNumber) => {
  const byReason = new Map();
  reasonByNumber.forEach(([number, reason]) => {
    if (!reason) return;
    byReason.set(reason, [...(byReason.get(reason) || []), number]);
  });
  if (!byReason.size) return null;
  const allShareOne = byReason.size === 1 && reasonByNumber.every(([, reason]) => reason);
  if (allShareOne) return [...byReason.keys()][0];
  return [...byReason.entries()].map(([reason, numbers]) => `${reason} (${questionList(numbers)})`).join('; ');
};

/* ---- one assignment's events -------------------------------------------- */

const releasedAndRetest = ({ assignment, projection, nowValue }) => {
  const items = [];
  const title = titleOf(assignment);
  let releasedAt = null;
  let released = assignment.feedbackReleased === true || Boolean(assignment.feedbackReleasedAt);
  if (released) releasedAt = toMillis(assignment.feedbackReleasedAt);

  const view = isObject(projection) ? projection : null;
  if (view) {
    const described = describeTestCycleForStudent({ assignment, projection: view, nowValue });
    const stage = clean(view.stage);
    const changedAt = Number(view.stageChangedAt) || null;
    const key = described?.key || null;
    if (key === TEST_CYCLE_DISCOVERY.RETEST_READY || key === TEST_CYCLE_DISCOVERY.RETEST_IN_PROGRESS) {
      items.push({ kind: WHAT_CHANGED_KIND.RETEST, at: changedAt, text: `Retest ready: ${title}` });
      // The retest is the newer fact; the earlier release is subsumed by it.
      return items;
    }
    const cycleReleased = ['corrections', 'passed', 'complete', 'retestReady'].includes(stage)
      || (view.recordedGrade !== null && view.recordedGrade !== undefined && view.recordedGrade !== '')
      || [TEST_CYCLE_DISCOVERY.CORRECTIONS, TEST_CYCLE_DISCOVERY.COMPLETE, TEST_CYCLE_DISCOVERY.RETEST_PREPARING].includes(key);
    if (described && cycleReleased) {
      released = true;
      if (changedAt && (!releasedAt || changedAt > releasedAt)) releasedAt = changedAt;
    }
  }
  if (released) items.push({ kind: WHAT_CHANGED_KIND.RELEASED, at: releasedAt, text: `Results released: ${title}` });
  return items;
};

/*
 * A per-question override is bound to the attempt it was made on
 * (functions/shared/responseInspector.mjs overrideAppliesToRecord): once the
 * student re-attempts, the gradebook stops applying it. Ask the SAME browser
 * projection the gradebook uses whether it still applies — never a copy of its
 * rule. With no record for the question there is nothing the override can
 * apply to, so it is not claimed as a change.
 */
const PROBE = 'whatChanged';
const overrideStillApplies = (record, override) => {
  if (!isObject(record)) return false;
  const projected = projectTeacherOverridesForDisplay({ [PROBE]: { q: record } }, { [PROBE]: { q: override } });
  return projected?.[PROBE]?.q?.teacherGradeOverrideDisplay === override;
};

const gradeChanges = ({ assignment, overrides, tracker }) => {
  if (!isObject(overrides)) return [];
  const title = titleOf(assignment);
  const items = [];
  const questions = [];
  const questionReasons = [];
  let questionsAt = null;
  const incidents = new Map();
  let includedIndices = null;

  Object.keys(overrides).forEach((key) => {
    const record = overrides[key];
    if (!isObject(record) || record.active !== true) return;
    if (key === ASSIGNMENT_OVERRIDE_KEY) {
      items.push({
        kind: WHAT_CHANGED_KIND.GRADE_CHANGED,
        keySuffix: 'assignment',
        at: toMillis(record.at) ?? toMillis(record.updatedAt),
        text: `Your teacher updated your grade on ${title}`,
        reasonText: fixedReason(record.reason),
      });
      return;
    }
    // The section's bookkeeping entry (previous scores, incident id) — the
    // per-question entries it wrote carry the reason and time.
    if (key.startsWith(SECTION_INTEGRITY_PREFIX)) return;
    if (!/^\d+$/.test(key)) return;
    const at = toMillis(record.updatedAt) ?? toMillis(record.at);
    if (clean(record.source) === SECTION_ZERO_SOURCE) {
      const incident = clean(record.incidentId) || `section-${clean(record.sectionRole)}`;
      const existing = incidents.get(incident);
      incidents.set(incident, {
        at: Math.max(existing?.at || 0, at || 0) || null,
        sectionRole: clean(record.sectionRole) || existing?.sectionRole || '',
        reason: clean(record.reason) || existing?.reason || '',
      });
      return;
    }
    if (!overrideStillApplies(isObject(tracker) ? tracker[key] : null, record)) return;
    // Numbered as Review My Work numbers it (functions/lib/reviewMyWork.js):
    // position among the questions the teacher has not excluded. An override
    // on an excluded question changes no grade, so it is not news.
    includedIndices = includedIndices || getIncludedQuestionIndices(assignment);
    const position = includedIndices.indexOf(Number(key));
    if (position < 0) return;
    questions.push(position + 1);
    questionReasons.push([position + 1, correctionReason(record.reason)]);
    if (at && (!questionsAt || at > questionsAt)) questionsAt = at;
  });

  if (questions.length) {
    items.push({
      kind: WHAT_CHANGED_KIND.GRADE_CHANGED,
      keySuffix: 'questions',
      at: questionsAt,
      text: `Your teacher updated your grade on ${title} (${questionList(questions)})`,
      reasonText: correctionReasonText(questionReasons),
    });
  }
  incidents.forEach((incident, incidentKey) => {
    const section = sectionName(incident.sectionRole);
    items.push({
      kind: WHAT_CHANGED_KIND.GRADE_CHANGED,
      keySuffix: `section:${incidentKey}`,
      at: incident.at,
      text: `Your teacher updated your grade on ${title}${section ? ` (${section})` : ''}`,
      reasonText: fixedReason(incident.reason),
    });
  });
  return items;
};

const controlChanges = ({ assignment, control, studentId, extensionWords = null, nowValue = Date.now() }) => {
  if (!isObject(control)) return [];
  const title = titleOf(assignment);
  if (control.excused === true) {
    // Excused work needs nothing more, so nothing else about it is news.
    return [{ kind: WHAT_CHANGED_KIND.EXCUSED, at: null, text: `${title} is excused` }];
  }
  const items = [];
  const extended = Boolean(control.lateDueAt) || Boolean(control.extension);
  /*
   * "REOPENED" IS NOT NEWS BY ITSELF (student pass 3, NAV-14, then NAV-16).
   *
   * The flag opens nothing and moves no date (studentAssignmentOverrides.mjs:
   * "neither opens a closed assignment — only an extension does"). "Lesson 3
   * was reopened" led to a result page saying the grade "can no longer
   * change"; NAV-14 then listed it only while the lesson was open, as "open
   * for you until <the class's own date>" — which is true of every student,
   * so nothing had changed for this one. The owner decided (NV08,
   * 2026-10-23) that students are not told "reopened" at all: only a real
   * change is listed, an extension, in its own line below ("You have more
   * time on …"), whose date the lifecycle applies to this student.
   */
  // An extension whose date has passed is no longer more time: "now due
  // <yesterday>" was not true any more (pass 3, wave 6 "Found here").
  const extendedDueAt = extended ? getAssignmentDate(assignment, 'late', studentId, { privateOverride: control }) : null;
  if (extended && !(extendedDueAt && extendedDueAt.getTime() < nowValue)) {
    items.push({
      kind: WHAT_CHANGED_KIND.EXTENDED,
      at: toMillis(control.extension?.grantedAt),
      text: extendedDueAt ? `You have more time on ${title} — now due ${formatDue(extendedDueAt.getTime())}` : `You have more time on ${title}`,
      // Why, in the words every screen uses. On Home too (owner 2026-11-30),
      // unlike a grade change's reason.
      whyText: extensionWords?.why || null,
    });
  }
  if (control.dolAttemptGrant && Number(control.dolAttemptGrant.extraAttempts) > 0) {
    items.push({
      kind: WHAT_CHANGED_KIND.MORE_ATTEMPTS,
      at: toMillis(control.dolAttemptGrant.changedAt),
      text: `You have another try on the ${exitTicketInSentence} for ${title}`,
    });
  }
  return items;
};

// Any question the student has worked on (a recorded attempt or status).
const trackerStarted = (tracker) => isObject(tracker) && Object.values(tracker).some((record) => isObject(record)
  && (Number(record.attemptCount) > 0 || Number(record.totalAttempts) > 0
    || ['correct', 'expired', 'attempted', 'partial'].includes(clean(record.status).toLowerCase())));

/*
 * "New" means new to the student: released, not started, and still open.
 * A lesson they have worked on, or one whose final due date has passed, is
 * not news however recently it was released (release-candidate QA m13).
 */
const newAssignment = ({ assignment, tracker, studentId, control, nowValue }) => {
  const created = toMillis(assignment.createdAt);
  const release = getAssignmentDate(assignment, 'release')?.getTime() ?? null;
  const at = Math.max(created || 0, release || 0) || null;
  if (!at || at > nowValue) return [];
  if (trackerStarted(tracker)) return [];
  // The student's own final date, a private extension included.
  const own = { privateOverride: isObject(control) ? control : undefined };
  const finalDue = getAssignmentDate(assignment, 'late', studentId, own)?.getTime() ?? getAssignmentDate(assignment, 'due', studentId, own)?.getTime() ?? null;
  if (finalDue !== null && finalDue < nowValue) return [];
  return [{ kind: WHAT_CHANGED_KIND.NEW, at, text: `New: ${titleOf(assignment)}` }];
};

/**
 * Everything that changed for this student, newest first.
 *
 * Items with no recorded time (excused, reopened) have `at: null` unless the
 * caller remembered when this device first saw them (`firstSeenByKey`, from
 * rememberWhatChangedFirstSeen); untimed items are never "new" and sort last.
 */
export const buildWhatChanged = ({
  studentId = null,
  classId = null,
  classPeriod = null,
  assignments = [],
  testCycleGrades = {},
  teacherGradeOverridesByAssignment = {},
  trackerByAssignment = {},
  controlsByAssignmentId = {},
  // Why each extension was given (useMyExtensionReasons); empty until loaded.
  extensionWordsByAssignmentId = {},
  nowValue = Date.now(),
  windowDays = 14,
  seenAt = 0,
  firstSeenByKey = null,
  limit = WHAT_CHANGED_DEFAULT_LIMIT,
} = {}) => {
  const now = toMillis(nowValue) ?? Date.now();
  const oldest = now - Math.max(0, Number(windowDays) || 0) * DAY_MS;
  const seen = Number(seenAt) || 0;
  const firstSeen = isObject(firstSeenByKey) ? firstSeenByKey : {};
  const byKey = new Map();

  (Array.isArray(assignments) ? assignments : []).forEach((assignment) => {
    const assignmentId = clean(assignment?.id);
    if (!assignmentId || assignmentHidden(assignment)) return;
    if (!assignmentIsForStudent(assignment, { classId, classPeriod })) return;
    const control = controlsByAssignmentId?.[assignmentId] || null;
    const events = [
      ...releasedAndRetest({ assignment, projection: testCycleGrades?.[assignmentId], nowValue: now }),
      ...gradeChanges({
        assignment,
        overrides: teacherGradeOverridesByAssignment?.[assignmentId],
        tracker: trackerByAssignment?.[assignmentId],
      }),
      ...controlChanges({ assignment, control, studentId, extensionWords: extensionWordsByAssignmentId?.[assignmentId] || null, nowValue: now }),
      ...(control?.excused === true ? [] : newAssignment({ assignment, tracker: trackerByAssignment?.[assignmentId], studentId, control, nowValue: now })),
    ];
    events.forEach((event) => {
      const key = `${event.kind}:${assignmentId}${event.keySuffix ? `:${event.keySuffix}` : ''}`;
      const at = event.at ?? (Number(firstSeen[key]) || null);
      if (at !== null && at < oldest) return;
      const item = {
        key,
        kind: event.kind,
        assignmentId,
        title: titleOf(assignment),
        at,
        text: event.text,
        reasonText: event.reasonText ?? null,
        ...(event.whyText ? { whyText: event.whyText } : {}),
        unseen: at !== null && at > seen,
      };
      const existing = byKey.get(key);
      if (!existing || (item.at || 0) > (existing.at || 0)) byKey.set(key, item);
    });
  });

  return [...byKey.values()]
    .sort((a, b) => {
      if (a.at === null && b.at !== null) return 1;
      if (b.at === null && a.at !== null) return -1;
      if (a.at !== b.at) return (b.at || 0) - (a.at || 0);
      return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    })
    .slice(0, Math.max(0, Number(limit) || WHAT_CHANGED_DEFAULT_LIMIT));
};

/* ---- per-device "seen" ---------------------------------------------------
 * Best effort, like the Test Cycle "new" badge: losing it only loses a
 * marker, never a state. Every storage call is guarded — private windows and
 * blocked storage throw.
 */
const SEEN_PREFIX = 'mm-what-changed-seen:';
const FIRST_SEEN_PREFIX = 'mm-what-changed-first-seen:';

const storage = () => {
  try { return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null; } catch { return null; }
};

export const whatChangedSeenKey = (studentId) => `${SEEN_PREFIX}${clean(studentId)}`;

export const readWhatChangedSeenAt = (studentId) => {
  if (!clean(studentId)) return 0;
  try {
    const value = Number(storage()?.getItem(whatChangedSeenKey(studentId)) || 0);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch { return 0; }
};

export const markWhatChangedSeen = (studentId, ms = Date.now()) => {
  if (!clean(studentId)) return;
  try { storage()?.setItem(whatChangedSeenKey(studentId), String(Number(ms) || Date.now())); } catch { /* best effort */ }
};

/**
 * For items with no recorded time: remember when this device first saw each
 * key, so "Unit 3 is excused" becomes new once and then ages out with the
 * window like everything else. Returns the map to pass as `firstSeenByKey`.
 */
export const rememberWhatChangedFirstSeen = (studentId, keys = [], nowValue = Date.now()) => {
  if (!clean(studentId)) return {};
  const storageKey = `${FIRST_SEEN_PREFIX}${clean(studentId)}`;
  let map = {};
  try {
    const parsed = JSON.parse(storage()?.getItem(storageKey) || '{}');
    map = isObject(parsed) ? parsed : {};
  } catch { map = {}; }
  const live = new Set(keys.map(clean).filter(Boolean));
  const next = {};
  live.forEach((key) => { next[key] = Number(map[key]) || Number(nowValue) || Date.now(); });
  try { storage()?.setItem(storageKey, JSON.stringify(next)); } catch { /* best effort */ }
  return next;
};

/*
 * HOME'S "N UPDATES →" LINE (student pass 3, NAV-6).
 *
 * "What changed" sits below the work on Home, so a student who never scrolls
 * never saw it. Under "Do this next" one line now counts what is new, and
 * pressing it goes to the list. The list marks itself seen only once it has
 * been on screen (WhatChangedList), so the count is honest next time too.
 */
export const countUnseenWhatChanged = (items = []) => (Array.isArray(items) ? items : [])
  .filter((item) => item?.unseen === true).length;

export const whatChangedUpdatesLabel = (count) => {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  if (!n) return null;
  return `${n} ${n === 1 ? 'update' : 'updates'}`;
};

/** Keys of the untimed (state) items, for rememberWhatChangedFirstSeen. */
export const untimedWhatChangedKeys = (items = []) => (Array.isArray(items) ? items : [])
  .filter((item) => item && item.kind === WHAT_CHANGED_KIND.EXCUSED)
  .map((item) => item.key);
