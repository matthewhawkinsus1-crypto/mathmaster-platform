import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { TENANCY_COLLECTIONS } from '../platform/tenancy/tenancyInventory.mjs';
import {
  OPERATIONS, OUTCOMES, PERSON_KINDS, buildIsolationMatrix, parseTable, summarizeTable, summaryLines, tableDifferences,
} from './helpers/districtIsolationMatrix.mjs';
import { runIsolationMatrix } from './helpers/districtIsolationRunner.mjs';
import { ISOLATION_SEEDS, WORLD } from './helpers/districtIsolationSeeds.mjs';

// THE DISTRICT ISOLATION MATRIX, RUN AGAINST TODAY'S RULES in the Firestore
// emulator (`npm run test:rules`). docs/plans/2026-12-10-district-rules-enforcement-design.md
// calls it "the matrix"; docs/plans/2026-12-10-rules-isolation-today.md says
// what it found.
//
// For every collection path the tenancy inventory lists and firestore.rules
// matches, a record seeded as district A's, and every kind of person (a
// student, a teacher, an administrator, the root administrator, signed out),
// once signed in to district A and once to district B, trying get, list,
// create, update and delete. The district B person is the same sign-in with
// `district: district-b` on the token: the only difference is the district.
//
// Today's rules do not look at the district, so every district B cell equals
// its district A cell, and many are "allowed". That is the known state, not a
// failure. What this test holds is the TABLE: districtIsolationMatrix.expected.json,
// beside it, checked in. It fails when the rules decide any cell differently,
// in either direction:
//
//   - a rule that opens (a server-only path a browser can now reach) turns a
//     "refused" into "allowed";
//   - the district check, the day it is added, turns district B's "allowed"
//     into "refused". That is the change the table exists to measure: every
//     district B "allowed" on a district's collection must flip, no district A
//     cell may change except the creates and updates the record's own stamp
//     blocks today (`refusedOnlyForTheStamp`, which must open), and the table
//     is then regenerated in the same change:
//       npx firebase emulators:exec --only firestore --project demo-isolation-matrix \
//         "node scripts/generate-district-isolation-matrix.mjs --write"
//     (without --write it prints the differences and changes nothing).
//
// Synthetic identities only. Own projectId: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-district-isolation-matrix-rules';
const TABLE = new URL('./districtIsolationMatrix.expected.json', import.meta.url);

let matrix;
let expected;
let measured;

before(async () => {
  const rulesText = await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8');
  matrix = buildIsolationMatrix({ collections: TENANCY_COLLECTIONS, rulesText, seeds: ISOLATION_SEEDS, world: WORLD });
  expected = parseTable(await readFile(TABLE, 'utf8'));
  measured = await runIsolationMatrix({ matrix, world: WORLD, rulesText, projectId: PROJECT });
});

test('the matrix is generated for every collection path, with no gap', () => {
  assert.deepEqual(matrix.problems, [], 'the generator has a gap');
  assert.ok(matrix.collections.length > 150, 'the matrix covers the inventory');
  const cases = Object.keys(expected.collections).length * OPERATIONS.length * PERSON_KINDS.length;
  // Six people (slice R added the district administrator) times five operations.
  assert.equal(cases, matrix.collections.length * 30, 'the table holds every case of the matrix');
});

test('today\'s rules decide every case exactly as the checked-in table says, in both directions', () => {
  assert.ok(measured, 'the matrix ran');
  const differences = tableDifferences(expected, measured);
  assert.deepEqual(differences, [], `${differences.length} cells differ from tests/rules/districtIsolationMatrix.expected.json. `
    + 'If a rule changed on purpose, regenerate the table in the same change (the command is at the top of this file) and say why in the commit.');
});

// The six rules that list a record's keys accept `district` only as the
// caller's own (design point 6, released on its own before the switch). So
// with the switch off the district on a sign-in changes exactly these: a
// district A person's own save of their stamped record goes through, and the
// same sign-in carrying district B is refused it.
const KEY_LIST_CELLS = Object.freeze({
  askTeacherQuestions: { create: ['student'] },
  helpAcknowledgements: { create: ['teacher'], update: ['teacher'] },
  liveSpotlightFrames: { create: ['student'], update: ['student'] },
  parentContactLogs: { create: ['teacher'] },
  presence: { create: ['student'], update: ['student'] },
  teacherPreferences: { create: ['teacher'], update: ['teacher'] },
});

// And the 11 other collections the browser creates into or saves whole, whose
// `district` a browser may write only as the caller's own claim
// (browserDistrictKeyAllowed; the audit lane's finding, 2026-12-13;
// browserDistrictKeyRules.test.mjs): the matrix's record carries district A's,
// so the same sign-in carrying district B is refused its create.
// The district administrator (slice R) creates these as the teacher it also is, exactly as the administrator does.
const BROWSER_DISTRICT_KEY_CELLS = Object.freeze({
  assignmentAuthoringDrafts: { create: ['teacher', 'rootAdministrator'] },
  assignmentQuestionReviews: { create: ['teacher', 'rootAdministrator'] },
  assignmentReviewScreenshots: { create: ['teacher', 'rootAdministrator'] },
  assignments: { create: ['teacher', 'administrator', 'districtAdministrator', 'rootAdministrator'] },
  liveSpotlightRequests: { create: ['teacher', 'rootAdministrator'] },
  modelingLabDefinitions: { create: ['teacher', 'administrator', 'districtAdministrator', 'rootAdministrator'] },
  pathHistory: { create: ['student', 'teacher', 'rootAdministrator'] },
  studentResponseCheckpoints: { create: ['student'] },
  studentSupportEvents: { create: ['teacher', 'rootAdministrator'] },
  studentWorkspaceDrafts: { create: ['student'] },
  walkthroughSessions: { create: ['teacher', 'rootAdministrator'] },
});

// A district's own copy of the seven documents its screens share is opened by the district on the sign-in alone,
// whatever the switch says (districtOwnSettings.test.mjs): its people read it, its teachers save it, nobody else does.
const TEACHERS = ['teacher', 'administrator', 'districtAdministrator', 'rootAdministrator'];
const OWN_COPY_CELLS = Object.freeze({
  'districts/settings': { get: ['student', ...TEACHERS], create: TEACHERS, update: TEACHERS, delete: TEACHERS },
});

test('with the switch off the district on the sign-in changes nothing, except where a browser\'s `district` must be the caller\'s own, or the document is that district\'s own copy', () => {
  // The day the switch is turned on, this is measured by districtIsolationMatrixEnforced.test.mjs instead.
  const disagree = [];
  for (const [path, ops] of Object.entries(measured.collections)) {
    for (const op of OPERATIONS) {
      for (const kind of PERSON_KINDS) {
        if (ops[op][kind].districtA !== ops[op][kind].districtB) disagree.push(`${path} ${op} ${kind}: A ${ops[op][kind].districtA}, B ${ops[op][kind].districtB}`);
      }
    }
  }
  const expected = [...Object.entries(KEY_LIST_CELLS), ...Object.entries(BROWSER_DISTRICT_KEY_CELLS), ...Object.entries(OWN_COPY_CELLS)].flatMap(([path, ops]) => Object.entries(ops)
    .flatMap(([op, kinds]) => kinds.map((kind) => `${path} ${op} ${kind}: A allowed, B refused`))).sort();
  // The district administrator (slice R of docs/plans/2026-12-17-district-admin-build-plan.md) is let in where today's
  // administrator is, on records of their own district only, whatever the switch says: the one person for whom the
  // district on the sign-in decides with the switch off. Each such cell opens for A and stays shut for B; there are 98
  // (an assignment's update is one since a teacher changes only their own classes' lessons, and the get of a waiting
  // evidence record, heldEvidenceEvents, since it opens where evidenceEvents does, the student apart);
  // and the root administrator is let in wherever the district administrator of A is (no power beyond today's).
  const districtAdministrator = disagree.filter((line) => / districtAdministrator: /.test(line) && !expected.includes(line));
  districtAdministrator.forEach((line) => assert.match(line, /: A (allowed|allowedWithoutTheRecord), B refused$/, line));
  assert.equal(districtAdministrator.length, 98, `the district administrator's own-district cells:\n${districtAdministrator.join('\n')}`);
  for (const [path, ops] of Object.entries(measured.collections)) {
    for (const op of OPERATIONS) {
      if (ops[op].districtAdministrator.districtA !== 'refused') assert.notEqual(ops[op].rootAdministrator.districtA, 'refused', `${path} ${op}: the district administrator of A, and not the root administrator`);
    }
  }
  assert.deepEqual(disagree.filter((line) => !districtAdministrator.includes(line)).sort(), expected);
});

test('the summary: what a district B person could do to a district A record today', () => {
  const summary = summarizeTable({ ...measured, scopes: expected.scopes });
  console.log(summaryLines(summary).join('\n'));
  assert.equal(summary.districtBAllowed, Object.values(measured.collections)
    .flatMap((ops) => OPERATIONS.flatMap((op) => PERSON_KINDS.map((kind) => ops[op][kind].districtB)))
    .filter((outcome) => outcome !== OUTCOMES.REFUSED).length);
  assert.ok(summary.refusedForEveryone > 0 && summary.districtBAllowed > 0);
});

// SLICE R ADDS NOTHING IN DISTRICT B (the lead's gate, 2026-12-17). In both tables, every district-B cell of the
// district administrator (the same sign-in carrying district B, and a different person of district B) equals the
// existing administrator's cell for cell: the label adds nothing there. And none is more open than the teacher's, who
// owns district A's records: the open ones (110 today, 60 with the switch on, 70 before the shared settings documents were closed to district B) are the teacher role's reach, which the
// enforced rules and the rules lane close, not R's.
test('slice R adds nothing in district B: the district administrator\'s district-B cells are the administrator\'s, and never beyond the teacher\'s', async () => {
  const RANK = { refused: 0, allowedWithoutTheRecord: 1, allowed: 2 };
  const open = {};
  for (const file of ['districtIsolationMatrix.expected.json', 'districtIsolationMatrix.enforced.expected.json']) {
    const table = parseTable(await readFile(new URL(`./${file}`, import.meta.url), 'utf8'));
    open[file] = 0;
    for (const [path, ops] of Object.entries(table.collections)) {
      for (const op of OPERATIONS) {
        const cells = ops[op];
        for (const column of ['districtB', 'districtBOther']) {
          assert.equal(cells.districtAdministrator[column], cells.administrator[column], `${file} ${path} ${op} ${column}`);
          assert.ok(RANK[cells.districtAdministrator[column]] <= RANK[cells.teacher[column]], `${file} ${path} ${op} ${column}: beyond the teacher`);
          if (cells.districtAdministrator[column] !== 'refused') open[file] += 1;
        }
      }
    }
  }
  assert.deepEqual(open, { 'districtIsolationMatrix.expected.json': 110, 'districtIsolationMatrix.enforced.expected.json': 60 });
});
