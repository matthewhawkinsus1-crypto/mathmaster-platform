// TAKING BACK ONE --add RUN OF THE DEMO PEOPLE WRITER (scripts/undo-demo-people.mjs).
//
// It deletes exactly the staff records, classes, roster rows and id keys that run's own plan lists, and nothing else,
// and only while NOBODY HAS USED THEM:
//   - every one of them is as the run wrote it, field for field (deleted only at the version that was read);
//   - no other record of the demo district names one of the people or classes;
//   - none of the people has a sign-in account.
// Otherwise it refuses, and the way back is the whole district's (end mark, export, purges).
//
// The administrators' log keeps what the run wrote, and gains one entry for each class taken back. Taking back is one
// batch per class: a run that was cut off is finished by the same command again, from its dry run.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { ADD_UNDONE_ACTION } from './demoPeopleAdding.mjs';
import {
  ALIAS_COLLECTION, AUDIT_COLLECTION, CLASS_COLLECTION, DEMO_DISTRICT_ID, DEMO_STUDENT_ID_RANGE, DemoPeopleRefused, JOURNAL_FILE, PLAN_FILE,
  ROSTER_COLLECTION, TEACHER_COLLECTION, TOOL_NAME, auditShape, sameAsPlanned, sha256, undoEntryPath,
} from './demoPeopleWriter.mjs';
import { DISTRICT_RECORDS_COLLECTION } from './districtRecordWriter.mjs';
import { canonicalJson, encodeFirestoreValue, walkDistrictData } from './districtExport.mjs';

export const UNDO_TOOL_NAME = 'undo-demo-people';
export const UNDO_RECEIPT_FILE = 'demo-people-undo-receipt.json';

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};
const idOf = (docPath) => docPath.slice(docPath.indexOf('/') + 1);
const inBlock = (id) => /^\d{9}$/.test(id) && Number(id) >= DEMO_STUDENT_ID_RANGE.first && Number(id) <= DEMO_STUDENT_ID_RANGE.last;
const PLACES = {
  teacher: (docPath) => docPath.startsWith(`${TEACHER_COLLECTION}/`) && docPath.includes('@'),
  class: (docPath) => docPath.startsWith(`${CLASS_COLLECTION}/${DEMO_DISTRICT_ID}-class-`),
  student: (docPath) => docPath.startsWith(`${ROSTER_COLLECTION}/`) && inBlock(idOf(docPath)),
  alias: (docPath) => docPath.startsWith(`${ALIAS_COLLECTION}/`) && inBlock(idOf(docPath)),
  audit: (docPath) => docPath.startsWith(`${AUDIT_COLLECTION}/${TOOL_NAME}-`),
};

/** The run in `runDir`: { plan, problems }. Its plan must be an --add run's of this project, holding only the demo's own places. */
export const readAddRun = (runDir, project) => {
  const [journal, plan] = [readJson(path.join(runDir, JOURNAL_FILE)), readJson(path.join(runDir, PLAN_FILE))];
  if (!journal || !Array.isArray(journal.committed)) return { plan: null, problems: [`--run ${runDir} holds no run of write-demo-people (${JOURNAL_FILE}).`] };
  if (!journal.add) return { plan: null, problems: ['That run was not an --add run. The way back from a first run is the whole district\'s: the end mark, export and the purges.'] };
  if (!plan || !Array.isArray(plan.batches)) return { plan: null, problems: [`--run ${runDir} holds no plan (${PLAN_FILE}).`] };
  const problems = [];
  if (plan.fingerprint !== journal.plan) problems.push('The plan and the journal in --run are not one run\'s.');
  if (sha256(fs.readFileSync(path.join(runDir, PLAN_FILE), 'utf8')) !== journal.planFile) problems.push('The plan in --run is not as that run wrote it.');
  if (plan.project !== project || journal.project !== project) problems.push(`That run wrote to the project "${plan.project}", not "${project}".`);
  const docs = plan.batches.flatMap((batch) => batch.docs);
  if (plan.district !== DEMO_DISTRICT_ID || docs.some((doc) => doc.data?.[DISTRICT_FIELD] !== DEMO_DISTRICT_ID)) problems.push(`That plan is not the demo district's, "${DEMO_DISTRICT_ID}".`);
  if (docs.some((doc) => doc.path.split('/').length !== 2 || !Object.hasOwn(PLACES, doc.kind) || !PLACES[doc.kind](doc.path))) problems.push('That plan lists a record this tool never writes.');
  return { plan: problems.length ? null : plan, problems };
};

/** One pattern for all of them: each id as a whole word, wherever it stands (a field, a key, part of a record's name). */
const anyOf = (ids) => (ids.length ? new RegExp(`(?<![0-9a-z])(?:${ids.map((id) => id.toLowerCase().replace(/[^0-9a-z]/g, '\\$&')).join('|')})(?![0-9a-z])`) : null);

/** The collections (with counts) of the demo's other records that name one of the plan's people or classes, and whether all were read. */
const recordsNaming = async ({ db, plan, ids }) => {
  const own = new Set(plan.batches.flatMap((batch) => batch.docs.map((doc) => doc.path)));
  const pattern = anyOf(ids);
  const naming = {};
  const walked = await walkDistrictData({ db, district: plan.district, visit: async ({ collectionPath, path: docPath, data }) => {
    // This tool's and the writer's own log entries: an earlier run taken back may have used the same numbers.
    if (own.has(docPath) || (collectionPath === AUDIT_COLLECTION && [TOOL_NAME, UNDO_TOOL_NAME].includes(data?.details?.tool))) return;
    if (pattern?.test(`${docPath} ${canonicalJson(encodeFirestoreValue(data))}`.toLowerCase())) naming[collectionPath] = (naming[collectionPath] ?? 0) + 1;
  } });
  return { naming, incompleteBecause: walked.incompleteBecause };
};
const namingProblems = ({ naming, incompleteBecause }) => [
  ...Object.entries(naming).sort().map(([collection, count]) => `${count} other record(s) in ${collection} name one of these people or classes: they have been used.`),
  ...incompleteBecause.map((why) => `Not every record could be judged. ${why}`),
];

const accountsOf = async ({ auth, plan }) => {
  const asked = [...plan.studentIds.map((id) => ({ uid: `student:${id}` })), ...plan.batches.flatMap((batch) => batch.docs).filter((doc) => doc.kind === 'teacher').map((doc) => ({ email: idOf(doc.path) }))];
  let found = 0;
  for (let start = 0; start < asked.length; start += 100) found += (await auth.getUsers(asked.slice(start, start + 100))).users.length; // eslint-disable-line no-await-in-loop
  return found;
};

/**
 * What would be taken back: every problem at once, or the batches still there with the version of each record read.
 * READS ONLY.
 */
export const planUndo = async ({ db, auth, plan }) => {
  const record = await db.collection(DISTRICT_RECORDS_COLLECTION).doc(plan.district).get();
  const problems = record.data()?.demo === true ? [] : ['The demo district\'s record is not there, or does not carry demo: true.'];
  const batches = [];
  let gone = 0;
  for (const batch of plan.batches) {
    const docs = batch.docs.filter((doc) => doc.kind !== 'audit');
    // eslint-disable-next-line no-await-in-loop
    const stored = await db.getAll(...docs.map((doc) => db.doc(doc.path)));
    const there = stored.filter((snapshot) => snapshot.exists).length;
    const same = stored.every((snapshot, at) => snapshot.exists && sameAsPlanned(snapshot.data(), docs[at].data));
    if (!there) gone += 1;
    else if (there < docs.length) problems.push(`Batch ${batch.index + 1} (${batch.classId}) is only partly there: ${there} of ${docs.length} records.`);
    else if (!same) problems.push(`Batch ${batch.index + 1} (${batch.classId}): ${stored.filter((snapshot, at) => !sameAsPlanned(snapshot.data(), docs[at].data)).length} of its records changed since the run wrote them.`);
    else batches.push({ index: batch.index, classId: batch.classId, docs: docs.map((doc, at) => ({ path: doc.path, kind: doc.kind, lastUpdateTime: stored[at].updateTime })) });
  }
  const ids = plan.batches.flatMap((batch) => batch.docs).filter((doc) => ['teacher', 'class', 'student'].includes(doc.kind)).map((doc) => idOf(doc.path));
  problems.push(...namingProblems(await recordsNaming({ db, plan, ids })));
  const accounts = await accountsOf({ auth, plan });
  if (accounts) problems.push(`${accounts} of these people have a sign-in account: they have been used.`);
  const kinds = batches.flatMap((batch) => batch.docs.map((doc) => doc.kind));
  const count = (kind) => kinds.filter((entry) => entry === kind).length;
  const counts = { teachers: count('teacher'), classes: count('class'), students: count('student'), batches: batches.length, alreadyGone: gone };
  const fingerprint = createHash('sha256').update(JSON.stringify([UNDO_TOOL_NAME, plan.project, plan.fingerprint, batches.map(({ docs }) => docs.map((doc) => [doc.path, doc.lastUpdateTime.toDate().toISOString()]))])).digest('hex').slice(0, 16);
  return { problems, batches: batches.reverse(), counts, fingerprint, ids };
};

/** Takes back what planUndo answered, one batch per class, the last first; then reads again for anything that named them, and any
 * sign-in account made for them, meanwhile. */
export const runUndo = async ({ db, auth, plan, undo, operatorEmail, serverTime, outDir, operator, tool, now = () => new Date() }) => {
  if (undo.problems.length) throw new DemoPeopleRefused(undo.problems);
  const startedAt = now().toISOString();
  for (const { index, classId, docs } of undo.batches) {
    const write = db.batch();
    // Deleted only at the version judged: a record written since then fails the whole batch.
    for (const doc of docs) write.delete(db.doc(doc.path), { lastUpdateTime: doc.lastUpdateTime });
    write.create(db.doc(undoEntryPath(plan, index)), {
      ...auditShape({
        actorEmail: operatorEmail, action: ADD_UNDONE_ACTION, target: classId,
        details: { tool: UNDO_TOOL_NAME, plan: plan.fingerprint, records: docs.length },
      }, { at: serverTime }),
      [DISTRICT_FIELD]: plan.district,
    });
    await write.commit(); // eslint-disable-line no-await-in-loop
  }
  const after = await recordsNaming({ db, plan, ids: undo.ids });
  const receipt = {
    kind: 'mathmaster-demo-people-undo-receipt', tool, project: plan.project, district: plan.district, plan: plan.fingerprint, undo: undo.fingerprint,
    counts: undo.counts, startedAt, finishedAt: now().toISOString(), operatorName: operator, namedMeanwhile: after.naming, accountsMeanwhile: await accountsOf({ auth, plan }),
  };
  fs.writeFileSync(path.join(outDir, UNDO_RECEIPT_FILE), `${JSON.stringify(receipt, null, 2)}\n`, { mode: 0o600 });
  return receipt;
};
