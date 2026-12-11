/*
 * A PRELOAD FOR scripts/check-wrapper-blind-text-contracts.mjs: never imported
 * by the platform or by a test.
 *
 * Every text search a test runs (indexOf, lastIndexOf, includes, and every
 * regex: match, matchAll, test, replace, search all go through exec) on text
 * that carries the district request wrapper (functions/lib/districtRequest.js)
 * is run again on the same text with the wrapper taken out
 * (districtRequestRanges, the helper text contracts read the backend through),
 * positions mapped exactly. A search that lands somewhere else, or finds
 * nothing where it found something, is recorded: a cut that runs on past its
 * function, or a scan that stops seeing a function, because of the wrapper.
 * Searches for the wrapper itself are not compared. A line split of such text
 * is recorded too, for reading.
 */
import { appendFileSync } from 'node:fs';
import { districtRequestRanges } from '../../tests/platform/helpers/functionsBackendSource.mjs';

const OUT = process.env.WRAP_PROBE_OUT;
const S = String.prototype; const R = RegExp.prototype;
const o = { indexOf: S.indexOf, lastIndexOf: S.lastIndexOf, includes: S.includes, split: S.split, exec: R.exec, slice: S.slice };
const call = (fn, self, ...args) => Reflect.apply(fn, self, args);
const WRAPPER = /with(?:Caller|Record|Each)District|with\(\?:Caller|districtRequest/;
const MARK = ['withCallerDistrict(', 'withRecordDistrict(', 'withEachDistrict('];
let busy = false;
const cache = new Map();
const infoOf = (text) => {
  if (typeof text !== 'string' || text.length < 200) return null;
  if (cache.has(text)) return cache.get(text);
  let info = null;
  if (MARK.some((mark) => call(o.indexOf, text, mark) !== -1)) {
    const ranges = districtRequestRanges(text);
    if (ranges.length) {
      let out = ''; let at = 0;
      for (const [a, b] of ranges) { out += call(o.slice, text, at, a); at = b; }
      out += call(o.slice, text, at);
      const map = (i) => { let removed = 0; for (const [a, b] of ranges) { if (b <= i) removed += b - a; else if (a < i) { removed += i - a; break; } else break; } return i - removed; };
      const inside = (i) => ranges.some(([a, b]) => i >= a && i < b);
      info = { unwrapped: out, map, inside };
    }
  }
  if (cache.size > 50) cache.clear();
  cache.set(text, info);
  return info;
};
const frame = () => {
  const stack = new Error().stack.split('\n').slice(1).map((line) => line.trim()).filter((line) => !line.includes('wrapperBlindSearchProbe.mjs'));
  return stack.find((line) => /tests\/(platform|tools)\//.test(line) && !/helpers\/(functionsBackendSource|wrappedFunctions)/.test(line)) || stack[0];
};
const record = (kind, needle, detail) => {
  if (!OUT) return;
  // The helper's own searches (it finds the wrapper to take it out) are proven by
  // tests/platform/districtRequestTextContracts.test.mjs, not here.
  if (/helpers\/functionsBackendSource\.mjs/.test(new Error().stack)) return;
  appendFileSync(OUT, `${JSON.stringify({ file: process.argv[1], kind, needle: String(needle).slice(0, 160), at: frame(), detail })}\n`);
};
// WRAP_PROBE_SEEN=1: also record, once per call site, every search of wrapped
// text, disturbed or not (the list of every place a test locates backend code by text).
const SEEN = process.env.WRAP_PROBE_SEEN === '1';
const seenSites = new Set();
const seen = (kind, needle) => {
  if (!SEEN) return;
  const at = frame();
  const key = `${kind}|${at}`;
  if (seenSites.has(key)) return;
  seenSites.add(key);
  record(`seen ${kind}`, needle, null);
};
const guard = (fn) => function patched(...args) {
  const result = Reflect.apply(fn.original, this, args);
  if (busy) return result;
  busy = true;
  try { fn.check(this, args, result); } catch { /* a probe failure never changes the test */ } finally { busy = false; }
  return result;
};
const patch = (proto, name, check) => { const original = proto[name]; const fn = { original, check }; Object.defineProperty(proto, name, { value: guard(fn), writable: true, configurable: true }); };

const searchCheck = (last) => (self, [needle, from], result) => {
  const text = String(self); const info = infoOf(text);
  if (!info || typeof needle !== 'string' || WRAPPER.test(needle)) return;
  seen(last ? 'lastIndexOf' : 'indexOf', needle);
  const start = from === undefined ? (last ? Infinity : 0) : Number(from);
  const mapped = Number.isFinite(start) ? info.map(Math.max(0, start)) : Infinity;
  const again = call(last ? o.lastIndexOf : o.indexOf, info.unwrapped, needle, mapped);
  const ok = result === -1 ? again === -1 : (!info.inside(result) && info.map(result) === again);
  if (!ok) record(last ? 'lastIndexOf' : 'indexOf', needle, { wrapped: result, unwrapped: again, context: call(o.slice, text, Math.max(0, result - 60), result + 80) });
};
patch(S, 'indexOf', searchCheck(false));
patch(S, 'lastIndexOf', searchCheck(true));
patch(S, 'includes', (self, [needle], result) => {
  const info = infoOf(String(self));
  if (!info || typeof needle !== 'string' || WRAPPER.test(needle)) return;
  seen('includes', needle);
  const again = call(o.includes, info.unwrapped, needle);
  if (again !== result) record('includes', needle, { wrapped: result, unwrapped: again });
});
patch(R, 'exec', function check(self, [input], result) {
  const text = String(input); const info = infoOf(text);
  if (!info || WRAPPER.test(self.source)) return;
  seen('regex', `/${self.source}/${self.flags}`);
  const clone = new RegExp(self.source, self.flags);
  // Where this run started: lastIndex before it, for a global or sticky regex (recorded below).
  let from = 0;
  if (self.global || self.sticky) from = self.__probeFrom ?? 0;
  clone.lastIndex = info.map(from);
  const again = call(o.exec, clone, info.unwrapped);
  const same = result === null ? again === null
    : again !== null && !info.inside(result.index) && info.map(result.index) === again.index && info.map(result.index + result[0].length) === again.index + again[0].length;
  if (!same) record('regex', `/${self.source}/${self.flags}`, { wrapped: result ? [result.index, result[0].slice(0, 120)] : null, unwrapped: again ? [again.index, again[0].slice(0, 120)] : null });
});
// exec's own start for g/y: wrap again to capture lastIndex before the call.
{
  const inner = R.exec;
  Object.defineProperty(R, 'exec', {
    value: function exec(input) {
      try { Object.defineProperty(this, '__probeFrom', { value: this.lastIndex, writable: true, configurable: true, enumerable: false }); } catch { /* a frozen regex */ }
      return Reflect.apply(inner, this, [input]);
    },
    writable: true,
    configurable: true,
  });
}
patch(S, 'split', (self, [separator], result) => {
  const info = infoOf(String(self));
  if (!info || separator !== '\n') return;
  seen('split-lines', '\\n');
  const again = call(o.split, info.unwrapped, '\n');
  // Lines that differ only by the wrapper are expected; a line scan is flagged for reading.
  if (again.length !== result.length || again.some((line, i) => line !== result[i])) record('split-lines', '\\n', { lines: result.length });
});
