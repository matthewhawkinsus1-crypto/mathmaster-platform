// A SIGN-IN THAT NAMES A DISTRICT THE PLATFORM NEVER ISSUED IS REFUSED BEFORE ANYTHING IS WRITTEN
// (the lead, 2026-12-19; found by the readiness lane cutting R2).
//
// With requestDistrictFromAccount on (R2), the stamp refuses such a caller on the first record it
// stamps. Three callables wrote first and were refused after, or answered "internal":
//   manageAssignmentLifecycle (archive): the assignment was archived, then the clock hold refused.
//   managePlatformHealthReporting (set): the setting changed, then the audit line was refused: no line.
//   migrateStudentAssignmentOverrides (backfill): answered "internal" instead of a permission refusal.
// Each now refuses first, after its own role check, with the district refusal's own words and no
// write. Switch off (as before R2, which ships it on): the three answer an unissued district exactly as
// before (the pinned tables of districtWrapped*.test.mjs hold every other cell). A known district is untouched.

import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';

import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, TEACHER, dumpStore, modulesOf } from './helpers/wrappedFunctionsProof.mjs';
import { standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const R2 = { stampNewWrites: true, requestDistrictFromAccount: true };
// R2's two switches off: the platform as it was before R2 turned them on. claimRequired (on as shipped since
// release R5) is stood in as off with them: R5's undo comes before R2's.
const BEFORE_R2 = { issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
const REFUSAL = 'This account is not assigned to a district.';
const question = (id, answer) => ({ id, type: 'numeric', prompt: `What is ${answer}?`, answer: String(answer), acceptedAnswers: [String(answer)], solution: 'Add.' });
const assignment = {
  schemaVersion: 5, title: 'Lines', revision: 1, createdBy: TEACHER, assignedClassIds: ['c1'],
  sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions: [question('q1', 4)] }],
};

const CALLABLES = {
  manageAssignmentLifecycle: {
    spec: { file: 'authoringFunctions.js', nowMs: NOW, fresh: true },
    data: { assignmentId: 'a1', action: 'archive' },
    makeDb: () => documentDb({ 'assignments/a1': assignment, 'classes/c1': { name: 'Period 1', teacherOfRecord: TEACHER, period: '1' } }),
    callers: ['teacher, unknown district', 'root administrator, unknown district'],
    known: { caller: 'root administrator', writes: 1 },
    // the assignment is archived, with its history line, only when answered
    changed: (after) => JSON.stringify(after).includes('lifecycleHistory'),
  },
  managePlatformHealthReporting: {
    spec: { file: 'platformFunctions.js', nowMs: NOW, fresh: true },
    data: { action: 'set', mode: 'question' },
    makeDb: () => documentDb({ 'platformFlags/crashReporting': { mode: 'family' } }),
    callers: ['root administrator, unknown district'],
    known: { caller: 'root administrator', writes: 2 },
    changed: (after) => JSON.stringify(after).includes('"question"') || JSON.stringify(after).includes('adminAudit'),
  },
  migrateStudentAssignmentOverrides: {
    spec: { file: 'accountsFunctions.js', nowMs: NOW, fresh: true },
    data: { dryRun: false, mode: 'backfill' },
    makeDb: () => documentDb({ 'assignments/a1': { schemaVersion: 5, title: 'Lines', assignedClassIds: ['c1'], sections: [] } }),
    callers: ['root administrator, unknown district'],
    known: { caller: 'root administrator', writes: 2 },
    changed: () => false,
  },
};

const run = (name, caller) => {
  const { spec, data, makeDb } = CALLABLES[name];
  return runOnce(modulesOf(spec).wrapped, name, { data, auth: CALLERS[caller] }, { makeDb, dump: dumpStore, nowMs: NOW, users: {} });
};
const withSwitches = async (switches, body) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await body(); } finally { restore(); }
};

for (const [name, row] of Object.entries(CALLABLES)) {
  for (const caller of row.callers) {
    test(`${name}, ${caller}, with request districts on: refused with the district's words, nothing written`, async () => {
      await withSwitches(R2, async () => {
        const result = await run(name, caller);
        assert.equal(result.outcome.failed?.code, 'permission-denied', `${result.outcome.failed?.code}: ${result.outcome.failed?.message}`);
        assert.equal(result.outcome.failed.message, REFUSAL);
        assert.equal(result.wrote, false);
        assert.equal(result.touched.writes, 0);
        assert.equal(row.changed(result.after), false);
      });
    });
  }

  test(`${name}: a known district is answered as before, with its writes, with request districts on`, async () => {
    // (The known caller's sign-in carries no label and the database here holds no record of them: claimRequired,
    // on as shipped since release R5, is stood in as off, so the case is the request's district alone.)
    await withSwitches({ ...R2, claimRequired: false }, async () => {
      const result = await run(name, row.known.caller);
      assert.equal(result.outcome.failed, undefined, result.outcome.failed?.message);
      assert.equal(result.touched.writes, row.known.writes);
    });
  });

  test(`${name}: with request districts off (as before R2) an unissued district is answered exactly as before`, async () => {
    await withSwitches(BEFORE_R2, async () => {
      const result = await run(name, row.callers.at(-1));
      assert.equal(result.outcome.failed, undefined, result.outcome.failed?.message);
      assert.equal(result.touched.writes, row.known.writes);
    });
  });
}

// WHERE THE HELPER IS CALLED, held to exactly the three (audit four, 2026-12-19). The refusal is a decision
// about a request's district made before anything is written; calling it from a fourth callable would change
// that callable's answer for an unissued district with request districts on, and nothing else would notice.
// A new caller is a decision: add it here with its own proof beside the three above.
const readFunction = (file) => readFileSync(new URL(`../../functions/${file}`, import.meta.url), 'utf8');
const callersOf = (source) => {
  const found = [];
  const call = /^[ \t]*await refuseUnissuedDistrict\(/gm;
  for (let match = call.exec(source); match; match = call.exec(source)) {
    const wrapped = [...source.slice(0, match.index).matchAll(/withCallerDistrict\("([A-Za-z]+)"/g)].at(-1);
    found.push(wrapped ? wrapped[1] : '(outside any wrapped callable)');
  }
  return found;
};
const BACKEND = readdirSync(new URL('../../functions/', import.meta.url))
  .filter((name) => /\.js$/.test(name));

test('refuseUnissuedDistrict is called from exactly manageAssignmentLifecycle, managePlatformHealthReporting and migrateStudentAssignmentOverrides, once each; and, only once claimRequired is on, from the six administrator callables that write before their first stamp and the three that wrote and then failed quietly; and from the batch deletion, the one caller outside a callable', () => {
  const all = BACKEND.flatMap((file) => callersOf(readFunction(file)).map((name) => `${file}: ${name}`)).sort();
  assert.deepEqual(all, [
    // R5-PRE2: combineStudentAccounts (finishing a merge already committed), ingestStudentSubmissions and
    // updateTestCycleAudience ask with onlyWhenClaimRequired too; their own proof is
    // tests/platform/callerWithoutDistrictWritesNothing.test.mjs.
    'accountsFunctions.js: combineStudentAccounts',
    'accountsFunctions.js: migrateStudentAssignmentOverrides',
    // R5-PRE: these six ask with onlyWhenClaimRequired, before their first write; their own proof is
    // tests/platform/adminWithoutDistrictWritesNothing.test.mjs. With claimRequired off they decide nothing.
    'accountsFunctions.js: permanentlyDeleteStudent',
    'accountsFunctions.js: resetPreproductionTestData',
    'accountsFunctions.js: setAssignmentRepairerAccess',
    'accountsFunctions.js: setClassStatus',
    'accountsFunctions.js: setStudentAccountStatus',
    'accountsFunctions.js: setTeacherAccess',
    // An unlink changes sign-in accounts and the administrators' log; its own proof is districtWrappedAccounts.test.mjs.
    'accountsFunctions.js: unlinkStudentAccount',
    'authoringFunctions.js: manageAssignmentLifecycle',
    'gradingFunctions.js: ingestStudentSubmissions',
    'platformFunctions.js: managePlatformHealthReporting',
    'testCycleFunctions.js: updateTestCycleAudience',
  ]);
  // Which of them ask only once claimRequired is on: exactly those nine.
  const conditional = BACKEND.flatMap((file) => {
    const source = readFunction(file);
    return [...source.matchAll(/^[ \t]*await refuseUnissuedDistrict\(request\.auth, \{ onlyWhenClaimRequired: true \}\);/gm)]
      .map((match) => [...source.slice(0, match.index).matchAll(/withCallerDistrict\("([A-Za-z]+)"/g)].at(-1)[1]);
  }).sort();
  assert.deepEqual(conditional, ['combineStudentAccounts', 'ingestStudentSubmissions', 'permanentlyDeleteStudent', 'resetPreproductionTestData', 'setAssignmentRepairerAccess', 'setClassStatus', 'setStudentAccountStatus', 'setTeacherAccess', 'updateTestCycleAudience']);
  // Nor from the shared modules or the lib folder (the helper's own file defines it, never calls it), but for one
  // (R5-PRE3): the batch deletion (lib/studentDeletionBatch.js) asks once, with no caller and only once
  // claimRequired is on, before anything is read or written. It runs outside any callable, for the district its
  // run was started for; its own proof is tests/integration/studentDeletion (the last case, in the emulators).
  const BATCH_DELETION = 'lib/studentDeletionBatch.js';
  for (const folder of ['lib', 'shared']) {
    for (const file of readdirSync(new URL(`../../functions/${folder}/`, import.meta.url)).filter((name) => /\.(c?js|mjs)$/.test(name))) {
      assert.deepEqual(callersOf(readFunction(`${folder}/${file}`)), `${folder}/${file}` === BATCH_DELETION ? ['(outside any wrapped callable)'] : [], `${folder}/${file}`);
    }
  }
  assert.equal(readFunction(BATCH_DELETION).split('await refuseUnissuedDistrict(').length - 1, 1, 'the batch deletion asks once');
  assert.match(readFunction(BATCH_DELETION), /^ {2}await refuseUnissuedDistrict\(null, \{ onlyWhenClaimRequired: true \}\);$/m);
  // The detector sees a call in a callable, and a call out of one.
  assert.deepEqual(callersOf('exports.a = onCall({}, withCallerDistrict("a", async (r) => {\n  await refuseUnissuedDistrict(r.auth);\n}));'), ['a']);
  assert.deepEqual(callersOf('async function f() {\n  await refuseUnissuedDistrict(x);\n}'), ['(outside any wrapped callable)']);
});
