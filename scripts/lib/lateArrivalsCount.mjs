/*
 * HOW MANY COUNTED ANSWERS REACHED THE SERVER AFTER THE WORK HAD CLOSED.
 * COUNTS ONLY. (scripts/count-late-arrivals.mjs)
 *
 * Every delivered answer leaves a receipt (`studentSubmissionReceipts`) with
 * two times: the one the device gave (`capturedAt`) and the server's own
 * (`issuedAt`). An answer finished offline before the close and sent later is
 * ordinary and counts. This says how often it happens, how late the answers
 * are, and how many came after that student had opened the solutions.
 *
 * A count here does not say anyone did anything wrong.
 *
 * Counted: accepted receipts whose server time is more than a minute after the
 * assignment's final close for that student, as the close stands NOW (an
 * extension given since moves an answer out of the count). Left out, and
 * printed as such: work a teacher recovered from a saved draft; Warm-Ups, whose
 * own window can open again after the close; and receipts that name no student
 * or assignment. Section closes are not looked at.
 *
 * It reads and returns numbers. No name, id, class or answer is in the result.
 */
import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';
import { assignmentFinalCloseAt } from '../../functions/shared/sectionDeadline.mjs';
import { STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION, studentAssignmentOverrideId } from '../../functions/shared/studentAssignmentOverrides.mjs';
import { LATE_PASS_SOLUTION_UNLOCKS_COLLECTION, REVIEW_MY_WORK_OPENS_COLLECTION } from '../../functions/shared/latePassStore.mjs';
import { getStoredAssignmentQuestions } from '../../src/platform/contract/storedAssignmentV5.js';

export const DEFAULT_PAGE_SIZE = 300;
export const NO_DISTRICT = '(no district on the record)';
export const UNKNOWN_ACTIVITY = '(question no longer readable)';
const GRACE_MS = 60_000;
const HOUR = 3_600_000;
const RECEIPT_FIELDS = Object.freeze([DISTRICT_FIELD, 'studentId', 'actionId', 'assignmentId', 'questionIndex', 'disposition', 'issuedAt']);
export const LATENESS = Object.freeze([['withinTheHour', HOUR], ['withinADay', 24 * HOUR], ['withinAWeek', 168 * HOUR], ['later', Infinity]]);

const text = (value) => String(value ?? '').trim();
const millis = (value) => {
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const ms = value instanceof Date ? value.getTime() : (typeof value === 'number' ? value : Date.parse(value || ''));
  return Number.isFinite(ms) ? ms : null;
};
const newRow = () => ({ accepted: 0, afterClose: 0, withinTheHour: 0, withinADay: 0, withinAWeek: 0, later: 0, afterSolutions: 0 });

/** `db` is a Firestore; only collection, doc, orderBy, select, limit, startAfter, get and getAll are used. */
export const countLateArrivals = async ({ db, pageSize = DEFAULT_PAGE_SIZE, documentIdField = '__name__' } = {}) => {
  const districts = {};
  const totals = newRow();
  let notJudged = 0;
  const leftOut = { warmUps: 0, draftRecoveries: 0, noStudentOrAssignment: 0 };

  const cached = (load) => {
    const held = new Map();
    return async (keys) => {
      const missing = [...new Set(keys)].filter((key) => !held.has(key));
      if (missing.length) (await load(missing)).forEach((value, index) => held.set(missing[index], value));
      return held;
    };
  };
  const data = (snapshot) => (snapshot.exists ? snapshot.data() || {} : null);
  const loadAssignments = cached(async (ids) => (await db.getAll(...ids.map((id) => db.collection('assignments').doc(id))))
    .map((snapshot) => {
      const assignment = data(snapshot);
      if (!assignment) return null;
      let questions = [];
      try { questions = getStoredAssignmentQuestions(assignment); } catch { questions = []; }
      return { assignment: { id: snapshot.id, ...assignment }, questions };
    }));
  const loadProfiles = cached(async (ids) => (await db.getAll(...ids.map((id) => db.collection('grades').doc(id)), { fieldMask: ['profile'] })).map(data));

  let last = null;
  for (;;) {
    let query = db.collection('studentSubmissionReceipts').orderBy(documentIdField).select(...RECEIPT_FIELDS).limit(pageSize);
    if (last) query = query.startAfter(last);
    // eslint-disable-next-line no-await-in-loop
    const { docs } = await query.get();
    const rows = docs.map((doc) => doc.data() || {}).filter((row) => {
      if (row.disposition !== 'accepted') return false;
      if (text(row.actionId).startsWith('draft-recovery:')) { leftOut.draftRecoveries += 1; return false; }
      if (!text(row.studentId) || !text(row.assignmentId) || text(row.assignmentId).includes('/')) { leftOut.noStudentOrAssignment += 1; return false; }
      return true;
    });
    // eslint-disable-next-line no-await-in-loop
    const assignments = await loadAssignments(rows.map((row) => text(row.assignmentId)));
    // eslint-disable-next-line no-await-in-loop
    const profiles = await loadProfiles(rows.map((row) => text(row.studentId)));

    // The student's own dates and openings: one read of each per student and
    // assignment on this page.
    const pairs = new Map(rows.map((row) => [`${text(row.studentId)}\n${text(row.assignmentId)}`, row]));
    const facts = new Map();
    if (pairs.size) {
      const refs = [...pairs.values()].flatMap((row) => {
        const grade = db.collection('grades').doc(text(row.studentId));
        const assignmentId = text(row.assignmentId);
        return [
          db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(text(row.studentId), assignmentId)),
          grade.collection(REVIEW_MY_WORK_OPENS_COLLECTION).doc(assignmentId),
          grade.collection(LATE_PASS_SOLUTION_UNLOCKS_COLLECTION).doc(assignmentId),
        ];
      });
      // eslint-disable-next-line no-await-in-loop
      const snapshots = (await db.getAll(...refs)).map(data);
      [...pairs.keys()].forEach((key, index) => {
        const [override, open, unlock] = snapshots.slice(index * 3, index * 3 + 3);
        // An unlock replaces the opening it lifted and keeps its time.
        const opened = [open?.firstOpenedAtMs, open?.lastOpenedAtMs, ...(unlock?.unlocks || []).flatMap((entry) => [entry?.solutionsFirstOpenedAtMs, entry?.solutionsLastOpenedAtMs])]
          .map(Number).filter((ms) => ms > 0);
        facts.set(key, { override, opened });
      });
    }

    for (const row of rows) {
      const held = assignments.get(text(row.assignmentId));
      const issuedAt = millis(row.issuedAt);
      const role = text(held?.questions?.[Number(row.questionIndex)]?.activityRole).toLowerCase() || UNKNOWN_ACTIVITY;
      if (role === 'warmup') { leftOut.warmUps += 1; continue; }
      const { override, opened } = facts.get(`${text(row.studentId)}\n${text(row.assignmentId)}`);
      let closesAt = null;
      let unreadable = false;
      try {
        closesAt = held ? assignmentFinalCloseAt(held.assignment, null, text(row.studentId), profiles.get(text(row.studentId))?.profile || null, { privateOverride: override }) : null;
      } catch { unreadable = true; }
      if (!held || unreadable || issuedAt === null) { notJudged += 1; continue; }
      const byActivity = (districts[text(row[DISTRICT_FIELD]) || NO_DISTRICT] ??= {});
      const late = closesAt === null ? 0 : issuedAt - Number(closesAt);
      for (const target of [(byActivity[role] ??= newRow()), totals]) {
        target.accepted += 1;
        if (late <= GRACE_MS) continue;
        target.afterClose += 1;
        target[LATENESS.find(([, limit]) => late <= limit)[0]] += 1;
        // Any opening after the close as it stands, and before the answer came.
        if (opened.some((ms) => ms > Number(closesAt) && issuedAt > ms)) target.afterSolutions += 1;
      }
    }
    if (docs.length < pageSize) return { districts, totals, notJudged, leftOut };
    last = docs.at(-1);
  }
};

const COLUMNS = Object.freeze([
  ['accepted', 'answers counted'], ['afterClose', 'arrived after the close'], ['withinTheHour', 'within an hour'],
  ['withinADay', 'within a day'], ['withinAWeek', 'within a week'], ['later', 'later than that'],
  ['afterSolutions', 'after the solutions were opened'],
]);

/** The lines the terminal shows: a district's id, a kind of activity, and numbers. */
export const countLines = ({ districts, totals, notJudged, leftOut }) => {
  const cells = (row) => COLUMNS.map(([key, label]) => `${label} ${row[key]}`).join(' · ');
  return [
    ...Object.keys(districts).sort().flatMap((district) => [
      `District ${district}`,
      ...Object.keys(districts[district]).sort().map((activity) => `  ${activity}: ${cells(districts[district][activity])}`),
    ]),
    `All districts: ${cells(totals)}`,
    `Not judged (the assignment, its close or the time cannot be read): ${notJudged}`,
    `Left out: Warm-Ups ${leftOut.warmUps} · recovered from a saved draft ${leftOut.draftRecoveries} · no student or assignment named ${leftOut.noStudentOrAssignment}`,
  ];
};
