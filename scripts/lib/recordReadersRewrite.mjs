/*
 * PUTTING STORED LISTS OF READERS RIGHT (scripts/rewrite-record-readers.mjs).
 *
 * A student on the roster: this only QUEUES the server's own move job
 * (functions/lib/accessMoves.js), so the code that rewrites their records is
 * the code that does it at every change of teacher. The job keeps the My Path
 * recommendation the student has now.
 *
 * A student no longer on the roster has no job to run: their records' list is
 * set to nobody here, one page at a time, each re-read first. Administrators
 * read those records as before; the list never decided that.
 *
 * SAFE TO RUN TWICE: a student whose job is waiting is left to it, and what is
 * already right is not found again.
 */
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

import * as tenancy from '../../functions/shared/districtTenancy.mjs';

const { districtStamper, storedDistrictOf } = tenancy;
const { onlyKnownDistrict } = createRequire(import.meta.url)('../../functions/lib/oneKnownDistrict.js');
const { districtRecordsFor } = createRequire(import.meta.url)('../../functions/lib/districtRecords.js');
import { countRecordReaders } from './recordReaders.mjs';

const { ACCESS_MOVES_COLLECTION, accessMoveJob } = createRequire(import.meta.url)('../../functions/lib/accessMoves.js');

const AT_ONCE = 20;
const PER_TRANSACTION = 100;
const LIST = 'authorizedTeacherEmails';
/** What nobody looks like on a record: an empty list, or no address on a question. */
const nobodyOn = (entry) => (entry.ref.parent.id === 'askTeacherQuestions' ? { teacherEmail: null } : { [LIST]: [] });
const namesSomeone = (entry) => (entry.ref.parent.id === 'askTeacherQuestions' ? Boolean(entry.get('teacherEmail')) : entry.get(LIST)?.length > 0);

/** The counts, what would be written, and the code that names exactly that, in this project. */
export const planRewrite = async (db, { project, pageSize }) => {
  const found = { students: new Set(), offRoster: [] };
  const report = await countRecordReaders(db, { pageSize, found });
  const students = [...found.students].sort();
  const offRoster = [...found.offRoster].sort();
  const code = createHash('sha256').update(JSON.stringify([project, students, offRoster])).digest('hex').slice(0, 16);
  return { report, students, offRoster, code };
};

/** Jobs not finished yet, whoever queued them. */
export const jobsWaiting = async (db) => (await db.collection(ACCESS_MOVES_COLLECTION).count().get()).data().count;

const queueOne = (db, studentId) => db.runTransaction(async (transaction) => {
  const ref = db.collection(ACCESS_MOVES_COLLECTION).doc(studentId);
  const [job, row] = await transaction.getAll(ref, db.collection('grades').doc(studentId));
  if (job.exists) return 'alreadyWaiting';
  if (!row.exists) return 'leftSince';
  // The job is the student's district's, as their roster row is.
  const district = storedDistrictOf(row.data());
  const record = accessMoveJob(studentId, { keepRecommendation: true });
  transaction.create(ref, district === undefined ? districtStamper(null)(ref, record) : { ...record, district });
  return 'queued';
});

const emptyLists = (db, paths) => db.runTransaction(async (transaction) => {
  const entries = (await transaction.getAll(...paths.map((path) => db.doc(path)))).filter((entry) => entry.exists && namesSomeone(entry));
  if (!entries.length) return 0;
  const studentOf = (entry) => (entry.ref.path.startsWith('grades/') ? entry.ref.path.split('/')[1] : String(entry.get('studentId') ?? '').trim() || entry.id);
  const students = [...new Set(entries.map(studentOf))];
  const rows = await transaction.getAll(...students.map((studentId) => db.collection('grades').doc(studentId)));
  const back = new Set(students.filter((_, index) => rows[index].exists));
  const left = entries.filter((entry) => !back.has(studentOf(entry)));
  left.forEach((entry) => transaction.update(entry.ref, nobodyOn(entry)));
  return left.length;
});

/** Writes exactly what `plan` found, less what has changed since. Returns numbers only. */
export const applyRewrite = async (db, plan) => {
  const written = { queued: 0, alreadyWaiting: 0, leftSince: 0, emptied: 0 };
  // A roster row that names no district is the one known district's, as the server takes it (release R5): asked
  // once, before anything is written, and of the server's own helper. A second district known, or the district
  // records unreadable: such a row's job is refused, and the run stops there.
  if (plan.students.length && tenancy.districtTenancy().claimRequired) tenancy.setOnlyKnownDistrict(await onlyKnownDistrict(tenancy, undefined, districtRecordsFor(db)));
  try {
    for (let index = 0; index < plan.students.length; index += AT_ONCE) {
      // eslint-disable-next-line no-await-in-loop
      (await Promise.all(plan.students.slice(index, index + AT_ONCE).map((studentId) => queueOne(db, studentId))))
        .forEach((outcome) => { written[outcome] += 1; });
    }
  } finally { tenancy.setOnlyKnownDistrict(null); }
  for (let index = 0; index < plan.offRoster.length; index += PER_TRANSACTION) {
    // eslint-disable-next-line no-await-in-loop
    written.emptied += await emptyLists(db, plan.offRoster.slice(index, index + PER_TRANSACTION));
  }
  return written;
};
