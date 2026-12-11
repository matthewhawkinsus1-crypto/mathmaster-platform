// A STAMP IS GIVEN THE RECORD THAT IS WRITTEN
//
// Two writes in functions/gradingFunctions.js used to mint a new id twice:
// `transaction.set(x.doc(), stamp(x.doc(), record))`. The set wrote one new
// record and the stamp was told about another that is never written. Today the
// stamp reads only where a place is (its collection, and whether it is a
// top-level one), so nothing written changed; but any check of the record
// itself (piece 4's `{ stored }`) would look at the wrong one. Each now names
// one reference, used for both. (docs/plans/2026-12-11-callers-district-design.md,
// piece 4, the 4b survey.)
//
// The same survey found stamps on a set without a merge that were handed a
// collection's name where the write has the record's reference. The stamp
// answers the same either way today; a check of the record itself needs the
// reference. Each is now handed the set's own reference, written out again in
// the stamp: every one is a fixed id, so it names the same record, and the
// write's text that other contracts read stays as it was.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FIELD, stampDistrict, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { enclosingDeclaration, executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const files = () => {
  const found = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(c?js|mjs)$/.test(entry.name)) found.push(full);
    }
  };
  walk(path.join(repoRoot, 'functions'));
  return found;
};

/** The first argument of the call whose text starts just after its opening parenthesis. */
const firstArgument = (code, open) => {
  let depth = 0;
  for (let index = open; index < code.length; index += 1) {
    const char = code[index];
    if (char === '"' || char === "'" || char === '`') {
      for (index += 1; index < code.length && code[index] !== char; index += 1) if (code[index] === '\\') index += 1;
    } else if ('([{'.includes(char)) depth += 1;
    else if (')]}'.includes(char)) {
      if (depth === 0) return code.slice(open, index);
      depth -= 1;
    } else if (char === ',' && depth === 0) return code.slice(open, index);
  }
  return code.slice(open);
};

/** Every stamp whose place is a reference minted inside the call (`.doc()` with no id): { file, place }. */
export const stampsOnAFreshId = (sources) => {
  const found = [];
  for (const [file, code] of Object.entries(sources)) {
    for (const match of code.matchAll(/\b(?:stamp|districtStamp|memberStamp)\s*\(/g)) {
      const place = firstArgument(code, match.index + match[0].length);
      if (/\.doc\(\s*\)/.test(place)) found.push({ file, place: place.replace(/\s+/g, ' ').trim() });
    }
  }
  return found;
};

test('no stamp is handed a reference it mints itself: the stamp and the write name one record', () => {
  const sources = Object.fromEntries(files().map((file) => [path.relative(repoRoot, file), executableSource(fs.readFileSync(file, 'utf8'))]));
  assert.deepEqual(stampsOnAFreshId(sources), []);
});

test('the scan finds a stamp on a freshly minted id, and passes one that is handed the written reference', () => {
  assert.deepEqual(stampsOnAFreshId({
    'made-up.js': [
      'transaction.set(ref.doc(), stamp(ref.doc(), { a: 1 }));',
      'const one = ref.doc(); transaction.set(one, stamp(one, { a: 1 }));',
      'transaction.set(ref.doc("fixed"), stamp(ref.doc("fixed"), { a: 1 }));',
      'batch.set(x, districtStamp(db.collection("c").doc(), { a: 1 }));',
    ].join('\n'),
  }), [
    { file: 'made-up.js', place: 'ref.doc()' },
    { file: 'made-up.js', place: 'db.collection("c").doc()' },
  ]);
});

test('the two grading writes name one reference for the set and the stamp', () => {
  const grading = executableSource(fs.readFileSync(path.join(repoRoot, 'functions/gradingFunctions.js'), 'utf8'));
  const callable = (name) => {
    const start = grading.indexOf(`exports.${name} = onCall`);
    assert.ok(start >= 0, name);
    // Only this function: the statement that declares it, and nothing after it.
    const own = enclosingDeclaration(grading, start);
    assert.ok(own, `${name} is one statement`);
    return grading.slice(own.start, own.end);
  };
  assert.match(callable('resolveHeldSectionRecovery'), /const auditRef = gradeRef\.collection\("gradeOverrideAudits"\)\.doc\(\);\s*transaction\.set\(auditRef, stamp\(auditRef, \{/);
  assert.match(callable('applyStudentAttendanceExtension'), /const grantRef = grantsRef\.doc\(\);\s*transaction\.set\(grantRef, stamp\(grantRef, \{ \.\.\.grant, grantedAt: FieldValue\.serverTimestamp\(\) \}\)\);/);
});

test('what is written does not depend on which new id the stamp was told about, with stamping off or on', () => {
  const record = { scope: 'sectionRecovery', at: '2026-12-11T00:00:00.000Z' };
  const places = [
    ['grades/s1/gradeOverrideAudits/auto-written', 'grades/s1/gradeOverrideAudits/auto-other'],
    ['grades/s1/attendanceExtensionGrants/auto-written', 'grades/s1/attendanceExtensionGrants/auto-other'],
  ];
  for (const stampNewWrites of [false, true]) {
    const restore = standInDistrictTenancyForTest({ stampNewWrites });
    try {
      for (const [written, other] of places) {
        const onWritten = stampDistrict({ path: written }, record, 'district-a');
        assert.deepEqual(stampDistrict({ path: other }, record, 'district-a'), onWritten);
        // Both are records under a student's grades: the stamp leaves them as they are, on or off.
        assert.equal(onWritten, record);
        assert.equal(DISTRICT_FIELD in onWritten, false);
      }
    } finally {
      restore();
    }
  }
});

/** The `.set(` calls without a merge whose stamp is handed a collection's name (a quoted name, or a NAME constant, dotted or not): { file, place }. */
export const unmergedSetsStampingAName = (sources) => {
  const found = [];
  for (const [file, code] of Object.entries(sources)) {
    for (const match of code.matchAll(/\.set\(/g)) {
      const open = match.index + match[0].length;
      let depth = 1;
      let index = open;
      while (depth > 0 && index < code.length) {
        const char = code[index];
        if (char === '"' || char === "'" || char === '`') {
          for (index += 1; index < code.length && code[index] !== char; index += 1) if (code[index] === '\\') index += 1;
        } else if (char === '(') depth += 1;
        else if (char === ')') depth -= 1;
        index += 1;
      }
      const call = code.slice(match.index, index);
      if (/merge:\s*true|mergeFields:/.test(call)) continue;
      for (const stamp of call.matchAll(/\b(?:stamp|districtStamp|memberStamp)\s*\(/g)) {
        const place = firstArgument(call, stamp.index + stamp[0].length).trim();
        if (/^(?:["'`][^"'`]*["'`]|(?:[A-Za-z_$][\w$]*\.)*[A-Z][A-Z0-9_]*)$/.test(place)) found.push({ file, place });
      }
    }
  }
  return found;
};

test('a stamped set without a merge hands the stamp the reference it writes, not a collection name', () => {
  const sources = Object.fromEntries(files().map((file) => [path.relative(repoRoot, file), executableSource(fs.readFileSync(file, 'utf8'))]));
  assert.deepEqual(unmergedSetsStampingAName(sources), []);
});

test('the name scan finds a quoted name and a NAME constant, dotted or not, and passes a reference and a merge', () => {
  assert.deepEqual(unmergedSetsStampingAName({
    'made-up.js': [
      'transaction.set(db.collection("c").doc(id), stamp("c", { a: 1 }));',
      'batch.set(db.collection(C).doc(id), districtStamp(C, { a: 1 }));',
      'const ref = db.collection(C).doc(id); transaction.set(ref, stamp(ref, { a: 1 }));',
      'transaction.set(db.collection(C).doc(id), stamp(C, { a: 1 }), { merge: true });',
      'transaction.set(db.collection(lib.C_NAME).doc(id), stamp(lib.C_NAME, { a: 1 }, { stored: snap }));',
    ].join('\n'),
  }), [
    { file: 'made-up.js', place: '"c"' },
    { file: 'made-up.js', place: 'C' },
    { file: 'made-up.js', place: 'lib.C_NAME' },
  ]);
});
