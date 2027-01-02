/*
 * THE GRADER MASS TEST: EVERY TYPED BOX, EVERY SPELLING CLASS, EVERY GRADER.
 *
 * For every typed box of every lesson item (teacher-import-jsons and our own
 * test lessons, as a student is given them) and every typed field of every
 * My Math Path and CCMR bank, it types the variants of variants.mjs and asks
 * each grader that reads such a box:
 *
 *   lesson box   screen   the box's own refusals, then the shared grader the
 *                         screen calls, with the form rules applied
 *                server   gradeServerResponse on the response as it is sent
 *                matcher  matchesFieldAnswer, the field matcher under both
 *   bank field   pathBox, path, secure: what a student on My Math Path or in
 *                a secure test gets (the box's own holds, then the grade);
 *                value, assignment, device, server, preflight: the same
 *                field read as a lesson box and by Pre-Flight, listed where
 *                that route differs (it is another product, with its own
 *                rules), never failed
 *
 * and records, per CAUSE (the kind of key, the class of spelling and what
 * each grader said; never the value):
 *
 *   right-marked-wrong   a spelling read back as the key's value is wrong
 *   right-held           ... or the box will not let it be submitted
 *   wrong-marked-right   a slip read back as another value is right
 *   graders-differ       the screen and the server, or My Math Path and a
 *                        secure test's close, give one answer two verdicts
 *   open-graders-differ  the same, on a spelling whose verdict is a rule
 *   threw, slow          a grader threw, or took longer than `slowMs`
 *
 * and, for every 'open' class (a rule, not a fact), how many boxes each
 * grader marks right and wrong, so the rule as built can be read off.
 *
 * Two independent readings decide what a variant IS before a grader is
 * asked: the exact fraction reader (exactNumber.mjs) for numbers, pairs,
 * solutions and bounds, and the real-item audit's mathjs oracle
 * (gradingParityAudit/mathOracle.mjs) for everything with letters. A 'right'
 * variant the reading does not confirm is dropped and counted, never judged.
 *
 * Read only. Deterministic: no randomness; a shard is every n-th box.
 */
import { createRequire } from 'node:module';

import { sameValue } from '../../../../functions/shared/answerEquivalence.mjs';
import { matchesFieldAnswer } from '../../../../functions/shared/answerUtils.mjs';
import { gradeMultiAnswerResponse, normalizeOrdinaryResponse } from '../../../../functions/shared/ordinaryResponseGrading.mjs';
import { fieldTexts, questionTexts } from '../../../../functions/shared/lineFormPolicy.mjs';
import { deliveredQuestionForGrading } from '../../../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { gradeServerResponse } from '../../../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { typedEntryNotice } from '../../../../functions/shared/typedEntryGuard.mjs';
import { gradeResponseField } from '../../../../src/grading/fieldGrader.js';
import { formatProblemForResponse } from '../../../../src/platform/interaction/answerShapeGuard.js';
import { loadAnswerForms, withAnswerFormsApplied } from '../../../../src/platform/interaction/useAnswerFormRules.js';
import '../../../../functions/shared/formSpecificFieldGrading.mjs';
import { pathEntryProblem } from '../../../../src/platform/path/pathResponseEntry.js';
import { bankQuestions, secureQuestions } from './corpus.mjs';
import { screenVerdict, serverVerdict, typedBoxesOf, verdictsAgree } from '../../../../scripts/lib/gradingParityAudit/audit.mjs';
import { compareToKey } from '../../../../scripts/lib/gradingParityAudit/mathOracle.mjs';
import { realItems } from '../../../../scripts/lib/gradingParityAudit/realItems.mjs';
import { fieldKind } from '../../../../scripts/lib/gradingParityAudit/studentAnswers.mjs';
import { approximate, readNumber } from './exactNumber.mjs';
import { readBack, readKey, variantsFor } from './variants.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../../../functions/lib/mathPath.js');
const secureItems = require('../../../../functions/lib/secureItems.js');

await loadAnswerForms();

const text = (value) => String(value ?? '');
const plain = (value) => JSON.parse(JSON.stringify(value));
const scalar = (value) => typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value));

/* ------------------------------------------------------------------ what the box asks for */

const ASKS = {
  fractionAsked: /\bfractions?\b|lowest terms|simplest form|improper|mixed numbers?/i,
  decimalAsked: /\bdecimals?\b/i,
  simplestAsked: /lowest terms|simplest form|simplif|reduce/i,
  improperAsked: /improper/i,
  roundingAsked: /round|nearest|approximat|estimate|about\b/i,
};

/** What the student reads asks of the box (and what the field itself states). */
export const factsOf = (question = {}, field = {}) => {
  const read = [...fieldTexts(field), ...questionTexts(question), field.answerFormat, field.inputContract?.format].map(text).join(' \n ');
  const facts = Object.fromEntries(Object.entries(ASKS).map(([name, pattern]) => [name, pattern.test(read)]));
  facts.formAsked = ['equivalence', 'gradingMode', 'answerForm', 'lineForm', 'numberRules'].some((name) => field[name]) || /\bform\b|standard form|slope-intercept|point-slope|factored|expanded/i.test(read);
  facts.tolerance = Number(field.numericTolerance) > 0 ? Number(field.numericTolerance) : 0;
  if (field.answerForm === 'fraction') facts.fractionAsked = true;
  return facts;
};

/* ------------------------------------------------------------------ the variants of a box, read back */

/** A typed answer with every face, width and invisible space taken off again (nothing of the platform's). */
const withoutFaces = (value) => text(value)
  .replace(/[\uFF01-\uFF5E]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 0xFEE0))
  .replace(/[\u{1D44E}-\u{1D467}]/gu, (character) => String.fromCharCode(97 + character.codePointAt(0) - 0x1D44E))
  .replace(/\u210E/g, 'h')
  .replace(/\u{1D70B}/gu, 'π')
  .replace(/[\u2212\u2013\u2010\u2011\u2012\uFE63\uFF0D]/g, '-')
  .replace(/[\u200B\u200C\u200D\u200E\u2060\u00AD\uFEFF]/g, '')
  .replace(/[\u00A0\u2009\u202F\t]/g, ' ')
  .replace(/ ?([+=<>-]) ?/g, (match, sign, at, whole) => (/[\u00A0\u2009\u202F]/.test(text(value)) ? sign : match));


/**
 * The variants of one key with each one's reading: kept as 'right' or 'wrong'
 * only where an independent reading confirms it; 'open' otherwise.
 */
export const confirmedVariants = ({ key, accepted = [], field = {}, facts = {}, seed = 'mass' }) => {
  const { kind, variants } = variantsFor({ key, facts });
  const dropped = [];
  const out = [];
  if (!kind) return { kind, variants: out, dropped };
  const oracleKind = fieldKind({ ...field, answer: key });
  const keys = [text(key), ...accepted.map(text)];
  const reading = (candidate) => {
    if (kind === 'number' || kind === 'pair') {
      const verdicts = keys.map((one) => readBack(one, candidate));
      if (verdicts.includes('same')) return 'same';
      // An accepted answer this reader cannot read could still be this value.
      return verdicts.every((verdict) => verdict === 'different') ? 'different' : verdicts[0] === 'different' && verdicts.slice(1).every((verdict) => verdict !== 'same') && accepted.every((one) => readKey(one)) ? 'different' : 'unread';
    }
    const bare = withoutFaces(candidate);
    if (bare !== candidate && keys.includes(bare)) return 'same';
    const verdicts = keys.map((one) => compareToKey(one, bare, oracleKind, seed));
    if (verdicts.includes('same')) return 'same';
    return verdicts.every((verdict) => verdict === 'different') ? 'different' : 'unread';
  };
  const keyNumber = kind === 'number' ? readNumber(key) : null;
  for (const variant of variants) {
    if (variant.expect === 'open') { out.push(variant); continue; }
    const read = reading(variant.text);
    if (variant.expect === 'right') {
      if (read === 'same') out.push(variant);
      else dropped.push({ ...variant, read });
      continue;
    }
    // 'wrong': read back as another value, and outside any tolerance the box states.
    if (read === 'same') { dropped.push({ ...variant, read }); continue; }
    if (read === 'unread' && (kind === 'number' || kind === 'pair')) { dropped.push({ ...variant, read }); continue; }
    if (read === 'unread' && !/wrong direction|not turned|strict|equals sign for|without its letter|another letter/.test(variant.cls)) { dropped.push({ ...variant, read }); continue; }
    if (keyNumber) {
      // Every number box has a tolerance: the one the box states, or the graders' own 0.000001.
      const typed = readNumber(variant.text);
      if (typed && Math.abs(approximate(typed) - approximate(keyNumber)) <= Math.max(facts.tolerance || 0, 1e-6) * 1.0001 + 1e-9) { dropped.push({ ...variant, read: 'inside the tolerance' }); continue; }
    }
    out.push(variant);
  }
  return { kind, variants: out, dropped };
};

/* ------------------------------------------------------------------ the graders */

export const THREW = 'threw';

export const timedCall = (timing, name, run) => {
  const started = performance.now();
  let verdict;
  try { verdict = run(); } catch (error) { verdict = `${THREW}: ${text(error?.message).slice(0, 120)}`; }
  const ms = performance.now() - started;
  const slot = timing[name] || (timing[name] = { calls: 0, ms: 0, slowest: 0, slowestInput: null });
  slot.calls += 1; slot.ms += ms;
  if (ms > slot.slowest) { slot.slowest = ms; slot.slowestInput = null; slot.pending = true; }
  return { verdict, ms };
};
export const timedAsync = async (timing, name, run) => {
  const started = performance.now();
  let verdict;
  try { verdict = await run(); } catch (error) { verdict = `${THREW}: ${text(error?.message).slice(0, 120)}`; }
  const ms = performance.now() - started;
  const slot = timing[name] || (timing[name] = { calls: 0, ms: 0, slowest: 0, slowestInput: null });
  slot.calls += 1; slot.ms += ms;
  if (ms > slot.slowest) { slot.slowest = ms; slot.slowestInput = null; slot.pending = true; }
  return { verdict, ms };
};
const noteSlowest = (timing, where) => {
  for (const slot of Object.values(timing)) if (slot.pending) { slot.slowestInput = where; slot.pending = false; }
};

export const yes = (value) => (value === true ? 'right' : value === false ? 'wrong' : value);

/** A lesson box: the screen, the server, and the field matcher under both. */
const lessonVerdicts = (question, box, typed, timing) => {
  const verdicts = {};
  let screen = null;
  const screenCall = timedCall(timing, 'screen', () => { screen = screenVerdict(question, box, typed); return screen.verdict; });
  verdicts.screen = screenCall.verdict;
  verdicts.screenWhy = screen?.why || null;
  if (screen) {
    let server = null;
    verdicts.server = timedCall(timing, 'server', () => { server = serverVerdict(question, screen, box); return server.verdict; }).verdict;
    // The whole item too: with every other box holding its key, it turns on this box.
    if (server && screen.verdict === server.verdict && !verdictsAgree(screen, server)) verdicts.server = `${server.verdict} (whole item differs)`;
  }
  if (question.type === 'multiAnswer') verdicts.matcher = yes(timedCall(timing, 'matcher', () => matchesFieldAnswer(typed, box.field)).verdict);
  return verdicts;
};

export const REFUSED = 'refused';
/** A bank field as each product stores it (the fuzz harness's typedFields surfaces). */
export const bankSurfaces = (field) => {
  const assignmentField = { ...field, id: 'answer', label: field.label || 'Answer', answer: field.expected };
  delete assignmentField.expected;
  const question = { questionId: 'grader-mass-test', type: 'multiAnswer', prompt: 'Write the answer.', answerFields: [assignmentField] };
  let grading = null;
  try { grading = mathPath.privateGradingDefinition({ prompt: 'Write the answer.', responseFields: [field] }); } catch { grading = null; }
  return { assignmentField, question, grading };
};

export const bankVerdicts = async ({ field, assignmentField, question, grading }, typed, timing) => {
  const keys = [field.expected, ...(Array.isArray(field.accepted) ? field.accepted : [])];
  const verdicts = {};
  verdicts.value = yes(timedCall(timing, 'value', () => sameValue(typed, field.expected)).verdict);
  verdicts.assignment = yes(timedCall(timing, 'assignment', () => matchesFieldAnswer(typed, assignmentField)).verdict);
  verdicts.device = yes(timedCall(timing, 'device', () => {
    const format = formatProblemForResponse(assignmentField, typed);
    const entry = typedEntryNotice(typed, { words: field.type === 'text' || field.inputMode === 'text', keys });
    if (format || entry) { verdicts.deviceWhy = format ? `format: ${format}` : `entry: ${text(entry).split('.')[0]}`; return REFUSED; }
    return withAnswerFormsApplied(question, gradeMultiAnswerResponse(question, { answer: typed })).parts[0].isCorrect === true;
  }).verdict);
  verdicts.server = yes(timedCall(timing, 'server', () => {
    const response = plain(normalizeOrdinaryResponse({ question, answerState: { parts: [{ id: 'answer', response: typed, isComplete: text(typed).trim() !== '' }] } }));
    const result = gradeServerResponse({ question, response });
    return result.graded ? result.parts?.[0]?.isCorrect === true : `ungraded:${result.reason}`;
  }).verdict);
  verdicts.preflight = yes(timedCall(timing, 'preflight', () => gradeResponseField(field, typed)?.isCorrect === true).verdict);
  verdicts.pathBox = timedCall(timing, 'pathBox', () => (pathEntryProblem(field, typed) ? REFUSED : 'sent')).verdict;
  if (grading) {
    verdicts.path = yes((await timedAsync(timing, 'path', async () => (await mathPath.gradeResponse(grading, { responses: { answer: typed } })).isCorrect === true)).verdict);
    verdicts.secure = yes((await timedAsync(timing, 'secure', async () => (await secureItems.gradeItem(grading, { responses: { answer: typed } })).isCorrect === true)).verdict);
  }
  return verdicts;
};

/* ------------------------------------------------------------------ judging one answer */

const threw = (verdict) => text(verdict).startsWith(THREW);

/**
 * The findings one answer gives. `student` names the graders whose verdict a
 * student's credit comes from; the rest are listed when they differ, never
 * failed (Pre-Flight reads an authored key for a teacher).
 */
const judge = ({ variant, verdicts, student, pairs, screen, routes = [] }) => {
  const found = [];
  const named = (type, names) => { if (names.length) found.push({ type, grader: names.join('+') }); };
  named('threw', Object.keys(verdicts).filter((name) => threw(verdicts[name])));
  // What the student's own screen does comes first: an entry it holds is
  // never sent and uses no try, so no other grader's verdict reaches them.
  const held = verdicts[screen] === REFUSED || verdicts[screen] === 'incomplete';
  const asked = student.filter((name) => verdicts[name] !== undefined && !threw(verdicts[name]) && !(held && name !== screen));
  if (variant.expect === 'right') {
    named('right-marked-wrong', asked.filter((name) => text(verdicts[name]).startsWith('wrong')));
    named('right-held', asked.filter((name) => verdicts[name] === REFUSED || verdicts[name] === 'incomplete'));
  }
  if (variant.expect === 'wrong') named('wrong-marked-right', student.filter((name) => text(verdicts[name]).startsWith('right')));
  for (const [left, right] of pairs) {
    const a = verdicts[left];
    const b = verdicts[right];
    if (a === undefined || b === undefined || threw(a) || threw(b)) continue;
    const holds = (verdict) => verdict === REFUSED || verdict === 'incomplete';
    if (holds(a) || holds(b)) {
      // Held on one side: the other would have marked it right had it been sent.
      if (text(holds(a) ? b : a).startsWith('right') && variant.expect !== 'right') found.push({ type: variant.expect === 'wrong' ? 'graders-differ' : 'held-and-would-be-right', grader: `${left}/${right}` });
    } else if (a !== b) {
      found.push({ type: variant.expect === 'open' ? 'open-graders-differ' : 'graders-differ', grader: `${left}/${right}` });
    }
  }
  // Two ROUTES (the same field as a lesson box and as a My Math Path box) are
  // two products with their own rules: listed where they differ, never failed.
  for (const [left, right] of routes) {
    const a = verdicts[left];
    const b = verdicts[right];
    if ([a, b].every((verdict) => verdict === 'right' || verdict === 'wrong') && a !== b) found.push({ type: 'routes-differ', grader: `${left}/${right}` });
  }
  return found;
};

/* ------------------------------------------------------------------ the run */

const vectorOf = (verdicts, names) => names.filter((name) => verdicts[name] !== undefined).map((name) => `${name}=${threw(verdicts[name]) ? THREW : verdicts[name]}`).join(' ');

const createLedger = () => {
  const causes = new Map();
  const open = new Map();
  const counts = { boxes: 0, boxesWithVariants: 0, variants: 0, byExpect: { right: 0, wrong: 0, open: 0 }, byKind: {}, dropped: 0, droppedByClass: {}, graderCalls: 0, wrongBoxPairs: 0 };
  return {
    counts,
    causes,
    open,
    add(found, row) {
      const signature = [found.type, found.grader, row.kind, row.cls, row.vector, row.why ? String(row.why).split(':')[0] : ''].join(' | ');
      if (!causes.has(signature)) causes.set(signature, { signature, type: found.type, grader: found.grader, kind: row.kind, cls: row.cls, vector: row.vector, count: 0, questions: new Set(), examples: [] });
      const cause = causes.get(signature);
      cause.count += 1;
      cause.questions.add(row.id);
      if (cause.examples.length < 6) cause.examples.push({ id: row.id, box: row.box, key: row.key, input: row.input, verdicts: row.verdicts, note: row.note || undefined, why: row.why || undefined });
    },
    tally(row) {
      const name = `${row.corpus} | ${row.kind} | ${row.cls}`;
      if (!open.has(name)) open.set(name, { corpus: row.corpus, kind: row.kind, cls: row.cls, total: 0, byVector: {}, example: null });
      const slot = open.get(name);
      slot.total += 1;
      slot.byVector[row.vector] = (slot.byVector[row.vector] || 0) + 1;
      if (!slot.example) slot.example = { id: row.id, key: row.key, input: row.input };
    },
  };
};

const LESSON_NAMES = ['screen', 'server', 'matcher'];
const BANK_NAMES = ['value', 'assignment', 'device', 'server', 'preflight', 'pathBox', 'path', 'secure'];

/**
 * Run the mass test.
 *
 *   corpora   ['lessons', 'banks'] (either, both)
 *   shard     { index, of }: every `of`-th box starting at `index`
 *   limit     stop after this many boxes of each corpus (a quick slice)
 *   slowMs    a verdict slower than this is a finding
 *   seats     Question Family seats drawn per lesson slot
 */
/**
 * One run's bookkeeping, shared by every corpus: `record` judges one answer
 * and files what it finds; `drop` counts variants no reading confirmed;
 * `mine()` says whether the next box is this shard's; `finish()` is the result.
 */
export const createRun = ({ shard = { index: 0, of: 1 }, slowMs = 500 } = {}) => {
  const ledger = createLedger();
  const { counts } = ledger;
  const timing = {};
  const started = performance.now();
  let turn = 0;
  const mine = () => { const take = turn % shard.of === shard.index; turn += 1; return take; };
  const drop = (dropped) => {
    counts.dropped += dropped.length;
    for (const one of dropped) counts.droppedByClass[one.cls] = (counts.droppedByClass[one.cls] || 0) + 1;
  };
  const box = (corpus, kind, hasVariants) => {
    counts.boxes += 1;
    if (!hasVariants) return;
    counts.boxesWithVariants += 1;
    counts.byKind[`${corpus}/${kind}`] = (counts.byKind[`${corpus}/${kind}`] || 0) + 1;
  };
  const record = ({ corpus, id, box: boxId, key, kind, variant, verdicts, names, student, pairs, screen, routes }) => {
    counts.variants += 1;
    counts.byExpect[variant.expect] += 1;
    counts.graderCalls += names.filter((name) => verdicts[name] !== undefined).length;
    const row = { corpus, id, box: boxId, key, kind, cls: variant.cls, input: variant.text, vector: vectorOf(verdicts, names), verdicts: Object.fromEntries(names.filter((name) => verdicts[name] !== undefined).map((name) => [name, verdicts[name]])), note: variant.note, why: verdicts.screenWhy || verdicts.deviceWhy || null };
    for (const found of judge({ variant, verdicts, student, pairs, routes, screen: screen || (names.includes('screen') ? 'screen' : 'device') })) ledger.add(found, { ...row, cls: `${corpus}: ${variant.cls}` });
    if (variant.expect === 'open') ledger.tally(row);
    noteSlowest(timing, { id, box: boxId, key, input: variant.text });
  };
  const finish = () => ({
    ms: Math.round(performance.now() - started),
    shard,
    counts,
    timing: Object.fromEntries(Object.entries(timing).map(([name, slot]) => [name, { calls: slot.calls, meanMs: Number((slot.ms / Math.max(1, slot.calls)).toFixed(3)), slowestMs: Number(slot.slowest.toFixed(1)), slowestAt: slot.slowestInput }])),
    slow: Object.entries(timing).filter(([, slot]) => slot.slowest > slowMs).map(([name, slot]) => ({ grader: name, ms: Math.round(slot.slowest), at: slot.slowestInput })),
    causes: [...ledger.causes.values()].map((cause) => ({ ...cause, questions: cause.questions.size })).sort((a, b) => b.count - a.count),
    open: [...ledger.open.values()].sort((a, b) => b.total - a.total),
  });
  return { shard, counts, timing, mine, drop, box, record, finish };
};

export const CORPORA = ['lessons', 'banks', 'secure', 'stepAlgebra', 'systems', 'solverRace', 'lineGraph', 'scalar'];

/**
 * Run the mass test.
 *
 *   corpora   any of CORPORA
 *   shard     { index, of }: every `of`-th box starting at `index`
 *   limit     stop after this many boxes of each corpus (a quick slice)
 *   slowMs    a verdict slower than this is a finding
 *   seats     Question Family seats drawn per lesson slot
 *   draws     seeded draws of each bank row
 */
export const runMassTest = async ({ corpora = CORPORA, shard = { index: 0, of: 1 }, limit = Infinity, slowMs = 500, seats = 2, draws = 1 } = {}) => {
  const run = createRun({ shard, slowMs });
  const { counts, timing, mine, record } = run;

  if (corpora.includes('lessons')) {
    const { items } = realItems({ seats });
    counts.lessonItems = items.length;
    let taken = 0;
    for (const item of items) {
      if (!item.supported) continue;
      const question = deliveredQuestionForGrading(item.question);
      const boxes = typedBoxesOf(question);
      for (const box of boxes) {
        if (!mine()) continue;
        if (taken >= limit) break;
        taken += 1;
        const facts = { ...factsOf(question, box.field), ...(box.facts.formAsked ? { formAsked: true } : {}), ...(box.facts.fractionAsked ? { fractionAsked: true } : {}) };
        const { kind, variants, dropped } = confirmedVariants({ key: box.key, accepted: box.accepted, field: box.field, facts, seed: item.id });
        run.drop(dropped);
        run.box('lessons', kind, variants.length > 0);
        if (!variants.length) continue;
        for (const variant of variants) {
          const verdicts = lessonVerdicts(question, box, variant.text, timing);
          record({ corpus: 'lessons', id: item.id, box: box.id, key: box.key, kind, variant, verdicts, names: LESSON_NAMES, student: ['screen', 'server'], pairs: [['screen', 'server']] });
        }
      }
      // The right number in the wrong box: two boxes of one item with each other's keys.
      if (question.type === 'multiAnswer' && boxes.length >= 2 && shard.index === 0) {
        for (let left = 0; left < boxes.length - 1; left += 1) {
          const a = boxes[left];
          const b = boxes[left + 1];
          const readA = readKey(a.key);
          const readB = readKey(b.key);
          if (!readA || !readB || readA.kind !== readB.kind || !['number', 'pair'].includes(readA.kind)) continue;
          if (readBack(a.key, b.key) !== 'different' || readBack(b.key, a.key) !== 'different') continue;
          if ([...a.accepted].some((one) => readBack(one, b.key) !== 'different') || [...b.accepted].some((one) => readBack(one, a.key) !== 'different')) continue;
          const toleranceA = Number(a.field.numericTolerance) || 0;
          const toleranceB = Number(b.field.numericTolerance) || 0;
          if (readA.kind === 'number' && Math.abs(approximate(readA.value) - approximate(readB.value)) <= Math.max(toleranceA, toleranceB) + 1e-9) continue;
          counts.wrongBoxPairs += 1;
          for (const [box, other] of [[a, b], [b, a]]) {
            const variant = { text: other.key, cls: 'the right number in the wrong box', expect: 'wrong', note: `the key of box ${other.id}` };
            const verdicts = lessonVerdicts(question, box, other.key, timing);
            record({ corpus: 'lessons', id: item.id, box: box.id, key: box.key, kind: readA.kind, variant, verdicts, names: LESSON_NAMES, student: ['screen', 'server'], pairs: [['screen', 'server']] });
          }
        }
      }
    }
  }

  for (const corpus of ['banks', 'secure'].filter((name) => corpora.includes(name))) {
    const seen = new Set();
    let taken = 0;
    let questions = 0;
    for (const { source, question } of corpus === 'banks' ? bankQuestions({ draws }) : secureQuestions()) {
      questions += 1;
      for (const field of Array.isArray(question.responseFields) ? question.responseFields : []) {
        if (!scalar(field?.expected) || text(field.expected).trim() === '') continue;
        if (text(field.inputProfile).toLowerCase() === 'choice' || (Array.isArray(field.choices) && field.choices.length)) continue;
        const kept = plain({ ...field, id: 'answer' });
        const identity = JSON.stringify(kept);
        if (seen.has(identity)) continue;
        seen.add(identity);
        if (!mine()) continue;
        if (taken >= limit) break;
        taken += 1;
        const facts = factsOf({ prompt: question.prompt, instructions: question.instructions }, field);
        const accepted = [...(Array.isArray(field.accepted) ? field.accepted : []), ...(Array.isArray(field.acceptedAnswers) ? field.acceptedAnswers : [])].filter(scalar).map(text);
        const { kind, variants, dropped } = confirmedVariants({ key: text(field.expected), accepted, field: { ...field, answer: field.expected }, facts, seed: source });
        run.drop(dropped);
        run.box(corpus, kind, variants.length > 0);
        if (!variants.length) continue;
        const surfaces = { field: kept, ...bankSurfaces(kept) };
        for (const variant of variants) {
          const verdicts = await bankVerdicts(surfaces, variant.text, timing);
          record({ corpus, id: source, box: field.id || 'answer', key: text(field.expected), kind, variant, verdicts, names: BANK_NAMES, student: ['pathBox', 'path', 'secure'], screen: 'pathBox', pairs: [['path', 'secure'], ['device', 'server']], routes: [['assignment', 'path']] });
        }
      }
    }
    counts[corpus === 'banks' ? 'bankQuestions' : 'secureQuestions'] = questions;
  }

  const structured = corpora.filter((name) => !['lessons', 'banks', 'secure'].includes(name));
  if (structured.length) {
    const { runStructured } = await import('./structured.mjs');
    await runStructured(run, { corpora: structured, limit, seats, draws });
  }
  return run.finish();
};

/** Fold the results of several shards into one. */
export const mergeResults = (results) => {
  const merged = { ms: 0, shards: results.length, counts: { boxes: 0, boxesWithVariants: 0, variants: 0, byExpect: { right: 0, wrong: 0, open: 0 }, byKind: {}, dropped: 0, droppedByClass: {}, graderCalls: 0, wrongBoxPairs: 0 }, timing: {}, slow: [], causes: [], open: [] };
  const causes = new Map();
  const open = new Map();
  const sumInto = (target, source) => { for (const [key, value] of Object.entries(source || {})) target[key] = (target[key] || 0) + value; };
  for (const result of results) {
    merged.ms += result.ms;
    for (const key of ['boxes', 'boxesWithVariants', 'variants', 'dropped', 'graderCalls', 'wrongBoxPairs']) merged.counts[key] += result.counts[key] || 0;
    for (const key of ['lessonItems', 'bankQuestions', 'secureQuestions']) if (result.counts[key]) merged.counts[key] = result.counts[key];
    sumInto(merged.counts.byExpect, result.counts.byExpect);
    sumInto(merged.counts.byKind, result.counts.byKind);
    sumInto(merged.counts.droppedByClass, result.counts.droppedByClass);
    for (const [name, slot] of Object.entries(result.timing)) {
      const into = merged.timing[name] || (merged.timing[name] = { calls: 0, totalMs: 0, slowestMs: 0, slowestAt: null });
      into.calls += slot.calls; into.totalMs += slot.meanMs * slot.calls;
      if (slot.slowestMs > into.slowestMs) { into.slowestMs = slot.slowestMs; into.slowestAt = slot.slowestAt; }
    }
    merged.slow.push(...result.slow);
    for (const cause of result.causes) {
      if (!causes.has(cause.signature)) causes.set(cause.signature, { ...cause, count: 0, questions: 0, examples: [] });
      const into = causes.get(cause.signature);
      into.count += cause.count; into.questions += cause.questions;
      for (const example of cause.examples) if (into.examples.length < 6) into.examples.push(example);
    }
    for (const slot of result.open) {
      const name = `${slot.corpus} | ${slot.kind} | ${slot.cls}`;
      if (!open.has(name)) open.set(name, { ...slot, total: 0, byVector: {} });
      const into = open.get(name);
      into.total += slot.total;
      sumInto(into.byVector, slot.byVector);
    }
  }
  for (const slot of Object.values(merged.timing)) { slot.meanMs = Number((slot.totalMs / Math.max(1, slot.calls)).toFixed(3)); delete slot.totalMs; }
  merged.causes = [...causes.values()].sort((a, b) => b.count - a.count);
  merged.open = [...open.values()].sort((a, b) => b.total - a.total);
  return merged;
};
