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

  async listDocuments() {
    this.firestore.calls.push({ op: 'listDocuments', path: this.path });
    const depth = segmentsOf(this.path).length;
    const ids = new Set([...this.firestore.documents.keys()].filter((path) => path.startsWith(`${this.path}/`)).map((path) => segmentsOf(path)[depth]));
    // Deliberately not sorted: the walk must not depend on the order it is given.
    return [...ids].reverse().map((id) => new FakeDocRef(this.firestore, `${this.path}/${id}`));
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
