// The real Firestore SDK, with getDocs and onSnapshot observed (what was asked, what came back).
// Every other export is the SDK's own. Nothing is changed in what src/ sends.
import { getDocs as realGetDocs, onSnapshot as realOnSnapshot } from 'firebase/firestore';
export * from 'firebase/firestore';

const log = (globalThis.__r4log = globalThis.__r4log || []);
const now = () => Math.round(performance.now());
const val = (v) => {
  if (!v || typeof v !== 'object') return v;
  if ('stringValue' in v) return v.stringValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('booleanValue' in v) return v.booleanValue;
  return JSON.stringify(v);
};
export const describe = (target) => {
  try {
    if (target?.type === 'document') return `doc ${target.path}`;
    if (target?.type === 'collection') return `list ${target.path}`;
    if (target?.type === 'query') {
      const q = target._query;
      const filters = (q.filters || []).flatMap((f) => (f.filters ? f.filters : [f]))
        .map((f) => `${f.field.canonicalString()} ${f.op} ${JSON.stringify(val(f.value))}`);
      return `list ${q.path.canonicalString()}${q.collectionGroup ? ` (group ${q.collectionGroup})` : ''}${filters.length ? ` where ${filters.join(' & ')}` : ''}`;
    }
  } catch (e) { return `? ${String(e)}`; }
  return `? ${String(target)}`;
};
const ids = (snap) => (snap.docs ? snap.docs.map((d) => d.id).sort() : (snap.exists() ? [snap.id] : []));
const stack = () => (new Error().stack || '').split('\n').slice(3, 6).map((s) => s.trim()).join(' | ');

export async function getDocs(target) {
  const entry = { kind: 'getDocs', what: describe(target), at: now(), from: stack() };
  log.push(entry);
  try { const snap = await realGetDocs(target); entry.ids = ids(snap); entry.doneAt = now(); entry.fromCache = snap.metadata?.fromCache; return snap; } catch (e) { entry.error = e?.code || String(e); throw e; }
}
export function onSnapshot(target, ...args) {
  const entry = { kind: 'listen', what: describe(target), at: now(), from: stack(), snapshots: [] };
  log.push(entry);
  const wrapNext = (fn) => (snap) => { entry.snapshots.push({ at: now(), ids: ids(snap), fromCache: snap.metadata?.fromCache }); return fn && fn(snap); };
  const wrapErr = (fn) => (e) => { entry.error = e?.code || String(e); return fn && fn(e); };
  let i = 0;
  const out = [];
  if (args[0] && typeof args[0] === 'object' && !('next' in args[0]) && !('error' in args[0])) { out.push(args[0]); i = 1; }
  if (args[i] && typeof args[i] === 'object') { const o = args[i]; out.push({ ...o, next: wrapNext(o.next?.bind(o)), error: wrapErr(o.error?.bind(o)) }); }
  else { out.push(wrapNext(args[i]), wrapErr(args[i + 1]), args[i + 2]); }
  return realOnSnapshot(target, ...out);
}
