// The long game on the server (plan 2026-12-05): the teacher posts the TEAMS
// report card the extension read; each student's own getMyTeamsGrades answer
// carries their own long game, from their own row only; the teacher's
// Outlook gets S1, the exam needed and the year. The callables are the real
// exported ones, on a counting in-memory store (as classTeamsOutlook.test.mjs).
// Synthetic class and numbers only.
import { withActiveRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

import { serializeTeamsGradebookCopy } from '../../functions/shared/teamsGradebookCopy.mjs';
import { parseTeamsReportCardCopy } from '../../functions/shared/teamsReportCardCopy.mjs';
import { NEED_STATE } from '../../functions/shared/teamsLongGame.mjs';
import {
  OUTLOOK_CLASS_ID as CLASS, OUTLOOK_SECTION as SECTION, OUTLOOK_TEACHER as TEACHER, buildClassOutlookSchool,
} from './fixtures/classTeamsOutlook.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const require = createRequire(import.meta.url);
const school = buildClassOutlookSchool();
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// The gradebook copy's document id, as gradingFunctions.js teamsSyncDocId builds it.
const copyDocId = (classId, sectionRef) => `${classId}~${createHash('sha256').update(`${classId}|${sectionRef}`).digest('hex').slice(0, 40)}`;
const createStore = (seed = {}) => {
  const docs = new Map(Object.entries(seed));
  const counters = { reads: 0, writes: 0, paths: [] };
  const snapshot = (docPath) => ({ id: docPath.split('/').pop(), exists: docs.has(docPath), data: () => (docs.has(docPath) ? structuredClone(docs.get(docPath)) : undefined), ref: { path: docPath } });
  const docRef = (docPath) => ({
    path: docPath,
    id: docPath.split('/').pop(),
    collection: (name) => collectionRef(`${docPath}/${name}`),
    get: async () => { counters.reads += 1; counters.paths.push(docPath); return snapshot(docPath); },
    set: async (value, options = {}) => { counters.writes += 1; docs.set(docPath, options.merge ? { ...(docs.get(docPath) || {}), ...value } : value); },
  });
  const query = (collectionPath, filters) => ({
    where: (field, op, value) => query(collectionPath, [...filters, { field, op, value }]),
    select() { return this; },
    limit() { return this; },
    get: async () => {
      const found = [...docs.keys()]
        .filter((docPath) => docPath.startsWith(`${collectionPath}/`) && !docPath.slice(collectionPath.length + 1).includes('/'))
        .filter((docPath) => filters.every(({ field, op, value }) => (op === 'in' ? value.includes(docs.get(docPath)[field]) : docs.get(docPath)[field] === value)))
        .map((docPath) => snapshot(docPath));
      // Firestore bills a query that finds nothing as one read.
      counters.reads += found.length || 1;
      counters.paths.push(`${collectionPath}?${filters.map((filter) => filter.field).join('&')}`);
      return { docs: found };
    },
  });
  const collectionRef = (collectionPath) => ({ doc: (id) => docRef(`${collectionPath}/${id}`), where: (field, op, value) => query(collectionPath, [{ field, op, value }]) });
  const refuseWrite = () => { counters.writes += 1; throw new Error('these callables never write'); };
  return {
    docs, counters, collection: collectionRef,
    getAll: async (...refs) => {
      const list = refs.filter((ref) => typeof ref.path === 'string');
      counters.reads += list.length;
      list.forEach((ref) => counters.paths.push(ref.path));
      return list.map((ref) => snapshot(ref.path));
    },
    runTransaction: refuseWrite,
    // postTeamsReportCards writes one document per section in one batch.
    batch: () => {
      const pending = [];
      return {
        set: (ref, value) => { pending.push([ref.path, value]); },
        commit: async () => { pending.forEach(([docPath, value]) => { counters.writes += 1; docs.set(docPath, value); }); },
      };
    },
  };
};
const OTHER_CLASS = 'alg1-p4';
const OTHER_TEACHER = 'other.teacher@example.org';
const schoolSeed = (extra = {}) => ({
  [`classes/${CLASS}`]: { name: school.className, teacherOfRecord: TEACHER },
  [`classes/${OTHER_CLASS}`]: { name: 'Algebra I — Period 4', teacherOfRecord: TEACHER },
  'classes/geo-p2': { name: 'Geometry — Period 2', teacherOfRecord: OTHER_TEACHER },
  [`teamsSyncClasses/${CLASS}`]: school.classState,
  [`teamsSyncClasses/${CLASS}/gradebook/${copyDocId(CLASS, SECTION)}`]: { classId: CLASS, sectionRef: SECTION, readAt: school.copies[0].copy.readAt, copy: serializeTeamsGradebookCopy(school.copies[0].copy) },
  ...Object.fromEntries(school.targets.map((target, index) => [`teamsSyncTargets/t${index}`, { classId: CLASS, key: target.key, target }])),
  ...Object.fromEntries([...school.roster, ...school.otherClassRoster].map(({ id, ...record }) => [`grades/${id}`, record])),
  // A student of another teacher's class.
  'grades/u-zed': { classId: 'geo-p2', sisStudentId: '150500', firstName: 'Zed', lastName: 'Okafor', assignedTeacherEmail: OTHER_TEACHER },
  [`assignments/${school.assignmentIds.lesson1}`]: { title: 'Lesson 1' },
  ...extra,
});

// The shipped callables, with the Admin SDK's database replaced by the
// counting store. Nothing else is stubbed: requireTeacher, the class check
// and the loaders are the real ones.
let db = createStore(schoolSeed());
const Module = require('node:module');
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const adminFirestore = functionsRequire('firebase-admin/firestore');
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => db };
  return loadModule.call(this, request, ...rest);
};
const backend = functionsRequire('./gradingFunctions.js');
Module._load = loadModule;
// With requestDistrictFromAccount on (R2), the request wrapper reads a caller with no district label's own
// record (the teacher's staff record, the student's roster row) before the handler runs. Its lazy require of
// firebase-admin comes after the stand-in above is gone, so it is handed this test's store here: the same
// module instance gradingFunctions.js wraps its callables with. The read is the wrapper's, outside the
// handler, and is not counted in db.counters: the counts below are the callables' own, as before.
const { STUDENT_CLASS_HAS_NO_DISTRICT, standInAccountRecordReaderForTest, standInRecordAnchorReaderForTest } = functionsRequire('./lib/districtRequest.js');
const restoreAccountReader = standInAccountRecordReaderForTest(async (place) => (db.docs.has(place) ? structuredClone(db.docs.get(place)) : null));
// A student's roster row decides as its class says (studentRecordFromClass): the wrapper reads the class through the
// anchor reader, from this store, and that read is not counted either.
const restoreAnchorReader = standInRecordAnchorReaderForTest(async (place) => (db.docs.has(place) ? structuredClone(db.docs.get(place)) : null));
test.after(() => { restoreAnchorReader(); restoreAccountReader(); });
const CURRENT = resolveDistrictProfile().id;

const teacherAuth = (email = TEACHER) => ({ uid: `uid-${email}`, token: { role: 'teacher', email, email_verified: true } });
const studentAuth = (studentId = 'u-ada', extra = {}) => ({ uid: `uid-${studentId}`, token: { role: 'student', studentId, ...extra } });
const refused = (code) => (error) => { assert.equal(error.code, code, `${error.code}: ${error.message}`); return true; };
// The callables keep the class's part in memory for a minute, by the real
// clock. A fresh class id per test keeps each count its own.
let seedNumber = 0;
const freshSchool = (extra = {}, { unstampedClass = false } = {}) => {
  seedNumber += 1;
  const classId = `${CLASS}-${seedNumber}`;
  // (Its own lesson per test too: an assignment's rules are kept for five minutes.)
  const fresh = buildClassOutlookSchool({ classId, now: Date.now(), work: { lesson1: `a-lesson-1-${seedNumber}` } });
  const seed = {
    // Stamped, as the backfill stamps every class before R2 ships: a student's district is their class's
    // (studentRecordFromClass, the lead's ruling on R2). `unstampedClass` takes it off.
    [`classes/${classId}`]: { name: fresh.className, teacherOfRecord: TEACHER, ...(unstampedClass ? {} : { district: CURRENT }) },
    'classes/geo-p2': { name: 'Geometry — Period 2', teacherOfRecord: OTHER_TEACHER },
    [`teamsSyncClasses/${classId}`]: fresh.classState,
    [`teamsSyncClasses/${classId}/gradebook/${copyDocId(classId, SECTION)}`]: { classId, sectionRef: SECTION, readAt: fresh.copies[0].copy.readAt, copy: serializeTeamsGradebookCopy(fresh.copies[0].copy) },
    ...Object.fromEntries(fresh.targets.map((target, index) => [`teamsSyncTargets/t${index}`, { classId, key: target.key, target }])),
    ...Object.fromEntries([...fresh.roster, ...fresh.otherClassRoster].map(({ id, ...record }) => [`grades/${id}`, record])),
    'grades/u-zed': { classId: 'geo-p2', sisStudentId: '150500', firstName: 'Zed', lastName: 'Okafor', assignedTeacherEmail: OTHER_TEACHER },
    [`assignments/${fresh.assignmentIds.lesson1}`]: { title: 'Lesson 1' },
    ...extra,
  };
  db = createStore(seed);
  return { classId, fresh };
};


const callPost = (auth, data) => backend.postTeamsReportCards.run({ auth, data });
const callNotices = (auth, data) => backend.setTeamsLongGameNotices.run({ auth, data });
const callMine = (studentId) => backend.getMyTeamsGrades.run({ auth: studentAuth(studentId), data: {} });

// The Report Card page as the extension sends it: TEAMS's header order, one
// row per roster row (group labels come as their own rows).
const HEADERS = ['MP1', 'MP2', 'MP3', 'EX1', 'S1', 'MP4', 'MP5', 'MP6', 'EX2', 'SM2', 'F'];
const reportCardOf = (rows) => ({ headers: HEADERS, rows });
const row = (id, mp1, mp2, group = 'Scheduled Students With Ownership') => ({ id, group, cells: [mp1, mp2, '', '', '', '', '', '', '', '', ''] });

test('the teacher posts a section\'s report card; it is stored server-only, one document per section', async () => {
  const { classId } = freshSchool();
  const answer = await callPost(teacherAuth(), { classId, reportCards: { [SECTION]: reportCardOf([row('150001', 58, 61), row('150002', '92', '95'), row('150003', 66, 65), row('999999', 70, 70, 'Dropped Students With Ownership')]) } });
  assert.equal(answer.sections[0].students, 3, 'the dropped student is left out');
  assert.deepEqual(answer.sections[0].columns, HEADERS);
  const stored = db.docs.get(`teamsSyncClasses/${classId}/reportCard/${copyDocId(classId, SECTION)}`);
  assert.ok(stored, 'stored beside the gradebook copy, under teamsSyncClasses (closed to every browser)');
  const copy = parseTeamsReportCardCopy(stored.copy);
  assert.deepEqual(copy.students.find((s) => s.sis === '150002').grades, { MP1: 92, MP2: 95 });
  assert.equal(db.counters.writes, 1);
});

test('only the class\'s teacher may post, only for linked sections, only in the Report Card\'s shape', async () => {
  const { classId } = freshSchool();
  const card = { [SECTION]: reportCardOf([row('150001', 58, 61)]) };
  await assert.rejects(callPost(studentAuth('u-ada'), { classId, reportCards: card }), refused('permission-denied'));
  await assert.rejects(callPost(teacherAuth('other.teacher@example.org'), { classId, reportCards: card }), (error) => ['permission-denied', 'not-found'].includes(error.code));
  await assert.rejects(callPost(teacherAuth(), { classId, reportCards: { '99999/01': card[SECTION] } }), refused('failed-precondition'));
  await assert.rejects(callPost(teacherAuth(), { classId, reportCards: { [SECTION]: { headers: ['Name'], rows: [] } } }), refused('invalid-argument'));
  await assert.rejects(callPost(teacherAuth(), { classId, reportCards: {} }), refused('invalid-argument'));
  assert.equal(db.counters.writes, 0);
});

test('a student\'s own answer carries their own long game, from their own row only', async () => {
  const { classId } = freshSchool();
  await callPost(teacherAuth(), { classId, reportCards: { [SECTION]: reportCardOf([row('150001', 58, 61), row('150002', 92, 95)]) } });
  const ada = (await callMine('u-ada')).classes[0];
  assert.ok(ada.longGame, 'the long game rides on getMyTeamsGrades: no extra call');
  assert.deepEqual(ada.longGame.periods.slice(0, 2).map((p) => p.value), [58, 61]);
  assert.equal(ada.longGame.periods[2].id, 'MP3');
  assert.equal(ada.longGame.read, true);
  // Nothing of another student's row is anywhere in the answer.
  assert.doesNotMatch(JSON.stringify(ada.longGame), /\b92\b|\b95\b|150002/);
  const ben = (await callMine('u-ben')).classes[0];
  assert.deepEqual(ben.longGame.periods.slice(0, 2).map((p) => p.value), [92, 95]);
  // A student with no report-card row still gets the long game, unread.
  const cara = (await callMine('u-cara')).classes[0];
  assert.equal(cara.longGame.read, false);
  // Once a second district is known, a student whose class names none is refused in the class's words (studentRecordFromClass,
  // through the wrapper), nothing written. (The readers
  // are stood in afresh: what the wrapper kept of Ada's record a moment ago is forgotten.)
  freshSchool({}, { unstampedClass: true });
  const fromStore = async (place) => (db.docs.has(place) ? structuredClone(db.docs.get(place)) : null);
  const forget = [standInAccountRecordReaderForTest(fromStore), standInRecordAnchorReaderForTest(fromStore)];
  try {
    await assert.rejects(withSecondDistrict(() => callMine('u-ada')), (error) => error.code === 'permission-denied' && error.message === STUDENT_CLASS_HAS_NO_DISTRICT);
    assert.equal(db.counters.writes, 0);
    assert.equal((await withActiveRecords([], () => callMine('u-ada'))).classes.length, 1, 'while one is known, the class is that district\'s');
  } finally {
    forget.reverse().forEach((restore) => restore());
  }
  assert.equal(db.counters.writes, 0);
});

test('reads: the report card costs one read per section, kept with the copies for the minute', async () => {
  const { classId } = freshSchool();
  await callPost(teacherAuth(), { classId, reportCards: { [SECTION]: reportCardOf([row('150001', 58, 61)]) } });
  db.counters.reads = 0; db.counters.paths = [];
  await callMine('u-ada');
  assert.equal(db.counters.paths.filter((entry) => entry.includes('/reportCard/')).length, 1);
  db.counters.paths = [];
  await callMine('u-ben');
  assert.equal(db.counters.paths.filter((entry) => entry.includes('/reportCard/')).length, 0, 'the second student in the minute reads none');
});

test('the Outlook gets S1, the exam needed and the year for each row; the teacher can turn the notice off', async () => {
  const { classId } = freshSchool();
  await callPost(teacherAuth(), { classId, reportCards: { [SECTION]: reportCardOf([row('150001', 58, 61), row('150002', 92, 95), row('150009', 66, 65)]) } });
  const outlook = await backend.getClassTeamsOutlook.run({ auth: teacherAuth(), data: { classId } });
  assert.equal(outlook.reportCardRead, true);
  const ben = outlook.rows.find((r) => r.studentId === 'u-ben');
  assert.equal(ben.longGame.read, true);
  assert.ok(Number.isInteger(ben.longGame.s1));
  assert.ok(ben.longGame.sm2Needed.state === NEED_STATE.NEED || ben.longGame.sm2Needed.state === NEED_STATE.SAFE);
  const ada = outlook.rows.find((r) => r.studentId === 'u-ada');
  assert.equal(ada.longGame.notice, true, 'below 70 now and the year can still be won: the notice is on');
  await assert.rejects(callNotices(studentAuth('u-ada'), { classId, on: false }), refused('permission-denied'));
  await assert.rejects(callNotices(teacherAuth(), { classId, on: 'no' }), refused('invalid-argument'));
  await callNotices(teacherAuth(), { classId, on: false });
  assert.equal(db.docs.get(`teamsSyncClasses/${classId}`).longGameNotices, false);
});

test('"View as student", asked first (nothing cached), shows the student\'s own long game from the report card', async () => {
  const { classId } = freshSchool();
  await callPost(teacherAuth(), { classId, reportCards: { [SECTION]: reportCardOf([row('150001', 58, 61)]) } });
  const seen = await backend.getStudentTeamsGrades.run({ auth: teacherAuth(), data: { classId, studentId: 'u-ada' } });
  assert.equal(seen.classes[0].longGame.read, true);
  assert.deepEqual(seen.classes[0].longGame.periods.slice(0, 2).map((p) => p.value), [58, 61]);
});

test('the combined extension also offers Read report card, under its TEAMS lock', () => {
  const panel = readFileSync(path.join(repoRoot, 'extensions/mathmaster/panel.js'), 'utf8');
  const region = panel.slice(panel.indexOf('const readReportCards'), panel.indexOf('const linkSections'));
  assert.match(region, /usingTeams\(/, 'under the lock that keeps a sync and a read apart');
  assert.match(region, /adapter\.readReportCard\(section\.sectionRef\)/);
  assert.match(region, /call\('postReportCards'/);
  assert.match(panel, /reportCard\.onclick = \(\) => readReportCards\(entry, card\)/);
});
