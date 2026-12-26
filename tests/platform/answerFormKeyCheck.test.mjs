/*
 * THE SERVER'S ANSWER-FORM KEY CHECK (SERVER-KEY-FORM-CHECK; answerForm, the
 * owner's Q51 and Q52; functions/shared/answerFormKeyCheck.mjs and
 * functions/lib/answerFormKeyGate.js).
 *
 * Four callables take teacher keys: commitTeacherQuestionRepair,
 * commitFullAssignmentRepair, createAssignmentContentVersion and
 * seedPathQuestionBank. Each refuses, before its first write, a NEW or CHANGED
 * key written outside the form its box asks for, by the same function
 * Pre-Flight's screens run; a stored key resent unchanged is never refused,
 * unless the box's setting itself is new or changed. This file holds:
 *
 * - the integrator's condition (c): over every key a guarded screen can send
 *   (the lessons on eight preview seats, the Path bank on the issue plan's
 *   eight seats, and each of those keys written out of form), the screen's
 *   check and the server's give 0 differences;
 * - how a sent box is matched with its stored box, and which keys are read;
 * - the sentences a teacher reads, and the details beside them;
 * - the gate: loaded only when the call carries the setting, and a check
 *   that will not load refuses the call;
 * - the Path bank: the drawn seats, the same each call.
 *
 * The callables themselves, on the emulators, are in
 * tests/integration/callableBoundaries/answerFormKeyServer.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

import * as check from '../../functions/shared/answerFormKeyCheck.mjs';
import * as rules from '../../functions/shared/answerFormRules.mjs';
import * as generation from '../../functions/shared/pathQuestionGeneration.mjs';
import { loadPreflightAnswerForms, validateQuestionGradingContracts } from '../../src/platform/grading/gradingContract.js';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { validateQuestionSemantics } from '../../src/platform/contract/semanticValidation.js';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';

const require = createRequire(import.meta.url);
const gate = require('../../functions/lib/answerFormKeyGate.js');

await loadPreflightAnswerForms();

// --- condition (c): the screen's check and the server's, over every key -------

/** Pre-Flight's verdict on a question: the keys it names, per box (`collection[index]`). */
const screenVerdict = (question) => {
  const verdict = {};
  for (const error of validateQuestionGradingContracts(question).errors) {
    const named = /· (answerFields|responseFields|responses)\[(\d+)\] · .* asks for .*, but its key (.*) is not written that way\.$/.exec(error);
    if (!named) continue;
    verdict[`${named[1]}[${named[2]}]`] = [...named[3].matchAll(/"([^"]*)"/g)].map((match) => match[1]).sort();
  }
  return verdict;
};
/** The server's verdict on the same question sent new (no stored question: every key read). */
const serverVerdict = (question) => {
  const verdict = {};
  for (const problem of check.answerFormKeyProblems(question)) {
    const box = `${problem.collection}[${problem.index}]`;
    verdict[box] = [...(verdict[box] || []), String(problem.key).trim()].sort();
  }
  return verdict;
};

const LESSON_SEATS = 8;
const lessonQuestions = () => {
  const drawn = [];
  const root = new URL('../../teacher-import-jsons/', import.meta.url);
  for (const entry of fs.readdirSync(root, { recursive: true }).map(String).filter((name) => name.endsWith('.json'))) {
    const { questions } = parseAssignmentBlueprintText(fs.readFileSync(new URL(entry, root), 'utf8'));
    for (const authored of questions) {
      if (!JSON.stringify(authored).includes('"answerForm"')) continue;
      const seats = authored.questionFamily
        ? Array.from({ length: LESSON_SEATS }, (_, seat) => resolveFamilyPreviewInstance(authored, { index: seat }).question)
        : [authored];
      seats.forEach((question, seat) => drawn.push({ id: `${entry} ${authored.questionId}@${seat}`, question }));
    }
  }
  return drawn;
};
const seedItems = () => {
  const root = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
  return fs.readdirSync(root).filter((name) => name.endsWith('.json')).flatMap((name) => {
    const parsed = JSON.parse(fs.readFileSync(new URL(name, root), 'utf8'));
    const items = Array.isArray(parsed) ? parsed : (parsed.documents || parsed.items || parsed.questions || []);
    return items.filter((item) => JSON.stringify(item).includes('"answerForm"')).map((item) => ({ file: name, item }));
  });
};
const seedSeats = () => seedItems().flatMap(({ file, item }) => (
  generation.hasPathGenerator(item) || generation.hasPathVariants(item)
    ? generation.samplePathInstances(item, 8).map((entry, seat) => ({ id: `${file} ${item.id}@${seat}`, question: entry.question }))
    : [{ id: `${file} ${item.id}`, question: item }]
));
/** Each box's keys written out of its form: a decimal for a fraction, an uncombined sum for a complex number. */
const outOfForm = (question) => {
  const copy = structuredClone(question);
  for (const [collection, primaryName] of check.ANSWER_FORM_KEY_COLLECTIONS) {
    for (const field of copy[collection] || []) {
      if (!rules.answerFormRuleOf(field)) continue;
      const bad = field.answerForm === 'fraction' ? '0.75' : '5+1-9i';
      const primaryKey = [primaryName, 'answer', 'expected', 'expectedAnswer', 'correctAnswer'].find((name) => field[name] !== undefined && String(field[name]).trim() !== '');
      field[primaryKey || primaryName] = bad;
    }
  }
  return copy;
};

test('condition (c): over every key a guarded screen can send, the screen\'s check and the server\'s give 0 differences', () => {
  const lessons = lessonQuestions();
  const seats = seedSeats();
  // The boxes the pair lists: 6 + 11 lesson boxes on their seats, 9 Path bank boxes on theirs.
  assert.ok(lessons.length >= 17, `${lessons.length} lesson questions drawn`);
  assert.equal(seedItems().length, 9, 'the Path bank has 9 questions with a box that asks for a form');
  assert.equal(seats.length, 9 * 8, 'each drawn on the issue plan\'s 8 seats');
  const differences = [];
  let keysCompared = 0;
  let refusedBoth = 0;
  for (const { id, question } of [...lessons, ...seats]) {
    for (const [label, sent] of [['as written', question], ['out of form', outOfForm(question)]]) {
      const screen = screenVerdict(sent);
      const server = serverVerdict(sent);
      keysCompared += check.ANSWER_FORM_KEY_COLLECTIONS.reduce((count, [collection, primary, accepted]) => count
        + (sent[collection] || []).filter((field) => rules.answerFormRuleOf(field)).reduce((sum, field) => sum + check.answerFormKeysOf(field, primary, accepted).length, 0), 0);
      refusedBoth += Object.keys(server).length;
      if (JSON.stringify(screen) !== JSON.stringify(server)) differences.push({ id, label, screen, server });
      // As written, every key a screen accepts: the server refuses none.
      if (label === 'as written') assert.deepEqual(server, {}, `${id}: the server refuses nothing the screen sends`);
    }
  }
  assert.deepEqual(differences, [], '0 differences');
  assert.ok(keysCompared > 300, `${keysCompared} keys compared`);
  assert.ok(refusedBoth > 100, `${refusedBoth} out-of-form boxes refused by both`);
});

test('condition (c), every lesson question as a teacher sends it (a Question Family judged on its preview, as Pre-Flight does): 0 differences', async () => {
  const loaded = await gate.loadAnswerFormKeyCheck();
  const root = new URL('../../teacher-import-jsons/', import.meta.url);
  const differences = [];
  let questions = 0;
  let families = 0;
  let refused = 0;
  /** Pre-Flight on the question as sent: the semantic validation the model runs, family preview and all. */
  const screen = (question) => {
    const verdict = {};
    for (const error of validateQuestionSemantics(question, { label: 'Question' }).errors) {
      const named = /· (answerFields|responseFields|responses)\[(\d+)\] · .* asks for .*, but its key (.*) is not written that way\.$/.exec(error);
      if (named) verdict[`${named[1]}[${named[2]}]`] = [...named[3].matchAll(/"([^"]*)"/g)].map((match) => match[1]).sort();
    }
    return verdict;
  };
  /** The server on the same question sent new: each failing key as the screen names it (its value on the preview). */
  const server = (question) => {
    const verdict = {};
    for (const problem of gate.questionAnswerFormProblems(loaded, question, null)) {
      const box = `${problem.collection}[${problem.index}]`;
      verdict[box] = [...(verdict[box] || []), String(problem.drawn ?? problem.key).trim()].sort();
    }
    return verdict;
  };
  for (const entry of fs.readdirSync(root, { recursive: true }).map(String).filter((name) => name.endsWith('.json'))) {
    const { questions: authored } = parseAssignmentBlueprintText(fs.readFileSync(new URL(entry, root), 'utf8'));
    for (const question of authored) {
      if (!JSON.stringify(question).includes('"answerForm"')) continue;
      questions += 1;
      if (question.questionFamily) families += 1;
      for (const [label, sent] of [['as written', question], ['out of form', outOfForm(question)]]) {
        const [a, b] = [screen(sent), server(sent)];
        refused += Object.keys(b).length;
        if (JSON.stringify(a) !== JSON.stringify(b)) differences.push({ entry, id: question.questionId, label, screen: a, server: b });
        if (label === 'as written') assert.deepEqual(b, {}, `${entry} ${question.questionId}: nothing refused`);
      }
    }
  }
  assert.deepEqual(differences, [], '0 differences');
  assert.ok(questions >= 10 && families >= 5, `${questions} questions, ${families} of them families`);
  assert.ok(refused >= 17, `${refused} out-of-form boxes refused by both`);
});

test('condition (c), the Path bank as seedPathQuestionBank reads it: no built-in question is refused', () => {
  for (const { file, item } of seedItems()) {
    assert.equal(gate.seedAnswerFormProblem(check, generation, item, null), null, `${file} ${item.id}`);
  }
  // The raw templates are not in form; their drawn values are. So the seats, not the template, are read.
  const template = seedItems().find(({ item }) => item.id === 'mm_gen_6_6_2E_division-to-fraction').item;
  assert.deepEqual(check.answerFormKeyProblems(template).map((problem) => problem.key), ['{{a}}/{{b}}']);
});

// --- which keys are read ---------------------------------------------------------

const box = (fields) => ({ questionId: 'q-1', type: 'multiAnswer', prompt: 'Give it.', answerFields: fields });
const fraction = (overrides = {}) => ({ id: 'f', label: 'As a fraction', answer: '1/4', answerForm: 'fraction', ...overrides });
const keysRead = (question, previous) => check.answerFormKeyProblems(question, { previous }).map((problem) => problem.key);

test('a stored key resent unchanged is never refused; a new or changed one is', () => {
  const stored = box([fraction({ answer: '0.25' })]);
  // The stored key predates the rule: resent unchanged, it is not refused.
  assert.deepEqual(keysRead(box([fraction({ answer: '0.25' })]), stored), []);
  // Trimmed, and nothing else: " 0.25 " is the same key.
  assert.deepEqual(keysRead(box([fraction({ answer: ' 0.25 ' })]), stored), []);
  // Changed: "0.5" for "0.25" is read and refused; "1/2" for "0.5" is a changed key (no numeric equivalence), read and in form.
  assert.deepEqual(keysRead(box([fraction({ answer: '0.5' })]), stored), ['0.5']);
  assert.deepEqual(keysRead(box([fraction({ answer: '1/2' })]), box([fraction({ answer: '0.5' })])), []);
  assert.deepEqual(check.answerFormKeysToRead(fraction({ answer: '1/2' }), fraction({ answer: '0.5' })).map((entry) => entry.key), ['1/2']);
  // An accepted key added beside an unchanged stored one: only the new one is read.
  assert.deepEqual(keysRead(box([fraction({ answer: '0.25', acceptedAnswers: ['0.250'] })]), stored), ['0.250']);
  // A new question: every key is read.
  assert.deepEqual(keysRead(box([fraction({ answer: '0.25' })]), null), ['0.25']);
});

test('a box is matched with its stored box by collection and id; by place only when it has no id', () => {
  const stored = box([fraction({ id: 'a', answer: '0.25' }), fraction({ id: 'b', answer: '0.5' })]);
  // Reordered: each box still finds its own stored box, so neither stored key is read.
  assert.deepEqual(keysRead(box([fraction({ id: 'b', answer: '0.5' }), fraction({ id: 'a', answer: '0.25' })]), stored), []);
  // An id changed: the box is new, and every key of it is read.
  assert.deepEqual(keysRead(box([fraction({ id: 'a2', answer: '0.25' }), fraction({ id: 'b', answer: '0.5' })]), stored), ['0.25']);
  // No ids: by place.
  const noIds = box([fraction({ id: undefined, answer: '0.25' }), fraction({ id: undefined, answer: '0.5' })]);
  assert.deepEqual(keysRead(structuredClone(noIds), noIds), []);
  assert.deepEqual(keysRead(box([fraction({ id: undefined, answer: '0.5' }), fraction({ id: undefined, answer: '0.25' })]), noIds), ['0.5', '0.25']);
  // A box with no id is never matched with a stored box that has one.
  assert.equal(check.storedBoxFor(stored, 'answerFields', fraction({ id: undefined }), 0), null);
  // Another collection is another box.
  assert.deepEqual(keysRead({ questionId: 'q-1', responseFields: [{ id: 'a', expected: '0.25', answerForm: 'fraction' }] }, stored), ['0.25']);
});

test('the setting itself new or changed: every key of the box is read, the stored ones too (the lanes lead\'s ruling)', () => {
  const plain = box([{ id: 'f', label: 'As a fraction', answer: '0.25' }]);
  // The setting added to a box whose key is unchanged: the key is read, and the sentence says the box now asks.
  const [added] = check.answerFormKeyProblems(box([fraction({ answer: '0.25' })]), { previous: plain });
  assert.equal(added.key, '0.25');
  assert.equal(added.settingIsNew, true);
  // Changed from one form to the other.
  const complexBefore = box([fraction({ answer: '0.25', answerForm: 'complexStandardForm' })]);
  assert.deepEqual(keysRead(box([fraction({ answer: '0.25' })]), complexBefore), ['0.25']);
  // Kept apart, so that reading can change alone.
  assert.equal(check.answerFormSettingIsNew(fraction(), { id: 'f', answer: '1/4' }), true);
  assert.equal(check.answerFormSettingIsNew(fraction(), fraction()), false);
  assert.equal(check.answerFormSettingIsNew(fraction(), null), false, 'a new box is new, not a new setting');
  assert.equal(check.answerFormSettingIsNew({ id: 'f', answer: '0.25' }, fraction()), false, 'the setting taken off: nothing to read');
  // The setting taken off: nothing is read.
  assert.deepEqual(keysRead(plain, box([fraction({ answer: '0.25' })])), []);
});

test('only a box that carries the setting is read, with Pre-Flight\'s own key choice', () => {
  assert.deepEqual(keysRead(box([{ id: 'p', answer: '0.25' }]), null), []);
  assert.deepEqual(keysRead(box([{ id: 's', answer: 'x^2+1', answerForm: 'simplifiedPolynomial' }]), null), []);
  // The primary key: the preferred name, then answer, expected, expectedAnswer, correctAnswer; accepted keys after.
  assert.deepEqual(check.answerFormKeysOf({ expected: '0.5', correctAnswer: '1/2', accepted: ['0.50'] }, 'answer', 'acceptedAnswers'), ['0.5', '0.50']);
  assert.deepEqual(check.answerFormKeySlotsOf({ answer: '1/2', acceptedAnswers: ['', '2/4'] }), [{ slot: 'primary', key: '1/2' }, { slot: 1, key: '2/4' }]);
});

// --- what a teacher reads ----------------------------------------------------------

test('the refusal: plain sentences with no setting name, and the details beside them', () => {
  const stored = box([fraction({ answer: '1/4' })]);
  const plain = box([{ id: 'f', label: 'As a fraction', answer: '0.25' }]);
  const refusal = check.answerFormRefusal([
    { questionId: 'q-1', problem: check.answerFormKeyProblems(box([fraction({ answer: '0.25' })]), { previous: stored })[0] },
    { questionId: 'q-2', problem: check.answerFormKeyProblems(box([fraction({ answer: '0.25' })]), { previous: plain })[0] },
    { questionId: 'q-3', problem: check.answerFormKeyProblems(box([{ id: 'c', label: 'Simplified', answer: '5+1-9i', answerForm: 'complexStandardForm' }]))[0] },
  ]);
  assert.equal(refusal.message, [
    'Nothing was changed.',
    'Question q-1 · As a fraction: the answer key "0.25" is not written as a fraction, which this box asks for. Write the key that way, or take the setting off this box, then send it again.',
    'Question q-2 · As a fraction: this box now asks for a fraction, and its answer key "0.25" is not written that way. Write the key that way, or take the setting off this box, then send it again.',
    'Question q-3 · Simplified: the answer key "5+1-9i" is not written as a complex number in standard form, a + bi, which this box asks for. Write the key that way, or take the setting off this box, then send it again.',
  ].join('\n'));
  assert.doesNotMatch(refusal.message, /answerForm|complexStandardForm/);
  assert.deepEqual(refusal.details, {
    reason: 'answer-form-key',
    problems: [
      { questionId: 'q-1', collection: 'answerFields', fieldId: 'f', key: '0.25', answerForm: 'fraction', settingIsNew: false },
      { questionId: 'q-2', collection: 'answerFields', fieldId: 'f', key: '0.25', answerForm: 'fraction', settingIsNew: true },
      { questionId: 'q-3', collection: 'answerFields', fieldId: 'c', key: '5+1-9i', answerForm: 'complexStandardForm', settingIsNew: false },
    ],
  });
});

// --- the gate ---------------------------------------------------------------------

test('the gate: loaded only for a call that carries the setting; a check that will not load refuses the call', async () => {
  let imports = 0;
  gate.setAnswerFormKeyCheckImporterForTests(() => { imports += 1; return import('../../functions/shared/answerFormKeyCheck.mjs'); });
  try {
    // No setting anywhere: nothing is loaded, and nothing is refused.
    assert.equal(await gate.answerFormCheckFor([{ questionId: 'q-1', question: box([{ id: 'p', answer: '0.25' }]) }]), null);
    assert.equal(gate.answerFormRefusalFor(null, [{ questionId: 'q-1', question: box([fraction({ answer: '0.25' })]) }]), null);
    assert.equal(imports, 0);
    // The setting anywhere, however deep: loaded, once.
    assert.equal(gate.carriesAnswerFormSetting({ a: [{ b: { answerForm: 'fraction' } }] }), true);
    assert.equal(gate.carriesAnswerFormSetting({ a: [{ answerForm: '' }, { answerFormat: 'x' }] }), false);
    const loaded = await gate.answerFormCheckFor([{ question: box([fraction()]) }]);
    await gate.answerFormCheckFor([{ question: box([fraction()]) }]);
    assert.equal(imports, 1);
    const refusal = gate.answerFormRefusalFor(loaded, [
      { questionId: 'q-1', question: box([fraction({ answer: '0.25' })]), previous: box([fraction({ answer: '1/4' })]) },
      { questionId: 'q-2', question: box([fraction({ answer: '0.5' })]), previous: box([fraction({ answer: '0.5' })]) },
    ]);
    assert.match(refusal.message, /^Nothing was changed\.\nQuestion q-1 · As a fraction: the answer key "0\.25" is not written as a fraction/);
    assert.doesNotMatch(refusal.message, /q-2/, 'the unchanged stored key is not refused');
    // A load that fails: refused with the plain sentence, never unchecked; the next call tries again.
    gate.setAnswerFormKeyCheckImporterForTests(() => Promise.reject(new Error('offline')));
    await assert.rejects(gate.answerFormCheckFor([{ question: box([fraction()]) }]), (error) => {
      assert.equal(error.message, 'Nothing was changed: MathMaster could not load the check for answer keys written in a set form. Try again.');
      assert.equal(error.code, 'unavailable');
      return true;
    });
    gate.setAnswerFormKeyCheckImporterForTests(() => Promise.resolve({}));
    await assert.rejects(gate.loadAnswerFormKeyCheck(), { message: gate.ANSWER_FORM_CHECK_UNAVAILABLE });
  } finally {
    gate.setAnswerFormKeyCheckImporterForTests(null);
  }
});

// --- the Path bank ------------------------------------------------------------------

const mixed = {
  id: 'answer-form-mixed-seats',
  questionType: 'response',
  prompt: 'Write {{v}}.',
  responseFields: [{ id: 'answer', label: 'Answer', inputProfile: 'expression', answerForm: 'fraction', expected: '{{v}}' }],
  generator: { parameters: { v: { type: 'choice', values: ['3/4', '0.75', '1/2', '5/8'] } } },
};

test('the Path bank: a template in form on some seats and out of form on others is refused, naming a drawn value that fails, the same each call', () => {
  const seats = generation.samplePathInstances(mixed, 8).map((entry) => entry.question.responseFields[0].expected);
  // The issue plan's seats (sample-0 to sample-7, seeded by the question): the same each call.
  assert.deepEqual(seats, ['1/2', '0.75', '1/2', '5/8', '3/4', '0.75', '0.75', '0.75']);
  assert.deepEqual(generation.samplePathInstances(mixed, 8).map((entry) => entry.question.responseFields[0].expected), seats);
  const problem = gate.seedAnswerFormProblem(check, generation, mixed, null);
  assert.equal(problem.drawn, '0.75');
  assert.equal(check.answerFormSeedRefusal(problem, mixed.id),
    'Question answer-form-mixed-seats · Answer: the answer key "{{v}}" gives "0.75", which is not written as a fraction, as this box asks. Write the key so every version comes out in that form, or take the setting off this box.');
  assert.deepEqual(gate.seedAnswerFormProblem(check, generation, mixed, null), problem, 'the same seats each call');
  // Stored unchanged: not refused. Its setting new on the stored question: read, and the sentence says the box now asks.
  assert.equal(gate.seedAnswerFormProblem(check, generation, mixed, structuredClone(mixed)), null);
  const plain = structuredClone(mixed);
  delete plain.responseFields[0].answerForm;
  const now = gate.seedAnswerFormProblem(check, generation, mixed, plain);
  assert.equal(now.settingIsNew, true);
  assert.match(check.answerFormSeedRefusal(now, mixed.id), /^Question answer-form-mixed-seats · Answer: this box now asks for a fraction, and its answer key "\{\{v\}\}" gives "0\.75", which is not written that way\./);
  // A question with no generator is read as written.
  const literal = { id: 'lit', responseFields: [{ id: 'answer', label: 'Answer', expected: '0.75', answerForm: 'fraction' }] };
  assert.equal(gate.seedAnswerFormProblem(check, generation, literal, null).drawn, '0.75');
  assert.equal(gate.seedAnswerFormProblem(check, generation, { ...literal, responseFields: [{ ...literal.responseFields[0], expected: '3/4' }] }, null), null);
});

// --- where each callable checks ------------------------------------------------------

test('each callable checks before its first write; commitTeacherQuestionRepair against the assignment as read inside its transaction', () => {
  const read = (file) => fs.readFileSync(new URL(`../../functions/${file}`, import.meta.url), 'utf8');
  const between = (text, start, end) => {
    const from = text.indexOf(start);
    assert.ok(from >= 0, start);
    const to = text.indexOf(end, from);
    assert.ok(to > from, end);
    return text.slice(from, to);
  };
  const authoring = read('authoringFunctions.js');
  // commitTeacherQuestionRepair: loaded before anything is read; compared with liveAssignment, read in the transaction.
  const repair = between(authoring, 'exports.commitTeacherQuestionRepair = onCall', 'transaction.update(assignmentRef');
  assert.ok(repair.indexOf('const answerFormCheck = await answerFormCheckOrRefuse(replacements);') < repair.indexOf('const initialSnapshot = await'));
  const inTransaction = repair.slice(repair.indexOf('return await db.runTransaction(async (transaction) => {'));
  assert.match(inTransaction, /const snapshot = await transaction\.get\(assignmentRef\);[\s\S]*const liveAssignment = \{ id: snapshot\.id, \.\.\.snapshot\.data\(\) \};[\s\S]*fullAssignmentRepair\.questionLocations\(liveAssignment\)[\s\S]*refuseKeysOutsideTheirForm\(answerFormCheck, replacements\.map/);
  assert.doesNotMatch(repair, /questionLocations\(initialAssignment\)/);
  // The Full Assignment Audit and the corrected release: each replacement against prepareCommit's stored question, before the first write.
  for (const [start, prepared] of [['exports.commitFullAssignmentRepair = onCall', 'prepared'], ['exports.createAssignmentContentVersion = onCall', 'reviewed']]) {
    const body = between(authoring, start, '\n}));');
    const check = body.indexOf(`refuseKeysOutsideTheirForm(answerFormCheck, ${prepared}.changedQuestions.map(({ questionId, beforeQuestion, afterQuestion }) => (`);
    assert.ok(check > 0, start);
    for (const write of ['transaction.update(', 'transaction.set(', 'transaction.create(']) {
      const first = body.indexOf(write);
      assert.ok(first === -1 || first > check, `${start}: checked before ${write}`);
    }
    assert.ok(body.indexOf('const answerFormCheck = await answerFormCheckOrRefuse(request.data?.replacements);') < body.indexOf('db.runTransaction('), `${start}: loaded before the transaction`);
  }
  // The Path bank: loaded and the stored questions read before the validation pass; refused there, and the import writes nothing until every question is clean.
  const bank = between(read('mathPathFunctions.js'), 'async function processPathSeedImport(', '\n}\n');
  assert.ok(bank.indexOf('answerFormKeyGate.carriesAnswerFormSetting(items)') < bank.indexOf('for (const item of items)'));
  assert.match(bank, /rejected\.push\(describe\("answer_form_key", \{ detail: answerFormCheck\.answerFormSeedRefusal\(problem, id\) \}\)\);/);
  assert.ok(bank.indexOf('answer_form_key') < bank.indexOf('if (rejected.length) {'));
  assert.ok(bank.indexOf('if (rejected.length) {') < bank.indexOf('batch.set('));
});

test('the emulator suite\'s stored lesson is the lesson as compiled and stored today (it reads no lesson file itself)', async () => {
  const { compileTeacherImport } = await import('../../scripts/check-teacher-import.mjs');
  const { canonicalV5PersistencePatch } = await import('../../src/platform/contract/storedAssignmentV5.js');
  const compiled = compileTeacherImport(fs.readFileSync(new URL('../../teacher-import-jsons/algebra2-honors-radicals/L1_nth_Roots.json', import.meta.url), 'utf8'));
  assert.equal(compiled.model.isValid, true);
  assert.equal(
    fs.readFileSync(new URL('../integration/callableBoundaries/answerFormKeyLesson.json', import.meta.url), 'utf8'),
    `${JSON.stringify(canonicalV5PersistencePatch(compiled.model.assignmentV5), null, 1)}\n`,
  );
});
