/*
 * WHAT A CALL TOUCHED: every database request and every Auth call the hosted
 * functions made while one call ran, counted where they leave this process
 * for the emulators. TEST ONLY: attached by the callable isolation harness to
 * the libraries the functions load (functions/node_modules); nothing under
 * functions/ loads it or changes.
 *
 * Where it counts, and why there and not by the district guard's counting
 * mode (functions/lib/districtGuard.js): the guard counts inside a request the
 * request wrapper opens, and it is built to see district records. It cannot
 * answer this question: a signed-out caller's request has no district, so the
 * guard counts its reads as "noDistrict" without saying what they were; a
 * read of a place that is not a district's (the role directory, the platform's
 * settings) is counted as "notADistricts" without its name; the callables not
 * yet wrapped count nothing per request; and it does not see Auth at all.
 * So this counts one step further out, at the database client's single funnel
 * to the emulator: Firestore.prototype.request and requestStream
 * (@google-cloud/firestore, which firebase-admin re-exports), which every
 * document read, query, count, transaction and commit goes through, and at the
 * admin Auth methods (BaseAuth.prototype, which getAuth()'s Auth inherits).
 * That is the emulator boundary, measured from the caller's side: what the
 * function asked the emulator for, whatever wrapper it is or is not in.
 *
 * Counted:
 *   reads   one per document asked for by id (a get, a getAll's each
 *           document, a transaction's get), one per query, count, listing
 *           of documents or of collections;
 *   writes  one per document written in a commit or batch write (a set,
 *           update, create, delete; a field transform on its own counts one);
 *   auth    one per admin Auth call (getUser, getUserByEmail,
 *           setCustomUserClaims, createUser, ...), named with whose
 *           account it asked for: `{caller}` or `{other}`. verifyIdToken and
 *           verifySessionCookie are left out, with every Auth call they
 *           make: the callable protocol itself verifies the caller's token
 *           before any handler runs (against the emulator that check also
 *           looks the account up with getUser; in production only when
 *           revocation is checked), and no function calls them
 *           (functions/ has no verifyIdToken).
 * Each is also named, as a path with ids replaced: `{caller}` where the id is
 * the caller's own (their uid, email or student id), `{id}` otherwise, so no
 * id or email is ever kept. A query is named by its collection and filters,
 * with each value `{caller}` or `{value}`.
 *
 * A made-up id is `{id}` whatever its letters. Every id the functions' database
 * library makes up (CollectionReference.prototype.doc() with no path: a new
 * room, a new attempt) is noted for the rest of the process, so a later call
 * that reads it names it `{id}`. Before this, a made-up id was told from a
 * fixed one by its shape alone, and about 2 in 10,000 made-up ids (20 letters
 * and digits, no digit, a lower-case start, each capital followed by a
 * lower-case letter) look like a fixed camelCase id: one was kept by name
 * (liveChallengeRooms/spoPryqVxhhxahmEtqKs) and the run failed by chance. A
 * fixed id (settings/gradingPeriods) is never made up, so it is still kept by
 * name.
 *
 * One call at a time: the harness calls serially, and only what happens
 * between start() and stop() is kept.
 */
import { createRequire } from 'node:module';

const DOCUMENTS_PREFIX = /^projects\/[^/]+\/databases\/[^/]+\/documents\/?/;
const NOT_AUTH_CALLS = new Set(['constructor', 'verifyIdToken', 'verifySessionCookie', '_verifyAuthBlockingToken', 'verifyDecodedJWTNotRevokedOrDisabled']);
const READ_METHODS = new Set(['batchGetDocuments', 'runQuery', 'runAggregationQuery', 'listDocuments', 'listCollectionIds', 'partitionQueryStream', 'listen']);
const WRITE_METHODS = new Set(['commit', 'batchWrite']);

let window = null;
// Every id the functions' database library made up in this process, lower-cased (see above).
const madeUp = new Set();

/**
 * A word that is safe to keep in a name: a fixed document id written in camelCase (settings/gradingPeriods), never
 * an id or email of a person. A generated id (20 letters and digits, mixed case) is almost never camelCase; the
 * few that are (about 2 in 10,000) are known by having been made up (madeUp), not by their shape.
 */
const plainWord = (segment) => /^[a-z]+(?:[A-Z][a-z]+)*$/.test(segment) && segment.length <= 48;

const nameOf = (segment, index) => {
  if (index % 2 === 0) return segment; // a collection
  const value = String(segment).toLowerCase();
  if (window.caller.has(value)) return '{caller}';
  if (window.others.has(value) || madeUp.has(value) || !plainWord(segment)) return '{id}';
  return segment;
};
const pathName = (resourceName) => String(resourceName ?? '').replace(DOCUMENTS_PREFIX, '').split('/').filter(Boolean).map(nameOf).join('/');

const valueName = (value) => {
  if (!value || typeof value !== 'object') return '{value}';
  if (typeof value.stringValue === 'string') return window.caller.has(value.stringValue.toLowerCase()) ? '{caller}' : '{value}';
  if (value.arrayValue) return `[${(value.arrayValue.values ?? []).map(valueName).join(',')}]`;
  return '{value}';
};
const filterNames = (filter) => {
  if (!filter) return [];
  if (filter.compositeFilter) return (filter.compositeFilter.filters ?? []).flatMap(filterNames);
  if (filter.fieldFilter) return [`${filter.fieldFilter.field?.fieldPath} ${filter.fieldFilter.op} ${valueName(filter.fieldFilter.value)}`];
  if (filter.unaryFilter) return [`${filter.unaryFilter.field?.fieldPath} ${filter.unaryFilter.op}`];
  return [];
};
const queryName = (parent, query, kind) => {
  const from = query?.from?.[0] ?? {};
  const base = pathName(parent);
  const collection = from.allDescendants ? `*/${from.collectionId}` : [base, from.collectionId].filter(Boolean).join('/');
  const filters = filterNames(query?.where);
  return `${kind} ${collection}${filters.length ? ` where ${filters.join(' and ')}` : ''}`;
};

// Whose account an Auth call names: the caller's own, or someone else's (a uid, an email, or a list of them).
const authSubject = (first) => {
  const values = (Array.isArray(first) ? first : [first]).flatMap((v) => (v && typeof v === 'object' ? Object.values(v) : [v])).filter((v) => typeof v === 'string');
  if (!values.length) return '';
  return values.every((v) => window.caller.has(v.toLowerCase())) ? ' {caller}' : ' {other}';
};

const note = (kind, name) => {
  window[kind] += 1;
  window.names[kind].push(name);
};

/** What one database request asks for, counted into the open window. */
const observeRequest = (methodName, request) => {
  if (!window) return;
  try {
    if (methodName === 'batchGetDocuments') (request?.documents ?? []).forEach((name) => note('reads', `get ${pathName(name)}`));
    else if (methodName === 'runQuery') note('reads', queryName(request?.parent, request?.structuredQuery, 'query'));
    else if (methodName === 'runAggregationQuery') note('reads', queryName(request?.parent, request?.structuredAggregationQuery?.structuredQuery, 'count'));
    else if (methodName === 'listDocuments') note('reads', `list ${[pathName(request?.parent), request?.collectionId].filter(Boolean).join('/')}`);
    else if (methodName === 'listCollectionIds') note('reads', `list collections of ${pathName(request?.parent) || '(root)'}`);
    else if (READ_METHODS.has(methodName)) note('reads', methodName);
    else if (WRITE_METHODS.has(methodName)) {
      (request?.writes ?? []).forEach((write) => {
        const target = write.update?.name ?? write.delete ?? write.transform?.document;
        const kind = write.delete ? 'delete' : write.transform && !write.update ? 'transform' : 'write';
        note('writes', `${kind} ${pathName(target)}`);
      });
    }
  } catch {
    window.uncounted += 1;
  }
};

/**
 * Attach to the functions' own copies of the libraries. `repo` is the
 * repository root. Once per process; a second call changes nothing.
 */
let installed = false;
export const installTouchCounter = (repo) => {
  if (installed) return;
  installed = true;
  const requireFromFunctions = createRequire(`${repo}/functions/package.json`);
  const { Firestore, CollectionReference } = requireFromFunctions('firebase-admin/firestore');
  const { BaseAuth } = requireFromFunctions('firebase-admin/auth');
  const makeUp = CollectionReference?.prototype?.doc;
  if (typeof makeUp !== 'function') throw new Error('The database library has no CollectionReference.prototype.doc: the touch counter cannot note made-up ids.');
  CollectionReference.prototype.doc = function notedDoc(...args) {
    const reference = makeUp.apply(this, args);
    if (args[0] === undefined) madeUp.add(String(reference.id).toLowerCase());
    return reference;
  };
  for (const method of ['request', 'requestStream']) {
    const original = Firestore.prototype[method];
    if (typeof original !== 'function') throw new Error(`The database library has no Firestore.prototype.${method}: the touch counter cannot attach.`);
    Firestore.prototype[method] = function countedRequest(methodName, ...rest) {
      observeRequest(methodName, method === 'request' ? rest[0] : rest[1]);
      return original.call(this, methodName, ...rest);
    };
  }
  for (const method of Object.getOwnPropertyNames(BaseAuth.prototype)) {
    const descriptor = Object.getOwnPropertyDescriptor(BaseAuth.prototype, method);
    if (method === 'constructor' || typeof descriptor?.value !== 'function') continue;
    const original = descriptor.value;
    // A token check is not counted, nor what it calls: against the emulator, verifyIdToken also looks the
    // account up (getUser, to see it is not disabled), as production does only when asked to check revocation.
    const counted = !NOT_AUTH_CALLS.has(method);
    BaseAuth.prototype[method] = function countedAuthCall(...args) {
      if (counted && window && window.authDepth === 0) note('auth', `${method}${authSubject(args[0])}`);
      if (!window) return original.apply(this, args);
      window.authDepth += 1;
      const leave = () => { if (window) window.authDepth -= 1; };
      try {
        const result = original.apply(this, args);
        if (result && typeof result.then === 'function') return result.finally(leave);
        leave();
        return result;
      } catch (error) {
        leave();
        throw error;
      }
    };
  }
};

/**
 * Count what happens until stop(). `caller` are the caller's own ids (uid,
 * email, student id); `others` every other person's or record's id the
 * harness knows, never kept in a name.
 */
export const startCounting = ({ caller = [], others = [] } = {}) => {
  if (window) throw new Error('The touch counter is already counting: calls are measured one at a time.');
  const lower = (values) => new Set(values.filter((v) => typeof v === 'string' && v !== '').map((v) => v.toLowerCase()));
  window = { caller: lower(caller), others: lower(others), reads: 0, writes: 0, auth: 0, uncounted: 0, authDepth: 0, names: { reads: [], writes: [], auth: [] } };
};

/** Stop counting, after letting anything the call left running reach the emulator. */
export const stopCounting = async () => {
  await new Promise((resolve) => { setTimeout(resolve, 15); });
  const counted = window;
  window = null;
  if (!counted) throw new Error('The touch counter was not counting.');
  const distinct = (list) => [...new Set(list)].sort();
  return {
    reads: counted.reads,
    writes: counted.writes,
    auth: counted.auth,
    ...(counted.uncounted ? { uncounted: counted.uncounted } : {}),
    touched: distinct([...counted.names.reads, ...counted.names.writes, ...counted.names.auth.map((m) => `auth ${m}`)]),
  };
};
