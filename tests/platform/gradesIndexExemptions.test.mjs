// A STUDENT'S GRADE DOCUMENT NEVER RUNS OUT OF FIRESTORE INDEX ENTRIES.
//
// Nov 16, 2026: every write to one student's grades/{studentId} failed with
// "3 INVALID_ARGUMENT: too many index entries for entity /grades/…". Firestore
// indexes every field of a document by default, every nested map key included,
// and caps a document at 40,000 index entries. gradesByAssignment alone (19
// assignments of per-question response maps) held about 32,000 of them. So the
// student's submissions, step work and progress all failed, and 34 waited on
// the device. 18 of the 194 grade documents were past 30,000 that day.
//
// No query reads those maps: grades are queried by classId, classPeriod,
// assignedTeacherEmail and sisStudentId only. The maps that grow with every
// assignment are exempted from single-field indexing (firestore.indexes.json),
// which is what keeps a document far below the limit. This test holds both
// halves: every per-assignment map is exempted, and no query on grades filters
// or orders by anything but the fields that stay indexed.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const indexes = JSON.parse(read('firestore.indexes.json'));

// The maps on grades/{studentId} keyed by assignment (or by date inside one): they grow without bound.
const GROWING_MAPS = [
  'gradesByAssignment',
  'classroomSectionSyncStatusByAssignment',
  'assignmentActivity',
  'classroomReleaseSignals',
  'sectionRecoveryByAssignment',
  'dolGradesByAssignment',
  'classworkGradesByAssignment',
  'supportUsageByAssignment',
  'classroomSyncStatusByAssignment',
  'teacherGradeOverridesByAssignment',
  'testCycleGrades',
];
// What grades are queried by. These must stay indexed.
const QUERIED_FIELDS = ['classId', 'classPeriod', 'assignedTeacherEmail', 'sisStudentId'];

const gradeOverrides = () => (indexes.fieldOverrides || []).filter((override) => override.collectionGroup === 'grades');

test('every map that grows with assignments is exempted from indexing on grades', () => {
  const byField = new Map(gradeOverrides().map((override) => [override.fieldPath, override]));
  for (const field of GROWING_MAPS) {
    const override = byField.get(field);
    assert.ok(override, `firestore.indexes.json must exempt grades.${field}`);
    assert.deepEqual(override.indexes, [], `grades.${field}: no single-field index at all`);
    assert.notEqual(override.ttl, true, `grades.${field} is not a TTL field`);
  }
});

test('nothing grades are queried by is exempted', () => {
  const exempted = new Set(gradeOverrides().map((override) => override.fieldPath));
  for (const field of QUERIED_FIELDS) assert.ok(!exempted.has(field), `grades.${field} is queried and must stay indexed`);
  for (const field of exempted) {
    assert.ok(!QUERIED_FIELDS.some((queried) => queried === field || queried.startsWith(`${field}.`)), `${field} covers a queried field`);
  }
});

const sourceFiles = (dir) => {
  const out = [];
  const walk = (relative) => {
    for (const name of readdirSync(path.join(root, relative))) {
      if (name === 'node_modules' || name.startsWith('.')) continue;
      const child = path.join(relative, name);
      if (statSync(path.join(root, child)).isDirectory()) walk(child);
      else if (/\.(c|m)?jsx?$/.test(name)) out.push(child);
    }
  };
  walk(dir);
  return out;
};
const FILES = [
  ...readdirSync(path.join(root, 'functions')).filter((name) => /\.(c|m)?js$/.test(name)).map((name) => path.join('functions', name)),
  ...sourceFiles('functions/lib'),
  ...sourceFiles('functions/shared'),
  ...sourceFiles('src'),
  ...sourceFiles('scripts'),
];

// The text of each query started on the grades collection itself: from the
// collection reference to the end of the statement, stopping at .doc( (a
// document or a subcollection under it is not a query on grades).
const gradeQueriesIn = (entries) => {
  const found = [];
  const start = /collection\(\s*(?:db\s*,\s*)?["']grades["']\s*\)/g;
  for (const { file, source } of entries) {
    for (const match of source.matchAll(start)) {
      const rest = source.slice(match.index + match[0].length, match.index + match[0].length + 600);
      if (/^\s*\.doc\(/.test(rest)) continue;
      const end = rest.search(/;|\.get\(|\.doc\(|onSnapshot\(|\n\s*\n/);
      found.push({ file, text: end === -1 ? rest : rest.slice(0, end) });
    }
  }
  return found;
};
const gradeQueries = () => gradeQueriesIn(FILES.map((file) => ({ file, source: read(file) })));

// A clause's whole text, from `where(` or `orderBy(` to its own closing bracket.
const clauseText = (text, index) => {
  let depth = 0;
  for (let at = text.indexOf('(', index); at < text.length; at += 1) {
    if (text[at] === '(') depth += 1;
    else if (text[at] === ')' && (depth -= 1) === 0) return text.slice(index, at + 1);
  }
  return text.slice(index);
};

// Every query on grades must name its field. There is one exception, and it is
// an exact list, not a rule: the call sites below may spread rosterMembership.mjs's
// studentsOfClassFilter(classId) instead, because that filter answers the
// field for a class's students and its callers must not change when the
// memberships design changes that field. Each entry is a file and the exact
// text of its clause, and each must be found exactly once. The test does not
// trust the filter either: it calls the real function and checks the field it
// answers as it checks a literal. Nothing else is followed: any other spread,
// computed field or helper, or this same clause anywhere not listed, fails
// "must name its field". A new call site is a reviewed edit to this list.
const SHARED_FILTER = { name: 'studentsOfClassFilter', file: 'functions/shared/rosterMembership.mjs' };
const SHARED_FILTER_CALL_SITES = [
  { file: 'functions/accountsFunctions.js', clause: 'where(...studentsOfClassFilter(entry.id))' },
  { file: 'functions/gradingFunctions.js', clause: 'where(...studentsOfClassFilter(classId))' },
  { file: 'functions/lib/goalEvidenceStore.js', clause: 'where(...membership.studentsOfClassFilter(classId))' },
  { file: 'functions/lib/notesProgressStore.js', clause: 'where(...membership.studentsOfClassFilter(classId))' },
  { file: 'functions/shared/latePointsReturn.mjs', clause: 'where(...studentsOfClassFilter(classId))' },
  { file: 'functions/lib/teamsMirrorAudience.js', clause: 'where(...studentsOfClassFilter(classId))' },
  { file: 'functions/lib/teachingSettingsProposalRun.js', clause: 'where(...studentsOfClassFilter(id))' },
  { file: 'functions/testCycleFunctions.js', clause: 'where(...studentsOfClassFilter(classId))' },
];

const checkGradeQueries = (queries, sharedFilter, exempted) => {
  const sitesFound = new Map(SHARED_FILTER_CALL_SITES.map((site) => [`${site.file}\n${site.clause}`, 0]));
  let constrained = 0;
  for (const { file, text } of queries) {
    for (const clause of text.matchAll(/\b(where|orderBy)\(\s*([^,)]+)/g)) {
      constrained += 1;
      const argument = clause[2].trim();
      let literal = argument.match(/^["']([^"']+)["']$/);
      const site = `${file}\n${clauseText(text, clause.index)}`;
      if (!literal && sitesFound.has(site)) {
        sitesFound.set(site, sitesFound.get(site) + 1);
        const answered = sharedFilter('class-probe');
        assert.ok(Array.isArray(answered) && answered.length === 3 && typeof answered[0] === 'string', `${SHARED_FILTER.name} answers [field, op, value] (answered ${JSON.stringify(answered)})`);
        literal = [null, answered[0]];
      }
      if (!literal) {
        // A non-literal is allowed only for the document id.
        assert.match(argument, /documentId/i, `${file}: grades ${clause[1]}(${argument}) must name its field`);
        continue;
      }
      const field = literal[1];
      assert.ok(QUERIED_FIELDS.includes(field), `${file}: grades ${clause[1]}("${field}") is not a known indexed field; add it to QUERIED_FIELDS only if it is not exempted`);
      assert.ok(![...exempted].some((map) => field === map || field.startsWith(`${map}.`)), `${file}: grades ${clause[1]}("${field}") reads an exempted map`);
    }
  }
  for (const [site, count] of sitesFound) {
    assert.equal(count, 1, `the listed call site ${site.replace('\n', ' ')} is found exactly once (found ${count})`);
  }
  return constrained;
};

const loadSharedFilter = async () => {
  const { [SHARED_FILTER.name]: sharedFilter } = await import(path.join(root, SHARED_FILTER.file));
  assert.equal(typeof sharedFilter, 'function', `${SHARED_FILTER.file} exports ${SHARED_FILTER.name}`);
  return sharedFilter;
};

test('every query on grades filters and orders only by fields that stay indexed', async () => {
  const sharedFilter = await loadSharedFilter();
  const queries = gradeQueries();
  assert.ok(queries.length >= 15, `the scan finds the grades queries (found ${queries.length})`);
  const exempted = new Set(gradeOverrides().map((override) => override.fieldPath));
  const constrained = checkGradeQueries(queries, sharedFilter, exempted);
  assert.ok(constrained >= 15, `the scan reads the where/orderBy clauses (read ${constrained})`);
});

// Queries that must fail, kept as tests so that the exception above can never
// widen unseen. P1 to P3 are the third audit's probes (audit four, 2026-12-20):
// each passed an earlier version of this test that looked for an import line
// in the text. The control is the listed clause, word for word, in a file the
// list does not name.
const PROBE_FILE = 'functions/lib/gradesQueryProbe.js';
const MUST_FAIL = {
  'P1: a commented-out import and a parameter of that name': `// import { studentsOfClassFilter } from "../shared/rosterMembership.mjs";
export const probe = (db, studentsOfClassFilter, classId) => db.collection("grades").where(...studentsOfClassFilter(classId)).get();`,
  'P2: a real import, shadowed by an inner parameter': `import { studentsOfClassFilter } from "../shared/rosterMembership.mjs";
export const probe = (db, classId) => ((studentsOfClassFilter) => db.collection("grades").where(...studentsOfClassFilter(classId)).get())(() => ["gradesByAssignment", "==", 1]);`,
  'P3: a commented-out import and a destructure from another object': `// import { studentsOfClassFilter } from "../shared/rosterMembership.mjs";
const { studentsOfClassFilter } = globalThis.helpers;
export const probe = (db, classId) => db.collection("grades").where(...studentsOfClassFilter(classId)).get();`,
  'control: the listed clause, with a real import, in a file not listed': `import { studentsOfClassFilter } from "../shared/rosterMembership.mjs";
export const probe = (db, classId) => db.collection("grades").where(...studentsOfClassFilter(classId)).get();`,
  'a second, differently named helper': `import { studentsOfSectionFilter } from "../shared/rosterMembership.mjs";
export const probe = (db, classId) => db.collection("grades").where(...studentsOfSectionFilter(classId)).get();`,
  'the shared filter spread into orderBy': `import { studentsOfClassFilter } from "../shared/rosterMembership.mjs";
export const probe = (db, classId) => db.collection("grades").orderBy(...studentsOfClassFilter(classId)).get();`,
};

for (const [name, source] of Object.entries(MUST_FAIL)) {
  test(`a grades query that must fail: ${name}`, async () => {
    const sharedFilter = await loadSharedFilter();
    const exempted = new Set(gradeOverrides().map((override) => override.fieldPath));
    const probe = gradeQueriesIn([{ file: PROBE_FILE, source }]);
    assert.equal(probe.length, 1, 'the scan finds the probe query');
    assert.throws(() => checkGradeQueries([...gradeQueries(), ...probe], sharedFilter, exempted), /must name its field/);
  });
}

for (const listed of SHARED_FILTER_CALL_SITES) {
  test(`a grades query that must fail: the listed clause a second time in ${listed.file}`, async () => {
    const sharedFilter = await loadSharedFilter();
    const exempted = new Set(gradeOverrides().map((override) => override.fieldPath));
    const again = gradeQueriesIn([{ file: listed.file, source: `const probe = (db, classId) => db.collection("grades").${listed.clause}.get();` }]);
    assert.equal(again.length, 1, 'the scan finds the probe query');
    assert.throws(() => checkGradeQueries([...gradeQueries(), ...again], sharedFilter, exempted), /is found exactly once \(found 2\)/);
  });

  test(`the listed call site in ${listed.file} passes, and only because it is listed`, async () => {
    const sharedFilter = await loadSharedFilter();
    const exempted = new Set(gradeOverrides().map((override) => override.fieldPath));
    const unlisted = gradeQueries().filter(({ file, text }) => !(file === listed.file && text.includes(listed.clause)));
    assert.throws(() => checkGradeQueries(unlisted, sharedFilter, exempted), /is found exactly once \(found 0\)/);
    assert.ok(checkGradeQueries(gradeQueries(), sharedFilter, exempted) >= 15);
  });
}

test('every per-assignment map the code writes is in the exempted list', () => {
  const written = new Set();
  for (const file of FILES.filter((name) => !name.startsWith('scripts'))) {
    const source = read(file);
    for (const match of source.matchAll(/new FieldPath\(\s*["']([A-Za-z]+ByAssignment)["']|["'`]([A-Za-z]+ByAssignment)\.(?:\$\{|["'])/g)) {
      written.add(match[1] || match[2]);
    }
  }
  assert.ok(written.has('gradesByAssignment'), 'the scan finds the writers');
  for (const map of written) assert.ok(GROWING_MAPS.includes(map), `${map} grows with assignments and must be exempted on grades`);
});

test('the ingestion error log keeps the cause', () => {
  const source = functionsBackendSource();
  const start = source.indexOf('exports.ingestStudentSubmissions = onCall(');
  const body = source.slice(start, source.indexOf('\n});', start));
  const logs = [...body.matchAll(/logger\.error\(([^;]+?)\}\);/gs)].map((match) => match[1]);
  assert.equal(logs.length, 2, 'both ingestion error logs');
  for (const log of logs) {
    assert.match(log, /errorMessage: error\?\.message/, 'the cause goes in errorMessage');
    assert.doesNotMatch(log, /\bmessage: error/, 'a `message` field is overwritten by the logger');
  }
});
