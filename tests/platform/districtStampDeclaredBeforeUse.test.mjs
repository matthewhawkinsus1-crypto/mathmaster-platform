// A STAMP IS ASKED FOR BEFORE IT IS USED.
//
// Wiring the backend's writers to the district stamp put a line like
//   const stamp = await districtStampFor(request.auth);
// into every function that creates or sets a record. In two functions that
// line landed BELOW the first write that uses it: saving a class
// (accountsFunctions.js saveClass) and creating a Live Challenge room
// (liveChallengeFunctions.js createLiveChallenge). JavaScript refuses a
// `const` used before its line runs, so both threw "Cannot access ... before
// initialization" on every call. Neither was on main; both were found on
// 2026-12-10, the second by running the function, before the branch was
// released. The stamping tests read the code as text and could not see it.
//
// Held here two ways:
//   - by reading: in every backend file, inside each top-level declaration, a
//     stamp asked for with const or let is not called on any earlier line;
//   - by running: saving a new class and an existing one, as written.

import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';
import { FakeFirestore, fakeAdminAuth, runServerCallable, teacherRequest } from './helpers/serverCallableHarness.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const backendFiles = () => ['functions', 'functions/lib', 'functions/shared'].flatMap((directory) => readdirSync(path.join(repoRoot, directory))
  .filter((name) => /\.(?:js|mjs|cjs)$/.test(name)).map((name) => `${directory}/${name}`));

const TOP_LEVEL = /^(?:exports\.|module\.exports|export |async function |function |const \w+ = |let \w+ = )/;
const ASKED = /\b(?:const|let)\s+(\w+)\s*=\s*(?:await\s+)?(?:districtStampFor|districtStamper)\(/;

/** Every place a stamp is called on a line above the line that asks for it, inside one top-level declaration. */
export const stampUsedBeforeAsked = (code) => {
  const lines = code.split('\n');
  const starts = lines.map((line, index) => (TOP_LEVEL.test(line) ? index : -1)).filter((index) => index >= 0);
  const found = [];
  starts.forEach((start, position) => {
    const end = starts[position + 1] ?? lines.length;
    for (let asked = start; asked < end; asked += 1) {
      const name = lines[asked].match(ASKED)?.[1];
      if (!name) continue;
      const call = new RegExp(`\\b${name}\\(`);
      const declared = new RegExp(`\\b(?:const|let|var)\\s+${name}\\b|[(,]\\s*${name}\\s*[,)=]`);
      // A handler that is handed its stamp as a parameter, or asks for it earlier too, is not this defect.
      let alreadyThere = false;
      for (let line = start; line < asked; line += 1) {
        if (declared.test(lines[line])) alreadyThere = true;
        else if (!alreadyThere && call.test(lines[line])) found.push({ name, usedAt: line + 1, askedAt: asked + 1 });
      }
    }
  });
  return found;
};

test('the detector sees a stamp used above the line that asks for it, and not one used below', () => {
  const broken = 'exports.save = onCall(async (request) => {\n  await ref.set(stamp(ref, record));\n  const stamp = await districtStampFor(request.auth);\n});\n';
  assert.deepEqual(stampUsedBeforeAsked(broken), [{ name: 'stamp', usedAt: 2, askedAt: 3 }]);
  const fine = 'exports.save = onCall(async (request) => {\n  const stamp = await districtStampFor(request.auth);\n  await ref.set(stamp(ref, record));\n});\n';
  assert.deepEqual(stampUsedBeforeAsked(fine), []);
  // Another function's stamp above this one's is not this one's.
  const neighbours = `${fine}exports.other = onCall(async (request) => {\n  const stamp = await districtStampFor(request.auth);\n  await ref.set(stamp(ref, record));\n});\n`;
  assert.deepEqual(stampUsedBeforeAsked(neighbours), []);
  // A helper handed the stamp as a parameter, which also asks for a fallback later, is not flagged.
  const handed = 'async function write(db, stamp) {\n  await ref.set(stamp(ref, record));\n}\n';
  assert.deepEqual(stampUsedBeforeAsked(handed), []);
  const otherName = 'exports.make = onCall(async (request) => {\n  batch.set(ref, districtStamp(ref, record));\n  const districtStamp = await districtStampFor(request.auth);\n});\n';
  assert.deepEqual(stampUsedBeforeAsked(otherName).map((entry) => entry.name), ['districtStamp']);
});

test('no backend function calls its stamp above the line that asks for it', () => {
  const files = backendFiles();
  assert.ok(files.length > 150, 'the backend was read');
  const asking = files.filter((file) => ASKED.test(executableSource(readFileSync(path.join(repoRoot, file), 'utf8'))));
  assert.ok(asking.length >= 20 && asking.includes('functions/accountsFunctions.js') && asking.includes('functions/liveChallengeFunctions.js'), `files that ask for a stamp: ${asking.length}`);
  const problems = files.flatMap((file) => stampUsedBeforeAsked(executableSource(readFileSync(path.join(repoRoot, file), 'utf8')))
    .map((entry) => `${file}:${entry.usedAt} calls ${entry.name}() before it is asked for at line ${entry.askedAt}`));
  assert.deepEqual(problems, []);
});

const TEACHER = 'teacher.rivera@school.example';
const school = () => new FakeFirestore({
  teacherDirectory: { [TEACHER]: { email: TEACHER, active: true } },
  classes: { 'class-1': { name: 'Algebra 1', period: 'Period 2', teacherOfRecord: TEACHER, status: 'active' } },
  grades: { S1: { firstName: 'Ada', classId: 'class-1', classPeriod: 'Period 2', assignedTeacherEmail: TEACHER, status: 'active' } },
});
const asAdmin = (data) => teacherRequest(ROOT_ADMIN_EMAIL, data, { rootAdmin: true });

test('saving a class runs: a new class is created and an existing one is changed', async () => {
  const db = school();
  const created = await runServerCallable('saveClass', { db, auth: fakeAdminAuth(), request: asAdmin({ name: 'Geometry', period: 'Period 4', teacherOfRecord: TEACHER }) });
  const newId = created?.classId ?? created?.id ?? created?.class?.id;
  assert.ok(newId, `the answer names the new class: ${JSON.stringify(created)}`);
  assert.equal(db.data('classes', newId).name, 'Geometry');

  await runServerCallable('saveClass', { db, auth: fakeAdminAuth(), request: asAdmin({ classId: 'class-1', name: 'Algebra 1', period: 'Period 5', teacherOfRecord: TEACHER }) });
  assert.equal(db.data('classes', 'class-1').period, 'Period 5');
  // The change reaches the students of the class in the same call.
  assert.equal(db.data('grades', 'S1').classPeriod, 'Period 5');
});
