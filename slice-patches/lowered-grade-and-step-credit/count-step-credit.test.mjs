// The counting script, on made-up records. Copy both files into scripts/ of a
// clean checkout of main, then: node --test scripts/count-step-credit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { DISTRICT_FIELD } from '../functions/shared/districtScope.mjs';
import { GRADE_FIELDS, countStepCredit, lines } from './count-step-credit.mjs';

const q = (id, activityRole) => ({ id, questionId: id, activityRole, standard: 'A.5A', dok: 2 });
const LESSON = {
  schemaVersion: 5, title: 'Made up',
  sections: [
    { id: 'w', role: 'warmup', questions: [q('w1', 'warmup'), q('w2', 'warmup')] },
    { id: 'c', role: 'classwork', questions: [q('c1', 'classwork'), q('c2', 'classwork')] },
    { id: 'd', role: 'dol', questions: [q('d1', 'dol')] },
  ],
};
const STEPS = [{ variantIndex: 0, equationBefore: 'a', equationAfter: 'b', earned: 60, possible: 100, expectedTotalPoints: 100 }];
const rec = (extra) => ({ status: 'expired', totalAttempts: 1, attemptCount: 1, variantIndex: 0, lastSubmissionId: 's', partialCredit: 0, bestPartialCredit: 0, ...extra });
const half = (extra) => rec({ detailRef: 'r', ...extra });
const lowered = (score) => ({ active: true, score, totalAttempts: 1, variantIndex: 0, submissionId: 's' });
const recovery = (rawScore) => ({ L: { warmup: { section: 'warmup', status: 'completed', type: 'recovery', rawScore, cap: 70 } } });
const student = (district, tracker, more = {}) => ({ [DISTRICT_FIELD]: district, gradesByAssignment: { L: tracker }, ...more });

// A stand-in that gives only the fields asked for, and refuses anything but a read.
const database = ({ students, setting = {} }) => {
  const refuse = () => { throw new Error('a write'); };
  const asked = new Set();
  const query = (state) => ({
    orderBy: () => query(state), select: (...fields) => query({ ...state, fields }), limit: (size) => query({ ...state, size }),
    startAfter: (doc) => query({ ...state, from: doc.at + 1 }),
    get: async () => ({
      docs: students.slice(state.from, state.from + state.size).map((data, index) => ({
        at: state.from + index, data: () => Object.fromEntries(state.fields.filter((field) => field in data).map((field) => [field, data[field]])),
      })),
    }),
  });
  return {
    asked,
    collection: (name) => {
      asked.add(name);
      return {
        ...query({ from: 0 }), add: refuse,
        doc: (id) => ({ name, id, set: refuse, update: refuse, delete: refuse, create: refuse, get: async () => ({ data: () => (id === 'serverGrading' ? setting : undefined) }) }),
      };
    },
    getAll: async (...refs) => refs.map((ref) => ({ exists: ref.id === 'L', data: () => LESSON })),
    batch: refuse, runTransaction: refuse, bulkWriter: refuse,
  };
};

const STUDENTS = [
  // 1: counted once. The other Warm-Up question has no step credit.
  student('maple', { 0: half({ stepCredit: 90, bestPartialCredit: 90 }), 1: rec() }, { sectionRecoveryByAssignment: recovery(100) }),
  // 1: the step credit is below the recorded score, and a whole record reads right already.
  student('maple', { 0: half({ stepCredit: 40, bestPartialCredit: 40 }), 1: rec({ stepGrades: STEPS }) }, { sectionRecoveryByAssignment: recovery(100) }),
  // 2: lowered below steps stored whole, and below a stored number. A raise and an old grade do not count.
  student('maple', { 2: rec({ stepGrades: STEPS }), 3: half({ stepCredit: 60, bestPartialCredit: 60 }) }, { teacherGradeOverridesByAssignment: { L: { 2: lowered(10), 3: lowered(0) } } }),
  student('birch', { 2: rec({ stepGrades: STEPS }), 3: rec({ stepGrades: STEPS, lastSubmissionId: 'later' }) }, { teacherGradeOverridesByAssignment: { L: { 2: lowered(80), 3: lowered(10) } } }),
  // 3: certain before a try and after one; possible after two; not when its own work explains it.
  student('birch', { 4: half({ status: 'unattempted', variantIndex: 1, totalAttempts: 0, partialCredit: 90, bestPartialCredit: 90 }) }),
  student('birch', { 4: half({ status: 'attempted', variantIndex: 1, partialCredit: 20, bestPartialCredit: 90 }) }),
  student('birch', { 4: half({ status: 'attempted', variantIndex: 1, totalAttempts: 2, partialCredit: 20, bestPartialCredit: 90 }) }),
  student('birch', { 4: half({ status: 'attempted', variantIndex: 1, partialCredit: 90, bestPartialCredit: 90 }) }),
  // Not a DOL, and no district. Then a lesson that is gone.
  { gradesByAssignment: { L: { 2: half({ variantIndex: 1, bestPartialCredit: 90 }) }, GONE: { 0: half({}) } } },
];

for (const pageSize of [2, 3, 100]) {
  test(`the counts, by district, ${pageSize} students at a time`, async () => {
    const db = database({ students: STUDENTS, setting: { splitGradeRecords: true } });
    const { splitGradeRecords, rows } = await countStepCredit({ db, pageSize });
    const short = Object.fromEntries(rows.map(([label, r]) => [label, [r.students, r.records, r.inTwoHalves, r.recoveryScore, r.loweredGrade, r.newDolCertain, r.newDolPossible, r.notWorkedOut]]));
    assert.equal(splitGradeRecords, 'on');
    assert.deepEqual(short, {
      'District 1': [5, 6, 4, 0, 0, 2, 1, 0],
      'District 2': [3, 6, 3, 1, 2, 0, 0, 0],
      'No district on the record': [1, 2, 2, 0, 0, 0, 0, 1],
    });
    assert.deepEqual([...db.asked].sort(), ['assignments', 'grades', 'settings']);
  });
}

test('it prints no district id, and says when the setting was never set', async () => {
  const said = lines(await countStepCredit({ db: database({ students: STUDENTS }) })).join('\n');
  assert.doesNotMatch(said, /maple|birch|GONE/);
  assert.match(said, /splitGradeRecords is off \(never set\)/);
});

test('it asks for no name or support plan, and holds no write', () => {
  assert.deepEqual(GRADE_FIELDS.filter((field) => /name|profile|email/i.test(field)), []);
  const source = readFileSync(new URL('./count-step-credit.mjs', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.doesNotMatch(source, /\.(update|delete|create|add|commit)\(|\bbatch\(|runTransaction|writeFile|\bdoc\([^)]*\)\.set\(/);
});
