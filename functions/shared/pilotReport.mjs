// THE PILOT RESULTS REPORT: THE CALCULATION
// (docs/plans/2026-12-11-pilot-results-report-design.md, decided by the owner
// 2026-12-11).
//
// One calculation, three versions:
//
//   teacher   each student by name: weeks active, assignments complete, the
//             grading counts. For the teacher of record and the district's
//             admins; never stored, never leaves the district.
//   class     the class's numbers, with NO student in them.
//   pilot     the whole pilot's numbers, with no student and NO TEACHER in
//             them: the only version the company may quote.
//
// The class and pilot versions are fixed lists of named numbers
// (PILOT_CLASS_FIELDS, PILOT_WHOLE_FIELDS); tests/platform/pilotReport.test.mjs
// fails if either gains another field or carries any text that is not a week,
// a course or one of the two "hidden" words.
//
// ONE PRINTING RULE (decision D1, 2026-12-12, after the audit's second pass)
// for the class and pilot versions, what a district sees and exports: every
// printed count is rounded to the nearest 5, every share is a whole percent
// computed from rounded counts, and a figure with fewer than 10 students
// behind it prints nothing ("fewer than 5", "too few to show"). The students
// behind a figure are that week's enrolled set for a weekly figure and today's
// roster for the others, never the leavers (D3). A class under 10 is left out
// of the pilot's figures (D2). The teacher's version stays exact, as a teacher
// is entitled to their own students' records, and carries no pilot or other
// class's figure. tests/platform/pilotReportPrintingRule.test.mjs holds the
// rule over generated worlds. The number of classes, of teachers and of weeks
// are about the pilot, not about children, and are not rounded.
//
// THE DEFINITIONS (decisions 2 and 3):
//   - A student is ACTIVE in a week (Monday to Sunday, the school's time zone)
//     if the server recorded at least one answered question from them that
//     week. The gatherer (functions/lib/pilotReportGatherer.js) works that out.
//   - A student COUNTS in a class from the later of the pilot's first week and
//     the week their JOINER RULE gives (pilot.joinerRule, JOINER_RULES):
//       'firstAnswer'    (as decided, the default) the week of their first
//                        recorded answer. Known cost: an enrolled student who
//                        first answers in week 2 looks like a joiner, leaves
//                        week 1's denominator and lifts week 1's share.
//       'recordCreated'  (the fix put to the owner, 2026-12-11) the week their
//                        student record was created; a record with no date
//                        counts from week 1.
//     Either way a student with neither counts from the first week: an
//     enrolled student who never used MathMaster is in the denominator. A
//     student who has left the class is not on its roster and is in no week.
//   - An assignment is COMPLETE for a student as the gradebook says
//     (src/platform/teacher/assignmentProgress.js studentAssignmentProgress),
//     worked out here from the shared rules (assignmentCompletionState):
//     tests/platform/pilotReportCompletionParity.test.mjs holds the two equal.
//
// Pure and shared: no database, no clock (the caller passes the weeks).

import { normalizeQuestionRecord } from './attemptPolicy.mjs';
import { resolveStudentWorkload, workloadItemsFromAssignment } from './reducedWorkload.mjs';
import { isTestCycleAssignment } from './testCyclePolicy.mjs';
import { WEEK_TIME_ZONE, shiftWeekKey, weekKeyFor } from './weeklyPathGrade.mjs';

export const HIDDEN_COUNT = 'fewer than 5';
export const HIDDEN_SHARE = 'too few to show';
export const SMALL_COUNT = 5;
export const SMALL_GROUP = 10;
export const DEFAULT_WEEKLY_TARGET = 0.8;

/** When a student starts counting in a class (see above). The default stays 'firstAnswer' until the owner answers. */
export const JOINER_RULES = Object.freeze({ FIRST_ANSWER: 'firstAnswer', RECORD_CREATED: 'recordCreated' });
export const DEFAULT_JOINER_RULE = JOINER_RULES.FIRST_ANSWER;

/** The class version: these fields, and no others. */
export const PILOT_CLASS_FIELDS = Object.freeze([
  'course',
  'weeks',
  'weeksCounted',
  'target',
  'enrolledFirstWeek',
  'enrolledLastWeek',
  'enrolledByWeek',
  'leftDuringPilot',
  'weeksReconstructed',
  'activeShareByWeek',
  'weeksAtOrAboveTarget',
  'weeksNotShown',
  'assignmentsCounted',
  'completionShare',
  'completionMedianByAssignment',
  'answersRecorded',
  'gradesSentToGradebook',
  'gradesChangedByHand',
]);

/** The whole-pilot version: these fields, and no others. No course (a course with one class would name it), no teacher. */
export const PILOT_WHOLE_FIELDS = Object.freeze([
  'classesCount',
  'teachersCount',
  'weeks',
  'weeksCounted',
  'target',
  'enrolledFirstWeek',
  'enrolledLastWeek',
  'enrolledByWeek',
  'leftDuringPilot',
  'weeksReconstructed',
  'activeShareByWeek',
  'weeksAtOrAboveTarget',
  'weeksNotShown',
  'assignmentsCounted',
  'completionShare',
  'completionMedianByAssignment',
  'answersRecorded',
  'gradesSentToGradebook',
  'gradesChangedByHand',
  'studentsInSmallClassesNotIncluded',
]);

/** The grading counts the gatherer gives for each student, over the pilot's weeks. */
export const GRADING_COUNTS = Object.freeze(['answersRecorded', 'gradesSentToGradebook', 'gradesChangedByHand']);

const text = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
const WEEK_KEY = /^\d{4}-\d{2}-\d{2}$/;

// --- Weeks -----------------------------------------------------------------------------

/**
 * The pilot's weeks: every Monday from the first to the last, less the weeks
 * with no school (`skipWeeks`). Week keys are Monday dates, as weekKeyFor gives.
 */
export const pilotWeeks = ({ firstWeek, lastWeek, skipWeeks = [] } = {}) => {
  if (!WEEK_KEY.test(text(firstWeek)) || !WEEK_KEY.test(text(lastWeek))) throw new Error('A pilot needs its first and last week as Monday dates (YYYY-MM-DD).');
  if (shiftWeekKey(firstWeek, 0) !== firstWeek || shiftWeekKey(lastWeek, 0) !== lastWeek) throw new Error('A pilot week is a Monday.');
  if (lastWeek < firstWeek) throw new Error('A pilot ends after it starts.');
  const skip = new Set((Array.isArray(skipWeeks) ? skipWeeks : []).map(text));
  const weeks = [];
  for (let week = firstWeek; week <= lastWeek; week = shiftWeekKey(week, 1)) {
    if (!skip.has(week)) weeks.push(week);
    if (weeks.length > 60) throw new Error('A pilot is at most 60 weeks.');
  }
  return weeks;
};

const zoneOffsetMs = (instant, timeZone) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(new Date(instant)).map((part) => [part.type, part.value]));
  const asUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
  return asUtc - Math.floor(instant / 1000) * 1000;
};

/** The week (its Monday) an instant falls in, in the school's time zone. */
export const weekKeyOf = (instantMs, { timeZone = WEEK_TIME_ZONE } = {}) => weekKeyFor(instantMs, 1, { timeZone });

/** The instant a week starts (Monday 00:00 in the school's time zone) and the instant the next starts. */
export const weekRange = (weekKey, { timeZone = WEEK_TIME_ZONE } = {}) => {
  const midnight = (key) => {
    const naive = Date.parse(`${key}T00:00:00Z`);
    let guess = naive - zoneOffsetMs(naive, timeZone);
    guess = naive - zoneOffsetMs(guess, timeZone);
    return guess;
  };
  const startMs = midnight(weekKey);
  const endMs = midnight(shiftWeekKey(weekKey, 1));
  if (weekKeyFor(startMs, 1, { timeZone }) !== weekKey || weekKeyFor(endMs - 1, 1, { timeZone }) !== weekKey) {
    throw new Error(`Week ${weekKey} could not be placed in ${timeZone}.`);
  }
  return { startMs, endMs };
};

/** The pilot's weeks that have ENDED at `nowMs`: the week in progress is not scored (audit finding 12). */
export const completedPilotWeeks = (weeks, nowMs, { timeZone = WEEK_TIME_ZONE } = {}) => (
  (weeks || []).filter((week) => weekRange(week, { timeZone }).endMs <= nowMs)
);

// --- Completion, as the gradebook says it ------------------------------------------------

export const ASSIGNMENT_OVERRIDE_KEY = '__assignment';
export const COMPLETION_STATE = Object.freeze({ COMPLETE: 'complete', IN_PROGRESS: 'inProgress', NOT_STARTED: 'notStarted' });

// The gradebook's own test for whether a per-question override shows
// (src/platform/grading/canonicalGradeProjection.js overrideApplies).
const overrideApplies = (record, override) => {
  if (!record || override?.active !== true || !Number.isFinite(Number(override.score))) return false;
  if (override.persistent === true && override.source === 'teacher-section-zero') return true;
  if (Number(override.totalAttempts) !== Number(record.totalAttempts ?? record.attemptCount ?? 0)) return false;
  if (Number(override.variantIndex) !== Number(record.variantIndex ?? 0)) return false;
  if (String(override.submissionId || '')) return String(override.submissionId) === String(record.lastSubmissionId || '');
  return Boolean(String(override.lastAttemptAt || ''))
    && String(override.lastAttemptAt) === String(record.lastAttemptAt || record.academicOccurredAt || '');
};

/**
 * Whether one student has finished one assignment, from their grades record:
 * complete (a whole-assignment override, or every question they are
 * responsible for answered), not started (none answered), or in progress.
 *
 * KNOWN DIFFERENCES from the gradebook, both rare and both listed on the
 * report: a Practice Pass (the gradebook drops Practice for that student; the
 * server does not see the pass here) and a held section recovery. Test cycle
 * assignments are not "assignments" in this report and are left out by the
 * caller (isCountedAssignment).
 */
export const assignmentCompletionState = ({ gradeRecord = null, assignment = null } = {}) => {
  const assignmentId = text(assignment?.id);
  const assignmentOverride = gradeRecord?.teacherGradeOverridesByAssignment?.[assignmentId]?.[ASSIGNMENT_OVERRIDE_KEY];
  if (assignmentOverride?.active === true && Number.isFinite(Number(assignmentOverride.score))) return COMPLETION_STATE.COMPLETE;
  const trackers = gradeRecord?.gradesByAssignment || {};
  const tracker = Object.hasOwn(trackers, assignmentId) ? trackers[assignmentId] : null;
  if (!tracker) return COMPLETION_STATE.NOT_STARTED;
  const overrides = gradeRecord?.teacherGradeOverridesByAssignment?.[assignmentId] || {};
  const base = workloadItemsFromAssignment(assignment || {}).map((item) => item.storageIndex);
  const workload = gradeRecord?.profile
    ? resolveStudentWorkload({ assignment, profile: gradeRecord.profile, baseIndices: base, tracker })
    : null;
  const omitted = new Set(workload?.omitted || []);
  const required = base.filter((index) => !omitted.has(index));
  if (!required.length) return COMPLETION_STATE.NOT_STARTED;
  let answered = 0;
  required.forEach((index) => {
    const record = tracker?.[index];
    const status = overrideApplies(record, overrides?.[index])
      ? (Number(overrides[index].score) >= 100 ? 'correct' : 'attempted')
      : normalizeQuestionRecord(record).status;
    if (status !== 'unattempted') answered += 1;
  });
  if (answered === 0) return COMPLETION_STATE.NOT_STARTED;
  return answered === required.length ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS;
};

/** Whether an assignment counts toward completion: not a test cycle. */
export const isCountedAssignment = (assignment) => Boolean(assignment) && !isTestCycleAssignment(assignment);

// --- The one printing rule (the lead's decision D1, 2026-12-12) -------------------------------------
//
// In the class and pilot versions (what a district sees and exports): every printed count is rounded to the
// nearest ROUND_TO, every share is a whole percent computed from ROUNDED counts, and a figure about fewer than
// SMALL_GROUP students prints nothing. So each printed count carries at least plus or minus 2, and no sum or
// difference of printed figures pins a group of 1 to 9 students more tightly than that
// (tests/platform/pilotReportPrintingRule.test.mjs). The teacher's own version is exact, and carries no figure
// of the pilot or of another class.

export const ROUND_TO = 5;
export const roundToFive = (count) => ROUND_TO * Math.round(count / ROUND_TO);
const printCount = (count, studentsBehind) => (studentsBehind < SMALL_GROUP ? HIDDEN_COUNT : roundToFive(count));
const printShare = (numerator, denominator, studentsBehind) => {
  if (studentsBehind < SMALL_GROUP) return HIDDEN_SHARE;
  const below = roundToFive(denominator);
  return below > 0 ? Math.round((100 * roundToFive(numerator)) / below) : HIDDEN_SHARE;
};
const median = (values) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

// --- The calculation ----------------------------------------------------------------------

/**
 * The input, as the gatherer builds it (every field required unless said):
 *
 *   pilot        { weeks: [weekKey], target?, joinerRule? }   (pilotWeeks gives the weeks)
 *   classes      [{ classId, course, name?, teachers: [email] }]
 *   memberships  [{ studentId, classId }]        (a student may be in several)
 *   students     { [studentId]: { name?, firstAnswerWeek: weekKey|null, recordCreatedWeek: weekKey|null,
 *                  activeWeeks: [weekKey], grading: { the three counts } } }
 *   assignments  [{ assignmentId, classIds: [classId] }]   (counted ones only)
 *   completion   { [studentId]: { [assignmentId]: COMPLETION_STATE } }
 */
/**
 * ONE PILOT WEEK, AS IT WAS (design section 11; audit findings 5, 6, 7, 9): for each class, who was on the roster,
 * who was active, and the assignments due that week with their due dates then. Built when the week has ended and
 * stored once; buildPilotReport reads a week that has one from it and never recomputes it. Every list is sorted and
 * every key in a fixed order, so the same week gives the same document byte for byte.
 *
 *   week         weekKey
 *   classes      [{ classId }]
 *   memberships  [{ studentId, classId }]   (the roster at the week's end; a disabled student is not on it)
 *
 * Each class's entry holds its members and active students, and their counts (enrolledCount, activeCount). The
 * counts are history: when a student is forgotten (functions/lib/pilotSnapshotStore.js forgetStudent) they leave
 * the lists and the counts stay as they were, so every printed figure stays as it was (decision D4).
 *   students     { [studentId]: { activeWeeks: [weekKey] } }
 *   assignments  [{ assignmentId, classIds, dueWeek, dueAt }]   (published, not archived, due that week)
 */
export const WEEK_SNAPSHOT_SCHEMA = 2;
export const buildWeekSnapshot = ({ week, classes = [], memberships = [], students = {}, assignments = [] } = {}) => {
  if (!WEEK_KEY.test(text(week))) throw new Error('A week snapshot needs its week (a Monday date).');
  const classIds = [...new Set(classes.map((entry) => text(entry.classId)).filter(Boolean))].sort();
  const entries = classIds.map((classId) => {
    const members = [...new Set(memberships.filter((m) => text(m.classId) === classId).map((m) => text(m.studentId)).filter(Boolean))].sort();
    const active = members.filter((id) => (students[id]?.activeWeeks || []).includes(week));
    const assignmentsDue = assignments
      .filter((assignment) => text(assignment.dueWeek) === week && (assignment.classIds || []).map(text).includes(classId))
      .map((assignment) => ({ assignmentId: text(assignment.assignmentId), dueAt: text(assignment.dueAt) || null }))
      .sort((left, right) => (left.assignmentId < right.assignmentId ? -1 : left.assignmentId > right.assignmentId ? 1 : 0));
    return [classId, { enrolledCount: members.length, activeCount: active.length, members, active, assignmentsDue }];
  });
  return { schemaVersion: WEEK_SNAPSHOT_SCHEMA, week, classes: Object.fromEntries(entries) };
};

export const buildPilotReport = ({ pilot = {}, classes = [], memberships = [], students = {}, assignments = [], completion = {}, weekSnapshots = {} } = {}) => {
  const weeks = [...(pilot.weeks || [])];
  if (!weeks.length) throw new Error('A pilot report needs at least one week.');
  const target = Number.isFinite(Number(pilot.target)) ? Number(pilot.target) : DEFAULT_WEEKLY_TARGET;
  const firstWeek = weeks[0];
  const lastWeek = weeks[weeks.length - 1];
  const classById = new Map(classes.map((entry) => [text(entry.classId), entry]));

  const membersOf = new Map(classes.map((entry) => [text(entry.classId), new Set()]));
  memberships.forEach(({ studentId, classId }) => {
    const id = text(studentId);
    if (id && membersOf.has(text(classId)) && students[id]) membersOf.get(text(classId)).add(id);
  });
  // A week with a snapshot is read from it (design section 11): who was enrolled, who was active, what was due.
  const snapshotOf = (week) => {
    const snapshot = weekSnapshots?.[week];
    return snapshot && snapshot.week === week ? snapshot : null;
  };
  const assignmentsOf = new Map(classes.map((entry) => [text(entry.classId), []]));
  const countAssignment = (classId, assignmentId) => {
    if (assignmentsOf.has(classId) && !assignmentsOf.get(classId).includes(assignmentId)) assignmentsOf.get(classId).push(assignmentId);
  };
  weeks.forEach((week) => Object.entries(snapshotOf(week)?.classes || {}).forEach(([classId, entry]) => (
    (entry.assignmentsDue || []).forEach(({ assignmentId }) => countAssignment(text(classId), text(assignmentId)))
  )));
  assignments.forEach((assignment) => {
    if (assignment.dueWeek && snapshotOf(text(assignment.dueWeek))) return; // that week's snapshot says what was due
    (assignment.classIds || []).map(text).forEach((classId) => countAssignment(classId, text(assignment.assignmentId)));
  });

  const joinerRule = text(pilot.joinerRule) || DEFAULT_JOINER_RULE;
  if (!Object.values(JOINER_RULES).includes(joinerRule)) throw new Error(`Unknown joiner rule "${joinerRule}".`);
  const joinWeekField = joinerRule === JOINER_RULES.RECORD_CREATED ? 'recordCreatedWeek' : 'firstAnswerWeek';
  const startWeekOf = (studentId) => {
    const joined = text(students[studentId]?.[joinWeekField]);
    return joined && joined > firstWeek ? joined : firstWeek;
  };
  const enrolledIn = (studentId, week) => week >= startWeekOf(studentId);
  const activeIn = (studentId, week) => {
    const snapshot = snapshotOf(week);
    if (snapshot) return Object.values(snapshot.classes || {}).some((entry) => (entry.active || []).includes(studentId));
    return (students[studentId]?.activeWeeks || []).includes(week);
  };
  // How many of a week's enrolled and active in some classes are no longer in its lists (forgotten): each class's
  // stored count less its list. A forgotten student who was in two of the classes counts in each (the stored
  // counts are per class); that is at most one more per such student, and printed rounded.
  const forgottenIn = (classIds, week) => {
    const snapshot = snapshotOf(week);
    if (!snapshot) return { enrolled: 0, active: 0 };
    return classIds.reduce((sum, classId) => {
      const entry = snapshot.classes?.[classId];
      if (!entry) return sum;
      const count = (stored, list) => (Number.isInteger(stored) ? Math.max(0, stored - (list || []).length) : 0);
      return { enrolled: sum.enrolled + count(entry.enrolledCount, entry.members), active: sum.active + count(entry.activeCount, entry.active) };
    }, { enrolled: 0, active: 0 });
  };
  // Who was active among a group's enrolled in a week: the week's snapshot's lists for those classes, or the records.
  const activeAmong = (classIds, week, set) => {
    const snapshot = snapshotOf(week);
    if (!snapshot) return [...set].filter((id) => activeIn(id, week)).length;
    const active = new Set(classIds.flatMap((classId) => (snapshot.classes?.[classId]?.active || []).map(text)));
    return [...set].filter((id) => active.has(id)).length;
  };
  // Who was enrolled in some classes in a week: the week's snapshot, or today's roster and the joiner rule.
  const enrolledSet = (classIds, week) => {
    const snapshot = snapshotOf(week);
    const set = new Set();
    classIds.forEach((classId) => {
      if (snapshot) (snapshot.classes?.[classId]?.members || []).forEach((id) => set.add(text(id)));
      else membersOf.get(classId).forEach((id) => { if (enrolledIn(id, week)) set.add(id); });
    });
    return set;
  };
  const weeksReconstructed = weeks.filter((week) => !snapshotOf(week)).length;
  const stateOf = (studentId, assignmentId) => completion?.[studentId]?.[assignmentId] || COMPLETION_STATE.NOT_STARTED;

  // The numbers for a set of students (today's roster) and the (student, assignment) pairs they are responsible for,
  // printed by the one rule. The size test uses the students actually behind each figure (decision D3): a week's
  // figures that week's enrolled set; the grading counts, the leavers' count and completion today's roster (never
  // the leavers, who are not behind them).
  const numbersFor = (studentIds, pairs, groupClassIds) => {
    const weekSets = weeks.map((week) => enrolledSet(groupClassIds, week));
    const forgotten = weeks.map((week) => forgottenIn(groupClassIds, week));
    const roster = studentIds.length;
    const enrolledByWeek = weekSets.map((set, index) => set.size + forgotten[index].enrolled);
    const activeByWeek = weekSets.map((set, index) => activeAmong(groupClassIds, weeks[index], set) + forgotten[index].active);
    // On an earlier week's roster and on no roster of the group now.
    const current = new Set(studentIds);
    const ever = new Set(weekSets.flatMap((set) => [...set]));
    const left = [...ever].filter((id) => !current.has(id)).length;
    const shares = weeks.map((_, index) => printShare(activeByWeek[index], enrolledByWeek[index], enrolledByWeek[index]));
    const byAssignment = new Map();
    pairs.forEach(([studentId, assignmentId]) => {
      const entry = byAssignment.get(assignmentId) || { complete: 0, total: 0 };
      entry.total += 1;
      if (stateOf(studentId, assignmentId) === COMPLETION_STATE.COMPLETE) entry.complete += 1;
      byAssignment.set(assignmentId, entry);
    });
    const completeCount = [...byAssignment.values()].reduce((sum, entry) => sum + entry.complete, 0);
    const withWork = new Set(pairs.map(([studentId]) => studentId)).size;
    // Each assignment's share by the same rule (its own students behind it); the median of those, if all print.
    const assignmentShares = [...byAssignment.values()].map((entry) => printShare(entry.complete, entry.total, entry.total));
    const medianShare = assignmentShares.length && assignmentShares.every((share) => typeof share === 'number')
      ? Math.round(median(assignmentShares)) : (assignmentShares.length ? HIDDEN_SHARE : null);
    const grading = Object.fromEntries(GRADING_COUNTS.map((field) => [
      field,
      printCount(studentIds.reduce((sum, id) => sum + (Number(students[id]?.grading?.[field]) || 0), 0), roster),
    ]));
    const enrolledPrinted = enrolledByWeek.map((count) => printCount(count, count));
    return {
      weeks,
      weeksCounted: weeks.length,
      target,
      enrolledFirstWeek: enrolledPrinted[0],
      enrolledLastWeek: enrolledPrinted[enrolledPrinted.length - 1],
      enrolledByWeek: enrolledPrinted,
      leftDuringPilot: printCount(left, roster),
      weeksReconstructed,
      activeShareByWeek: shares,
      // Over the PRINTED weeks only, on the unrounded share (399 of 499 is below 80%: audit finding 10); a week not
      // printed is counted in weeksNotShown and says nothing about its group (finding 11).
      weeksAtOrAboveTarget: weeks.filter((_, index) => typeof shares[index] === 'number' && activeByWeek[index] / enrolledByWeek[index] >= target).length,
      weeksNotShown: shares.filter((share) => typeof share !== 'number').length,
      assignmentsCounted: byAssignment.size,
      completionShare: pairs.length ? printShare(completeCount, pairs.length, withWork) : null,
      completionMedianByAssignment: medianShare,
      ...grading,
    };
  };

  const classVersions = {};
  // The no-names versions are keyed class-1, class-2, ... in the order of the pilot's class ids: a class id can be
  // made from a period's or a teacher's name (audit finding 13). Only the teacher's version holds the map.
  // The keys are the pilot record's (pilot.classKeys, written once with the record and carried to a record that
  // replaces it), so a class added later does not move the others (audit R14). Without them: class id order.
  const classKeyOf = new Map(pilot.classKeys
    ? [...classById.keys()].map((classId) => [classId, text(pilot.classKeys[classId])])
    : [...classById.keys()].sort().map((classId, index) => [classId, `class-${index + 1}`]));
  const keyValues = [...classKeyOf.values()];
  if (keyValues.some((key) => !/^class-[1-9]\d*$/.test(key)) || new Set(keyValues).size !== keyValues.length) {
    throw new Error('Every class of the pilot needs its own class key (class-1, class-2, ...).');
  }
  const teacherVersions = {};
  classes.forEach((entry) => {
    const classId = text(entry.classId);
    const members = [...membersOf.get(classId)].sort();
    const classAssignments = assignmentsOf.get(classId);
    const pairs = members.flatMap((studentId) => classAssignments.map((assignmentId) => [studentId, assignmentId]));
    const numbers = numbersFor(members, pairs, [classId]);
    classVersions[classId] = Object.fromEntries(PILOT_CLASS_FIELDS.map((field) => [field, field === 'course' ? (text(entry.course) || null) : numbers[field]]));
    teacherVersions[classId] = {
      classId,
      classKey: classKeyOf.get(classId),
      className: text(entry.name) || null,
      course: text(entry.course) || null,
      weeks,
      students: members.map((studentId) => ({
        studentId,
        name: text(students[studentId]?.name) || null,
        countedFrom: weeks.find((week) => enrolledSet([classId], week).has(studentId)) || null,
        weeksEnrolled: weeks.filter((week) => enrolledSet([classId], week).has(studentId)).length,
        weeksActive: weeks.filter((week) => enrolledSet([classId], week).has(studentId) && activeIn(studentId, week)).length,
        activeWeeks: weeks.filter((week) => enrolledSet([classId], week).has(studentId) && activeIn(studentId, week)),
        assignmentsComplete: classAssignments.filter((assignmentId) => stateOf(studentId, assignmentId) === COMPLETION_STATE.COMPLETE).length,
        assignmentsAssigned: classAssignments.length,
        ...Object.fromEntries(GRADING_COUNTS.map((field) => [field, Number(students[studentId]?.grading?.[field]) || 0])),
      })),
    };
  });

  // The whole pilot: each student once, each (student, assignment) pair once, however many classes. A class whose
  // roster is under 10 prints nothing in its own version and is LEFT OUT of the pilot's figures (decision D2): the
  // pilot less the printed classes would otherwise give it back. Its students in no included class are counted,
  // rounded to 5, in studentsInSmallClassesNotIncluded.
  const included = classes.filter((entry) => membersOf.get(text(entry.classId)).size >= SMALL_GROUP);
  const includedIds = included.map((entry) => text(entry.classId));
  const everyone = [...new Set(includedIds.flatMap((classId) => [...membersOf.get(classId)]))].sort();
  const inIncluded = new Set(everyone);
  const leftOut = new Set(classes.filter((entry) => !includedIds.includes(text(entry.classId)))
    .flatMap((entry) => [...membersOf.get(text(entry.classId))]).filter((id) => !inIncluded.has(id)));
  const pairKeys = new Set();
  const pilotPairs = [];
  includedIds.forEach((classId) => {
    membersOf.get(classId).forEach((studentId) => assignmentsOf.get(classId).forEach((assignmentId) => {
      const key = `${studentId}\u0000${assignmentId}`;
      if (!pairKeys.has(key)) { pairKeys.add(key); pilotPairs.push([studentId, assignmentId]); }
    }));
  });
  const wholeNumbers = numbersFor(everyone, pilotPairs, includedIds);

  const teachers = new Set(included.flatMap((entry) => (entry.teachers || []).map((email) => text(email).toLowerCase()).filter(Boolean)));
  const pilotVersion = Object.fromEntries(PILOT_WHOLE_FIELDS.map((field) => {
    if (field === 'classesCount') return [field, included.length];
    if (field === 'teachersCount') return [field, teachers.size];
    if (field === 'studentsInSmallClassesNotIncluded') return [field, roundToFive(leftOut.size)];
    return [field, wholeNumbers[field]];
  }));

  const keyNumber = (key) => Number(key.slice('class-'.length));
  const keyedClassVersions = Object.fromEntries([...classKeyOf.entries()]
    .sort(([, left], [, right]) => keyNumber(left) - keyNumber(right))
    .filter(([classId]) => classVersions[classId])
    .map(([classId, key]) => [key, classVersions[classId]]));
  return { firstWeek, lastWeek, joinerRule, teacher: teacherVersions, class: keyedClassVersions, pilot: pilotVersion };
};
