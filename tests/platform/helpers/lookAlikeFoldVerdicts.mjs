/*
 * Every field grader's verdict on a student's text against a key (CF4,
 * lookAlikeFold.test.mjs): the secure close, the Path and Live Challenge
 * grader, the assignment matcher, and an assignment question graded on the
 * device and on the server. Run as a script with `--switch-off`, it loads the
 * graders with FOLD_LOOK_ALIKE_CHARACTERS turned off (a load hook rewrites
 * that one line of typedEntryGuard.mjs, nothing else) and prints the
 * verdicts of the rows given as JSON in argv: what was graded before the
 * switch was turned on (the owner's Q916). A row list too long for argv is read from stdin ("-").
 * With `--fold-first`, the same hook swaps the fold and
 * asEditorSpelling in normalizeStructuralMathLive, so the rows are graded
 * with the fold read first (CF5: the order changes no verdict).
 */
import { createRequire, register } from 'node:module';
import { pathToFileURL } from 'node:url';

export const SWITCH_LINE = 'export const FOLD_LOOK_ALIKE_CHARACTERS = true;';

export const ORDER_CALL = 'lookAlikesFolded(asEditorSpelling(value))';
const FOLD_FIRST_CALL = 'asEditorSpelling(lookAlikesFolded(value))';

const hook = ({ foldFirst = false, switchOff = false } = {}) => `
export async function load(url, context, nextLoad) {
  const result = await nextLoad(url, context);
  let source = String(result.source);
  if (${switchOff} && url.endsWith('/functions/shared/typedEntryGuard.mjs')) {
    if (!source.includes(${JSON.stringify(SWITCH_LINE)})) throw new Error('the switch line moved: lookAlikeFoldVerdicts.mjs cannot turn it off');
    return { ...result, source: source.replace(${JSON.stringify(SWITCH_LINE)}, 'export const FOLD_LOOK_ALIKE_CHARACTERS = false;') };
  }
  if (!${foldFirst} || !url.endsWith('/functions/shared/answerEquivalence.mjs')) return result;
  if (source.split(${JSON.stringify(ORDER_CALL)}).length !== 2) throw new Error('the fold call moved: lookAlikeFoldVerdicts.mjs cannot swap its order');
  source = source.replace(${JSON.stringify(ORDER_CALL)}, ${JSON.stringify(FOLD_FIRST_CALL)});
  return { ...result, source };
}`;

const graders = async () => {
  const require = createRequire(import.meta.url);
  const { matchesFieldAnswer } = await import('../../../functions/shared/answerUtils.mjs');
  const { gradeMultiAnswerResponse } = await import('../../../functions/shared/ordinaryResponseGrading.mjs');
  const { gradeServerResponse } = await import('../../../functions/shared/serverGrading/serverResponseGrading.mjs');
  const { fieldsResponse } = await import('./misconceptionFixtures.mjs');
  const { FOLD_LOOK_ALIKE_CHARACTERS, normalizeStructuralMathLive } = await import('../../../functions/shared/answerEquivalence.mjs');
  // Which order ran, read from the graders' own module (--fold-first swaps it).
  const foldFirst = String(normalizeStructuralMathLive).includes('asEditorSpelling(lookAlikesFolded(');
  const mathPath = require('../../../functions/lib/mathPath.js');
  const secureItems = require('../../../functions/lib/secureItems.js');
  return { FOLD_LOOK_ALIKE_CHARACTERS, foldFirst, matchesFieldAnswer, gradeMultiAnswerResponse, gradeServerResponse, fieldsResponse, mathPath, secureItems };
};

/** { switchOn, verdicts: [{ secure, path, assignment, device, server }] } for [[response, key, field?], …]. */
export const verdictsFor = async (rows) => {
  const g = await graders();
  const verdicts = [];
  for (const [response, key, field = {}] of rows) {
    const authored = { id: 'answer', inputProfile: 'expression', expected: key, ...field };
    const grading = g.mathPath.privateGradingDefinition({ prompt: 'Write the answer.', responseFields: [authored] });
    const payload = { responses: { answer: response } };
    const question = { questionId: 'look-alike-fold', type: 'multiAnswer', prompt: 'Write the answer.', answerFields: [{ id: 'answer', label: 'Answer', answer: key, inputProfile: 'expression', ...field }] };
    verdicts.push({
      secure: (await g.secureItems.gradeItem(grading, payload)).isCorrect === true,
      path: (await g.mathPath.gradeResponse(grading, payload)).isCorrect === true,
      assignment: g.matchesFieldAnswer(response, { answer: key, inputProfile: 'expression', ...field }) === true,
      device: g.gradeMultiAnswerResponse(question, { answer: response }).parts[0].isCorrect === true,
      server: g.gradeServerResponse({ question, response: g.fieldsResponse({ answer: response }) }).parts?.[0]?.isCorrect === true,
    });
  }
  return { switchOn: g.FOLD_LOOK_ALIKE_CHARACTERS, foldFirst: g.foldFirst, verdicts };
};

/** The assignment matcher's verdict on each { response, field }: the grader a choice or a typed field of an assignment uses. */
export const assignmentVerdictsFor = async (cases) => {
  const g = await graders();
  return { switchOn: g.FOLD_LOOK_ALIKE_CHARACTERS, foldFirst: g.foldFirst, verdicts: cases.map(({ response, field }) => g.matchesFieldAnswer(response, field) === true) };
};

/** The graders of a question with one kind of box: [kind, response, key], each marked true or false (a set, its credit; `notice`, the box's own sentence). */
export const singleVerdictsFor = async (rows) => {
  const g = await import('../../../functions/shared/ordinaryResponseGrading.mjs');
  const { numericSetCredit } = await import('../../../functions/shared/numericSetCredit.mjs');
  const { FOLD_LOOK_ALIKE_CHARACTERS, sameFormPreservingExpression, sameNumberWithThousandsSeparators } = await import('../../../functions/shared/answerEquivalence.mjs');
  const { typedEntryNotice } = await import('../../../functions/shared/typedEntryGuard.mjs');
  const kinds = {
    literal: (response, key) => g.gradeLiteralResponse({ acceptedAnswers: [key] }, response).isCorrect,
    fraction: (response, key) => g.gradeFractionResponse({ answer: key }, response).isCorrect,
    pair: (response, key) => g.gradeOrderedPairResponse({ answer: key }, response).isCorrect,
    system: (response, key) => g.gradeSystemResponse({ answer: key }, response).isCorrect,
    table: (response, key) => g.gradeTableResponse({ table: { answers: { a: key }, blanks: ['a'] } }, { a: response }).parts[0].isCorrect,
    setCredit: (response, key) => numericSetCredit(response, key),
    // What the box says before it lets the answer go ('' when it may).
    notice: (response) => typedEntryNotice(response),
    // Two comparisons asked directly.
    form: (response, key) => sameFormPreservingExpression(response, key),
    grouped: (response, key) => sameNumberWithThousandsSeparators(response, key),
  };
  return { switchOn: FOLD_LOOK_ALIKE_CHARACTERS, verdicts: rows.map(([kind, response, key]) => kinds[kind](response, key)) };
};

const readStdin = async () => {
  let text = '';
  for await (const chunk of process.stdin) text += chunk;
  return text;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [foldFirst, switchOff] = ['--fold-first', '--switch-off'].map((flag) => process.argv.includes(flag));
  if (foldFirst || switchOff) register(`data:text/javascript,${encodeURIComponent(hook({ foldFirst, switchOff }))}`);
  const last = process.argv[process.argv.length - 1];
  const rows = JSON.parse(last === '-' ? await readStdin() : last);
  const run = process.argv.includes('--assignment') ? assignmentVerdictsFor : process.argv.includes('--single') ? singleVerdictsFor : verdictsFor;
  process.stdout.write(JSON.stringify(await run(rows)));
}
