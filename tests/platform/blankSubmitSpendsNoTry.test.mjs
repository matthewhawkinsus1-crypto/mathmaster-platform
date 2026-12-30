/*
 * SUBMIT WITH NOTHING ENTERED NEVER SPENDS A TRY.
 *
 * Seventeen tools let a student press Submit before entering anything, and the
 * empty work was marked: wrong for most, 75% for a rewrite nobody had begun.
 * One rule per tool (blankRules.mjs, read by blankWork.mjs) now answers
 * "is there an answer here?" for the screen and for the server.
 *
 * GENERATED: every registry tool is rendered in every mode its declaration
 * names, and the rule is held against the work the REAL screen reports before
 * a student touches it — so a tool that opens with a value of its own, or a
 * mode added without a question here, fails. The other direction is held by the
 * drafts recorded from students' real edits: an answer is never called blank.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { BLANK_RULES, toolWorkIsBlank } from '../../functions/shared/serverGrading/blankRules.mjs';
import { BLANK_RESPONSE_MESSAGE, workIsBlank } from '../../functions/shared/serverGrading/blankWork.mjs';
import { GRADING_MANIFEST, TOOL_GRADING_DECLARATIONS } from '../../functions/shared/serverGrading/gradingManifest.mjs';
import { SHARED, declareTool, resolveToolMode } from '../../functions/shared/serverGrading/toolGraderDefinition.mjs';
import { gradeServerResponse, gradeToolWork, serverResponseIsBlank } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { buildIngestedAttempt } from '../../functions/shared/submissionIngestion.mjs';
import { pathResponseIsBlank } from '../../functions/shared/pathBlankResponse.mjs';
import { resolveTransformationsQuestion } from '../../functions/shared/toolMath/transformations/transformationsMath.mjs';
import { BLANK_OPENING_SCENES } from './fixtures/blankOpeningScenes.mjs';
import { createRequire } from 'node:module';
import { errorText, openToolDraftRenderer } from './helpers/toolDraftRender.mjs';

const { blankResponseMessage } = createRequire(import.meta.url)('../../functions/lib/blankResponse.js');
const REWRITE = Object.freeze({ type: 'stepAlgebra2', mode: 'rewriteLinearForm', targetForm: 'factoredLinear', equation: 'y = 15x - 45', questionId: 'rewrite', prompt: 'Rewrite it.' });
const UNTOUCHED_REWRITE = Object.freeze({ equation: { left: 'y', right: '15x - 45' }, steps: [] });

const attempt = (question, response, { canonicalRecord = null } = {}) => buildIngestedAttempt({
  envelope: {
    kind: 'ordinarySubmission', studentId: 's1', assignmentId: 'a1', questionIndex: 0, questionId: question.questionId,
    activityRole: 'classwork', capturedAt: 1_800_000_000_000, response,
    // What a device running an older build claims.
    claim: { isCorrect: true, partialCredit: 100, status: 'correct' },
  },
  assignment: { id: 'a1', questions: [question] },
  question, canonicalRecord, gradeDocument: { classId: 'c1', gradesByAssignment: {} }, ingestedAt: 1_800_000_005_000,
});

test('Step Algebra: a rewrite submitted untouched records nothing, where it used to earn 75%', () => {
  const response = buildToolResponse({ toolId: 'stepAlgebra2', mode: 'rewriteLinearForm', work: UNTOUCHED_REWRITE });
  const grading = gradeServerResponse({ question: REWRITE, response });
  assert.equal(grading.graded, true);
  assert.equal(grading.isCorrect, false);
  // The parts still read 3 of 4 true of the printed equation: this is the
  // credit the refusal keeps out of the record.
  assert.equal(grading.score, 0.75);
  assert.equal(grading.blank, true);
  assert.equal(grading.isComplete, false, 'a deadline never submits it either');

  const existing = { status: 'incorrect', totalAttempts: 1, attemptCount: 1, partialCredit: 40 };
  const built = attempt(REWRITE, response, { canonicalRecord: existing });
  assert.equal(built.blocked, false);
  assert.equal(built.blank, true);
  assert.equal(built.reason, 'blank-response');
  assert.deepEqual([built.record.totalAttempts, built.record.attemptCount, built.record.partialCredit], [1, 1, 40], 'the record is the one already there');
  assert.equal(built.evidenceEvent, undefined);
  assert.equal(built.classworkGrade, undefined);

  // The first real step is an attempt again.
  const started = buildToolResponse({ toolId: 'stepAlgebra2', mode: 'rewriteLinearForm', work: { equation: { left: 'y', right: '15(x - 3)' }, steps: [{ kind: 'factor' }] } });
  assert.notEqual(attempt(REWRITE, started).blank, true);
});

let renderer;
let recorded;
before(async () => {
  renderer = await openToolDraftRenderer({ cacheName: 'blank-submit' });
  recorded = JSON.parse(await readFile(new URL('./fixtures/toolDraftValidRecords.json', import.meta.url), 'utf8')).scenes;
});
after(() => renderer?.close());

const allScenes = () => [
  ...renderer.scenes,
  ...BLANK_OPENING_SCENES.map((question) => ({ prompt: 'Prompt.', ...question, questionId: question.id, toolId: question.type })),
];
// A tool behind a build switch is in no manifest while it is off, so its own
// declaration file is read: `<toolId>Declaration`, built on first use.
const DECLARATIONS = new URL('../../functions/shared/serverGrading/declarations/', import.meta.url);
const switchedDeclaration = async (toolId) => {
  const build = (await import(new URL(`${toolId}.mjs`, DECLARATIONS)))[`${toolId}Declaration`];
  assert.equal(typeof build, 'function', `${toolId}.mjs exports ${toolId}Declaration`);
  return build();
};
const declarationOf = async (question) => TOOL_GRADING_DECLARATIONS[question.type] || switchedDeclaration(question.type);
const judge = (declaration, question, work) => {
  const grading = TOOL_GRADING_DECLARATIONS[question.type] ? gradeToolWork({ toolId: question.type, question, work }) : null;
  return { blank: grading?.blank === true || toolWorkIsBlank(question.type, declaration, question, work), grading };
};

test('GENERATED: every registry tool, in every mode it declares, opens holding no answer', async () => {
  const opened = new Map();
  const wrong = [];
  for (const question of allScenes()) {
    const declaration = await declarationOf(question);
    const view = await renderer.open(question);
    assert.deepEqual(errorText(view), [], `${question.id} renders`);
    if (!view.works.length) continue;
    const mode = resolveToolMode(declaration, question);
    if (!opened.has(question.type)) opened.set(question.type, new Set());
    opened.get(question.type).add(mode);
    const { blank, grading } = judge(declaration, question, view.works[0]);
    if (!blank) wrong.push(`${question.id} (${mode}): ${JSON.stringify(view.works[0]).slice(0, 200)}`);
    if (grading?.isComplete) wrong.push(`${question.id} (${mode}): a deadline would submit it`);
  }
  assert.deepEqual(wrong, [], 'an untouched screen must not hold an answer: name what the screen fills in its rule (blankRules.mjs)');
  const unopened = Object.entries(TOOL_GRADING_DECLARATIONS).flatMap(([toolId, declaration]) => (
    Object.entries(declaration.modes).filter(([mode, support]) => support.authority === SHARED.authority && !opened.get(toolId)?.has(mode)).map(([mode]) => `${toolId}.${mode}`)
  ));
  assert.deepEqual(unopened, [], 'every marked mode needs a question in fixtures/blankOpeningScenes.mjs');
});

/*
 * Real edits that leave the ANSWER empty: a method picked, a step begun beside
 * boxes still empty, a formula typed in the calculator with no regression run.
 * None of it reaches the mark, so the press spends nothing. Any other scene
 * here is a rule calling a student's answer blank.
 */
const WORKING_WITH_NO_ANSWER = Object.freeze(['regressionCalculator', 'systemsWorkspace', 'stepAlgebra2']);

test('GENERATED: work recorded from real edits is never called blank while it holds an answer', async () => {
  let held = 0;
  const wrong = [];
  for (const scene of renderer.scenes) {
    const declaration = await declarationOf(scene);
    for (const record of recorded[scene.id] || []) {
      const view = await renderer.open(scene, { record });
      const work = view.works.at(-1);
      if (work === undefined) continue;
      const { blank, grading } = judge(declaration, scene, work);
      if (!blank) { held += 1; continue; }
      if (!WORKING_WITH_NO_ANSWER.includes(scene.type)) wrong.push(`${scene.id}: ${JSON.stringify(work).slice(0, 200)}`);
      if (grading?.isCorrect) wrong.push(`${scene.id}: correct work called blank`);
      if (scene.type !== 'stepAlgebra2' && grading?.score > 0) wrong.push(`${scene.id}: work worth ${grading.score} called blank`);
    }
  }
  assert.deepEqual(wrong, []);
  assert.ok(held > 240, `${held} recorded answers were held against the rule`);
});

/*
 * A keyboard student gets to the closed button and hears why. `disabled` would
 * take it out of Tab's way and answer no press, so no tool may use it while
 * nothing is entered, and every tool's button carries the shared closing
 * (SubmitText, or useBlankSubmitRef on the button itself). With something
 * entered, a tool that waits for complete work still waits. (Work View's side
 * list repeats Submit; the tool's own button is in that view too.)
 */
const WAITS_FOR_COMPLETE_WORK = [
  'constraintFunctionBuilder', 'dataModelingLab', 'expressionMeaning', 'graphing2', 'linearTableWorkbench',
  'matrixLab', 'openSortBoard', 'radicalWorkshop', 'representationBridge', 'representationMatch',
  'responseFormats', 'systemsWorkspace', 'transformationsLab',
];
const NO_SUBMIT_WHILE_UNTOUCHED = ['solutionReview2']; // it has none at all
const BLANK_WORDS = 'Submit — enter an answer first';
const buttonsSaying = (html, words) => [...html.matchAll(/<button\b[^>]*>(?:(?!<\/button>).)*<\/button>/gs)].map(([button]) => button).filter((button) => button.includes(words) && !button.includes('data-work-view-action='));
const isDisabled = (button) => /^<button\b[^>]*\sdisabled=""/.test(button);
test('GENERATED: with nothing entered, every tool\'s Submit can be reached by Tab and carries the shared closing', async () => {
  const wrong = [];
  const closed = new Set();
  const waits = new Set();
  for (const question of allScenes()) {
    const blank = await renderer.open(question, { runtime: { blankSubmit: true, submitCost: 'uses 1 of 3 tries' } });
    for (const button of buttonsSaying(blank.html, BLANK_WORDS)) {
      closed.add(question.type);
      if (isDisabled(button)) wrong.push(`${question.id}: disabled, so Tab skips it`);
      if (!button.includes(`<span>${BLANK_WORDS}`) && question.type !== 'regressionCalculator') wrong.push(`${question.id}: without the shared closing`);
    }
    const entered = await renderer.open(question, { runtime: { submitCost: 'uses 1 of 3 tries' } });
    if (buttonsSaying(entered.html, 'Submit — uses 1 of 3 tries').some(isDisabled)) waits.add(question.type);
  }
  assert.deepEqual(wrong, []);
  assert.deepEqual([...waits].sort(), WAITS_FOR_COMPLETE_WORK, 'the tools that still wait once something is entered');
  const silent = Object.keys(TOOL_GRADING_DECLARATIONS).filter((toolId) => !closed.has(toolId));
  assert.deepEqual(silent, NO_SUBMIT_WHILE_UNTOUCHED, 'the tools that show no Submit on any untouched screen');
});

/*
 * One answer at a time: each top-level key of a real answer, set alone on the
 * untouched screen's work. The GRADER says whether that key held an answer (a
 * part it now reads as finished, or a higher mark), so a rule that ignores a
 * key the student fills fails here whatever its declaration claims.
 */
const NO_ANSWER_ALONE = Object.freeze({
  'systemsWorkspace.technologyUsed': 'the calculator was opened; nothing it shows was entered',
  'inverseCompositionLab.equation': 'the line moves only by a step, and the steps beside it are empty here',
});
test('GENERATED: each answer kept alone is still an answer', async () => {
  const fieldsAnswered = { fieldAnswers: { inputs: '2', kind: 'function' } };
  const records = { ...recorded, 'relationMapping-fields': [fieldsAnswered] };
  const finished = (grading) => (grading?.parts || []).filter((part) => part.isComplete).length;
  const wrong = [];
  const tools = new Set();
  const excused = new Set();
  let kept = 0;
  for (const scene of allScenes()) {
    const declaration = await declarationOf(scene);
    const untouched = (await renderer.open(scene)).works[0];
    if (!untouched) continue;
    const opening = gradeToolWork({ toolId: scene.type, question: scene, work: untouched });
    for (const record of records[scene.id] || []) {
      const work = (await renderer.open(scene, { record })).works.at(-1);
      for (const key of Object.keys(work || {})) {
        const alone = { ...untouched, [key]: work[key] };
        const grading = gradeToolWork({ toolId: scene.type, question: scene, work: alone });
        if (!grading?.graded || !(finished(grading) > finished(opening) || grading.score > (opening?.score || 0))) continue;
        kept += 1;
        tools.add(scene.type);
        if (!toolWorkIsBlank(scene.type, declaration, scene, alone)) continue;
        if (NO_ANSWER_ALONE[`${scene.type}.${key}`]) excused.add(`${scene.type}.${key}`);
        else wrong.push(`${scene.id}.${key}: ${JSON.stringify(work[key]).slice(0, 160)}`);
      }
    }
  }
  assert.deepEqual(wrong, [], 'the rule ignores a key that holds a student\'s answer');
  assert.deepEqual([...excused].sort(), Object.keys(NO_ANSWER_ALONE).sort(), 'an exception nothing needs is removed');
  assert.ok(kept > 150 && tools.size > 18 && tools.has('relationMapping'), `${kept} answers across ${tools.size} tools were held against the rule`);
});

test('Mapping Diagram: an analysis field is an answer, right or half right, with nothing else asked or everything else empty', () => {
  const answerFields = [{ id: 'inputs', label: 'How many inputs?', answer: '2' }, { id: 'kind', label: 'What kind?', answer: 'function' }];
  const empty = { plottedPoints: [], arrows: [], domainText: '', rangeText: '', domain: [], range: [], isFunction: '' };
  const fields = (inputs, kind) => [{ id: 'inputs', value: inputs }, { id: 'kind', value: kind }];
  for (const [extra, values, score] of [[{ ask: [] }, ['2', 'function'], 1], [{ ask: [] }, ['2', ''], 0.5], [{}, ['2', 'function'], null]]) {
    const question = { type: 'relationMapping', questionId: 'map', prompt: 'Read the map.', pairs: [[1, 4], [2, 5]], answerFields, ...extra };
    const response = buildToolResponse({ toolId: 'relationMapping', mode: 'default', work: { ...empty, fields: fields(...values) } });
    const grading = gradeServerResponse({ question, response });
    assert.equal(grading.blank, undefined);
    if (score === null) assert.ok(grading.score > 0 && grading.score < 1); else assert.equal(grading.score, score);
    const built = attempt(question, response);
    assert.notEqual(built.blank, true);
    assert.equal(built.record.totalAttempts, 1);
    const untouched = buildToolResponse({ toolId: 'relationMapping', mode: 'default', work: { ...empty, fields: fields('', ' ') } });
    assert.equal(attempt(question, untouched).blank, true);
  }
});

const ruleFaults = (toolId) => {
  const { ignore, opening } = BLANK_RULES[toolId] || {};
  if (!Array.isArray(ignore) || ignore.some((key) => typeof key !== 'string' || !key)) return [`${toolId} needs a rule in blankRules.mjs: { ignore: [work keys the screen fills by itself] }, or ANY_ENTRY`];
  return opening === undefined || opening === null || typeof opening === 'function' ? [] : [`${toolId}: \`opening\` is a function`];
};

test('GENERATED: no tool is without its rule, and no rule is without its tool', async () => {
  const tools = Object.entries(GRADING_MANIFEST).filter(([, declaration]) => declaration.kind === 'tool').map(([surfaceId]) => surfaceId);
  assert.ok(tools.length >= Object.keys(TOOL_GRADING_DECLARATIONS).length);
  // A switch that is off loads no declaration, so a missing rule would wait
  // until the day it goes on. Every declaration file is read here instead.
  const files = [];
  const switched = [];
  for (const file of (await readdir(DECLARATIONS)).filter((name) => name.endsWith('.mjs'))) {
    const toolId = file.slice(0, -4);
    const module = await import(new URL(file, DECLARATIONS));
    if (`${toolId}Declaration` in module) switched.push(toolId);
    if (`${toolId}Declaration` in module || module.default?.kind === 'tool') files.push(toolId);
  }
  assert.ok(switched.includes('calculatorTechnique'), switched.join(', '));
  const all = [...new Set([...tools, ...files])];
  assert.deepEqual(all.flatMap(ruleFaults), []);
  assert.deepEqual(Object.keys(BLANK_RULES).sort(), all.sort());
  // One workspace under four question types, so one rule.
  for (const type of ['functionGraph', 'functionInvestigation', 'graphAnalysis']) assert.equal(BLANK_RULES[type], BLANK_RULES.graphWorkspace, type);
  // Without one, nothing is refused.
  assert.equal(toolWorkIsBlank('noSuchTool', declareTool({ defaultMode: 'a', modes: { a: SHARED } }), {}, {}), false);
});

test('the rules stay out of the first load: no declaration and no manifest reads them', async () => {
  const reached = new Set();
  const walk = async (url) => {
    if (reached.has(url.href)) return;
    reached.add(url.href);
    const source = await readFile(url, 'utf8');
    for (const [, specifier] of source.matchAll(/^(?:import|export)\b[^;]*?from\s+'(\.[^']+)';/gm)) await walk(new URL(specifier, url));
  };
  await walk(new URL('../../functions/shared/serverGrading/gradingSupport.mjs', import.meta.url));
  const names = [...reached].map((href) => href.split('/').at(-1));
  assert.ok(names.includes('gradingManifest.mjs') && names.includes('complexPlaneLab.mjs'), names.join(', '));
  assert.deepEqual(names.filter((name) => ['blankRules.mjs', 'blankWork.mjs', 'toolGraderBinding.mjs'].includes(name)), []);
});

test('work that is right as it opens is an answer: never refused, for an assignment or on the Path', async () => {
  const opened = (equation) => ({ equation: { left: 'y', right: equation }, steps: [] });
  const rewrite = (right) => ({ ...REWRITE, questionId: `rewrite-${right}`, equation: `y = ${right}` });
  for (const [right, isCorrect] of [['15(x - 3)', true], ['15x - 45', false]]) {
    const question = rewrite(right);
    const work = opened(right);
    assert.equal(toolWorkIsBlank('stepAlgebra2', TOOL_GRADING_DECLARATIONS.stepAlgebra2, question, work), true, 'the rule alone reads both as untouched');

    const response = buildToolResponse({ toolId: 'stepAlgebra2', mode: REWRITE.mode, work });
    const grading = gradeServerResponse({ question, response });
    assert.equal(grading.isCorrect, isCorrect, right);
    assert.equal(serverResponseIsBlank({ question, response, grading }), !isCorrect, right);
    const built = attempt(question, response);
    assert.equal(built.blank === true, !isCorrect, right);
    if (isCorrect) assert.deepEqual([built.record.status, built.record.totalAttempts], ['correct', 1]);

    const graded = gradeToolWork({ toolId: 'stepAlgebra2', question, work });
    assert.equal(graded.isCorrect, isCorrect);
    const message = await blankResponseMessage({ pathToolId: 'stepAlgebra2', definition: question }, { responses: {}, raw: work }, graded);
    assert.equal(message, isCorrect ? null : BLANK_RESPONSE_MESSAGE, right);
  }
});

test('what counts as an answer: any number, any mark, any choice — and a deliberate "no solution"', () => {
  for (const work of [{ v: 0 }, { v: '0' }, { v: ' x ' }, { v: true }, { list: [[0, 0]] }, { deep: { er: ['', 'a'] } }]) assert.equal(workIsBlank({ work }), false, JSON.stringify(work));
  for (const work of [null, undefined, {}, { v: '' }, { v: '  ' }, { v: null }, { v: false }, { list: [], deep: { er: ['', null] } }, { v: Number.NaN }]) assert.equal(workIsBlank({ work }), true, JSON.stringify(work));
  assert.equal(workIsBlank({ work: 'text' }), false, 'malformed work is refused by the grader in its own words');

  const nothingWorks = { type: 'signSolutionAnalyzer', mode: 'polynomial', factors: [{ root: 1, multiplicity: 2 }], relation: '<' };
  const chosen = gradeToolWork({ toolId: 'signSolutionAnalyzer', question: nothingWorks, work: { selected: [], noneSelected: true } });
  assert.deepEqual([chosen.isCorrect, chosen.isComplete, chosen.blank], [true, true, undefined]);
  const wrongly = gradeToolWork({ toolId: 'signSolutionAnalyzer', question: { ...nothingWorks, relation: '>' }, work: { selected: [], noneSelected: true } });
  assert.deepEqual([wrongly.isCorrect, wrongly.isComplete, wrongly.blank], [false, true, undefined], 'a wrong "nothing works" is an attempt');
  const special = { type: 'systemsWorkspace', mode: 'algebraic', equations: ['y = 2x + 1', '2y - 4x = 5'], variables: ['x', 'y'] };
  assert.equal(toolWorkIsBlank('systemsWorkspace', TOOL_GRADING_DECLARATIONS.systemsWorkspace, special, { dimension: 2, method: 'substitution', values: {}, specialCase: { statementTruth: '', solutionCount: 'none', classification: '' } }), false);
  const radical = { type: 'signSolutionAnalyzer', mode: 'radicalSolve' };
  assert.equal(toolWorkIsBlank('signSolutionAnalyzer', TOOL_GRADING_DECLARATIONS.signSolutionAnalyzer, radical, { isolated: '', rows: [], noRealSolution: true }), false);
});

test('an inequality still as the question prints it is no answer; one step on it is', () => {
  const declaration = TOOL_GRADING_DECLARATIONS.systemsWorkspace;
  const row = (relation, graphingForm = null) => ({ relation, graphingForm });
  const drawn = { method: '', x1: '', y1: '', x2: '', y2: '', slope: '', intercept: '', constant: '', point1Plotted: false, point2Plotted: false, boundaryAttempts: 0, style: '', styleAttempts: 0, shadePoint: null, shadeAttempts: 0, visible: true };
  const question = (sourceConstraints, expectedConstraints) => ({
    type: 'systemsWorkspace', mode: 'inequalities', questionId: 'rewrite', prompt: 'Graph it.', sourceConstraints, expectedConstraints,
    studentBuild: { rewrite: true, boundary: true, lineStyle: true, shading: true },
  });
  const one = question(['2x - y < 4'], [{ A: 2, B: -1, C: -4, relation: '<' }]);
  const two = question(['x + y > 1', '-x + y <= 3'], [{ A: 1, B: 1, C: -1, relation: '>' }, { A: -1, B: 1, C: -3, relation: '<=' }]);
  const blank = (asked, rewrite, build = {}) => toolWorkIsBlank('systemsWorkspace', declaration, asked, { rewrite, build: rewrite.map(() => ({ ...drawn, ...build })), regionClassification: '', vertices: [] });

  // As the first render reports it, and as the solver spaces it in the browser.
  assert.equal(blank(one, [row('2x - y < 4')]), true);
  assert.equal(blank(one, [row('2 x - y < 4')]), true);
  assert.equal(blank(two, [row('x + y > 1'), row('−x + y ≤ 3')]), true);
  // A committed step, the finished rewrite, the other sign, one row of two, and a boundary drawn first are answers.
  assert.equal(blank(one, [row('-y < -2 x + 4')]), false);
  assert.equal(blank(one, [row('y > 2 x - 4', { A: -2, B: 1, C: 4, relation: '>' })]), false);
  assert.equal(blank(one, [row('2 x - y > 4')]), false);
  assert.equal(blank(two, [row('x + y > 1'), row('y <= x + 3', { A: -1, B: 1, C: -3, relation: '<=' })]), false);
  assert.equal(blank(one, [row('2 x - y < 4')], { style: 'dashed' }), false);

  const work = { rewrite: [row('2 x - y < 4')], build: [drawn], regionClassification: '', vertices: [] };
  const response = buildToolResponse({ toolId: 'systemsWorkspace', mode: 'inequalities', work });
  assert.equal(attempt(one, response).blank, true, 'the server uses no try');
});

test('a match graph left as it opened is blank; one whose target is that very graph is not', () => {
  const declaration = TOOL_GRADING_DECLARATIONS.transformationsLab;
  for (const initial of [undefined, { a: 3, h: 2, k: 1 }, { h: 4 }]) {
    const question = { type: 'transformationsLab', mode: 'match', family: 'quadratic', target: { a: 2, h: -1, k: 5 }, ...(initial ? { initial } : {}) };
    const { a, h, k } = resolveTransformationsQuestion(question).startingValues;
    assert.equal(toolWorkIsBlank('transformationsLab', declaration, question, { a, h, k }), true, 'the rule opens where the lab does');
    assert.equal(toolWorkIsBlank('transformationsLab', declaration, question, { a, h: Number(h) + 1, k }), false);
  }
  const already = { type: 'transformationsLab', mode: 'match', family: 'quadratic', target: { a: 1, h: 0, k: 0 } };
  // The rule alone, as the screen asks it: Submit must open there.
  assert.equal(toolWorkIsBlank('transformationsLab', declaration, already, { a: 1, h: 0, k: 0 }), false);
  const grading = gradeToolWork({ toolId: 'transformationsLab', question: already, work: { a: 1, h: 0, k: 0 } });
  assert.equal(grading.isCorrect, true);
  assert.equal(grading.blank, undefined);
});

test('the server refuses an empty typed answer, and only an empty one', () => {
  const question = { questionId: 'typed', prompt: 'Solve.', type: 'literal', solveFor: 'y', acceptedAnswers: ['4'] };
  const typed = (value) => ({ kind: 'scalar', type: 'literal', value, fields: [] });
  assert.equal(attempt(question, typed('')).blank, true);
  assert.equal(attempt(question, typed('   ')).blank, true);
  assert.equal(attempt(question, typed('0')).blank, undefined);
  assert.equal(attempt(question, typed('0')).record.totalAttempts, 1);
  assert.equal(serverResponseIsBlank({ question, response: null }), false, 'a delivery with no response keeps the path it always took');
});

test('GENERATED: every untouched tool is refused by the Path, Live Challenge and Corrections, as by the assignment grader', async () => {
  const wrong = [];
  let asked = 0;
  for (const scene of allScenes().filter(({ type }) => TOOL_GRADING_DECLARATIONS[type])) {
    const raw = (await renderer.open(scene)).works[0];
    if (!raw) continue;
    asked += 1;
    const message = await blankResponseMessage({ pathToolId: scene.type, definition: scene }, { responses: {}, raw }, { isCorrect: false });
    if (message !== BLANK_RESPONSE_MESSAGE) wrong.push(scene.id);
  }
  assert.deepEqual(wrong, []);
  assert.ok(asked > 60, `${asked} untouched tools were sent`);
});

test('My Math Path, Live Challenge and Corrections: an empty response is refused, a zero is not', () => {
  const fields = { answers: [] };
  assert.equal(pathResponseIsBlank({ privateGrading: fields, payload: {} }), true);
  assert.equal(pathResponseIsBlank({ privateGrading: fields, payload: { responses: { x: '', y: ' ' } } }), true);
  assert.equal(pathResponseIsBlank({ privateGrading: fields, payload: { responses: { x: '', 'x::step': '2x' } } }), true, 'a shown step is not an answer');
  assert.equal(pathResponseIsBlank({ privateGrading: fields, payload: { responses: { x: '0', y: '' } } }), false);
  const tool = { pathToolId: 'system', definition: {} };
  assert.equal(pathResponseIsBlank({ privateGrading: tool, payload: { raw: { x: '', y: '' } } }), true);
  assert.equal(pathResponseIsBlank({ privateGrading: tool, payload: { raw: { x: 0, y: '' } } }), false);
  assert.equal(pathResponseIsBlank({ privateGrading: { pathToolId: 'stepAlgebra2', definition: REWRITE }, payload: { raw: UNTOUCHED_REWRITE } }), true);
  assert.match(BLANK_RESPONSE_MESSAGE, /no try was used/);
});
