// The harness of the answer-checker lane's check of the content-quality findings.
// It reads the lessons and calls the product's own code; it changes nothing.
//
//   MM_ROOT=<a checkout of main, with node_modules> node <script>
//
// For one typed or chosen box, with every other box holding its key, `tryBox` says:
//   held    the sentence the screen shows instead of sending (no try is used), or ''
//   screen  the lesson screen's verdict on the part (gradeMultiAnswerResponse + the form step, as MultiAnswerGrader.jsx)
//   server  the server's verdict on the bytes the screen sends (gradeServerResponse on the delivered question)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const ROOT = path.resolve(process.env.MM_ROOT || process.cwd());
const load = (file) => import(pathToFileURL(path.join(ROOT, file)).href);
const [{ parseAssignmentBlueprintText }, { resolveFamilyPreviewInstance }, ordinary, { gradeServerResponse }, { deliveredQuestionForGrading },
  { formatProblemForResponse }, forms, { typedEntryNotice }, { answerCandidatesForField, isChoiceAnswerField, withoutStaleSetStamp }, follow] = await Promise.all([
  load('src/assignmentBlueprint.js'), load('functions/shared/questionFamilyInstance.mjs'), load('functions/shared/ordinaryResponseGrading.mjs'),
  load('functions/shared/serverGrading/serverResponseGrading.mjs'), load('functions/shared/serverGrading/deliveredQuestion.mjs'),
  load('src/platform/interaction/answerShapeGuard.js'), load('src/platform/interaction/useAnswerFormRules.js'),
  load('functions/shared/typedEntryGuard.mjs'), load('src/answerUtils.js'), load('functions/shared/followThrough.mjs'),
]);
await load('functions/shared/formSpecificFieldGrading.mjs');
await forms.loadAnswerForms();
export { gradeServerResponse, isChoiceAnswerField };

const plain = (value) => JSON.parse(JSON.stringify(value));
const files = new Map();
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full); else if (name.endsWith('.json')) files.set(name.slice(0, -5), full);
  }
})(path.join(ROOT, 'teacher-import-jsons'));
export const lessonNames = () => [...files.keys()].sort();

const compiled = new Map();
export const lesson = (name) => {
  if (!files.has(name)) throw new Error(`no lesson ${name}`);
  if (!compiled.has(name)) compiled.set(name, parseAssignmentBlueprintText(readFileSync(files.get(name), 'utf8')).questions);
  return compiled.get(name);
};
export const authored = (name, id) => {
  const found = lesson(name).filter((question) => question.questionId === id);
  if (found.length !== 1) throw new Error(`${name} ${id}: ${found.length} questions`);
  return found[0];
};
/** The question as a student gets it: seat `index` of a Question Family, or the question itself. */
export const drawn = (question, index = 0) => {
  if (!question.questionFamily) return plain(question);
  const made = resolveFamilyPreviewInstance(question, { index });
  if (!made?.question) throw new Error(`${question.questionId}@${index}: ${made?.error}`);
  return plain(made.question);
};
export const seats = (question, count) => {
  const seen = new Set(); const out = [];
  for (let index = 0; index < (question.questionFamily ? count : 1); index += 1) {
    const made = drawn(question, index); const mark = JSON.stringify([made.prompt, made.answerFields]);
    if (!seen.has(mark)) { seen.add(mark); out.push({ index, question: made }); }
  }
  return out;
};
export const boxes = (question) => (question.answerFields || []).filter((field) => field?.id);
export const keysOf = (question) => Object.fromEntries(boxes(question).map((field) => [field.id, String(field.answer ?? '')]));

const partOf = (result, id) => result?.parts?.find((part) => String(part.id) === String(id));
export const mark = (question, answers) => {
  const fields = boxes(question).map(withoutStaleSetStamp);
  const graded = forms.withAnswerFormsApplied({ answerFields: fields }, ordinary.gradeMultiAnswerResponse({ ...question, answerFields: fields }, answers, { followThrough: follow }));
  const response = plain(ordinary.normalizeOrdinaryResponse({ question, answerState: { parts: graded.parts } }));
  const server = gradeServerResponse({ question: deliveredQuestionForGrading(question), response });
  return { graded, server };
};
export const heldBy = (field, value) => formatProblemForResponse(field, value)
  || typedEntryNotice(value, { words: field.type === 'text' || field.inputMode === 'text' || isChoiceAnswerField(field), keys: answerCandidatesForField(field) }) || '';
export const tryBox = (question, id, value, others = {}) => {
  const field = boxes(question).find((entry) => entry.id === id);
  if (!field) throw new Error(`${question.questionId}: no box ${id} (${boxes(question).map((entry) => entry.id)})`);
  const { graded, server } = mark(question, { ...keysOf(question), ...others, [id]: value });
  const say = (result) => (result?.graded === false ? `ungraded:${result.reason}` : partOf(result, id)?.isCorrect === true ? 'right' : 'wrong');
  return { value, held: heldBy(withoutStaleSetStamp(field), value), screen: say(graded), server: say(server), whole: server.isCorrect === true };
};
export const verdictText = (r) => (r.held ? `HELD (no try used): ${r.held.split('.')[0]}` : r.screen === r.server ? r.screen : `screen ${r.screen} / server ${r.server}`);
/** Print one row's tries: `rows` is [question, box, value, note?]. */
export const show = (label, question, id, values, others) => {
  const field = boxes(question).find((entry) => entry.id === id);
  console.log(`  ${question.questionId} · ${id} · "${field?.label}" · key ${JSON.stringify(field?.answer)}${field?.acceptedAnswers?.length ? ` +${JSON.stringify(field.acceptedAnswers)}` : ''} · ${field?.gradingMode || field?.inputProfile || '-'}${field?.answerForm ? ` · answerForm ${field.answerForm}` : ''}${label ? ` · ${label}` : ''}`);
  for (const value of values) console.log(`      ${JSON.stringify(value)} -> ${verdictText(tryBox(question, id, value, others))}`);
};
/** One question compiled again from its lesson file with `patch` on one box: what a data-only change would do. Nothing is written. */
export const patched = (name, id, boxId, patch, index = 0) => {
  const document = JSON.parse(readFileSync(files.get(name), 'utf8')); let hits = 0;
  (function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (node.questionId === id) for (const field of node.answerFields || []) if (field?.id === boxId) { Object.assign(field, patch); hits += 1; }
    Object.values(node).forEach(walk);
  })(document);
  if (hits > 1) throw new Error(`${name} ${id} ${boxId}: ${hits} boxes patched`);
  if (!hits) {
    // A Question Family's box: its settings come from the generator, so the drawn question is patched instead.
    const made = drawn(authored(name, id), index); const field = boxes(made).find((entry) => entry.id === boxId);
    if (!field) throw new Error(`${name} ${id}: no box ${boxId}`);
    Object.assign(field, patch); return made;
  }
  return drawn(parseAssignmentBlueprintText(JSON.stringify(document)).questions.find((question) => question.questionId === id), index);
};
/** Where a box's settings live: 'lesson file' (a plain or a templated question), or the generator's id (functions/shared/questionFamilies*.mjs). */
export const homeOf = (name, id) => authored(name, id).questionFamily?.id || 'lesson file';
/** Every multi-answer box of every lesson, at seat 0. */
export const everyBox = function* everyBox() {
  for (const name of lessonNames()) for (const question of lesson(name)) {
    const made = drawn(question);
    for (const field of boxes(made)) yield { name, question: made, field };
  }
};
