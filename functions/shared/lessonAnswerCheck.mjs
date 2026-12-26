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
 * A question that differs for each student is built a few times, and each version is checked as an ordinary question. The
 * worst one speaks for all, and the reason says how many were tried.
 *
 * Plays back: answer boxes, tables, ordered pairs, and systems and formulas with a typed answer. Solves (lessonSecondWay.mjs):
 * straight-line equations and inequalities in the step solver, with absolute values if there are any; systems of two or three
 * linear equations; the polynomial workshop (lessonPolynomials.mjs); an inequality to graph on a number line; one, two or three inequalities to graph in x and y; and equations with one root. Everything
 * else says plainly that it is not read yet.
 *
 * Nothing calls this yet. The result screen (AI_DRAFT_CHECKS) will. Pure: no network, no clock, and it changes no question.
 */
import { answerCandidatesForField, choiceFieldOptions, isChoiceAnswerField, matchesFieldAnswer } from './answerUtils.mjs';
import { latexToExpression } from './algebra/latexToExpression.mjs';
import { evaluate } from './algebra/safeMath.mjs';
import { asksForAForm, asksToFactor, asTyped, holdsAnEquation, isTheProblem, judge, knowsTheSentences, problemOf, readMath, saidPositive, saidToBe, saysBelowZero, shownAndNotAsked, turnsIt, unfinished, wrongEquality } from './lessonBoxes.mjs';
import { halfPlane, holdsAt, pointsIn, regionOf, sameHalfPlane, wrongAbout } from './lessonHalfPlanes.mjs';
import { workshopProblem, WORKSHOP_FIELDS } from './lessonPolynomials.mjs';
import { linearSolutionOf, readNumber } from './lessonKeyChecks.mjs';
import { isSupportedRadicalEquation } from './toolMath/algebra-relations/radicalEquationShape.mjs';
import { readRadical, sameWritten, wrongInWork } from './lessonRadicals.mjs';
import { plainRelation, sameEquations, sameSolutionSet, solveLinearSystem, solveRelation } from './lessonSecondWay.mjs';
import { isFamilyBackedQuestion, resolveFamilyQuestionInstance } from './questionFamilyInstance.mjs';
import { multiAnswerFields, tableEditableKeys } from './ordinaryResponseGrading.mjs';
import { deliveredQuestionForGrading } from './serverGrading/deliveredQuestion.mjs';
import { gradeServerResponse } from './serverGrading/serverResponseGrading.mjs';
import { relationSourceFromQuestion, resolveStepAlgebraMode } from './serverGrading/stepAlgebraRouting.mjs';
import { buildToolResponse } from './serverGrading/toolResponseContract.mjs';
import { withPromptRelationSource } from './runtime/stepAlgebraRelationRouting.mjs';
import { studentBuildInequalityEnabled, studentBuildInequalityTask } from './toolMath/systemsWorkspace/inequalityBuilderAdapter.mjs';
import { parseFlexibleIntervalNotation, sameIntervals } from './toolMath/intervalNumberLine/intervalMath.mjs';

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
    if (Math.abs(value - above / below) <= Math.max(1e-9, 1e-14 * Math.abs(value))) return below === 1 ? String(above) : `${above}/${below}`;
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
  return workOutBoxes(question, boxes, answer, (box, value) => give({ ...first, [box.id]: value }).right);
};

/*
 * A box that states its own problem ("√63 =", or one expression to simplify in the sentence) is worked out here, a second way.
 * One wrong key is enough to refuse the question. It is checked only when every box is worked out and finished.
 */
const FIELD_READ_OR_HARMLESS = new Set(['id', 'label', 'type', 'options', 'choices', 'answer', 'acceptedAnswers', 'inputProfile', 'answerFormat', 'requiredSymbols', 'inputContract', 'gradingMode', 'optionRationales', 'answerForm',
  'numericTolerance', 'numberRules', 'equivalence', 'followThrough', 'toolProfile', 'scoreWeight', 'partialCredit']);
/** Read here, or labels that say where an exam question came from. */
const READ_WITH_BOXES = ['answerFields', 'misconceptions', 'supportHints', 'directionSteps', 'calculatorPolicy', 'assessmentContext', 'assessedConstruct', 'taskType', 'representation', 'assessmentItemFormat',
  'ccmrChallengeTier', 'ccmrFamilyRole', 'ccmrAuthenticLanguage', 'ccmrSource'];
/** "expression" says how to type an answer. "as a power of 6" says what to write, and so does any other value not on this list. */
const PLAIN_FORMATS = { answerFormat: ['expression', 'number'], gradingMode: ['simplestRadicalForm', 'factoredForm'], answerForm: ['simplifiedPolynomial'] };
const workOutBoxes = (question, boxes, answer, takes) => {
  if (question.type !== 'multiAnswer') return LOOK(LOOK_AT_THE_KEY, answer);
  const known = knowsTheSentences(question.prompt);
  const steps = textsIn([question.directionSteps, question.sectionTitle]).join(' ');
  const problems = boxes.map((box) => {
    const named = boxes.length === 1 ? '' : ` for "${box.label}"`;
    const source = problemOf(box.label, question.prompt, boxes.length);
    const expression = source && readMath(source);
    if (!expression) return LOOK(LOOK_AT_THE_KEY, answer);
    const positive = saidPositive(question.prompt, expression.letters);
    for (const key of box.keys) {
      const read = readMath(key);
      const verdict = read && judge(expression, read, positive);
      // "Square both sides: x + 7 =" is a step in solving an equation. What it equals is another side, not another way to write it.
      if (verdict === 'different' && expression.letters.length && holdsAnEquation(question.prompt)) return LOOK(LOOK_AT_THE_KEY, answer);
      // The box may want something made from the expression, or the letter may be below zero.
      if (verdict === 'different' && (!known || (expression.letters.length && saysBelowZero(question.prompt)))) return LOOK(`The answer${named} is ${key}. MathMaster worked out ${source} and got something else. Please read what the question asks for.`, answer);
      if (verdict === 'different') return REFUSED(`The answer${named} is ${key}. MathMaster worked out ${source} and got something else.`, answer);
      if (!verdict) return LOOK(LOOK_AT_THE_KEY, answer);
      if (verdict === 'close') return LOOK(`The answer${named} is ${key}, which is close to ${source} and not equal to it. Please check that it should be rounded.`, answer);
      if (verdict === 'aboveZero') return LOOK(`The answer${named} is right only when the letters are above zero, and the question does not say that they are.`, answer);
      if (!known || turnsIt(steps)) return LOOK(READ_THE_WORDS, answer);
      if (isTheProblem(expression, read)) return LOOK(`The answer${named} is the problem written again. Please look at it.`, answer);
      const left = unfinished(read, { factor: asksToFactor(question.prompt, expression), from: expression });
      if (left) return LOOK(`The answer${named} is equal to ${source}, but it ${left}. Please look at it.`, answer);
      if (asksForAForm([question.prompt, box.label, ...textsIn(question.directionSteps)].join(' '), read)) return LOOK(READ_THE_WORDS, answer);
    }
    const isEqual = (read) => judge(expression, read, positive) === 'same';
    for (const choice of list(box.choices).filter((one) => !box.taken.includes(one))) {
      const read = readMath(choice);
      if (!read) return LOOK(`MathMaster could not read the choice${named} ${choice}. Please check that it is wrong.`, answer);
      if (isEqual(read)) return LOOK(`Another choice${named} is equal to ${source} too: ${choice}. Please check that the words rule it out.`, answer);
    }
    const scolded = list(question.misconceptions).filter(({ field }) => !field || field === box.id).flatMap(({ match }) => [match].flat())
      .find((said) => { const read = readMath(said); return read && isEqual(read) && !unfinished(read, { factor: asksToFactor(question.prompt, expression), from: expression }); });
    if (scolded !== undefined) return LOOK(`The question calls ${scolded} a mistake${named}, and it is a right answer.`, answer);
    if (!box.choices && [`2*(${box.keys[0]})+1`, `-(${box.keys[0]})-1`].some((wrong) => judge(expression, readMath(wrong)) === 'different' && takes(box, wrong))) return REFUSED('The marking takes a wrong answer.', answer);
    if (!box.choices && unfinished(expression, { factor: asksToFactor(question.prompt, expression) }) && [source, asTyped(expression)].some((copied) => takes(box, copied))) return LOOK(`The marking takes ${source} itself as the answer${named}. A student can copy the problem and be marked right.`, answer);
    return null;
  }).filter(Boolean);
  const problem = problems.find((row) => row.status === 'couldNotBeUsed') || problems[0];
  if (problem) return problem;
  const unread = multiAnswerFields(question).flatMap((field) => Object.keys(field).filter((key) => !FIELD_READ_OR_HARMLESS.has(key) && !isEmpty(field[key])));
  if (unread.length) return LOOK(`MathMaster worked this out. A box also has "${unread[0]}", which MathMaster does not read here. Please read it.`, answer);
  const format = multiAnswerFields(question).flatMap((field) => Object.entries(PLAIN_FORMATS).filter(([key, known]) => !isEmpty(field[key]) && !known.includes(field[key])).map(([key]) => field[key]))[0];
  if (format) return LOOK(`MathMaster worked this out. A box also asks for "${textsIn([format]).join(' ')}". Please read it.`, answer);
  const alone = shownAndNotAsked(question.prompt, boxes.map((box) => readMath(problemOf(box.label, question.prompt, boxes.length))));
  if (alone) return LOOK(`MathMaster worked out every box. The sentence also shows ${alone}, and no box says that it is about it. Please read the sentence.`, answer);
  // "The answer is 7" must be what one of the boxes comes to.
  const worked = boxes.map((box) => readMath(box.keys[0]));
  const wrongIn = (line) => wrongEquality(line) || saidToBe(line, 'answer').find(({ said }) => !worked.some((key) => judge(key, readMath(said)) === 'same'))?.words || null;
  const slip = textsIn([question.supportHints, question.directionSteps]).map(wrongIn).find(Boolean);
  if (slip) return LOOK(`A hint says ${slip}. MathMaster could not match that to the mathematics, so please read it.`, answer);
  return otherPartsProblem(question, [], { wrongIn, heldAgainst: 'mathematics' }, answer, READ_WITH_BOXES) || CHECKED(answer);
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
  if ([wrong].flat().some((work) => mark(work).right)) return REFUSED('The marking takes a wrong answer.', answer);
  return CHECKED(answer);
};

const SIGN = /<=|>=|<|>|=/;

/*
 * THE WORDS. MathMaster solves the mathematics it holds; the student reads a sentence. The sentence may ask for something else
 * ("What is x + 10?", "Write the first step", "Triple the answer"), and no list of forbidden words would be complete. A list of
 * allowed single words is not enough either: plain words make sentences that are not. So these are whole phrases, and every part
 * of the prompt must be one. ¤ stands for a relation (2x + 3 = 7) and u for the question's own unknown. Any other phrase, number
 * or expression means a person must read it. A story always does.
 */
const SYSTEM = String.raw`(?:the |this )?(?:resulting |reduced |sized )?(?:system|equations)(?: of equations)?`;
const RELATIONS = '¤(?: and ¤| or ¤|, ¤)*';
const HOW = String.raw`(?: (?:for u(?: and u)*|by (?:elimination|substitution)|using (?:elimination|substitution)|algebraically|independently|step by step|with your teacher|on your own|with either strategy))*`;
const phrase = (...sources) => sources.map((source) => new RegExp(`^(?:${source})$`));
/** The parts that ask for the solution. A question must have one of its kind; a graph alone does not ask to solve. */
const ASKS_TO_SOLVE = phrase(
  `solve(?: it| (?:the|this|each) (?:equation|inequality)| ${SYSTEM})?(?: ${RELATIONS})?${HOW}`,
  `use (?:elimination|substitution) to solve ${SYSTEM}`,
);
const ASKS_TO_GRAPH = phrase(
  `graph ${RELATIONS}(?: on the number line)?`, `graph (?:${SYSTEM}(?: ${RELATIONS})?|(?:both|the) equations(?: of the system)?(?: ${RELATIONS})?)`,
  'graph (?:the|its|your) solution(?: set)?(?: on the number line)?', 'graph (?:the|this) inequality(?: ¤)?(?: on the number line)?',
);
/** The parts that ask for nothing new: how to work, how to write the same answer, and what to do when there is none. */
const ASKS_NO_MORE = phrase(
  `${RELATIONS}${HOW}`, 'hey', 'honors', 'i remember this', 'one step at a time', 'your choice', 'do the same thing to both sides', 'use the workspace to do the same thing to both sides',
  '(?:clear|distribute|clear the fractions?)(?: or distribute)? first(?: if you like)?', 'divide both sides first', 'clear the fractions?', 'get the absolute value alone(?: first)?', 'isolate the absolute value(?: first)?',
  'split', 'split it into two equations', 'check both answers', 'show your work', 'show your steps', 'keep your work in the systems workspace',
  'choose (?:elimination or substitution|substitution or elimination|an efficient elimination or substitution path)', 'eliminate the same variable from two pairs of equations', 'back-substitute', 'reduce (?:it )?to a sized system',
  '(?:keep|give|write) (?:the|your|any) (?:answer|solution) exact', 'write a fractional answer as a fraction',
  'give (?:it|the solution|the answer|your answer)', 'give the solution if there is exactly one', 'write (?:it|the solution|the solution set|the interval|your answer)(?: in interval notation)?',
  '(?:check|verify) (?:it|the solution|your solution|your answer|(?:the|your) ordered (?:pair|triple))(?: in (?:both|all three|the|the original|both original|all three original) equations?)?',
  '(?:decide|tell) how many solutions (?:it|the system) has', 'decide whether it has one solution', 'if it has exactly one',
  'no solution', 'infinitely many solutions',
  'if no value(?: of (?:the variable|u))? makes the equation true', 'every value does', 'say so',
);
const AN_OUTCOME = /\b(?:no solution|infinitely many solutions|every value does)\b/;
const NAMES_THE_CHOICE = /\b(?:decide|tell|if no value)\b/;
const fits = (phrases, part) => phrases.some((one) => one.test(part));
/** One part of a sentence: a phrase above, or two of them joined by "and", "then" or "or". */
const isPlainPart = (part, more = []) => fits([...ASKS_NO_MORE, ...ASKS_TO_SOLVE, ...ASKS_TO_GRAPH, ...more], part)
  || [...part.matchAll(/ and then | and | then | or /g)].some(({ index, 0: joint }) => isPlainPart(part.slice(0, index), more) && isPlainPart(part.slice(index + joint.length), more));

/** The mathematics in the sentence, its parts, and whether every part is plain. */
const readWords = (prompt, unknowns, more = []) => {
  const relations = [];
  let readable = true;
  const mathematics = (piece) => {
    if (!piece.trim()) return ' ';
    if (SIGN.test(piece)) { relations.push(piece.replace(/\s*∪\s*/g, ' or ').trim()); return ' ¤ '; }
    return ` ${piece.trim().split(/\s+/).map((one) => (unknowns.includes(one) ? 'u' : one)).join(' ')} `;
  };
  // Prose with no dollar signs: words of two letters or more are words, and what stands between them may be mathematics.
  const sentence = (words) => words.split(/([.,;:?!](?=\s|$)|\s[—–](?=\s))/).map((part, at) => (at % 2 ? part.trim() : part.replace(/\bor\b/g, '∪').split(/([A-Za-z]{2,}(?:-[a-z]{2,})?)/)
    .map((piece, index) => {
      if (index % 2) return ` ${piece} `;
      const [, before, inner, after] = /^([\s∪]*)(.*?)([\s∪]*)$/s.exec(piece);
      return `${before.replace(/∪/g, ' or ')}${mathematics(inner)}${after.replace(/∪/g, ' or ')}`;
    }).join(''))).join(' ');
  const words = text(prompt).replace(/\b[23]\s*[×x]\s*[23]\b/g, 'sized');
  let read = '';
  if (words.includes('$')) {
    words.split('$').forEach((piece, index) => {
      if (index % 2) read += mathematics(plainRelation(piece));
      else if (SIGN.test(plainRelation(piece))) readable = false; // Mathematics outside the dollar signs is not read.
      else read += sentence(piece);
    });
  } else if (words.includes('\\')) readable = false; // LaTeX with no dollar signs: cutting it up would misread it.
  else read = sentence(plainRelation(words));
  // "No solution" is one of the outcomes to choose from, or it is an answer. Only a sentence that says which is plain.
  if (read.toLowerCase().replace(/\s+/g, ' ').split(/[.!]/).some((one) => AN_OUTCOME.test(one) && !NAMES_THE_CHOICE.test(one))) readable = false;
  const parts = read.toLowerCase().split(/[.,;:!—–]/).map((part) => part.replace(/\s+/g, ' ').trim().replace(/^(?:and then|and|then|or) /, '')).filter(Boolean);
  return { relations, parts: readable ? parts : ['?'], plainWords: readable && parts.every((part) => isPlainPart(part, more)), asks: (phrases) => parts.some((part) => part.split(/ and then | and /).some((one) => fits(phrases, one)) || fits(phrases, part)) };
};
/** "x = 7" or "x > 0" by itself: what someone claims, or a limit. It is not the question to solve. */
const isClaim = (relation, unknown) => {
  const sides = relation.split(SIGN).map((side) => side.trim());
  return sides.length === 2 && sides.includes(unknown);
};
const THE_WORDS_DISAGREE = 'The words of the question and its mathematics do not have the same answer.';
const READ_THE_WORDS = 'MathMaster solved the mathematics of this question. Its words may ask for something more, so please read them.';

/** null when the words plainly ask for this one unknown's solution set; or the row that says why not. */
const wordsProblem = (prompt, unknown, pieces, answer, asked = ASKS_TO_SOLVE) => {
  const { relations, plainWords, asks } = readWords(prompt, [unknown]);
  const solved = relations.map((relation) => ({ relation, ...solveRelation(relation) }));
  const same = (one) => one.unknown === unknown && sameSolutionSet(one.pieces, pieces);
  const toSolve = solved.filter((one) => one.unknown === unknown && !isClaim(one.relation, unknown));
  if (toSolve.length && !toSolve.some(same)) return REFUSED(THE_WORDS_DISAGREE, answer);
  return plainWords && asks(asked) && solved.every(same) ? null : LOOK(READ_THE_WORDS, answer);
};
/** The same for a system: the equations in the words are the question's own, all of them, or the words hold none. */
const systemWordsProblem = (prompt, equations, unknowns, answer, asked = ASKS_TO_SOLVE) => {
  const { relations, plainWords, asks } = readWords(prompt, unknowns);
  const same = relations.length ? sameEquations(relations, equations, unknowns) : true;
  // "Dana says x = 3 and y = 2" is a claim, not a system. A person reads it.
  const claims = relations.some((relation) => unknowns.some((unknown) => isClaim(relation, unknown) && readNumber(relation.split('=').find((side) => side.trim() !== unknown)) !== null));
  if (same === false && !claims && relations.length === equations.length) return REFUSED(THE_WORDS_DISAGREE, answer);
  return plainWords && asks(asked) && same ? null : LOOK(READ_THE_WORDS, answer);
};

/*
 * EVERY ANSWER WRITTEN ON THE QUESTION. The marking of a workspace reads none of these, and a teacher and a student may. A
 * wrong one is still a wrong answer. `compare` says 'same', 'different', or null for one it cannot read.
 */
const answersWrittenOn = (question) => [question.answer, question.solution, question.correctAnswer, question.expectedAnswer, question.solutionKey?.display ?? question.solutionKey?.value,
  question.solutionReview?.answerSummary, question.solutionReview?.finalAnswer, ...list(question.acceptedAnswers)]
  .filter((said) => said !== undefined && said !== null && said !== '');
const writtenAnswerProblem = (question, compare, answer) => {
  const problems = answersWrittenOn(question).flatMap((said) => {
    const words = typeof said === 'object' ? JSON.stringify(said) : String(said);
    const verdicts = sayings(said).map(compare);
    const verdict = ['different', null, 'same'].find((one) => verdicts.includes(one));
    if (verdict === 'different') return [REFUSED(`It came with the answer ${words}. MathMaster solved it and got a different one.`, answer)];
    return verdict ? [] : [LOOK(`It came with the answer ${words}, which MathMaster could not read.`, answer)];
  });
  return problems.find((row) => row.status === 'couldNotBeUsed') || problems[0] || null;
};
const verdictOf = (same) => (same ? 'same' : 'different');
const NO_SOLUTION = /^no (?:real )?solutions?\.?$/i;
const EVERY_VALUE = /^(?:all real numbers|infinitely many solutions?|every value(?: of [a-z])?)\.?$/i;
/**
 * The answers one line gives. "−5 < x < 3, written (−5, 3)" and "x < 7, or (−∞, 7)" say it twice, and each is compared.
 * "x = 6 (x = −9 is extraneous)" says it once, and says that −9 is no solution. Any other remark stays, and then the line is not read.
 */
const NOT_A_SOLUTION = Symbol('said not to be a solution');
const sayings = (said) => {
  if (typeof said === 'object') return [said];
  const words = String(said).replace(/\$/g, '').trim();
  const [, , extra] = /\s*\((?:and )?([a-z]) = (\S+) is extraneous\)$/i.exec(words) || [];
  const rest = words.replace(/\s*\((?:and )?[a-z] = \S+ is extraneous\)$|\s*\(check it\)$/i, '').trim();
  const twice = /^([^,]*[^,\s]),\s*(?:written|or)\s+([[(].*)$/i.exec(rest);
  return [...(twice ? twice.slice(1) : [rest]), ...(extra ? [{ [NOT_A_SOLUTION]: extra }] : [])];
};
const isPoint = (piece) => piece.min !== null && piece.min === piece.max;
const isInside = (pieces, value) => pieces.some(({ min, max }) => (min === null || value >= min - 1e-9) && (max === null || value <= max + 1e-9));
const compareSet = (unknown, pieces) => (stated) => {
  if (stated?.[NOT_A_SOLUTION] !== undefined) {
    const value = readNumber(stated[NOT_A_SOLUTION].replace(/−/g, '-'));
    return value === null ? null : verdictOf(!isInside(pieces, value));
  }
  if (typeof stated === 'object') return null;
  let said = String(stated);
  if (pieces.every(isPoint)) said = said.replace(/\s+and\s+|,\s*(?=[a-z]\s*=)/gi, ' or '); // "x = 4 and x = −6" names two solutions.
  said = said.replace(/,\s*(?=(?:or|and)\s)/gi, ' ');
  if (NO_SOLUTION.test(said)) return verdictOf(!pieces.length);
  if (EVERY_VALUE.test(said)) return verdictOf(sameSolutionSet(pieces, [{ min: null, max: null, minClosed: false, maxClosed: false }]));
  const number = readNumber(said.replace(/−/g, '-'));
  if (number !== null) return verdictOf(sameSolutionSet(pieces, justTheValue(number)));
  const solved = solveRelation(said);
  if (solved.unknown === unknown) return verdictOf(sameSolutionSet(solved.pieces, pieces));
  const intervals = /^[[(]/.test(said) ? parseFlexibleIntervalNotation(said) : null;
  return intervals?.length ? verdictOf(sameIntervals(intervals, pieces)) : null;
};
const compareSystem = ({ unknowns, kind, solution }) => (stated) => {
  const said = typeof stated === 'object' ? '' : String(stated).replace(/−/g, '-');
  if (NO_SOLUTION.test(said)) return verdictOf(kind === 'none');
  if (EVERY_VALUE.test(said)) return verdictOf(kind === 'infinite');
  let values = null;
  if (Array.isArray(stated)) values = stated;
  else if (typeof stated === 'object') values = unknowns.map((name) => stated[name]);
  else if (/^\(.*\)$/.test(said)) values = said.slice(1, -1).split(',');
  else {
    const named = Object.fromEntries(said.split(/,|\band\b/).map((part) => part.split('=').map((side) => side.trim())));
    values = unknowns.map((name) => named[name]);
  }
  const numbers = values.map(readNumber);
  if (numbers.length !== unknowns.length || numbers.some((value) => value === null)) return null;
  return verdictOf(kind === 'one' && unknowns.every((name, index) => Math.abs(solution[name] - numbers[index]) <= 1e-9 * Math.max(1, Math.abs(numbers[index]))));
};
/*
 * WHAT ELSE THE QUESTION CARRIES. The import keeps more than this check solves. Other words the student reads must be plain too.
 * A hint or a worked step that ends in another value ("so x = 5") is read by a person. And a part nobody taught this check to
 * read is named, not passed over.
 */
const OTHER_WORDS = ['context', 'instructions', 'directions', 'taskDirections'];
const READ_OR_HARMLESS = new Set([
  // Read here, or by the marking this check runs.
  'type', 'prompt', ...OTHER_WORDS, 'answer', 'solution', 'correctAnswer', 'expectedAnswer', 'acceptedAnswers', 'generatedAnswer', 'solutionKey', 'solutionReview', 'hints', 'attemptFeedback',
  'equation', 'equationLatex', 'leftExpression', 'rightExpression', 'inequalityText', 'solveFor', 'variable', 'variables', 'objective', 'algebraPrompts', 'relationWorkspace', 'equations', 'mode', 'method',
  'requireVerification', 'system', 'equationLabels', 'interaction', 'intervals', 'ask', 'graph', 'min', 'max', 'step', 'snapStep', 'autoViewport',
  // How the workspace helps, and where the question sits. None changes what is asked or what is right.
  'scaffold', 'guidedNotes', 'guidedSteps', 'example', 'workspaceDifficulty', 'microQuestions', 'allowModeToggle', 'askEfficiency', 'exactSolution', 'representSolution', 'purpose',
  'standard', 'primaryStandard', 'alignments', 'activityRole', 'dok', 'difficultyBand', 'studentActions', 'questionId', 'questionWeight', 'questionWeightBasis', 'sectionId', 'sectionTitle',
  'familyId', 'familyVersion', 'familyInstance', 'questionFamily',
]);
const isEmpty = (value) => value === undefined || value === null || value === false || value === '' || (typeof value === 'object' && !Object.keys(value).length);
const textsIn = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(textsIn) : []);

/** A number, or arithmetic that comes to one: 5, −3/4, 10/2. null for anything with a letter in it. */
const arithmetic = (words) => {
  if (!/^[-+*/^().\d\s]+$/.test(words) || !/\d/.test(words)) return null;
  try { const value = evaluate(words); return Number.isFinite(value) ? value : null; } catch { return null; }
};
/**
 * What a line of work says the unknown is: "x = 5", "x is 5", "x = 10/2 = 5", "x < 5", "the answer is 5". Not "x + y = 5", "2x = 10"
 * or "−1 < x < 5". Too much is better than too little here: a claim that is not the solution only means that a person reads it.
 */
const claimsIn = (words, unknowns) => {
  const line = plainRelation(words.replace(/\$/g, ' ')).replace(/[·×]|\\(?:cdot|times)(?![a-z])/g, '*').replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)').replace(/\b([a-z])\s+(?:is equal to|equals|is|(?:must|should|has to|will) (?:be|equal)|(?:comes|works) out (?:to|as)|turns out to be)\s+(?=[-(\d.])/gi, '$1 = ')
    .replace(/\b(?:answer|solution|value)(?:\s+(?:is|must be|should be|equals|comes to)|\s*[:=])\s*(?=[-(\d.])/gi, `; ${unknowns.length === 1 ? unknowns[0] : '?'} = `);
  // "x = 2 or 5" says both.
  const both = line.replace(/\b([a-z]) = (-?[\d./]+),? (or|and) (?=-?[\d./]+(?!\s*[-+*/^=(a-z\d]))/gi, '$1 = $2 $3 $1 = ');
  return [...both.matchAll(/(^|.)\s*(?<![\w)])([a-z])\s*(<=|>=|=|<|>)((?:\s*[-+*/^().\d=])+)(?![a-z])/gi)]
    .filter(([, before, name]) => !/[-+*/^×÷·=<>]/.test(before) && unknowns.includes(name.toLowerCase()))
    .flatMap(([, , name, sign, rest]) => rest.replace(/[\s.(]+$/, '').split('=').map(arithmetic).filter((value) => value !== null).map((value) => ({ name: name.toLowerCase(), sign, value })));
};
/** "A false statement (like 3 = 8) means no solution" teaches the cases, as does a line that names both. It is no answer. */
const saysHowMany = (words) => {
  const line = words.replace(/\b(?:false|true)(?: statement| one)?(?: \([^)]*\))? means[^.;]*/gi, ' ');
  const none = /\b(?:no (?:real )?solutions?|has no answer)\b/i.test(line);
  const all = /\b(?:infinitely many solutions?|all real numbers|every (?:real )?(?:value|number)(?: of [a-z])? (?:works|is a solution))\b/i.test(line);
  return none === all ? null : none ? 'none' : 'infinite';
};
/**
 * A guided step called "Worked example" may work a problem of its own. It counts as one only when it opens with the whole problem
 * ("Solve 3x = 15. …", "Graph x < 3. …"), and then that problem is solved here and the step is held against it. Any other step
 * is about this question: "Subtract 3: 2x = 10, so x = 5" is a wrong step, whatever it is called.
 */
const EXAMPLE_OPENS = /^\s*(?:solve|graph)\b(?: the (?:system|equation|inequality))?:?\s*(.*?)(?:[.:](?=\s|$)|$)/i;
const factsOfExample = ({ instruction = '' }, unknowns, ofRelations) => {
  const opening = EXAMPLE_OPENS.exec(instruction)?.[1];
  if (!opening) return null;
  const { relations } = readWords(opening, unknowns);
  if (ofRelations) return ofRelations(relations);
  if (unknowns.length === 1) {
    const { unknown, pieces } = relations.length === 1 ? solveRelation(relations[0]) : {};
    return pieces ? { unknowns: [unknown], ...factsOfSet(unknown, pieces) } : null;
  }
  const solved = solveLinearSystem(relations);
  return solved.kind ? { unknowns: solved.unknowns, ...factsOfSystem(solved) } : null;
};
/** What a line of work says that is not so, in words for the teacher; or null. */
const wrongLine = (lines, unknowns, { isRightValue, kind, wrongIn, heldAgainst = 'graph' }) => {
  if (wrongIn) {
    const wrong = lines.map(wrongIn).find(Boolean);
    return wrong ? `says ${wrong}. MathMaster could not match that to the ${heldAgainst}, so please read it.` : null;
  }
  const claim = lines.flatMap((words) => claimsIn(words, unknowns)).find(({ name, sign, value }) => !isRightValue(name, value, sign));
  if (claim) return `says ${claim.name} ${claim.sign} ${typedNumber(claim.value)}. That is not the solution, so please read it.`;
  const count = lines.find((words) => ![null, kind].includes(saysHowMany(words)));
  return count ? `says "${count}". Please read it.` : null;
};
const otherPartsProblem = (question, unknowns, facts, answer, readToo = []) => {
  const unread = Object.keys(question).filter((key) => !READ_OR_HARMLESS.has(key) && !readToo.includes(key) && !isEmpty(question[key]));
  if (unread.length) return LOOK(`MathMaster solved this. The question also has "${unread[0]}", which MathMaster does not read here. Please read it.`, answer);
  if (OTHER_WORDS.some((key) => textsIn(question[key]).some((words) => { const read = readWords(words, unknowns); return !read.plainWords || read.relations.length; }))) return LOOK(READ_THE_WORDS, answer);
  const { commonError: _aWrongValueOnPurpose, answerSummary: _read, finalAnswer: _readToo, ...review } = question.solutionReview || {};
  const { steps, ...otherNotes } = question.guidedNotes || {};
  const guided = [...list(steps), ...list(question.guidedSteps)];
  const examples = guided.filter((step) => /\bexample\b/i.test(step?.title || ''));
  for (const step of examples) {
    const example = factsOfExample(step, unknowns, facts.ofRelations);
    const wrong = wrongLine(textsIn(step), example?.unknowns || unknowns, example || facts);
    if (wrong) return LOOK(example ? `A worked example ${wrong}` : `A worked example ${wrong.split('. ')[0]}. MathMaster could not tell which problem it solves, so please read it.`, answer);
  }
  const lines = textsIn([question.hints, question.attemptFeedback, otherNotes, guided.filter((step) => !examples.includes(step)), review]);
  const wrong = wrongLine(lines, unknowns, facts);
  return wrong ? LOOK(`A hint or a worked step ${wrong}`, answer) : null;
};
const near = (one, other) => Math.abs(one - other) <= 1e-9 * Math.max(1, Math.abs(one));
/** Is what a hint says one of the solutions, or one side of the interval? For an interval, "x = 3" is a value to try, not an answer. */
const inSet = (pieces) => (_, value, sign) => {
  if (sign === '=') return pieces.some((piece) => !isPoint(piece)) || pieces.some((piece) => near(piece.min, value));
  const [end, closed] = sign[0] === '<' ? ['max', 'maxClosed'] : ['min', 'minClosed'];
  return pieces.some((piece) => piece[end] !== null && near(piece[end], value) && piece[closed] === (sign.length === 2));
};
/** What the other parts are held against, for one unknown and for a system. */
const factsOfSet = (unknown, pieces) => ({
  isRightValue: inSet(pieces),
  kind: !pieces.length ? 'none' : pieces[0].min === null && pieces[0].max === null ? 'infinite' : 'some',
});
const factsOfSystem = ({ kind, solution = {} }) => ({
  isRightValue: (name, value, sign) => sign === '=' && name in solution && near(solution[name], value),
  kind,
});
const justTheValue = (value) => [{ min: value, max: value, minClosed: true, maxClosed: true }];

const solveEquationQuestion = (question) => {
  if (list(question.algebraPrompts).length) return LOOK('It asks for more than the solution, and MathMaster cannot check the rest yet.');
  if (question.objective?.kind && question.objective.kind !== 'isolate') return LOOK('It asks for a new form, not for a solution, and MathMaster cannot check that yet.');
  const solved = linearSolutionOf(plain(question.equation || question.equationLatex));
  if (solved.value === undefined) return LOOK(`MathMaster could not solve it: ${solved.reason}.`);
  const answer = `${solved.unknown} = ${typedNumber(solved.value)}`;
  const set = justTheValue(solved.value);
  // The second reading refuses what the first one cannot see, such as a value that makes a denominator zero.
  const again = solveRelation(plain(question.equation || question.equationLatex));
  if (again.reason) return LOOK(`MathMaster could not solve it: ${again.reason}.`);
  const problem = writtenAnswerProblem(question, compareSet(solved.unknown, set), answer) || wordsProblem(question.prompt, solved.unknown, set, answer)
    || otherPartsProblem(question, [solved.unknown], factsOfSet(solved.unknown, set), answer);
  if (problem) return problem;
  const work = (value) => ({ equation: { left: solved.unknown, right: typedNumber(value) }, promptAnswers: [] });
  return solveAndMark({ question, toolId: 'stepAlgebra', right: work(solved.value), wrong: work(solved.value + 1), answer });
};

const solveAlgebraicSystem = (question) => {
  const equations = list(question.equations).map((entry) => plain(typeof entry === 'string' ? entry : entry?.equation || entry?.latex));
  const solved = solveLinearSystem(equations);
  if (!solved.kind) return LOOK(`MathMaster could not solve it: ${solved.reason}.`);
  const { unknowns, solution, kind } = solved;
  const answer = kind === 'one' ? unknowns.map((name) => `${name} = ${typedNumber(solution[name])}`).join(', ') : { none: 'no solution', infinite: 'infinitely many solutions' }[kind];
  const problem = writtenAnswerProblem(question, compareSystem(solved), answer) || systemWordsProblem(question.prompt, equations, unknowns, answer)
    || otherPartsProblem(question, unknowns, factsOfSystem(solved), answer);
  if (problem) return problem;
  const mark = (right, wrong) => solveAndMark({ question, toolId: 'systemsWorkspace', answer, right, wrong });
  if (kind !== 'one') {
    if (unknowns.length === 3) return LOOK(`MathMaster found ${answer}. It cannot check yet what the question asks about the planes.`, answer);
    // What the student's work comes down to, and the three things said about it.
    const none = kind === 'none';
    const said = (no) => ({ reducedStatement: none ? '0 = 1' : '0 = 0', specialCase: { statementTruth: no ? 'false' : 'true', solutionCount: no ? 'none' : 'infinite', classification: no ? 'inconsistent' : 'consistent-dependent' } });
    return mark(said(none), said(!none));
  }
  // The check asks for both sides of each equation at the solution. They are worked out from the equations as written.
  const verification = Object.fromEntries(equations.map((equation, index) => {
    const [left, right] = equation.split('=').map((side) => typedNumber(evaluate(side, { ...solution })));
    return [`E${index + 1}`, { left, right }];
  }));
  const work = (values) => ({ method: 'elimination', values, verification });
  return mark(work({ ...solution }), work({ ...solution, [unknowns[0]]: solution[unknowns[0]] + 1 }));
};

/** The equations written beside the two lines. Each must be its own line's: the student reads them, and the marking does not. */
const labelsProblem = (labels, lines, answer) => {
  const wrong = list(labels).findIndex((label, index) => !lines[index] || sameEquations([plain(text(label).replace(/\$/g, ''))], [lines[index]], ['x', 'y']) !== true);
  if (wrong < 0) return null;
  return LOOK(`MathMaster could not match the label "${text(labels[wrong])}" to line ${wrong + 1}. Please read it.`, answer);
};

const solveGraphedSystem = (question) => {
  const { m1, b1, m2, b2 } = question.system || {};
  // Real numbers only: an empty value reads as 0, and the tool's own sample is not this question.
  if (![m1, b1, m2, b2].every((value) => typeof value === 'number' && Number.isFinite(value))) return LOOK('Its lines are not given as four numbers, so MathMaster cannot check it.');
  const on = (m, b, x) => ({ x, y: m * x + b });
  const construction = [[m1, b1], [m2, b2]].map(([m, b]) => ({ points: [on(m, b, 0), on(m, b, 1)] }));
  const drawn = question.interaction === 'construct' ? { construction } : {};
  const lines = [`y = (${m1})*x + (${b1})`, `y = (${m2})*x + (${b2})`];
  const x = (b2 - b1) / (m1 - m2);
  const solved = m1 === m2 ? { unknowns: ['x', 'y'], kind: b1 === b2 ? 'infinite' : 'none' } : { unknowns: ['x', 'y'], kind: 'one', solution: { x, y: m1 * x + b1 } };
  const answer = { one: `(${typedNumber(x)}, ${typedNumber(m1 * x + b1)})`, none: 'no solution', infinite: 'infinitely many solutions' }[solved.kind];
  const problem = writtenAnswerProblem(question, compareSystem(solved), answer)
    || labelsProblem(question.equationLabels, lines, answer)
    || systemWordsProblem(question.prompt, lines, ['x', 'y'], answer, [...ASKS_TO_SOLVE, ...ASKS_TO_GRAPH])
    || otherPartsProblem(question, ['x', 'y'], factsOfSystem(solved), answer);
  if (problem) return problem;
  if (solved.kind !== 'one') {
    const classify = (classification) => ({ ...drawn, classification });
    return solveAndMark({ question, toolId: 'systemsWorkspace', answer, right: classify(solved.kind), wrong: classify(solved.kind === 'none' ? 'infinite' : 'none') });
  }
  const work = (atX) => ({ ...drawn, classification: 'one', x: typedNumber(atX), y: typedNumber(m1 * x + b1) });
  return solveAndMark({ question, toolId: 'systemsWorkspace', answer, right: work(x), wrong: work(x + 1) });
};

/*
 * INEQUALITIES TO GRAPH IN X AND Y. Solved from what the student reads: the inequalities in the words, or the ones the tool shows
 * when the words hold none. What the marking was told to expect is only compared.
 */
const ASKS_TO_GRAPH_REGION = phrase(
  `graph (?:${RELATIONS}|(?:the|this) (?:inequality|system)(?: of (?:two )?(?:linear )?inequalities)?(?: ¤(?:(?: and|,) ¤)*)?|a system of two inequalities)(?: in the coordinate plane)?`, 'solve the system by graphing', 'graph it',
);
const ASKS_ABOUT_REGION = phrase(
  RELATIONS, 'honors', 'one inequality first', 'build (?:the|each|both|all three)(?: vertical| horizontal)? boundary lines?', 'build both boundaries', 'choose solid or dashed(?: for each)?', 'decide whether it is solid or dashed',
  'shade(?: (?:each half-plane|the (?:correct )?half-plane(?: of solutions)?))?', 'find the overlap', 'the (?:overlap is the solution set|solutions are where the shading overlaps)', 'watch what happens to the symbol',
  '(?:first )?rewrite (?:it|(?:each|the|the first) inequality) with u alone(?: in the tool)?(?: first)?',
);
/** What else the words may ask, and the part of the tool that asks it. The tool must ask it too, or no student can answer. */
const REGION_PARTS = [
  [phrase('test the point(?: samplepoint)?', 'test the marked point'), 'teacherTestPoint'], [phrase('classify (?:the|its) (?:solution )?region'), 'askClassification'],
  [phrase('find (?:its corners?|the corner(?: of the solution region)?)', 'decide whether it is (?:a solution|included)'), 'askVertices'],
  [phrase('(?:choose )?a (?:point|solution) of your own(?: in the overlap| that is a solution)?'), 'allowStudentTestPoint'],
];
const REGION_KEYS = ['sourceConstraints', 'expectedConstraints', 'inequalities', 'studentBuild', 'reasoning', 'testPoint', 'askClassification', 'askVertices', 'allowStudentTestPoint', 'directionSteps'];

const regionWords = (prompt, task) => {
  // A point's comma and brackets would cut the sentence.
  const { relations, parts } = readWords(text(prompt).replace(/\$?\(\s*[-−]?[\d./]+\s*,\s*[-−]?[\d./]+\s*\)\$?/g, ' samplepoint '), ['x', 'y']);
  const isRead = (part) => fits([...ASKS_TO_GRAPH_REGION, ...ASKS_ABOUT_REGION], part) || REGION_PARTS.some(([phrases, key]) => fits(phrases, part) && Boolean(task[key]))
    || [...part.matchAll(/ and then | and | then /g)].some(({ index, 0: joint }) => isRead(part.slice(0, index)) && isRead(part.slice(index + joint.length)));
  const asks = parts.some((part) => [part, ...part.split(/ and then | and | then /)].some((one) => fits(ASKS_TO_GRAPH_REGION, one)));
  const isPlain = parts.every(isRead);
  return { relations, isPlain, plainWords: isPlain && asks };
};
const planeText = (plane, relation) => `${relation}: ${plane.style} line, shaded ${['left', 'right'].includes(plane.side) ? `to the ${plane.side}` : plane.side}`;
const shown = (relation) => plainRelation(relation).replace(/\\d?frac\s*\{\s*([^{}]*?)\s*\}\s*\{\s*([^{}]*?)\s*\}/g, '($1/$2)').replace(/<=/g, '≤').replace(/>=/g, '≥').trim();

/** The student's work for one inequality: two points of its line, the style, and a point on the side to shade. */
const buildWork = (plane) => {
  const { a, b, c } = plane;
  const upright = Math.abs(b) < 1e-9;
  const [p, q] = upright ? [[c / a, 0], [c / a, 1]] : [0, 1].map((x) => [x, (c - a * x) / b]);
  return { method: 'points', x1: typedNumber(p[0]), y1: typedNumber(p[1]), x2: typedNumber(q[0]), y2: typedNumber(q[1]), point1Plotted: true, point2Plotted: true, boundaryAttempts: 1,
    style: plane.style, styleAttempts: 1, shadePoint: [p[0] - a, p[1] - b], shadeAttempts: 1, visible: true };
};
const graphingForm = ({ a, b, c, strict }) => ({ A: a / b, B: 1, C: -c / b, relation: `${b > 0 ? '<' : '>'}${strict ? '' : '='}` });

const solveInequalityGraph = (question) => {
  if (question.modeling) return LOOK('The student writes the inequalities from a story, and MathMaster cannot check that yet.');
  // With none of its own, the tool would show its sample.
  const written = list(question.expectedConstraints || question.inequalities);
  if (!studentBuildInequalityEnabled(question) || !written.length) return LOOK('MathMaster cannot check this kind of question yet. Please solve it yourself.');
  const task = studentBuildInequalityTask(question);
  if (!(task.buildConfig.boundary && task.buildConfig.lineStyle && task.buildConfig.shading)) return LOOK('Part of the graph is drawn for the student, and MathMaster cannot check that yet.');
  const { relations, plainWords } = regionWords(question.prompt, task);
  const steps = list(question.directionSteps).map((step) => regionWords(step, task));
  const onScreen = list(question.sourceConstraints).map(text);
  const source = relations.length ? relations : onScreen;
  const planes = source.map(halfPlane);
  if (!planes.length || planes.length > 3 || planes.some((plane) => !plane || plane.line)) return LOOK('MathMaster could not read the inequalities in the words of the question. Please solve it yourself.');
  const region = regionOf(planes);
  if (region.reason) return LOOK(`MathMaster could not solve it: ${region.reason}.`);
  const corners = region.corners.map(({ x, y }) => `(${typedNumber(x)}, ${typedNumber(y)})`);
  const answer = [...planes.map((plane, index) => planeText(plane, shown(source[index]))), ...(planes.length === 1 ? [] : [region.kind === 'empty' ? 'no solution' : `${region.kind} region`]), ...(task.askVertices && corners.length ? [`corners ${corners.join(', ')}`] : [])].join('; ');

  const sameList = (others) => others.length === planes.length && others.every(Boolean) && planes.every((plane) => others.some((other) => sameHalfPlane(plane, other))) && others.every((other) => planes.some((plane) => sameHalfPlane(plane, other)));
  const expected = task.expectedConstraints.map(({ A, B, C, relation }) => halfPlane(`(${A})*x + (${B})*y + (${C}) ${relation} 0`));
  if (!sameList(expected) || (relations.length && onScreen.length && !sameList(onScreen.map(halfPlane)))) return plainWords ? REFUSED(THE_WORDS_DISAGREE, answer) : LOOK(READ_THE_WORDS, answer);

  const point = task.teacherTestPoint ? [Number(task.teacherTestPoint.x), Number(task.teacherTestPoint.y)] : null;
  const compare = (stated) => {
    if (typeof stated === 'object') return null;
    const { wrong, sure, whole } = wrongAbout(stated, planes, region, point);
    return wrong ? (sure ? 'different' : null) : whole ? 'same' : null;
  };
  const factsOf = (mine, itsRegion, itsPoint) => ({ unknowns: ['x', 'y'], wrongIn: (words) => wrongAbout(words, mine, itsRegion, itsPoint).wrong });
  const ofRelations = (its) => { const mine = its.map(halfPlane); return mine.length && mine.every((plane) => plane && !plane.line) ? factsOf(mine, regionOf(mine), null) : null; };
  const named = pointsIn(question.prompt);
  const problem = writtenAnswerProblem(question, compare, answer)
    || (plainWords && named.every((one) => point && one.every((value, at) => value === point[at])) ? null : LOOK(READ_THE_WORDS, answer))
    || (steps.every((step) => step.isPlain && !step.relations.length) ? null : LOOK('MathMaster solved this. It could not read every step the student is given, so please read them.', answer))
    || otherPartsProblem(question, ['x', 'y'], { ...factsOf(planes, region, point), ofRelations }, answer, REGION_KEYS);
  if (problem) return problem;

  const { xMin = -10, xMax = 10, yMin = -10, yMax = 10 } = task.bounds || {};
  const fitsWindow = ([x, y]) => x >= xMin && x <= xMax && y >= yMin && y <= yMax;
  const windowCorners = [[xMin, yMin], [xMin, yMax], [xMax, yMin], [xMax, yMax]];
  const isSeen = ({ a, b, c }) => { const offsets = windowCorners.map(([x, y]) => a * x + b * y - c); return Math.min(...offsets) < 0 && Math.max(...offsets) > 0; };
  if (!planes.every(isSeen) || !region.corners.every(({ x, y }) => fitsWindow([x, y])) || (point && !fitsWindow(point))) return LOOK('A line, a corner or the point to test is outside the graph the student sees.', answer);

  // The tool lists the inequalities in its own order.
  const ordered = expected.map((one) => planes.find((plane) => sameHalfPlane(plane, one)));
  const yes = (holds) => (holds ? 'yes' : 'no');
  const about = (one) => ({ overall: yes(ordered.every((plane) => holdsAt(plane, one))), perInequality: ordered.map((plane) => yes(holdsAt(plane, one))) });
  const own = region.inside || [0, 0];
  const right = {
    build: ordered.map(buildWork),
    rewrite: ordered.map((plane) => ({ graphingForm: Math.abs(plane.b) < 1e-9 ? null : graphingForm(plane) })),
    regionClassification: region.kind,
    ...(point ? { teacherPointResponse: { ...about(point), onBoundary: 'yes', boundaryIncluded: about(point).overall } } : {}),
    ...(task.allowStudentTestPoint ? { studentTestPoint: own, studentPointResponse: about(own) } : {}),
    vertices: region.corners.map(({ x, y, included }) => ({ x, y, includedAnswer: yes(included) })),
  };
  const firstBuilt = (change) => ({ ...right, build: right.build.map((row, index) => (index ? row : { ...row, ...change(row) })) });
  const [{ a, b }] = ordered;
  const wrong = [
    firstBuilt((row) => ({ style: row.style === 'solid' ? 'dashed' : 'solid' })),
    firstBuilt((row) => ({ shadePoint: [row.shadePoint[0] + 2 * a, row.shadePoint[1] + 2 * b] })),
    ...(point && task.testPointReasoningEnabled ? [{ ...right, teacherPointResponse: { ...right.teacherPointResponse, overall: yes(right.teacherPointResponse.overall === 'no') } }] : []),
    ...(task.askClassification ? [{ ...right, regionClassification: region.kind === 'bounded' ? 'unbounded' : 'bounded' }] : []),
    ...(task.askVertices && region.corners.length ? [{ ...right, vertices: right.vertices.slice(1) }] : []),
  ];
  return solveAndMark({ question, toolId: 'systemsWorkspace', answer, right, wrong });
};
const sideText = (value) => (value === null ? null : typedNumber(value));
/** A solution set as the step solver holds it when the work is done: x < 4; −1 < x < 9; x = −6 OR x = 4. */
const finishedRelation = (unknown, pieces) => {
  if (!pieces.length) return { special: 'noSolution', connective: null, branches: [] };
  if (pieces.length === 1 && pieces[0].min === null && pieces[0].max === null) return { special: 'allReals', connective: null, branches: [] };
  return {
    special: null,
    connective: pieces.length > 1 ? 'OR' : null,
    branches: pieces.map((piece) => {
      if (isPoint(piece)) return { expressions: [unknown, sideText(piece.min)], relations: ['='] };
      const [low, high] = [piece.minClosed ? '<=' : '<', piece.maxClosed ? '<=' : '<'];
      if (piece.min === null) return { expressions: [unknown, sideText(piece.max)], relations: [high] };
      if (piece.max === null) return { expressions: [unknown, sideText(piece.min)], relations: [piece.minClosed ? '>=' : '>'] };
      return { expressions: [sideText(piece.min), unknown, sideText(piece.max)], relations: [low, high] };
    }),
  };
};
/** The same set with one thing wrong: an end that is open made closed, or a value one too large. */
const oneThingWrong = (pieces) => {
  if (!pieces.length) return [{ min: null, max: null, minClosed: false, maxClosed: false }];
  const [first, ...rest] = pieces;
  if (isPoint(first)) return [...justTheValue(first.min + 1), ...rest].sort((a, b) => a.min - b.min);
  if (first.min !== null) return [{ ...first, minClosed: !first.minClosed }, ...rest];
  if (first.max !== null) return [{ ...first, maxClosed: !first.maxClosed }, ...rest];
  return [];
};
const setText = (unknown, pieces) => {
  if (!pieces.length) return 'no solution';
  if (pieces[0].min === null && pieces[0].max === null) return 'all real numbers';
  return pieces.map((piece) => {
    if (isPoint(piece)) return `${unknown} = ${sideText(piece.min)}`;
    if (piece.min === null) return `${unknown} ${piece.maxClosed ? '≤' : '<'} ${sideText(piece.max)}`;
    if (piece.max === null) return `${unknown} ${piece.minClosed ? '≥' : '>'} ${sideText(piece.min)}`;
    return `${sideText(piece.min)} ${piece.minClosed ? '≤' : '<'} ${unknown} ${piece.maxClosed ? '≤' : '<'} ${sideText(piece.max)}`;
  }).join(' or ');
};
const setNotation = (pieces) => (pieces.length ? pieces.map(({ min, max, minClosed, maxClosed }) => `${minClosed ? '[' : '('}${sideText(min) ?? '−∞'}, ${sideText(max) ?? '∞'}${maxClosed ? ']' : ')'}`).join(' ∪ ') : '∅');
/** What a student types beside the graph. Each end is exact, 11/3: the marking rightly refuses 3.6667. */
const numberLineWork = (unknown, pieces) => ({ intervals: pieces, notation: setNotation(pieces), inequality: setText(unknown, pieces) });

/*
 * AN EQUATION WITH ONE ROOT, in the step solver or in the sign-and-solution tool. How the words tell the student to work must fit
 * the equation too: "cube both sides" of a square root is wrong, and "check both candidates" needs two.
 */
const ORDINALS = { 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth' };
const radicalPhrases = ({ index, alone: [r], candidates }) => {
  const root = `(?:radical|root|${index === 2 ? 'square root' : index === 3 ? 'cube root' : `${ORDINALS[index]} root`})`;
  const raise = index === 2 ? 'square' : index === 3 ? 'cube' : `raise both sides to the ${ORDINALS[index]} power`;
  const original = '(?: in the original equation)?';
  return phrase(
    `(?:isolate|get) (?:the ${root}|it)(?: alone)?(?: first)?`, index > 3 ? raise : `${raise}(?: both sides)?`, `check(?: (?:it|(?:every|each|your|the) (?:candidate|solution|answer)))?${original}`, 'watch what the isolated (?:square )?root equals',
    ...(candidates.length === 2 ? [`check both(?: candidates| answers)?${original}`] : []),
    ...(r ? ['solve the quadratic(?: by factoring)?', ...(candidates.length === 2 ? ['squaring gives a quadratic with two candidates'] : [])] : []),
    ...(candidates.filter((value) => !Number.isInteger(value)).length === 1 ? ['one candidate is a fraction', 'the quadratic you get has a fraction as one candidate'] : []),
  );
};
const NO_RADICAL = 'MathMaster could not solve it';

/** What both tools share. `shown` is the equation the tool holds. The words must show the same one. */
const solveRadical = (question, shown, readToo, mark) => {
  if (shown.reason) return LOOK(`${NO_RADICAL}: ${shown.reason}.`);
  const { unknown, candidates, solutions } = shown;
  const [set, extra] = [solutions, candidates.filter((value) => !solutions.includes(value))].map((values) => values.flatMap(justTheValue));
  const answer = `${setText(unknown, set)}${extra.length ? ` (${setText(unknown, extra)} ${extra.length > 1 ? 'are' : 'is'} extraneous)` : ''}`;
  const { relations, plainWords, asks } = readWords(question.prompt, [unknown], radicalPhrases(shown));
  const inWords = relations.map(readRadical);
  // Another equation in the words, with another answer. One that cannot be read is left to the teacher.
  if (inWords.length === 1 && inWords[0].candidates && (inWords[0].unknown !== unknown || !sameSolutionSet(inWords[0].solutions.flatMap(justTheValue), set))) return REFUSED(THE_WORDS_DISAGREE, answer);
  const compare = (stated) => {
    const said = stated?.[NOT_A_SOLUTION];
    const value = said === undefined ? null : readNumber(said.replace(/−/g, '-'));
    return value !== null && !extra.some((piece) => near(piece.min, value)) ? 'different' : compareSet(unknown, set)(stated);
  };
  const factsOf = (one) => ({ unknowns: [one.unknown], wrongIn: (words) => wrongInWork(words, one), heldAgainst: 'equation' });
  const ofRelations = (its) => { const one = its.length === 1 ? readRadical(its[0]) : {}; return one.candidates ? factsOf(one) : null; };
  const problem = writtenAnswerProblem(question, compare, answer)
    || (plainWords && asks(ASKS_TO_SOLVE) && inWords.every((one) => one.candidates && sameWritten(one, shown)) ? null : LOOK(READ_THE_WORDS, answer))
    || otherPartsProblem(question, [unknown], { ...factsOf(shown), ofRelations }, answer, readToo);
  return problem || mark(answer);
};

const solveRadicalRelation = (question, source) => {
  const read = readRadical(source);
  return solveRadical(question, read, [], (answer) => {
    // A root written as a power, or a sixth root, is marked as an ordinary equation: the tool never asks to check a candidate.
    if (!isSupportedRadicalEquation(source, { variable: read.unknown })) return LOOK('MathMaster solved this. The step solver does not ask the student to check each candidate of an equation written this way, so please try it yourself.', answer);
    const { unknown, candidates, solutions, sides } = read;
    const isSolution = (value) => solutions.includes(value);
    const work = ({ reached = candidates, said = solutions, turned = false, slip = 0 }) => ({
      relation: finishedRelation(unknown, reached.flatMap(justTheValue)),
      awaitingSymbolDecision: false,
      candidateChecks: candidates.map((value, index) => ({ candidate: typedNumber(value), left: typedNumber(sides[index][0] + slip), right: typedNumber(sides[index][1]), choice: isSolution(value) !== turned ? 'valid' : 'extraneous' })),
      solutionSet: { none: !said.length, values: said.map(typedNumber) },
    });
    return solveAndMark({
      question, toolId: 'stepAlgebra', answer, right: work({}),
      wrong: [work({ said: solutions.length ? [] : candidates }), work({ said: [Math.max(...candidates) + 1] }), work({ turned: true }), work({ slip: 1 }), work({ reached: candidates.map((value) => value + 1) }), ...(solutions.length && solutions.length < candidates.length ? [work({ said: candidates })] : [])],
    });
  });
};

/** The tool holds the equation as numbers. They are put into words here, so that one reading serves both. */
const radicalOf = ({ variable, index = 2, coefficient = 1, radicand = {}, outside = 0, rhs = {} }) => {
  const letter = /^[a-z]$/.test(variable) ? variable : 'x';
  return `(${coefficient})*nthRoot((${radicand.m ?? 1})*${letter}+(${radicand.b ?? 0}),${index})+(${outside}) = (${rhs.m ?? 0})*${letter}+(${rhs.b ?? 0})`;
};
const solveRadicalStages = (question) => {
  // With none of its own, the tool would show its sample.
  if (!question.radicalEquation) return LOOK('MathMaster cannot check this kind of question yet. Please solve it yourself.');
  const read = readRadical(radicalOf(question.radicalEquation));
  return solveRadical(question, read, ['radicalEquation'], (answer) => {
    const { unknown, index, alone: [r, s], candidates, solutions, sides } = read;
    const side = r ? `(${typedNumber(r)})*${unknown}+(${typedNumber(s)})` : typedNumber(s);
    const values = (some) => some.map(typedNumber).join(', ');
    const right = {
      isolated: side, raised: r ? `(${side})^2` : typedNumber(s ** index), candidates: values(candidates),
      rows: candidates.map((value, at) => ({ left: typedNumber(sides[at][0]), right: typedNumber(sides[at][1]), decision: solutions.includes(value) ? 'solution' : 'extraneous' })),
      finalAnswer: values(solutions), noRealSolution: !solutions.length,
    };
    const [first, ...others] = right.rows;
    return solveAndMark({
      question, toolId: 'signSolutionAnalyzer', answer, right,
      wrong: [
        { ...right, isolated: `${side}+1` }, { ...right, raised: `${right.raised}+1` }, { ...right, candidates: values(candidates.map((value) => value + 1)) },
        { ...right, rows: [{ ...first, decision: first.decision === 'solution' ? 'extraneous' : 'solution' }, ...others] }, { ...right, rows: [{ ...first, left: `${first.left}+1` }, ...others] },
        solutions.length ? { ...right, finalAnswer: '', noRealSolution: true } : { ...right, finalAnswer: right.candidates, noRealSolution: false },
        { ...right, finalAnswer: values([Math.max(...candidates) + 1]), noRealSolution: false },
      ],
    });
  });
};

const solveRelationQuestion = (question) => {
  if (list(question.algebraPrompts).length) return LOOK('It asks for more than the solution, and MathMaster cannot check the rest yet.');
  const source = relationSourceFromQuestion(withPromptRelationSource(question));
  if (readRadical(source).candidates) return solveRadicalRelation(question, source);
  const { unknown, pieces, equation, reason } = solveRelation(source);
  if (reason) return LOOK(`MathMaster could not solve it: ${reason}.`);
  const answer = setText(unknown, pieces);
  const problem = writtenAnswerProblem(question, compareSet(unknown, pieces), answer) || wordsProblem(question.prompt, unknown, pieces, answer)
    || otherPartsProblem(question, [unknown], factsOfSet(unknown, pieces), answer);
  if (problem) return problem;
  const work = (set) => ({
    relation: finishedRelation(unknown, set),
    awaitingSymbolDecision: false,
    // The screen names a candidate by its value in the student's own last line: −23/5 is "-4.6", not "-4.6000000000000005".
    candidateChecks: equation ? set.filter(isPoint).map(({ min }) => ({ candidate: String(evaluate(typedNumber(min), {})), choice: 'valid' })) : [],
    representation: equation ? null : numberLineWork(unknown, set),
  });
  return solveAndMark({ question, toolId: 'stepAlgebra', right: work(pieces), wrong: work(oneThingWrong(pieces)), answer });
};

/** The number line's own key is a list of intervals. What the student is asked to graph is read from the sentence, and only from there. */
const solveNumberLine = (question) => {
  const unknown = question.variable || 'x';
  const said = readWords(question.prompt, [unknown]).relations.map(solveRelation);
  if (said.length !== 1 || said[0].unknown !== unknown) return LOOK('MathMaster could not read one inequality in the words of the question. Please solve it yourself.');
  const [{ pieces }] = said;
  if (!pieces.length || pieces.some(isPoint)) return LOOK('MathMaster cannot check a graph like this one yet. Please solve it yourself.', setText(unknown, pieces));
  const answer = setText(unknown, pieces);
  const problem = writtenAnswerProblem(question, compareSet(unknown, pieces), answer) || wordsProblem(question.prompt, unknown, pieces, answer, ASKS_TO_GRAPH)
    || otherPartsProblem(question, [unknown], factsOfSet(unknown, pieces), answer);
  if (problem) return problem;
  return solveAndMark({
    question, toolId: 'intervalNumberLine', answer,
    right: numberLineWork(unknown, pieces), wrong: numberLineWork(unknown, oneThingWrong(pieces)),
  });
};

/** The polynomial workshop (lessonPolynomials.mjs). It holds no key: what must agree is the problem in the tool and the one in the words. */
/** "The Quotient and the Remainder" is a fair title for a division. */
const WORKSHOP_TITLES = /\b(?:quotient|remainder)s?\b/gi;
const solveWorkshop = (question) => {
  const problem = workshopProblem(question);
  if (!problem) return LOOK('MathMaster cannot check this kind of question yet. Please solve it yourself.');
  if (problem.noAnswer) return REFUSED(problem.noAnswer);
  const { answer, compare, wrongIn, right, wrong, caution } = problem;
  const words = turnsIt(text(question.sectionTitle).replace(WORKSHOP_TITLES, '')) ? 'Its title may ask for something more, so please read it.' : problem.wordsProblem(question.prompt);
  return writtenAnswerProblem(question, compare, answer) || (words ? LOOK(`MathMaster worked out the problem in the tool. ${words}`, answer) : null)
    || otherPartsProblem(question, [], { wrongIn, heldAgainst: 'problem in the tool' }, answer, WORKSHOP_FIELDS)
    || (caution ? LOOK(caution, answer) : null)
    || solveAndMark({ question, toolId: 'polynomialWorkshop', answer, right, wrong });
};

/* ------------------------------------------------- one question, and a lesson */

/** How many versions of a question that differs for each student are built and checked. */
export const VERSIONS_TRIED = 6;

const checkVersions = (question) => {
  const tried = new Map();
  let all = false;
  for (let index = 0; index < VERSIONS_TRIED && !all; index += 1) {
    const { error, question: version, instance } = resolveFamilyQuestionInstance({ question, allocation: { seat: index, variant: 0, stride: 1, index, basis: 'preview' } });
    if (error) return REFUSED('MathMaster could not build this question for a student.');
    if (tried.has(instance.fingerprint)) all = true;
    else {
      // Built: a plain question now, checked as one.
      const { questionFamily: _family, ...built } = version;
      tried.set(instance.fingerprint, check(deliveredQuestionForGrading(built)));
    }
  }
  const rows = [...tried.values()];
  const count = `${rows.length} version${rows.length === 1 ? '' : 's'}`;
  for (const status of ['couldNotBeUsed', 'needsYourLook']) {
    const found = rows.filter((row) => row.status === status);
    if (found.length) return { ...found[0], reason: `Each student gets a different version. MathMaster tried ${count}. In ${found.length} of them: ${found[0].reason}` };
  }
  return { ...rows[0], reason: `Each student gets a different version. MathMaster solved ${count} a second way, and the marking takes each answer.${all ? '' : ' It did not try the others.'}` };
};

const check = (question) => {
  if (isFamilyBackedQuestion(question)) return checkVersions(question);
  if (question.questionFamily || question.generator || list(question.variants).length) {
    return LOOK('Each student gets a different version of this question, and MathMaster did not check them here. Please solve one yourself.');
  }
  const boxes = boxesOf(question);
  if (boxes) return playBackBoxes(question, boxes);
  if (['orderedPair', 'system', 'literal'].includes(question.type)) return playBackOne(question);
  if (question.type === 'stepAlgebra' && resolveStepAlgebraMode(question) === 'equation') return solveEquationQuestion(question);
  if (question.type === 'stepAlgebra' && resolveStepAlgebraMode(question) === 'relation') return solveRelationQuestion(question);
  if (question.type === 'signSolutionAnalyzer' && question.mode === 'radicalSolve') return solveRadicalStages(question);
  if (question.type === 'polynomialWorkshop') return solveWorkshop(question);
  if (question.type === 'intervalNumberLine') return solveNumberLine(question);
  if (question.type === 'systemsWorkspace' && question.mode === 'algebraic') return solveAlgebraicSystem(question);
  if (question.type === 'systemsWorkspace' && question.mode === 'linear') return solveGraphedSystem(question);
  if (question.type === 'systemsWorkspace' && question.mode === 'inequalities') return solveInequalityGraph(question);
  return LOOK('MathMaster cannot check this kind of question yet. Please solve it yourself.');
};

/** One question as the import stored it: { status, answer, reason }. Never throws: a question that breaks the check needs a look. */
/** "Checked" is about the answer. No list of wordings finds every wrong hint, so the row says that the help must still be read. */
const HELP = ['hints', 'supportHints', 'directionSteps', 'attemptFeedback', 'guidedNotes', 'guidedSteps', 'solutionReview', 'misconceptions'];
export const READ_THE_HELP = 'MathMaster checked the answer. It did not check the words of the hints, worked steps and feedback. Please read them.';
export const checkQuestionAnswer = (question) => {
  try {
    const row = check(deliveredQuestionForGrading(question));
    return row.status === 'checked' && textsIn(HELP.map((part) => question[part])).some(text) ? { ...row, stillToRead: READ_THE_HELP } : row;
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
