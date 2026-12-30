// The counting script, on made-up records. Copy both files into scripts/ of a
// clean checkout of main, then: node --test scripts/count-step-credit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { DISTRICT_FIELD } from '../functions/shared/districtScope.mjs';
import { recordQuestionAttempt, requestReplacementQuestion } from '../functions/shared/attemptPolicy.mjs';
import { mergeQuestionRecord, splitQuestionRecord } from '../functions/shared/gradeEntryStorage.mjs';
import { sanitizeClientAttemptRecord } from '../functions/shared/submissionIngestion.mjs';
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
// A DOL question worth 90 by its steps, then a new one, then wrong tries: made
// and stored by main's own functions, as the server saves them.
const newDol = ({ tries = 0, apart = true, partialCreditPercent = 0 } = {}) => {
  const stored = splitQuestionRecord({
    status: 'expired', attemptCount: 3, totalAttempts: 3, variantIndex: 0, partialCredit: 90, bestPartialCredit: 90, stepGrades: [{ ...STEPS[0], earned: 90 }],
  });
  const old = mergeQuestionRecord(stored.summary, stored.detail);
  if (!apart) delete old.stepCredit;
  let record = sanitizeClientAttemptRecord({
    envelope: { kind: 'questionReplacement', record: requestReplacementQuestion(old, { clearHistory: true, clearBest: true }) }, canonicalRecord: old, maximumAttempts: 3,
  });
  for (let index = 0; index < tries; index += 1) {
    record = recordQuestionAttempt({ record, isCorrect: false, partialCreditPercent, maximumAttempts: 9, responseKey: `answer ${index}`, occurredAt: 1_000 + index }).record;
  }
  return splitQuestionRecord(record).summary;
};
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
  // 2, in a part that then had a Recovery: it moves the part's 30 after 20 and after 0, not after 30 or 100.
  ...[20, 0, 30, 100].map((raw) => student('birch', { 0: rec({ stepGrades: STEPS }), 1: rec() }, {
    teacherGradeOverridesByAssignment: { L: { 0: lowered(10) } }, sectionRecoveryByAssignment: recovery(raw),
  })),
  // 3: certain before a try, possible after one, two or three.
  ...[0, 1, 2, 3].map((tries) => student('birch', { 4: newDol({ tries }) })),
  // 3: from an old record without the number nothing is left over; honest part credit cannot be told apart.
  student('birch', { 4: newDol({ apart: false, tries: 1 }) }),
  student('birch', { 4: newDol({ apart: false, tries: 1, partialCreditPercent: 40 }) }),
  // 3: a record stored whole starts right, so it is not counted.
  student('birch', { 4: rec({ status: 'attempted', variantIndex: 1, partialCredit: 40, bestPartialCredit: 40 }) }),
  // 3: a new question the student got right has its own full credit.
  student('birch', { 4: { ...newDol({ tries: 1 }), status: 'correct', partialCredit: 100, bestPartialCredit: 100 } }),
  // Not a DOL, and no district. Then a lesson that is gone.
  { gradesByAssignment: { L: { 2: half({ variantIndex: 1, bestPartialCredit: 90 }) }, GONE: { 0: half({}) } } },
];

for (const pageSize of [2, 3, 100]) {
  test(`the counts, by district, ${pageSize} students at a time`, async () => {
    const db = database({ students: STUDENTS, setting: { splitGradeRecords: true } });
    const { splitGradeRecords, rows } = await countStepCredit({ db, pageSize });
    const short = Object.fromEntries(rows.map(([label, r]) => [label, [r.students, r.records, r.inTwoHalves, r.recoveryScore, r.loweredGrade, r.newDolNoTry, r.newDolTried, r.notWorkedOut]]));
    assert.equal(splitGradeRecords, 'on');
    assert.deepEqual(short, {
      'District 1': [13, 18, 7, 0, 2, 1, 4, 0],
      'District 2': [3, 6, 3, 1, 2, 0, 0, 0],
      'No district on the record': [1, 2, 2, 0, 0, 0, 0, 1],
    });
    assert.deepEqual([...db.asked].sort(), ['assignments', 'grades', 'settings']);
  });
}

test('the fault is in the made-up DOL records, and tries do not hide it', () => {
  assert.deepEqual([0, 1, 3].map((tries) => newDol({ tries }).bestPartialCredit), [90, 90, 90]);
  assert.equal(newDol({ apart: false, tries: 1 }).bestPartialCredit, 0);
});

test('a lesson that is gone shows as unknown', async () => {
  const said = lines(await countStepCredit({ db: database({ students: STUDENTS.slice(-1) }) })).join('\n');
  assert.match(said, /UNKNOWN for 1 and 3.*: 1/);
});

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
