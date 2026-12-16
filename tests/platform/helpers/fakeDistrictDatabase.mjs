// A small stand-in for the Admin SDK's Firestore, for the district export and
// purge (scripts/lib/districtExport.mjs, districtPurge.mjs). It models what
// those two use and nothing else:
//
//   db.listCollections()                 top-level collections that hold anything
//   db.collection(path).listDocuments()  every document, AND every place that has
//                                        only subcollections under it (as the real one does)
//   db.doc(path), db.getAll(...refs)     snapshots with exists, data(), createTime, updateTime
//   ref.listCollections()
//   db.batch().delete(ref) / commit()
//
// and, for the backfill (scripts/lib/districtBackfill.mjs):
//
//   db.collection(name).orderBy('__name__').startAfter(id).limit(n).get()
//                                        one page of the collection's own documents, in id order
//   ref.update(data, { lastUpdateTime }) refused (code 9) when the document changed since that
//                                        time, (code 5) when it is gone
//
// Every call is written to `db.calls`, so a test can prove the export only
// reads. tests/integration/districtExportPurge holds the same behaviour
// against the Firestore emulator, so this fake cannot drift from the real one
// unnoticed.

const clone = (value) => (value === undefined ? undefined : structuredClone(value));
const segmentsOf = (path) => String(path).split('/').filter(Boolean);

export class FakeTimestamp {
  constructor(seconds, nanoseconds = 0) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }

  toDate() {
    return new Date(this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6));
  }
}

class FakeDocRef {
  constructor(db, path) {
    this.firestore = db;
    this.path = segmentsOf(path).join('/');
    this.id = segmentsOf(path).at(-1);
  }

  get parent() {
    return new FakeCollectionRef(this.firestore, segmentsOf(this.path).slice(0, -1).join('/'));
  }

  collection(name) {
    return new FakeCollectionRef(this.firestore, `${this.path}/${name}`);
  }

  async get() {
    return (await this.firestore.getAll(this))[0];
  }

  /**
   * The Admin SDK's update: refused when the document is gone (5), or when
   * `lastUpdateTime` is given and the document changed since then (9). A test
   * can change a document first (db.beforeUpdate) or refuse a write
   * (db.rejectUpdate: path -> { code, message }), or commit a write and then lose its answer
   * (db.loseAnswer: path -> { code, message }; the write is stored, then the error is thrown), and let
   * another writer change it after a write was stored (db.afterUpdate).
   */
  async update(data, precondition = {}) {
    const db = this.firestore;
    if (db.beforeUpdate) db.beforeUpdate(this.path, db);
    db.calls.push({ op: 'update', path: this.path, fields: Object.keys(data).sort() });
    const stored = db.documents.get(this.path);
    const refusal = db.rejectUpdate?.[this.path];
    if (refusal) throw Object.assign(new Error(refusal.message), { code: refusal.code });
    if (!stored && !precondition.lastUpdateTime) throw Object.assign(new Error(`No document to update: ${this.path}`), { code: 5 });
    const when = precondition.lastUpdateTime;
    if (when && (!stored || stored.updateTime.seconds !== when.seconds || stored.updateTime.nanoseconds !== when.nanoseconds)) {
      throw Object.assign(new Error(`The document has changed since it was read: ${this.path}`), { code: 9 });
    }
    db.put(this.path, { ...stored.data, ...clone(data) });
    if (db.afterUpdate) db.afterUpdate(this.path, db);
    const lost = db.loseAnswer?.[this.path];
    if (lost) throw Object.assign(new Error(lost.message), { code: lost.code });
  }

  async listCollections() {
    this.firestore.calls.push({ op: 'listCollections', path: this.path });
    const depth = segmentsOf(this.path).length;
    const names = new Set([...this.firestore.documents.keys()].filter((path) => path.startsWith(`${this.path}/`)).map((path) => segmentsOf(path)[depth]));
    return [...names].sort().map((name) => new FakeCollectionRef(this.firestore, `${this.path}/${name}`));
  }
}

class FakeCollectionRef {
  constructor(db, path) {
    this.firestore = db;
    this.path = segmentsOf(path).join('/');
    this.id = segmentsOf(path).at(-1);
  }

  doc(id) {
    return new FakeDocRef(this.firestore, `${this.path}/${id}`);
  }

  orderBy(field) {
    if (field !== '__name__' && String(field) !== '__name__') throw new Error('The fake orders by document id only.');
    return new FakeQuery(this, { cursor: null, limit: null });
  }

  async listDocuments() {
    this.firestore.calls.push({ op: 'listDocuments', path: this.path });
    const depth = segmentsOf(this.path).length;
    const ids = new Set([...this.firestore.documents.keys()].filter((path) => path.startsWith(`${this.path}/`)).map((path) => segmentsOf(path)[depth]));
    // Deliberately not sorted: the walk must not depend on the order it is given.
    return [...ids].reverse().map((id) => new FakeDocRef(this.firestore, `${this.path}/${id}`));
  }
}

/** A query over one collection's own documents, ordered by id. */
class FakeQuery {
  constructor(collection, { cursor, limit }) {
    this.collection = collection;
    this.cursor = cursor;
    this.size = limit;
  }

  startAfter(id) {
    return new FakeQuery(this.collection, { cursor: String(id), limit: this.size });
  }

  limit(size) {
    return new FakeQuery(this.collection, { cursor: this.cursor, limit: size });
  }

  async get() {
    const db = this.collection.firestore;
    const prefix = `${this.collection.path}/`;
    const depth = segmentsOf(this.collection.path).length + 1;
    db.calls.push({ op: 'query', path: this.collection.path, after: this.cursor, limit: this.size });
    const ids = [...db.documents.keys()].filter((key) => key.startsWith(prefix) && segmentsOf(key).length === depth).map((key) => segmentsOf(key).at(-1))
      .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0))
      .filter((id) => this.cursor === null || id > this.cursor);
    const page = this.size === null ? ids : ids.slice(0, this.size);
    const docs = await db.getAll(...page.map((id) => this.collection.doc(id)));
    db.calls.pop();
    return { docs, size: docs.length, empty: docs.length === 0 };
  }
}

export class FakeDistrictDatabase {
  /** `seed` is { 'collection/id' or 'collection/id/sub/id': data }. */
  constructor(seed = {}) {
    this.documents = new Map();
    this.calls = [];
    this.clock = 1700000000;
    Object.entries(seed).forEach(([path, data]) => this.put(path, data));
    this.calls = [];
  }

  put(path, data) {
    const key = segmentsOf(path).join('/');
    if (segmentsOf(key).length % 2 !== 0) throw new Error(`"${path}" is not a document path.`);
    const existing = this.documents.get(key);
    this.clock += 1;
    this.documents.set(key, { data: clone(data), createTime: existing?.createTime ?? new FakeTimestamp(this.clock, 123456789), updateTime: new FakeTimestamp(this.clock, 123456789) });
  }

  /** Every document path, sorted: for "nothing else changed". */
  paths() {
    return [...this.documents.keys()].sort();
  }

  dump() {
    return Object.fromEntries(this.paths().map((path) => [path, clone(this.documents.get(path).data)]));
  }

  writes() {
    return this.calls.filter((call) => call.op === 'delete' || call.op === 'commit');
  }

  collection(path) {
    return new FakeCollectionRef(this, path);
  }

  doc(path) {
    return new FakeDocRef(this, path);
  }

  async listCollections() {
    this.calls.push({ op: 'listCollections', path: '' });
    return [...new Set([...this.documents.keys()].map((path) => segmentsOf(path)[0]))].sort().map((name) => new FakeCollectionRef(this, name));
  }

  async getAll(...refs) {
    this.calls.push({ op: 'getAll', paths: refs.map((ref) => ref.path) });
    return refs.map((ref) => {
      const stored = this.documents.get(ref.path);
      return {
        ref, id: ref.id, exists: Boolean(stored),
        data: () => (stored ? clone(stored.data) : undefined),
        createTime: stored?.createTime, updateTime: stored?.updateTime,
      };
    });
  }

  batch() {
    const pending = [];
    const db = this;
    return {
      delete(ref) {
        pending.push(ref.path);
        return this;
      },
      async commit() {
        if (db.failNextCommit) {
          const error = db.failNextCommit;
          db.failNextCommit = null;
          throw error;
        }
        pending.forEach((path) => {
          db.calls.push({ op: 'delete', path });
          db.documents.delete(path);
        });
        db.calls.push({ op: 'commit', size: pending.length });
      },
    };
  }
}

// ---------------------------------------------------------------------------
// The sign-in accounts and the stored files, for the account and file step
// (scripts/lib/districtAccountPurge.mjs). Each models the Admin SDK calls that
// step makes and nothing else, and writes every call to `calls`.
//
//   auth.listUsers(max, pageToken) -> { users, pageToken }   (paged, two at a time)
//   auth.getUser(uid), auth.revokeRefreshTokens(uid), auth.deleteUser(uid)
//   auth.setCustomUserClaims(uid, claims)   (the claims backfill, scripts/lib/districtClaimsBackfill.mjs)
//   bucket.getFiles() -> [files];  file.name, file.metadata.metadata, file.delete()

const notFoundError = (code, what) => Object.assign(new Error(`${what} was not found.`), { code });

export class FakeAuth {
  /** `users` is [{ uid, email?, customClaims? }]. */
  constructor(users = []) {
    this.users = new Map(users.map((user) => [user.uid, clone(user)]));
    this.calls = [];
    this.pageSize = 2;
    // A test can make the next delete fail (a run cut off), or make deletes do nothing.
    this.failDeleteAfter = null;
    this.ignoreDeletes = false;
    // A test can change an account between the listing and its delete.
    this.onGetUser = null;
  }

  uids() {
    return [...this.users.keys()].sort();
  }

  dump() {
    return Object.fromEntries(this.uids().map((uid) => [uid, clone(this.users.get(uid))]));
  }

  writes() {
    return this.calls.filter((call) => call.op === 'deleteUser' || call.op === 'revokeRefreshTokens' || call.op === 'setCustomUserClaims');
  }

  /** Replaces the account's claims, as the Admin SDK does. A test can refuse one: auth.rejectClaims = { uid: message }. */
  async setCustomUserClaims(uid, claims) {
    this.calls.push({ op: 'setCustomUserClaims', uid });
    if (!this.users.has(uid)) throw notFoundError('auth/user-not-found', uid);
    if (this.rejectClaims?.[uid]) throw Object.assign(new Error(this.rejectClaims[uid]), { code: 'auth/claims-too-large' });
    this.users.set(uid, { ...this.users.get(uid), customClaims: clone(claims) });
  }

  async listUsers(max = 1000, pageToken = undefined) {
    this.calls.push({ op: 'listUsers', pageToken: pageToken ?? null });
    const uids = this.uids();
    const start = pageToken ? Number(pageToken) : 0;
    const page = uids.slice(start, start + Math.min(max, this.pageSize));
    const next = start + page.length;
    return { users: page.map((uid) => clone(this.users.get(uid))), pageToken: next < uids.length ? String(next) : undefined };
  }

  async getUser(uid) {
    this.calls.push({ op: 'getUser', uid });
    if (this.onGetUser) this.onGetUser(uid, this);
    if (!this.users.has(uid)) throw notFoundError('auth/user-not-found', uid);
    return clone(this.users.get(uid));
  }

  async revokeRefreshTokens(uid) {
    this.calls.push({ op: 'revokeRefreshTokens', uid });
    if (!this.users.has(uid)) throw notFoundError('auth/user-not-found', uid);
  }

  async deleteUser(uid) {
    if (this.failDeleteAfter !== null) {
      if (this.failDeleteAfter === 0) {
        this.failDeleteAfter = null;
        throw new Error('The connection was lost.');
      }
      this.failDeleteAfter -= 1;
    }
    this.calls.push({ op: 'deleteUser', uid });
    if (!this.users.has(uid)) throw notFoundError('auth/user-not-found', uid);
    if (!this.ignoreDeletes) this.users.delete(uid);
  }
}

export class FakeBucket {
  /** `files` is { name: { its own labels } }. */
  constructor(files = {}) {
    this.files = new Map(Object.entries(files).map(([name, labels]) => [name, clone(labels)]));
    this.calls = [];
  }

  names() {
    return [...this.files.keys()].sort();
  }

  dump() {
    return Object.fromEntries(this.names().map((name) => [name, clone(this.files.get(name))]));
  }

  writes() {
    return this.calls.filter((call) => call.op === 'delete');
  }

  file(name) {
    const bucket = this;
    return {
      name,
      metadata: { name, metadata: clone(bucket.files.get(name) ?? {}) },
      async delete() {
        bucket.calls.push({ op: 'delete', name });
        if (!bucket.files.has(name)) throw notFoundError(404, name);
        bucket.files.delete(name);
      },
    };
  }

  async getFiles() {
    this.calls.push({ op: 'getFiles' });
    // Deliberately not sorted: the step must not depend on the order it is given.
    return [this.names().reverse().map((name) => this.file(name))];
  }
}
