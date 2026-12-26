// Grading a composed question, stage by stage.
//
// The third of the three sections. `content` says what mathematics exists,
// `workflow` says what the student does, and this reads `grading` — which no
// renderer ever receives — and turns a set of stage responses into parts.
//
// Two rules shape everything here:
//
//   1. Partial credit is the norm. Each stage is marked on its own, because a
//      student who models the situation correctly and then misreads the domain
//      has done something different from one who did neither.
//
//   2. A stage with no key is reported as ungraded, never as wrong. Written
//      interpretation has no machine answer, and a table built from the
//      student's own function has no fixed one. Marking those incorrect would
//      punish work nobody checked.
//
// Pure: no React, no Firestore, no clock.
//
// Moved from src/platform/workflow/workflowGrading.js (now an `export *` shim)
// so the server marks a composed question with the same code the browser
// runs: functions/shared/serverGrading/questionGraders/composedWorkflow.mjs.

import { compareMathAnswer, looksLikeFiniteSetNotation, normalizeMathAnswer, parseOrderedPair } from '../../answerUtils.mjs';
import { sameIntervalNotation } from '../../answerEquivalence.mjs';
import { capitalsApart, matchesWithCapitals } from '../../capitalLetters.mjs';
import { isAlgebraicallyEquivalent } from './equivalence.mjs';
import { activeStageIds, hasStageResponse } from './questionWorkflow.mjs';
import { matchItems, readFigureMatch } from './figureMatch.mjs';
import { isWorkflowArtifact, stageWorkIsComplete } from './workflowStageWork.mjs';
import { graphArtifactAwaitsVerdict } from './workflowDraftProjection.mjs';
import { canonicalizeFunctionExpression, evaluateModelAt, evaluateNumericValue, parseFunctionModel } from '../graphWorkspace/modelExpression.mjs';
export { evaluateModelAt, evaluateNumericValue, toEvaluableExpression } from '../graphWorkspace/modelExpression.mjs';

const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);


const responsePayload = (value) => isWorkflowArtifact(value, 'table') ? (value.cells || {}) : value;

// Stages whose answers are mathematical expressions rather than labels, and so
// deserve equivalence rather than string comparison: 2x and x+x are one answer.
const ALGEBRAIC_KINDS = new Set([
  'equationInput', 'algebraWorkspace', 'domainInput', 'rangeInput', 'intervalInput',
]);

// Parsing and evaluation of the student's function live in modelExpression.js.
// The graph workflow imports the same implementation, so the table and graph
// can never disagree about what the student wrote.

/**
 * Is this table consistent with the function the student wrote?
 *
 * This is the check that makes a dependent stage worth having. It never asks
 * whether the function is right — only whether the student used the one they
 * wrote. A student whose function is wrong but whose table follows it has done
 * the table correctly, and should be told that rather than marked wrong twice
 * for one mistake.
 */
export const checkTableConsistency = ({
  response = {}, xValues = [], model = '', responseColumn = 'y', tolerance = 1e-6,
} = {}) => {
  const rows = [];
  xValues.forEach((x, rowIndex) => {
    const entered = response?.[`${rowIndex}:${responseColumn}`];
    if (String(entered ?? '').trim() === '') return;
    const numericX = evaluateNumericValue(x);
    const expected = numericX === null ? null : evaluateModelAt(model, numericX);
    const enteredNumber = evaluateNumericValue(entered);
    rows.push({
      x,
      entered,
      expected,
      // An unevaluable MODEL leaves `matches` null: unknown, not false. A
      // nonnumeric student entry is checkable and wrong; ignoring it would let
      // a completed table skip a bad row and still unlock the dependent graph.
      matches: expected === null
        ? null
        : (enteredNumber !== null && Math.abs(enteredNumber - expected) <= tolerance),
    });
  });

  const checked = rows.filter((row) => row.matches !== null);
  return {
    checked: checked.length,
    consistent: checked.length > 0 && checked.every((row) => row.matches),
    mismatches: checked.filter((row) => !row.matches),
    rows,
  };
};

// `f(x) = 2x`, `y = 2x` and `C(n) = 2n` are the same model under three names.
// Only a stage that asks for a function is allowed to ignore the name: an
// equation the student SOLVED (`x = 3`) is about which variable was isolated,
// so its left side is part of the answer and is never dropped.
const FUNCTION_DEFINITION = /^[a-z](?:\([a-z]\))?$/i;

const definesAFunction = (text) => {
  const parts = String(text ?? '').split('=');
  return parts.length === 2 && FUNCTION_DEFINITION.test(normalizeMathAnswer(parts[0]));
};

const isBareExpression = (text) => {
  const value = String(text ?? '').trim();
  return value !== '' && !value.includes('=');
};

const MODEL_INPUT = '__mm_input__';

/*
 * x and y name the screen's axes. A function rule's letters are free, but not
 * those two: `x = 2y` makes x the output, and `2y` makes y the input, so both
 * draw a different line from `f(x) = 2x` on the student's own graph. Renaming
 * the input would otherwise reduce `x = 2y` to the key's `2·input` and accept
 * it; `x = 3` (a vertical line) would likewise pass for the constant `y = 3`.
 */
const swapsTheAxes = (text) => {
  const parts = String(text ?? '').split('=');
  if (parts.length === 2 && normalizeMathAnswer(parts[0]).toLowerCase() === 'x') return true;
  return String(parseFunctionModel(text)?.variable || '').toLowerCase() === 'y';
};

/*
 * A BARE `y = …` IN THE KEY'S OWN INPUT LETTER (F-Y-WITH-T, 2026-11-06
 * walkthrough, Algebra II Honors L1 Day 2 CW 7). A bare `y = …` is read with x
 * as its input (modelExpression), so `y = 1.8t` read as no model at all and was
 * refused against V(t) = 1.8t, where `y = 1.8x`, `V = 1.8t` and `1.8t` were
 * accepted. y names the output whatever the input is called: when the only
 * letter on the right is the key's own input letter (never x or y, which name
 * the axes), the response is read as that rule, `y(t) = …`, and compared like
 * any other. Another letter, or another rule, is refused as before.
 */
const asKeyInputRule = (response, expected) => {
  const parts = String(response ?? '').split('=');
  if (parts.length !== 2 || normalizeMathAnswer(parts[0]) !== 'y') return null;
  const input = String(parseFunctionModel(Array.isArray(expected) ? expected[0] : expected)?.variable || '');
  if (!input || ['x', 'y'].includes(input.toLowerCase())) return null;
  const letters = variableLetters(parts[1]);
  return letters.length === 1 && letters[0] === input ? `y(${input})=${parts[1]}` : null;
};

/*
 * A bare right side is a model too. The table and graph stages already read
 * `5x+40` as the student's function (modelExpression), so the equation stage
 * has to read it the same way: live QA (Algebra I DOL #2) built a correct
 * table and graph from `5x+40`, then had the equation marked wrong against
 * V(t)=40+5t. Only against a key that really is a rule in an input — `x = 3`
 * is a solved equation, and a bare `3` does not say what was solved for.
 */
const sameModelWithBareSide = (response, expected) => {
  if (!(isBareExpression(response) || isBareExpression(expected))) return false;
  if (!(isBareExpression(response) || definesAFunction(response))) return false;
  if (!(isBareExpression(expected) || definesAFunction(expected))) return false;
  const student = canonicalizeFunctionExpression(response);
  const key = canonicalizeFunctionExpression(expected);
  return Boolean(student && key)
    && key.includes(MODEL_INPUT)
    && isAlgebraicallyEquivalent(student, key);
};

/*
 * THE NAMES THE STUDENT WAS SHOWN.
 *
 * A domain or range written in inequality notation names a variable, and the
 * key names the author's (`0 ≤ t ≤ 12`). But the workflow draws the student's
 * graph on x and y axes and heads their table with the input letter of the
 * function THEY wrote — so `0 ≤ x ≤ 12` is the domain the screen showed them.
 * A renamed variable is accepted only when it is one of those names, and only
 * on its own side: the input's name for a domain, the output's for a range.
 * `40 ≤ x ≤ 100` for a range still describes the wrong quantity.
 */
const LATEX_WORD = /\\text\{[^}]*\}|\\[A-Za-z]+/g;

const collapseFunctionCalls = (text) => String(text ?? '')
  .replace(/([A-Za-z])\s*(?:\\left)?\(\s*([A-Za-z])\s*(?:\\right)?\)/g, '$1');

const variableLetters = (text) => [...new Set(
  (collapseFunctionCalls(text).replace(LATEX_WORD, ' ').match(/[A-Za-z]/g) || []),
)];

const renameVariable = (text, from, to) => collapseFunctionCalls(text)
  .replace(/\\text\{[^}]*\}|\\[A-Za-z]+|[A-Za-z]/g, (token) => (token === from ? to : token));

export const studentModelNames = (equationResponse) => {
  const text = typeof equationResponse === 'string' ? equationResponse : '';
  const model = parseFunctionModel(text);
  if (!model) return { input: null, output: null };
  const left = normalizeMathAnswer(text.split('=').length === 2 ? text.split('=')[0] : '');
  const named = left.match(/^([a-z])(?:\([a-z]\))?$/i);
  return {
    input: model.variable,
    // A bare expression is headed f(x) in the table built from it.
    output: named ? named[1] : 'f',
  };
};

const matchesWithShownVariable = (stage, response, expected, names) => {
  if (typeof response !== 'string' || /\\text/.test(response)) return false;
  const keyLetters = variableLetters(Array.isArray(expected) ? expected[0] : expected);
  const studentLetters = variableLetters(response);
  if (keyLetters.length !== 1 || studentLetters.length !== 1) return false;
  const [keyLetter] = keyLetters;
  const [studentLetter] = studentLetters;
  if (keyLetter === studentLetter) return false;
  const shown = stage.kind === 'domainInput'
    ? ['x', names.input]
    : ['y', names.output];
  const other = stage.kind === 'domainInput'
    ? ['y', names.output]
    : ['x', names.input];
  const lower = (value) => String(value ?? '').toLowerCase();
  const isShown = shown.some((name) => name && lower(name) === lower(studentLetter));
  const isOtherSide = other.some((name) => name && lower(name) === lower(studentLetter));
  if (!isShown || isOtherSide) return false;
  return matchesAnswer(stage, renameVariable(response, studentLetter, keyLetter), expected);
};

const matchesAnswer = (stage, response, expected) => (Array.isArray(expected)
  ? expected.some((option) => matchesAnswer(stage, response, option))
  : matchesWithCapitals(response, expected, (typed, key) => matchesOneAnswer(stage, typed, key)));

const matchesOneAnswer = (stage, response, expected) => {
  if (stage?.notation === 'interval' || stage?.inputProfile === 'interval' || stage?.toolProfile === 'interval' || stage?.answerFormat === 'interval' || stage?.kind === 'intervalInput') {
    return sameIntervalNotation(response, expected);
  }
  // Some domain/range stages intentionally present a bounded set of authored
  // choices (for example an infinite discrete domain). In that case the
  // response is a selected label, not an algebraic expression to simplify.
  if (Array.isArray(stage?.choices) && stage.choices.length) {
    return compareMathAnswer(response, expected)
      || normalizeMathAnswer(response) === normalizeMathAnswer(expected);
  }
  // Domain/range stages can legitimately ask for roster-form sets. Set
  // membership is order-independent and MathLive serializes visible braces in
  // several equivalent ways, so use the shared semantic set comparator before
  // algebraic-expression equivalence.
  if (looksLikeFiniteSetNotation(expected)) return compareMathAnswer(response, expected);
  // Domain/range quick answers such as "\\text{All Real Numbers}" are
  // semantic text, not an expression for mathjs to simplify. Normalize both
  // sides before the algebraic path so the visible button, typed words, and the
  // canonical key "allrealnumbers" are treated as the same answer.
  if (normalizeMathAnswer(response) === normalizeMathAnswer(expected)) return true;
  if (ALGEBRAIC_KINDS.has(stage.kind)) {
    if (isAlgebraicallyEquivalent(response, expected)) return true;
    if (stage.kind === 'equationInput' && stage.acceptEquivalentFunctionRule === true) {
      if (swapsTheAxes(response) && !swapsTheAxes(expected)) return false;
      const rule = asKeyInputRule(response, expected);
      if (rule) return matchesAnswer(stage, rule, expected);
      if (definesAFunction(response) && definesAFunction(expected)) {
        // A MODELLING prompt asks for the relationship, not a particular choice
        // of letters. Canonicalize the declared input variable before comparing:
        // W(t)=18t, f(x)=18x and g(n)=18n are the same function model.
        const student = canonicalizeFunctionExpression(response);
        const key = canonicalizeFunctionExpression(expected);
        return Boolean(student && key) && isAlgebraicallyEquivalent(student, key);
      }
      return sameModelWithBareSide(response, expected);
    }
    return false;
  }
  if (typeof response === 'string' || typeof response === 'number') {
    return compareMathAnswer(response, expected)
      || normalizeMathAnswer(response) === normalizeMathAnswer(expected);
  }
  return false;
};

const gradeRoles = (response, rule) => {
  const answer = isObject(response) ? response : {};
  const keys = Object.keys(rule);
  const wrong = keys.filter((role) => normalizeMathAnswer(answer[role]) !== normalizeMathAnswer(rule[role]));
  return {
    graded: true,
    isCorrect: wrong.length === 0,
    credit: keys.length ? (keys.length - wrong.length) / keys.length : 0,
    detail: wrong.length === 0 ? 'Both roles identified.' : `Check the ${wrong.join(' and ')} quantity.`,
  };
};

/**
 * A listed set: the domain of a relation is `{-4, -2, 1, 3}` however it is
 * punctuated, and in any order. Braces, spaces and ordering are notation, not
 * mathematics, so none of them decides the mark.
 */
export const parseSetAnswer = (value) => String(value ?? '')
  .replace(/[{}]/g, '')
  .replace(/[−–—]/g, '-')
  .split(',')
  .map((entry) => entry.trim())
  .filter((entry) => entry !== '');

const gradeSet = (response, expected) => {
  // The listed set is one key: in {A, a} the two letters are two members.
  const apart = capitalsApart(String(response ?? ''), expected.join(','));
  const student = parseSetAnswer(apart ? apart.typed : response).map((entry) => normalizeMathAnswer(entry));
  const key = (apart ? apart.key.split(',') : expected).map((entry) => normalizeMathAnswer(entry));
  const studentSet = new Set(student);
  const keySet = new Set(key);
  const isCorrect = studentSet.size === keySet.size && [...keySet].every((entry) => studentSet.has(entry));
  const intersection = [...keySet].filter((entry) => studentSet.has(entry)).length;
  const denominator = Math.max(studentSet.size, keySet.size, 1);
  return {
    graded: true,
    isCorrect,
    credit: intersection / denominator,
    detail: isCorrect
      ? 'Every value is listed once.'
      : 'That is not the set of values in this relation — list each one once.',
  };
};

/**
 * The arrows of a mapping diagram, compared as a set of pairs. Which arrow was
 * drawn first is not mathematics.
 */
const gradePairs = (response, expected) => {
  const key = (pair) => `${Number(pair?.[0])}->${Number(pair?.[1])}`;
  const student = new Set(list(response).map(key));
  const wanted = new Set(list(expected).map(key));
  const isCorrect = student.size === wanted.size && [...wanted].every((pair) => student.has(pair));
  const intersection = [...wanted].filter((pair) => student.has(pair)).length;
  const denominator = Math.max(student.size, wanted.size, 1);
  return {
    graded: true,
    isCorrect,
    credit: intersection / denominator,
    detail: isCorrect
      ? 'Every value is joined to the one it maps to.'
      : 'The arrows do not match the relation — check which value each one is joined to.',
  };
};

/*
 * MATCHING: marked figure by figure, not all-or-nothing.
 *
 * A student who picks out three exponentials and misses the fourth has done
 * something different from one who guessed, and a single right/wrong verdict
 * would report them the same. Credit is the share of figures placed correctly.
 *
 * A stage with figures still unplaced never reaches here: an incomplete
 * artifact is reported as unanswered by the same rule that covers a half-filled
 * table. So the denominator is every keyed figure, and every one of them has
 * been placed — right or wrong.
 */
const gradeFigureMatch = (stage, response, key) => {
  const assignments = readFigureMatch(response);
  const ids = matchItems(stage).map((item) => String(item?.id ?? '').trim()).filter(Boolean);
  const asked = ids.filter((id) => id in key);
  if (!asked.length) {
    return { graded: false, isCorrect: false, credit: 0, detail: 'Reviewed by your teacher.' };
  }
  const right = asked.filter((id) => assignments[id] && String(assignments[id]) === String(key[id]));
  const isCorrect = right.length === asked.length;
  return {
    graded: true,
    isCorrect,
    credit: right.length / asked.length,
    detail: isCorrect
      ? 'Every figure is in the right category.'
      // The figures themselves are named on screen by the step, from the
      // student's own placements (figureMatchWrongItems, P2-4): an eight-figure
      // sort that only turned red left nothing to act on. That trades some
      // elimination on a later try for feedback a student can use — an owner
      // decision recorded in docs/handoffs/STUDENT_PASS3_MATRIX_LAB_FEEDBACK.md.
      : `${right.length} of ${asked.length} figures are in the right category.`,
  };
};

const matchesAxisText = (response, expected) => {
  const options = Array.isArray(expected) ? expected : [expected];
  return options
    .filter((value) => value !== undefined && value !== null && String(value).trim() !== '')
    .some((value) => normalizeMathAnswer(response) === normalizeMathAnswer(value));
};

const matchesAxisScale = (response, expected) => {
  const actual = Number(response);
  if (!Number.isFinite(actual) || actual <= 0) return false;
  const options = (Array.isArray(expected) ? expected : [expected])
    .filter((value) => value !== undefined && value !== null && String(value).trim() !== '');
  // If the author asks the student to choose a reasonable scale but does not
  // prescribe one exact count-by value, any positive scale is a valid
  // completion. This preserves the old relationshipModel behavior and avoids
  // turning an open design choice into a hidden answer.
  if (!options.length) return true;
  return options.some((value) => {
    const target = Number(value);
    return Number.isFinite(target) && Math.abs(actual - target) <= 1e-9;
  });
};

const gradeAxes = (response, rule = {}) => {
  const answer = isObject(response) ? response : {};
  const checks = [
    ['xLabel', 'x-axis quantity', matchesAxisText],
    ['yLabel', 'y-axis quantity', matchesAxisText],
  ];
  if (rule.requireUnits !== false) {
    checks.push(
      ['xUnit', 'x-axis unit', matchesAxisText],
      ['yUnit', 'y-axis unit', matchesAxisText],
    );
  }
  if (rule.requireScale === true) {
    checks.push(
      ['xStep', 'x-axis scale', matchesAxisScale],
      ['yStep', 'y-axis scale', matchesAxisScale],
    );
  }

  const wrong = checks
    .filter(([field, , matcher]) => !matcher(answer[field], rule[field]))
    .map(([, label]) => label);

  return {
    graded: true,
    isCorrect: wrong.length === 0,
    credit: checks.length ? (checks.length - wrong.length) / checks.length : 0,
    detail: wrong.length
      ? `Check the ${wrong.join(', ')}.`
      : 'The graph axes, units, and scale are labeled correctly.',
  };
};

const gradeTableValues = (response, values) => {
  const answer = isObject(response) ? response : {};
  const keys = Object.keys(values);
  const wrong = keys.filter((key) => !compareMathAnswer(answer[key] ?? '', values[key]));
  return {
    graded: true,
    isCorrect: keys.length > 0 && wrong.length === 0,
    credit: keys.length ? (keys.length - wrong.length) / keys.length : 0,
    detail: wrong.length === 0 ? 'Every value matches.' : `${wrong.length} of ${keys.length} values do not match.`,
  };
};

/**
 * Mark one stage. Returns `graded: false` whenever this module has no basis for
 * a verdict, so the caller can tell "not checked" from "checked and wrong".
 */

/*
 * FEATURE STAGES: marking a feature on a graph, and stating where it is.
 *
 * Both answer the same shape of question — a set of points, or the claim that
 * there are none — so both grade through here. Three rules:
 *
 *   Order never matters. A quadratic's two x-intercepts are a set; a student
 *   who names them right-to-left has named them.
 *
 *   "None" is an answer, not a blank. Saying an exponential has no x-intercept
 *   is CORRECT, and saying it when there is one is WRONG. Treating either as
 *   unanswered would silently drop the stage from the score.
 *
 *   Partial credit is per point, so finding one of two intercepts is worth
 *   more than finding neither.
 */
export const POINT_INPUT_NONE_TOKEN = '__none__';

const normalizeFeaturePoint = (point) => {
  const x = Array.isArray(point) ? Number(point[0]) : Number(point?.x);
  const y = Array.isArray(point) ? Number(point[1]) : Number(point?.y);
  return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : null;
};

/** Every ordered pair in a typed answer: "(1, 0), (4, 0)" is two points. */
export const parsePointList = (value) => {
  const text = normalizeMathAnswer(value);
  if (!text) return [];
  const groups = text.match(/\(([^()]*)\)/g);
  if (groups && groups.length) {
    return groups.map((group) => parseOrderedPair(group)).filter(Boolean);
  }
  const single = parseOrderedPair(text);
  return single ? [single] : [];
};

/** What the student claimed, from either stage's response shape. */
const readFeatureResponse = (response) => {
  if (isWorkflowArtifact(response, 'featureSelection')) {
    return {
      none: response.none === true,
      points: list(response.selections).map(normalizeFeaturePoint).filter(Boolean),
    };
  }
  if (typeof response === 'string') {
    if (response.trim() === POINT_INPUT_NONE_TOKEN) return { none: true, points: [] };
    return { none: false, points: parsePointList(response) };
  }
  return { none: false, points: [] };
};

const samePoint = (a, b, tolerance) => (
  Math.abs(a[0] - b[0]) <= tolerance && Math.abs(a[1] - b[1]) <= tolerance
);

export const gradeFeaturePoints = (response, rule) => {
  const tolerance = Number.isFinite(Number(rule?.tolerance)) && Number(rule.tolerance) >= 0
    ? Number(rule.tolerance)
    : 0.5;
  const expectedNone = rule?.none === true;
  const expected = list(rule?.points).map(normalizeFeaturePoint).filter(Boolean);
  const claimed = readFeatureResponse(response);

  if (expectedNone) {
    return claimed.none
      ? { graded: true, isCorrect: true, credit: 1, detail: 'Correct — this graph has none.' }
      : { graded: true, isCorrect: false, credit: 0, detail: 'This graph does not have one.' };
  }
  if (!expected.length) {
    return { graded: false, isCorrect: false, credit: 0, detail: 'Reviewed by your teacher.' };
  }
  if (claimed.none) {
    return { graded: true, isCorrect: false, credit: 0, detail: 'This graph does have one.' };
  }

  // Each expected point may be claimed once, so naming the same intercept twice
  // does not score as having found both.
  const used = new Set();
  let matched = 0;
  claimed.points.forEach((point) => {
    const at = expected.findIndex((target, index) => !used.has(index) && samePoint(point, target, tolerance));
    if (at >= 0) { used.add(at); matched += 1; }
  });

  const extra = Math.max(0, claimed.points.length - matched);
  // A student who marks everything must not score for the ones that happen to
  // land right, so wrong marks cancel matches rather than being ignored.
  const net = Math.max(0, matched - extra);
  const isCorrect = matched === expected.length && extra === 0;
  return {
    graded: true,
    isCorrect,
    credit: expected.length ? net / expected.length : 0,
    detail: isCorrect
      ? 'Correct.'
      : (extra
        ? `${matched} of ${expected.length} correct, with ${extra} that ${extra === 1 ? 'is' : 'are'} not there.`
        : `${matched} of ${expected.length} correct.`),
  };
};

/*
 * A GRAPH WORKSPACE'S OWN VERDICT, read the one way every caller reads it: its
 * partial credit where it reports one, otherwise all or nothing on isCorrect.
 */
const stageVerdictCredit = (artifact) => (
  Number.isFinite(Number(artifact?.partialCreditPercent))
    ? Math.max(0, Math.min(1, Number(artifact.partialCreditPercent) / 100))
    : (artifact?.isCorrect === true ? 1 : 0)
);

/*
 * A PLOT IS MARKED BY THE POINTS IT HOLDS.
 *
 * A coordinate-plot stage does not answer with a list of pairs. It answers with
 * the graph workspace's artifact — `{ isComplete, isCorrect, responseKey,
 * parts }` — and `gradePairs` read that object as a list, found nothing in it,
 * and marked every plot keyed `{ pairs }` wrong with the mapping diagram's
 * message, however right it was. That was relationRepresentations' `plot`
 * stage on every submission: a correct relation plot scored 0 and capped the
 * question below full credit.
 *
 * The plotted pairs are in the artifact: `construction.placements` (the
 * workspace's own work, or inside the `responseKey` of a step stored before
 * that) holds each point where the student left it; only when that cannot be
 * read are the "(x, y)" its point parts report used instead. Either way they are compared with the key as a SET, as
 * the mapping arrows are: a relation is a set of ordered pairs, and which
 * labelled point (P1, P2, …) carried which pair is the plotting surface's
 * bookkeeping, not mathematics. That matters for the relations this recipe
 * exists to teach. (1, 2) and (1, 5) are two point tasks at the same locked x,
 * and a student who plots them the other way round has plotted the relation.
 *
 * A placement counts within PLOTTED_POINT_TOLERANCE of a key pair — the floor
 * at which the plotting surface itself accepts a placement (it uses
 * max(0.22, snap × 0.48)). Points snap to a grid on which every key point is
 * reachable, so a correct point lands on its pair and a wrong one at least one
 * grid step away; at that floor this agrees with the surface's own
 * point-by-point marking on every grid. An author may set `tolerance`.
 *
 * An artifact with no readable point at all is marked by the workspace's own
 * verdict, exactly as a `useStageVerdict` rule reads it — never as an empty
 * list, which is what made a correct plot wrong. That is always the case in
 * the shared composed grader: it replaces each graph stage's response with the
 * graph-workspace grader's own verdict on the stage's work before marking
 * (serverGrading/questionGraders/composedWorkflow.mjs), so a `{ pairs }` key
 * there is read through that verdict. (The relationRepresentations recipe now
 * keys its plot with `useStageVerdict`; `{ pairs }` remains for authored plots.)
 */
export const PLOTTED_POINT_TOLERANCE = 0.22;
const SAME_PLACEMENT = 1e-9;

const parseJsonObject = (text) => {
  if (typeof text !== 'string' || !text.trim().startsWith('{')) return null;
  try {
    const parsed = JSON.parse(text);
    return isObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

/** Every point a graph artifact holds, as [x, y]: its placements, else its parts. */
export const graphArtifactPoints = (artifact) => {
  if (!isWorkflowArtifact(artifact, 'graph')) return [];
  // The workspace's work (workflowGraphStage.mjs workflowGraphArtifact), or —
  // stored before the work travelled — its state as the response key.
  const placements = (isObject(artifact.construction) ? artifact.construction : parseJsonObject(artifact.responseKey)?.construction)?.placements;
  const placed = isObject(placements)
    ? Object.values(placements).map(normalizeFeaturePoint).filter(Boolean)
    : [];
  if (placed.length) return placed;
  return list(artifact.parts)
    .map((part) => (typeof part?.response === 'string' ? parseOrderedPair(part.response) : null))
    .map(normalizeFeaturePoint)
    .filter(Boolean);
};

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const distinctPoints = (points, within) => points.reduce(
  (kept, point) => (kept.some((other) => distance(other, point) <= within) ? kept : [...kept, point]),
  [],
);

export const gradePlottedPairs = (artifact, rule = {}) => {
  const plotted = graphArtifactPoints(artifact);
  if (!plotted.length) {
    const isCorrect = artifact?.isCorrect === true;
    return {
      graded: true,
      isCorrect,
      credit: stageVerdictCredit(artifact),
      detail: isCorrect ? 'Every ordered pair is plotted.' : 'Some points are not where the ordered pairs put them.',
    };
  }
  const tolerance = Number.isFinite(Number(rule?.tolerance)) && Number(rule.tolerance) >= 0
    ? Number(rule.tolerance)
    : PLOTTED_POINT_TOLERANCE;
  // A pair listed twice is one pair, and two placements on one spot are one
  // point: the relation is a set, on both sides.
  const wanted = distinctPoints(list(rule?.pairs).map(normalizeFeaturePoint).filter(Boolean), SAME_PLACEMENT);
  const points = distinctPoints(plotted, SAME_PLACEMENT);
  // Each key pair is claimed once, by the nearest unclaimed point within reach,
  // so one point can never stand for two pairs.
  const claimed = new Set();
  wanted.forEach((pair) => {
    let nearest = -1;
    points.forEach((point, index) => {
      if (claimed.has(index) || distance(point, pair) > tolerance) return;
      if (nearest < 0 || distance(point, pair) < distance(points[nearest], pair)) nearest = index;
    });
    if (nearest >= 0) claimed.add(nearest);
  });
  const matched = claimed.size;
  const stray = points.length - matched;
  const isCorrect = wanted.length > 0 && matched === wanted.length && stray === 0;
  return {
    graded: true,
    isCorrect,
    // The mapping arrows' rule: shared pairs over the larger of the two sets.
    credit: matched / Math.max(wanted.length, points.length, 1),
    // Which pairs are missing is deliberately not named, as for figure
    // matching: naming them would turn a second attempt into elimination.
    detail: isCorrect
      ? 'Every ordered pair is plotted.'
      : `${matched} of ${wanted.length} ordered pairs are plotted${stray ? `, with ${stray} point${stray === 1 ? '' : 's'} that ${stray === 1 ? 'is' : 'are'} not in the relation` : ''}.`,
  };
};

export const gradeStage = ({ stage, rule, responses = {}, stages = [] }) => {
  const response = responses[stage.id];
  // A delegated stage's own claim to be finished is checked against its work
  // wherever the work decides it (workflowStageWork.mjs) — an honest response
  // is never re-judged, a claim the work contradicts is not believed.
  const answered = hasStageResponse(response) && stageWorkIsComplete(stage, response);
  const weight = Number.isFinite(Number(stage?.scoreWeight)) && Number(stage.scoreWeight) > 0
    ? Math.min(20, Number(stage.scoreWeight))
    : 1;
  const base = { id: stage.id, label: stage.prompt || stage.kind, isComplete: answered, weight };

  // A GRAPH STEP WITHOUT ITS VERDICT IS NOT MARKED AT ALL.
  //
  // It came back from the server copy, which never holds a verdict
  // (workflowDraftProjection.mjs), and its verdict is the plotting workspace's
  // own — finer than anything rebuildable here. Read as `isCorrect: false` it
  // would mark a right graph wrong without anyone having checked it. So it is
  // not graded and not complete: the question waits until the step is opened
  // and its workspace has worked the verdict out again from the student's
  // construction.
  if (graphArtifactAwaitsVerdict(response)) {
    return {
      ...base,
      isComplete: false,
      graded: false,
      isCorrect: false,
      credit: 0,
      detail: 'Open this step so your graph can be brought back.',
    };
  }

  if (rule === undefined || rule === null) {
    return { ...base, graded: false, isCorrect: false, credit: 0, detail: 'Reviewed by your teacher.' };
  }
  if (isObject(rule) && (rule.manual === true || rule.rubric)) {
    return { ...base, graded: false, isCorrect: false, detail: 'Reviewed by your teacher.' };
  }
  if (!answered) {
    return { ...base, graded: true, isCorrect: false, credit: 0, detail: 'Not answered.' };
  }

  // A graph workspace grades itself: it knows which points were asked for and
  // which were placed, and its verdict is finer than anything reconstructable
  // from the response here. `consistentWith` is not required — a plot built
  // from an AUTHORED list of pairs has no upstream stage to be consistent with,
  // but its verdict is just as good.
  if (isObject(rule) && rule.useStageVerdict && !rule.consistentWith && isWorkflowArtifact(response, 'graph')) {
    return {
      ...base,
      graded: true,
      isCorrect: response.isCorrect === true,
      credit: stageVerdictCredit(response),
      // A plot of authored pairs (a relation) has no table to point to.
      detail: response.isCorrect
        ? 'Every point is plotted correctly.'
        : (stage.sourceStageId ? 'Some points are not where the table puts them.' : 'Some points are not where the ordered pairs put them.'),
    };
  }

  if (isObject(rule) && rule.consistentWith) {
    // A graph built from an upstream table/equation is locally graded by the
    // graph workspace against the STUDENT-DERIVED function and points. Preserve
    // that verdict instead of comparing it with the authored answer key.
    if (rule.useStageVerdict && isWorkflowArtifact(response, 'graph')) {
      return {
        ...base,
        graded: true,
        isCorrect: response.isCorrect === true,
        credit: stageVerdictCredit(response),
        detail: response.isCorrect
          ? 'Your graph matches the model and table you built.'
          : 'Revise the graph so it matches the model and table you built.',
      };
    }

    const model = responses[rule.consistentWith];
    const modelValue = isWorkflowArtifact(model, 'table') ? model.sourceModel : model;
    const check = checkTableConsistency({
      response: responsePayload(response),
      xValues: Array.isArray(stage.xValues) ? stage.xValues : [],
      model: typeof modelValue === 'string' ? modelValue : '',
      responseColumn: stage.responseColumn || 'y',
    });
    if (!check.checked) {
      // Nothing could be checked — an unevaluable model, or no numeric entries.
      return { ...base, graded: false, isCorrect: false, detail: 'Could not be checked against your function.' };
    }
    const matchingRows = check.rows.filter((row) => row.matches === true).length;
    const checkedRows = check.rows.filter((row) => row.matches !== null).length;
    return {
      ...base,
      graded: true,
      isCorrect: check.consistent,
      credit: checkedRows ? matchingRows / checkedRows : 0,
      detail: check.consistent
        ? 'Every value follows the function you wrote.'
        : `${check.mismatches.length} value(s) do not follow the function you wrote.`,
    };
  }

  if (['graphFeatureSelect', 'pointInput'].includes(stage.kind) && isObject(rule)) {
    return { ...base, ...gradeFeaturePoints(response, rule) };
  }
  if (stage.kind === 'figureMatch' && isObject(rule) && isObject(rule.match)) {
    return { ...base, ...gradeFigureMatch(stage, response, rule.match) };
  }
  // The same key marks two kinds of answer: a mapping diagram's arrows (a list
  // of pairs) and a plot (a graph artifact, which is not a list).
  if (isObject(rule) && Array.isArray(rule.pairs)) {
    return {
      ...base,
      ...(isWorkflowArtifact(response, 'graph') ? gradePlottedPairs(response, rule) : gradePairs(response, rule.pairs)),
    };
  }
  if (isObject(rule) && Array.isArray(rule.set)) return { ...base, ...gradeSet(response, rule.set) };
  if (isObject(rule) && rule.values) return { ...base, ...gradeTableValues(responsePayload(response), rule.values) };
  if (stage.kind === 'quantityRoles' && isObject(rule)) return { ...base, ...gradeRoles(response, rule) };
  if (stage.kind === 'axisSetup' && isObject(rule)) return { ...base, ...gradeAxes(response, rule) };

  const expected = isObject(rule) ? (rule.anyOf ?? rule.equals) : rule;
  if (expected === undefined) {
    return { ...base, graded: false, isCorrect: false, detail: 'Reviewed by your teacher.' };
  }
  const equationStage = list(stages).find((candidate) => candidate?.kind === 'equationInput');
  const isCorrect = matchesAnswer(stage, response, expected)
    || (['domainInput', 'rangeInput'].includes(stage.kind)
      && matchesWithShownVariable(stage, response, expected, studentModelNames(responses[equationStage?.id])));
  return { ...base, graded: true, isCorrect, credit: isCorrect ? 1 : 0, detail: isCorrect ? 'Correct.' : 'Not correct yet.' };
};

/**
 * What a set of marked stages adds up to. The one rule for it: gradeWorkflow
 * reports it, and a stored record re-marked later (liveQuestionCorrection) is
 * summed the same way, so the two can never disagree about what full credit is.
 */
export const summarizeWorkflowParts = (parts = []) => {
  const all = list(parts);
  const graded = all.filter((part) => part?.graded);
  const correct = graded.filter((part) => part.isCorrect);
  const isComplete = all.length > 0 && all.every((part) => part?.isComplete);
  const isCorrect = isComplete && graded.length > 0 && correct.length === graded.length;
  const totalWeight = graded.reduce((total, part) => total + (Number(part.weight) || 1), 0);
  const earnedWeight = graded.reduce(
    (total, part) => total + (Math.max(0, Math.min(1, Number(part.credit) || 0)) * (Number(part.weight) || 1)),
    0,
  );
  const weightedPartial = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : null;
  return {
    isComplete,
    // Full correctness still requires every graded stage. Partial work may
    // earn substantial credit, but never impersonates a complete correct task.
    isCorrect,
    partialCreditPercent: isCorrect ? 100 : (weightedPartial === null ? null : Math.min(90, weightedPartial)),
    gradedCount: graded.length,
  };
};

/**
 * The attempt's human-readable summary: each step the student was asked, with
 * what they put there.
 */
export const describeWorkflowResponses = (stages = [], responses = {}) => (Array.isArray(stages) ? stages : [])
  .map((stage, index) => `Step ${index + 1} (${stage.kind}): ${JSON.stringify(responses?.[stage.id] ?? null)}`)
  .join(' | ');

/**
 * Mark the whole composed question.
 *
 * The shape returned is the one every other tool reports to QuestionEngine, so
 * a composed question submits, records attempts and shows feedback through the
 * same path as everything else.
 */
export const gradeWorkflow = ({ stages = [], responses = {}, grading = null } = {}) => {
  const rules = isObject(grading) ? grading : {};
  // ONLY THE PATH THE STUDENT WAS ACTUALLY ON.
  //
  // A branch they never saw is not an unanswered question, and marking it would
  // punish them for the classification they chose rather than for the
  // mathematics they did. A stale response left behind by switching branches is
  // dropped for the same reason: it answers a question this student is no
  // longer being asked.
  const active = activeStageIds(stages, responses);
  const asked = stages.filter((stage) => active.has(stage.id));
  const parts = asked.map((stage) => gradeStage({ stage, rule: rules[stage.id], responses, stages: asked }));

  return {
    parts,
    ...summarizeWorkflowParts(parts),
    responseKey: JSON.stringify(responses),
    questionDetails: describeWorkflowResponses(asked, responses),
  };
};
