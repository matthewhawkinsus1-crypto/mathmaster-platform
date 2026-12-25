/*
 * IF A STUDENT GAVE THE KEYED ANSWER, WOULD MATHMASTER MARK IT RIGHT? (slice A5, part 1, of
 * docs/plans/2026-12-22-built-in-ai-design.md, steps 5 and 6 of its section A3.)
 *
 * A lesson an AI wrote, or a teacher pasted in, can hold a question whose own answer key is refused by the marking. A
 * student who is right is then marked wrong. This reads each question of a lesson, hands its keyed answer to the marking
 * the server uses, and says one of three things:
 *
 *   checked          MathMaster solved the question itself, a second way, and the marking takes that answer.
 *   needsYourLook    this cannot say. The teacher solves it. It is NEVER called checked because nothing went wrong.
 *   couldNotBeUsed   the marking refuses the question's own key, or takes nonsense, or there is no key.
 *
 * That the key and the marking agree is not proof: they can agree on a wrong answer, or on a sample problem a tool filled
 * in. So a box question, whose key this can only play back, is always "needs your look".
 *
 * Reads: answer boxes, tables, ordered pairs, and systems and formulas with a typed answer. Solves: a linear equation in the
 * step solver, and a system of two linear equations on the algebra and graph screens. Everything else says plainly that this
 * kind is not read yet.
 *
 * Nothing calls this yet. The result screen (AI_DRAFT_CHECKS) will. Pure: no network, no clock, and it changes no question.
 */
import { answerCandidatesForField, choiceFieldOptions, isChoiceAnswerField, matchesFieldAnswer } from './answerUtils.mjs';
import { latexToExpression } from './algebra/latexToExpression.mjs';
import { checkSolveEquation, checkSolveLinearSystem, linearSolutionOf, linearSystemSolutionOf } from './lessonKeyChecks.mjs';
import { multiAnswerFields, tableEditableKeys } from './ordinaryResponseGrading.mjs';
import { deliveredQuestionForGrading } from './serverGrading/deliveredQuestion.mjs';
import { gradeServerResponse } from './serverGrading/serverResponseGrading.mjs';
import { resolveStepAlgebraMode } from './serverGrading/stepAlgebraWorkspaceGrading.mjs';
import { buildToolResponse } from './serverGrading/toolResponseContract.mjs';

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => String(value ?? '').trim();

const CHECKED = (answer) => ({ status: 'checked', answer, reason: 'MathMaster solved this a second way, and the marking takes the answer.' });
const LOOK = (reason, answer = '') => ({ status: 'needsYourLook', answer, reason });
const REFUSED = (reason, answer = '') => ({ status: 'couldNotBeUsed', answer, reason });

/** No answer to any question. A question that marks this right marks everything right. */
const NONSENSE = 'qqzzq';

const isRight = (question, response) => {
  const result = gradeServerResponse({ question, response });
  return { marked: result.graded === true, right: result.graded === true && result.isCorrect === true, reason: result.reason || '', parts: list(result.parts) };
};

/** A number as a student types it: 4, −2.5, and 7/3 rather than 2.3333333. */
export const typedNumber = (value) => {
  if (Math.abs(value) < 1e-9) return '0';
  for (let below = 1; below <= 1000; below += 1) {
    const above = Math.round(value * below);
    if (Math.abs(value - above / below) <= 1e-9 * Math.max(1, Math.abs(value))) return below === 1 ? String(above) : `${above}/${below}`;
  }
  return String(value);
};

/* ------------------------------------------------- questions whose key is played back */

/** The choices of a box a student picks from, and which of them the marking takes. A student can give nothing else. */
const choicesOf = (field) => {
  const choices = isChoiceAnswerField(field) ? choiceFieldOptions(field) : [];
  return choices.length ? { choices, taken: choices.filter((choice) => matchesFieldAnswer(choice, field)) } : {};
};

/** Every box: its id, what the teacher calls it, each answer the author said to take, and the choices when it is a list to pick from. */
const boxesOf = (question) => {
  if (question.type === 'multiAnswer') {
    return multiAnswerFields(question).map((field) => ({ id: String(field.id), label: text(field.label) || String(field.id), keys: answerCandidatesForField(field).map(text).filter(Boolean), ...choicesOf(field) }));
  }
  if (question.type === 'table') {
    const answers = question.table?.answers || {};
    return tableEditableKeys(question).map((id) => ({ id, label: `table box ${id}`, keys: [text(answers[id])].filter(Boolean) }));
  }
  return null;
};

const pairText = (pair) => {
  if (Array.isArray(pair)) return `(${pair.map(text).join(', ')})`;
  if (pair && typeof pair === 'object') return `(${text(pair.x)}, ${text(pair.y)})`;
  return text(pair);
};
const oneAnswerOf = (question) => {
  if (question.type === 'literal') return list(question.acceptedAnswers).map(text).filter(Boolean);
  return [pairText(question.answer ?? question.solution ?? '')].filter((key) => key && key !== '(, )');
};

const NO_KEY = 'It came with no answer that the marking can read.';
const TAKES_ANYTHING = 'The marking takes any answer at all.';
const LOOK_AT_THE_KEY = 'The marking takes this answer. MathMaster did not solve the question itself, so please check that the answer is true.';

const playBackBoxes = (question, boxes) => {
  if (!boxes.length) return REFUSED(NO_KEY);
  const without = boxes.find((box) => !box.keys.length);
  if (without) return REFUSED(`The box "${without.label}" came with no answer.`);
  const unpickable = boxes.find((box) => box.choices && !box.taken.length);
  if (unpickable) return REFUSED(`The right answer to "${unpickable.label}" is not one of its choices.`, unpickable.keys[0]);
  if (boxes.some((box) => box.choices?.length > 1 && box.taken.length === box.choices.length)) return REFUSED(TAKES_ANYTHING);
  const first = Object.fromEntries(boxes.map((box) => [box.id, box.keys[0]]));
  const answer = boxes.map((box) => (boxes.length === 1 ? box.keys[0] : `${box.label}: ${box.keys[0]}`)).join('; ');
  const give = (values) => isRight(question, { kind: 'fields', fields: Object.entries(values).map(([id, value]) => ({ id, value })) });
  const keyed = give(first);
  if (!keyed.marked) return LOOK('MathMaster cannot try this answer here. Please solve it yourself.', answer);
  if (!keyed.right) {
    const wrong = keyed.parts.filter((part) => !part.isCorrect).map((part) => `"${boxes.find((box) => box.id === part.id)?.label || part.id}"`);
    return REFUSED(`The marking did not take the answer that came with it${wrong.length ? `, in ${wrong.join(' and ')}` : ''}.`, answer);
  }
  if (boxes.some((box) => give({ ...first, [box.id]: NONSENSE }).right)) return REFUSED(TAKES_ANYTHING, answer);
  const several = boxes.find((box) => box.taken?.length > 1);
  if (several) return LOOK(`The marking takes more than one choice for "${several.label}": ${several.taken.join(', ')}.`, answer);
  const refused = boxes.flatMap((box) => box.keys.slice(1).filter((key) => !give({ ...first, [box.id]: key }).right));
  if (refused.length) return LOOK(`The marking does not take every answer it was told to take: ${refused.join(', ')}.`, answer);
  return LOOK(LOOK_AT_THE_KEY, answer);
};

const playBackOne = (question) => {
  const keys = oneAnswerOf(question);
  if (!keys.length) return REFUSED(NO_KEY);
  const give = (value) => isRight(question, { value });
  const keyed = give(keys[0]);
  if (!keyed.marked) return LOOK('MathMaster cannot try this answer here. Please solve it yourself.', keys[0]);
  if (!keyed.right) return REFUSED('The marking did not take the answer that came with it.', keys[0]);
  if (give(NONSENSE).right) return REFUSED(TAKES_ANYTHING, keys[0]);
  return LOOK(LOOK_AT_THE_KEY, keys[0]);
};

/* ------------------------------------------------- questions this solves itself */

const plain = (equation) => {
  try { return latexToExpression(text(equation)); } catch { return ''; }
};

/** The marking of a right piece of work, and of the same work with a wrong number in it. */
const solveAndMark = ({ question, toolId, right, wrong, answer }) => {
  const mark = (work) => isRight(question, buildToolResponse({ question, toolId, contractVersion: 1, work }));
  const keyed = mark(right);
  if (!keyed.marked) return LOOK('MathMaster solved this, and could not try its answer. Please solve it yourself.', answer);
  if (!keyed.right) return REFUSED('MathMaster solved this, and the marking did not take the answer.', answer);
  // No question found so far reaches this line, so no test proves it. It stays: if a marker ever did, "checked" would be a lie.
  if (mark(wrong).right) return REFUSED('The marking takes a wrong answer.', answer);
  return CHECKED(answer);
};

/** An equation written in the student's sentence, when it is one linear equation in the same unknown, must have the same solution. */
const promptDisagrees = (prompt, unknown, value) => {
  const found = text(prompt).replace(/\$/g, ' ').match(/[0-9A-Za-z+\-−*/().·×\s]*=[0-9A-Za-z+\-−*/().·×\s]*/g) || [];
  return found.some((piece) => {
    // Only the mathematics beside the equals sign: words of two or more letters end it.
    const [left, right] = piece.split('=').map((side) => side.replace(/−/g, '-'));
    const tail = left.split(/[A-Za-z]{2,}/).at(-1);
    const head = right.split(/[A-Za-z]{2,}/)[0].replace(/[.\s]+$/, '');
    const said = linearSolutionOf(`${tail}=${head}`);
    return said.unknown === unknown && said.value !== undefined && Math.abs(said.value - value) > 1e-9 * Math.max(1, Math.abs(value));
  });
};
/** An answer written on the question itself, which the marking of a workspace never reads. A wrong one is still a wrong answer. */
const statedAnswerProblem = (question, compare, answer) => {
  const stated = question.answer ?? question.solution;
  if (stated === undefined || stated === null || stated === '') return null;
  const said = Array.isArray(stated) ? stated.join(', ') : typeof stated === 'object' ? JSON.stringify(stated) : String(stated);
  const { status } = compare(Array.isArray(stated) ? `(${said})` : stated);
  if (status === 'failed') return REFUSED(`It came with the answer ${said}. MathMaster solved it and got a different one.`, answer);
  if (status === 'unchecked') return LOOK(`It came with the answer ${said}, which MathMaster could not read.`, answer);
  return null;
};
const THE_WORDS_DISAGREE = 'The words of the question and its mathematics do not have the same answer.';

const solveEquationQuestion = (question) => {
  if (list(question.algebraPrompts).length) return LOOK('It asks for more than the solution, and MathMaster cannot check the rest yet.');
  if (question.objective?.kind && question.objective.kind !== 'isolate') return LOOK('It asks for a new form, not for a solution, and MathMaster cannot check that yet.');
  const solved = linearSolutionOf(plain(question.equation || question.equationLatex));
  if (solved.value === undefined) return LOOK(`MathMaster could not solve it: ${solved.reason}.`);
  const answer = `${solved.unknown} = ${typedNumber(solved.value)}`;
  if (promptDisagrees(question.prompt, solved.unknown, solved.value)) return REFUSED(THE_WORDS_DISAGREE, answer);
  const stated = statedAnswerProblem(question, (said) => checkSolveEquation({ equation: plain(question.equation || question.equationLatex), answer: said }), answer);
  if (stated) return stated;
  const work = (value) => ({ equation: { left: solved.unknown, right: typedNumber(value) }, promptAnswers: [] });
  return solveAndMark({ question, toolId: 'stepAlgebra', right: work(solved.value), wrong: work(solved.value + 1), answer });
};

const solveAlgebraicSystem = (question) => {
  const equations = list(question.equations).map((entry) => plain(typeof entry === 'string' ? entry : entry?.equation || entry?.latex));
  const solved = linearSystemSolutionOf(equations);
  if (!solved.solution) return LOOK(`MathMaster could not solve it: ${solved.reason}.`);
  const [u, v] = solved.unknowns;
  const { solution, parsed } = solved;
  const answer = `${u} = ${typedNumber(solution[u])}, ${v} = ${typedNumber(solution[v])}`;
  const stated = statedAnswerProblem(question, (said) => checkSolveLinearSystem({ equations, answer: said }), answer);
  if (stated) return stated;
  // The check asks for both sides of each equation at the solution. They are worked out from the equations as written.
  const verification = Object.fromEntries(parsed.map((sides, index) => {
    const [left, right] = sides.map((side) => typedNumber(side.evaluate({ ...solution })));
    return [`E${index + 1}`, { left, right }];
  }));
  return solveAndMark({
    question, toolId: 'systemsWorkspace', answer,
    right: { values: { ...solution }, verification },
    wrong: { values: { ...solution, [u]: solution[u] + 1 }, verification },
  });
};

const solveGraphedSystem = (question) => {
  const { m1, b1, m2, b2 } = question.system || {};
  // Real numbers only: an empty value reads as 0, and the tool's own sample is not this question.
  if (![m1, b1, m2, b2].every((value) => typeof value === 'number' && Number.isFinite(value))) return LOOK('Its lines are not given as four numbers, so MathMaster cannot check it.');
  const on = (m, b, x) => ({ x, y: m * x + b });
  const construction = [[m1, b1], [m2, b2]].map(([m, b]) => ({ points: [on(m, b, 0), on(m, b, 1)] }));
  const drawn = question.interaction === 'construct' ? { construction } : {};
  if (m1 === m2) {
    const same = b1 === b2;
    return solveAndMark({
      question, toolId: 'systemsWorkspace', answer: same ? 'infinitely many solutions' : 'no solution',
      right: { ...drawn, classification: same ? 'infinite' : 'none' }, wrong: { ...drawn, classification: same ? 'none' : 'infinite' },
    });
  }
  const x = (b2 - b1) / (m1 - m2);
  const work = (atX) => ({ ...drawn, classification: 'one', x: typedNumber(atX), y: typedNumber(m1 * x + b1) });
  return solveAndMark({ question, toolId: 'systemsWorkspace', answer: `(${typedNumber(x)}, ${typedNumber(m1 * x + b1)})`, right: work(x), wrong: work(x + 1) });
};

/* ------------------------------------------------- one question, and a lesson */

const check = (question) => {
  // Pre-Flight tries the key of six versions, for answer boxes and some equations. Of the rest it tries none, so do not say it did.
  if (question.questionFamily || question.generator || list(question.variants).length) {
    return LOOK('Each student gets a different version of this question, and MathMaster did not check them here. Please solve one yourself.');
  }
  const boxes = boxesOf(question);
  if (boxes) return playBackBoxes(question, boxes);
  if (['orderedPair', 'system', 'literal'].includes(question.type)) return playBackOne(question);
  if (question.type === 'stepAlgebra' && resolveStepAlgebraMode(question) === 'equation') return solveEquationQuestion(question);
  if (question.type === 'systemsWorkspace' && question.mode === 'algebraic') return solveAlgebraicSystem(question);
  if (question.type === 'systemsWorkspace' && question.mode === 'linear') return solveGraphedSystem(question);
  return LOOK('MathMaster cannot check this kind of question yet. Please solve it yourself.');
};

/** One question as the import stored it: { status, answer, reason }. Never throws: a question that breaks the check needs a look. */
export const checkQuestionAnswer = (question) => {
  try {
    return check(deliveredQuestionForGrading(question));
  } catch {
    return LOOK('MathMaster could not check this question. Please solve it yourself.');
  }
};

/** A whole lesson, in order. Every question is in the list; none is dropped. */
export const checkLessonAnswers = (questions) => {
  const rows = list(questions).map((question, index) => ({ number: index + 1, questionId: text(question?.questionId), ...checkQuestionAnswer(question) }));
  const count = (status) => rows.filter((row) => row.status === status).length;
  return { rows, counts: { checked: count('checked'), needsYourLook: count('needsYourLook'), couldNotBeUsed: count('couldNotBeUsed') } };
};
