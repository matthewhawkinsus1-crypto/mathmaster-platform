// THE REPORT OF ASSIGNMENTS SAVED WITH A LAB'S ANSWER ON THE QUESTION
// (scripts/report-lab-answers-on-questions.mjs; decision 74, the audit's owner
// item). Read-only: run here against a database that throws on any write, and
// its source holds no write. It names the assignment, its teacher, its class
// count and whether a student has a recorded lab grade, and never the answer.
// tests/rules/labAnswersReportTool.test.mjs runs the real tool against the emulator.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  ASSIGNMENT_FIELDS, ATTEMPT_LEDGER_KIND, CLASS_FIELDS, SCRIPT_PATH, describeLabAnswersReport, labsWithAnswerOnQuestion, parseLabAnswersArgs, runLabAnswersReport,
} from '../../scripts/report-lab-answers-on-questions.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

// An answer no other number in the fixtures is: it must appear in no line.
const SECRET = 9137;
const PUBLIC_LAB = { labId: 'lab-public', title: 'Explore m', parameters: [{ id: 'm', min: 0, max: 10 }] };
const LEAKY_LAB = { labId: 'lab-leaky', title: 'Find k', parameters: [{ id: 'k', min: 0, max: 10 }], evaluation: { targetParameters: { k: SECRET } } };

const lab = (labDefinition) => ({ type: 'modelingLab', prompt: 'Investigate.', labDefinition });
const ASSIGNMENTS = {
  'a-clean': { title: 'Clean', assignedClassIds: ['c1'], sections: [{ questions: [lab(PUBLIC_LAB)] }] },
  'a-leaky': {
    title: 'Leaky', assignedClassIds: ['c1', 'c2'], studentOverrides: { s1: { note: 'never read' } },
    sections: [{ questions: [{ type: 'numeric', prompt: '1 + 1' }] }, { questions: [lab(PUBLIC_LAB), lab(LEAKY_LAB)] }],
  },
  'a-legacy': { title: 'Legacy', assignedClassIds: ['c3'], archived: true, questions: [{ type: 'modelingLab', lab: { labId: 'lab-old', title: 'Old', modelEquations: { objectiveExpression: `x - ${SECRET}` } } }] },
};
const CLASSES = { c1: { teacherOfRecord: 'teacher.one@example.test', roster: ['never read'] }, c2: { teacherOfRecord: 'teacher.two@example.test' }, c3: {} };
// Ledgers by `${assignmentId}|${labId}`: how many students attempted.
const LEDGERS = { 'a-leaky|lab-leaky': 3 };

/** A Firestore stand-in for reads only: every write method throws, and every read is noted with its field mask. */
const readOnlyDatabase = () => {
  const reads = [];
  const refuse = (name) => () => { throw new Error(`write attempted: ${name}`); };
  const project = (data, fields) => (fields ? Object.fromEntries(fields.filter((field) => Object.hasOwn(data, field)).map((field) => [field, data[field]])) : data);
  const snapshot = (collection, id, data, fields) => ({ id, exists: data !== undefined, data: () => (data === undefined ? undefined : project(data, fields)), collection });
  const source = { assignments: ASSIGNMENTS, classes: CLASSES };
  const query = (collection, state = {}) => ({
    orderBy: () => query(collection, state),
    select: (...fields) => query(collection, { ...state, fields }),
    limit: (limit) => query(collection, { ...state, limit }),
    startAfter: (last) => query(collection, { ...state, after: last.id }),
    where: (field, op, value) => query(collection, { ...state, where: [...(state.where || []), [field, op, value]] }),
    count: () => ({
      get: async () => {
        reads.push({ collection, count: true, where: state.where });
        const by = Object.fromEntries((state.where || []).map(([field, , value]) => [field, value]));
        assert.equal(by.kind, ATTEMPT_LEDGER_KIND);
        return { data: () => ({ count: LEDGERS[`${by.assignmentId}|${by.labId}`] || 0 }) };
      },
    }),
    get: async () => {
      reads.push({ collection, fields: state.fields });
      const ids = Object.keys(source[collection]).sort().filter((id) => !state.after || id > state.after).slice(0, state.limit);
      return { docs: ids.map((id) => snapshot(collection, id, source[collection][id], state.fields)) };
    },
    doc: (id) => ({ id, collection, set: refuse('set'), update: refuse('update'), delete: refuse('delete'), create: refuse('create') }),
    add: refuse('add'),
  });
  return {
    reads,
    collection: (name) => query(name),
    getAll: async (...args) => {
      const { fieldMask } = args.at(-1);
      const references = args.slice(0, -1);
      reads.push({ collection: references[0].collection, fields: fieldMask, ids: references.map((reference) => reference.id) });
      return references.map((reference) => snapshot(reference.collection, reference.id, source[reference.collection][reference.id], fieldMask));
    },
    batch: refuse('batch'),
    bulkWriter: refuse('bulkWriter'),
    runTransaction: refuse('runTransaction'),
    recursiveDelete: refuse('recursiveDelete'),
  };
};

test('a lab with its answer on the question is found wherever the question keeps it; a lab without one is not', () => {
  assert.deepEqual(labsWithAnswerOnQuestion(ASSIGNMENTS['a-clean']), []);
  assert.deepEqual(labsWithAnswerOnQuestion(ASSIGNMENTS['a-leaky']), [{ questionNumber: 3, labId: 'lab-leaky', labTitle: 'Find k' }], 'numbered across sections, as the teacher reads them');
  assert.deepEqual(labsWithAnswerOnQuestion(ASSIGNMENTS['a-legacy']), [{ questionNumber: 1, labId: 'lab-old', labTitle: 'Old' }], 'an older flat assignment, its lab under `lab`, its answer an objective');
  assert.deepEqual(labsWithAnswerOnQuestion({ sections: [{ questions: [{ modeling: { labId: 'x', rubric: { targetCriteria: ['k is 5'] } } }] }] }).map((entry) => entry.labId), ['x']);
  assert.deepEqual(labsWithAnswerOnQuestion({}), []);
});

test('the report reads, writes nothing, and names the assignment, its teacher, its classes and its graded students, never the answer', async () => {
  const db = readOnlyDatabase();
  const report = await runLabAnswersReport({ db, pageSize: 2 });
  assert.equal(report.assignmentsRead, 3, 'paged through every assignment');
  assert.deepEqual(report.assignments.map((entry) => entry.assignmentId), ['a-leaky', 'a-legacy']);
  const [leaky, legacy] = report.assignments;
  assert.deepEqual(leaky.teachers, ['teacher.one@example.test', 'teacher.two@example.test']);
  assert.equal(leaky.classCount, 2);
  assert.equal(leaky.anyStudentGraded, true);
  assert.deepEqual(leaky.labs, [{ questionNumber: 3, labId: 'lab-leaky', labTitle: 'Find k', studentsWithAttempts: 3 }]);
  assert.equal(legacy.anyStudentGraded, false);
  assert.equal(legacy.archived, true);
  assert.deepEqual(legacy.teachers, []);

  const text = [JSON.stringify(report), ...describeLabAnswersReport(report)].join('\n');
  assert.doesNotMatch(text, new RegExp(String(SECRET)), 'the answer is in no line and no field of the report');
  assert.doesNotMatch(text, /targetParameters|objectiveExpression|targetCriteria|evaluation/);
  assert.doesNotMatch(text, /never read/, 'no per-student field and no roster');
  const lines = describeLabAnswersReport(report);
  assert.ok(lines.includes('a-leaky  "Leaky"'));
  assert.ok(lines.includes('  teacher: teacher.one@example.test, teacher.two@example.test'));
  assert.ok(lines.includes('  students with a recorded lab grade: yes'));
  assert.ok(lines.includes('  Question 3: lab "Find k", 3 students with a recorded attempt'));

  // Every read is masked to its declared fields, and the attempts are only counted.
  db.reads.filter((read) => read.collection === 'assignments').forEach((read) => assert.deepEqual(read.fields, [...ASSIGNMENT_FIELDS]));
  db.reads.filter((read) => read.collection === 'classes').forEach((read) => assert.deepEqual(read.fields, [...CLASS_FIELDS]));
  assert.deepEqual([...new Set(db.reads.map((read) => read.collection))].sort(), ['assignments', 'classes', 'modelingLabSubmissions']);
  assert.ok(db.reads.filter((read) => read.collection === 'modelingLabSubmissions').every((read) => read.count), 'no attempt is read, only counted');
});

test('named assignments are read by id, and one not found is said', async () => {
  const report = await runLabAnswersReport({ db: readOnlyDatabase(), assignmentIds: ['a-clean', 'a-gone'] });
  assert.equal(report.assignmentsRead, 1);
  assert.deepEqual(report.missingAssignments, ['a-gone']);
  assert.deepEqual(describeLabAnswersReport(report), ['Assignments read: 1.', 'Named but not found: a-gone.', 'None carries a modeling lab\'s answer on a question.']);
});

test('the command line: a project is always typed out, an unknown flag stops it, and there is no write mode', () => {
  assert.deepEqual(parseLabAnswersArgs([]).problems, ['--project is required: the project is always typed out.']);
  assert.match(parseLabAnswersArgs(['--project', 'p', '--execute']).problems.join('\n'), /Unknown argument "--execute"/);
  assert.match(parseLabAnswersArgs(['--project', 'p', '--out', 'x.json']).problems.join('\n'), /Unknown argument "--out"/);
  assert.match(parseLabAnswersArgs(['--project', 'p', '--page-size', '0']).problems.join('\n'), /--page-size/);
  assert.deepEqual(parseLabAnswersArgs(['--project', 'p', '--assignment', 'a', '--assignment', 'a', '--assignment', 'b']).assignmentIds, ['a', 'b']);
});

test('the source holds no write: no Firestore write call, no file write, and one opener', () => {
  const source = executableSource(fs.readFileSync(SCRIPT_PATH, 'utf8'));
  assert.doesNotMatch(source, /\.(?:set|update|delete|create|add|commit|recursiveDelete)\s*\(|\b(?:batch|bulkWriter|runTransaction)\s*\(/);
  assert.doesNotMatch(source, /writeFile|appendFile|createWriteStream|mkdir/);
  assert.match(source, /^import '\.\/lib\/operatorLoadGuard\.mjs';/m, 'the load guard first');
  assert.doesNotMatch(source, /firebase-admin/, 'opened only through scripts/lib/districtDataCli.mjs');
});
