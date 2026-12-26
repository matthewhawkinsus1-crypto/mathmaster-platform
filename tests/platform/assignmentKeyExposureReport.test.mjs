import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import {
  ASSIGNMENT_FIELDS, GRADING_OUTCOME, REPORT_DIR, assignmentExposure, classifyQuestionExposure, gradingOutcomeFor,
  parseReportArgs, reportFilePath, runAssignmentKeyExposureReport, sectionVariantMode,
} from '../../scripts/report-assignment-key-exposure.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { splitAssignment } from '../../functions/shared/assignmentKeySplit.mjs';
import { testLessonFiles } from './helpers/testLessons.mjs';

/*
 * D10 Phase 0, P0-4: the read-only exposure report
 * (scripts/report-assignment-key-exposure.mjs). Proven here:
 *   - each column means what it says, on hand-made questions, variants and
 *     nested stages included;
 *   - on the 16 lesson files the design counted (read from its own per-file
 *     table) it reproduces the design's independent count
 *     (ANSWER_KEY_SERVER_SIDE_DESIGN.md §1.2) exactly;
 *   - run against a database that throws on any write, it writes nothing and
 *     returns the documented shape, per assignment and section role;
 *   - the script has no write mode and its output goes to release-reports/,
 *     which is gitignored.
 * The CLI against a seeded Firestore emulator:
 *   tests/integration/assignmentKeyExposureReport.test.mjs.
 */

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// --- the columns ---------------------------------------------------------------

test('a stored key is found at the root, in answer fields, in variants and in nested stages', () => {
  assert.deepEqual(classifyQuestionExposure({ type: 'literal', prompt: 'x?', acceptedAnswers: ['2'] }).storedKeyFields, ['acceptedAnswers']);
  assert.deepEqual(classifyQuestionExposure({ type: 'multiAnswer', answerFields: [{ id: 'a', answer: '-1' }] }).storedKeyFields, ['answerFields[].answer']);
  assert.deepEqual(classifyQuestionExposure({ type: 'x', variants: [{ answer: '3' }] }).storedKeyFields, ['answer'], 'a variant is a root of its own');
  assert.deepEqual(classifyQuestionExposure({ type: 'workflow', stages: [{ question: { correctRange: '[0, inf)' } }] }).storedKeyFields, ['correctRange'], 'unambiguous names count at any depth');
  assert.deepEqual(classifyQuestionExposure({ type: 'workflow', stages: [{ answer: 'not a root' }] }).storedKeyFields, [], '`answer` deeper down is not assumed to be a key');
  assert.deepEqual(classifyQuestionExposure({ type: 'numberLine', target: 4 }).storedKeyFields, ['target'], "a number line's target is its key");
  assert.deepEqual(classifyQuestionExposure({ type: 'transformationsLab', target: { a: 1, h: -2, k: 3 } }).storedKeyFields, [], 'a transformation target draws the item (stimulus-derived)');
  assert.deepEqual(classifyQuestionExposure({ type: 'table', table: { answers: { '0:1': '4' } } }).storedKeyFields, ['table.answers']);
  assert.deepEqual(classifyQuestionExposure({ type: 'graph', functionSpec: { m: 2, b: -1 } }).storedKeyFields, [], 'the data that draws a graph is not counted');
  assert.deepEqual(classifyQuestionExposure({ type: 'x', answerFields: [{ answer: '' }], hints: [] }), {
    storedKeyFields: [], choiceLabelKey: false, workedSolution: false, hints: false, answerBearingHelp: false,
  }, 'empty values are not exposure');
});

test('a choice label marks the answer only when the stored answer is one of its own options', () => {
  assert.equal(classifyQuestionExposure({ answerFields: [{ answer: 'Slope 2', options: ['Slope 1', 'Slope 2'] }] }).choiceLabelKey, true);
  assert.equal(classifyQuestionExposure({ answerFields: [{ answer: 'b', options: [{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }] }] }).choiceLabelKey, true);
  assert.equal(classifyQuestionExposure({ answerFields: [{ answer: '7', options: ['1', '2'] }] }).choiceLabelKey, false);
  assert.equal(classifyQuestionExposure({ answerFields: [{ answer: '7' }] }).choiceLabelKey, false, 'a typed answer is a stored key, not a choice label');
  const context = classifyQuestionExposure({ context: { shape: { value: 'linear', choices: ['linear', 'quadratic'] } } });
  assert.equal(context.choiceLabelKey, true);
  assert.deepEqual(context.storedKeyFields, ['context.*.value']);
});

test("a follow-through part's answer is a stored key, and the split leaves only the parts it names", () => {
  const part = { id: 'inequality', label: 'Using your slope of {slope}, write the inequality', followThrough: { from: ['slope'], answer: 'y > {slope}x + 3' } };
  assert.deepEqual(classifyQuestionExposure({ type: 'multiAnswer', answerFields: [{ id: 'slope' }, part] }).storedKeyFields,
    ['answerFields[].followThrough.answer']);
  assert.deepEqual(classifyQuestionExposure({ type: 'x', responseFields: [part] }).storedKeyFields, ['responseFields[].followThrough.answer']);
  assert.deepEqual(classifyQuestionExposure({ type: 'x', responses: [part] }).storedKeyFields, ['responses[].followThrough.answer']);
  assert.deepEqual(classifyQuestionExposure({ type: 'x', answerFields: [{ id: 'b', followThrough: { from: ['slope'] } }] }).storedKeyFields, [],
    'the names of the earlier parts alone are not a key');
  const question = { questionId: 'q1', type: 'multiAnswer', prompt: 'Graph it', answerFields: [{ id: 'slope', answer: '2' }, { ...part, answer: 'y > 2x + 3' }] };
  const { publicSections } = splitAssignment([{ id: 's1', activityRole: 'classwork', questions: [question] }]);
  const publicQuestion = publicSections[0].questions[0];
  assert.deepEqual(classifyQuestionExposure(publicQuestion).storedKeyFields, []);
  assert.deepEqual(publicQuestion.answerFields[1].followThrough, { from: ['slope'] });
});

test('worked solutions, hints and other answer-bearing help are their own columns', () => {
  const full = classifyQuestionExposure({
    solutionReview: { headline: 'Subtract 3' }, hints: ['Think about slope'], attemptFeedback: { wrong: 'Check the sign' },
  });
  assert.deepEqual([full.workedSolution, full.hints, full.answerBearingHelp], [true, true, true]);
  assert.equal(classifyQuestionExposure({ supportHints: ['x'] }).hints, true);
  assert.equal(classifyQuestionExposure({ guidedNotes: { steps: [{ text: 'worked example' }] } }).answerBearingHelp, true);
  assert.equal(classifyQuestionExposure({ stages: [{ workedSolution: 'deep' }] }).workedSolution, true);
  assert.equal(classifyQuestionExposure({ variants: [{ explanation: 'because' }] }).workedSolution, true);
});

test('grading outcome: what ingestion can grade as stored, Question Family slots apart, the rest device-only by reason', () => {
  assert.equal(gradingOutcomeFor({ type: 'numberLine', target: 3 }).outcome, GRADING_OUTCOME.DEVICE_ONLY);
  assert.match(gradingOutcomeFor({ type: 'numberLine', target: 3 }).reason, /numberLine/);
  assert.deepEqual(gradingOutcomeFor({ type: 'literal', generator: { kind: 'x' } }), { outcome: GRADING_OUTCOME.DEVICE_ONLY, reason: 'generated-question' });
  // An assignment's own template carries a generator too, but it is a family
  // slot: ingestion rebuilds the instance from the delivery pin.
  const template = { type: 'multiAnswer', prompt: '{{a}} + 1 = ?', answerFields: [{ id: 'v', answer: '{{v}}' }], generator: { parameters: { a: { type: 'int', min: 1, max: 9 } }, derived: { v: 'a + 1' } }, questionFamily: { scope: 'assignment' } };
  assert.deepEqual(gradingOutcomeFor(template), { outcome: GRADING_OUTCOME.FAMILY_SLOT, reason: 'family-template' });
  assert.deepEqual(gradingOutcomeFor({ ...template, teacherExcluded: true }), { outcome: GRADING_OUTCOME.EXCLUDED, reason: 'teacher-excluded' });
  assert.deepEqual(gradingOutcomeFor({ type: 'literal', variants: [{}] }), { outcome: GRADING_OUTCOME.DEVICE_ONLY, reason: 'variant-selection' });
  assert.deepEqual(gradingOutcomeFor({ type: 'literal', teacherExcluded: true }), { outcome: GRADING_OUTCOME.EXCLUDED, reason: 'teacher-excluded' });
});

test('variant mode: the section\'s own, else the assignment\'s, else personalized; none before V5', () => {
  const assignment = { schemaVersion: 5, variantPolicy: { mode: 'shared', sectionModes: { practice: 'adaptive' } } };
  assert.equal(sectionVariantMode(assignment, 'practice'), 'adaptive');
  assert.equal(sectionVariantMode(assignment, 'dol'), 'shared');
  assert.equal(sectionVariantMode({ schemaVersion: 5 }, 'dol'), 'personalized');
  assert.equal(sectionVariantMode({ questions: [] }, 'dol'), null);
});

// --- the repository's own lessons, against the design's independent count ------

const lessonFiles = () => {
  const files = [];
  const visit = (target) => {
    if (statSync(target).isDirectory()) readdirSync(target).sort().forEach((name) => visit(path.join(target, name)));
    else if (target.endsWith('.json')) files.push(target);
  };
  visit(path.join(repo, 'teacher-import-jsons'));
  visit(path.join(repo, 'docs/assignments'));
  testLessonFiles().forEach((file) => files.push(path.join(repo, file)));
  return files;
};

// The files the design counted, as its own per-file table (§1.2) lists them.
// A lesson added since is not part of a count taken before it existed; every
// file the design counted must still be one of the repository's lessons.
const designCountedFiles = () => {
  const design = readFileSync(path.join(repo, 'docs/handoffs/ANSWER_KEY_SERVER_SIDE_DESIGN.md'), 'utf8');
  const start = design.indexOf('### 1.2');
  assert.notEqual(start, -1, 'the design still has its §1.2 count');
  const section = design.slice(start, design.indexOf('\n### ', start + 1));
  return [...section.matchAll(/^\| `([^`]+\.json)` \|/gm)]
    .map(([, name]) => path.join(repo, name.startsWith('docs/') ? name : path.join('teacher-import-jsons', name)));
};

// Lessons added after the design counted its 16 files, our own test lessons
// among them, each with its own rows.
const AFTER_THE_DESIGN = Object.freeze({
  'Polynomial_Operations.json': {
    warmup: { questions: 3, withStoredKey: 3, serverGradable: 3, familySlots: 0, deviceOnly: 0, withHints: 3 },
    classwork: { questions: 11, withStoredKey: 7, serverGradable: 11, familySlots: 0, deviceOnly: 0, withHints: 11 },
    practice: { questions: 15, withStoredKey: 12, serverGradable: 15, familySlots: 0, deviceOnly: 0, withHints: 15 },
    dol: { questions: 3, withStoredKey: 1, serverGradable: 3, familySlots: 0, deviceOnly: 0, withHints: 0 },
  },
  // The Workshop's long and synthetic division items keep their key in the
  // tool's own fields (dividend, divisor), not a stored answer.
  'Polynomial_Division.json': {
    warmup: { questions: 3, withStoredKey: 3, serverGradable: 3, familySlots: 0, deviceOnly: 0, withHints: 3 },
    classwork: { questions: 11, withStoredKey: 4, serverGradable: 11, familySlots: 0, deviceOnly: 0, withHints: 11 },
    practice: { questions: 16, withStoredKey: 10, serverGradable: 16, familySlots: 0, deviceOnly: 0, withHints: 16 },
    dol: { questions: 3, withStoredKey: 1, serverGradable: 3, familySlots: 0, deviceOnly: 0, withHints: 0 },
  },
  // The Algebra II Honors DOL #2 review's Warm-Up, Practice and DOL items are
  // assignment-local Question Families. The stored template carries its
  // `generator` and is family-backed, so the report counts it as a family slot:
  // ingestion grades each student's instance, rebuilt from its delivery pin
  // (questionFamilyGrading.mjs). Two of the slots are the platform-family
  // Matrix Lab systems items.
  'District_DOL2_Absolute_Value_and_3x3_Systems_Review.json': {
    warmup: { questions: 4, withStoredKey: 4, serverGradable: 0, familySlots: 4, deviceOnly: 0, withHints: 4 },
    classwork: { questions: 11, withStoredKey: 8, serverGradable: 11, familySlots: 0, deviceOnly: 0, withHints: 11 },
    practice: { questions: 18, withStoredKey: 17, serverGradable: 0, familySlots: 18, deviceOnly: 0, withHints: 18 },
    dol: { questions: 7, withStoredKey: 6, serverGradable: 0, familySlots: 7, deviceOnly: 0, withHints: 0 },
  },
  // Solving Radical Equations — Honors, with its nine single-radical items on
  // the Step Algebra relation workspace instead of the Sign & Solution
  // Analyzer. The rows are the analyzer version's own, exactly: the new items
  // store no answer key (the server derives it from each student's own
  // equation), Warm-Up and DOL are family slots graded from the delivery pin,
  // and nothing is device-only.
  '5_Solving_Radical_Equations_Honors_Step_Algebra.json': {
    warmup: { questions: 3, withStoredKey: 3, serverGradable: 0, familySlots: 3, deviceOnly: 0, withHints: 3 },
    classwork: { questions: 10, withStoredKey: 6, serverGradable: 10, familySlots: 0, deviceOnly: 0, withHints: 10 },
    practice: { questions: 14, withStoredKey: 11, serverGradable: 9, familySlots: 5, deviceOnly: 0, withHints: 14 },
    dol: { questions: 3, withStoredKey: 3, serverGradable: 0, familySlots: 3, deviceOnly: 0, withHints: 0 },
  },
  // The Algebra II Honors Polynomials & Radicals Unit Test: a Test Cycle whose
  // only section is its review. The Test, Corrections and Retest are not
  // sections; the server issues them from the blueprint's secure families
  // (functions/seeds/secureAssessments/), so no Test key is in this file.
  // Every review item is graded on the server as stored; the sort board's key
  // is its valid sort, not a stored answer.
  '6_Unit_Test_Polynomials_Radicals_Honors.json': {
    review: { questions: 19, withStoredKey: 18, serverGradable: 19, familySlots: 0, deviceOnly: 0, withHints: 19 },
  },
});

// The Algebra II Polynomials and Radicals lessons and their Honors versions
// have their own tables below.
const LATER_LESSONS = path.join(repo, 'teacher-import-jsons', 'algebra2-polynomials-radicals') + path.sep;
const LATER_HONORS = path.join(repo, 'teacher-import-jsons', 'algebra2-polynomials-radicals-honors') + path.sep;

const exposureByRole = (files) => {
  const byRole = {};
  files.forEach((file) => {
    const { assignmentV5 } = parseAssignmentBlueprintText(readFileSync(file, 'utf8'));
    assignmentExposure(path.basename(file), assignmentV5).sections.forEach((section) => {
      const row = (byRole[section.role] ??= { questions: 0, withStoredKey: 0, serverGradable: 0, familySlots: 0, deviceOnly: 0, withHints: 0 });
      Object.keys(row).forEach((key) => { row[key] += section[key]; });
    });
  });
  return byRole;
};

test('lessons added after the design: each has its own expected rows, and every Warm-Up and DOL item is graded on the server', () => {
  const files = lessonFiles().filter((file) => path.basename(file) in AFTER_THE_DESIGN);
  assert.deepEqual(files.map((file) => path.basename(file)).sort(), Object.keys(AFTER_THE_DESIGN).sort());
  files.forEach((file) => {
    const byRole = exposureByRole([file]);
    assert.deepEqual(byRole, AFTER_THE_DESIGN[path.basename(file)], path.basename(file));
    // Graded as stored, or a Question Family slot graded per student from its
    // delivery pin at ingestion: never device-only. (A Test Cycle has no
    // Warm-Up or DOL: its only section is the review, held to the same rule.)
    Object.entries(byRole).forEach(([role, row]) => assert.equal(row.deviceOnly, 0, `${path.basename(file)} ${role}: nothing device-only`));
    ['warmup', 'dol', 'review'].filter((role) => byRole[role]).forEach((role) => {
      assert.equal(byRole[role].serverGradable + byRole[role].familySlots, byRole[role].questions, `${path.basename(file)} ${role}`);
      assert.equal(byRole[role].deviceOnly, 0, `${path.basename(file)} ${role}: nothing device-only`);
    });
  });
});

test('on the 16 lesson files it reproduces the design\'s count (§1.2): questions, stored keys, server-gradable, family slots', () => {
  const files = designCountedFiles();
  assert.equal(files.length, 16, 'the design counted 16 files');
  const lessons = new Set(lessonFiles());
  files.forEach((file) => assert.ok(lessons.has(file), `${path.relative(repo, file)} is still a lesson file`));
  const byRole = exposureByRole(files);
  // Design §1.2: Q / stored key / has hints / server can grade as stored.
  // Hints are one higher in Practice: the report also counts `supportHints`
  // (design §1.1 lists both), and one Absolute Value item has only those.
  // The design's one `generated-question` (footnote ¹) is the Absolute Value
  // bridge's own template, q_practice-absolute-value-focus_3_8: ingestion
  // grades it from its delivery pin, so the report counts a family slot.
  assert.deepEqual(byRole, {
    // The 3×3 systems Day 1 lesson has hints of its own since 2026-12-22: 2 on Classwork, 6 on Practice.
    // withHints counts authored hints. Module 1's follow-ups (2026-11-06) gave
    // seven items hints of their own instead of the generic ones: the District
    // DOL 1 review's Warm-Up 2-4, CW 12, PR 7 and PR 8, and the transformations bridge's
    // PR 3 (8 -> 11, 27 -> 28, 37 -> 40). The design's other counts are unchanged.
    warmup: { questions: 44, withStoredKey: 27, serverGradable: 42, familySlots: 2, deviceOnly: 0, withHints: 11 },
    classwork: { questions: 108, withStoredKey: 51, serverGradable: 105, familySlots: 3, deviceOnly: 0, withHints: 30 },
    practice: { questions: 110, withStoredKey: 55, serverGradable: 107, familySlots: 3, deviceOnly: 0, withHints: 46 },
    dol: { questions: 45, withStoredKey: 30, serverGradable: 44, familySlots: 1, deviceOnly: 0, withHints: 0 },
  });
});

test('the five Algebra II Polynomials and Radicals lessons: every template is a family slot, and nothing is device-only', () => {
  const files = lessonFiles().filter((file) => file.startsWith(LATER_LESSONS));
  assert.equal(files.length, 5);
  // Warm-Up and DOL are the assignment's own templates throughout, and so are
  // 17 Practice items; every other question is graded by the server as stored.
  assert.deepEqual(exposureByRole(files), {
    warmup: { questions: 15, withStoredKey: 14, serverGradable: 0, familySlots: 15, deviceOnly: 0, withHints: 15 },
    classwork: { questions: 50, withStoredKey: 37, serverGradable: 50, familySlots: 0, deviceOnly: 0, withHints: 50 },
    practice: { questions: 67, withStoredKey: 54, serverGradable: 50, familySlots: 17, deviceOnly: 0, withHints: 67 },
    dol: { questions: 10, withStoredKey: 10, serverGradable: 0, familySlots: 10, deviceOnly: 0, withHints: 0 },
  });
});

test('their five Honors versions: the audited SAT items are family slots too, and nothing is device-only', () => {
  // The five lessons' Honors versions; a lesson added beside them later has its own rows above.
  const files = lessonFiles().filter((file) => file.startsWith(LATER_HONORS) && !(path.basename(file) in AFTER_THE_DESIGN));
  assert.equal(files.length, 5);
  // Warm-Up and DOL are the assignment's own templates, as in the regular
  // lessons. In Practice, 20 more templates and the 10 audited SAT items (two
  // per lesson) are family slots, which ingestion rebuilds from the delivery pin.
  assert.deepEqual(exposureByRole(files), {
    warmup: { questions: 15, withStoredKey: 15, serverGradable: 0, familySlots: 15, deviceOnly: 0, withHints: 15 },
    classwork: { questions: 53, withStoredKey: 43, serverGradable: 53, familySlots: 0, deviceOnly: 0, withHints: 53 },
    practice: { questions: 69, withStoredKey: 65, serverGradable: 39, familySlots: 30, deviceOnly: 0, withHints: 69 },
    dol: { questions: 15, withStoredKey: 15, serverGradable: 0, familySlots: 15, deviceOnly: 0, withHints: 0 },
  });
});

// --- the report against a database that refuses every write ---------------------

const WRITE_METHODS = new Set(['set', 'update', 'delete', 'create', 'add', 'batch', 'runTransaction', 'bulkWriter', 'recursiveDelete', 'bundle']);

const readOnlyStore = (documents) => {
  const attempts = [];
  const guard = (target, label) => new Proxy(target, {
    get(object, property) {
      if (WRITE_METHODS.has(property)) {
        return () => { attempts.push(`${label}.${String(property)}`); throw new Error(`write refused: ${label}.${String(property)}`); };
      }
      return object[property];
    },
  });
  // A field mask is applied as Firestore applies it: only the named paths come back.
  const masked = (data, fields) => {
    if (!fields) return structuredClone(data);
    const out = {};
    fields.forEach((field) => {
      const parts = field.split('.');
      let source = data;
      for (const part of parts) source = source?.[part];
      if (source === undefined) return;
      let target = out;
      parts.slice(0, -1).forEach((part) => { target[part] ??= {}; target = target[part]; });
      target[parts.at(-1)] = structuredClone(source);
    });
    return out;
  };
  const masks = [];
  const snapshot = (docPath, fields = null) => {
    const data = documents.get(docPath);
    return { id: docPath.split('/').at(-1), exists: data !== undefined, ref: { path: docPath }, data: () => (data === undefined ? undefined : masked(data, fields)) };
  };
  const reads = [];
  const query = (collectionPath, state = { limit: Infinity, after: null, ordered: false, fields: null }) => guard({
    orderBy: () => query(collectionPath, { ...state, ordered: true }),
    select: (...fields) => { masks.push(fields); return query(collectionPath, { ...state, fields }); },
    limit: (count) => query(collectionPath, { ...state, limit: count }),
    startAfter: (doc) => query(collectionPath, { ...state, after: doc }),
    get: async () => {
      reads.push(collectionPath);
      let rows = [...documents.keys()].filter((key) => key.startsWith(`${collectionPath}/`) && !key.slice(collectionPath.length + 1).includes('/')).sort();
      if (state.after) rows = rows.slice(rows.indexOf(state.after.ref.path) + 1);
      return { docs: rows.slice(0, state.limit).map((key) => snapshot(key, state.fields)) };
    },
  }, `query(${collectionPath})`);
  const docRef = (docPath) => guard({ id: docPath.split('/').at(-1), path: docPath, get: async () => snapshot(docPath) }, `doc(${docPath})`);
  const db = guard({
    collection: (name) => guard({ ...query(name), doc: (id) => docRef(`${name}/${id}`) }, `collection(${name})`),
    getAll: async (...args) => {
      reads.push('getAll');
      const options = args.at(-1)?.fieldMask ? args.pop() : {};
      if (options.fieldMask) masks.push(options.fieldMask);
      return args.map((ref) => snapshot(ref.path, options.fieldMask || null));
    },
  }, 'db');
  return { db, attempts, reads, masks };
};

const seeded = () => {
  const docs = new Map();
  docs.set('assignments/A-dol', {
    title: 'Lesson 3', schemaVersion: 5, assignedClassIds: ['c1', 'c2'],
    // Per-student fields an assignment can still carry: never read.
    studentOverrides: { S1: { lateDueAt: 'per-student-secret' } },
    excusedStudentIds: ['S1-per-student-secret'],
    dol: { attemptGrantsByStudentId: { S1: 'per-student-secret' } },
    audienceHistory: [{ studentId: 'S1-per-student-secret' }],
    variantPolicy: { mode: 'shared', sectionModes: { practice: 'adaptive' } },
    sections: [
      { id: 'dol', role: 'dol', title: 'Exit Ticket', questions: [
        { type: 'multiAnswer', questionId: 'd1', answerFields: [{ id: 'f', answer: 'B', options: ['A', 'B'] }] },
        { type: 'numberLine', questionId: 'd2', target: 3 },
      ] },
      { id: 'pr', role: 'practice', title: 'Practice', questions: [
        { type: 'literal', questionId: 'p1', acceptedAnswers: ['2'], hints: ['h'], solutionReview: { headline: 's' } },
        { type: 'graph', questionId: 'p2', functionSpec: { m: 1 } },
      ] },
    ],
  });
  docs.set('assignments/B-legacy', { title: 'Old flat lesson', questions: [{ type: 'literal', answer: '5', activityRole: 'classwork' }, { type: 'literal' }] });
  // A grade document the report must never read.
  docs.set('grades/S1', { displayName: 'never read', gradesByAssignment: { 'A-dol': {} } });
  return readOnlyStore(docs);
};

test('the store really refuses writes (so the report test below would have caught one)', () => {
  const { db, attempts } = seeded();
  assert.throws(() => db.collection('assignments').doc('a').set({}), /write refused/);
  assert.throws(() => db.batch(), /write refused/);
  assert.equal(attempts.length, 2);
});

test('the report: per assignment and section role, totals by role and variant mode; reads assignments only; never a write', async () => {
  const { db, attempts, reads, masks } = seeded();
  const report = await runAssignmentKeyExposureReport({ db, pageSize: 1, now: () => Date.UTC(2026, 9, 16, 12) });
  assert.deepEqual(attempts, []);
  assert.ok(masks.length >= 1 && masks.every((mask) => JSON.stringify(mask) === JSON.stringify(ASSIGNMENT_FIELDS)), 'every read is field-masked');
  for (const field of ['studentOverrides', 'excusedStudentIds', 'dol', 'audienceHistory']) assert.ok(!ASSIGNMENT_FIELDS.includes(field), field);
  assert.doesNotMatch(JSON.stringify(report), /per-student-secret/);
  assert.ok(reads.every((entry) => entry === 'assignments'), `reads: ${reads.join(', ')}`);
  assert.deepEqual(Object.keys(report), ['tool', 'version', 'readOnly', 'startedAt', 'assignmentFilter', 'missingAssignments', 'fieldLists', 'notes', 'totals', 'assignments']);
  assert.equal(report.readOnly, true);
  assert.equal(report.startedAt, '2026-10-16T12:00:00.000Z');
  assert.deepEqual(report.assignments.map((entry) => entry.assignmentId), ['A-dol', 'B-legacy'], 'paging reached past the first page');

  const [lesson, legacy] = report.assignments;
  assert.equal(lesson.assignedClassCount, 2);
  assert.deepEqual(lesson.sections.map(({ role, variantMode, questions }) => [role, variantMode, questions]), [['dol', 'shared', 2], ['practice', 'adaptive', 2]]);
  const [dol, practice] = lesson.sections;
  assert.deepEqual(
    [dol.withStoredKey, dol.withChoiceLabelKey, dol.withWorkedSolution, dol.withHints, dol.deviceOnly],
    [2, 1, 0, 0, 1],
  );
  assert.deepEqual(dol.storedKeyFields, { 'answerFields[].answer': 1, target: 1 });
  assert.equal(Object.keys(dol.deviceOnlyReasons).length, 1);
  assert.match(Object.keys(dol.deviceOnlyReasons)[0], /numberLine/);
  assert.deepEqual([practice.withStoredKey, practice.withWorkedSolution, practice.withHints], [1, 1, 1]);
  assert.equal(lesson.questions, 4, 'assignment totals add up its sections');
  assert.equal(lesson.withStoredKey, 3);

  assert.equal(legacy.schemaVersion, null);
  assert.deepEqual(legacy.sections.map(({ role, variantMode, questions, withStoredKey }) => [role, variantMode, questions, withStoredKey]), [['classwork', null, 1, 1], ['legacy', null, 1, 0]], 'a pre-V5 flat document is reported too, by each question\'s own role');

  assert.equal(report.totals.assignments, 2);
  assert.equal(report.totals.questions, 6);
  assert.equal(report.totals.withStoredKey, 4);
  assert.deepEqual(Object.keys(report.totals.byRole).sort(), ['classwork', 'dol', 'legacy', 'practice']);
  assert.equal(report.totals.byRole.dol.sections, 1);
  assert.equal(report.totals.byRole.dol.withChoiceLabelKey, 1);
  assert.deepEqual(report.totals.byVariantMode, { dol: { shared: 1 }, practice: { adaptive: 1 }, classwork: { 'not-v5': 1 }, legacy: { 'not-v5': 1 } });
  assert.doesNotMatch(JSON.stringify(report), /never read/, 'nothing about a student is in the report');
});

test('named assignments are read by id, and a missing one is listed, not fatal', async () => {
  const { db, attempts, reads, masks } = seeded();
  const report = await runAssignmentKeyExposureReport({ db, assignmentIds: ['B-legacy', 'gone'] });
  assert.deepEqual(attempts, []);
  assert.deepEqual(masks, [[...ASSIGNMENT_FIELDS]], 'a by-id read is field-masked too');
  assert.deepEqual(reads, ['getAll']);
  assert.deepEqual(report.assignments.map((entry) => entry.assignmentId), ['B-legacy']);
  assert.deepEqual(report.missingAssignments, ['gone']);
  assert.deepEqual(report.assignmentFilter, ['B-legacy', 'gone']);
});

test('the script has no write mode, no Firestore write call, and writes only under release-reports/ (gitignored)', () => {
  const source = executableSource(readFileSync(path.join(repo, 'scripts/report-assignment-key-exposure.mjs'), 'utf8'))
    // Not Firestore: app.delete() closes the Admin SDK's channels.
    .replace(/\bapp\.delete\(\)/g, 'app-close()')
    // Not Firestore: the in-memory Sets and the Map that group a document.
    .replace(/\b(storedKeyFields|seen)\.add\(/g, 'set-add(')
    .replace(/\bbyRole\.set\(/g, 'map-set(');
  assert.doesNotMatch(source, /\.(set|update|delete|create|add|batch|runTransaction|bulkWriter|recursiveDelete)\(/);
  assert.doesNotMatch(source, /--execute|--write|--apply|--out\b/);
  assert.equal((source.match(/writeFileSync\(/g) || []).length, 1, 'one local file write');
  assert.match(source, /writeFileSync\(reportPath, /);
  assert.match(source, /const reportPath = reportFilePath\(report\.startedAt\);/);
  const file = reportFilePath('2026-10-16T12:00:00.000Z');
  assert.equal(path.relative(path.join(repo, REPORT_DIR), file), 'assignment-key-exposure-2026-10-16T12-00-00-000Z.json');
  assert.match(readFileSync(path.join(repo, '.gitignore'), 'utf8'), /^release-reports\/?$/m);
  assert.throws(() => parseReportArgs(['--project', 'p', '--execute']), /no write mode/);
  assert.throws(() => parseReportArgs(['--project', 'p', '--out', 'x']), /no write mode/);
  assert.throws(() => parseReportArgs(['--assignment', 'a']), /--project is required/);
  assert.throws(() => parseReportArgs(['--project', 'p', '--page-size', '0']), /--page-size/);
  assert.deepEqual(parseReportArgs(['--project', 'p', '--assignment', 'a', '--assignment', 'a']), { help: false, project: 'p', assignmentIds: ['a'], pageSize: 100 });
});
