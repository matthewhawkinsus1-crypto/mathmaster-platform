// WHAT A REFUSED CALL TOUCHED BEFORE REFUSING: the pinned table agrees with
// the isolation table, names no person, and its doc shows it (no emulator).
//
// The measurement is tests/integration/callableIsolation/ (touchCounter.mjs,
// run by npm run test:callable-isolation:emulator); its pinned table is
// touchedBeforeRefusing.expected.json and its doc
// docs/plans/2026-12-11-touched-before-refusing.md. This holds, without the
// emulators: every driven callable has a row; every call the isolation table
// records as refused is in it, with the same outcome; nothing it names could
// be a person's id or email; and the doc's generated part is the table's.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TOUCH_DOC } from '../../scripts/lib/touchedBeforeRefusingDoc.mjs';
import {
  CALLERS, TOUCH_FILE, audienceOf, kindOf, spliceDoc, touchDocSection, touchFindings, touchRegressions,
} from '../integration/callableIsolation/touchedBeforeRefusing.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const ISOLATION = JSON.parse(read('tests/integration/callableIsolation/callableIsolation.expected.json'));
const TOUCHES = JSON.parse(read(TOUCH_FILE));

test('every driven callable has a row, and every refusal the isolation table records is in it with the same outcome', () => {
  assert.deepEqual(Object.keys(TOUCHES.callables).sort(), Object.keys(ISOLATION.callables).sort());
  const missing = [];
  for (const [name, row] of Object.entries(ISOLATION.callables)) {
    for (const caller of CALLERS.filter((c) => c !== 'signedOut')) {
      const cell = row[caller];
      const touched = TOUCHES.callables[name].refused[caller];
      if (cell.outcome === 'accepted') { if (touched) missing.push(`${name} (${caller}): accepted, yet listed as refused`); continue; }
      if (!touched || touched.outcome !== cell.outcome) missing.push(`${name} (${caller}): ${cell.outcome}, the touch table says ${touched?.outcome ?? 'nothing'}`);
    }
    if (TOUCHES.callables[name].audience !== audienceOf(row)) missing.push(`${name}: for ${audienceOf(row)}, the touch table says ${TOUCHES.callables[name].audience}`);
  }
  assert.deepEqual(missing, []);
});

test('each refused call is counted consistently: its counts are the length of what it names, its kind follows from its audience', () => {
  const wrong = [];
  for (const [name, row] of Object.entries(TOUCHES.callables)) {
    for (const [caller, cell] of Object.entries(row.refused)) {
      if (!/^refused: /.test(cell.outcome)) wrong.push(`${name} (${caller}): ${cell.outcome}`);
      if (cell.kind !== kindOf(caller, row.audience)) wrong.push(`${name} (${caller}): kind ${cell.kind}`);
      if ((cell.reads + cell.writes + cell.auth > 0) !== (cell.touched.length > 0)) wrong.push(`${name} (${caller}): counts and names disagree`);
      if (cell.uncounted) wrong.push(`${name} (${caller}): ${cell.uncounted} requests not counted`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('nothing the table names could be a person\'s id or email: ids are {caller}, {id}, {value} or {other}', () => {
  const names = Object.values(TOUCHES.callables).flatMap((row) => Object.values(row.refused).flatMap((cell) => cell.touched));
  const suspicious = names.filter((name) => /@|\d/.test(name));
  assert.deepEqual(suspicious, []);
  assert.ok(!JSON.stringify(TOUCHES).includes('@'));
});

test('the doc\'s generated part is the pinned table\'s', () => {
  const doc = read(TOUCH_DOC);
  assert.equal(doc, spliceDoc(doc, touchDocSection(TOUCHES)), `${TOUCH_DOC} is not the table's: regenerate it (node scripts/generate-callable-isolation.mjs --write, in the emulators)`);
});

test('the "no row gets worse" check fails on a row made worse, and not on one made better', () => {
  const [name, row] = Object.entries(TOUCHES.callables).find(([, r]) => Object.keys(r.refused).length);
  const [caller, cell] = Object.entries(row.refused)[0];
  const withCell = (changed) => ({ callables: { ...TOUCHES.callables, [name]: { ...row, refused: { ...row.refused, [caller]: changed } } } });
  assert.deepEqual(touchRegressions(TOUCHES, TOUCHES), []);
  assert.equal(touchRegressions(TOUCHES, withCell({ ...cell, reads: cell.reads + 1 })).length, 1);
  assert.equal(touchRegressions(TOUCHES, withCell({ ...cell, writes: cell.writes + 1 })).length, 1);
  assert.equal(touchRegressions(TOUCHES, withCell({ ...cell, auth: cell.auth + 1 })).length, 1);
  assert.equal(touchRegressions(TOUCHES, withCell({ ...cell, touched: [...cell.touched, 'get somewhereNew/{id}'] })).length, 1);
  assert.deepEqual(touchRegressions(TOUCHES, withCell({ ...cell, reads: 0, writes: 0, auth: 0, touched: [] })), []);
  // A refusal the table does not have, that touched something.
  const unpinned = { callables: { ...TOUCHES.callables, [name]: { ...row, refused: { [caller]: cell } } } };
  const fresh = { reads: 1, writes: 0, auth: 0, touched: ['get somewhere/{id}'], outcome: 'refused: permission-denied', kind: 'role' };
  const other = CALLERS.find((c) => c !== caller);
  assert.equal(touchRegressions(unpinned, { callables: { [name]: { ...row, refused: { [caller]: cell, [other]: fresh } } } }).length, 1);
});

test('the findings sort a refusal that wrote, or read another\'s record, above one that read only the caller\'s own', () => {
  const table = {
    callables: {
      onlyOwn: { module: 'm.js', audience: 'teacher', refused: { student: { outcome: 'refused: permission-denied', kind: 'role', reads: 1, writes: 0, auth: 1, touched: ['auth getUser {caller}', 'get users/{caller}'] } } },
      readsOther: { module: 'm.js', audience: 'teacher', refused: { student: { outcome: 'refused: permission-denied', kind: 'role', reads: 2, writes: 0, auth: 0, touched: ['get classes/{id}'] } } },
      writes: { module: 'm.js', audience: 'administrator', refused: { teacher: { outcome: 'refused: permission-denied', kind: 'role', reads: 0, writes: 1, auth: 0, touched: ['write audit/{id}'] } } },
      relationship: { module: 'm.js', audience: 'teacher', refused: { teacher: { outcome: 'refused: permission-denied', kind: 'relationship', reads: 3, writes: 0, auth: 0, touched: ['get grades/{id}'] } } },
    },
  };
  const { ownRecord, other, relationship, worst } = touchFindings(table);
  assert.deepEqual(ownRecord.map((e) => e.name), ['onlyOwn']);
  assert.deepEqual(other.map((e) => e.name).sort(), ['readsOther', 'writes']);
  assert.deepEqual(relationship.map((e) => e.name), ['relationship']);
  assert.deepEqual(worst.map((e) => e.name), ['writes', 'readsOther']);
});
