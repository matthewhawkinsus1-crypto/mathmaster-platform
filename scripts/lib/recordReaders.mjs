/*
 * WHICH STORED RECORDS NAME SOMEONE OTHER THAN THE STUDENT'S CURRENT TEACHER
 * (scripts/report-record-readers.mjs). READ ONLY, COUNTS ONLY.
 *
 * Who may read many of a student's records is a list on the record itself.
 * The right list is the student's current teacher and nobody else
 * (functions/shared/authorizationContext.mjs currentTeacherList), or nobody
 * when the student has none or their account was combined into another. The
 * server writes it so from the release that carries that rule; records stored
 * before it keep the list they had until they are rewritten. This counts them.
 *
 * It compares every record with the roster as it is now, whatever made a list
 * wrong, so it also finds what an earlier change of teacher left half done. It
 * does not use the server's rewrite: it is a check on it.
 *
 * What it gives back is numbers under collection names. No student, teacher,
 * class or record is named. It calls only reads.
 */
import { CURRENT_TEACHER_FIELDS, currentTeacherList } from '../../functions/shared/authorizationContext.mjs';

export const DEFAULT_PAGE_SIZE = 500;
const LIST = 'authorizedTeacherEmails';

/**
 * Every collection whose records carry the list, the most sensitive first.
 * `student`: how a record names its student. tests/platform/recordReaders.test.mjs
 * holds this equal to the collections firestore.rules opens by the list, or by one address (`reader`).
 */
export const RECORDS_WITH_READERS = Object.freeze([
  ...['supportProfileRevisions', 'supportEvidence', 'supportServiceLog', 'sisGradebookSnapshots', 'attendanceExtensionGrants',
    'evidenceEvents', 'heldEvidenceEvents', 'scratchpads', 'assignmentOverrideEvents'].map((name) => ({ name, student: 'under the roster row' })),
  ...['studentSupportEvents', 'studentSessionSummaries', 'parentContactLogs', 'studentAssignmentOverrides',
    'classPointAccounts', 'classPointTransactions', 'classRewardRequests', 'rewardGrants', 'latePassUses'].map((name) => ({ name, student: 'in a field' })),
  ...['studentMasteryProfiles', 'studentMasteryHistory', 'studentRetentionSchedules', 'studentCcmrPlans'].map((name) => ({ name, student: 'in its id' })),
  // A question names one reader, the teacher it is addressed to.
  { name: 'askTeacherQuestions', student: 'in a field', reader: 'teacherEmail' },
].map(Object.freeze));

/** What one record can be. Every record read is exactly one of these. */
export const STATES = Object.freeze({
  right: 'already right',
  toChange: 'to change to the current teacher',
  toEmpty: 'to change to nobody',
  noList: 'no list yet',
  noRosterRow: 'names a teacher, and the student is not on the roster',
  unreadable: 'does not say whose it is',
});

const clean = (value) => String(value ?? '').trim();

/** `stored` is the record's list; `right` is what it should be, or undefined when the student has no roster row. */
export const stateOf = ({ studentId, stored, right }) => {
  if (!studentId) return 'unreadable';
  if (!Array.isArray(stored)) return 'noList';
  if (!right) return stored.length ? 'noRosterRow' : 'right';
  if (stored.length === right.length && right.every((email) => stored.includes(email))) return 'right';
  return right.length ? 'toChange' : 'toEmpty';
};

const studentOf = {
  'under the roster row': (entry) => { const parent = entry.ref.parent.parent; return parent?.parent.id === 'grades' && !parent.parent.parent ? parent.id : ''; },
  'in a field': (entry) => clean(entry.get('studentId')),
  'in its id': (entry) => entry.id,
};
const listOf = (entry, { reader }) => (reader ? [entry.get(reader)].filter(Boolean) : entry.get(LIST));
const queryOf = (db, { name, student }) => (student === 'under the roster row' ? db.collectionGroup(name) : db.collection(name));

const pagesOf = async function* (query, fields, pageSize) {
  let last = null;
  for (;;) {
    const page = query.orderBy('__name__').select(...fields).limit(pageSize);
    // eslint-disable-next-line no-await-in-loop
    const { docs } = await (last ? page.startAfter(last) : page).get();
    if (docs.length) yield docs;
    if (docs.length < pageSize) return;
    last = docs.at(-1);
  }
};

/** How many records the count would read, from the database's own counting. Reads none of them. */
export const sizesOf = async (db) => {
  const sizes = {};
  for (const [name, query] of [['grades', db.collection('grades')], ['classes', db.collection('classes')], ...RECORDS_WITH_READERS.map((spec) => [spec.name, queryOf(db, spec)])]) {
    // eslint-disable-next-line no-await-in-loop
    sizes[name] = (await query.count().get()).data().count;
  }
  return sizes;
};

/** Each student on the roster and the list their records should carry. */
const rightLists = async (db, pageSize) => {
  const classes = new Map();
  for await (const docs of pagesOf(db.collection('classes'), CURRENT_TEACHER_FIELDS.classRecord, pageSize)) {
    docs.forEach((entry) => classes.set(entry.id, { ...entry.data(), classId: entry.id }));
  }
  const lists = new Map();
  for await (const docs of pagesOf(db.collection('grades'), [...CURRENT_TEACHER_FIELDS.student, 'mergedInto'], pageSize)) {
    docs.forEach((entry) => {
      const student = entry.data();
      // A combined account's work lives on in the kept one; nobody teaches it.
      lists.set(entry.id, student.mergedInto ? [] : currentTeacherList({ student, classRecord: classes.get(clean(student.classId)) || null }));
    });
  }
  return lists;
};

/**
 * {
 *   students,            on the roster
 *   readByAnother,       of them, with a record that names someone who does not teach them now
 *   toRewrite,           of them, with any record whose list is not right
 *   collections: { [name]: { scanned, right, toChange, toEmpty, noList, noRosterRow, unreadable } }
 * }
 * `found`, for the rewrite only: { students: Set, offRoster: [] } is filled with whose records and which
 * records off the roster are not right. Never printed.
 */
export const countRecordReaders = async (db, { pageSize = DEFAULT_PAGE_SIZE, found = null } = {}) => {
  const lists = await rightLists(db, pageSize);
  const readByAnother = new Set();
  const toRewrite = new Set();
  const collections = {};
  for (const spec of RECORDS_WITH_READERS) {
    const counts = { scanned: 0, ...Object.fromEntries(Object.keys(STATES).map((state) => [state, 0])) };
    // eslint-disable-next-line no-await-in-loop
    for await (const docs of pagesOf(queryOf(db, spec), [...(spec.student === 'in a field' ? ['studentId'] : []), spec.reader || LIST], pageSize)) {
      docs.forEach((entry) => {
        const studentId = studentOf[spec.student](entry);
        const stored = listOf(entry, spec);
        const right = lists.get(studentId);
        const state = stateOf({ studentId, stored, right });
        counts.scanned += 1;
        counts[state] += 1;
        if (state === 'noRosterRow') found?.offRoster.push(entry.ref.path);
        if (!right || state === 'right') return;
        toRewrite.add(studentId);
        found?.students.add(studentId);
        if (Array.isArray(stored) && stored.some((email) => !right.includes(email))) readByAnother.add(studentId);
      });
    }
    collections[spec.name] = counts;
  }
  return { students: lists.size, readByAnother: readByAnother.size, toRewrite: toRewrite.size, collections };
};

/** What the screen shows. */
export const reportLines = (report) => {
  const total = (state) => Object.values(report.collections).reduce((sum, counts) => sum + counts[state], 0);
  const columns = ['scanned', ...Object.keys(STATES)];
  const row = (name, counts) => `${name.padEnd(28)}${columns.map((column) => String(counts[column]).padStart(13)).join('')}`;
  return [
    `Students on the roster: ${report.students}.`,
    `Students with a record that names someone who does not teach them now: ${report.readByAnother}.`,
    `Students with any record to rewrite: ${report.toRewrite}.`,
    `Records of students no longer on the roster that still name a teacher: ${total('noRosterRow')}.`,
    '',
    `${'collection'.padEnd(28)}${columns.map((column) => column.padStart(13)).join('')}`,
    ...Object.entries(report.collections).map(([name, counts]) => row(name, counts)),
    row('ALL', Object.fromEntries(columns.map((column) => [column, total(column)]))),
    '',
    ...Object.entries(STATES).map(([state, meaning]) => `  ${state}: ${meaning}`),
  ];
};
