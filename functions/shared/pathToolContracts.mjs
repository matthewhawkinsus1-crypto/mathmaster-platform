// The Path Tool Contract.
//
// A My Math Path question has to do two contradictory things: render the
// authentic MathMaster tool in the student's browser, and be graded somewhere
// the student cannot reach. This file is the seam between them, and it exists
// once — the server loads it, the client imports it, the Teacher Path Simulator
// runs it. A second copy would drift, and a drifted security boundary is worse
// than no boundary.
//
// Each eligible tool declares four things:
//
//   sanitizePublicQuestion(question)      what the browser may see
//   buildPrivateGradingDefinition(q)      what only the server may see
//   validateStudentResponse(raw)          is this shaped like student work
//   gradeStudentResponse(private, raw)    the authoritative verdict
//
// THREE RULES, EACH LEARNED FROM A REAL FAILURE MODE.
//
// 1. ALLOWLIST, NEVER DENYLIST. The public payload is built by naming the
//    fields that may travel, not by copying the question and deleting fields
//    called `answer`. A denylist is one authoring key away from leaking, and
//    the key that leaks is always the one nobody thought of.
//
// 2. THE ALLOWLIST IS PER TOOL. `pairs` is the question for a mapping diagram
//    and the answer for a coordinate plot. There is no field list that is safe
//    for every tool, so there is no shared one.
//
// 3. FAIL CLOSED. A tool with no complete contract is not path-eligible. It is
//    never silently downgraded to a text box — that is how a graphing question
//    becomes "type your answer" without anyone deciding it should.
//
// Some tools have no secret at all: a relation's domain is computable from the
// pairs the student can see. Server grading still matters for those, because
// what is being protected is not the answer's secrecy but the VERDICT'S
// AUTHORITY — the browser must not be able to assert that it was right.

// --- Comparison helpers -------------------------------------------------------
// The browser, Teacher Path Simulator and Cloud Functions all import the same
// scalar/set equivalence rules. This prevents MathLive serialization from
// receiving one verdict in classroom work and another in My Math Path.
import {
  asNumber,
  normalizeAnswer,
  normalizeStructuralMathLive,
  sameNumber,
  sameSimpleInequality,
  sameText,
  sameValue,
  parseCanonicalIntervalNotation,
} from './answerEquivalence.mjs';

import { withoutTrailingFullStop } from './typedEntryGuard.mjs';
/*
 * A `system` question's typed pair is read past one trailing full stop
 * (grader mass test, cause GM-7), as a lesson's system question already
 * reads it (ordinaryResponseGrading.mjs gradeSystemResponse). OFF AS SHIPPED:
 * on, a My Math Path answer marked wrong today is marked right, which is the
 * owner's yes.
 */
export const PATH_SYSTEM_READS_PAST_A_FULL_STOP = false;

import {
  buildSystemsInequalityPrivateDefinition,
  gradeSystemsInequalityResponse,
  sanitizeSystemsInequalityPublicQuestion,
  systemsInequalityDefinitionIsGradable,
  validateSystemsInequalityResponse,
} from './pathSystemsInequalityGrading.mjs';
import {
  buildDataModelingPrivateDefinition,
  dataModelingDefinitionIsGradable,
  gradeDataModelingResponse,
  sanitizeDataModelingPublicQuestion,
} from './pathDataModelingGrading.mjs';
import {
  buildRegressionCalculatorPrivateDefinition,
  gradeRegressionCalculatorResponse,
  regressionCalculatorDefinitionIsGradable,
  sanitizeRegressionCalculatorPublicQuestion,
  validateRegressionCalculatorResponse,
} from './pathRegressionCalculatorGrading.mjs';
import {
  gradeSolverRaceRelation,
  solverRaceProductiveDepth,
  solverRaceProgressScore,
  solverRaceRelationChanged,
} from './solverRaceEquivalence.mjs';
import {
  buildGraphingPrivateDefinition,
  gradeGraphingResponse,
  graphingDefinitionIsGradable,
  sanitizeGraphingPublicQuestion,
  validateGraphingResponse,
} from './pathGraphingGrading.mjs';
import { functionAnswerIsCorrect } from './relationFunctionChoice.mjs';
import { sameSet as sameRelationSet } from './toolMath/relationMapping/relationSets.mjs';
// Which tool a question names is answered by the names alone (pathToolIds.mjs),
// so a screen that only needs the answer does not load these graders.
import { PATH_TOOL_ALIASES, resolvePathToolId } from './pathToolIds.mjs';
import { PLACE_A_POINT } from './placePointSwitch.mjs';
import { gradePlacedPoints, placePointFault, placePointKey, publicPlacePoint } from './toolMath/intervalNumberLine/placePoint.mjs';

export { resolvePathToolId };

export {
  asNumber,
  normalizeAnswer,
  sameNumber,
  sameSimpleInequality,
  sameText,
  sameValue,
} from './answerEquivalence.mjs';

const UNICODE_MINUS = /[−–—]/g;

export const sameSet = (left = [], right = [], tolerance = 1e-6) => {
  const a = [...left];
  const b = [...right];
  if (a.length !== b.length) return false;
  return b.every((wanted) => {
    const index = a.findIndex((candidate) => sameValue(candidate, wanted, tolerance));
    if (index < 0) return false;
    a.splice(index, 1);
    return true;
  });
};

export const samePairs = (left = [], right = [], tolerance = 1e-6) => {
  // Both sides are normalized first, so a student's [x, y] arrows compare
  // correctly against a stored relation of {x, y} objects and vice versa.
  const a = left.map(orderedPairOf).filter(Boolean);
  const b = right.map(orderedPairOf).filter(Boolean);
  if (a.length !== b.length) return false;
  return b.every((wanted) => {
    const index = a.findIndex((candidate) => sameNumber(candidate[0], wanted[0], tolerance)
      && sameNumber(candidate[1], wanted[1], tolerance));
    if (index < 0) return false;
    a.splice(index, 1);
    return true;
  });
};

const list = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/**
 * One ordered pair, from either storage shape.
 *
 * Firestore forbids an array directly inside an array, so relations are stored
 * as `{x, y}`; older authored content used `[x, y]`. Both mean the same pair.
 */
export const orderedPairOf = (pair) => {
  const x = Number(Array.isArray(pair) ? pair[0] : pair?.x);
  const y = Number(Array.isArray(pair) ? pair[1] : pair?.y);
  return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : null;
};

// --- Intervals ------------------------------------------------------------------
//
// The number-line tool emits `{min, max, minClosed, maxClosed}`; the first
// server contract read `{start, end, startClosed, endClosed}`. Same mathematics,
// two vocabularies, and a student whose graph was right was told it was wrong.
//
// Both are normalized here, at the security boundary, so no caller has to know
// which one it was handed. Three further facts this normalization has to carry:
//
//   * JSON has no Infinity. A ray drawn to ±∞ in the browser arrives as null
//     after serialization, so null/undefined MUST read as unbounded, not as 0.
//   * An unbounded end is never closed, whatever the JSON says.
//   * A union is a set. `(-∞, -3] ∪ [4, ∞)` is the same answer whichever piece
//     the student drew first, so both sides are sorted before comparison.
//
// This mirrors `src/tools/intervalNumberLine/intervalMath.js` deliberately: the
// server cannot import the client bundle, and a test asserts the two agree.
const PATH_INFINITY = Number.POSITIVE_INFINITY;

const normalizePathInterval = (raw = {}) => {
  const lowerRaw = raw.min ?? raw.start ?? raw.from ?? raw.lower;
  const upperRaw = raw.max ?? raw.end ?? raw.to ?? raw.upper;
  const lower = lowerRaw === null || lowerRaw === undefined || lowerRaw === '-inf' || lowerRaw === '-∞'
    ? -PATH_INFINITY
    : Number(lowerRaw);
  const upper = upperRaw === null || upperRaw === undefined || upperRaw === 'inf' || upperRaw === '∞'
    ? PATH_INFINITY
    : Number(upperRaw);
  return {
    min: Number.isNaN(lower) ? -PATH_INFINITY : lower,
    max: Number.isNaN(upper) ? PATH_INFINITY : upper,
    minClosed: Number.isFinite(lower) ? Boolean(raw.minClosed ?? raw.startClosed) : false,
    maxClosed: Number.isFinite(upper) ? Boolean(raw.maxClosed ?? raw.endClosed) : false,
  };
};

export const normalizePathIntervals = (raw = []) => list(raw)
  .map(normalizePathInterval)
  .filter((interval) => interval.min <= interval.max)
  .sort((a, b) => a.min - b.min || a.max - b.max);

const samePathEndpoint = (left, right, tolerance = 1e-6) => {
  if (left === right) return true;
  if (!Number.isFinite(left) || !Number.isFinite(right)) return false;
  return Math.abs(left - right) <= tolerance;
};

export const samePathIntervals = (left = [], right = [], tolerance = 1e-6) => {
  const a = normalizePathIntervals(left);
  const b = normalizePathIntervals(right);
  if (a.length !== b.length) return false;
  return a.every((interval, index) => {
    const other = b[index];
    return samePathEndpoint(interval.min, other.min, tolerance)
      && samePathEndpoint(interval.max, other.max, tolerance)
      && interval.minClosed === other.minClosed
      && interval.maxClosed === other.maxClosed;
  });
};

const parsePathIntervalNotation = (text, options = {}) => {
  // The notation box is a MathLive field, so what arrives is LaTeX:
  // `(-\infty, -3] \cup (2, \infty)`. The backslash-prefixed commands have to
  // be resolved BEFORE the bare-word rules, or `\infty` becomes `\∞` — a
  // backslash the endpoint pattern cannot match, which marked every correct
  // unbounded interval wrong while the number line beside it was graded right.
  //
  // Character for character the same normalization as `parseIntervalNotation`
  // in src/tools/intervalNumberLine/intervalMath.js. A test asserts the two
  // agree on every spelling; keep them identical rather than merely equivalent.
  //
  // A square bracket on ∞ is unreadable, so a student's `[-1, ∞]` is wrong
  // (tgp-u1-2); an authored key is read with `infinityBrackets: 'round'`.
  const parsed = parseCanonicalIntervalNotation(text, options);
  return parsed ? normalizePathIntervals(parsed) : null;
};

/**
 * Interval notation, graded as mathematics rather than as a string.
 *
 * `[-3,5)`, `[-3, 5)` and `[-3.0, 5)` are one answer, and a student should not
 * lose a question to a space. Unreadable notation is wrong, never "accepted".
 */
export const pathIntervalNotationMatches = (studentText, expectedIntervals, tolerance = 1e-6) => {
  const parsed = parsePathIntervalNotation(studentText);
  return parsed ? samePathIntervals(parsed, expectedIntervals, tolerance) : false;
};

// Function-investigation analysis parts use the SAME interval notation field as
// the interval-number-line tool, but historically went through scalar
// `sameValue()` grading instead. That made a mathematically correct domain
// such as `(-\\infty,\\infty)` fail against an authored key like
// "all real numbers" or "(-inf,inf)".
//
// Keep the interval semantics here at the shared client/server contract so the
// browser preview, secure Cloud Function verdict, and teacher simulator cannot
// drift again.
const FUNCTION_ANALYSIS_INTERVAL_KINDS = new Set([
  'domain', 'range', 'increasing', 'decreasing', 'constant', 'positive', 'negative',
]);

const normalizeAllRealText = (value) => String(value ?? '')
  .toLowerCase()
  .replace(UNICODE_MINUS, '-')
  .replace(/\\left|\\right/g, '')
  .replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, '$1')
  .replace(/\\mathbb\s*\{?r\}?/g, 'r')
  .replace(/ℝ/g, 'r')
  .replace(/[\s_{}]/g, '')
  .replace(/\\(?:,|;|!|quad|qquad)/g, '');

const isAllRealText = (value) => {
  const text = normalizeAllRealText(value);
  return [
    'allrealnumbers',
    'allreals',
    'realnumbers',
    'reals',
    'r',
    'x∈r',
    'xinr',
  ].includes(text);
};

// Older graph-analysis questions sometimes represented "all real numbers" as
// -∞ < x < ∞ even when the requested response mode was inequality notation.
// Keep those historical answers equivalent for grading/repair, but the Algebra I
// UI now teaches the course-appropriate wording instead of asking students to
// type infinity into an inequality.
const isLegacyAllRealInequality = (value) => (
  /^-inf<[a-z](?:\([a-z]\))?<inf$/.test(normalizeAnswer(value))
);

const isAnyAllRealAnswer = (value) => (
  isAllRealText(value) || isLegacyAllRealInequality(value)
);

const intervalTextToPathIntervals = (value, options = {}) => {
  if (isAllRealText(value)) {
    return [{
      min: -PATH_INFINITY,
      max: PATH_INFINITY,
      minClosed: false,
      maxClosed: false,
    }];
  }
  return parsePathIntervalNotation(value, options);
};

/*
 * WHERE A FUNCTION RISES, FALLS, STAYS LEVEL OR HAS A SIGN, ITS PIECES MAY BE
 * LISTED (the owner, 2026-11-19, for every lesson). 1/x decreases on
 * (−∞, 0) and on (0, ∞). Written "(−∞, 0) and (0, ∞)" or "(−∞, 0), (0, ∞)"
 * that is the answer "(−∞, 0) ∪ (0, ∞)" gives (more exactly: 1/x is not
 * decreasing on the union, since f(−1) < f(1)), and both were refused, on a
 * one-try exit ticket. For these kinds only, pieces joined by "and" or by a
 * comma are read as the pieces of one answer: "and" as typed, as a word in the
 * editor's text, or as the ∧ the math editor makes of a typed "and" (`\land`);
 * a comma, or ", and", standing between one piece's closing bracket and the
 * next one's opening bracket. A domain or a range is one set and keeps ∪.
 * Nothing else is read: "or", a semicolon and pieces side by side stay
 * unreadable, and each piece is still graded exactly, so a wrong end, a
 * missing piece or a closed end where the function is undefined is wrong.
 * Text with no such join is read exactly as before.
 */
const INTERVAL_LIST_KINDS = new Set(['increasing', 'decreasing', 'constant', 'positive', 'negative']);
const LIST_SPACE = String.raw`(?:\s|\\[,:;!]|\\quad|\\qquad|~)*`;
const LIST_AND = String.raw`(?:and|\\land|\\wedge|∧)`;
const INTERVAL_LIST_JOIN = new RegExp(
  String.raw`([)\]])${LIST_SPACE}(?:,${LIST_SPACE}(?:${LIST_AND}${LIST_SPACE})?|${LIST_AND}${LIST_SPACE})(?=[([])`,
  'gi',
);
const listedIntervalsAsUnion = (value) => {
  const text = normalizeStructuralMathLive(value).replace(/\{\s*,\s*\}/g, ',');
  const joined = text.replace(INTERVAL_LIST_JOIN, '$1∪');
  return joined === text ? value : joined;
};

/** What a typed analysis answer is compared at: the typed boxes' own 1e-6 (Q30e). */
export const TYPED_ANALYSIS_TOLERANCE = 1e-6;

export const pathAnalysisTextMatches = (
  studentText,
  candidates = [],
  { kind = '', notation = '', tolerance = 1e-6 } = {},
) => {
  const resolvedNotation = String(notation || '').trim()
    || (FUNCTION_ANALYSIS_INTERVAL_KINDS.has(String(kind || '')) ? 'interval' : '');

  if (resolvedNotation === 'interval') {
    const listed = INTERVAL_LIST_KINDS.has(String(kind || ''));
    const readIntervals = (value, options) => intervalTextToPathIntervals(listed ? listedIntervalsAsUnion(value) : value, options);
    // The student's text strictly (a square bracket on ∞ is wrong); the key
    // as its author meant it, so a key written `[-1, ∞]` keeps an answer.
    const studentIntervals = readIntervals(studentText);
    // Interval notation with a square bracket on ∞ is wrong, and is never
    // handed to the text fallback below: against a key written the same
    // wrong way, that would match it character for character.
    if (!studentIntervals && readIntervals(studentText, { infinityBrackets: 'round' })) return false;
    return list(candidates).some((candidate) => {
      const expectedIntervals = readIntervals(candidate, { infinityBrackets: 'round' });
      if (studentIntervals && expectedIntervals) {
        return samePathIntervals(studentIntervals, expectedIntervals, tolerance);
      }
      // "does not exist", "none", and other explicitly authored textual
      // interval answers still need a safe fallback.
      return sameValue(studentText, candidate, tolerance);
    });
  }

  if (resolvedNotation === 'inequality') {
    return list(candidates).some((candidate) => {
      // "All Real Numbers" is the Algebra I response for an unrestricted
      // domain/range. It remains equivalent to legacy -∞<x<∞ keys so already
      // issued questions can be repaired without asking students to retry.
      if (isAnyAllRealAnswer(studentText) || isAnyAllRealAnswer(candidate)) {
        return isAnyAllRealAnswer(studentText) && isAnyAllRealAnswer(candidate);
      }

      // Compare the SET described by a simple inequality, not the direction in
      // which the student happened to write it. Thus 1≤y, y≥1, -2≤x and x≥-2
      // receive identical verdicts.
      if (sameSimpleInequality(studentText, candidate, tolerance)) return true;

      return sameValue(studentText, candidate, tolerance);
    });
  }

  return list(candidates).some((candidate) => sameValue(studentText, candidate, tolerance));
};

/**
 * Can an equation actually be read out of this question?
 *
 * The balance workspace needs one equation with exactly one equals sign, from
 * whichever field the author used. The server has no parser for the tool's AST,
 * so this is deliberately the weaker check — it catches "there is no equation
 * here at all", which is the case that reached students as a crash screen.
 */
export const hasSingleEquation = (question = {}) => {
  if (question.leftExpression && question.rightExpression) return true;
  return [question.equation, question.equationAscii, question.initialEquation, question.equationLatex]
    .some((value) => typeof value === 'string' && value.split('=').length === 2);
};

const SOLVER_RELATION_FAMILIES = new Set([
  'linearEquation', 'literalEquation', 'linearInequality', 'absoluteValueEquation', 'absoluteValueInequality',
]);

/**
 * Solver Race's explicit relation gate. This is deliberately not the ordinary
 * Step Algebra gate: legacy balance questions still require one equals sign.
 * A generated race relation is admitted only when its private grader names a
 * supported family and its visible source has that family's relation shape.
 */
export const hasSupportedSolverRelation = (question = {}) => {
  const family = String(question.solverGrader || '');
  if (!SOLVER_RELATION_FAMILIES.has(family)) return false;
  const source = [question.equation, question.equationAscii, question.initialEquation, question.equationLatex]
    .find((value) => typeof value === 'string' && value.trim());
  if (!source || source.length > 180) return false;
  const normalized = source.replace(/\\leq?|≤/g, '<=').replace(/\\geq?|≥/g, '>=');
  const equalsCount = (normalized.match(/(?<![<>])=(?!=)/g) || []).length;
  const inequalityCount = (normalized.match(/<=|>=|<|>/g) || []).length;
  if (family === 'linearEquation' || family === 'literalEquation' || family === 'absoluteValueEquation') {
    return equalsCount === 1 && inequalityCount === 0;
  }
  return equalsCount === 0 && inequalityCount >= 1 && inequalityCount <= 2;
};

/** Copy only the named fields, and only when they are actually present. */
export const pick = (source, fields) => {
  const result = {};
  fields.forEach((field) => {
    const value = source?.[field];
    if (value !== undefined && value !== null) result[field] = value;
  });
  return result;
};

// A function-investigation may need a visible table as the SOURCE of the graph.
// Do not pass an arbitrary stimulus object through the secure tool boundary:
// an authoring-only key could contain an answer. A2.2B needs only the table
// shape, so allowlist that shape field by field and normalize rows to the same
// Firestore-safe { cells: [...] } form the generic Path sanitizer uses.
const sanitizeFunctionInvestigationTableStimulus = (stimulus) => {
  if (!isObject(stimulus) || !isObject(stimulus.table)) return null;
  const cellsForRow = (row) => (
    Array.isArray(row) ? row : (Array.isArray(row?.cells) ? row.cells : [])
  );
  const headers = list(stimulus.table.headers)
    .slice(0, 8)
    .map((value) => String(value).slice(0, 200));
  const rows = list(stimulus.table.rows)
    .slice(0, 20)
    .map((row) => ({
      cells: cellsForRow(row).slice(0, 8).map((value) => String(value).slice(0, 200)),
    }));

  if (!headers.length && !rows.length) return null;
  return {
    kind: 'table',
    ...(stimulus.title ? { title: String(stimulus.title).slice(0, 140) } : {}),
    ...(stimulus.note ? { note: String(stimulus.note).slice(0, 300) } : {}),
    table: { headers, rows },
  };
};

const graded = (isCorrect, parts = [], detail = '') => ({
  isCorrect: isCorrect === true,
  score: isCorrect === true ? 1 : 0,
  parts,
  detail,
});

const invalid = (reason) => ({ valid: false, reason });
const valid = () => ({ valid: true, reason: null });

// --- Inverse reflection experience -------------------------------------------
//
// A graph-based inverse question should complete the representation chain:
// original points -> original graph -> reflection across y=x -> inverse graph
// -> inverse equation.  The public configuration describes the work but never
// sends the reflected coordinates or inverse equation.
//
// The explicit inverseReflection object is the canonical authoring contract.
// The inferred branch upgrades the already-live Algebra II family at issue
// time, so students do not have to wait for a full bank reseed.

const inverseReflectionCue = (part) => {
  const id = String(part?.id || '').toLowerCase();
  const language = String((part?.label || '') + ' ' + (part?.prompt || '')).toLowerCase();
  return id === 'inverse' || /\binverse\s+point\b/.test(language);
};

const inverseEquationForLinearSpec = (spec = {}) => {
  const type = String(spec?.type || '');
  const m = Number(spec?.m ?? spec?.a);
  const b = Number(spec?.b ?? spec?.k ?? 0);
  if (!['linear', 'line'].includes(type) || !Number.isFinite(m) || Math.abs(m) <= 1e-12 || !Number.isFinite(b)) return null;
  return 'f^-1(x)=(x-(' + b + '))/' + m;
};

const resolveFunctionInvestigationInverseReflection = (question = {}) => {
  const explicit = isObject(question?.inverseReflection) && question.inverseReflection.enabled !== false
    ? question.inverseReflection
    : null;
  const authoredAnalysis = analysisRequests(question);
  const cue = authoredAnalysis.find(inverseReflectionCue) || null;
  const gradablePointTasks = list(question?.pointTasks)
    .map((task, index) => ({ ...task, id: String(task?.id || ('point-' + (index + 1))) }))
    .filter((task) => Array.isArray(task?.expected) && task.expected.length === 2);

  const inferred = !explicit
    && ['linear', 'line'].includes(String(question?.functionSpec?.type || ''))
    && gradablePointTasks.length >= 2
    && Boolean(cue);

  if (!explicit && !inferred) return null;

  const requestedIds = list(explicit?.sourceTaskIds).map(String).filter(Boolean);
  const sourceTasks = (requestedIds.length
    ? requestedIds.map((id) => gradablePointTasks.find((task) => task.id === id)).filter(Boolean)
    : gradablePointTasks.slice(0, 2));

  if (sourceTasks.length < 2) return null;

  const requireEquation = explicit?.requireInverseEquation !== false;
  const expectedEquation = explicit?.expectedEquation
    ?? (requireEquation ? inverseEquationForLinearSpec(question?.functionSpec) : null);
  if (requireEquation && !expectedEquation) return null;

  const consumeAnalysisId = String(explicit?.consumeAnalysisId || cue?.id || '').trim() || null;
  const equationPartId = String(explicit?.equationPartId || 'inverse-equation');

  return {
    consumeAnalysisId,
    sourceTasks,
    expectedEquation,
    publicConfig: {
      enabled: true,
      sourceTaskIds: sourceTasks.map((task) => task.id),
      showReferenceLine: explicit?.showReferenceLine !== false,
      requireReflectedPoints: true,
      requireInverseSketch: explicit?.requireInverseSketch !== false,
      requireInverseEquation: requireEquation,
      equationPartId,
      equationLabel: String(explicit?.equationLabel || 'Write the equation of the inverse function.'),
      inverseLineLabel: String(explicit?.inverseLineLabel || 'Draw the inverse through both reflected points.'),
    },
  };
};

const expandedFunctionInvestigationAnalysisRequests = (question = {}) => {
  const inverse = resolveFunctionInvestigationInverseReflection(question);
  const authored = analysisRequests(question);
  if (!inverse) return authored;

  const retained = inverse.consumeAnalysisId
    ? authored.filter((part) => String(part?.id || '') !== inverse.consumeAnalysisId)
    : authored;

  const reflectedPointParts = inverse.sourceTasks.map((task, index) => ({
    id: 'inverse-reflect-' + task.id,
    label: 'Reflect plotted point ' + (index + 1) + ' across $y=x$.',
    prompt: 'Place the image of plotted point ' + (index + 1) + ' after reflection across $y=x$.',
    kind: 'inversePoint',
    sourceTaskId: task.id,
    responseMode: 'click',
    expected: [[Number(task.expected[1]), Number(task.expected[0])]],
  }));

  const equationPart = inverse.publicConfig.requireInverseEquation ? [{
    id: inverse.publicConfig.equationPartId,
    label: inverse.publicConfig.equationLabel,
    kind: 'value',
    responseMode: 'text',
    notation: 'equation',
    expected: [inverse.expectedEquation],
  }] : [];

  return [...retained, ...reflectedPointParts, ...equationPart];
};

const enhancedInverseReflectionPrompt = (question = {}, inverse = null) => {
  const original = String(question?.prompt || '').trim();
  if (!inverse) return original;
  if (/reflect\s+both\s+plotted\s+points\s+across/i.test(original)) return original;
  const replacement = 'Then reflect both plotted points across $y=x$, draw $f^{-1}$ on the same coordinate plane, and write the equation of the inverse.';
  if (/Then\s+give\s+the\s+inverse\s+point[\s\S]*$/i.test(original)) {
    return original.replace(/Then\s+give\s+the\s+inverse\s+point[\s\S]*$/i, replacement);
  }
  return (original + ' ' + replacement).trim();
};

// --- The tools ----------------------------------------------------------------
//
// Adding a tool here? Add its id to PATH_CONTRACT_TOOL_IDS in pathToolIds.mjs
// too: which tool a name means is answered there, without these graders
// (tests/platform/pathToolIds.test.mjs fails until you do).

const CONTRACTS = {
  // Solve an equation. The equation is the question; its solution is not.
  // Version 2. `algebra` questions are shown with the balance workspace (the
  // answer box they were written for is retired), which ends on an equation
  // such as "x = 4". Version 1 read only the answer box's `value`, so every
  // finished workspace was marked wrong. The equation is graded as
  // `stepAlgebra` grades it: the value the variable is isolated to. A `value`
  // from an older client is still read.
  algebra: {
    serverGradingVersion: 2,
    responseShape: 'finalEquationOrValue',
    sanitizePublicQuestion: (question) => pick(question, [
      'prompt', 'equationLatex', 'equationAscii', 'variable', 'solveFor',
      'targetForm', 'objective', 'workspaceDifficulty', 'graph', 'context',
    ]),
    buildPrivateGradingDefinition: (question) => ({
      expected: question.answer ?? question.expected ?? null,
      accepted: list(question.acceptedAnswers),
      variable: String(question.variable || question.solveFor || question.objective?.variable || 'x'),
      tolerance: Number(question.numericTolerance ?? 1e-6),
    }),
    validateStudentResponse: (raw) => {
      const hasEquation = typeof raw?.finalEquation === 'string' && raw.finalEquation.trim() !== '';
      const hasValue = typeof raw?.value === 'string' && raw.value.trim() !== '';
      return hasEquation || hasValue
        ? valid()
        : invalid('An algebra response needs the equation the student finished with.');
    },
    gradeStudentResponse: (definition, raw) => {
      const given = typeof raw.finalEquation === 'string' && raw.finalEquation.trim() !== ''
        ? isolatedValue(raw.finalEquation, definition.variable)
        : raw.value;
      const candidates = [definition.expected, ...definition.accepted]
        .filter((entry) => entry !== null && entry !== undefined)
        .map((entry) => isolatedValue(entry, definition.variable) ?? entry);
      const isCorrect = given !== null && given !== undefined
        && candidates.some((entry) => sameValue(given, entry, definition.tolerance));
      return graded(isCorrect, [{ id: 'value', isCorrect }]);
    },
  },

  // A system of equations. The equations are public; where they meet is not.
  system: {
    serverGradingVersion: 1,
    responseShape: 'orderedPair',
    sanitizePublicQuestion: (question) => pick(question, [
      'prompt', 'equationsLatex', 'equations', 'graph', 'context', 'solutionMethod',
    ]),
    buildPrivateGradingDefinition: (question) => ({
      // The intersection, and the classification when the question asks for one.
      solution: question.answer ?? question.solution ?? null,
      classification: question.classification ?? null,
      accepted: list(question.acceptedAnswers),
      tolerance: Number(question.numericTolerance ?? 1e-6),
    }),
    validateStudentResponse: (raw) => {
      if (!raw) return invalid('A systems response is missing.');
      const hasPoint = Number.isFinite(Number(raw.x)) && Number.isFinite(Number(raw.y));
      const hasText = typeof raw.value === 'string' && raw.value.trim() !== '';
      const hasClass = typeof raw.classification === 'string' && raw.classification.trim() !== '';
      return hasPoint || hasText || hasClass ? valid() : invalid('A systems response needs the intersection the student found.');
    },
    gradeStudentResponse: (definition, raw) => {
      const parts = [];
      let allCorrect = true;

      if (definition.solution != null) {
        const expected = parseOrderedPair(definition.solution);
        const given = Number.isFinite(Number(raw.x)) && Number.isFinite(Number(raw.y))
          ? [Number(raw.x), Number(raw.y)]
          : parseOrderedPair(PATH_SYSTEM_READS_PAST_A_FULL_STOP ? withoutTrailingFullStop(String(raw.value ?? '')) : raw.value);
        const pointCorrect = Boolean(expected && given)
          && Math.abs(expected[0] - given[0]) <= definition.tolerance
          && Math.abs(expected[1] - given[1]) <= definition.tolerance;
        parts.push({ id: 'solution', isCorrect: pointCorrect });
        allCorrect = allCorrect && pointCorrect;
      }

      if (definition.classification) {
        const classCorrect = sameText(raw.classification, definition.classification);
        parts.push({ id: 'classification', isCorrect: classCorrect });
        allCorrect = allCorrect && classCorrect;
      }

      return graded(parts.length > 0 && allCorrect, parts);
    },
  },

  // The Systems Workspace has three Path-safe modes.
  //
  // Linear mode re-solves the two equations server-side. Inequality mode keeps
  // the graph data public because it IS the question, but recomputes the marked
  // test point and the student's candidate point server-side. Matrix3 mode
  // exposes only the 3x4 augmented matrix and recomputes its RREF/solution on
  // the server; the browser never supplies the authoritative answer.
  systemsWorkspace: {
    serverGradingVersion: 3,
    responseShape: 'systemsWorkspace',
    sanitizePublicQuestion: (question) => {
      const mode = String(question.mode || 'linear');
      if (mode === 'inequalities') return sanitizeSystemsInequalityPublicQuestion(question);
      if (mode === 'matrix3') {
        return pick(question, ['prompt', 'mode', 'matrix', 'context', 'hint', 'requireTechnology']);
      }
      return pick(question, ['prompt', 'mode', 'system', 'graph', 'context', 'hint']);
    },
    buildPrivateGradingDefinition: (question) => {
      const mode = String(question.mode || 'linear');
      if (mode === 'inequalities') return buildSystemsInequalityPrivateDefinition(question);
      if (mode === 'matrix3') {
        return {
          mode: 'matrix3',
          solution: solveThreeVariableMatrix(question.matrix),
          tolerance: Number(question.numericTolerance ?? 0.05),
          requireTechnology: question.requireTechnology !== false,
        };
      }
      return {
        mode: 'linear',
        // The same solve the workspace shows, done again where the browser
        // cannot reach it.
        solution: solveTwoLines(question.system),
        tolerance: Number(question.numericTolerance ?? 0.05),
      };
    },
    validateStudentResponse: (raw, definition) => {
      // The grader is selected from the server-held definition, never from a
      // client-sent mode flag. Inequality validation also needs that definition
      // because a construction task requires different fields from a legacy
      // test-point task.
      if (definition?.mode === 'inequalities') {
        return validateSystemsInequalityResponse(raw, definition);
      }
      if (definition?.mode === 'matrix3') {
        if (!raw || typeof raw.classification !== 'string' || !raw.classification.trim()) {
          return invalid('A 3x3 matrix response needs the solution classification.');
        }
        if (definition.requireTechnology && raw.technologyUsed !== true) {
          return invalid('Use the matrix RREF technology before submitting this matrix-method problem.');
        }
        // What the STUDENT claimed decides what their response must contain,
        // never the key: a refusal that depended on the system's true
        // classification would tell a student it before they answer.
        if (raw.classification.trim().toLowerCase() === 'one' && ![raw.x, raw.y, raw.z].every((value) => Number.isFinite(Number(value)))) {
          return invalid('A one-solution 3x3 matrix response needs x, y, and z.');
        }
        return valid();
      }
      return raw && typeof raw.classification === 'string' && raw.classification.trim() !== ''
        ? valid()
        : invalid('A systems response needs the classification or feasible-region work the student produced.');
    },
    gradeStudentResponse: (definition, raw) => {
      if (definition.mode === 'inequalities') {
        return gradeSystemsInequalityResponse(definition, raw);
      }
      const { solution, tolerance } = definition;
      const parts = [{ id: 'classification', isCorrect: sameText(raw.classification, solution.type) }];
      if (definition.mode === 'matrix3' && definition.requireTechnology) {
        parts.push({ id: 'matrix-technology', isCorrect: raw.technologyUsed === true });
      }
      if (solution.type === 'one') {
        parts.push({
          id: 'solution',
          isCorrect: sameNumber(raw.x, solution.x, tolerance)
            && sameNumber(raw.y, solution.y, tolerance)
            && (definition.mode !== 'matrix3' || sameNumber(raw.z, solution.z, tolerance)),
        });
      }
      return graded(parts.every((part) => part.isCorrect), parts);
    },
  },

  // Data Modeling Lab. The points and requested mode are public; regression
  // coefficients, correlation, tolerances and the best-model verdict are
  // recomputed/stored only on the server. The registry tool submits its raw
  // student work directly, so there is no browser-side correctness authority.
  dataModelingLab: {
    serverGradingVersion: 1,
    responseShape: 'dataModeling',
    sanitizePublicQuestion: sanitizeDataModelingPublicQuestion,
    buildPrivateGradingDefinition: buildDataModelingPrivateDefinition,
    validateStudentResponse: (raw) => (
      raw && typeof raw === 'object' && !Array.isArray(raw)
        ? valid()
        : invalid('A data-modeling response needs the work the student entered in the lab.')
    ),
    gradeStudentResponse: (definition, raw) => gradeDataModelingResponse(definition, raw),
  },

  // Assessment-style statistics requires verifiable process, not a typed r.
  // The server compares both the editable table and the table snapshot attached
  // to the executed LinReg operation before awarding the produced-r stage.
  regressionCalculator: {
    serverGradingVersion: 1,
    responseShape: 'regressionWorkflow',
    sanitizePublicQuestion: sanitizeRegressionCalculatorPublicQuestion,
    buildPrivateGradingDefinition: buildRegressionCalculatorPrivateDefinition,
    validateStudentResponse: validateRegressionCalculatorResponse,
    gradeStudentResponse: gradeRegressionCalculatorResponse,
  },

  // Graphing2 constructs a line from conditions such as standard form,
  // point-slope form, two given points, or a vertical/horizontal equation.
  // Those conditions are the public question; the server independently rebuilds
  // the target line and ignores the browser's claimed studentLine/verdict.
  graphing2: {
    serverGradingVersion: 1,
    responseShape: 'graphingConstruction',
    sanitizePublicQuestion: sanitizeGraphingPublicQuestion,
    buildPrivateGradingDefinition: buildGraphingPrivateDefinition,
    validateStudentResponse: validateGraphingResponse,
    gradeStudentResponse: gradeGraphingResponse,
  },

  // Plot a relation, or read one. The pairs are the question here.
  //
  // Version 2. Version 1 knew only yes / no for "is it a function?", while the
  // tool has sent the verdict with its reason ("yes-definition", …) since it
  // gained the reasons: every function was marked wrong and every non-function
  // right, whatever the student chose. The tool and this grader now share one
  // rule (relationFunctionChoice.mjs); a bare yes / no / boolean is still read.
  //
  // Version 3 (MP07). Version 2 compared the typed domain and range as lists,
  // so a set with a value typed twice was wrong here and right in the lab:
  // the range of {(-7, -2), (2, 1), (14, -2)} typed as its pairs give it,
  // "-2, 1, -2". Both now go through the lab's own set rule
  // (toolMath/relationMapping/relationSets.mjs). The stored definition did not
  // change, so a question issued under version 2 is graded the same way.
  relationMapping: {
    serverGradingVersion: 3,
    responseShape: 'relation',
    // No secret in the pairs — a student can see the relation and work its
    // domain out. What the server protects is the verdict, not the data.
    sanitizePublicQuestion: (question) => pick(question, [
      'prompt', 'pairs', 'domainLabel', 'rangeLabel', 'ask', 'context',
    ]),
    buildPrivateGradingDefinition: (question) => {
      // Firestore cannot nest an array inside an array, so a relation is stored
      // as {x, y} objects. Older content used [x, y]. Both are the same
      // relation, and the grader must not care which one it was given — reading
      // only `pair[0]` silently produced NaN domains for every stored question.
      const pairs = list(question.pairs).map(orderedPairOf).filter(Boolean);
      const xs = [...new Set(pairs.map((pair) => pair[0]))];
      const ys = [...new Set(pairs.map((pair) => pair[1]))];
      const seen = new Map();
      const isFunction = pairs.every(([x, y]) => {
        if (!seen.has(x)) { seen.set(x, y); return true; }
        return seen.get(x) === y;
      });
      return {
        ask: list(question.ask).length ? list(question.ask) : ['mapping', 'domain', 'range'],
        arrows: pairs,
        domain: xs,
        range: ys,
        isFunction,
      };
    },
    validateStudentResponse: (raw) => (
      raw && (Array.isArray(raw.arrows) || Array.isArray(raw.domain) || Array.isArray(raw.range) || typeof raw.isFunction === 'string' || typeof raw.isFunction === 'boolean')
        ? valid()
        : invalid('A relation response needs the arrows, sets or classification the student produced.')
    ),
    gradeStudentResponse: (definition, raw) => {
      const parts = [];
      if (definition.ask.includes('mapping')) {
        parts.push({ id: 'mapping', isCorrect: samePairs(list(raw.arrows), definition.arrows) });
      }
      // `domain` / `range` are the boxes as the lab parses them (parseList),
      // compared as sets exactly as the lab's Check compares them.
      if (definition.ask.includes('domain')) {
        parts.push({ id: 'domain', isCorrect: sameRelationSet(list(raw.domain), definition.domain) });
      }
      if (definition.ask.includes('range')) {
        parts.push({ id: 'range', isCorrect: sameRelationSet(list(raw.range), definition.range) });
      }
      if (definition.ask.includes('isFunction')) {
        // The tool answers with a reason ('yes-definition', …); only the
        // definition earns the mark, exactly as the tool and its registry
        // grader judge it (relationFunctionChoice.mjs). A bare yes / no /
        // boolean from an older client is judged on the verdict; no answer is
        // never right.
        parts.push({ id: 'isFunction', isCorrect: functionAnswerIsCorrect(raw.isFunction, definition.isFunction) });
      }
      return graded(parts.length > 0 && parts.every((part) => part.isCorrect), parts);
    },
  },

  // Graph an interval or a compound inequality on a number line.
  //
  // Version 2. Version 1 read `{start, end, startClosed, endClosed}` while the
  // browser tool has always emitted `{min, max, minClosed, maxClosed}`, and
  // graded the ask stage `notation` while the authoring contract and the tool
  // both call it `interval`. The result was that a correct number-line graph
  // could be marked wrong in server-graded My Math Path, and the notation stage
  // was never graded at all. Both vocabularies are accepted from here on, so
  // content authored against either one keeps working.
  intervalNumberLine: {
    serverGradingVersion: 2,
    responseShape: 'intervals',
    // `inequalityText` never travels. It is the ANSWER when the item asks the
    // student to write the inequality, and when the item asks them to SOLVE one
    // ("Solve 4x − 1 > 15 and graph the solution") it is the solved form —
    // `x > 4`, the graph and the interval both. The tool never renders it; a
    // relation the student must read is in the prompt.
    sanitizePublicQuestion: (question) => ((globalThis.__PLACE_A_POINT__ ?? PLACE_A_POINT) && question.mode === 'placePoint' ? {
      ...pick(question, ['prompt', 'context']), ...publicPlacePoint(question),
    } : pick(question, [
      'prompt', 'min', 'max', 'step', 'ask', 'variable', 'context',
    ])),
    buildPrivateGradingDefinition: (question) => ((globalThis.__PLACE_A_POINT__ ?? PLACE_A_POINT) && question.mode === 'placePoint' ? {
      mode: 'placePoint', fault: placePointFault(question), ...placePointKey(question),
    } : {
      intervals: normalizePathIntervals(question.expectedIntervals ?? question.intervals),
      notation: question.expectedNotation ?? question.answer ?? null,
      inequality: question.expectedInequality ?? null,
      ask: list(question.ask).length ? list(question.ask) : ['graph'],
      tolerance: Number(question.numericTolerance ?? 1e-6),
    }),
    validateStudentResponse: (raw) => (
      (globalThis.__PLACE_A_POINT__ ?? PLACE_A_POINT) && Array.isArray(raw?.points)
        ? valid()
        : raw && (Array.isArray(raw.intervals) || typeof raw.notation === 'string')
        ? valid()
        : invalid('A number-line response needs the intervals the student graphed and the notation the question asked for.')
    ),
    gradeStudentResponse: (definition, raw) => {
      if ((globalThis.__PLACE_A_POINT__ ?? PLACE_A_POINT) && definition.mode === 'placePoint') {
        const points = gradePlacedPoints(definition, raw).map(({ label, isCorrect }) => ({ id: `point-${label}`, isCorrect }));
        return graded(points.length > 0 && points.every((part) => part.isCorrect), points);
      }
      const parts = [];
      if (definition.ask.includes('graph')) {
        // An empty key cannot mark anything correct: with nothing to compare
        // against, the graph stage fails rather than passing by default.
        parts.push({
          id: 'graph',
          isCorrect: definition.intervals.length > 0
            && samePathIntervals(raw.intervals, definition.intervals, definition.tolerance),
        });
      }
      // `interval` is the live ask-stage name; `notation` is the legacy one.
      if (definition.ask.includes('interval') || definition.ask.includes('notation')) {
        parts.push({
          id: 'notation',
          isCorrect: definition.intervals.length > 0
            ? pathIntervalNotationMatches(raw.notation, definition.intervals, definition.tolerance)
            : definition.notation != null && sameText(raw.notation, definition.notation),
        });
      }
      if (definition.ask.includes('inequality') && definition.inequality != null) {
        parts.push({ id: 'inequality', isCorrect: sameText(raw.inequality, definition.inequality) });
      }
      return graded(parts.length > 0 && parts.every((part) => part.isCorrect), parts);
    },
  },

  // The balance workspace. The student rearranges the equation by legal moves;
  // what is graded is where they ended up.
  //
  // Only equations are eligible. A question that also asks for typed algebraic
  // expressions (`algebraPrompts`) needs symbolic equivalence to be marked
  // fairly — `2(x+1)` and `2x+2` are the same answer — and the server has no
  // computer-algebra system. Marking those by string comparison would fail
  // students for writing a correct answer a different way, so the question is
  // not path-eligible instead.
  stepAlgebra: {
    serverGradingVersion: 2,
    responseShape: 'finalEquationOrRelation',
    sanitizePublicQuestion: (question) => ({
      ...pick(question, [
        'prompt', 'equationLatex', 'equation', 'variable', 'objective', 'targetForm',
        'workspaceDifficulty', 'supportLevel', 'allowedOperations', 'context', 'graph',
        'challengeFamily', 'difficultyBand', 'solutionDepth', 'operationTags', 'complexityTags',
      ]),
      // A Solver Race round is finished the moment the variable is isolated and
      // right (Live Challenge sends it by itself then), so its question tells
      // the relation workspace to ask for no graph, interval notation or
      // candidate check: stages the round's grade never reads. Only a Solver
      // Race question (the only one with a `solverGrader`, solverRace.mjs) passes
      // these two fields; every other question's payload is exactly as before.
      ...(question?.solverGrader ? pick(question, ['representSolution', 'verifyCandidates']) : {}),
    }),
    buildPrivateGradingDefinition: (question) => ({
      expected: question.answer ?? question.solution ?? question.expected ?? null,
      accepted: list(question.acceptedAnswers),
      variable: String(question.variable || question.objective?.variable || 'x'),
      // Present means "this question needs symbolic marking", which disqualifies it.
      symbolicPrompts: list(question.algebraPrompts).length,
      // The workspace cannot be built without an equation to put on the
      // balance, and a question the tool cannot render is a question that must
      // not be issued — having an answer key is not enough.
      hasEquation: hasSingleEquation(question),
      hasSupportedSolverRelation: hasSupportedSolverRelation(question),
      tolerance: Number(question.numericTolerance ?? 1e-6),
      solverGrader: String(question.solverGrader || ''),
      expectedFinalRelation: question.expectedFinalRelation ?? null,
      initialRelation: question.equation ?? question.equationLatex ?? null,
      solutionDepth: Math.max(1, Number(question.solutionDepth) || 1),
    }),
    validateStudentResponse: (raw) => {
      const hasEquation = typeof raw?.finalEquation === 'string' && raw.finalEquation.trim() !== '';
      const hasRelation = typeof raw?.finalRelation === 'string' && raw.finalRelation.trim() !== '';
      const hasValue = raw?.value !== undefined && String(raw.value).trim() !== '';
      return hasEquation || hasRelation || hasValue ? valid() : invalid('A workspace response needs the mathematical relation the student finished with.');
    },
    gradeStudentResponse: (definition, raw) => {
      if (definition.solverGrader && definition.expectedFinalRelation != null) {
        const actual = raw.finalRelation || raw.finalEquation || '';
        const isCorrect = solverRaceRelationChanged(actual, definition.initialRelation) && gradeSolverRaceRelation({
          family: definition.solverGrader,
          expected: definition.expectedFinalRelation,
          variable: definition.variable,
          actual,
        });
        const result = graded(isCorrect, [{ id: 'algebra-objective', isCorrect }]);
        const score = solverRaceProgressScore({
          family: definition.solverGrader,
          initial: definition.initialRelation,
          expected: definition.expectedFinalRelation,
          actual,
          variable: definition.variable,
          solutionDepth: definition.solutionDepth,
          isCorrect,
        });
        return { ...result, score, productiveDepth: solverRaceProductiveDepth({
          family: definition.solverGrader,
          initial: definition.initialRelation,
          expected: definition.expectedFinalRelation,
          actual,
          variable: definition.variable,
          solutionDepth: definition.solutionDepth,
          isCorrect,
        }) };
      }
      const isolated = isolatedValue(raw.finalEquation, definition.variable);
      const given = isolated ?? raw.value;
      const candidates = [definition.expected, ...definition.accepted]
        .filter((entry) => entry !== null && entry !== undefined)
        .map((entry) => isolatedValue(entry, definition.variable) ?? entry);
      const isCorrect = candidates.some((entry) => sameValue(given, entry, definition.tolerance));
      return graded(isCorrect, [{ id: 'algebra-objective', isCorrect }]);
    },
  },

  // Graph a given function, then answer questions about it.
  //
  // Nothing here is secret: the student is handed the function and asked to
  // draw it, so every expectation is derivable from what they can see. What the
  // server protects is the verdict — the browser must not be able to assert
  // that a curve was placed correctly.
  //
  // The freehand curve is deliberately NOT graded here. "Snapped" is a claim the
  // workspace makes about its own strokes, and re-deriving it server-side would
  // mean shipping the sampler and the whole snapping heuristic. Grading it from
  // the client's own boolean would be exactly the thing this file exists to
  // prevent, so the curve stays a construction aid and the graded parts are the
  // ones with declared expectations.
  functionInvestigation: {
    serverGradingVersion: 2,
    responseShape: 'graphWork',
    sanitizePublicQuestion: (question) => {
      const inverse = resolveFunctionInvestigationInverseReflection(question);
      const publicQuestion = pick(
        { ...question, prompt: enhancedInverseReflectionPrompt(question, inverse) },
        [
          'prompt', 'functionSpec', 'graph', 'studentChoosesX', 'chooseXValues',
          'includeUndefinedChecks', 'undefinedCount', 'showCoordinates', 'context',
          // The equation exactly as the author wrote it. Without it the
          // workspace displayed the spec's own form — a standard-form
          // "find the vertex" item showed y = −(x − 1)² + 4.
          'equationLatex', 'showEquation',
        ],
      );

      const tableStimulus = sanitizeFunctionInvestigationTableStimulus(question.stimulus);
      if (tableStimulus) publicQuestion.stimulus = tableStimulus;

      if (inverse) publicQuestion.inverseReflection = inverse.publicConfig;

      if (list(question.pointTasks).length) {
        publicQuestion.pointTasks = list(question.pointTasks).map((task, index) => pick(
          { id: 'point-' + (index + 1), ...task },
          ['id', 'label', 'prompt', 'x', 'role'],
        ));
      }

      if (list(question.endpointRequirements).length) {
        publicQuestion.endpointRequirements = list(question.endpointRequirements).map((requirement, index) => pick(
          { id: 'endpoint-' + (index + 1), ...requirement },
          ['id', 'label', 'point', 'vector'],
        ));
      }

      const publicAnalysis = expandedFunctionInvestigationAnalysisRequests(question);
      if (publicAnalysis.length) {
        publicQuestion.analysisRequests = publicAnalysis.map((part, index) => pick(
          { id: 'analysis-' + (index + 1), ...part },
          // `feature` names WHICH feature to locate (x-intercepts, vertex) —
          // the question, not where it is. Without it every point part fell
          // back to "vertex" and an x-intercepts part could not be answered.
          ['id', 'label', 'prompt', 'kind', 'feature', 'responseMode', 'unit', 'choices', 'notation', 'allowNone', 'sourceTaskId'],
        ));
      }

      return publicQuestion;
    },
    buildPrivateGradingDefinition: (question) => ({
      points: list(question.pointTasks)
        .map((task, index) => ({ id: String(task?.id || `point-${index + 1}`), expected: task?.expected ?? null }))
        .filter((task) => Array.isArray(task.expected) && task.expected.length === 2),
      markers: list(question.endpointRequirements)
        .map((requirement, index) => ({ id: String(requirement?.id || `endpoint-${index + 1}`), marker: requirement?.marker ?? null }))
        .filter((requirement) => requirement.marker != null),
      analysis: expandedFunctionInvestigationAnalysisRequests(question)
        .map((part, index) => ({
          id: String(part?.id || `analysis-${index + 1}`),
          kind: String(part?.kind || 'text'),
          notation: String(
            part?.notation
            || (FUNCTION_ANALYSIS_INTERVAL_KINDS.has(String(part?.kind || '')) ? 'interval' : ''),
          ),
          renderable: analysisKindIsRenderable(part),
          expected: list(part?.expected),
          accepted: list(part?.acceptedAnswers),
        }))
        .filter((part) => part.expected.length > 0 || part.accepted.length > 0),
      tolerance: Number(question.numericTolerance ?? 0.28),
    }),
    validateStudentResponse: (raw) => (
      raw && (isObject(raw.placements) || isObject(raw.markerPlacements) || isObject(raw.answers) || isObject(raw.selections))
        ? valid()
        : invalid('A graphing response needs the points, symbols or answers the student produced.')
    ),
    gradeStudentResponse: (definition, raw) => {
      const parts = [];
      definition.points.forEach((task) => {
        const placed = raw.placements?.[task.id];
        parts.push({
          id: task.id,
          isCorrect: Array.isArray(placed)
            && sameNumber(placed[0], task.expected[0], definition.tolerance)
            && sameNumber(placed[1], task.expected[1], definition.tolerance),
        });
      });
      definition.markers.forEach((requirement) => {
        const placement = raw.markerPlacements?.[requirement.id];
        const chosen = typeof placement === 'string' ? placement : placement?.marker;
        parts.push({ id: `${requirement.id}-type`, isCorrect: sameText(chosen, requirement.marker) });
      });
      definition.analysis.forEach((part) => {
        if (['point', 'inversePoint'].includes(part.kind) && part.expected.length) {
          parts.push({ id: part.id, isCorrect: samePairs(list(raw.selections?.[part.id]), part.expected, definition.tolerance) });
          return;
        }
        const given = raw.answers?.[part.id];
        const candidates = part.accepted.length ? part.accepted : part.expected;
        parts.push({
          id: part.id,
          // A TYPED answer (a slope, an axis, an intercept, a domain) is
          // compared as every typed box is, not at the plotting tolerance:
          // 0.28 is how near a dragged point must land, and it let 4.25 pass
          // for a slope of 4 on 24 Path questions (Q30e; the owner,
          // 2026-12-19; docs/plans/2026-12-19-answer-checker-survey.md B8).
          // Plotted points and point selections keep definition.tolerance.
          isCorrect: pathAnalysisTextMatches(given, candidates, {
            kind: part.kind,
            notation: part.notation,
            tolerance: TYPED_ANALYSIS_TOLERANCE,
          }),
        });
      });
      const correct = parts.filter((part) => part.isCorrect).length;
      const result = graded(parts.length > 0 && correct === parts.length, parts);
      return { ...result, score: parts.length ? correct / parts.length : 0 };
    },
  },

  // A multi-part question: several response fields, each graded on its own.
  multiAnswer: {
    serverGradingVersion: 1,
    responseShape: 'fields',
    // `answerFields` is what MultiAnswerGrader renders from; `parts` is the
    // older authoring name for the same list.
    sanitizePublicQuestion: (question) => ({
      ...pick(question, ['prompt', 'context', 'graph', 'table', 'mathDisplay']),
      // Each field's prompt and input profile travel; its expected value does not.
      answerFields: answerFieldsOf(question).map((part, index) => {
        const safe = pick(
          { id: `part-${index + 1}`, ...part },
          ['id', 'label', 'prompt', 'type', 'inputMode', 'inputProfile', 'toolProfile', 'notation', 'unit', 'placeholder'],
        );
        // `choices` and `options` are the list the student picks FROM, so they
        // travel — but only as the labels the dropdown renders. Copying them
        // whole would re-open the denylist hole this file exists to close: an
        // author writing `options: [{ label: 'discrete', correct: true }]`
        // would have shipped the answer key to the browser inside a field the
        // allowlist had just admitted. An allowlist that admits an unbounded
        // object is not an allowlist.
        ['choices', 'options'].forEach((field) => {
          if (!Array.isArray(part?.[field])) return;
          safe[field] = part[field].map((option) => (
            option && typeof option === 'object' ? String(option.label ?? option.value ?? option.id ?? '') : String(option)
          )).filter(Boolean);
        });
        return safe;
      }),
    }),
    buildPrivateGradingDefinition: (question) => ({
      parts: answerFieldsOf(question).map((part, index) => ({
        id: String(part?.id || `part-${index + 1}`),
        expected: part?.expected ?? part?.answer ?? null,
        accepted: [...list(part?.accepted), ...list(part?.acceptedAnswers)],
        tolerance: Number(part?.numericTolerance ?? question.numericTolerance ?? 1e-6),
      })),
    }),
    validateStudentResponse: (raw) => (
      raw && isObject(raw.responses)
        ? valid()
        : invalid('A multi-part response needs one entry per part.')
    ),
    gradeStudentResponse: (definition, raw) => {
      const parts = definition.parts.map((part) => {
        const given = raw.responses?.[part.id];
        const candidates = [part.expected, ...part.accepted].filter((entry) => entry !== null && entry !== undefined);
        return { id: part.id, isCorrect: candidates.some((entry) => sameValue(given, entry, part.tolerance)) };
      });
      // Partial credit is real here, but the question is correct only when
      // every part is.
      const correct = parts.filter((part) => part.isCorrect).length;
      const result = graded(parts.length > 0 && correct === parts.length, parts);
      return { ...result, score: parts.length ? correct / parts.length : 0 };
    },
  },
};

/**
 * Where two lines meet.
 *
 * Deliberately the same arithmetic as the workspace's own `solveTwoLines`, done
 * server-side. This is the one place a duplicated rule is correct: the server
 * must not be able to be told the answer by the thing it is checking.
 */
const solveTwoLines = (system) => {
  const a = Number(system?.m1);
  const c = Number(system?.b1);
  const b = Number(system?.m2);
  const d = Number(system?.b2);
  if (![a, b, c, d].every((value) => Number.isFinite(value))) return { type: null };
  if (Math.abs(a - b) <= 1e-9) return { type: Math.abs(c - d) <= 1e-9 ? 'infinite' : 'none' };
  const x = (d - c) / (a - b);
  return { type: 'one', x, y: a * x + c };
};

// A Firestore-safe augmented matrix stores each row as `{ cells: [...] }`,
// because Firestore cannot hold an array inside an array. Accept the authored
// 2-D form too so preview content and anything still holding the old shape keeps
// solving — the same both-shapes rule tables already follow.
const matrixRowValues = (row) => (
  Array.isArray(row) ? row : (Array.isArray(row?.cells) ? row.cells : [])
);

const threeVariableMatrixRows = (matrix = {}) => {
  if (Array.isArray(matrix?.rows) && matrix.rows.length === 3) {
    const rows = matrix.rows.map((row) => matrixRowValues(row).slice(0, 4).map(Number));
    return rows.every((row) => row.length === 4 && row.every(Number.isFinite)) ? rows : null;
  }
  const rows = [
    [matrix?.a11, matrix?.a12, matrix?.a13, matrix?.b1],
    [matrix?.a21, matrix?.a22, matrix?.a23, matrix?.b2],
    [matrix?.a31, matrix?.a32, matrix?.a33, matrix?.b3],
  ].map((row) => row.map(Number));
  return rows.every((row) => row.every(Number.isFinite)) ? rows : null;
};

const solveThreeVariableMatrix = (matrix = {}) => {
  const source = threeVariableMatrixRows(matrix);
  if (!source) return { type: null, rref: [] };
  const rows = source.map((row) => [...row]);
  const epsilon = 1e-9;
  let pivotRow = 0;

  for (let col = 0; col < 3 && pivotRow < 3; col += 1) {
    let best = pivotRow;
    for (let row = pivotRow + 1; row < 3; row += 1) {
      if (Math.abs(rows[row][col]) > Math.abs(rows[best][col])) best = row;
    }
    if (Math.abs(rows[best][col]) <= epsilon) continue;
    if (best !== pivotRow) [rows[pivotRow], rows[best]] = [rows[best], rows[pivotRow]];

    const pivot = rows[pivotRow][col];
    rows[pivotRow] = rows[pivotRow].map((value) => value / pivot);
    for (let row = 0; row < 3; row += 1) {
      if (row === pivotRow) continue;
      const factor = rows[row][col];
      if (Math.abs(factor) <= epsilon) continue;
      rows[row] = rows[row].map((value, index) => value - factor * rows[pivotRow][index]);
    }
    pivotRow += 1;
  }

  const rref = rows.map((row) => row.map((value) => (Math.abs(value) <= epsilon ? 0 : value)));
  const coefficientRank = rref.filter((row) => row.slice(0, 3).some((value) => Math.abs(value) > epsilon)).length;
  const augmentedRank = rref.filter((row) => row.some((value) => Math.abs(value) > epsilon)).length;
  if (augmentedRank > coefficientRank) return { type: 'none', rref };
  if (coefficientRank < 3) return { type: 'infinite', rref };
  return { type: 'one', x: rref[0][3], y: rref[1][3], z: rref[2][3], rref };
};

/** The response fields of a multi-part question, under either authoring name. */
const answerFieldsOf = (question) => (
  list(question?.answerFields).length ? list(question.answerFields) : list(question?.parts)
);

/** The analysis questions attached to a graphing item, under either authoring name. */
const analysisRequests = (question) => (
  list(question?.analysisParts).length ? list(question.analysisParts) : list(question?.analysisRequests)
);

// The analysis kinds the graphing workspace actually renders. Mirrors
// `src/analysisRequestCatalog.js`, which the server cannot import; a test
// asserts the two lists are identical.
//
// Why this is a security-boundary concern and not authoring trivia: an
// unrecognised kind does not fail in the tool, it silently becomes a
// click-a-point task. The server would then grade a typed `answers` entry that
// the student was never given a box for, and mark it wrong every time.
// What an analysis part is ASKING FOR.
//
// `value` is the one most graph questions actually are: a single answer typed
// as text — a slope, a rate, an intercept, the equation of an asymptote, the
// word "downward". Before it existed the only kinds available were interval
// questions, so every short-answer part in the bank was filed under
// `increasing` or `decreasing` because those were on the allowed list. The
// field passed validation and meant nothing, and the student paid for it: the
// workspace picks the keypad from the kind, so "What is the slope of this
// line?" was answered on a keypad of ( ) [ ] ∞ ∪.
export const PATH_ANALYSIS_NOTATION_KINDS = Object.freeze([
  'value', 'domain', 'range', 'increasing', 'decreasing', 'constant', 'positive', 'negative',
]);

// The kinds whose answer is genuinely an interval or an inequality, and so
// genuinely want the interval keypad. Everything else is a `value`.
export const PATH_ANALYSIS_INTERVAL_KINDS = Object.freeze([
  'domain', 'range', 'increasing', 'decreasing', 'constant', 'positive', 'negative',
]);

/**
 * Which answer keypad an analysis part should be given.
 *
 * Lives beside the kinds rather than in the workspace because it is the same
 * decision: what this part is asking for. An explicit `notation` from the
 * author wins; otherwise the kind decides, and only the kinds whose answer
 * really is an interval get the interval pad. The old rule was "interval unless
 * the author said otherwise", and authors almost never said otherwise.
 */
export const analysisKeypadProfile = (part) => {
  const notation = String(part?.notation || '');
  if (notation === 'equation') return 'equation';
  if (notation === 'inequality') return 'inequality';
  if (notation === 'set') return 'set';
  if (notation === 'interval') return 'interval';
  return PATH_ANALYSIS_INTERVAL_KINDS.includes(String(part?.kind || '')) ? 'interval' : 'basic';
};
export const PATH_ANALYSIS_POINT_FEATURES = Object.freeze([
  'xIntercepts', 'yIntercept', 'vertex', 'localMaximum', 'localMinimum', 'center',
]);

const analysisKindIsRenderable = (part) => {
  const kind = String(part?.kind || '');
  if (PATH_ANALYSIS_NOTATION_KINDS.includes(kind)) return true;
  if (kind === 'inversePoint') return Boolean(String(part?.sourceTaskId || '').trim());
  return kind === 'point' && PATH_ANALYSIS_POINT_FEATURES.includes(String(part?.feature || ''));
};

/**
 * The value on the far side of `x = …`.
 *
 * The balance workspace finishes with an equation, not a number, and the
 * authored answer may be written either way.
 */
const isolatedValue = (value, variable = 'x') => {
  const text = String(value ?? '').trim();
  if (!text.includes('=')) return null;
  const [left, right] = text.split('=').map((side) => normalizeAnswer(side));
  const target = normalizeAnswer(variable);
  if (left === target) return right;
  if (right === target) return left;
  return null;
};

const parseOrderedPair = (value) => {
  if (Array.isArray(value) && value.length === 2) {
    const x = asNumber(value[0]);
    const y = asNumber(value[1]);
    return x === null || y === null ? null : [x, y];
  }
  const text = normalizeAnswer(value).replace(/^[([]/, '').replace(/[)\]]$/, '');
  const parts = text.split(',');
  if (parts.length !== 2) return null;
  const x = asNumber(parts[0]);
  const y = asNumber(parts[1]);
  return x === null || y === null ? null : [x, y];
};

// --- The public surface --------------------------------------------------------

export const PATH_TOOL_IDS = Object.freeze(Object.keys(CONTRACTS));

// The authoring aliases and `resolvePathToolId` (which tool grades a question)
// are in pathToolIds.mjs, with the list of ids this registry must match.
export const getPathToolContract = (toolId) => CONTRACTS[PATH_TOOL_ALIASES[toolId] || toolId] || null;

/**
 * Can this question be issued on a path?
 *
 * A tool without a contract is not eligible, and the caller is expected to skip
 * it rather than render it some other way.
 */
export const isPathEligible = (question) => {
  const toolId = resolvePathToolId(question);
  if (!toolId) return false;
  const contract = CONTRACTS[toolId];
  const definition = contract.buildPrivateGradingDefinition(question);
  return hasGradableDefinition(toolId, definition);
};

export const hasGradableDefinition = (toolId, definition) => {
  switch (toolId) {
    case 'algebra':
      return definition.expected != null || definition.accepted.length > 0;
    case 'system':
      // The systems GRADER collects an ordered pair and nothing else — it has
      // no control for classifying a system. So a `system` question that also
      // declares a classification asks for something the student is never shown
      // a way to answer, and would be marked wrong on it every time. That
      // question belongs to `systemsWorkspace`, which does collect one.
      return definition.solution != null && definition.classification == null;
    case 'systemsWorkspace':
      if (definition.mode === 'linear' || definition.mode === 'matrix3') {
        return definition.solution?.type != null;
      }
      return definition.mode === 'inequalities' && systemsInequalityDefinitionIsGradable(definition);
    case 'dataModelingLab':
      return dataModelingDefinitionIsGradable(definition);
    case 'regressionCalculator':
      return regressionCalculatorDefinitionIsGradable(definition);
    case 'graphing2':
      return graphingDefinitionIsGradable(definition);
    case 'relationMapping':
      return definition.arrows.length > 0;
    case 'intervalNumberLine':
      if ((globalThis.__PLACE_A_POINT__ ?? PLACE_A_POINT) && definition.mode === 'placePoint') return definition.fault === null;
      return definition.intervals.length > 0 || definition.notation != null;
    case 'stepAlgebra':
      // Symbolic prompts need marking this server cannot do fairly.
      return definition.symbolicPrompts === 0
        && (definition.solverGrader ? definition.hasSupportedSolverRelation : definition.hasEquation)
        && ((definition.solverGrader && definition.expectedFinalRelation != null)
          || definition.expected != null || definition.accepted.length > 0);
    case 'functionInvestigation':
      // Something must have a declared expectation, or there is nothing to
      // mark — and every analysis part must be one the workspace can actually
      // put in front of the student, or it would be marked wrong unanswerably.
      return definition.analysis.every((part) => part.renderable)
        && (definition.points.length > 0 || definition.markers.length > 0 || definition.analysis.length > 0);
    case 'multiAnswer':
      return definition.parts.length > 0
        && definition.parts.every((part) => part.expected != null || part.accepted.length > 0);
    default:
      return false;
  }
};

/**
 * The payload the browser is allowed to have.
 *
 * Returns null for an ineligible tool, and the caller must treat that as "do
 * not issue this question" rather than as "issue it some other way".
 */
export const buildPublicToolPayload = (question) => {
  const toolId = resolvePathToolId(question);
  if (!toolId) return null;
  const contract = CONTRACTS[toolId];
  const definition = contract.buildPrivateGradingDefinition(question);
  if (!hasGradableDefinition(toolId, definition)) return null;
  return {
    pathToolId: toolId,
    serverGradingVersion: contract.serverGradingVersion,
    responseShape: contract.responseShape,
    // The tool's own student-visible configuration, by allowlist.
    tool: contract.sanitizePublicQuestion(question),
  };
};

export const buildPrivateToolGrading = (question) => {
  const toolId = resolvePathToolId(question);
  if (!toolId) return null;
  return { pathToolId: toolId, definition: CONTRACTS[toolId].buildPrivateGradingDefinition(question) };
};

/**
 * Grade raw student work.
 *
 * `privateGrading` came from the session the SERVER stored. `raw` is whatever
 * the browser sent, and it is treated as untrusted throughout: any correctness
 * the client attached is ignored rather than merged.
 */
export const gradePathResponse = ({ privateGrading, raw }) => {
  const toolId = privateGrading?.pathToolId;
  const contract = toolId ? CONTRACTS[toolId] : null;
  if (!contract) {
    return { ...graded(false), rejected: true, reason: 'no_server_grader_for_this_tool' };
  }
  // Malformed or tampered work must never crash the callable that marks it:
  // it is refused, as the shared tool graders refuse it (toolGraderDefinition.mjs
  // bindToolGrader). A validator cannot name every bad shape (`intervals:
  // [null]` passed one and threw in the grader; the grader fuzz harness found
  // it), so a throw from either is the same refusal.
  let check;
  let result;
  try {
    check = contract.validateStudentResponse(raw, privateGrading.definition);
    if (check.valid) result = contract.gradeStudentResponse(privateGrading.definition, raw);
  } catch (error) {
    return { ...graded(false), rejected: true, reason: 'malformed_response', detail: String(error?.message || '').slice(0, 200) };
  }
  if (!check.valid) {
    return { ...graded(false), rejected: true, reason: 'malformed_response', detail: check.reason };
  }
  // Belt and braces: whatever the client claimed, the verdict is this one.
  return {
    isCorrect: result.isCorrect === true,
    score: result.score,
    parts: result.parts,
    ...(Number.isFinite(Number(result.productiveDepth)) ? { productiveDepth: Number(result.productiveDepth) } : {}),
    rejected: false,
    reason: null,
  };
};
