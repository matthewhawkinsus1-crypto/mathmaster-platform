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
// a course or one of the two words for a figure not printed.
//
// ONE PRINTING RULE (decision D1, 2026-12-12, after the audit's second pass)
// for the class and pilot versions, what a district sees and exports: every
// printed count is rounded to the nearest 5, every share is a whole percent
// computed from rounded counts, and a figure with fewer than 10 students
// behind it prints nothing ("not shown"; a count OF students under 10 prints
// "fewer than 10"). The students
// behind a figure are that week's enrolled set for a weekly figure and today's
// roster for the others, never the leavers (D3). A class under 10 is left out
// of the pilot's figures (D2). The teacher's version stays exact, as a teacher
// is entitled to their own students' records, and carries no pilot or other
// class's figure. tests/platform/pilotReportPrintingRule.test.mjs holds the
// rule over generated worlds. The number of classes, of teachers and of weeks
// are about the pilot, not about children, and are not rounded.
//
// FROZEN WEEKS (decisions D7 and D8, after the audit's third pass): the class
// and pilot versions are made ONLY from weeks counted when they ended and
// stored once (buildWeekSnapshot); see "One week, frozen" below.
//
// THE DEFINITIONS (decisions 2 and 3):
//   - A student is ACTIVE in a week (Monday to Sunday, the school's time zone)
//     if the server recorded at least one answered question from them that
//     week. The gatherer (functions/lib/pilotReportGatherer.js) works that out.
//   - A student COUNTS in a class from their ACCOUNT-CREATION WEEK (the
//     owner's decision, 2026-12-12): the later of the pilot's first week and
//     the week their student record was created. A record with no date
//     counts from week 1. So an enrolled student who never used MathMaster,
//     or who first answers late, is in the denominator from the start. A
//     student is counted in a week if they were on the class's roster when
//     the week was counted at its end; a week, once stored, never changes.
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

/**
 * A figure of a week or group that does not print (audit, fourth and fifth passes, F2): it is not shown, which says
 * nothing of its size. Counts and shares alike: in a printed week every share has 10 or more behind it, so the only
 * thing a hidden figure can be is one not shown.
 */
export const NOT_SHOWN = 'not shown';
/** A count OF students under 10 (the leavers, the students left out in small classes): decision D9. */
export const FEWER_THAN_TEN = 'fewer than 10';
export const SMALL_COUNT = 5;
export const SMALL_GROUP = 10;
export const DEFAULT_WEEKLY_TARGET = 0.8;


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
const median = (values) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

// --- One week, frozen (decisions D7 and D8, 2026-12-12, after the audit's third pass) ---------------------
//
// NOTHING IS RECONSTRUCTED. When a pilot week has ended, the server counts it once and stores the counts
// (districts/{district}/pilots/{pilot}/weeks/{week}, created once). Every figure of the class and pilot versions
// is read from those stored weeks: a week with none is not in the report, and with none at all the report refuses.
// A student who leaves, moves or is deleted takes nothing out of a past week, and a figure over several weeks is a
// sum of frozen weeks, so two exports differ only by the weeks added between them.
//
// A STORED WEEK HOLDS COUNTS ONLY: per class and for the pilot (distinct students), no list of students and no
// number for a student. The one place a student's id lives is the pilot's rolling record of who is in each class
// now (districts/{district}/pilots/{pilot}/members/current), replaced each week and used to count who joined and
// who left; forgetting a student removes their id from that record and nothing else.

export const WEEK_SNAPSHOT_SCHEMA = 4;

/** A count OF students: under 10, "fewer than 10"; otherwise rounded to 5 (decision D9). */
const studentCount = (count) => (count < SMALL_GROUP ? FEWER_THAN_TEN : roundToFive(count));

const byId = (left, right) => (left < right ? -1 : left > right ? 1 : 0);
const sortedUnique = (values) => [...new Set(values.map(text).filter(Boolean))].sort(byId);

/**
 * Count one ended week. Pure.
 *
 *   week         weekKey
 *   classes      [{ classId }]                               (the pilot's classes)
 *   memberships  [{ studentId, classId }]                    (the rosters at the week's end, deleted students left out)
 *   students     { [studentId]: { activeWeeks: [weekKey], grading: { the three counts, for this week } } }
 *   assignments  [{ assignmentId, classIds }]                (counted assignments due this week)
 *   completion   { [studentId]: { [assignmentId]: COMPLETION_STATE } }   (at the week's end)
 *   previous     the pilot's rolling members record after the week before, or null
 *
 * Answers { snapshot, members }: the week's counts to store, and the rolling record to replace the previous with.
 * A class prints its week when 10 or more were enrolled; the pilot's week counts the classes that print.
 */
export const buildWeekSnapshot = ({ week, classes = [], memberships = [], students = {}, assignments = [], completion = {}, previous = null } = {}) => {
  if (!WEEK_KEY.test(text(week))) throw new Error('A week snapshot needs its week (a Monday date).');
  if (previous?.week && text(previous.week) >= week) throw new Error(`Week ${week} is not after the week already counted (${previous.week}).`);
  const classIds = sortedUnique(classes.map((entry) => entry.classId));
  const membersOf = new Map(classIds.map((classId) => [classId, new Set()]));
  memberships.forEach(({ studentId, classId }) => {
    const id = text(studentId);
    if (id && students[id] && membersOf.has(text(classId))) membersOf.get(text(classId)).add(id);
  });
  const previousOf = (classId) => new Set(Object.keys(previous?.classes?.[classId] || {}));
  const active = (id) => (students[id]?.activeWeeks || []).includes(week);
  const due = assignments.map((entry) => ({ assignmentId: text(entry.assignmentId), classIds: (entry.classIds || []).map(text) }))
    .filter((entry) => entry.assignmentId).sort((left, right) => byId(left.assignmentId, right.assignmentId));
  const complete = (id, assignmentId) => completion?.[id]?.[assignmentId] === COMPLETION_STATE.COMPLETE;
  // `stillIn`: who is not a leaver. For a class, its students now; for the pilot, everyone on any of its rosters, so
  // a student who moves to a class that does not print, or whose class stops printing, is not a pilot leaver (audit,
  // fourth pass, F1): they are among the students in small classes not included.
  const countsOf = (ids, before, dueFor, stillIn = new Set(ids)) => {
    return {
      enrolledCount: ids.length,
      activeCount: ids.filter(active).length,
      joined: ids.filter((id) => !before.has(id)).length,
      left: [...before].filter((id) => !stillIn.has(id)).length,
      ...Object.fromEntries(GRADING_COUNTS.map((field) => [field, ids.reduce((sum, id) => sum + (Number(students[id]?.grading?.[field]) || 0), 0)])),
      assignmentsDue: dueFor.map(({ assignmentId, ids: responsible }) => ({
        assignmentId,
        assigned: responsible.length,
        complete: responsible.filter((id) => complete(id, assignmentId)).length,
      })),
    };
  };
  // A class that DROPS under 10 (it printed a week, then has fewer than 10) stops printing from that week on
  // (decision D9); a class that starts under 10 prints from the first week it has 10. The rolling record carries the
  // classes that have printed and those that have stopped.
  const stopped = new Set((previous?.stopped || []).map(text));
  const printedBefore = new Set((previous?.printed || []).map(text));
  const entries = classIds.map((classId) => {
    const ids = [...membersOf.get(classId)].sort(byId);
    const dueFor = ids.length ? due.filter((entry) => entry.classIds.includes(classId)).map(({ assignmentId }) => ({ assignmentId, ids })) : [];
    // A class-week that does not print stores that, and no count (audit, fourth pass, F4): for a class of 1 a count
    // would be one student's week, and it would outlive their deletion.
    if (stopped.has(classId) || ids.length < SMALL_GROUP) return [classId, { prints: false }];
    return [classId, { ...countsOf(ids, previousOf(classId), dueFor), prints: true }];
  });
  const classCounts = Object.fromEntries(entries);
  // The pilot: the classes that print this week, each student once, each (student, assignment) pair once.
  const included = classIds.filter((classId) => classCounts[classId].prints);
  const inPilot = sortedUnique(included.flatMap((classId) => [...membersOf.get(classId)]));
  const before = new Set((previous?.included || []).flatMap((classId) => [...previousOf(classId)]));
  const pilotDue = due.map(({ assignmentId, classIds: given }) => ({
    assignmentId,
    ids: sortedUnique(given.filter((classId) => included.includes(classId)).flatMap((classId) => [...membersOf.get(classId)])),
  })).filter((entry) => entry.ids.length);
  const inPilotSet = new Set(inPilot);
  const leftOut = sortedUnique(classIds.filter((classId) => !included.includes(classId)).flatMap((classId) => [...membersOf.get(classId)]))
    .filter((id) => !inPilotSet.has(id));
  // The students in small classes not included are stored as they print, never exact (audit, fifth pass, F4): one
  // small class would otherwise store its exact size every week, and keep it after a student's deletion.
  // A pilot leaver is a student EVER in the pilot's figures (in a class that printed, any week since they last came
  // onto a roster of the pilot) who is now on no roster of it (audit, fifth pass, F1; the lead's decision). So a student
  // who moves into a small class and then leaves the district is counted, once, the week they leave. A student only
  // ever in small classes was never in the pilot's figures and is not. The rolling record carries who has been in.
  const onAnyRoster = new Set(classIds.flatMap((classId) => [...membersOf.get(classId)]));
  const everIn = new Set(previous ? (previous.everIncluded || [...before]).map(text) : []);
  const snapshot = {
    schemaVersion: WEEK_SNAPSHOT_SCHEMA,
    week,
    classes: classCounts,
    pilot: { ...countsOf(inPilot, everIn, pilotDue, onAnyRoster), classesIncluded: included, studentsInSmallClassesNotIncluded: studentCount(leftOut.length) },
  };
  // The rolling record: each class's students now, with the week each has been in it since.
  const members = {
    week,
    included,
    printed: sortedUnique([...printedBefore, ...included]),
    stopped: sortedUnique([...stopped, ...classIds.filter((classId) => printedBefore.has(classId) && !classCounts[classId].prints)]),
    everIncluded: sortedUnique([...everIn, ...inPilot]).filter((id) => onAnyRoster.has(id)),
    classes: Object.fromEntries(classIds.map((classId) => {
      const earlier = previous?.classes?.[classId] || {};
      return [classId, Object.fromEntries([...membersOf.get(classId)].sort(byId).map((id) => [id, text(earlier[id]) || week]))];
    })),
  };
  return { snapshot, members };
};

/**
 * Count a run of weeks, each from the one before: what the weekly job does, week after week. For the demonstration
 * and the tests. `weekly(week)` gives that week's input (classes, memberships, students, assignments, completion).
 */
export const buildWeekSnapshots = (weeks, weekly) => {
  const snapshots = {};
  let previous = null;
  weeks.forEach((week) => {
    const { snapshot, members } = buildWeekSnapshot({ ...weekly(week), week, previous });
    snapshots[week] = snapshot;
    previous = members;
  });
  return { snapshots, members: previous };
};

// --- The report ------------------------------------------------------------------------------


const share = (numerator, denominator) => {
  const below = roundToFive(denominator);
  return below > 0 ? Math.round((100 * roundToFive(numerator)) / below) : NOT_SHOWN;
};

/** The class or pilot version from one group's stored weeks (each entry a week's counts, or null). */
const versionFrom = (entries, { weeks, target }) => {
  const prints = entries.map((entry) => Boolean(entry && entry.enrolledCount >= SMALL_GROUP && entry.prints !== false));
  const printed = entries.filter((_, index) => prints[index]);
  const enrolledByWeek = entries.map((entry, index) => (prints[index] ? roundToFive(entry.enrolledCount) : NOT_SHOWN));
  const activeShareByWeek = entries.map((entry, index) => (prints[index] ? share(entry.activeCount, entry.enrolledCount) : NOT_SHOWN));
  const byAssignment = new Map();
  printed.forEach((entry) => (entry.assignmentsDue || []).forEach(({ assignmentId, assigned, complete }) => {
    const sum = byAssignment.get(assignmentId) || { assigned: 0, complete: 0 };
    byAssignment.set(assignmentId, { assigned: sum.assigned + (Number(assigned) || 0), complete: sum.complete + (Number(complete) || 0) });
  }));
  const totals = [...byAssignment.values()].reduce((sum, entry) => ({ assigned: sum.assigned + entry.assigned, complete: sum.complete + entry.complete }), { assigned: 0, complete: 0 });
  // Only printed weeks count, and in a printed week each assignment was given to the group's 10 or more students, so
  // every assignment's share, and their sum's, has 10 or more behind it.
  const assignmentShares = [...byAssignment.values()].map((entry) => share(entry.complete, entry.assigned));
  const total = (field) => printed.reduce((sum, entry) => sum + (Number(entry[field]) || 0), 0);
  const summed = (field) => (printed.length ? roundToFive(total(field)) : NOT_SHOWN);
  return {
    weeks,
    weeksCounted: weeks.length,
    target,
    enrolledFirstWeek: enrolledByWeek[0],
    enrolledLastWeek: enrolledByWeek[enrolledByWeek.length - 1],
    enrolledByWeek,
    leftDuringPilot: printed.length ? studentCount(total('left')) : NOT_SHOWN,
    activeShareByWeek,
    // From the PRINTED shares, over the printed weeks only (decision D9): what is counted is what is printed.
    weeksAtOrAboveTarget: activeShareByWeek.filter((value, index) => prints[index] && typeof value === 'number' && value >= Math.round(100 * target)).length,
    weeksNotShown: prints.filter((value) => !value).length,
    assignmentsCounted: byAssignment.size,
    // Nothing due in a printed week: "not shown" if a week was not shown (a week that does not print stores no
    // count, so whether anything was due in it is not known: F4), and nothing if every week printed.
    completionShare: byAssignment.size ? share(totals.complete, totals.assigned) : prints.includes(false) ? NOT_SHOWN : null,
    completionMedianByAssignment: byAssignment.size ? Math.round(median(assignmentShares)) : prints.includes(false) ? NOT_SHOWN : null,
    ...Object.fromEntries(GRADING_COUNTS.map((field) => [field, summed(field)])),
  };
};

/**
 * The report.
 *
 *   pilot          { weeks: [weekKey], target?, classKeys? }   (the pilot's ended weeks)
 *   classes        [{ classId, course, name?, teachers: [email] }]
 *   weekSnapshots  { [weekKey]: stored week }    (the class and pilot versions come only from these)
 *   teacher        the teacher's version's own records, read live, or null for none:
 *                  { memberships, students: { [id]: { name?, recordCreatedWeek, activeWeeks, grading } },
 *                    assignments: [{ assignmentId, classIds }], completion }
 *
 * The weeks of the report are the pilot's ended weeks that have a stored week. None: it refuses.
 */
export const buildPilotReport = ({ pilot = {}, classes = [], weekSnapshots = {}, teacher = null } = {}) => {
  const target = Number.isFinite(Number(pilot.target)) ? Number(pilot.target) : DEFAULT_WEEKLY_TARGET;
  const weeks = [...(pilot.weeks || [])].filter((week) => weekSnapshots?.[week]?.week === week);
  if (!weeks.length) throw new Error('No stored week yet: the report is made only from weeks counted when they ended.');
  const firstWeek = weeks[0];
  const lastWeek = weeks[weeks.length - 1];
  const stored = weeks.map((week) => weekSnapshots[week]);
  const classById = new Map(classes.map((entry) => [text(entry.classId), entry]));

  // The keys are the pilot record's (pilot.classKeys, written once with the record and carried to a record that
  // replaces it), so a class added later does not move the others (audit R14). Without them: class id order.
  const classKeyOf = new Map(pilot.classKeys
    ? [...classById.keys()].map((classId) => [classId, text(pilot.classKeys[classId])])
    : [...classById.keys()].sort().map((classId, index) => [classId, `class-${index + 1}`]));
  const keyValues = [...classKeyOf.values()];
  if (keyValues.some((key) => !/^class-[1-9]\d*$/.test(key)) || new Set(keyValues).size !== keyValues.length) {
    throw new Error('Every class of the pilot needs its own class key (class-1, class-2, ...).');
  }
  const keyNumber = (key) => Number(key.slice('class-'.length));
  const keyedClassVersions = Object.fromEntries([...classKeyOf.entries()]
    .sort(([, left], [, right]) => keyNumber(left) - keyNumber(right))
    .map(([classId, key]) => {
      const version = versionFrom(stored.map((week) => week.classes?.[classId] || null), { weeks, target });
      return [key, Object.fromEntries(PILOT_CLASS_FIELDS.map((field) => [field, field === 'course' ? (text(classById.get(classId)?.course) || null) : version[field]]))];
    }));

  const pilotNumbers = versionFrom(stored.map((week) => week.pilot || null), { weeks, target });
  const latest = stored[stored.length - 1].pilot || {};
  const included = (latest.classesIncluded || []).map(text).filter((classId) => classById.has(classId));
  const teachers = new Set(included.flatMap((classId) => (classById.get(classId).teachers || []).map((email) => text(email).toLowerCase()).filter(Boolean)));
  const pilotVersion = Object.fromEntries(PILOT_WHOLE_FIELDS.map((field) => {
    if (field === 'classesCount') return [field, included.length];
    if (field === 'teachersCount') return [field, teachers.size];
    if (field === 'studentsInSmallClassesNotIncluded') return [field, latest.studentsInSmallClassesNotIncluded === FEWER_THAN_TEN ? FEWER_THAN_TEN : studentCount(Number(latest.studentsInSmallClassesNotIncluded) || 0)];
    return [field, pilotNumbers[field]];
  }));

  return { firstWeek, lastWeek, notes: PILOT_REPORT_NOTES, teacher: teacherVersions({ teacher, classes, classKeyOf, weeks, firstWeek }), class: keyedClassVersions, pilot: pilotVersion };
};

/**
 * The teacher's version: their own students by name, exact, from their own records; no pilot or other class's
 * figure. A student is shown only from the week they joined THIS class (decision D10): the rolling members record
 * (`teacher.since`, { classId: { studentId: week } }) says since when. A student on the roster now but in no stored
 * week of this class is shown with nothing, and each row says whether earlier weeks are not shown.
 */
const teacherVersions = ({ teacher, classes, classKeyOf, weeks, firstWeek }) => {
  if (!teacher) return {};
  const students = teacher.students || {};
  const stateOf = (studentId, assignmentId) => teacher.completion?.[studentId]?.[assignmentId] || COMPLETION_STATE.NOT_STARTED;
  // The classes whose records were read for this version (the gatherer says which); all, if it does not say.
  const wanted = teacher.classIds ? new Set(teacher.classIds.map(text)) : null;
  const versions = {};
  classes.forEach((entry) => {
    const classId = text(entry.classId);
    if (wanted && !wanted.has(classId)) return;
    const members = sortedUnique((teacher.memberships || []).filter((m) => text(m.classId) === classId && students[text(m.studentId)]).map((m) => m.studentId));
    const sinceOf = (studentId) => {
      if (!teacher.since) return firstWeek;
      const week = text(teacher.since?.[classId]?.[studentId]);
      return week || null;
    };
    const classAssignments = (teacher.assignments || []).filter((assignment) => (assignment.classIds || []).map(text).includes(classId));
    versions[classId] = {
      classId,
      classKey: classKeyOf.get(classId),
      className: text(entry.name) || null,
      course: text(entry.course) || null,
      weeks,
      students: members.map((studentId) => {
        const since = sinceOf(studentId);
        const created = text(students[studentId]?.recordCreatedWeek);
        const start = since && created > since ? created : since;
        const enrolled = start ? weeks.filter((week) => week >= start) : [];
        const activeWeeks = enrolled.filter((week) => (students[studentId]?.activeWeeks || []).includes(week));
        const due = classAssignments.filter((assignment) => start && (!assignment.dueWeek || text(assignment.dueWeek) >= start)).map((assignment) => text(assignment.assignmentId));
        return {
          studentId,
          name: text(students[studentId]?.name) || null,
          inClassSince: since,
          earlierWeeksNotShown: !since || since > firstWeek,
          countedFrom: enrolled[0] || null,
          weeksEnrolled: enrolled.length,
          weeksActive: activeWeeks.length,
          activeWeeks,
          assignmentsComplete: due.filter((assignmentId) => stateOf(studentId, assignmentId) === COMPLETION_STATE.COMPLETE).length,
          assignmentsAssigned: due.length,
          // Counted by the gatherer from the week they joined this class; not attributed when there is none.
          ...Object.fromEntries(GRADING_COUNTS.map((field) => [field, since ? Number(students[studentId]?.grading?.[field]) || 0 : null])),
        };
      }),
    };
  });
  return versions;
};

// --- Who may ask for which version (audit, fourth and fifth passes, F5) -----------------------------------
//
// A teacher gets only their own classes' version, their students by name. The class-by-class versions and the
// whole pilot stay with the district's administrators. Widening who sees what is the owner's call.
//
// The role is the SERVER's decision, from the caller's verified token, and is matched exactly: a role that is not
// exactly one of these names (" teacher", "TEACHER", an inherited name such as "toString") is refused (N12). A
// teacher's classes come from the class records, never from the request (design, section 16).

/**
 * THE REPORT'S NOTES: plain lines printed with every version, saying what a figure leaves out.
 * A student deleted between two weeks is in no rolling record when the next week is counted, so that week cannot
 * tell them from a student never there: they are not counted as having left (audit, sixth pass; the lead tells the
 * owner).
 */
export const PILOT_REPORT_NOTES = Object.freeze([
  'A student whose record was deleted between two weeks is not counted as having left.',
]);

export const PILOT_REPORT_AUDIENCES = Object.freeze({
  teacher: Object.freeze(['teacher']),
  districtAdministrator: Object.freeze(['teacher', 'class', 'pilot']),
});

/** Whether `role` is exactly one of PILOT_REPORT_AUDIENCES' names. */
export const isPilotReportRole = (role) => typeof role === 'string' && Object.hasOwn(PILOT_REPORT_AUDIENCES, role);

/** The part of a report one caller may have. `ownClassIds`: the classes a teacher teaches. Any other role is refused. */
export const reportFor = (report, { role, ownClassIds = [] } = {}) => {
  if (!isPilotReportRole(role)) throw new Error(`A ${typeof role === 'string' && role.trim() ? JSON.stringify(role) : 'caller without a role'} may not have the pilot report.`);
  if (role === 'districtAdministrator') return report;
  if (!Array.isArray(ownClassIds)) throw new Error('A teacher\'s classes are a list of class ids.');
  const own = new Set(ownClassIds.map(text));
  const teacher = Object.fromEntries(Object.entries(report.teacher || {}).filter(([classId]) => own.has(classId))
    .map(([classId, version]) => {
      // The class key leads into the no-names versions, which a teacher does not get.
      const { classKey: _key, ...rest } = version;
      return [classId, rest];
    }));
  return { firstWeek: report.firstWeek, lastWeek: report.lastWeek, notes: report.notes, teacher };
};

/** The whole-pilot version alone: what a caller with no role decided by the server gets (no class, no name). */
export const pilotOnly = (report) => ({ firstWeek: report.firstWeek, lastWeek: report.lastWeek, notes: report.notes, pilot: report.pilot });
