// What each count of scripts/report-tool-data-gaps.mjs judges, one stored
// question at a time. The command itself, on a Firestore emulator, is
// tests/integration/toolDataGapsReport.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countLines, gatherToolDataGaps, questionToolData } from '../../scripts/lib/toolDataGapsReport.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { generateQuestion } from '../../src/problemGenerator.js';
import { readOnlyStore } from './helpers/readOnlyFirestore.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const judged = (question) => {
  const { gaps, agreed, filled, drawnOver, unbuilt } = questionToolData({ prompt: 'P', questionId: 'q', ...question });
  assert.equal(unbuilt, false, 'the question was built');
  return { gaps, agreed, filled, drawnOver };
};
const NOTHING = { gaps: [], agreed: [], filled: [], drawnOver: false };
const quadratic = { type: 'quadratic', a: 2, h: 2, k: -8 };
const line = { type: 'linear', a: 3, h: 0, k: -7 };
const without = (source, field) => Object.fromEntries(Object.entries(source).filter(([name]) => name !== field));

const COMPLETE = {
  factoring: { type: 'polynomialWorkshop', mode: 'factorQuadratic', coefficients: [1, 7, 12] },
  graphAnalysis: { type: 'graphAnalysis', functionSpec: quadratic },
  functionGraph: { type: 'functionGraph', functionSpec: { type: 'linear', m: 2, b: -8 } },
  investigation: { type: 'functionInvestigation2', mode: 'features', function: quadratic },
  inverse: { type: 'inverseCompositionLab', mode: 'inverse', f: line },
  operations: { type: 'functionOperationsLab', f: quadratic, g: { type: 'linear', a: 4, h: 1, k: -3 }, operations: ['sum'] },
  transformations: { type: 'transformationsLab', function: quadratic, target: { type: 'quadratic', a: 1, h: 0, k: 0 } },
  region: { type: 'systemsWorkspace', mode: 'inequalities', inequalities: [{ m: 1, b: 2, relation: '>=' }, { m: -2, b: 5, relation: '<' }], testPoint: { x: 0, y: 3 } },
  matrices: { type: 'matrixLab', mode: 'operate', matrices: { A: { rows: [[1, 2], [3, 4]] }, B: { rows: [[5, 6], [7, 8]] } }, operation: 'add', left: 'A', right: 'B' },
  radical: { type: 'radicalWorkshop', mode: 'toExponent', index: 3, base: 'x', power: 5 },
  radicalEquation: { type: 'signSolutionAnalyzer', mode: 'radicalSolve', radicalEquation: { radicand: { m: 1, b: 6 }, rhs: { m: 1, b: 0 } } },
  parabola: { type: 'parabolaGeometryLab', mode: 'features', h: 2, k: 3, p: 1, orientation: 'vertical' },
  interval: { type: 'intervalNumberLine', intervals: [{ min: 1, max: 4, minClosed: true, maxClosed: false }] },
};

test('a question with all its numbers is in no count', () => {
  Object.entries(COMPLETE).forEach(([name, question]) => assert.deepEqual(judged(question), NOTHING, name));
  // Two standard-form boundaries: nothing is left out.
  assert.deepEqual(judged({ ...COMPLETE.region, inequalities: [{ A: 1, B: 2, C: 3, relation: '<=' }, { m: 1, b: 2, relation: '>=' }] }), NOTHING);
});

test("the tool's own example is counted as the example, whatever else is read", () => {
  const { gaps } = judged({ type: 'polynomialWorkshop', mode: 'factorQuadratic', polynomial: 'x^2+7x+12' });
  assert.deepEqual(gaps, ['polynomialWorkshop: coefficients missing']);
  // A base, a relation and a kind have no agreed value: these are not to be looked at, they are wrong.
  assert.deepEqual(judged({ ...COMPLETE.functionGraph, functionSpec: { type: 'exponential', a: 1, h: 0, k: 0 } }), { ...NOTHING, gaps: ['functionGraph: functionSpec.base missing'] });
  // Nor has a number written under a name the engine does not read: this one draws y = x.
  assert.deepEqual(judged({ ...COMPLETE.functionGraph, functionSpec: { type: 'linear', slope: 2, intercept: 5 } }).gaps, ['functionGraph: functionSpec.a missing', 'functionGraph: functionSpec.k missing']);
});

test('every variant is judged, and what cannot be built or is not read is reported', () => {
  const factoring = { type: 'polynomialWorkshop', mode: 'factorQuadratic', prompt: 'P', questionId: 'q' };
  const { gaps } = judged({ ...factoring, variants: [{ coefficients: [1, 7, 12] }, { polynomial: 'x^2+5x+6' }] });
  assert.deepEqual(gaps, ['polynomialWorkshop: coefficients missing'], 'the second of two variants');
  const unread = { ...COMPLETE.graphAnalysis, prompt: 'P', questionId: 'q', functionSpec: { ...quadratic, vertexX: 2 } };
  assert.equal(questionToolData(unread).unread, true);
  assert.equal(questionToolData({ ...unread, functionSpec: quadratic }).unread, false);
  const unbuildable = { type: 'numeric', prompt: 'P', questionId: 'q', questionFamily: { id: 'no-such-family', scope: 'assignment' } };
  assert.equal(questionToolData(unbuildable).unbuilt, true);
});

test('each number a tool has an agreed value for is counted when it is left out, by name', () => {
  const CASES = [
    [{ ...COMPLETE.graphAnalysis, functionSpec: without(quadratic, 'h') }, 'graphAnalysis: functionSpec.h left out'],
    [{ ...COMPLETE.functionGraph, functionSpec: { type: 'linear', m: 2 } }, 'functionGraph: functionSpec.b left out'],
    [{ type: 'functionInvestigation2', mode: 'compare', left: quadratic, right: without(quadratic, 'k'), x: 2 }, 'functionInvestigation2: right.k left out'],
    [{ ...COMPLETE.operations, g: { type: 'linear', a: 4, k: -3 } }, 'functionOperationsLab: g.h left out'],
    [{ ...COMPLETE.transformations, function: without(quadratic, 'a') }, 'transformationsLab: function.a left out'],
    [without(COMPLETE.parabola, 'orientation'), 'parabolaGeometryLab: orientation left out'],
    [{ ...COMPLETE.radicalEquation, radicalEquation: { radicand: { m: 1, b: 6 }, rhs: { m: 1 } } }, 'signSolutionAnalyzer: radicalEquation.rhs.b left out'],
    [without(COMPLETE.matrices, 'operation'), 'matrixLab: operation left out'],
    [without(COMPLETE.radical, 'index'), 'radicalWorkshop: index left out'],
    [without(COMPLETE.radical, 'power'), 'radicalWorkshop: power left out'],
    [{ ...COMPLETE.interval, intervals: [{ min: 1, max: 4, minClosed: true }] }, 'intervalNumberLine: intervals[].maxClosed left out'],
  ];
  CASES.forEach(([question, field]) => assert.deepEqual(judged(question).agreed, [field]));
});

test('a line the import may have filled in is counted apart, and so is a line meant that way', () => {
  assert.deepEqual(judged({ ...COMPLETE.inverse, f: { ...line, k: 0 } }), { ...NOTHING, filled: ['inverseCompositionLab: f.k stored as 0'] });
  assert.deepEqual(judged({ ...COMPLETE.functionGraph, functionSpec: { type: 'linear', m: 1, b: 4 } }), { ...NOTHING, filled: ['functionGraph: functionSpec.m stored as 1'] });
});

test("a number line is counted when its author's numbers are drawn over, and not when it draws from a range", () => {
  const authored = { type: 'numberLine', prompt: 'P', questionId: 'q', choices: [3, 4, 5], answer: 5 };
  assert.equal(judged(authored).drawnOver, true);
  // An old record's own target; import stores `answer`.
  ['target', 'correctAnswer'].forEach((name) => assert.equal(judged({ type: 'numberLine', [name]: 5 }).drawnOver, true, name));
  assert.equal(judged({ type: 'numberLine', generator: { targetRange: [-5, 5], spacing: 1 }, answer: 5 }).drawnOver, false);
  assert.equal(judged({ type: 'numberLine' }).drawnOver, false, 'an author who gave no numbers lost none');
  // Why it is under WRONG: no student is asked for the author's 5.
  const targets = ['a', 'b', 'c', 'd'].map((student) => generateQuestion(authored, `${student}|variant:0`).target);
  assert.ok(targets.every(Number.isFinite));
  assert.ok(new Set(targets).size > 1, 'the target differs from student to student');
});

// Why the left-out numbers are to be looked at: the same right answer, on the
// question as written and as stored when one number sat under a name the
// import dropped.
test('a right answer is marked wrong when the number left out was one the author wrote', () => {
  const marked = (question, work) => {
    const result = gradeServerResponse({ question, response: buildToolResponse({ question, toolId: question.type, contractVersion: 1, work }) });
    assert.equal(result.graded, true);
    return result.isCorrect;
  };
  const right = { coefficient: '1', base: 'x', numerator: '5', denominator: '3' };
  assert.equal(marked(COMPLETE.radical, right), true);
  assert.equal(marked(without(COMPLETE.radical, 'index'), right), false);
  const composed = { type: 'inverseCompositionLab', mode: 'composition', f: { type: 'linear', a: 2, h: 0, k: 5 }, g: { type: 'linear', a: 3, h: 0, k: -4 } };
  const both = { x: '6', fogAnswer: '33', gofAnswer: '47' };
  assert.equal(marked(composed, both), true);
  assert.equal(marked({ ...composed, f: { ...composed.f, k: 0 } }, both), false);
});

test('a question that is known to be wrong is not also one to look at', () => {
  const both = { ...COMPLETE.operations, type: 'inverseCompositionLab', mode: 'composition', f: { type: 'exponential', a: 1 }, g: { type: 'quadratic', a: 2 } };
  assert.deepEqual(judged(both), { ...NOTHING, gaps: ['inverseCompositionLab: f.base missing'] });
  // An inequality's m or b left out was once one to look at: it is read as 0, a region nobody wrote.
  const region = { ...COMPLETE.region, inequalities: [{ m: 1, relation: '>=' }, { m: -2, b: 5, relation: '<' }] };
  assert.deepEqual(judged(region), { ...NOTHING, gaps: ['systemsWorkspace: inequalities[].b missing'] });
});

const SAMPLE = { type: 'polynomialWorkshop', mode: 'factorQuadratic', prompt: 'Factor x^2 - 3x - 4.', questionId: 'q1', coeffs: [1, -3, -4] };
const SOUND = { type: 'polynomialWorkshop', mode: 'factorQuadratic', prompt: 'Factor x^2 - 3x - 4.', questionId: 'q1', coefficients: [1, -3, -4] };

test('the count reads two collections by mask, writes nothing, and prints only numbers', async () => {
  const lesson = (...questions) => ({ sections: [{ questions }] });
  const { db, attempts, masks } = readOnlyStore(new Map([
    ['assignments/lesson-one', { ...lesson(SAMPLE, SOUND), title: 'SECRET', district: 'north', assignedClassIds: ['SECRET'] }],
    ['assignments/two', { ...lesson(SAMPLE), questions: [SAMPLE], district: 'north', assignedClassIds: ['SECRET'], archived: true }],
    ['assignments/three', { questions: [{ ...SOUND, variants: [{ coefficients: null }] }] }],
    ['assignmentAuthoringDrafts/four', { district: 'south', authoringDraft: { canonicalJson: JSON.stringify(lesson(SAMPLE)) } }],
    ['assignmentAuthoringDrafts/five', { district: 'south' }],
  ]));
  const counted = await gatherToolDataGaps({ db, documentIdField: '__name__', pageSize: 2 });
  assert.deepEqual(attempts, []);
  assert.deepEqual([...new Set(masks.map(([collection]) => collection))].sort(), ['assignmentAuthoringDrafts', 'assignments']);
  assert.ok(masks.every(([, fields]) => !fields.some((field) => /title|student|owner|email/i.test(field))));
  const { north, south } = counted.districts;
  assert.equal(north.assignments.gaps.questions, 2, 'a flat copy of the sections is not counted twice');
  assert.equal(north.assignments.gaps.assignedQuestions, 1, 'an archived lesson is not assigned');
  assert.equal(south.drafts.gaps.questions, 1);
  assert.equal(south.drafts.unreadable, 1);
  const printed = countLines(counted).join('\n');
  assert.doesNotMatch(printed, /SECRET|x\^2|lesson-one/);
  const source = ['scripts/report-tool-data-gaps.mjs', 'scripts/lib/toolDataGapsReport.mjs', 'scripts/lib/toolDataAgreedValues.mjs']
    .map((path) => executableSource(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'))).join('\n');
  assert.doesNotMatch(source, /\.(set|update|delete|create|add|batch|runTransaction|bulkWriter)\(\s*(?:db|\{|ref)/);
});

// The two lines that say how much was not judged or not read, as printed.
test('questions that could not be built, or carry a field no tool reads, are totalled and printed', async () => {
  const lesson = (...questions) => ({ sections: [{ questions }] });
  const unbuildable = { type: 'numeric', prompt: 'P', questionId: 'q', questionFamily: { id: 'no-such-family', scope: 'assignment' } };
  const unread = { type: 'graphAnalysis', prompt: 'P', questionId: 'q', functionSpec: { ...quadratic, vertexX: 2 } };
  const { db } = readOnlyStore(new Map([
    ['assignments/one', { ...lesson(unbuildable, unbuildable, unread, SOUND), district: 'north' }],
    ['assignments/two', { ...lesson(unread, unread, { ...unbuildable, teacherExcluded: true }), district: 'north' }],
    ['assignmentAuthoringDrafts/three', { district: 'north', authoringDraft: { canonicalJson: JSON.stringify(lesson(unbuildable)) } }],
  ]));
  const counted = await gatherToolDataGaps({ db, documentIdField: '__name__', pageSize: 2 });
  const { assignments, drafts } = counted.districts.north;
  assert.deepEqual([assignments.questions, assignments.questionsNotBuilt, assignments.questionsWithUnreadFields], [6, 2, 3]);
  assert.deepEqual([drafts.questions, drafts.questionsNotBuilt, drafts.questionsWithUnreadFields], [1, 1, 0]);
  const printed = (label) => countLines(counted).filter((text) => text.trim().startsWith(label)).map((text) => Number(text.match(/ (\d+)$/)[1]));
  assert.deepEqual(printed('questions that could not be built, so not judged'), [2, 1]);
  assert.deepEqual(printed('questions with a data field no tool reads'), [3, 0]);
});
