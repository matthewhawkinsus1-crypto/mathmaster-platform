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
// SMALL NUMBERS ARE HIDDEN (decision 12): a version about fewer than 10
// students shows no student number at all; otherwise a count under 5 prints as
// "fewer than 5" and a share over fewer than 10 students as "too few to show".
// The number of classes, of teachers and of weeks are about the pilot, not
// about children, and are not hidden.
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
]);

/** The grading counts the gatherer gives for each student, over the pilot's weeks. */
export const GRADING_COUNTS = Object.freeze(['answersRecorded', 'gradesSentToGradebook', 'gradesChangedByHand']);

const text = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
const WEEK_KEY = /^\d{4}-\d{2}-\d{2}$/;
const round3 = (value) => Math.round(value * 1000) / 1000;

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

// --- Hiding --------------------------------------------------------------------------------

const hideCount = (count, studentsBehind) => {
  if (studentsBehind < SMALL_GROUP) return HIDDEN_COUNT;
  return count < SMALL_COUNT ? HIDDEN_COUNT : count;
};
// A share names a small group when fewer than SMALL_COUNT are on EITHER side of it: 1 of 12 active is one
// child, and so is 11 of 12 (the one who was not) (audit of ffbc0eb2e, finding 2).
const shareIsSafe = (numerator, denominator, studentsBehind) => studentsBehind >= SMALL_GROUP && denominator >= SMALL_GROUP
  && numerator >= SMALL_COUNT && denominator - numerator >= SMALL_COUNT;
const hideShare = (numerator, denominator, studentsBehind) => (shareIsSafe(numerator, denominator, studentsBehind)
  ? round3(numerator / denominator) : HIDDEN_SHARE);
// "All 12" or "none of 12" active in a week: hidden by default (every child's week is known). A pilot may say
// printWeeklyAllOrNone for the CLASS version's weekly active share only, the district's own weekly use; never for
// completion (every child's result) and never in the pilot version the company may quote. A group too small is
// hidden either way. Put to the owner with the report's first sample (the lead, 2026-12-12).
const weeklyShare = (numerator, denominator, studentsBehind, allowAllOrNone) => {
  if (allowAllOrNone && studentsBehind >= SMALL_GROUP && denominator >= SMALL_GROUP && (numerator === 0 || numerator === denominator)) {
    return round3(numerator / denominator);
  }
  return hideShare(numerator, denominator, studentsBehind);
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
 *   students     { [studentId]: { activeWeeks: [weekKey] } }
 *   assignments  [{ assignmentId, classIds, dueWeek, dueAt }]   (published, not archived, due that week)
 */
export const WEEK_SNAPSHOT_SCHEMA = 1;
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
    return [classId, { members, active, assignmentsDue }];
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

  // The numbers for a set of students and the (student, assignment) pairs they are responsible for.
  const allowAllOrNone = pilot.printWeeklyAllOrNone === true;
  const numbersFor = (studentIds, pairs, groupClassIds, { classVersion = false } = {}) => {
    const weekSets = weeks.map((week) => enrolledSet(groupClassIds, week));
    // Behind each figure: everyone on the roster now, and everyone a snapshot week had.
    const everyoneBehind = new Set(studentIds);
    weekSets.forEach((set) => set.forEach((id) => everyoneBehind.add(id)));
    const behind = everyoneBehind.size;
    const enrolledByWeek = weekSets.map((set) => set.size);
    const activeByWeek = weekSets.map((set, index) => [...set].filter((id) => activeIn(id, weeks[index])).length);
    // On an earlier week's roster and on no roster of the group now.
    const current = new Set(studentIds);
    const left = [...everyoneBehind].filter((id) => !current.has(id)).length;
    const shares = weeks.map((_, index) => weeklyShare(activeByWeek[index], enrolledByWeek[index], behind, classVersion && allowAllOrNone));
    const byAssignment = new Map();
    pairs.forEach(([studentId, assignmentId]) => {
      const entry = byAssignment.get(assignmentId) || { complete: 0, total: 0 };
      entry.total += 1;
      if (stateOf(studentId, assignmentId) === COMPLETION_STATE.COMPLETE) entry.complete += 1;
      byAssignment.set(assignmentId, entry);
    });
    const completeCount = [...byAssignment.values()].reduce((sum, entry) => sum + entry.complete, 0);
    const assignmentShares = [...byAssignment.values()].map((entry) => entry.complete / entry.total);
    const medianShare = median(assignmentShares);
    // The median is one assignment's share (or the mean of two): printed only when every assignment's share could be.
    const medianSafe = [...byAssignment.values()].every((entry) => shareIsSafe(entry.complete, entry.total, behind));
    const grading = Object.fromEntries(GRADING_COUNTS.map((field) => [
      field,
      hideCount(studentIds.reduce((sum, id) => sum + (Number(students[id]?.grading?.[field]) || 0), 0), behind),
    ]));
    return {
      weeks,
      weeksCounted: weeks.length,
      target,
      enrolledFirstWeek: hideCount(enrolledByWeek[0], behind),
      enrolledLastWeek: hideCount(enrolledByWeek[enrolledByWeek.length - 1], behind),
      enrolledByWeek: enrolledByWeek.map((count) => hideCount(count, behind)),
      leftDuringPilot: hideCount(left, behind),
      weeksReconstructed,
      activeShareByWeek: shares,
      // Over the PRINTED weeks only, on the share itself, never its rounding (399 of 499 prints as 0.8 and is below
      // 80%: audit finding 10); a hidden week is counted in weeksNotShown and says nothing about its group (finding 11).
      weeksAtOrAboveTarget: weeks.filter((_, index) => typeof shares[index] === 'number' && activeByWeek[index] / enrolledByWeek[index] >= target).length,
      weeksNotShown: shares.filter((share) => typeof share !== 'number').length,
      rawActiveByWeek: activeByWeek,
      rawEnrolledByWeek: enrolledByWeek,
      assignmentsCounted: byAssignment.size,
      completionShare: pairs.length ? hideShare(completeCount, pairs.length, behind) : null,
      completionMedianByAssignment: medianShare === null ? null : (medianSafe ? round3(medianShare) : HIDDEN_SHARE),
      ...grading,
    };
  };

  const classVersions = {};
  // The no-names versions are keyed class-1, class-2, ... in the order of the pilot's class ids: a class id can be
  // made from a period's or a teacher's name (audit finding 13). Only the teacher's version holds the map.
  const classKeyOf = new Map([...classById.keys()].sort().map((classId, index) => [classId, `class-${index + 1}`]));
  const teacherVersions = {};
  classes.forEach((entry) => {
    const classId = text(entry.classId);
    const members = [...membersOf.get(classId)].sort();
    const classAssignments = assignmentsOf.get(classId);
    const pairs = members.flatMap((studentId) => classAssignments.map((assignmentId) => [studentId, assignmentId]));
    const numbers = numbersFor(members, pairs, [classId], { classVersion: true });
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

  // The whole pilot: each student once, each (student, assignment) pair once, however many classes.
  const everyone = [...new Set([...membersOf.values()].flatMap((set) => [...set]))].sort();
  const pairKeys = new Set();
  const pilotPairs = [];
  classes.forEach((entry) => {
    const classId = text(entry.classId);
    membersOf.get(classId).forEach((studentId) => assignmentsOf.get(classId).forEach((assignmentId) => {
      const key = `${studentId}\u0000${assignmentId}`;
      if (!pairKeys.has(key)) { pairKeys.add(key); pilotPairs.push([studentId, assignmentId]); }
    }));
  });
  const allClassIds = classes.map((entry) => text(entry.classId));
  const wholeNumbers = numbersFor(everyone, pilotPairs, allClassIds);

  // NO FIGURE OF THE PILOT GIVES BACK A HIDDEN CLASS BY SUBTRACTION (audit of ffbc0eb2e, finding 1). A reader can
  // subtract from each pilot figure the same figure of every class that prints it; what is left describes the pilot's
  // students in none of those classes. When that group is 1 to 9 students, the pilot figure is not printed either.
  const printed = (value) => value !== HIDDEN_COUNT && value !== HIDDEN_SHARE && value !== null && value !== undefined;
  const leftAfterSubtracting = (groupOf, classValueOf) => {
    const covered = new Set();
    classes.forEach((entry) => {
      const classId = text(entry.classId);
      if (printed(classValueOf(classVersions[classId]))) groupOf([...membersOf.get(classId)]).forEach((id) => covered.add(id));
    });
    return groupOf(everyone).filter((id) => !covered.has(id)).length;
  };
  const unsafe = (left) => left > 0 && left < SMALL_GROUP;
  // A week's groups are its enrolled sets (a snapshot's, or today's roster's).
  const leftInWeek = (week, classValueOf) => {
    const covered = new Set();
    allClassIds.forEach((classId) => {
      if (printed(classValueOf(classVersions[classId]))) enrolledSet([classId], week).forEach((id) => covered.add(id));
    });
    return [...enrolledSet(allClassIds, week)].filter((id) => !covered.has(id)).length;
  };
  weeks.forEach((week, index) => {
    if (unsafe(leftInWeek(week, (version) => version.enrolledByWeek[index]))) wholeNumbers.enrolledByWeek[index] = HIDDEN_COUNT;
    if (unsafe(leftInWeek(week, (version) => version.activeShareByWeek[index]))) wholeNumbers.activeShareByWeek[index] = HIDDEN_SHARE;
  });
  wholeNumbers.enrolledFirstWeek = wholeNumbers.enrolledByWeek[0];
  wholeNumbers.enrolledLastWeek = wholeNumbers.enrolledByWeek[wholeNumbers.enrolledByWeek.length - 1];
  // Weeks at target, again over the pilot's printed weeks only (finding 11), on the unrounded share (finding 10).
  wholeNumbers.weeksAtOrAboveTarget = weeks.filter((_, index) => printed(wholeNumbers.activeShareByWeek[index])
    && wholeNumbers.rawActiveByWeek[index] / wholeNumbers.rawEnrolledByWeek[index] >= target).length;
  wholeNumbers.weeksNotShown = wholeNumbers.activeShareByWeek.filter((share) => !printed(share)).length;
  const withWork = (ids) => ids.filter((id) => pilotPairs.some(([studentId]) => studentId === id));
  if (unsafe(leftAfterSubtracting(withWork, (version) => version.completionShare))) {
    wholeNumbers.completionShare = HIDDEN_SHARE;
    wholeNumbers.completionMedianByAssignment = HIDDEN_SHARE;
  }
  // The leavers: the pilot's (on an earlier week's roster, on none now) less those of each class printing its count.
  const leaversOf = (classIds) => {
    const now = new Set(classIds.flatMap((classId) => [...membersOf.get(classId)]));
    const ever = new Set(weeks.flatMap((week) => [...enrolledSet(classIds, week)]));
    return [...ever].filter((id) => !now.has(id));
  };
  const leaversCovered = new Set(allClassIds.filter((classId) => printed(classVersions[classId].leftDuringPilot)).flatMap((classId) => leaversOf([classId])));
  if (unsafe(leaversOf(allClassIds).filter((id) => !leaversCovered.has(id)).length)) wholeNumbers.leftDuringPilot = HIDDEN_COUNT;
  GRADING_COUNTS.forEach((field) => {
    if (unsafe(leftAfterSubtracting((ids) => ids, (version) => version[field]))) wholeNumbers[field] = HIDDEN_COUNT;
  });
  const teachers = new Set(classes.flatMap((entry) => (entry.teachers || []).map((email) => text(email).toLowerCase()).filter(Boolean)));
  const pilotVersion = Object.fromEntries(PILOT_WHOLE_FIELDS.map((field) => {
    if (field === 'classesCount') return [field, classById.size];
    if (field === 'teachersCount') return [field, teachers.size];
    return [field, wholeNumbers[field]];
  }));

  const keyedClassVersions = Object.fromEntries([...classKeyOf.entries()]
    .filter(([classId]) => classVersions[classId])
    .map(([classId, key]) => [key, classVersions[classId]]));
  return { firstWeek, lastWeek, joinerRule, teacher: teacherVersions, class: keyedClassVersions, pilot: pilotVersion };
};
