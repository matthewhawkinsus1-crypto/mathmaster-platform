const crypto = require('crypto');
const { cellsForRow } = require('./pathFirestoreShape');

const DAY_MS = 24 * 60 * 60 * 1000;

// The Path Tool Contract is one file, shared with the browser and the Teacher
// Path Simulator, so the public allowlist and the server grader can never drift
// apart. It is ESM and this module is CommonJS, so it is loaded once, lazily,
// through a dynamic import — every caller here is already async.
let contractModule = null;
async function pathToolContracts() {
  if (!contractModule) contractModule = await import('../shared/pathToolContracts.mjs');
  return contractModule;
}

// Server-side question generation. Lives on this side of the wire on purpose:
// the browser must never see the parameters that produced an answer, and the
// browser generating its own numbers while the server graded the stored key
// would mark every correct answer wrong.
let generationModule = null;
async function pathGeneration() {
  if (!generationModule) generationModule = await import('../shared/pathQuestionGeneration.mjs');
  return generationModule;
}

// Where the options a box holds for itself stand on the screen.
let boxOptionOrderModule = null;
async function boxOptionOrder() {
  if (!boxOptionOrderModule) boxOptionOrderModule = await import('../shared/boxOptionOrder.mjs');
  return boxOptionOrderModule;
}

/**
 * The question a student is actually given, from the family that was selected.
 *
 * A template becomes one concrete question here, deterministically from the
 * seed, and the concrete question is what gets stored on the session and
 * graded. A question with no generator is returned unchanged, which is every
 * question in the bank today — this is additive, and nothing that works now
 * changes shape.
 *
 * Either way, a box with its own options is given the order to show them in,
 * from the same seed (shared/boxOptionOrder.mjs). Grading does not read it.
 */
async function instantiateQuestion(question, seedKey, {
  preferredDok = null,
  preferredDifficultyBand = null,
} = {}) {
  const generation = await pathGeneration();
  const { withBoxOptionOrder } = await boxOptionOrder();
  if (!generation.hasPathGenerator(question) && !generation.hasPathVariants(question)) {
    return { question: withBoxOptionOrder(question, seedKey), parameters: null, reason: null };
  }
  const drawn = generation.generatePathInstanceWithRetries(question, seedKey, 4, {
    preferredDok,
    preferredDifficultyBand,
  });
  return { ...drawn, question: withBoxOptionOrder(drawn.question, seedKey) };
}

/**
 * Whether a template can really produce questions, checked by producing them.
 *
 * A template is never validated by inspection. `buildIssuePlan` is run against
 * SAMPLED INSTANCES, because an instance is the thing that reaches a student:
 * a template whose constraints are unsatisfiable, or that leaves a placeholder
 * unbound, or that generates an ungradeable question one draw in twenty, has
 * to fail at import rather than at nine in the morning in a classroom.
 */
async function buildTemplateIssuePlan(question, { samples = 8, dataDisplays } = {}) {
  const generation = await pathGeneration();
  if (!generation.hasPathGenerator(question) && !generation.hasPathVariants(question)) {
    const plan = await buildIssuePlan(question, { dataDisplays });
    return { issuable: plan.issuable, reason: plan.reason, samples: 0 };
  }
  const drawn = generation.samplePathInstances(question, samples);
  const failed = drawn.find((entry) => !entry.question);
  if (failed) return { issuable: false, reason: failed.reason || 'generator_failed', samples: drawn.length };
  for (const entry of drawn) {
    // eslint-disable-next-line no-await-in-loop
    const plan = await buildIssuePlan(entry.question, { dataDisplays });
    if (!plan.issuable) return { issuable: false, reason: `generated_${plan.reason}`, samples: drawn.length };
  }
  return { issuable: true, reason: null, samples: drawn.length };
}

// The legacy field-graded branch, shared with the coverage index and the
// promotion gate so all three mean the same thing by "gradeable".
let legacyModule = null;
async function legacyFieldGrading() {
  if (!legacyModule) legacyModule = await import('../shared/legacyFieldGrading.mjs');
  return legacyModule;
}

let answerEquivalenceModule = null;
async function answerEquivalence() {
  if (!answerEquivalenceModule) answerEquivalenceModule = await import('../shared/answerEquivalence.mjs');
  return answerEquivalenceModule;
}

// SP-3: a field that builds on an earlier one (followThrough) is keyed to the
// student's own earlier value as well (functions/shared/followThrough.mjs, the
// rule the assignment grader uses too).
let followThroughModule = null;
async function followThrough() {
  if (!followThroughModule) followThroughModule = await import('../shared/followThrough.mjs');
  return followThroughModule;
}

// A field that asks for a REQUIRED FORM: "factor completely" (factoredForm) or
// "simplify" (simplestRadicalForm). The classroom grader reads these from a
// field's `gradingMode` (answerUtils matchesFieldAnswer); a Path or secure
// item declares them as its `equivalence`, which privateGradingDefinition
// already stores. Without them a secure item compared the written form only,
// so (2 + x)(x² − 2x + 4) was wrong for (x + 2)(x² − 2x + 4) and 3 + √5 over
// 2 wrong for √5 + 3 over 2. The comparators are the classroom's own, so an
// expanded or unsimplified answer is still refused.
const FORM_EQUIVALENCES = new Set(['factoredForm', 'simplestRadicalForm']);
let formSpecificModule = null;
async function formSpecificComparators() {
  if (!formSpecificModule) formSpecificModule = await import('../shared/formSpecificFieldGrading.mjs');
  return formSpecificModule.FORM_SPECIFIC_FIELD_COMPARATORS;
}

// GR03: whether a line field takes any equation of its line is read from the
// question's words at issue and stored in the private grading, which keeps no
// prompt or label (lineFormPolicy.mjs).
let lineFormPolicyModule = null;
async function lineFormPolicy() {
  if (!lineFormPolicyModule) lineFormPolicyModule = await import('../shared/lineFormPolicy.mjs');
  return lineFormPolicyModule;
}

// The unit a field's label shows, stored at issue like the line form
// (fieldUnits.mjs): `60 mph` in "Speed, in miles per hour" is 60.
let fieldUnitsModule = null;
async function fieldUnitPolicy() {
  if (!fieldUnitsModule) fieldUnitsModule = await import('../shared/fieldUnitReading.mjs');
  return fieldUnitsModule;
}

// Whether a field refuses a mixed number because its question asks for an
// improper fraction, read at issue like the line form (improperFractionPolicy.mjs).
let improperFractionModule = null;
async function improperFractionPolicy() {
  if (!improperFractionModule) improperFractionModule = await import('../shared/improperFractionPolicy.mjs');
  return improperFractionModule;
}

// The form a box asks for on top of its value (answerForm; answerFormRules.mjs,
// the owner's Q51 and Q52), stored at issue on the box's private grading.
let answerFormRulesModule = null;
async function answerFormRules() {
  if (!answerFormRulesModule) answerFormRulesModule = await import('../shared/answerFormRules.mjs');
  return answerFormRulesModule;
}
// The same list as answerFormRules.mjs ANSWER_FORM_RULES (this CommonJS module
// reads it at issue, before that module is loaded;
// tests/platform/answerFormRules.test.mjs keeps the two the same).
const ANSWER_FORM_RULES = Object.freeze(['complexStandardForm', 'fraction']);
const answerFormOf = (field) => (ANSWER_FORM_RULES.includes(field?.answerForm) ? { answerForm: field.answerForm } : {});

// Feedback, hints and the solution review. Loaded the same lazy way, and shared
// with the Teacher Path Simulator so a teacher previewing a question sees the
// student's actual sequence rather than a teacher-only summary.
let solutionSupportModule = null;
async function pathSolutionSupport() {
  if (!solutionSupportModule) solutionSupportModule = await import('../shared/pathSolutionSupport.mjs');
  return solutionSupportModule;
}

// What a student is entitled to, resolved from whichever profile shape their
// district actually wrote. The Path server used to read no support profile at
// all, which meant extra attempts, calculator and reduced choices could not be
// authoritative on the Path however carefully they were authorized.
let supportEntitlementsModule = null;
async function supportEntitlements() {
  if (!supportEntitlementsModule) supportEntitlementsModule = await import('../shared/supportEntitlements.mjs');
  return supportEntitlementsModule;
}

/** Resolve one student's entitlements from their stored `grades/{id}.profile`. */
async function resolveEntitlements(rawProfile) {
  const module = await supportEntitlements();
  return module.resolveSupportEntitlements(rawProfile);
}

/** Attempts for a Path question, after any authorized extra-attempts support. */
async function attemptsFor(baseAttempts, entitlements) {
  const module = await supportEntitlements();
  return module.attemptsWithEntitlements(baseAttempts, entitlements);
}

const choiceProfile = (field = {}) => String(
  field?.inputProfile
  ?? field?.inputMode
  ?? field?.type
  ?? '',
).trim().toLowerCase();

const isChoiceResponseField = (field = {}) => (
  ['choice', 'multiplechoice', 'multiple-choice', 'select'].includes(choiceProfile(field))
);

/**
 * Path's one-attempt guessing guard.
 *
 * Only PURE finite-choice items qualify. A task that includes a written,
 * numeric, symbolic, graphing, modeling, or justification response keeps the
 * normal Path attempt policy even when one subpart is categorical.
 */
function isChoiceOnlyPathQuestion(question = {}) {
  const fields = Array.isArray(question.responseFields) ? question.responseFields : [];
  if (fields.length) return fields.every(isChoiceResponseField);

  const type = String(question.questionType || question.type || question.toolId || '').trim().toLowerCase();
  if (['choice', 'multiplechoice', 'multiple-choice', 'singlechoice', 'single-choice'].includes(type)) {
    return true;
  }

  return Array.isArray(question.choices) && question.choices.length > 1;
}

/**
 * Resolve attempts for an issued Path item.
 *
 * Pure multiple choice is always one attempt. Extra-attempt accommodations do
 * not turn a four-option recognition item into repeated-guess evidence; after
 * that one submission Path advances to a fresh item through normal routing.
 */
async function attemptsForQuestion(question, baseAttempts, entitlements) {
  if (isChoiceOnlyPathQuestion(question)) return 1;
  return attemptsFor(baseAttempts, entitlements);
}

/** Which authorized supports actually apply to this question. */
async function applicableSupportsFor(entitlements, question, options) {
  const module = await supportEntitlements();
  return module.applicableSupports(entitlements, question, options || {});
}

/** Fold the client's render/use report into the server's authorized set. */
async function reconcileSupports(input) {
  const module = await supportEntitlements();
  return module.reconcileSupportDelivery(input);
}

function canonicalAlignmentKey(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^[a-z][a-z0-9_-]*:/i.test(raw)) {
    const [namespace, ...rest] = raw.split(':');
    return `${namespace.toLowerCase()}:${rest.join(':').trim().toUpperCase()}`;
  }
  return `texas:${raw.toUpperCase().replace(/\s+/g, '')}`;
}

function displayAlignmentKey(value) {
  return String(value || '').replace(/^texas:/i, '').trim().toUpperCase();
}

function opaqueId(prefix, ...parts) {
  const hash = crypto.createHash('sha256').update(parts.join('|')).digest('hex').slice(0, 28);
  return `${prefix}_${hash}`;
}

function runtimeId(prefix) {
  return `${prefix}_${crypto.randomUUID()}`;
}

// The response fields, by allowlist.
//
// `choices` travels because a multiple-choice question is unanswerable without
// the options — but only as ids and labels, never as the author wrote them. An
// author writing `choices: [{ id: 'a', label: '…', correct: true }]` would
// otherwise have shipped the answer key inside a field the allowlist had just
// admitted, which is the exact hole the tool contract exists to close.
const authoredChoiceId = (choice, index) => (
  choice && typeof choice === 'object'
    ? String(choice.id || choice.value || `choice-${index + 1}`)
    : String(choice)
);

const authoredChoiceLabel = (choice) => (
  choice && typeof choice === 'object'
    ? String(choice.label ?? choice.text ?? choice.value ?? '')
    : String(choice)
);

// Author IDs such as "opt-1" are useful inside the bank, but must never become
// the browser's answer vocabulary. Otherwise a bank-wide convention where
// opt-1 is usually correct can be discovered from the network payload even
// after the buttons are shuffled.
//
// The runtime id is deterministic from the CONCRETE issued question and the
// visible choice list. A reload of the same question therefore keeps its ids,
// while a different generated instance gets a different namespace. Nothing in
// this hash depends on which choice is correct.
function choiceRuntimeNamespace(question = {}, sourceKey = 'question', choices = []) {
  const visibleSignature = (Array.isArray(choices) ? choices : [])
    .slice(0, 12)
    .map((choice) => authoredChoiceLabel(choice))
    .join('\u241f');
  return [
    question.id || question.familyId || question.questionType || 'path-question',
    question.prompt || '',
    sourceKey,
    visibleSignature,
  ].join('|');
}

// An id this boundary already issued. My Math Path stores an issued item
// SANITIZED (its options carry runtime ids, and its private grading names
// them) and sanitizes the stored item again for every response to the
// browser. Hashing a runtime id a second time handed the browser options that
// matched nothing in the answer key, so every option — the right one included
// — was graded wrong.
//
// So when the SERVER re-sends an item it issued and stored, it says so
// (`buildSanitizedQuestion(stored, { issued: true })`) and the runtime ids
// pass through unchanged: sanitizing an issued item is idempotent. The
// decision comes from the caller, never from the id's shape. A raw bank option
// that merely looks like `choice_<28 hex>` is still replaced, so an author id
// can never reach the browser as-is (public/private id equality is the leak
// the semantic-fidelity audit checks for).
const RUNTIME_CHOICE_ID = /^choice_[0-9a-f]{28}$/;

function choiceRuntimeId(question, sourceKey, choices, choice, index, { keepIssued = false } = {}) {
  const authored = authoredChoiceId(choice, index);
  if (keepIssued && RUNTIME_CHOICE_ID.test(authored)) return authored;
  return opaqueId(
    'choice',
    choiceRuntimeNamespace(question, sourceKey, choices),
    authored,
    String(index),
  );
}

function choiceIdMap(question, sourceKey, choices) {
  const map = new Map();
  (Array.isArray(choices) ? choices : []).slice(0, 12).forEach((choice, index) => {
    map.set(
      authoredChoiceId(choice, index),
      choiceRuntimeId(question, sourceKey, choices, choice, index),
    );
  });
  return map;
}

function normalizeChoices(choices, question = {}, sourceKey = 'question', { keepIssued = false } = {}) {
  return (Array.isArray(choices) ? choices : []).slice(0, 12).map((choice, index) => ({
    id: choiceRuntimeId(question, sourceKey, choices, choice, index, { keepIssued }),
    label: authoredChoiceLabel(choice),
  })).filter((choice) => choice.label !== '');
}

// A box's options in the order its item was issued with (`choiceOrder`,
// shared/boxOptionOrder.mjs). Their ids are already made, so only their places
// change. An item issued without an order, or with one that does not fit its
// options, is shown as the author wrote it.
function inIssuedOrder(choices, order) {
  const fits = Array.isArray(order) && order.length === choices.length
    && new Set(order).size === order.length && order.every((place) => choices[place]);
  return fits ? order.map((place) => choices[place]) : choices;
}

function normalizeResponseFields(fields = [], question = {}, { keepIssued = false } = {}) {
  const safeSymbols = (value) => (Array.isArray(value) ? value : [])
    .map((symbol) => String(symbol || '').trim())
    .filter(Boolean)
    .slice(0, 16);
  return (Array.isArray(fields) ? fields : []).map((field, index) => {
    const answerFormat = field?.answerFormat || field?.inputContract?.format || null;
    const requiredSymbols = safeSymbols(field?.requiredSymbols || field?.inputContract?.requiredSymbols);
    return {
      id: String(field?.id || `response-${index + 1}`),
      label: String(field?.label || `Response ${index + 1}`),
      inputProfile: field?.inputProfile || 'text',
      unit: field?.unit || null,
      // Entry metadata is public presentation state, not grading state. Preserve
      // it so the client can guarantee that the expected notation is typeable,
      // while expected/accepted answers remain server-private.
      answerFormat: answerFormat ? String(answerFormat).slice(0, 40) : null,
      requiredSymbols,
      inputContract: answerFormat || requiredSymbols.length ? {
        format: answerFormat ? String(answerFormat).slice(0, 40) : null,
        requiredSymbols,
      } : null,
      // Short instruction rendered with the input ("Give your answer in interval
      // notation"). Presentation only.
      responseHint: field?.responseHint ? String(field.responseHint).slice(0, 160) : null,
      // The form the box asks for (answerFormRules.mjs), so the screen can hold
      // an entry not in it back before a try is spent. Not a key; only a box
      // that has one carries it.
      ...answerFormOf(field),
      placeholder: field?.placeholder ? String(field.placeholder).slice(0, 60) : null,
      ...(Array.isArray(field?.choices) ? { choices: inIssuedOrder(normalizeChoices(field.choices, question, `field:${String(field?.id || `response-${index + 1}`)}`, { keepIssued }), field.choiceOrder) } : {}),
      // SP-3: the parts this field's label builds on, so the screen writes the
      // student's own values into it. Never the follow-through answer: a key.
      ...(publicFollowThrough(field) ? { followThrough: publicFollowThrough(field) } : {}),
      // SP-4b: the step the student shows in a tool before this field's box
      // opens. Its `of` is what the step works on, stimulus the student
      // already sees, never a key (docs/platform/SHOWING_THE_PROCESS.md
      // section 5). No grader reads it.
      ...(publicCheckpoint(field) ? { checkpoint: publicCheckpoint(field) } : {}),
    };
  });
}

// A field's checkpoint, as a public copy carries it: { kind, count?, of },
// bounded, and nothing else (the same shape as
// src/platform/supports/showTheStep/checkpointShape.js checkpointOf, which
// this CommonJS module cannot load).
const CHECKPOINT_KINDS = new Set(['pickPoints', 'stepMoves', 'factorPair', 'tableRow']);
const COUNTED_CHECKPOINT_KINDS = new Set(['pickPoints', 'tableRow']);
const MAX_CHECKPOINT_COUNT = 6;
const MAX_CHECKPOINT_OF_LENGTH = 240;
function publicCheckpoint(field) {
  const value = field?.checkpoint;
  if (!value || typeof value !== 'object' || Array.isArray(value) || !CHECKPOINT_KINDS.has(value.kind)) return null;
  const of = typeof value.of === 'string' ? value.of.trim() : '';
  if (!of || of.length > MAX_CHECKPOINT_OF_LENGTH) return null;
  const count = COUNTED_CHECKPOINT_KINDS.has(value.kind) && Number.isInteger(value.count) && value.count >= 1
    ? { count: Math.min(MAX_CHECKPOINT_COUNT, value.count) }
    : {};
  return { kind: value.kind, ...count, of };
}

// A field's follow-through parts, as a public copy may carry them (the same
// shape as functions/shared/followThrough.mjs publicFollowThrough, which this
// synchronous sanitizer cannot load).
function publicFollowThrough(field) {
  const value = field?.followThrough;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const from = (Array.isArray(value.from) ? value.from : []).map((id) => String(id ?? '').trim()).filter(Boolean).slice(0, 12);
  return from.length ? { from } : null;
}

// The whole follow-through, kept with the private grading.
function privateFollowThrough(field) {
  const from = publicFollowThrough(field);
  const answer = typeof field?.followThrough?.answer === 'string' ? field.followThrough.answer : '';
  return from && answer.trim() ? { from: from.from, answer } : null;
}

// Question material a student must SEE to answer: the table they are reading,
// the ordered pairs they are classifying, the worked steps in an error-analysis
// item. Allowlisted field by field and coerced to primitives, so an authoring
// key nobody anticipated cannot ride along.
// What each kind sends, and nothing else: a name another kind uses does not pass.
// A list holds entries, with the names an entry may have.
const DISPLAY_AXIS = { axisLabel: 'words', min: 'number', max: 'number', step: 'number' };
const DISPLAY_BARS = { axisLabel: 'words', valueLabel: 'words', max: 'number', step: 'number' };
const DISPLAY_PART = { label: 'words', value: 'number' };
const DISPLAY_SET = { label: 'words', region: 'words' };
const DISPLAY_SHAPES = {
  dotPlot: { ...DISPLAY_AXIS, groups: [{ label: 'words', counts: [{ value: 'number', count: 'number' }] }] },
  boxPlot: { ...DISPLAY_AXIS, groups: [{ label: 'words', low: 'number', q1: 'number', median: 'number', q3: 'number', high: 'number' }] },
  histogram: { ...DISPLAY_BARS, bins: [{ from: 'number', to: 'number', count: 'number' }] },
  barGraph: { ...DISPLAY_BARS, percent: 'yes', bars: [DISPLAY_PART] },
  circleGraph: { axisLabel: 'words', valueLabel: 'words', percent: 'yes', sectors: [DISPLAY_PART] },
  stemAndLeaf: { axisLabel: 'words', rows: [{ stem: 'number', leaves: 'numbers' }] },
  setDiagram: { axisLabel: 'words', rings: [DISPLAY_SET], beside: [DISPLAY_SET] },
  numberLine: { min: 'number', max: 'number', step: 'number', endsOnly: 'yes', points: [DISPLAY_PART] },
  shadedGrid: { across: 'number', down: 'number', shaded: 'number' },
  chips: { positive: 'number', negative: 'number' },
  squaresOnTriangle: { squares: [{ place: 'words', area: 'number', label: 'words' }], sides: [{ place: 'words', label: 'words' }] },
};

function sanitizeDisplayPart(source, shape) {
  // A template's numbers arrive as the text they were written into.
  const number = (value) => (value === '' || typeof value === 'boolean' || value === null ? NaN : Number(value));
  const clean = {};
  Object.entries(shape).forEach(([key, sort]) => {
    const value = source[key];
    if (sort === 'words') { if (typeof value === 'string') clean[key] = value.slice(0, 80); }
    else if (sort === 'number') { if (Number.isFinite(number(value))) clean[key] = number(value); }
    else if (sort === 'yes') { if (value === true) clean[key] = true; }
    else if (!Array.isArray(value)) return;
    else if (sort === 'numbers') clean[key] = value.slice(0, 40).map(number);
    else clean[key] = value.slice(0, 40).filter((entry) => entry && typeof entry === 'object').map((entry) => sanitizeDisplayPart(entry, sort[0]));
  });
  return clean;
}

/** An unknown kind keeps its name alone, and is refused for it (dataDisplay.mjs). */
function sanitizeDisplay(source) {
  const kind = String(source.kind || '').slice(0, 80);
  return { kind, ...sanitizeDisplayPart(source, Object.prototype.hasOwnProperty.call(DISPLAY_SHAPES, kind) ? DISPLAY_SHAPES[kind] : {}) };
}

function sanitizeStimulus(stimulus, depth = 0) {
  if (!stimulus || typeof stimulus !== 'object') return null;
  const clean = {
    kind: String(stimulus.kind || 'expressions'),
    title: stimulus.title ? String(stimulus.title).slice(0, 140) : null,
    note: stimulus.note ? String(stimulus.note).slice(0, 600) : null,
  };
  if (depth < 2 && Array.isArray(stimulus.panels)) {
    clean.panels = stimulus.panels.slice(0, 8).map((panel) => sanitizeStimulus(panel, depth + 1)).filter(Boolean);
  }
  if (stimulus.graph && typeof stimulus.graph === 'object') {
    const graph = stimulus.graph;
    const finiteNumber = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
    const visiblePoint = (point) => {
      const x = Number(Array.isArray(point) ? point[0] : point?.x);
      const y = Number(Array.isArray(point) ? point[1] : point?.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      return {
        x,
        y,
        ...(point && !Array.isArray(point) && point.label ? { label:String(point.label).slice(0, 40) } : {}),
      };
    };
    clean.graph = {
      xMin: finiteNumber(graph.xMin, -6),
      xMax: finiteNumber(graph.xMax, 6),
      yMin: finiteNumber(graph.yMin, -6),
      yMax: finiteNumber(graph.yMax, 6),
      ariaLabel: graph.ariaLabel ? String(graph.ariaLabel).slice(0, 160) : null,
      xAxisLabel: graph.xAxisLabel ? String(graph.xAxisLabel).slice(0, 100) : null,
      yAxisLabel: graph.yAxisLabel ? String(graph.yAxisLabel).slice(0, 100) : null,
      xTickStep: Number(graph.xTickStep) > 0 ? Number(graph.xTickStep) : null,
      yTickStep: Number(graph.yTickStep) > 0 ? Number(graph.yTickStep) : null,
      readCoordinates: graph.readCoordinates === true,
      points: (Array.isArray(graph.points) ? graph.points : []).slice(0, 24)
        .map(visiblePoint).filter(Boolean),
      lines: (Array.isArray(graph.lines) ? graph.lines : []).slice(0, 4)
        .map((line, index) => ({
          label: String(line?.label || `Line ${index + 1}`).slice(0, 60),
          boundaryStyle: String(line?.boundaryStyle || 'solid') === 'dashed' ? 'dashed' : 'solid',
          points: (Array.isArray(line?.points) ? line.points : []).slice(0, 2)
            .map(visiblePoint).filter(Boolean),
        }))
        .filter((line) => line.points.length === 2),
      // Curves are sent only as sampled visible coordinates. No function
      // coefficients/equation are admitted here, which lets a graph be the
      // stimulus for "write the equation" without shipping that answer in a
      // hidden functionSpec.
      curves: (Array.isArray(graph.curves) ? graph.curves : []).slice(0, 4)
        .map((curve, index) => ({
          label: String(curve?.label || `Curve ${index + 1}`).slice(0, 60),
          points: (Array.isArray(curve?.points) ? curve.points : []).slice(0, 129)
            .map(visiblePoint).filter(Boolean),
        }))
        .filter((curve) => curve.points.length >= 2),
      shading: (Array.isArray(graph.shading) ? graph.shading : []).slice(0, 4)
        .map((shade) => ({
          lineIndex: Math.max(0, Math.trunc(Number(shade?.lineIndex) || 0)),
          side: String(shade?.side || '') === 'above' ? 'above' : String(shade?.side || '') === 'below' ? 'below' : null,
        }))
        .filter((shade) => shade.side),
    };
  }
  // A data display (functions/shared/dataDisplay.mjs), checked when the
  // question was issued: the kind, its words and its numbers, nothing else.
  if (stimulus.display && typeof stimulus.display === 'object') clean.display = sanitizeDisplay(stimulus.display);
  if (stimulus.table && typeof stimulus.table === 'object') {
    clean.table = {
      headers: (Array.isArray(stimulus.table.headers) ? stimulus.table.headers : []).slice(0, 8).map((value) => String(value)),
      // Firestore cannot store arrays directly inside arrays. Persisted Path
      // bank/session rows therefore use { cells: [...] }, while older authored
      // content may still arrive as a plain row array. Normalize both to the
      // Firestore-safe shape before the question is stored in a session.
      rows: (Array.isArray(stimulus.table.rows) ? stimulus.table.rows : []).slice(0, 20)
        .map((row) => ({ cells: cellsForRow(row).slice(0, 8).map((value) => String(value)) })),
    };
  }
  if (Array.isArray(stimulus.orderedPairs)) {
    clean.orderedPairs = stimulus.orderedPairs.slice(0, 24)
      .map((pair) => (Array.isArray(pair)
        ? { x: Number(pair[0]), y: Number(pair[1]) }
        : { x: Number(pair?.x), y: Number(pair?.y) }))
      .filter((pair) => Number.isFinite(pair.x) && Number.isFinite(pair.y));
  }
  if (Array.isArray(stimulus.expressions)) {
    clean.expressions = stimulus.expressions.slice(0, 12).map((value) => String(value).slice(0, 200));
  }
  if (Array.isArray(stimulus.steps)) {
    clean.steps = stimulus.steps.slice(0, 10).map((step, index) => ({
      id: String(step?.id || `step-${index + 1}`),
      label: String(step?.label || `Step ${index + 1}`).slice(0, 60),
      work: String(step?.work ?? '').slice(0, 200),
    }));
  }
  if (Array.isArray(stimulus.items)) {
    clean.items = stimulus.items.slice(0, 12).map((item, index) => ({
      id: String(item?.id || `item-${index + 1}`),
      label: String(item?.label ?? '').slice(0, 200),
    }));
  }
  return clean;
}

function sanitizeContext(context) {
  if (!context || typeof context !== 'object') return null;
  return {
    scenario: String(context.scenario || ''),
    quantities: (Array.isArray(context.quantities) ? context.quantities : []).map((quantity, index) => ({
      id: String(quantity?.id || `quantity-${index + 1}`),
      name: String(quantity?.name || quantity?.label || `Quantity ${index + 1}`),
      symbol: String(quantity?.symbol || 'x'),
      unit: String(quantity?.unit || ''),
      isGiven: Boolean(quantity?.isGiven),
      givenValue: quantity?.isGiven ? (quantity?.givenValue ?? quantity?.value ?? null) : null,
      isUnknown: Boolean(quantity?.isUnknown),
    })),
    scaffold: {
      enabled: context.scaffold?.enabled !== false,
      showQuantitiesStep: context.scaffold?.showQuantitiesStep !== false,
      showRelationshipStep: context.scaffold?.showRelationshipStep !== false,
    },
    interpretation: context.interpretation ? {
      prompt: String(context.interpretation.prompt || 'What does this answer represent in the context?'),
      acceptedUnits: Array.isArray(context.interpretation.acceptedUnits) ? context.interpretation.acceptedUnits.slice(0, 12) : [],
      checkReasonableness: Boolean(context.interpretation.checkReasonableness),
      discreteDomainConstraint: Boolean(context.interpretation.discreteDomainConstraint),
    } : null,
  };
}

// `toolPayload` comes from buildPublicToolPayload, which the caller awaits.
// Passing it in rather than fetching it here keeps this function synchronous
// for the many call sites that do not need a tool.
// `issued`: true only when the caller is re-sending an item it already issued
// and stored (its options already carry runtime ids). See choiceRuntimeId.
function buildSanitizedQuestion(question, { questionInstanceId, attemptsAllowed, attemptsUsed = 0, toolPayload = null, issued = false } = {}) {
  return {
    // The authentic tool, by allowlist, or nothing at all. A question whose
    // tool has no contract is not issued — it is never downgraded into the
    // generic fields below, because that would silently turn a graphing
    // question into "type your answer".
    ...(toolPayload ? {
      pathToolId: toolPayload.pathToolId,
      serverGradingVersion: toolPayload.serverGradingVersion,
      responseShape: toolPayload.responseShape,
      tool: toolPayload.tool,
    } : {}),
    questionInstanceId,
    // THE STANDARD THIS QUESTION IS ON. Public metadata, not an answer — the
    // student is entitled to know what they are practising, and a CCMR session
    // has to be able to say which standard and which assessment the question in
    // front of them serves. It has to travel per QUESTION rather than per
    // session because the routing engine descends into prerequisites: a session
    // targeting A.2(B) can legitimately issue an 8.5(I) question, and labelling
    // that with the session's target would be a lie.
    alignmentKey: displayAlignmentKey(
      Array.isArray(question.alignmentKeys) && question.alignmentKeys.length
        ? question.alignmentKeys[0]
        : question.alignmentKey || '',
    ),
    familyId: String(question.familyId || question.questionType || 'path-question'),
    familyVersion: Number(question.familyVersion) || 1,
    questionType: String(question.questionType || 'response'),
    activityRole: String(question.activityRole || 'practice'),
    difficultyBand: Number(question.difficultyBand) || 3,
    dok: Number(question.dok) || 1,
    calculatorPolicy: String(question.calculatorPolicy || 'inherit'),
    ...(Array.isArray(question.permittedTools) && question.permittedTools.includes('linearRegression')
      ? { permittedTools: ['linearRegression'] } : {}),
    assessedConstruct: question.assessedConstruct || null,
    // Assessment context is instructional metadata, not answer data. Carry it
    // per issued question so CCMR practice can distinguish a real exam-format
    // item from a temporary course-foundation bridge during adaptive routing.
    assessmentContext: question.assessmentContext && typeof question.assessmentContext === 'object'
      ? (() => {
        const framework = String(question.assessmentContext.framework || 'course');
        const directAlignment = (Array.isArray(question.alignments) ? question.alignments : []).find((entry) => (
          String(entry?.framework || '') === framework && Boolean(String(entry?.domainId || '').trim())
        ));
        return {
          framework,
          domainId: String(question.assessmentContext.domainId || directAlignment?.domainId || ''),
          subtest: question.assessmentContext.subtest ? String(question.assessmentContext.subtest) : null,
          examStyle: question.assessmentContext.examStyle === true,
        };
      })()
      : null,
    assessmentBridgeFramework: question.assessmentBridgeFramework ? String(question.assessmentBridgeFramework) : null,
    assessmentItemFormat: question.assessmentItemFormat ? String(question.assessmentItemFormat) : null,
    examCalculatorMode: question.examCalculatorMode ? String(question.examCalculatorMode) : null,
    ccmrChallengeTier: Math.max(1, Math.min(3, Number(question.ccmrChallengeTier || 1) || 1)),
    ccmrFamilyRole: question.ccmrFamilyRole ? String(question.ccmrFamilyRole) : null,
    ccmrFidelity: question.ccmrFidelity && typeof question.ccmrFidelity === 'object' ? {
      version: Number(question.ccmrFidelity.version) || 2,
      variantKind: question.ccmrFidelity.variantKind ? String(question.ccmrFidelity.variantKind) : null,
      responseMode: question.ccmrFidelity.responseMode ? String(question.ccmrFidelity.responseMode) : null,
      officialReferenceIds: Array.isArray(question.ccmrFidelity.officialReferenceIds)
        ? question.ccmrFidelity.officialReferenceIds.map(String).slice(0, 8)
        : [],
    } : null,
    prompt: String(question.prompt || ''),
    choices: normalizeChoices(question.choices, question, 'question', { keepIssued: issued }),
    formulaLatex: question.formulaLatex ? String(question.formulaLatex) : null,
    responseFields: normalizeResponseFields(question.responseFields, question, { keepIssued: issued }),
    // What the student has to look at to answer. Never anything they have to
    // work out.
    stimulus: sanitizeStimulus(question.stimulus),
    representation: question.representation ? String(question.representation) : null,
    context: sanitizeContext(question.context),
    attemptsAllowed,
    attemptsUsed,
    // THE STUDENT'S OWN SUPPORTS THAT APPLY HERE — canonical ids decided by the
    // server at issue time (supportEntitlements.mjs applicableSupports), never
    // a program or plan label, so the Path support bar can render what was
    // authorized without reading a profile. Without this the bar received an
    // empty list and no support reached the student on the Path.
    applicableSupports: (Array.isArray(question.applicableSupports) ? question.applicableSupports : [])
      .map((id) => String(id || '').trim())
      .filter((id) => /^[A-Za-z]{2,32}$/.test(id))
      .slice(0, 20),
    // The language translated content should be in (a language tag only).
    supportLanguage: /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(String(question.supportEntitlements?.translationLanguage || ''))
      ? String(question.supportEntitlements.translationLanguage)
      : null,
    adaptiveRigor: question.adaptiveRigor ? {
      courseLevel: question.adaptiveRigor.courseLevel,
      readiness: question.adaptiveRigor.readiness,
      mode: question.adaptiveRigor.mode,
      preferredDifficultyBand: question.adaptiveRigor.preferredDifficultyBand,
      returnTargetBand: question.adaptiveRigor.returnTargetBand,
    } : null,
  };
}

// A Digital SAT item's number box follows the SAT's own decimal rules
// (answerEquivalence sameDigitalSatStudentProducedResponse). Decided from
// the item at issue time and stored with its private grading.
function digitalSatNumberField(question, field) {
  const framework = String(question?.assessmentContext?.framework || '').trim();
  const profile = String(field?.inputProfile || '').trim().toLowerCase();
  return framework === 'digitalSAT' && (profile === 'number' || profile === 'numeric');
}

const FIELD_FORMAT_KEYS = ['inputProfile', 'answerFormat', 'notation', 'toolProfile'];
function fieldFormatOf(field) {
  return Object.fromEntries(FIELD_FORMAT_KEYS
    .filter((key) => typeof field?.[key] === 'string' && field[key].trim())
    .map((key) => [key, field[key].trim()]));
}

function privateGradingDefinition(question) {
  const explicit = question.grading && typeof question.grading === 'object' ? question.grading : {};
  const fields = (Array.isArray(question.responseFields) ? question.responseFields : []).map((field, index) => {
    const id = String(field?.id || `response-${index + 1}`);
    const isChoice = String(field?.inputProfile || '').toLowerCase() === 'choice';
    const hasFieldChoices = Array.isArray(field?.choices) && field.choices.length > 0;
    const sourceChoices = hasFieldChoices
      ? field.choices
      : (isChoice && Array.isArray(question.choices) ? question.choices : []);
    const sourceKey = hasFieldChoices ? `field:${id}` : 'question';
    // Only a "choice" field is drawn as choices (PathResponseFields.jsx); any
    // other field is typed, so its authored key grades the typed value (MP13,
    // tests/platform/pathFieldChoiceRemap.test.mjs).
    const runtimeIds = isChoice && sourceChoices.length
      ? choiceIdMap(question, sourceKey, sourceChoices)
      : null;
    const remap = (value) => (
      runtimeIds && runtimeIds.has(String(value))
        ? runtimeIds.get(String(value))
        : value
    );
    return {
      id,
      weight: Number(field?.weight) > 0 ? Math.min(20, Number(field.weight)) : 1,
      partialCredit: field?.partialCredit === 'matchedElements' ? 'matchedElements' : null,
      expected: remap(field?.expected ?? field?.answer),
      accepted: [
        ...(Array.isArray(field?.accepted) ? field.accepted : []),
        ...(Array.isArray(field?.acceptedAnswers) ? field.acceptedAnswers : []),
      ].map(remap),
      numericTolerance: Number(field?.numericTolerance ?? explicit.numericTolerance ?? 1e-6),
      caseSensitive: Boolean(field?.caseSensitive ?? explicit.caseSensitive),
      equivalence: field?.equivalence
        ? String(field.equivalence)
        : [field?.inputProfile, field?.toolProfile, field?.answerFormat, field?.notation]
          .some((value) => String(value || '').toLowerCase() === 'interval') ? 'interval' : null,
      ...(digitalSatNumberField(question, field) ? { numberRules: 'digitalSAT' } : {}),
      // A number box whose answer is a calculation (GR01: answerEquivalence
      // fieldAllowsArithmetic). Stored on new issues only, like the kind below.
      ...(field?.allowArithmetic === true ? { allowArithmetic: true } : {}),
      // The form the box asks for on top of the value (answerFormRules.mjs).
      // Stored on new issues only: a stored item keeps what it was issued with.
      ...answerFormOf(field),
      // What kind of answer the field takes, so the grader can tell a list
      // or a pair (where `1,250` is two values) from one number
      // (answerEquivalence fieldAcceptsThousandsSeparators). Stored on new
      // issues only; a stored item keeps what it was issued with.
      ...fieldFormatOf(field),
      // SP-3: a field that builds on an earlier one, keyed at grading to the
      // student's own earlier value (gradeResponse).
      ...(privateFollowThrough(field) ? { followThrough: privateFollowThrough(field) } : {}),
    };
  });
  return { ...explicit, fields };
}

function hasGradeableDefinition(question) {
  const grading = privateGradingDefinition(question);
  return grading.fields.length > 0 && grading.fields.every((field) => field.expected !== undefined || field.accepted?.length);
}

// The tool payload as it was stored on the session, so re-sanitizing an
// already-issued question produces the same public payload it produced when it
// was first issued.
function storedToolPayload(question) {
  if (!question?.pathToolId) return null;
  return {
    pathToolId: question.pathToolId,
    serverGradingVersion: question.serverGradingVersion || 1,
    responseShape: question.responseShape || null,
    tool: question.tool || {},
  };
}

/**
 * Decide whether a bank question may be issued on a path, and with what.
 *
 * Fail closed: a question that names a tool this server cannot grade is not
 * issued at all. It is never downgraded into the generic response fields, which
 * would quietly turn a graphing question into "type your answer" and hand the
 * verdict back to the browser.
 *
 * A question that names no tool is the original field-graded kind, and is still
 * issued on the original grader.
 */
// Why a question's data display keeps it from being issued, or null. Loaded
// only for a question that holds one. `on` is the switch
// (functions/shared/dataDisplaySwitch.mjs); a test passes it on.
async function dataDisplayRefusal(question, on) {
  const stimulus = question?.stimulus;
  if (!stimulus || typeof stimulus !== 'object' || !(stimulus.display || Array.isArray(stimulus.panels))) return null;
  const { dataDisplayFault, displayStandsAlone, stimuliWithDisplay } = await import('../shared/dataDisplay.mjs');
  const held = stimuliWithDisplay(stimulus);
  if (!held.length) return null;
  const { PATH_DATA_DISPLAYS } = await import('../shared/dataDisplaySwitch.mjs');
  if (!(on ?? PATH_DATA_DISPLAYS)) return 'data_displays_off';
  if (!held.every(displayStandsAlone)) return 'data_display_mixed_with_other_material';
  // Checked as the student will receive it.
  const fault = held.map((entry) => dataDisplayFault(sanitizeStimulus(entry).display)).find(Boolean);
  return fault ? `data_display_${fault}` : null;
}

async function buildIssuePlan(question, { dataDisplays } = {}) {
  const refused = await dataDisplayRefusal(question, dataDisplays);
  if (refused) return { issuable: false, reason: refused, toolPayload: null, privateGrading: null };
  const contracts = await pathToolContracts();
  const toolId = contracts.resolvePathToolId(question);
  if (toolId) {
    const toolPayload = contracts.buildPublicToolPayload(question);
    // Named a supported tool but carries no answer to grade against.
    if (!toolPayload) return { issuable: false, reason: 'tool_has_no_gradable_answer', toolPayload: null, privateGrading: null };
    return {
      issuable: true,
      reason: null,
      toolPayload,
      privateGrading: contracts.buildPrivateToolGrading(question),
    };
  }
  // A question that NAMES a tool this server cannot grade fails closed. Note
  // `questionType` is deliberately not consulted: "response" is the generic
  // question category, not a tool, and reading it as one would reject every
  // legacy field-graded question in the bank.
  const legacy = await legacyFieldGrading();
  const declaredTool = legacy.declaredToolId(question);
  if (declaredTool) {
    return { issuable: false, reason: 'no_server_grader_for_this_tool', toolPayload: null, privateGrading: null };
  }
  if (!legacy.hasFieldGradableDefinition(question)) {
    return { issuable: false, reason: 'no_gradable_definition', toolPayload: null, privateGrading: null };
  }
  // A line field that asks for no form is stored as taking any equation of
  // its line (GR03); an item issued before this keeps what it was issued with.
  const policy = await lineFormPolicy();
  // The unit a field's label shows (`60 mph` in "Speed, in miles per hour")
  // is stored the same way (functions/shared/fieldUnits.mjs).
  const units = await fieldUnitPolicy();
  const improper = await improperFractionPolicy();
  return {
    issuable: true,
    reason: null,
    toolPayload: null,
    privateGrading: improper.withImproperFractionGrading(question, units.withFieldUnitGrading(question, policy.withLineFormGrading(question, privateGradingDefinition(question)))),
  };
}

async function valuesEquivalent(typedValue, field) {
  // Alternatives supplement the primary key; they never replace it.
  const candidates = [field.expected, ...(Array.isArray(field.accepted) ? field.accepted : [])]
    .filter((value) => value !== undefined && value !== null);
  const equivalence = await answerEquivalence();
  // One trailing full stop is not part of the answer, for every comparison
  // below (Q30a, functions/shared/typedEntryGuard.mjs withoutTrailingFullStop).
  const actual = equivalence.withoutTrailingFullStop(typedValue, candidates);
  // An entry that is not graded (functions/shared/typedEntryGuard.mjs): over
  // the length an answer may be, refused before any comparison reads it
  // (#558), or left with a sign or product sign dangling (#557). The field's
  // own comparison below is not asked, whichever it is.
  if (equivalence.refusesTypedEntry(actual, candidates)) return false;
  // A mixed number where the question asked for an improper fraction.
  if (field.mixedNumbers === false && equivalence.looksLikeMixedNumber(String(actual ?? ''))) return false;
  // A box that asks for a form on top of the value (answerFormRules.mjs): an
  // entry not written in it is refused, as the Path screen holds it back.
  if ((await answerFormRules()).answerFormProblem(field, actual, candidates)) return false;
  // A number followed by the unit stored from the field's label is that
  // number, graded as the number alone; another unit is never removed.
  if (Array.isArray(field.units) && field.units.length) {
    const withoutUnit = (await fieldUnitPolicy()).answerWithoutFieldUnit(actual, field, candidates);
    if (withoutUnit !== null && await valuesEquivalent(withoutUnit, { ...field, units: [] })) return true;
  }
  // The required form's comparator, beside the written-form reading below:
  // the key exactly as written stays right whatever the comparator says.
  const formComparator = FORM_EQUIVALENCES.has(field.equivalence)
    ? (await formSpecificComparators())[field.equivalence]
    : null;
  // A typed ², · or × read as the editor writes it, the student's side only,
  // as the classroom grader reads it before the same comparator.
  const typed = formComparator ? equivalence.typedAsEditorSpelling(String(actual ?? '').trim()) : null;
  return candidates.some((expected) => {
    if (formComparator && formComparator(typed, String(expected ?? '').trim()) === true) {
      return true;
    }
    const left = String(actual ?? '').trim();
    const right = String(expected ?? '').trim();
    if (field.caseSensitive && !Number.isFinite(Number(actual)) && !Number.isFinite(Number(expected))) {
      // A typed look-alike was read plain above, so the key is read plain too.
      return left === right || left === equivalence.lookAlikesFolded(right);
    }
    const tolerance = Math.max(0, Number(field.numericTolerance) || 0);
    // Job P: a Digital SAT student-produced response also takes the decimal
    // the SAT itself accepts (truncated or rounded to fill the space).
    if (field.numberRules === 'digitalSAT' && equivalence.sameDigitalSatStudentProducedResponse(actual, expected)) {
      return true;
    }
    if (field.equivalence === 'interval') {
      return equivalence.sameIntervalNotation(actual, expected, tolerance);
    }
    if (field.equivalence === 'polynomialRelation') {
      return equivalence.samePolynomialEquationRelation(actual, expected, tolerance);
    }
    if (field.equivalence === 'absoluteLinearRelation') {
      return equivalence.sameAbsoluteValueLinearEquation(actual, expected, tolerance);
    }
    if (field.equivalence === 'modelEquation') {
      return equivalence.sameCommutativeModelEquation(actual, expected);
    }
    if (field.equivalence === 'setBuilder') {
      return equivalence.sameSetBuilderNotation(actual, expected, tolerance);
    }
    if (field.equivalence === 'rationalExpression') {
      return equivalence.sameRationalExpression(actual, expected, tolerance);
    }
    if (field.equivalence === 'nonnegativeRadicalExpression') {
      return equivalence.sameNonnegativeRadicalExpression(actual, expected, tolerance);
    }
    // A list or pair field never reads `1,250` as one number, and a number
    // box compares an exact constant key by value (its kind is stored with
    // the private grading, fieldFormatOf; answerEquivalence.fieldValueOptions).
    return equivalence.sameValue(actual, expected, tolerance, equivalence.fieldValueOptions(field));
  });
}

/**
 * Grade a path response.
 *
 * The grader is chosen from `grading.pathToolId`, which came out of the session
 * document the server wrote when it issued the question. Nothing the browser
 * sends selects a grader, and nothing the browser claims about correctness is
 * read: `responsePayload.isCorrect` is not consulted anywhere below.
 */
async function gradePathToolResponse(grading, responsePayload = {}) {
  const contracts = await pathToolContracts();
  if (grading?.pathToolId) {
    return contracts.gradePathResponse({
      privateGrading: grading,
      raw: responsePayload?.raw && typeof responsePayload.raw === 'object' ? responsePayload.raw : responsePayload,
    });
  }
  // No tool on this question: the original field grader still applies.
  const result = await gradeResponse(grading, responsePayload);
  return { ...result, parts: result.fieldResults, rejected: false, reason: null };
}

async function gradeResponse(grading, responsePayload = {}) {
  const responses = responsePayload.responses && typeof responsePayload.responses === 'object'
    ? responsePayload.responses
    : {};
  const fields = Array.isArray(grading?.fields) ? grading.fields : [];
  if (!fields.length) return { isCorrect: false, score: 0, fieldResults: [] };
  // SP-3: each follow-through field's keys for this student, from the values
  // they gave the fields it builds on. Empty with no followThrough, so the
  // module is loaded only for an item that has one.
  const keys = fields.some((field) => field?.followThrough)
    ? (await followThrough()).followThroughKeys(fields, responses)
    : new Map();
  const fieldResults = await Promise.all(fields.map(async (field) => {
    const keyed = keys.has(field.id) ? { ...field, expected: keys.get(field.id)[0], accepted: keys.get(field.id).slice(1) } : null;
    const isCorrect = await valuesEquivalent(responses[field.id], field)
      || (keyed !== null && await valuesEquivalent(responses[field.id], keyed));
    let credit = isCorrect ? 1 : 0;
    if (field.equivalence === 'numericSet' && field.partialCredit === 'matchedElements') {
      const { numericSetCredit } = await import('../shared/numericSetCredit.mjs');
      credit = Math.max(
        numericSetCredit(responses[field.id], field.expected, field.numericTolerance),
        ...(keyed ? [keyed.expected, ...keyed.accepted] : []).map((set) => numericSetCredit(responses[field.id], set, field.numericTolerance)),
      );
    }
    return { id: field.id, isCorrect, credit, weight: Number(field.weight) > 0 ? Number(field.weight) : 1 };
  }));
  const possible = fieldResults.reduce((sum, field) => sum + field.weight, 0);
  return { isCorrect: fieldResults.every((field) => field.isCorrect),
    score: fieldResults.reduce((sum, field) => sum + field.credit * field.weight, 0) / possible,
    fieldResults: fieldResults.map(({ id, isCorrect }) => ({ id, isCorrect })) };
}

/**
 * What helped THIS Path attempt, and what is released from now on.
 *
 * `priorSupport` is the item's `supportReleased`: the hint and review that
 * earlier responses on this item released. Only those were on screen before
 * the student submitted this answer, so only they mark it as supported. What
 * this response releases (`attemptSupport`: a hint after the second miss, the
 * review once the item closes) is shown AFTER the answer. It is carried
 * forward to the next attempt but never marks this one. Counting it here
 * recorded every Path answer as "worked example used", including correct
 * first tries, because the review always arrives when an item closes
 * (QA R2-M2).
 */
function pathAttemptSupport({ priorSupport = {}, attemptSupport = {} } = {}) {
  const hintBefore = Boolean(priorSupport?.hintReleased);
  const reviewBefore = Boolean(priorSupport?.reviewReleased);
  return {
    used: { hintUsed: hintBefore, workedExampleUsed: reviewBefore, scaffoldUsed: hintBefore },
    released: {
      hintReleased: hintBefore || Boolean(attemptSupport?.support?.hint),
      reviewReleased: reviewBefore || Boolean(attemptSupport?.solutionReview),
    },
  };
}

function mathematicalIndependence(supportUsage = {}) {
  // An algebra auto-apply performs an algebraic step the student selected but
  // did not carry out. Every other ACCESS accommodation in `accommodations` is
  // deliberately absent from this check — text-to-speech, translation, large
  // text, contrast, extra time and a permitted calculator change how a student
  // reaches the mathematics, not whether they did it.
  const usedConstructSupport = (Array.isArray(supportUsage.accommodations) ? supportUsage.accommodations : [])
    .some((entry) => String(entry) === 'algebraAutoApply');
  return supportUsage.isMathematicallyIndependent !== false
    && !usedConstructSupport
    && !supportUsage.hintUsed
    && !supportUsage.teacherAssisted
    && !supportUsage.scaffoldUsed
    && !supportUsage.remediationUsed
    && !supportUsage.workedExampleUsed;
}

function supportTelemetry(supportUsage = {}) {
  const result = [];
  // PRESENTED means it actually rendered on the student's screen, not that
  // their profile contained it. Deriving "presented" from authorization is how
  // a compliance report comes to claim a support was delivered on a screen
  // that never showed it.
  const presented = Array.isArray(supportUsage.accommodationsPresented)
    ? supportUsage.accommodationsPresented
    // Older evidence documents only carried `accommodations`. Reading them as
    // presented keeps historical reports working rather than blanking them.
    : (supportUsage.accommodations || []);
  presented.forEach((supportType) => result.push({
    stage: 'presented',
    supportType: String(supportType),
    reducesMathematicalIndependence: false,
  }));
  // An ACCESS accommodation the student actually used. Explicitly does not
  // reduce mathematical independence: reading the question aloud, or in
  // Spanish, is not help with the mathematics.
  (Array.isArray(supportUsage.accommodations) ? supportUsage.accommodations : []).forEach((supportType) => {
    result.push({
      stage: 'used',
      supportType: String(supportType),
      // The one exception. An algebra auto-apply carries out a step the student
      // chose but did not perform, which is a different claim from having
      // solved it.
      reducesMathematicalIndependence: String(supportType) === 'algebraAutoApply',
    });
  });
  // Authorized, applicable to this question, and yet nothing put it on screen.
  // Recorded as its own stage so an administrator can find the tools that
  // cannot honour a support rather than discovering it from a parent.
  (Array.isArray(supportUsage.accommodationsNotDelivered) ? supportUsage.accommodationsNotDelivered : [])
    .forEach((supportType) => result.push({
      stage: 'authorizedNotPresented',
      supportType: String(supportType),
      reducesMathematicalIndependence: false,
    }));
  const used = [
    ['hintUsed', 'hint', true],
    ['teacherAssisted', 'teacherAssistance', true],
    ['scaffoldUsed', 'mathScaffold', true],
    ['contextScaffoldUsed', 'contextScaffold', false],
    ['remediationUsed', 'remediation', true],
    ['workedExampleUsed', 'workedExample', true],
    ['calculatorUsed', 'calculator', false],
  ];
  used.forEach(([key, supportType, reducesMathematicalIndependence]) => {
    if (supportUsage[key]) result.push({ stage: 'used', supportType, reducesMathematicalIndependence });
  });
  return result;
}

function nextRetentionDue(now, successfulCheckCount) {
  const days = successfulCheckCount <= 0 ? 14 : successfulCheckCount === 1 ? 30 : 60;
  return now + days * DAY_MS;
}

/**
 * The private support bundle for a question the server is about to issue.
 *
 * Kept next to `privateGrading` on the session document and never included in
 * anything sanitizeQuestion returns. Released one piece at a time by
 * `attemptSupport` below.
 */
async function buildPrivateSupport(question) {
  const support = await pathSolutionSupport();
  return support.buildPrivateSupport(question);
}

/** What the student is told about the attempt that just happened. */
async function attemptSupport(args) {
  const support = await pathSolutionSupport();
  return support.buildAttemptSupportPayload(args);
}

module.exports = {
  applicableSupportsFor,
  attemptsFor,
  attemptsForQuestion,
  isChoiceOnlyPathQuestion,
  reconcileSupports,
  resolveEntitlements,
  supportEntitlements,
  attemptSupport,
  buildPrivateSupport,
  pathSolutionSupport,
  buildIssuePlan,
  buildTemplateIssuePlan,
  instantiateQuestion,
  pathGeneration,
  buildSanitizedQuestion,
  gradePathToolResponse,
  storedToolPayload,
  pathToolContracts,
  canonicalAlignmentKey,
  displayAlignmentKey,
  gradeResponse,
  hasGradeableDefinition,
  mathematicalIndependence,
  pathAttemptSupport,
  nextRetentionDue,
  opaqueId,
  privateGradingDefinition,
  runtimeId,
  sanitizeContext,
  supportTelemetry,
};
