// The owner's Late Pass grant (scripts/grant-late-passes.mjs, scripts/lib/latePassGrant.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SKIP,
  isMarkingPeriodThree,
  latePassProgramGrantId,
  markingPeriodThreeEnds,
  parseArgs,
  planLatePassGrant,
  planSlot,
} from '../../scripts/lib/latePassGrant.mjs';
import { runLatePassGrant } from '../../scripts/grant-late-passes.mjs';

const NOW = Date.parse('2026-12-07T15:00:00Z');
// Fri Dec 18, 2026, 11:59:59.999 pm Chicago: the end of marking period 3 (owner, 2026-12-04).
const EXPIRES = '2026-12-19T05:59:59.999Z';
const CAMPAIGN = 'late-pass-2026-27-mp3';
const classes = new Map([
  ['c1', { teacherOfRecord: 'Teacher@School.org' }],
  ['c2', { teacherOfRecord: 'teacher@school.org' }],
  ['old', { teacherOfRecord: 'teacher@school.org', status: 'archived' }],
  ['orphan', { teacherOfRecord: '' }],
]);
const plan = (students, existingById = new Map(), over = {}) => planLatePassGrant({
  students, classesById: classes, existingById, campaign: CAMPAIGN, count: 4, expiresAt: EXPIRES, nowMs: NOW, ...over,
});

test('every active student in a live class gets 4 passes in their class of record, expiring on the day given', () => {
  const result = plan([{ studentId: 's1', classId: 'c1' }, { studentId: 's2', classId: 'c2' }]);
  assert.equal(result.counts.passesToCreate, 8);
  assert.equal(result.counts.studentsGranted, 2);
  const grant = result.writes[0].grant;
  assert.equal(grant.rewardCode, 'latePass');
  assert.equal(grant.status, 'available');
  assert.equal(grant.classId, 'c1');
  assert.equal(grant.expiresAt, EXPIRES);
  assert.deepEqual(grant.source, { type: 'program', id: CAMPAIGN, ruleId: null, ruleVersion: null, identity: `${CAMPAIGN}|s1|1` });
  assert.deepEqual(grant.authorizedTeacherEmails, ['teacher@school.org']);
  assert.equal(grant.history[0].reason, 'awarded');
  assert.equal(new Set(result.writes.map((write) => write.grantId)).size, 8);
});

test('the ids are fixed by campaign, student and slot, not by class: a second run writes nothing', () => {
  assert.equal(latePassProgramGrantId({ campaign: CAMPAIGN, studentId: 's1', slot: 1 }), latePassProgramGrantId({ campaign: CAMPAIGN, studentId: 's1', slot: 1 }));
  assert.notEqual(latePassProgramGrantId({ campaign: CAMPAIGN, studentId: 's1', slot: 1 }), latePassProgramGrantId({ campaign: CAMPAIGN, studentId: 's1', slot: 2 }));
  assert.notEqual(latePassProgramGrantId({ campaign: CAMPAIGN, studentId: 's1', slot: 1 }), latePassProgramGrantId({ campaign: 'another-one', studentId: 's1', slot: 1 }));
  const first = plan([{ studentId: 's1', classId: 'c1' }]);
  const stored = new Map(first.writes.map((write) => [write.grantId, write.grant]));
  const again = plan([{ studentId: 's1', classId: 'c1' }], stored);
  assert.equal(again.writes.length, 0);
  assert.equal(again.counts.passesAlreadyGranted, 4);
});

test('a student who joined later gets theirs on the next run; nobody else is written', () => {
  const first = plan([{ studentId: 's1', classId: 'c1' }]);
  const stored = new Map(first.writes.map((write) => [write.grantId, write.grant]));
  const later = plan([{ studentId: 's1', classId: 'c1' }, { studentId: 'new', classId: 'c1' }], stored);
  assert.equal(later.counts.passesToCreate, 4);
  assert.ok(later.writes.every((write) => write.studentId === 'new'));
});

test('a student who moved class: unused passes move with them; used, taken back and expired ones stay', () => {
  const first = plan([{ studentId: 's1', classId: 'c1' }]);
  const [a, b, c, d] = first.writes.map((write) => write.grant);
  const stored = new Map([
    [a.grantId, a],
    [b.grantId, { ...b, status: 'redeemed' }],
    [c.grantId, { ...c, status: 'revoked' }],
    [d.grantId, { ...d, expiresAt: new Date(NOW - 1).toISOString() }],
  ]);
  const moved = plan([{ studentId: 's1', classId: 'c2' }], stored);
  assert.equal(moved.counts.passesToMove, 1);
  assert.equal(moved.counts.passesAlreadyGranted, 3);
  assert.equal(moved.counts.passesToCreate, 0);
  const [write] = moved.writes;
  assert.equal(write.op, 'move');
  assert.equal(write.grantId, a.grantId);
  assert.equal(write.update.classId, 'c2');
  assert.equal(write.update.history.at(-1).reason, 'moved with the student');
  assert.equal(write.update.history.at(-1).fromClassId, 'c1');
  assert.equal(write.update.history.length, a.history.length + 1);
});

test('a stored document under a pass id that is not this student\'s Late Pass is never touched', () => {
  assert.equal(planSlot({ existing: { rewardCode: 'practicePass', studentId: 's1' }, studentId: 's1', classId: 'c1', nowMs: NOW }).action, 'conflict');
  assert.equal(planSlot({ existing: { rewardCode: 'latePass', studentId: 'other' }, studentId: 's1', classId: 'c1', nowMs: NOW }).action, 'conflict');
});

test('skipped: no class, a missing or archived class, a class with no teacher, a disabled account', () => {
  const result = plan([
    { studentId: 'a', classId: '' },
    { studentId: 'b', classId: 'gone' },
    { studentId: 'c', classId: 'old' },
    { studentId: 'd', classId: 'orphan' },
    { studentId: 'e', classId: 'c1', status: 'disabled' },
  ]);
  assert.equal(result.writes.length, 0);
  assert.deepEqual(result.skipped, {
    [SKIP.NO_CLASS]: 1, [SKIP.CLASS_MISSING]: 1, [SKIP.CLASS_ARCHIVED]: 1, [SKIP.NO_TEACHER]: 1, [SKIP.ACCOUNT_DISABLED]: 1,
  });
});

test('the arguments: a dry run unless --execute; the end date and the project are required', () => {
  const options = parseArgs(['--project', 'p', '--expires-on', '2026-12-18'], {}, NOW);
  assert.equal(options.execute, false);
  assert.equal(options.count, 4);
  assert.equal(options.campaign, CAMPAIGN);
  assert.equal(options.expiresAt, EXPIRES);
  assert.throws(() => parseArgs(['--project', 'p'], {}), /--expires-on/);
  assert.throws(() => parseArgs(['--expires-on', '2026-12-18'], {}, NOW), /--project/);
  assert.throws(() => parseArgs(['--project', 'p', '--expires-on', '2026-12-8'], {}, NOW), /YYYY-MM-DD/);
  assert.throws(() => parseArgs(['--project', 'p', '--expires-on', '2026-12-18', '--count', '0'], {}, NOW), /--count/);
  assert.throws(() => parseArgs(['--project', 'p', '--expires-on', '2026-12-18', '--execute', '--yes'], {}, NOW), /emulator/);
  assert.equal(parseArgs(['--project', 'p', '--expires-on', '2026-12-18', '--execute', '--yes'], { FIRESTORE_EMULATOR_HOST: 'x' }, NOW).yes, true);
  assert.throws(() => parseArgs(['--project', 'p', '--expires-on', '2026-12-18', '--wrte'], {}, NOW), /Unknown option/);
  assert.equal(options.fixExpiry, false);
  assert.equal(parseArgs(['--project', 'p', '--expires-on', '2026-12-18', '--fix-expiry'], {}, NOW).fixExpiry, true);
});

test('S7: a day already past is refused before anything is read; the last day itself is fine until it ends', () => {
  assert.throws(() => parseArgs(['--project', 'p', '--expires-on', '2026-12-04'], {}, NOW), /already past/);
  const lastMinute = Date.parse('2026-12-19T05:59:00Z'); // 11:59 pm Dec 18, Chicago
  assert.equal(parseArgs(['--project', 'p', '--expires-on', '2026-12-18'], {}, lastMinute).expiresAt, EXPIRES);
  assert.throws(() => parseArgs(['--project', 'p', '--expires-on', '2026-12-18'], {}, Date.parse(EXPIRES)), /already past/);
});

test('S7: passes already granted with another end date are reported; --fix-expiry corrects only unused ones of this campaign', () => {
  const ids = [1, 2, 3, 4].map((slot) => latePassProgramGrantId({ campaign: CAMPAIGN, studentId: 's1', slot }));
  const old = '2027-03-13T05:59:59.999Z';
  const stored = (status, extra = {}) => ({
    rewardCode: 'latePass', studentId: 's1', classId: 'c1', status, expiresAt: old, history: [],
    source: { type: 'program', id: CAMPAIGN }, ...extra,
  });
  const existing = new Map([
    [ids[0], stored('available')],
    [ids[1], stored('redeemed')],
    [ids[2], stored('available', { source: { type: 'program', id: 'another-campaign' } })],
    [ids[3], stored('available', { expiresAt: EXPIRES })],
  ]);
  const reported = plan([{ studentId: 's1', classId: 'c1' }], existing);
  assert.equal(reported.counts.passesExpiryDiffers, 3);
  assert.deepEqual(reported.otherExpiries, { [old]: 3 });
  assert.equal(reported.counts.passesToFixExpiry, 0);
  assert.equal(reported.writes.length, 0);
  const fixed = plan([{ studentId: 's1', classId: 'c1' }], existing, { fixExpiry: true });
  assert.equal(fixed.counts.passesToFixExpiry, 1);
  assert.deepEqual(fixed.writes.map((write) => [write.op, write.grantId, write.update.expiresAt]), [['fixExpiry', ids[0], EXPIRES]]);
  assert.equal(fixed.writes[0].update.history.at(-1).reason, 'end date corrected');
  assert.equal(fixed.writes[0].update.history.at(-1).fromExpiresAt, old);
  // A pass that also moved class is moved and corrected in one write.
  const moved = planSlot({ existing: stored('available'), studentId: 's1', classId: 'c2', classRecord: classes.get('c2'), nowIso: new Date(NOW).toISOString(), nowMs: NOW, campaign: CAMPAIGN, expiresAt: EXPIRES, fixExpiry: true });
  assert.equal(moved.action, 'move');
  assert.equal(moved.update.classId, 'c2');
  assert.equal(moved.update.expiresAt, EXPIRES);
});

test('marking period 3 end dates are read from the TEAMS copies for the owner to check', () => {
  assert.ok(['MP3', 'mp 3', '3', 'Marking Period 3', '03'].every(isMarkingPeriodThree));
  assert.ok(!['MP13', 'MP2', 'S1', ''].some(isMarkingPeriodThree));
  const ends = markingPeriodThreeEnds([
    { teamsColumns: { a: { markingPeriods: [{ id: 'MP2', end: '2027-01-08' }, { id: 'MP3', end: '2027-03-12' }] }, b: { markingPeriods: [{ id: 'MP3', end: '2027-03-12T00:00:00' }] } } },
    { teamsColumns: { c: { markingPeriods: [{ id: '3', end: '2027-03-11' }] } } },
    {},
  ]);
  assert.deepEqual(ends, { '2027-03-12': 2, '2027-03-11': 1 });
});

/* ----------------------------------------- the run, against a small fake database */

const fakeDb = (seed, { refuseWrites = false } = {}) => {
  const store = new Map(Object.entries(seed));
  const writes = [];
  const attempts = [];
  // A snapshot holds the document as it was when read.
  const snap = (path) => {
    const value = store.has(path) ? structuredClone(store.get(path)) : undefined;
    return { id: path.split('/').pop(), exists: value !== undefined, data: () => (value === undefined ? undefined : structuredClone(value)) };
  };
  const doc = (collection, id) => ({ path: `${collection}/${id}`, id });
  const write = (op, ref, data) => {
    attempts.push({ op, path: ref.path });
    if (refuseWrites) throw new Error(`write refused: ${op} ${ref.path}`);
    if (op === 'create' && store.has(ref.path)) throw new Error('already exists');
    store.set(ref.path, op === 'update' ? { ...store.get(ref.path), ...data } : data);
    writes.push({ op, path: ref.path });
  };
  const query = (collection, start = null) => ({
    select: () => query(collection, start),
    orderBy: () => query(collection, start),
    limit: () => query(collection, start),
    startAfter: (cursor) => query(collection, cursor.id),
    get: async () => {
      const ids = [...store.keys()].filter((path) => path.startsWith(`${collection}/`)).map((path) => path.slice(collection.length + 1)).sort();
      return { docs: ids.filter((id) => start === null || id > start).map((id) => snap(`${collection}/${id}`)) };
    },
  });
  return {
    store,
    writes,
    attempts,
    collection: (name) => ({ doc: (id) => doc(name, id), ...query(name) }),
    getAll: async (...refs) => refs.filter((ref) => ref?.path).map((ref) => snap(ref.path)),
    runTransaction: async (fn) => fn({
      get: async (ref) => snap(ref.path),
      create: (ref, data) => write('create', ref, data),
      update: (ref, data) => write('update', ref, data),
    }),
  };
};

const seed = () => ({
  'grades/s1': { classId: 'c1' },
  'grades/s2': { classId: 'c1' },
  'grades/s3': { classId: 'c2', status: 'disabled' },
  'classes/c1': { teacherOfRecord: 'teacher@school.org' },
  'classes/c2': { teacherOfRecord: 'teacher@school.org' },
  'teamsSyncClasses/c1': { teamsColumns: { sec: { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }] } } },
});

test('the dry run reads and counts, and writes nothing (the database refuses every write)', async () => {
  const db = fakeDb(seed(), { refuseWrites: true });
  const lines = [];
  const report = await runLatePassGrant({ serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '__name__' }, campaign: CAMPAIGN, count: 4, expiresAt: EXPIRES, now: NOW, log: (line) => lines.push(line) });
  assert.equal(report.mode, 'dry-run');
  assert.equal(report.counts.passesToCreate, 8);
  assert.equal(report.counts.written, 0);
  // Not one write was even tried (a refused write would be swallowed as a failure).
  assert.deepEqual(db.attempts, []);
  assert.equal(report.counts.failed, 0);
  assert.deepEqual(report.skipped, { [SKIP.ACCOUNT_DISABLED]: 1 });
  assert.deepEqual(report.markingPeriodThreeEnds, { '2026-12-18': 1 });
  // Counts only: no student id reaches the log or the report.
  const printed = `${lines.join('\n')}\n${JSON.stringify(report)}`;
  assert.doesNotMatch(printed, /\bs1\b|\bs2\b|\bs3\b/);
});

test('--execute writes the passes once; a second run writes nothing; a declined confirmation writes nothing', async () => {
  const declined = fakeDb(seed());
  const no = await runLatePassGrant({ serverTimestamp: () => 'now', db: declined, FieldPath: { documentId: () => '' }, execute: true, campaign: CAMPAIGN, count: 4, expiresAt: EXPIRES, now: NOW, confirm: async () => false });
  assert.equal(no.aborted, true);
  assert.equal(declined.writes.length, 0);

  const db = fakeDb(seed());
  const first = await runLatePassGrant({ serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '' }, execute: true, campaign: CAMPAIGN, count: 4, expiresAt: EXPIRES, now: NOW });
  assert.equal(first.counts.written, 8);
  assert.ok(db.writes.every((entry) => entry.op === 'create' && entry.path.startsWith('rewardGrants/lpg_')));
  const second = await runLatePassGrant({ serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '' }, execute: true, campaign: CAMPAIGN, count: 4, expiresAt: EXPIRES, now: NOW + 1000 });
  assert.equal(second.counts.passesAlreadyGranted, 8);
  assert.equal(second.counts.written, 0);
  assert.equal(db.writes.length, 8);
});

test('a pass used between the report and its write is left alone', async () => {
  const db = fakeDb(seed());
  await runLatePassGrant({ serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '' }, execute: true, campaign: CAMPAIGN, count: 1, expiresAt: EXPIRES, now: NOW });
  // s1 moves to c2 and uses the pass; the run plans a move, but the transaction sees it used.
  db.store.set('grades/s1', { classId: 'c2' });
  const id = latePassProgramGrantId({ campaign: CAMPAIGN, studentId: 's1', slot: 1 });
  const realGetAll = db.getAll;
  db.getAll = async (...refs) => {
    const snaps = await realGetAll(...refs);
    if (refs.some((ref) => ref.path === `rewardGrants/${id}`)) db.store.set(`rewardGrants/${id}`, { ...db.store.get(`rewardGrants/${id}`), status: 'redeemed' });
    return snaps;
  };
  const report = await runLatePassGrant({ serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '' }, execute: true, campaign: CAMPAIGN, count: 1, expiresAt: EXPIRES, now: NOW });
  assert.equal(report.counts.passesToMove, 1);
  assert.equal(report.counts.changedSinceReport, 1);
  assert.equal(db.store.get(`rewardGrants/${id}`).classId, 'c1');
});

test('a student who moves class or is disabled while the owner confirms gets nothing written in the old class', async () => {
  for (const change of [{ classId: 'c2' }, { classId: 'c1', status: 'disabled' }, null]) {
    const db = fakeDb(seed());
    const report = await runLatePassGrant({
      serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '' }, execute: true, campaign: CAMPAIGN, count: 1, expiresAt: EXPIRES, now: NOW,
      confirm: async () => {
        if (change) db.store.set('grades/s1', change); else db.store.delete('grades/s1');
        return true;
      },
    });
    const id = latePassProgramGrantId({ campaign: CAMPAIGN, studentId: 's1', slot: 1 });
    assert.equal(db.store.has(`rewardGrants/${id}`), false, JSON.stringify(change));
    assert.equal(report.counts.changedSinceReport, 1);
    assert.equal(report.counts.written, 1); // s2 is unchanged and still gets theirs
  }
});

test('S7: the script reports a different end date and, only with --fix-expiry, writes the correction', async () => {
  const db = fakeDb(seed());
  await runLatePassGrant({ serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '' }, execute: true, campaign: CAMPAIGN, count: 1, expiresAt: '2027-03-13T05:59:59.999Z', now: NOW });
  const lines = [];
  const report = await runLatePassGrant({ serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '' }, execute: true, campaign: CAMPAIGN, count: 1, expiresAt: EXPIRES, now: NOW, log: (line) => lines.push(line) });
  assert.equal(report.counts.passesExpiryDiffers, 2);
  assert.equal(report.counts.written, 0);
  assert.match(lines.join('\n'), /--fix-expiry/);
  const fixed = await runLatePassGrant({ serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '' }, execute: true, fixExpiry: true, campaign: CAMPAIGN, count: 1, expiresAt: EXPIRES, now: NOW });
  assert.equal(fixed.counts.passesToFixExpiry, 2);
  assert.equal(fixed.counts.written, 2);
  const id = latePassProgramGrantId({ campaign: CAMPAIGN, studentId: 's1', slot: 1 });
  assert.equal(db.store.get(`rewardGrants/${id}`).expiresAt, EXPIRES);
  // A second run has nothing left to correct.
  const again = await runLatePassGrant({ serverTimestamp: () => 'now', db, FieldPath: { documentId: () => '' }, execute: true, fixExpiry: true, campaign: CAMPAIGN, count: 1, expiresAt: EXPIRES, now: NOW });
  assert.equal(again.counts.passesExpiryDiffers, 0);
  assert.equal(again.counts.written, 0);
});
