// Running callables from functions/index.js AS WRITTEN, against a small,
// strict Firestore stand-in.
//
// The statement `exports.<name> = onCall(...)` is cut out of the source and
// evaluated with its module-level collaborators supplied here. The real
// top-level helpers a callable reaches (callerEmail, requireTeacher,
// readStudentRosterPresence, ...) are cut out the same way, so authorization
// and validation run exactly as deployed. A callable that starts depending on
// something this harness does not supply fails with a ReferenceError naming
// it, never silently.
//
// The stand-in models only what these callables use, and is strict about it:
// select() and field masks return ONLY the listed fields, update() of a missing
// document throws, where() supports '==', 'in' and 'array-contains', a
// document's subcollection is stored under its full path, and every read and
// write is recorded so a test can prove what was — and was not — loaded or changed.
// tests/platform/studentIdentityContract.test.mjs keeps its own, smaller copy.

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { noDistrictRecords } from './knownDistricts.mjs';
import { functionsBackendSourceAsWritten, topLevelDeclaration, withoutDistrictContractWiring, withoutEarlyDistrictRefusal, withoutDistrictStamp } from './functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const { screensOfAnotherDistrict } = require('../../../functions/lib/districtScreens.js');
export const authLib = require('../../../functions/lib/auth.js');
// The real district stamp (functions/lib/districtStamp.js): on as shipped since release R1, so a callable's writes carry the district.
const { districtStampFor, refuseUnissuedDistrict } = require('../../../functions/lib/districtStamp.js');
const { signInClaimsFor } = require('../../../functions/lib/districtClaims.js');
// The district request wrapper, as deployed: a wrapped callable runs through it here too.
const { currentDistrictRequest, withCallerDistrict, standInAccountRecordReaderForTest, standInRecordAnchorReaderForTest } = require('../../../functions/lib/districtRequest.js');
// The PIN sign-in's district decision (piece 3 of the callers' district design): the real one, which does nothing while its switch is off.
const {
  requestDistrictFromAccountOn, settleRequestDistrictFromRecord, settleFirstSignInFromRecord, recordOfAnotherDistrict,
  studentRecordFromClass, studentDistrictFromClassOn,
} = require('../../../functions/lib/districtSignIn.js');
const { classDocsOf } = require('../../../functions/lib/oneKnownDistrict.js');
const { listingDistrictFor } = require('../../../functions/lib/districtReads.js');
const { inAnotherDistrictFor } = require('../../../functions/lib/districtRead.js');
const { standInDistrictsReaderForTest } = require('../../../functions/lib/administratorDistrict.js');
const accessMoves = require('../../../functions/lib/accessMoves.js');
const { closedRefusal, onlyToldWhoTheyAre } = require('../../../functions/lib/maintenance.js');

// No district record is active unless a test stands one in: its database has none (helpers/knownDistricts.mjs).
noDistrictRecords();

export const DELETE = Object.freeze({ fieldValue: 'delete' });
export const SERVER_TIME = Object.freeze({ fieldValue: 'serverTimestamp' });
/** Timestamp.now(): the server's own clock, for a time that must stand inside a list. */
export const NOW_ON_THE_SERVER = Object.freeze({ seconds: 1793800000, nanoseconds: 0 });
const arrayOp = (op) => (...values) => Object.freeze({ fieldValue: op, values });
export const FAKE_FIELD_VALUE = Object.freeze({
  delete: () => DELETE,
  serverTimestamp: () => SERVER_TIME,
  arrayUnion: arrayOp('arrayUnion'),
  arrayRemove: arrayOp('arrayRemove'),
});

/**
 * firebase-admin's FieldPath: a path by segments, each of which may hold any
 * character (a map key such as an assignment id). update(ref, path, value, ...)
 * sets exactly that nested value and leaves its siblings alone.
 */
export class FakeFieldPath {
  constructor(...segments) {
    this.segments = segments.map(String);
  }
}
const updatePairs = (args) => {
  assert.equal(args.length % 2, 0, 'update(ref, path, value, ...) takes path/value pairs');
  const pairs = [];
  for (let index = 0; index < args.length; index += 2) {
    const path = args[index];
    pairs.push({ segments: path instanceof FakeFieldPath ? path.segments : String(path).split('.'), value: args[index + 1] });
  }
  return pairs;
};

export const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
export const project = (data, fields) => (fields
  ? Object.fromEntries(fields.filter((field) => Object.hasOwn(data, field)).map((field) => [field, clone(data[field])]))
  : clone(data));

class FakeDocRef {
  // `collectionPath`, not `collection`: an own property of that name would hide
  // the collection() method below, as it would on a real DocumentReference.
  constructor(db, collection, id) {
    Object.assign(this, { db, collectionPath: collection, id });
  }

  get path() {
    return `${this.collectionPath}/${this.id}`;
  }

  /** A subcollection: its documents are stored under the full path ("rooms/r1/players"). */
  collection(name) {
    return new FakeQuery(this.db, `${this.path}/${name}`);
  }

  async get() {
    this.db.reads.push({ collection: this.collectionPath, id: this.id, fields: null, via: 'doc.get' });
    return this.db.snapshot(this.collectionPath, this.id, null);
  }

  async set(payload, options = {}) {
    this.db.commit({ op: options?.merge ? 'merge' : 'set', ref: this, payload });
  }

  async update(payload) {
    this.db.commit({ op: 'update', ref: this, payload });
  }

  async delete() {
    this.db.commit({ op: 'delete', ref: this, payload: {} });
  }
}

class FakeQuery {
  constructor(db, collection, { fields = null, filters = [], limit = null } = {}) {
    Object.assign(this, { db, collection, fields, filters, limitCount: limit });
  }

  with(changes) {
    return new FakeQuery(this.db, this.collection, {
      fields: this.fields, filters: this.filters, limit: this.limitCount, ...changes,
    });
  }

  select(...fields) {
    return this.with({ fields });
  }

  where(field, op, value) {
    assert.ok(['==', 'in', 'array-contains'].includes(op), `where('${field}', '${op}') is not modelled by this stand-in`);
    if (op === 'in') {
      assert.ok(Array.isArray(value) && value.length > 0 && value.length <= 30, 'Firestore `in` takes 1-30 values');
    }
    return this.with({ filters: [...this.filters, { field, op, value }] });
  }

  limit(count) {
    return this.with({ limit: count });
  }

  doc(id) {
    this.db.autoId += 1;
    return new FakeDocRef(this.db, this.collection, id ?? `auto-${this.db.autoId}`);
  }

  async add(payload) {
    const ref = this.doc();
    await ref.set(payload);
    return ref;
  }

  matches(data) {
    return this.filters.every(({ field, op, value }) => {
      if (op === 'in') return value.some((entry) => entry === data[field]);
      if (op === 'array-contains') return Array.isArray(data[field]) && data[field].includes(value);
      return data[field] === value;
    });
  }

  run(via) {
    this.db.reads.push({
      collection: this.collection, id: null, fields: this.fields, via, filters: clone(this.filters),
    });
    let ids = [...this.db.docsOf(this.collection).entries()]
      .filter(([, data]) => this.matches(data))
      .map(([id]) => id);
    if (this.limitCount !== null) ids = ids.slice(0, this.limitCount);
    const docs = ids.map((id) => this.db.snapshot(this.collection, id, this.fields));
    return { docs, empty: docs.length === 0, size: docs.length };
  }

  async get() {
    return this.run('query.get');
  }
}

export class FakeFirestore {
  constructor(seed = {}) {
    this.collections = new Map(Object.entries(seed).map(([name, docs]) => [
      name,
      new Map(Object.entries(docs).map(([id, data]) => [id, clone(data)])),
    ]));
    this.reads = [];
    this.writes = [];
    this.autoId = 0;
    // Each batch or transaction commit gets one id; its writes carry it as
    // `group`, so a test can prove writes landed together (direct writes: null).
    this.commitGroups = 0;
  }

  docsOf(name) {
    if (!this.collections.has(name)) this.collections.set(name, new Map());
    return this.collections.get(name);
  }

  data(name, id) {
    return clone(this.docsOf(name).get(id));
  }

  /** Every document of every collection, deep-copied: for "nothing else changed". */
  dump() {
    return Object.fromEntries([...this.collections.entries()].map(([name, docs]) => [
      name,
      Object.fromEntries([...docs.entries()].map(([id, data]) => [id, clone(data)])),
    ]));
  }

  collection(name) {
    return new FakeQuery(this, name);
  }

  doc(path) {
    const [collection, id, ...rest] = String(path).split('/');
    assert.equal(rest.length, 0, `db.doc('${path}'): only top-level documents are modelled`);
    return new FakeDocRef(this, collection, id);
  }

  snapshot(collection, id, fields) {
    const stored = this.docsOf(collection).get(id);
    return {
      id,
      ref: new FakeDocRef(this, collection, id),
      exists: stored !== undefined,
      data: () => (stored === undefined ? undefined : project(stored, fields)),
    };
  }

  maskedReads(refs, via) {
    const options = refs.length && !(refs.at(-1) instanceof FakeDocRef) ? refs.pop() : {};
    const fields = options?.fieldMask ? [...options.fieldMask] : null;
    return refs.map((ref) => {
      this.reads.push({ collection: ref.collectionPath, id: ref.id, fields, via });
      return this.snapshot(ref.collectionPath, ref.id, fields);
    });
  }

  async getAll(...args) {
    return this.maskedReads(args, 'db.getAll');
  }

  /**
   * A write batch: nothing lands until commit(), then everything does. A
   * create() of a document that exists fails the whole commit with
   * ALREADY_EXISTS (gRPC code 6, as the Admin SDK reports it), and then nothing
   * of the batch lands, as in Firestore.
   */
  batch() {
    const pending = [];
    const batch = {
      set: (ref, payload, options = {}) => { pending.push({ op: options?.merge ? 'merge' : 'set', ref, payload }); return batch; },
      create: (ref, payload) => { pending.push({ op: 'create', ref, payload }); return batch; },
      update: (ref, payload) => { pending.push({ op: 'update', ref, payload }); return batch; },
      delete: (ref) => { pending.push({ op: 'delete', ref, payload: {} }); return batch; },
      commit: async () => {
        const taken = pending.find((write) => write.op === 'create' && this.docsOf(write.ref.collectionPath).has(write.ref.id));
        if (taken) throw Object.assign(new Error(`6 ALREADY_EXISTS: Document already exists: ${taken.ref.collectionPath}/${taken.ref.id}`), { code: 6 });
        const group = `batch-${this.commitGroups += 1}`;
        pending.forEach((write) => this.commit({ ...write, group }));
      },
    };
    return batch;
  }

  async runTransaction(callback) {
    const pending = [];
    const db = this;
    let wrote = false;
    const transaction = {
      async get(target) {
        assert.ok(!wrote, 'a Firestore transaction must finish its reads before it writes');
        if (target instanceof FakeQuery) return target.run('transaction.get(query)');
        db.reads.push({ collection: target.collectionPath, id: target.id, fields: null, via: 'transaction.get' });
        return db.snapshot(target.collectionPath, target.id, null);
      },
      async getAll(...args) {
        assert.ok(!wrote, 'a Firestore transaction must finish its reads before it writes');
        return db.maskedReads(args, 'transaction.getAll');
      },
      update(ref, payload, ...more) {
        wrote = true;
        pending.push(more.length ? { op: 'updatePaths', ref, payload: updatePairs([payload, ...more]) } : { op: 'update', ref, payload });
        return transaction;
      },
      set(ref, payload, options = {}) {
        wrote = true;
        pending.push({ op: options?.merge ? 'merge' : 'set', ref, payload });
        return transaction;
      },
      delete(ref) {
        wrote = true;
        pending.push({ op: 'delete', ref, payload: {} });
        return transaction;
      },
    };
    const result = await callback(transaction);
    const group = `transaction-${this.commitGroups += 1}`;
    pending.forEach((write) => this.commit({ ...write, group }));
    return result;
  }

  commit({ op, ref, payload, group = null }) {
    const docs = this.docsOf(ref.collectionPath);
    if (op === 'updatePaths') {
      this.writes.push({ op, collection: ref.collectionPath, id: ref.id, keys: [...new Set(payload.map(({ segments }) => segments[0]))], paths: payload.map(({ segments }) => segments), group });
      assert.ok(docs.has(ref.id), `update() of missing ${ref.collectionPath}/${ref.id} would fail in Firestore`);
      const next = clone(docs.get(ref.id));
      payload.forEach(({ segments, value }) => {
        let target = next;
        segments.slice(0, -1).forEach((segment) => {
          if (!target[segment] || typeof target[segment] !== 'object' || Array.isArray(target[segment])) target[segment] = {};
          target = target[segment];
        });
        if (value === DELETE) delete target[segments.at(-1)];
        else target[segments.at(-1)] = clone(value);
      });
      docs.set(ref.id, next);
      return;
    }
    this.writes.push({ op, collection: ref.collectionPath, id: ref.id, keys: Object.keys(payload), group });
    if (op === 'delete') {
      docs.delete(ref.id);
      return;
    }
    if (op === 'update') assert.ok(docs.has(ref.id), `update() of missing ${ref.collectionPath}/${ref.id} would fail in Firestore`);
    const next = op === 'set' || op === 'create' ? {} : { ...docs.get(ref.id) };
    Object.entries(payload).forEach(([key, value]) => {
      assert.ok(!key.includes('.'), 'dotted update paths are not modelled by this stand-in');
      if (value === DELETE) delete next[key];
      else if (value?.fieldValue === 'arrayUnion') next[key] = [...new Set([...(next[key] || []), ...value.values])];
      else if (value?.fieldValue === 'arrayRemove') next[key] = (next[key] || []).filter((entry) => !value.values.includes(entry));
      else next[key] = clone(value);
    });
    docs.set(ref.id, next);
  }
}

export class HttpsError extends Error {
  constructor(code, message, details) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

// As written, district stamp and all: this harness RUNS the callable, so it runs what ships.
const SERVER = functionsBackendSourceAsWritten();
const constant = (name) => {
  const match = SERVER.match(new RegExp(`^const ${name} = "([^"]+)";`, 'm'));
  assert.ok(match, `functions/index.js no longer defines const ${name}; update serverCallableHarness.mjs`);
  return match[1];
};

// One top-level `function name(` / `async function name(` declaration, as written (district stamp and all):
// what runServerCallable runs.
const topLevelFunctionAsWritten = (name) => {
  const start = SERVER.search(new RegExp(`^(?:async )?function ${name}\\(`, 'm'));
  assert.notEqual(start, -1, `functions/index.js no longer defines ${name}(); update serverCallableHarness.mjs`);
  return SERVER.slice(start, SERVER.indexOf('\n}\n', start) + 2);
};

// A callable as written: its whole top-level statement (under the district
// request wrapper it closes "}));" rather than "});"), cut where the statement
// itself ends, not at a closing marker.
const callableSourceAsWritten = (name) => {
  assert.notEqual(SERVER.indexOf(`exports.${name} = onCall(`), -1, `could not find ${name}`);
  return topLevelDeclaration(SERVER, `exports.${name}`);
};

/**
 * One top-level function declaration, and the source of `exports.<name> = onCall(...)`, for a test that
 * reads or evaluates them itself: WITHOUT the district stamp or the request wrapper, like everything functionsBackendSource()
 * returns. (runServerCallable, below, runs them as written and supplies the real stamp.)
 */
export const topLevelFunction = (name) => withoutEarlyDistrictRefusal(withoutDistrictStamp(topLevelFunctionAsWritten(name)));
export const callableSource = (name) => withoutDistrictContractWiring(callableSourceAsWritten(name));

const HELPERS = [
  'callerEmail', 'requireTeacher', 'requireRootAdmin', 'translateAuthError', 'translateClassError', 'loadClasses',
  'isAuthorizedTeacher', 'assignClaims', 'mintSignInToken', 'readStudentRosterPresence', 'readCanonicalStudentId', 'resolveCanonicalStudentId',
  'lookupJoinCode', 'resolveJoinCodeMembership', 'joinCodeMatchesRoster', 'rosterRowHasNoClass', 'writeAdminAudit',
];

/**
 * Run one callable as written. `auth` stands in for firebase-admin/auth
 * (getUser / createUser / setCustomUserClaims / createCustomToken); claims it
 * is given are recorded on `auth.claims`.
 */
export const runServerCallable = async (name, { db, request, auth = fakeAdminAuth() }) => {
  const collaborators = {
    onCall: (handler) => handler,
    withCallerDistrict,
    screensOfAnotherDistrict,
    currentDistrictRequest,
    requestDistrictFromAccountOn,
    settleRequestDistrictFromRecord,
    settleFirstSignInFromRecord,
    recordOfAnotherDistrict,
    studentRecordFromClass,
    studentDistrictFromClassOn,
    listingDistrictFor,
    classDocsOf,
    inAnotherDistrictFor,
    HttpsError,
    closedRefusal,
    onlyToldWhoTheyAre,
    authLib,
    districtStampFor,
    refuseUnissuedDistrict,
    signInClaimsFor,
    FieldValue: FAKE_FIELD_VALUE,
    Timestamp: { now: () => NOW_ON_THE_SERVER },
    getFirestore: () => db,
    getAuth: () => auth,
    logger: { info() {}, warn() {}, error() {} },
    studentIdentity: async () => import('../../../functions/shared/studentIdentity.mjs'),
    // The deletion mark's rule (a row gone or marked for deletion gets no write): linkGoogleAccount reads it.
    studentDeletionMark: async () => import('../../../functions/shared/studentDeletionMark.mjs'),
    studentDistrictIds: async () => import('../../../functions/shared/studentDistrictId.mjs'),
    classModel: async () => import('../../../functions/shared/classModel.mjs'),
    rolePolicy: async () => import('../../../functions/shared/rolePolicy.mjs'),
    platformRoles: async () => import('../../../functions/shared/platformRoles.mjs'),
    CLASS_COLLECTION: constant('CLASS_COLLECTION'),
    STUDENT_NOT_ON_ROSTER_MESSAGE: constant('STUDENT_NOT_ON_ROSTER_MESSAGE'),
    serializableDate: (value) => value ?? null,
    // The row and the job that moves the student's other records are committed for real; the job itself is run
    // against the emulator (tests/integration/studentMovedTest.test.mjs), and here only recorded.
    reauthorizeStudentRecords: async () => ({}),
    accessMoves: {
      ...accessMoves,
      runAccessMove: async (_db, studentId) => { (db.accessMovesRun ||= []).push(studentId); return { outcome: 'done', counts: {} }; },
    },
    moveStudentRecords: async (_db, studentIds) => { (db.accessMovesRun ||= []).push(...studentIds); return { waiting: 0 }; },
    // A roster change invites the student to their class's Live Challenge if
    // one is on. That is Live Challenge machinery (transactions, rooms), run
    // against the emulator in tests/integration/liveChallengeServerSweep; here
    // it is only recorded. Like the real one, it never throws into the caller.
    inviteStudentToClassLiveChallengeSafely: async (_db, studentId) => {
      (db.liveChallengeLateInvites ||= []).push(studentId);
      return { invited: false, reason: 'harness' };
    },
    // The same for several students at once (saveClass, when a class changes teacher).
    inviteStudentsToClassLiveChallengeSafely: async (_db, studentIds) => {
      (db.liveChallengeLateInvites ||= []).push(...(Array.isArray(studentIds) ? studentIds : []));
      return { invited: 0, reason: 'harness' };
    },
  };
  const factory = new Function(
    ...Object.keys(collaborators),
    `"use strict";\n${HELPERS.map(topLevelFunctionAsWritten).join('\n')}\nconst exports = {};\n${callableSourceAsWritten(name)}\nreturn exports.${name};`,
  );
  // With requestDistrictFromAccount on (R2), the request wrapper reads a caller with no label's own record (their
  // staff record or roster row) through firebase-admin, before the handler runs. Here it reads it from this database,
  // as the real wrapper reads the real one. The read is the wrapper's, outside the handler: it is not counted in the
  // handler's reads. With the switch off the wrapper reads nothing, and this reader is never asked.
  const restoreAccountReader = standInAccountRecordReaderForTest(async (place) => {
    const [collection, id] = String(place).split('/');
    const stored = db?.docsOf?.(collection)?.get(id);
    return stored === undefined ? null : structuredClone(stored);
  });
  // A student's district is the one their class gives (studentRecordFromClass): with R2 on, it reads the class
  // (classes/{classId}) through the anchor reader, kept a minute. Here it reads it from this database, the same way
  // and for the same reason: the read is the district machinery's, not the handler's, and is not counted. Off, it is
  // never asked.
  const restoreAnchorReader = standInRecordAnchorReaderForTest(async (place) => {
    const [collection, id] = String(place).split('/');
    const stored = db?.docsOf?.(collection)?.get(id);
    return stored === undefined ? null : structuredClone(stored);
  });
  // The district of each record an administrator's request names (functions/lib/administratorDistrict.js): with R2 on the
  // wrapper reads it before the handler runs. From this database too, and not counted, for the same reason.
  const restoreDistrictsReader = standInDistrictsReaderForTest(async (places) => places.map((place) => {
    const [collection, id] = place.split('/');
    return db?.docsOf?.(collection)?.get(id)?.district;
  }));
  try {
    return await factory(...Object.values(collaborators))(request);
  } catch (error) {
    if (error instanceof ReferenceError) {
      throw new Error(`${name} now depends on something this harness does not supply (${error.message}). Add it to serverCallableHarness.mjs.`);
    }
    throw error;
  } finally {
    restoreDistrictsReader();
    restoreAnchorReader();
    restoreAccountReader();
  }
};

/** A firebase-admin Auth stand-in: users, custom claims and custom tokens. */
export const fakeAdminAuth = () => {
  const users = new Set();
  const claims = new Map();
  return {
    users,
    claims,
    async getUser(uid) {
      if (!users.has(uid)) throw Object.assign(new Error('no user'), { code: 'auth/user-not-found' });
      // As the real one: the account's claims as last set (absent when never set).
      return claims.has(uid) ? { uid, customClaims: clone(claims.get(uid)) } : { uid };
    },
    async createUser({ uid }) {
      users.add(uid);
      return { uid };
    },
    async setCustomUserClaims(uid, value) {
      claims.set(uid, clone(value));
    },
    async createCustomToken(uid, value) {
      return `custom-token:${uid}:${JSON.stringify(value)}`;
    },
  };
};

/** A verified teacher's callable request. */
export const teacherRequest = (email, data = {}, { rootAdmin = false } = {}) => ({
  auth: {
    uid: `uid-${email}`,
    token: { role: 'teacher', email, email_verified: true, ...(rootAdmin ? { admin: true, rootAdmin: true } : {}) },
  },
  data,
});
