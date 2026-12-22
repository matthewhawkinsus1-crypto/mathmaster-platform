/*
 * FOR THE PREVIEW ONLY: Firebase's server packages, as far as functions/liveChallengeFunctions.js uses them, over the
 * made-up school kept in this browser (scripts/lib/previewLiveChallenge.mjs puts this file in their place). There is no
 * project, address or sign-in here to reach one with.
 */
const QUESTION_BANK = 'pathQuestionBank';

export class Timestamp {
  constructor(millis) { this.millis = millis; }
  static now() { return new Timestamp(Date.now()); }
  static fromMillis(millis) { return new Timestamp(millis); }
  static fromDate(date) { return new Timestamp(date.getTime()); }
  toMillis() { return this.millis; }
  toDate() { return new Date(this.millis); }
  get seconds() { return Math.floor(this.millis / 1000); }
  get nanoseconds() { return (this.millis % 1000) * 1e6; }
  valueOf() { return this.millis; }
}
class Change { constructor(kind, values) { this.kind = kind; this.values = values; } }
export const FieldValue = {
  serverTimestamp: () => new Change('now'),
  delete: () => new Change('delete'),
  increment: (by) => new Change('increment', by),
  arrayUnion: (...values) => new Change('union', values),
  arrayRemove: (...values) => new Change('remove', values),
};
export class FieldPath {
  constructor(...segments) { this.segments = segments; }
  static documentId() { return '__name__'; }
}
export class HttpsError extends Error {
  constructor(code, message, details) { super(message); this.code = `functions/${code}`; this.details = details; }
}

const isMap = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
  && !(value instanceof Timestamp) && !(value instanceof Change) && !(value instanceof Date);
const same = (left, right) => JSON.stringify(pack(left)) === JSON.stringify(pack(right));
/** A document as the page keeps it (fakeFirestore.js): a time is `{ __ts }`. */
export function pack(value) {
  if (value instanceof Timestamp) return { __ts: value.toMillis() };
  if (value instanceof Date) return { __ts: value.getTime() };
  if (Array.isArray(value)) return value.map(pack);
  if (isMap(value)) return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined).map(([key, entry]) => [key, pack(entry)]));
  return value;
}
const unpack = (value) => {
  if (Array.isArray(value)) return value.map(unpack);
  if (!isMap(value)) return value;
  if (Object.keys(value).length === 1 && typeof value.__ts === 'number') return new Timestamp(value.__ts);
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, unpack(entry)]));
};

const settle = (current, value, merge) => {
  if (value instanceof Change) {
    const list = Array.isArray(current) ? current : [];
    if (value.kind === 'now') return Timestamp.now();
    if (value.kind === 'increment') return (Number(current) || 0) + value.values;
    if (value.kind === 'union') return [...list, ...value.values.filter((entry) => !list.some((kept) => same(kept, entry)))];
    if (value.kind === 'remove') return list.filter((entry) => !value.values.some((gone) => same(gone, entry)));
    return undefined;
  }
  if (value instanceof Date) return Timestamp.fromDate(value);
  if (!isMap(value)) return value;
  const next = merge && isMap(current) ? { ...current } : {};
  Object.entries(value).forEach(([key, entry]) => {
    const settled = settle(next[key], entry, merge);
    if (settled === undefined) delete next[key]; else next[key] = settled;
  });
  return next;
};

/** Firestore, as far as Live Challenge's file uses it, over `school` (get, paths, save) and the question `bank` (a Map). */
export const openDatabase = ({ school, bank }) => {
  const read = (documentPath) => {
    if (documentPath.startsWith(`${QUESTION_BANK}/`)) return bank.get(documentPath.split('/')[1]);
    return unpack(school.get(documentPath) ?? undefined);
  };
  const save = (writes) => school.save(Object.fromEntries(writes.map(([key, data]) => [key, data === undefined ? null : pack(data)])));
  const write = (documentPath, data) => save([[documentPath, data]]);
  const snapshot = (ref) => {
    const data = read(ref.path);
    const copy = () => (data === undefined ? undefined : unpack(pack(data)));
    return { id: ref.id, ref, exists: data !== undefined, data: copy, get: (field) => field.split('.').reduce((at, key) => at?.[key], data) };
  };
  const document = (documentPath) => {
    const ref = {
      path: documentPath,
      id: documentPath.split('/').pop(),
      get parent() { return collection(documentPath.split('/').slice(0, -1).join('/')); },
      collection: (name) => collection(`${documentPath}/${name}`),
      get: async () => snapshot(ref),
      set: async (data, options = {}) => {
        if (options.mergeFields) {
          const settled = settle(undefined, data, false);
          write(documentPath, { ...read(documentPath), ...Object.fromEntries(options.mergeFields.map((field) => [field, settled[field]])) });
          return;
        }
        const merge = options.merge === true;
        write(documentPath, settle(merge ? read(documentPath) : undefined, data, merge));
      },
      create: async (data) => {
        if (read(documentPath) !== undefined) throw Object.assign(new Error(`${documentPath} already exists`), { code: 6 });
        write(documentPath, settle(undefined, data, false));
      },
      update: async (data) => {
        const next = unpack(pack(read(documentPath)));
        if (!next) throw Object.assign(new Error(`No document to update: ${documentPath}`), { code: 5 });
        Object.entries(data).forEach(([field, value]) => {
          const keys = field.split('.');
          const last = keys.pop();
          const holder = keys.reduce((at, key) => { if (!isMap(at[key])) at[key] = {}; return at[key]; }, next);
          const settled = settle(holder[last], value, false);
          if (settled === undefined) delete holder[last]; else holder[last] = settled;
        });
        write(documentPath, next);
      },
      delete: async () => write(documentPath, undefined),
    };
    return ref;
  };
  const fieldOf = (entry, field) => (field === '__name__' ? entry.id : String(field).split('.').reduce((at, key) => at?.[key], entry.data));
  const plain = (value) => (value instanceof Timestamp ? value.toMillis() : value instanceof Date ? value.getTime() : value?.id && value?.path ? value.id : value);
  const TESTS = {
    '==': (left, right) => left === right,
    '!=': (left, right) => left !== undefined && left !== right,
    '<': (left, right) => left < right,
    '<=': (left, right) => left <= right,
    '>': (left, right) => left > right,
    '>=': (left, right) => left >= right,
    in: (left, right) => right.includes(left),
    'array-contains': (left, right) => Array.isArray(left) && left.includes(right),
  };
  const collection = (collectionPath, steps = []) => {
    const add = (kind, ...values) => collection(collectionPath, [...steps, { kind, values }]);
    const found = () => {
      let entries;
      if (collectionPath === QUESTION_BANK) entries = [...bank].map(([id, data]) => ({ id, path: `${QUESTION_BANK}/${id}`, data }));
      else {
        entries = school.paths(`${collectionPath}/`).filter((key) => !key.slice(collectionPath.length + 1).includes('/'))
          .map((key) => ({ id: key.split('/').pop(), path: key, data: read(key) }));
      }
      entries.sort((left, right) => (left.id < right.id ? -1 : 1));
      const order = steps.find((step) => step.kind === 'orderBy')?.values || ['__name__'];
      const at = (entry) => plain(fieldOf(entry, order[0]));
      if (order[0] !== '__name__') entries = entries.filter((entry) => at(entry) !== undefined).sort((left, right) => (at(left) < at(right) ? -1 : at(left) > at(right) ? 1 : 0));
      if (order[1] === 'desc') entries.reverse();
      steps.forEach(({ kind, values: [first, op, value] }) => {
        if (kind === 'where') {
          if (!TESTS[op]) throw new Error(`The preview's database has no "${op}" filter.`);
          entries = entries.filter((entry) => TESTS[op](plain(fieldOf(entry, first)), plain(value)));
        } else if (kind === 'startAt') entries = entries.filter((entry) => at(entry) >= plain(first));
        else if (kind === 'startAfter') entries = entries.filter((entry) => at(entry) > plain(first));
        else if (kind === 'endBefore') entries = entries.filter((entry) => at(entry) < plain(first));
      });
      const from = steps.findLast((step) => step.kind === 'offset')?.values[0] || 0;
      const limit = steps.findLast((step) => step.kind === 'limit')?.values[0] ?? entries.length;
      return entries.slice(from, from + limit);
    };
    const query = {
      path: collectionPath,
      id: collectionPath.split('/').pop(),
      get parent() { return document(collectionPath.split('/').slice(0, -1).join('/')); },
      doc: (id = window.crypto.randomUUID().replaceAll('-', '').slice(0, 20)) => document(`${collectionPath}/${id}`),
      count: () => ({ get: async () => { const count = found().length; return { data: () => ({ count }) }; } }),
      get: async () => {
        const answers = found().map((entry) => snapshot(document(entry.path)));
        return { docs: answers, empty: !answers.length, size: answers.length, forEach: (run) => answers.forEach(run) };
      },
    };
    ['where', 'orderBy', 'limit', 'startAt', 'startAfter', 'endBefore', 'offset', 'select'].forEach((kind) => { query[kind] = (...values) => add(kind, ...values); });
    return query;
  };
  const batch = () => {
    const steps = [];
    const queue = (name) => (ref, ...values) => { steps.push(() => ref[name](...values)); return self; };
    const self = {
      set: queue('set'), update: queue('update'), delete: queue('delete'), create: queue('create'),
      commit: async () => { for (const step of steps) await step(); }, // eslint-disable-line no-await-in-loop
    };
    return self;
  };
  const getAll = async (...refs) => refs.filter((ref) => ref?.path).map(snapshot);
  const db = {
    collection: (name) => collection(name),
    doc: (documentPath) => document(documentPath),
    batch,
    getAll,
    runTransaction: async (run) => {
      const held = batch();
      const answer = await run(Object.assign(held, { get: (ref) => ref.get(), getAll }));
      await held.commit();
      return answer;
    },
    recursiveDelete: async (ref) => {
      save([...school.paths(`${ref.path}/`), ref.path].map((key) => [key, undefined]));
    },
  };
  return db;
};

let current = null;
export const useDatabase = (db) => { current = db; };
export const getFirestore = () => current;
export const getAuth = () => { throw new Error('The preview has no sign-in service.'); };
export const onCall = (...given) => given.at(-1);
export const onSchedule = (...given) => given.at(-1);
const quiet = () => {};
export const debug = quiet;
export const info = quiet;
export const log = quiet;
export const warn = quiet;
export const error = (...line) => console.error('Live Challenge:', ...line);
