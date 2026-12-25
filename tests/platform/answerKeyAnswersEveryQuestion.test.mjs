/*
 * THE ANSWER KEY ANSWERS EVERY BUILT-IN QUESTION, RIGHTLY, AND ONLY FOR A TEACHER.
 *
 * Over every question of every lesson in teacher-import-jsons/, for two made-up
 * viewers. What the key prints is handed back to the shared graders the server
 * marks with, or put into the question's own equation by the shared algebra
 * engine: never compared with a second copy of the key.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { answerKeyLines } from '../../src/platform/resources/assignmentAnswerKeyLines.js';
import { graphsItsSolution } from '../../src/platform/resources/assignmentWorksheetWorkspaces.js';
import { assignmentWorksheetModel, PRINT_OUTPUT_MODES } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { buildTeacherAssignmentWorksheetModel } from '../../src/platform/resources/teacherAssignmentWorksheetExport.js';
import { gradeQuestionResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { gradeComposedWorkflowWork } from '../../functions/shared/serverGrading/questionGraders/composedWorkflow.mjs';
import { gradeEquationObjective } from '../../functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs';
import { parseRelationSource, relationSourceFromQuestion, verifyRelationCandidate } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { buildFigureMatchResponse } from '../../functions/shared/toolMath/workflow/figureMatch.mjs';
import { withShuffledSortCards } from '../../src/platform/workflow/sortCardOrder.js';
import { requestAnswerKeyLines } from '../../src/platform/resources/answerKeyRequest.js';
import { fileURLToPath } from 'node:url';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const everyQuestion = everyQuestionIn(...['../../teacher-import-jsons', '../fixtures/lessons'].map((folder) => fileURLToPath(new URL(folder, import.meta.url)))).map((entry) => ({ ...entry, lines: answerKeyLines(entry.question) }));
const ofKind = (type) => everyQuestion.filter(({ question }) => question.type === type);
const number = (text) => {
  const match = /^([−-]?[\d.]+)(?:\/([\d.]+))?$/.exec(String(text).trim());
  return match ? Number(match[1].replace('−', '-')) / Number(match[2] ?? 1) : NaN;
};

test('every built-in question has an answer on the key, in words and not in raw data', () => {
  assert.ok(everyQuestion.length >= 2 * 1729);
  assert.deepEqual(everyQuestion.filter(({ lines }) => !lines.length).map(({ where }) => where), []);
  // "Undefined" is an answer (a vertical line's slope) where the question says it.
  const raw = everyQuestion.filter(({ question, lines }) => lines.some((line) => (
    /\[object|\bnull\b|NaN|"\w+":|^Table \d+:/.test(line) || (/undefined/.test(line) && !/undefined/i.test(JSON.stringify(question))))));
  assert.deepEqual(raw.map(({ where, lines }) => `${where}: ${lines.join(' ; ')}`), []);
});

test('the printed answers of a question in parts are marked right by the server\'s marking', () => {
  const wrong = [];
  const asked = ofKind('multiAnswer');
  asked.forEach(({ question, lines, where }) => {
    const fields = question.answerFields.map((field, index) => ({
      id: field.id, value: String(lines[index] ?? '').slice(String(field.label).trim().length).replace(/^:? /, ''),
    }));
    const verdict = gradeQuestionResponse({ question, response: { kind: 'fields', fields } });
    if (verdict.isCorrect !== true) wrong.push(`${where}: ${verdict.reason || 'marked wrong'}: ${lines.join(' ; ')}`);
  });
  assert.deepEqual(wrong, []);
});

test('the printed sort, its cards numbered as on the screen, is marked right by the shared grader', () => {
  ofKind('figureMatch').forEach(({ question, lines, where }) => {
    const [stage] = withShuffledSortCards(question).workflow;
    const placed = Object.fromEntries(stage.categories.flatMap((category) => {
      const line = lines.find((entry) => entry.startsWith(`${category.label}: `));
      assert.ok(line, `${where}: ${category.label}`);
      const numbers = [...line.slice(category.label.length + 2).matchAll(/(?:^(?:card|figure)s? |, )(\d+)(?= \(|,|$)/g)].map((match) => Number(match[1]));
      return numbers.map((place) => [stage.items[place - 1].id, category.id]);
    }));
    assert.equal(Object.keys(placed).length, stage.items.length, `${where}: ${lines.join(' ; ')}`);
    assert.equal(gradeComposedWorkflowWork(question, { responses: { [stage.id]: buildFigureMatchResponse(stage, placed) } }).isCorrect, true, where);
  });
});

// "x = 3 or x = −5", "x ≤ −9", "−1 < x < 9", "No solution" as a yes or no for each number.
const holdsFor = (statement) => {
  const text = statement.replace(/^Solution: /, '').split(/, written| \(|: the /)[0].trim();
  if (/^No solution/.test(text)) return () => false;
  if (/^All real numbers/.test(statement.replace(/^Solution: /, ''))) return () => true;
  if (/^\(−∞|^\(-∞/.test(statement.replace(/^Solution: /, ''))) {
    const [, low, lowEnd, highStart, high] = /∞, ([−-]?[\d/.]+)([\])]) ∪ ([[(])([−-]?[\d/.]+)/.exec(statement);
    return (x) => (lowEnd === ']' ? x <= number(low) : x < number(low)) || (highStart === '[' ? x >= number(high) : x > number(high));
  }
  const compare = { '=': (a, b) => Math.abs(a - b) < 1e-9, '<': (a, b) => a < b, '>': (a, b) => a > b, '≤': (a, b) => a <= b, '≥': (a, b) => a >= b };
  const clauses = text.split(/ or /).map((clause) => {
    const between = /^([−-]?[\d/.]+) ([<≤]) [a-z] ([<≤]) ([−-]?[\d/.]+)$/.exec(clause);
    if (between) return (x) => compare[between[2]](number(between[1]), x) && compare[between[3]](x, number(between[4]));
    const single = /^[a-z] ([=<>≤≥]) ([−-]?[\d/.]+)$/.exec(clause);
    assert.ok(single, `unreadable: ${statement}`);
    return (x) => compare[single[1]](x, number(single[2]));
  });
  return (x) => clauses.some((clause) => clause(x));
};
const endsOf = (statement) => [...statement.matchAll(/[−-]?\d+(?:\.\d+)?(?:\/\d+)?/g)].map((match) => number(match[0]));

test('a solved equation or inequality is true exactly where the key says, by the shared algebra engine', () => {
  let marked = 0;
  ofKind('stepAlgebra').forEach(({ question, lines, where }) => {
    const variable = question.variable || question.solveFor || 'x';
    const state = parseRelationSource(relationSourceFromQuestion(question) || question.equation || question.equationLatex, variable);
    const holds = holdsFor(lines[0]);
    const tried = [...Array.from({ length: 241 }, (_, index) => index / 2 - 60), ...endsOf(lines[0])];
    // A root of a negative number is no real value, so the relation is not true there.
    const differs = tried.filter((x) => (verifyRelationCandidate(state, x, variable) === true) !== holds(x));
    assert.deepEqual(differs, [], `${where}: ${state.original} => ${lines[0]}`);
    const single = /^Solution: ([a-z]) = ([−-]?[\d/.]+)$/.exec(lines[0]);
    const verdict = single && gradeEquationObjective(question, { equation: { left: single[1], right: single[2].replace('−', '-') } });
    if (verdict && !/\||sqrt|nthRoot/i.test(state.original)) {
      marked += 1;
      assert.equal(verdict.part.isCorrect, true, `${where}: ${lines[0]}`);
    }
  });
  assert.ok(marked >= 90, `${marked} equations marked by the grader`);
});

test('where a question says to graph its solution, the key says the graph, and rightly', () => {
  const asked = ofKind('stepAlgebra').filter(({ question }) => graphsItsSolution(question));
  assert.ok(asked.length >= 2 * 42);
  asked.forEach(({ question, lines, where }) => {
    const line = lines.find((entry) => entry.startsWith('Number-line graph: '));
    assert.ok(line, `${where}: ${lines.join(' ; ')}`);
    const variable = question.variable || question.solveFor || 'x';
    const state = parseRelationSource(relationSourceFromQuestion(question), variable);
    const ends = [...line.matchAll(/(open|closed) circle at ([−\d./]+)/g)].map(([, kind, at]) => ({ closed: kind === 'closed', at: number(at) }));
    assert.ok(ends.length, line);
    const pieces = line.slice(line.indexOf(':') + 1).split(';');
    const shaded = (value) => pieces.some((piece) => {
      const marks = [...piece.matchAll(/(open|closed) circle at ([−\d./]+)/g)].map(([, kind, at]) => ({ closed: kind === 'closed', at: number(at) }));
      if (marks.some(({ closed, at }) => at === value && !closed)) return false;
      if (/shaded left/.test(piece)) return value <= marks[0].at;
      if (/shaded right/.test(piece)) return value >= marks[0].at;
      return value >= marks[0].at && value <= marks[1].at;
    });
    ends.flatMap(({ at }) => [at - 0.5, at, at + 0.5]).forEach((value) => assert.equal(shaded(value), verifyRelationCandidate(state, value, variable) === true, `${where}: ${line}, at ${value}`));
  });
});

test('a graph of a solution is said for a fraction, for no solution and for every number', () => {
  const graphOf = (solutionKey) => answerKeyLines({ type: 'stepAlgebra', prompt: 'Solve 2x > 1. Then graph its solution.', inequalityText: '2x > 1', variable: 'x', solutionKey }).at(-1);
  assert.equal(graphOf({ display: 'x > 1/2' }), 'Number-line graph: open circle at 1/2, shaded right');
  assert.equal(graphOf({ display: 'x ≤ −2/3 or x > 4' }), 'Number-line graph: closed circle at −2/3, shaded left; open circle at 4, shaded right');
  assert.equal(graphOf({ outcome: 'noSolution' }), 'Number-line graph: nothing shaded');
  assert.equal(graphOf({ outcome: 'allReals' }), 'Number-line graph: the whole line shaded');
});

test('the answers never reach a student sheet, and the student export never loads the key', () => {
  const entries = [{ question: ofKind('stepAlgebra')[0].question, sectionRole: 'practice', sectionLabel: 'Practice' }];
  const sheet = (outputMode) => assignmentWorksheetModel({ entries, outputMode, answerLinesFor: () => ['THE ANSWER'] });
  assert.doesNotMatch(JSON.stringify(sheet(PRINT_OUTPUT_MODES.STUDENT)), /THE ANSWER|answerLines/);
  assert.match(JSON.stringify(sheet(PRINT_OUTPUT_MODES.ANSWER_KEY)), /THE ANSWER/);
  ['src/platform/resources/assignmentWorksheetPdfModel.js', 'src/platform/resources/assignmentWorksheetPdf.js', 'src/platform/resources/pdfLoaders.js', 'src/app/student/studentWorksheetExport.js']
    .forEach((file) => assert.doesNotMatch(executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')), /assignmentAnswerKeyLines|editorPreflightWorker|answerKeyRequest|outputMode: PRINT_OUTPUT_MODES\.(?:TEACHER|ANSWER_KEY)/, file));

  // The teacher's export stops at its first line for any other role
  // (teacherWorksheetControls.js cannot be loaded outside a browser build).
  const controls = executableSource(readFileSync(new URL('../../src/app/teacher/controls/teacherWorksheetControls.js', import.meta.url), 'utf8'));
  assert.match(controls, /const exportTeacherAssignmentWorksheetPdf = async \([^)]*\) => \{\s*if \(user\?\.role !== 'teacher' \|\|[^\n]*\) return;/);
});

// A stand-in for the browser's Worker, answering as editorPreflightWorker.js does, failing, or saying nothing.
const standIn = (answer) => {
  const heard = {};
  const worker = {
    ended: 0,
    addEventListener: (name, run) => { heard[name] = run; },
    postMessage: ({ answerKeyFor: questions }) => { queueMicrotask(() => { const reply = answer(structuredClone(questions)); if (reply) heard[reply[0]](reply[1]); }); },
    terminate: () => { worker.ended += 1; },
  };
  return worker;
};
const working = () => standIn((questions) => ['message', { data: { lines: questions.map((question) => answerKeyLines(question)) } }]);

test('the teacher\'s export prints these answers, and the student copy never asks for them', async () => {
  const question = (equationLatex) => ({ type: 'stepAlgebra', prompt: `Solve ${equationLatex}.`, equationLatex, solveFor: 'x' });
  const assignment = { id: 'a', schemaVersion: 5, sections: [{ id: 's', role: 'practice', questions: [question('3x + 1 = 7'), question('2x = 10')] }] };
  const asked = [];
  const answersOf = (questions) => { const worker = working(); asked.push(worker); return requestAnswerKeyLines(questions, { startWorker: () => worker }); };
  const build = (outputMode) => buildTeacherAssignmentWorksheetModel({ assignment, student: { id: 'made-up' }, outputMode }, answersOf);
  for (const outputMode of [PRINT_OUTPUT_MODES.ANSWER_KEY, PRINT_OUTPUT_MODES.TEACHER]) {
    const { sections } = await build(outputMode);
    assert.deepEqual(sections[0].questions.map(({ answerLines }) => answerLines), [['Solution: x = 2'], ['Solution: x = 5']]);
  }
  assert.deepEqual(asked.map(({ ended }) => ended), [1, 1], 'each worker is ended');
  assert.doesNotMatch(JSON.stringify(await build(PRINT_OUTPUT_MODES.STUDENT)), /answerLines/);
  assert.equal(asked.length, 2);
});

test('a key whose answers cannot be worked out, or never come, is refused, never printed without them', async () => {
  for (const answer of [() => ['error', {}], () => ['messageerror', {}], () => ['message', { data: { lines: [] } }], () => null]) {
    const worker = standIn(answer);
    await assert.rejects(requestAnswerKeyLines([{ type: 'stepAlgebra' }], { startWorker: () => worker, longestWait: 20 }), /answers could not be worked out/);
    assert.equal(worker.ended, 1);
  }
});

/*
 * WHO CAN START IT. Each step from the worker to a screen has one caller, and
 * the last is the teacher kit, which App loads for a teacher alone.
 */
test('only a teacher screen can ask for the answers', () => {
  const root = new URL('../../', import.meta.url);
  const files = readdirSync(new URL('src', root), { recursive: true }).map((name) => `src/${name}`).filter((name) => /\.jsx?$/.test(name));
  const code = new Map(files.map((name) => [name, executableSource(readFileSync(new URL(name, root), 'utf8'))]));
  const loads = (name) => files.filter((file) => new RegExp(`(?:from|import)\\s*\\(?\\s*['"][^'"]*\\b${name}(?:\\.jsx?)?['"]`).test(code.get(file)));
  const names = (word) => files.filter((file) => new RegExp(`\\b${word}\\b`).test(code.get(file)));
  assert.deepEqual(loads('assignmentAnswerKeyLines'), ['src/platform/preflight/editorPreflightWorker.js']);
  assert.deepEqual(loads('answerKeyRequest'), ['src/platform/resources/teacherAssignmentWorksheetExport.js']);
  assert.deepEqual(loads('teacherAssignmentWorksheetExport'), ['src/platform/resources/pdfLoaders.js']);
  assert.deepEqual(names('buildTeacherAssignmentWorksheetModel').sort(), [
    'src/app/teacher/controls/teacherWorksheetControls.js',
    'src/platform/resources/pdfLoaders.js',
    'src/platform/resources/teacherAssignmentWorksheetExport.js',
  ]);
  assert.deepEqual(loads('teacherWorksheetControls'), ['src/app/teacher/teacherKit.js']);
  assert.deepEqual(loads('teacherKit'), ['src/app/teacher/teacherKitLoader.js']);
  files.filter((file) => /\/student\//i.test(file)).forEach((file) => (
    assert.doesNotMatch(code.get(file), /teacherKitLoader|buildTeacherAssignmentWorksheetModel|editorPreflightWorker/, file)));
});

test('one question of each kind no grader reads back, pinned: read by hand against its question', () => {
  const linesOf = (id) => {
    const found = everyQuestion.find(({ where }) => where.includes(` question ${id} `));
    assert.ok(found, id);
    return found.lines.join(' | ');
  };
  assert.equal(linesOf('m3t2l5h-p-14'), 'A region above both lines: y > 2x + 1 and y > 2x − 3; −4x + 2y > 6 and y > 2x − 5 | A region below both lines: y < −x + 4 and y < −x − 2; 6x + 3y ≤ 9 and y < −2x + 8 | A region between the lines: y > x − 2 and y < x + 6; x + y ≥ 3 and x + y ≤ 7 | No solution: y > 3x + 5 and y < 3x − 1; 2x − y > 4 and 2x − y < −1');
  assert.equal(linesOf('m3l3-cw-12'), 'Independent quantity: Time hiking | Dependent quantity: Troop’s elevation | Equation: h(m)=4800−20m | Table: (0, 4800), (60, 3600), (120, 2400), (180, 1200), (240, 0) | Discrete or continuous: continuous | Domain: 0 ≤ m ≤ 240 | Range: 0 ≤ h ≤ 4800');
  assert.equal(linesOf('tg-u1-h1'), 'Domain: −4 < x ≤ 6 | Range: 0 ≤ y < 5');
  assert.equal(linesOf('dol2r-cw-1'), 'x-intercept: (−3, 0), (1, 0) | Zeros: −3, 1 | y-intercept: (0, 2) | Maximum: (−1, 4) | Axis of symmetry: x = −1 | Behavior: Increasing on (−∞, −1) and decreasing on (−1, ∞) | Domain: (-∞, ∞) | Range: (-∞, 4]');
  assert.equal(linesOf('m3t2l1-pr-13'), 'x-coordinate: Number of months = 4 months | y-coordinate: Total cost = 56 dollars');
  assert.equal(linesOf('tgp-u3-6'), '(f ∘ g)(2): 17 | (g ∘ f)(2): 9');
});
