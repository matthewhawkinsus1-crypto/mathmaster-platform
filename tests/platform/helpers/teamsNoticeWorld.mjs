// A Firestore stand-in seeded with one Algebra I class linked to TEAMS, for
// the TEAMS email queue (functions/lib/teamsNoticeOutbox.js). Shared by
// teamsNoticeOutbox.test.mjs (the server's rules) and
// teamsEmailRunner.test.mjs (the extension's loop against them).
//
// Paths may nest (teamsSyncClasses/{classId}/gradebook/{id}). Queries match
// one collection's direct documents, as Firestore's do.

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const outbox = require('../../../functions/lib/teamsNoticeOutbox.js');

export const at = (hhmm, day = '2026-12-04') => Date.parse(`${day}T${hhmm}:00-06:00`);
export const TEACHER = 'teacher@desotoisd.org';
export const OTHER = 'other@desotoisd.org';
export const serverTimestamp = () => 'SERVER_TIME';
export const CLASS_ID = 'alg1-p3';
export const SECTION = '15001/03';
export const INCLUSION = '15001-I/03';

export const fakeDb = (seed) => {
  const store = new Map();
  const put = (prefix, docs) => Object.entries(docs).forEach(([id, data]) => store.set(`${prefix}/${id}`, structuredClone(data)));
  Object.entries(seed).forEach(([collection, docs]) => put(collection, docs));
  // What a run touched, as the request-wrapper proof counts it (wrappedFunctionsHarness.mjs runOnce):
  // every document read, and every document written. The seed above is not counted.
  const touches = { reads: 0, writes: 0 };
  const storeSet = store.set.bind(store);
  store.set = (key, value) => { touches.writes += 1; return storeSet(key, value); };
  const idOf = (path) => path.split('/').at(-1);
  const snapshot = (path) => {
    touches.reads += 1;
    const data = store.get(path);
    return { id: idOf(path), exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)) };
  };
  const OPS = { '==': (left, right) => left === right, '>=': (left, right) => left >= right, '<=': (left, right) => left <= right, in: (left, right) => right.includes(left) };
  const query = (name, filters = [], max = Infinity) => ({
    isQuery: true,
    where: (field, op, value) => query(name, [...filters, { field, op, value }], max),
    limit: (n) => query(name, filters, n),
    select: () => query(name, filters, max),
    // A query is a read even when it finds nothing.
    run: () => (touches.reads += 1) && [...store.keys()]
      .filter((path) => path.startsWith(`${name}/`) && !path.slice(name.length + 1).includes('/')
        && filters.every(({ field, op, value }) => OPS[op](store.get(path)?.[field], value)))
      .slice(0, max)
      .map(snapshot),
    get: async () => ({ docs: query(name, filters, max).run() }),
  });
  const ref = (path) => ({
    path,
    id: idOf(path),
    get: async () => snapshot(path),
    set: async (data, options) => { store.set(path, options?.merge ? { ...store.get(path), ...structuredClone(data) } : structuredClone(data)); },
    collection: (name) => collection(`${path}/${name}`),
  });
  const collection = (name) => ({ doc: (id) => ref(`${name}/${id}`), where: (...args) => query(name).where(...args) });
  let queue = Promise.resolve();
  const db = {
    store,
    reads: 0,
    touches,
    collection,
    getAll: async (...refs) => refs.filter((entry) => entry?.path).map((entry) => snapshot(entry.path)),
    // A batch, as real Firestore's: its writes are applied together at commit (each a document written), one
    // result each.
    batch: () => {
      const writes = [];
      return {
        set(entry, data, options) { writes.push([entry.path, structuredClone(data), options]); return this; },
        commit: async () => {
          writes.forEach(([path, data, options]) => store.set(path, options?.merge ? { ...store.get(path), ...data } : data));
          return writes.map(() => ({}));
        },
      };
    },
    runTransaction: (fn) => {
      const run = queue.then(async () => {
        const writes = [];
        const result = await fn({
          get: async (target) => (target.isQuery ? { docs: target.run() } : snapshot(target.path)),
          set: (entry, data, options) => writes.push(() => store.set(entry.path, options?.merge ? { ...store.get(entry.path), ...structuredClone(data) } : structuredClone(data))),
          create: (entry, data) => {
            if (store.has(entry.path)) throw new Error(`ALREADY_EXISTS ${entry.path}`);
            writes.push(() => store.set(entry.path, structuredClone(data)));
          },
          update: (entry, data) => {
            if (!store.has(entry.path)) throw new Error(`NOT_FOUND ${entry.path}`);
            writes.push(() => store.set(entry.path, { ...store.get(entry.path), ...structuredClone(data) }));
          },
        });
        writes.forEach((write) => write());
        return result;
      });
      queue = run.catch(() => {});
      return run;
    },
  };
  return db;
};

// Five students. Ada 64 and Cal 52 are failing; Ben 88 is not; Dee 69.4 is
// failing in the inclusion section; Eve has no district ID.
export const ROSTER = {
  'u-ada': { classId: CLASS_ID, firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101' },
  'u-ben': { classId: CLASS_ID, firstName: 'Ben', lastName: 'Ortiz', sisStudentId: '1500102' },
  'u-cal': { classId: CLASS_ID, firstName: 'Cal', lastName: 'Reyes', sisStudentId: '1500103' },
  'u-dee': { classId: CLASS_ID, firstName: 'Dee', lastName: 'Nguyen', sisStudentId: '1500104' },
  'u-eve': { classId: CLASS_ID, firstName: 'Eve', lastName: 'Stone' },
};

export const copyOf = (sectionRef, students, { readAt = '2026-12-04T14:10:00.000Z', averagesRead = true } = {}) => ({
  classId: CLASS_ID,
  sectionRef,
  readAt,
  copy: JSON.stringify({ version: 1, sectionRef, readAt, markingPeriod: '3', averagesRead, columns: [], students }),
});

// `mode`: TEAMS notices' own switch (disciplineStatus/teamsNotices), 'on' or
// 'off'; null leaves the document out, as it is in production until the root
// administrator turns it on. `schoolStatus`: SchoolStatus's separate switch
// (disciplineStatus/familyMessaging), to show it never turns TEAMS notices on.
export const world = ({ mode = 'on', schoolStatus = null, grades = ROSTER, copies = null, sections = [SECTION, INCLUSION], teacherOfRecord = TEACHER } = {}) => {
  const db = fakeDb({
    grades,
    classes: { [CLASS_ID]: { name: 'Algebra I', period: 'Period 3', teacherOfRecord } },
    teamsSyncClasses: { [CLASS_ID]: { sections: sections.map((sectionRef) => ({ sectionRef })) } },
    disciplineSettings: { [TEACHER]: { teacherName: 'Mr. Hawkins' } },
    disciplineStatus: { ...(mode ? { teamsNotices: { mode } } : {}), ...(schoolStatus ? { familyMessaging: schoolStatus } : {}) },
  });
  const seeded = copies || {
    [SECTION]: copyOf(SECTION, [
      { sis: '1500101', average: 64, grades: {} },
      { sis: '1500102', average: 88, grades: {} },
      { sis: '1500103', average: 52, grades: {} },
      { sis: '1500999', average: 40, grades: {} },
    ]),
    [INCLUSION]: copyOf(INCLUSION, [{ sis: '1500104', average: 69.4, grades: {} }]),
  };
  Object.entries(seeded).forEach(([sectionRef, doc]) => {
    db.store.set(`teamsSyncClasses/${CLASS_ID}/gradebook/${outbox.teamsSyncDocId(CLASS_ID, sectionRef)}`, doc);
  });
  return db;
};

export const TEXT = { subject: 'Algebra I: your child\'s grade is below 70', body: 'Dear Parent or Guardian,\n\nYour child\'s grade is attached.\n\nThank you,\nMr. Hawkins' };

export const queue = (db, overrides = {}) => outbox.queueTeamsNotices({
  db, teacherEmail: TEACHER, classId: CLASS_ID, classData: { name: 'Algebra I', period: 'Period 3' }, kind: 'failure',
  studentIds: ['u-ada', 'u-cal', 'u-dee'], familyCount: 3, ...TEXT, nowMs: at('09:00'), ...overrides,
});

export const jobsIn = (db) => [...db.store].filter(([path]) => path.startsWith('teamsNoticeJobs/')).map(([path, data]) => ({ id: path.split('/')[1], ...data }));
export const contactsIn = (db) => [...db.store].filter(([path]) => path.startsWith('parentContactLogs/')).map(([path, data]) => ({ id: path.split('/')[1], ...data }));

/** The extension's side, as it will run in the teacher's TEAMS tab. */
export const extension = (db, runnerId = 'ext-runner-a') => ({
  status: (nowMs) => outbox.teamsNoticeStatus({ db, teacherEmail: TEACHER, nowMs }),
  claim: (nowMs) => outbox.claimNextTeamsNotice({ db, teacherEmail: TEACHER, runnerId, nowMs }),
  start: (job, nowMs) => outbox.startTeamsNotice({ db, teacherEmail: TEACHER, jobId: job.jobId, attemptId: job.attemptId, nowMs }),
  release: (job, nowMs, reason = 'released') => outbox.releaseTeamsNotice({ db, teacherEmail: TEACHER, jobId: job.jobId, attemptId: job.attemptId, reason, nowMs }),
  report: (job, outcome, nowMs, extra = {}) => outbox.reportTeamsNotice({ db, teacherEmail: TEACHER, jobId: job.jobId, attemptId: job.attemptId, outcome, nowMs, serverTimestamp, ...extra }),
});
