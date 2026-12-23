/*
 * THE BUILT-IN LESSONS AND THE QUESTION FAMILIES THEY DRAW ON.
 *
 * A lesson question is compiled the way a teacher's import compiles it, and
 * marked by gradeServerResponse on the bytes a screen sends:
 *
 *   - a box of choices is answered with every option in turn, the other boxes
 *     holding their keys: exactly one option may be right;
 *   - a typed box is answered with its stored key;
 *   - the choice, sort and tile tools, and every generated family that has a
 *     key-work builder, are answered with the tool's own work.
 *
 * A tool that works its answer out from the question's own numbers (a graph, a
 * system, a matrix) stores no key and offers no options: there is nothing here
 * to be wrong by hand, so it is read as text only and counted as `noStoredKey`.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAssignmentBlueprintText } from '../../../src/assignmentBlueprint.js';
import { isChoiceAnswerField } from '../../../functions/shared/answerUtils.mjs';
import { resolveFamilyPreviewInstance } from '../../../functions/shared/questionFamilyInstance.mjs';
import { buildFamilyQuestion, createFamilyInstanceSequence } from '../../../functions/shared/questionFamilyEngine.mjs';
import { resolveFamilyConstraints } from '../../../functions/shared/questionFamilyContract.mjs';
import { capabilityProfiles } from '../../../functions/shared/questionFamilyCapabilities.mjs';
import { allRegisteredQuestionFamilies } from '../../../functions/shared/questionFamilyRegistry.mjs';
import { serverRecoveryKeyCheck } from '../../../functions/shared/recoveryCertificationGrading.mjs';
import { deliveredQuestionForGrading } from '../../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { buildToolResponse } from '../../../functions/shared/serverGrading/toolResponseContract.mjs';
import { gradeComposedWorkflowWork } from '../../../functions/shared/serverGrading/questionGraders/composedWorkflow.mjs';
import { gradeServerResponse } from '../../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { readResponseFormatsQuestion, responseFormatsKeyWork } from '../../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';
import { composedWorkflowWork, resolveComposedWorkflow } from '../../../functions/shared/toolMath/workflow/composedWorkflowContract.mjs';
import { buildFigureMatchResponse } from '../../../functions/shared/toolMath/workflow/figureMatch.mjs';
import { lessonFiles } from '../gradingParityAudit/realItems.mjs';
import { arithmeticFaults, bracketFaults, exponentFaults, signFaults } from './texts.mjs';
import { hintFaults, judge, keyWritingFaults, solutionFaults, twinFaults } from './truth.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const text = (value) => String(value ?? '');
const plain = (value) => JSON.parse(JSON.stringify(value));

/** Lesson files outside teacher-import-jsons that a teacher can load. */
const OTHER_LESSONS = ['drafts/district-dol2/assignment.json', 'drafts/district-dol2/makeup-honors-ready.json', 'drafts/district-dol2/makeup-practice.json', 'SAMPLE_AUTHORING_INTENT_V5.json'];
export const lessonSources = () => [...lessonFiles(), ...OTHER_LESSONS.map((name) => path.join(ROOT, name)).filter(existsSync)].map((file) => path.relative(ROOT, file));

const TEXT_KEYS = {
  prompt: ['prompt', 'label', 'responseHint', 'scenario', 'instruction', 'title', 'text', 'inequalityText'],
  solution: ['headline', 'reasoning', 'answerSummary', 'explanation'],
};
/** Every sentence of a lesson question, by where a student meets it. */
export const lessonTexts = (question) => {
  const out = [];
  const add = (place, where, value, arithmetic = false) => { if (typeof value === 'string' && value.trim()) out.push({ place, path: where, text: value, arithmetic }); };
  const walk = (node, where, place) => {
    if (typeof node === 'string') return add(place, where, node, place === 'solution' || place === 'hint');
    if (Array.isArray(node)) return node.forEach((entry, index) => walk(entry, `${where}[${index}]`, place));
    if (!node || typeof node !== 'object') return undefined;
    return Object.entries(node).forEach(([key, value]) => {
      const at = where ? `${where}.${key}` : key;
      if (/^(?:hints|supportHints|attemptFeedback)$/.test(key)) walk(value, at, 'hint');
      else if (key === 'solutionReview') { const { commonError, misconceptions, ...rest } = value || {}; walk(rest, at, 'solution'); add('solution', `${at}.commonError`, commonError); } else if (/^(?:options|choices)$/.test(key)) (Array.isArray(value) ? value : []).forEach((option, index) => add('option', `${at}[${index}]`, typeof option === 'object' ? option?.label ?? option?.text : option));
      else if (typeof value === 'string') { if (TEXT_KEYS.prompt.includes(key)) add('prompt', at, value); else if (place === 'solution' && TEXT_KEYS.solution.includes(key)) add('solution', at, value, true); } else if (!/^(?:misconceptions|alignments|graph|graphBounds|functionSpec|familyInstance|questionWeightBasis|requiredSymbols|inputContract)$/.test(key)) walk(value, at, place === 'solution' || place === 'hint' ? place : 'prompt');
    });
  };
  walk(question, '', 'prompt');
  return out;
};

const fieldsResponse = (values) => ({ kind: 'fields', type: 'multiAnswer', value: '', fields: Object.entries(values).map(([id, value]) => ({ id, value: text(value), isComplete: true })) });
const partOf = (result, id) => result?.parts?.find((part) => text(part.id) === text(id));

/** A key beside its own list ({ options, correct }): named once, and no option twice. */
const listFaults = (node, where, out, counts) => {
  if (Array.isArray(node)) { node.forEach((entry, index) => listFaults(entry, `${where}[${index}]`, out, counts)); return; }
  if (!node || typeof node !== 'object') return;
  const list = Array.isArray(node.options) ? node.options : Array.isArray(node.choices) ? node.choices : null;
  if (list && list.length && list.every((entry) => typeof entry === 'string' || typeof entry === 'number')) {
    const labels = list.map((entry) => text(entry).replace(/\s+/g, ' ').trim());
    counts.lists += 1;
    if (new Set(labels).size !== labels.length) out.push({ kind: 'two options alike', place: 'option', field: where, detail: 'one label twice in a list' });
    const key = ['correct', 'answer', 'value', 'correctOption'].map((name) => node[name]).find((value) => typeof value === 'string' || typeof value === 'number');
    if (key !== undefined && !labels.includes(text(key).replace(/\s+/g, ' ').trim())) out.push({ kind: 'key names no option', place: 'option', field: where, detail: '' });
  }
  Object.entries(node).forEach(([key, value]) => listFaults(value, where ? `${where}.${key}` : key, out, counts));
};

const markMultiAnswer = (question, counts, fault) => {
  const fields = (question.answerFields || []).filter((field) => field?.id);
  const keys = Object.fromEntries(fields.map((field) => [field.id, text(field.answer)]));
  const whole = gradeServerResponse({ question, response: fieldsResponse(keys) });
  if (!whole.graded) { fault({ kind: 'cannot be marked', place: 'key', detail: text(whole.reason) }); return; }
  for (const field of fields) {
    if (!isChoiceAnswerField(field)) {
      counts.typedKeys += 1;
      if (partOf(whole, field.id)?.isCorrect !== true) fault({ kind: 'key marked wrong by the server', place: 'key', field: field.id, detail: 'the stored key, typed as it is stored' });
      continue;
    }
    const options = (field.options || field.choices || []).map((option) => (option && typeof option === 'object' ? option.id ?? option.value ?? option.label : option));
    const right = options.filter((option) => { counts.optionsMarked += 1; return partOf(gradeServerResponse({ question, response: fieldsResponse({ ...keys, [field.id]: option }) }), field.id)?.isCorrect === true; });
    if (right.length !== 1) fault({ kind: right.length ? 'two right options' : 'no right option', place: 'option', field: field.id, detail: `the server marks ${right.length} of ${options.length} right` });
  }
};

const markTable = (question, counts, fault) => {
  const answers = question.table?.answers || {};
  const result = gradeServerResponse({ question, response: { kind: 'fields', type: 'table', value: '', fields: Object.entries(answers).map(([id, value]) => ({ id, value: text(value), isComplete: true })) } });
  if (!result.graded) { fault({ kind: 'cannot be marked', place: 'key', detail: text(result.reason) }); return; }
  Object.keys(answers).forEach((id) => { counts.typedKeys += 1; if (partOf(result, id)?.isCorrect !== true) fault({ kind: 'key marked wrong by the server', place: 'key', field: id, detail: 'a table cell' }); });
};

const markResponseFormats = (question, counts, fault) => {
  const model = readResponseFormatsQuestion(question);
  const work = responseFormatsKeyWork(model);
  if (!work) { fault({ kind: 'cannot be marked', place: 'key', detail: text(model.errors?.[0]) }); return; }
  const mark = (sent) => gradeServerResponse({ question, response: buildToolResponse({ question, toolId: 'responseFormats', work: sent }) })?.isCorrect === true;
  counts.optionsMarked += 1;
  if (!mark(work)) fault({ kind: 'key marked wrong by the server', place: 'key', detail: model.mode });
  const swaps = model.mode === 'inlineChoice' ? model.dropdowns.map((dropdown, at) => ['choices', at, dropdown.options.map((option) => option.id), dropdown.correct])
    : model.mode === 'matchTable' ? model.rows.map((row, at) => ['rows', at, model.columns.map((column) => column.id), row.correct]) : [];
  for (const [name, at, ids, correct] of swaps) for (const id of ids) {
    if (id === correct) continue;
    counts.optionsMarked += 1;
    const sent = plain(work);
    sent[name][at][1] = id;
    if (mark(sent)) fault({ kind: 'two right options', place: 'option', field: `${name}[${at}]`, detail: 'the server marks a second option right' });
  }
  if (model.mode === 'multiselect') for (const option of model.options) {
    if (model.correct.includes(option.id)) continue;
    counts.optionsMarked += 1;
    if (mark({ selected: [...model.correct.slice(1), option.id] })) fault({ kind: 'two right options', place: 'option', detail: 'the server marks a set with a wrong option right' });
  }
};

const markWorkflow = (question, counts, fault) => {
  const { composed, support } = resolveComposedWorkflow(question);
  if (!support.supported) { fault({ kind: 'cannot be marked', place: 'key', detail: text(support.reason) }); return; }
  const stages = composed.workflow || [];
  const grading = composed.grading || {};
  const ruleOf = (stage) => { const rule = grading[stage.id]; return rule && typeof rule === 'object' && 'equals' in rule ? rule.equals : rule; };
  const marksRight = (stage, value) => partOf(gradeComposedWorkflowWork(question, plain(composedWorkflowWork({ [stage.id]: value }))), stage.id)?.isCorrect === true;
  for (const stage of stages) {
    if (stage.showWhen) { counts.stagesLeft += 1; continue; }
    const rule = ruleOf(stage);
    if (Array.isArray(stage.choices) && stage.choices.length) {
      const ids = stage.choices.map((choice) => (choice && typeof choice === 'object' ? choice.id : choice));
      const right = ids.filter((id) => { counts.optionsMarked += 1; return marksRight(stage, id); });
      if (right.length !== 1) fault({ kind: right.length ? 'two right options' : 'no right option', place: 'option', field: stage.id, detail: `the server marks ${right.length} of ${ids.length} right` });
    } else if (stage.kind === 'figureMatch' && rule?.match) {
      const mark = (match) => marksRight(stage, buildFigureMatchResponse(stage, match));
      counts.optionsMarked += 1;
      if (!mark(rule.match)) fault({ kind: 'key marked wrong by the server', place: 'key', field: stage.id, detail: 'the card sort, answered with its key' });
      for (const item of stage.items || []) for (const category of stage.categories || []) {
        if (rule.match[item.id] === category.id) continue;
        counts.optionsMarked += 1;
        if (mark({ ...rule.match, [item.id]: category.id })) fault({ kind: 'two right options', place: 'option', field: `${stage.id}.${item.id}`, detail: 'a card is right in two groups' });
      }
    } else counts.stagesLeft += 1;
  }
};

const checkTexts = (question, counts, fault) => {
  for (const entry of lessonTexts(question)) {
    counts.texts += 1;
    signFaults(entry.text).slice(0, 1).forEach((seen) => fault({ kind: 'doubled sign', place: entry.place, detail: entry.path, seen }));
    exponentFaults(entry.text).slice(0, 1).forEach((seen) => fault({ kind: 'exponent printed wrong', place: entry.place, detail: entry.path, seen }));
    bracketFaults(entry.text).forEach((seen) => fault({ kind: 'unbalanced bracket', place: entry.place, detail: entry.path, seen }));
    if (/\{\{\s*[A-Za-z_]\w*\s*(?:\|\s*\w+\s*)?\}\}|\bNaN\b|\[object/.test(entry.text)) fault({ kind: 'blank left in the text', place: entry.place, detail: entry.path, seen: entry.text });
    if (!entry.arithmetic) continue;
    const sums = arithmeticFaults(entry.text, { context: `${text(question.prompt)} ${JSON.stringify(question.solutionReview || '')}` });
    counts.claims += sums.checked;
    sums.wrong.slice(0, 1).forEach((seen) => fault({ kind: 'arithmetic does not hold', place: entry.place, detail: entry.path, seen }));
    sums.rounded.slice(0, 1).forEach((seen) => fault({ kind: 'rounded, printed with =', place: entry.place, detail: entry.path, seen }));
  }
};

const MARKERS = { multiAnswer: markMultiAnswer, table: markTable, responseFormats: markResponseFormats };
const checkQuestion = (question, counts, fault) => {
  checkTexts(question, counts, fault);
  const lists = [];
  listFaults(question, '', lists, counts);
  lists.forEach(fault);
  if (question.type === 'multiAnswer') {
    twinFaults(question).filter((entry) => entry.kind !== 'key names no option' || !lists.length).forEach((entry) => fault({ ...entry, place: 'option' }));
    const [verdict] = judge(question);
    if (verdict) { counts.judged += 1; verdict.faults.forEach((entry) => fault({ ...entry, place: 'key', field: verdict.field })); }
    const solution = solutionFaults(question);
    if (solution.reads) { counts.solutionRead += 1; solution.faults.forEach((entry) => fault({ ...entry, place: 'solution', seen: question.solutionReview?.answerSummary })); }
    keyWritingFaults(question).forEach((entry) => fault({ ...entry, place: 'key' }));
  }
  hintFaults(question).forEach((entry) => fault({ ...entry, place: 'hint' }));
  const marker = Array.isArray(question.workflow) ? markWorkflow : MARKERS[question.type];
  if (marker) marker(question, counts, fault);
  else counts.noStoredKey += 1;
};

const collector = (base) => {
  const found = new Map();
  return {
    fault: (entry, at = null) => { const key = [entry.kind, entry.place, entry.field, entry.detail].join('|'); const known = found.get(key); if (known) known.shown += 1; else found.set(key, { ...base, field: null, seen: '', ...entry, seen: text(entry.seen).slice(0, 160), shown: 1, at }); },
    list: (of) => [...found.values()].map((entry) => ({ ...entry, of })),
  };
};
const freshCounts = (base) => ({ ...base, versions: 0, texts: 0, claims: 0, judged: 0, solutionRead: 0, optionsMarked: 0, typedKeys: 0, lists: 0, stagesLeft: 0, noStoredKey: 0, familyKeys: 0, familyUnkeyed: 0, every: true });

/** Every question of one lesson file; a family slot is drawn on `seats` seats. */
export const checkLesson = (file, { seats = 4 } = {}) => {
  const rows = [];
  const faults = [];
  let questions;
  try { ({ questions } = parseAssignmentBlueprintText(readFileSync(path.join(ROOT, file), 'utf8'))); } catch (error) {
    return { rows, faults: [{ bank: 'lessons', id: file, variant: null, kind: 'lesson does not import', place: 'lesson', field: null, detail: text(error?.message).slice(0, 160), seen: '', shown: 1, of: 1, at: null }] };
  }
  for (const authored of questions) {
    const base = { bank: 'lessons', id: `${path.basename(file, '.json')}#${authored.questionId}`, variant: null };
    const counts = freshCounts(base);
    const { fault, list } = collector(base);
    const drawn = authored.questionFamily ? Array.from({ length: seats }, (unused, index) => resolveFamilyPreviewInstance(authored, { index })) : [{ question: authored }];
    drawn.forEach((instance, seat) => {
      if (!instance?.question) { fault({ kind: 'no version can be made', place: 'numbers', detail: text(instance?.error) }); return; }
      counts.versions += 1;
      checkQuestion(deliveredQuestionForGrading(plain(instance.question)), counts, (entry) => fault(entry, authored.questionFamily ? { seat } : null));
    });
    rows.push(counts);
    faults.push(...list(counts.versions));
  }
  return { rows, faults };
};

export const familyKeys = () => allRegisteredQuestionFamilies().map((family) => `${family.id}@${family.version}`);

/** A setting that only works beside another one (the board's own authoring rule). */
const NEEDS_WITH = { 'linear.multipleRepresentations@2 board: "drainingTank"': { given: 'scenario' } };

/** One generated family version, under each of its settings, `draws` different questions of each. */
export const checkFamily = (key, { draws = 60 } = {}) => {
  const family = allRegisteredQuestionFamilies().find((entry) => `${entry.id}@${entry.version}` === key);
  const base = { bank: 'families', id: key, variant: null };
  const counts = freshCounts(base);
  const { fault, list } = collector(base);
  for (const profile of capabilityProfiles(family)) {
    const { values } = resolveFamilyConstraints(family, { ...profile.constraints, ...(NEEDS_WITH[`${key} ${profile.label}`] || {}) });
    const sequence = createFamilyInstanceSequence(family, values, `whole-bank|${key}`);
    for (let index = 0; index < draws; index += 1) {
      const instance = sequence.instanceAt(index);
      if (!instance) { if (!index) fault({ kind: 'no version can be made', place: 'numbers', detail: profile.label }); break; }
      counts.versions += 1;
      for (const tool of Object.keys(family.tools)) {
        const question = plain(buildFamilyQuestion({ family, instance, constraintValues: values, authored: { questionId: 'whole-bank', prompt: '' }, tool }));
        const marked = serverRecoveryKeyCheck(question, instance);
        if (marked.checked) {
          counts.familyKeys += 1;
          if (!marked.isCorrect) fault({ kind: 'key marked wrong by the server', place: 'key', detail: tool }, instance.params);
          if (!marked.wrongRejected) fault({ kind: 'a wrong answer is marked right', place: 'key', detail: tool }, instance.params);
        } else counts.familyUnkeyed += 1;
        checkQuestion(deliveredQuestionForGrading(question), counts, (entry) => fault(entry, instance.params));
      }
    }
    if (sequence.instanceAt(draws)) counts.every = false;
  }
  return { rows: [counts], faults: list(counts.versions) };
};
