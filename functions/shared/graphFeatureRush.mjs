/*
 * GRAPH FEATURE RUSH: ATTEMPTS, PROGRESS AND RESULTS.
 *
 * The rush is a Live Challenge mode, so everything a mode must not own — the
 * lifecycle, the authoritative clock, receipts and idempotency, ranking,
 * round and match results, rewards — is the engine's. This module is the
 * mode's own arithmetic, kept pure so every rule here is tested without a
 * database:
 *
 *   applyRushAttempts   the body of the submit transaction: a batch of taps,
 *                       "Does Not Exist" and "Off screen" presses, checked
 *                       domains and ranges, and skips, graded in order
 *                       against the server's own regenerated questions and
 *                       written as targetAttempt receipts
 *   rushRoundState      where a student stands in a round (which graph,
 *                       which of its targets are found), read from receipts
 *   rushRoundPace       the least time those receipts could have taken on
 *                       the student's device (SI08), which a batch must fit
 *   rushLockoutMs       the brief cooldown after repeated wrong taps
 *   buildRushReport     the teacher's after-game breakdown
 *
 * ONE QUESTION AT A TIME. A student's questions are a sequence; an attempt is
 * accepted only for the CURRENT question (the first one not yet completed or
 * skipped). A late duplicate tap for a finished graph is answered "resolved"
 * and recorded nowhere; an attempt for a later graph is "out of order" and the
 * device resynchronizes. So a question completes exactly once, however many
 * taps race, retry or replay.
 *
 * Pure: Cloud Functions, the student device (cooldown, state) and tests.
 */

import { authoritativeReceiptTotal } from './liveChallenge.mjs';
import {
  ATTEMPT_DECISION,
  COMPLETION_RULE,
  RECEIPT_KIND,
  isAttemptReceipt,
  planAttempt,
  questionProgress,
  receiptKindOf,
  summarizeRoundProgress,
} from './liveChallengeResponses.mjs';
import { SCORE_ACCUMULATION } from './liveChallengeScoring.mjs';
import { DOES_NOT_EXIST_TARGET_ID, GRAPH_FEATURE, OFF_SCREEN_TARGET_ID, getGraphFeature } from './graphFeatureRegistry.mjs';
import { catalogSupportsFeature, graphFamilyLabel } from './graphFeatureCatalog.mjs';
import { POINTER_KIND, TAP_RESULT, clampTolerance, normalizePointerKind, resolveTap, targetDistance } from './graphFeatureHitTest.mjs';
import { SET_DIAGNOSIS_LABELS, diagnoseSet, drawingSet, drawingToPlain, normalizeDrawing, setFromPlain, setsEqual } from './numberLineSets.mjs';
import {
  RUSH_ATTEMPT_KIND,
  RUSH_AUTO_SKIP_MISSES,
  rushAutoSkipMisses,
  RUSH_COMPLETE_FLASH_MS,
  RUSH_LIMITS,
  RUSH_LOCKOUT,
  RUSH_PACING,
  RUSH_SIGN_FLIP,
  RUSH_SKIP_PAUSE_MS,
  RUSH_VERDICT,
  fairMissEnds,
  fairRevealMs,
  isSystemQuestion,
  rushLockoutMs,
  rushPressAnswer,
  rushQuestionWeight,
  secondTryPoints,
} from './graphFeatureRushRules.mjs';

// The shared rules, re-exported for the server and tests.
export {
  RUSH_ATTEMPT_KIND,
  RUSH_AUTO_SKIP_MISSES,
  RUSH_COMPLETE_FLASH_MS,
  RUSH_LIMITS,
  RUSH_LOCKOUT,
  RUSH_PACING,
  RUSH_SKIP_PAUSE_MS,
  RUSH_VERDICT,
  rushLockoutMs,
};

// A question's spec: all its targets to complete it, and its weight — the
// taps its answer takes (graphFeatureRushRules.rushQuestionWeight).
const TARGET_SPEC = (targetCount, weight = 1) => Object.freeze({ completionRule: COMPLETION_RULE.ALL_TARGETS, targetCount, weight });

const integerOr = (value, fallback) => {
  const numeric = Number(value);
  return Number.isInteger(numeric) ? numeric : fallback;
};

const finiteOr = (value, fallback = null) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
};

const round3 = (value) => Math.round(value * 1000) / 1000;

/* ------------------------------ round state ------------------------------ */

const roundReceiptsOf = (receipts, roundIndex) => Object.entries(receipts || {})
  .filter(([, receipt]) => isAttemptReceipt(receipt)
    && receiptKindOf(receipt) === RECEIPT_KIND.TARGET
    && integerOr(receipt.roundIndex, null) === roundIndex);

// What a question's first receipt recorded of it: its target count and weight.
const recordedSpecOf = (receipts, roundIndex, questionIndex) => {
  const first = roundReceiptsOf(receipts, roundIndex)
    .map(([, receipt]) => receipt)
    .filter((receipt) => integerOr(receipt.questionIndex, 0) === questionIndex)
    .sort((left, right) => integerOr(left.sequence, 0) - integerOr(right.sequence, 0))[0];
  return {
    targetCount: first ? Math.max(1, integerOr(first.targetCount, 1)) : 1,
    weight: first ? Math.max(1, integerOr(first.questionWeight, 1)) : 1,
  };
};

/** The progress of one of a student's questions, read from their receipts. */
export const rushQuestionProgress = ({ receipts, roundIndex, questionIndex, targetCount = null, weight = null }) => {
  const recorded = recordedSpecOf(receipts, roundIndex, questionIndex);
  return questionProgress({
    receipts,
    roundIndex,
    questionIndex,
    spec: TARGET_SPEC(targetCount ?? recorded.targetCount, weight ?? recorded.weight),
  });
};

/**
 * Where a student stands in a round. `cursor` is the question they are on:
 * the first that is neither completed nor skipped.
 */
export const rushRoundState = ({ receipts = {}, roundIndex, poolSize = 50 } = {}) => {
  const round = integerOr(roundIndex, -1);
  // Each attempted question's target count and weight — recorded on its
  // first receipt — in one pass. Called once per attempt in a batch, so it
  // stays linear.
  const targetCounts = new Map();
  const weights = new Map();
  roundReceiptsOf(receipts, round)
    .map(([, receipt]) => receipt)
    .sort((left, right) => integerOr(left.sequence, 0) - integerOr(right.sequence, 0))
    .forEach((receipt) => {
      const index = integerOr(receipt.questionIndex, 0);
      if (!targetCounts.has(index)) targetCounts.set(index, Math.max(1, integerOr(receipt.targetCount, 1)));
      if (!weights.has(index)) weights.set(index, Math.max(1, integerOr(receipt.questionWeight, 1)));
    });
  const specFor = (questionIndex) => ({ ...TARGET_SPEC(targetCounts.get(questionIndex) ?? 1, weights.get(questionIndex) ?? 1), questionIndex });
  let cursor = 0;
  let current = null;
  while (cursor < poolSize) {
    current = questionProgress({ receipts, roundIndex: round, questionIndex: cursor, spec: specFor(cursor) });
    if (!current.completed) break;
    cursor += 1;
  }
  // Only a question with attempts can count toward anything, and every one
  // of them sits at or below the highest index attempted.
  const attempted = targetCounts.size ? Math.max(...targetCounts.keys()) + 1 : 1;
  const specs = Array.from({ length: Math.max(1, Math.min(poolSize, attempted)) }, (_, questionIndex) => specFor(questionIndex));
  const summary = summarizeRoundProgress({ receipts, roundIndex: round, questionSpecs: specs });
  const skipped = summary.questions.filter((question) => question.completed && !question.completedCorrectly).length;
  return Object.freeze({
    roundIndex: round,
    cursor,
    exhausted: cursor >= poolSize,
    cursorTargetsFound: Object.freeze(cursor < poolSize && current ? [...current.targetsFound] : []),
    cursorAttempts: cursor < poolSize && current ? current.attempts : 0,
    questionsCorrect: summary.questionsCorrect,
    skipped,
    attempts: summary.attempts,
    hits: summary.correctAttempts,
    accuracy: summary.accuracy,
    // The round's points: each item's weight times the share of it done.
    scoreTotal: summary.scoreTotal,
  });
};

/* --------------------------------- pacing -------------------------------- */

/*
 * THE TIME A STUDENT'S DEVICE MUST HAVE TAKEN (SI08; RUSH_PACING).
 *
 * Read from the round's recorded attempts, in order, exactly as the device
 * paces input (src/platform/liveChallenge/rushSession.js): after a finished
 * graph the completion flash, after a skip — the student's, or the one the
 * server records with an eighth miss — the skip pause, after a miss the
 * cooldown for the misses in a row on that graph (none for the first), and
 * before the first answer on each new graph the moment it takes to see it.
 * `requiredMs` is the least time those attempts could have taken;
 * `pauseOwedMs` is what the device holds before its next input.
 */
const STARTING_PACE = Object.freeze({ requiredMs: 0, pauseOwedMs: 0, missesInARow: 0, questionIndex: null });

/** The least time before an attempt on `questionIndex` could come, after `pace`. */
const requiredBefore = (pace, questionIndex) => pace.requiredMs + pace.pauseOwedMs
  + (questionIndex === pace.questionIndex ? 0 : RUSH_PACING.firstLookMs);

const paceAfter = (pace, receipt) => {
  if (receipt?.automatic === true) {
    // The skip recorded with an eighth miss: the device shows the skip pause.
    return Object.freeze({ ...pace, pauseOwedMs: RUSH_SKIP_PAUSE_MS, missesInARow: 0 });
  }
  const questionIndex = integerOr(receipt?.questionIndex, 0);
  const requiredMs = requiredBefore(pace, questionIndex);
  // The miss that ended an item shows its answer: a wrong press for the item's own wait.
  if (globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ !== false && receipt?.revealed === true) return Object.freeze({ requiredMs, pauseOwedMs: Math.max(RUSH_SKIP_PAUSE_MS, finiteOr(receipt.waitMs, 0)), missesInARow: 0, questionIndex });
  if (receipt?.forfeit === true) return Object.freeze({ requiredMs, pauseOwedMs: RUSH_SKIP_PAUSE_MS, missesInARow: 0, questionIndex });
  if (receipt?.isCorrect === true) {
    return Object.freeze({ requiredMs, pauseOwedMs: receipt.completesQuestion === true ? RUSH_COMPLETE_FLASH_MS : 0, missesInARow: 0, questionIndex });
  }
  const missesInARow = (questionIndex === pace.questionIndex ? pace.missesInARow : 0) + 1;
  return Object.freeze({ requiredMs, pauseOwedMs: rushLockoutMs(missesInARow), missesInARow, questionIndex });
};

/** Where a student's pace stands in a round, from their recorded attempts. */
export const rushRoundPace = ({ receipts = {}, roundIndex } = {}) => roundReceiptsOf(receipts, integerOr(roundIndex, -1))
  .map(([, receipt]) => receipt)
  .sort((left, right) => integerOr(left.sequence, 0) - integerOr(right.sequence, 0))
  .reduce(paceAfter, STARTING_PACE);

/**
 * The round time (from GO) before which the student's device could not have
 * made its next attempt, on `questionIndex`. The server takes it from
 * `RUSH_PACING.slackMs` earlier than this.
 */
export const rushNextAttemptRequiredMs = ({ receipts = {}, roundIndex, questionIndex } = {}) => requiredBefore(
  rushRoundPace({ receipts, roundIndex }),
  integerOr(questionIndex, 0),
);

/* -------------------------------- attempts ------------------------------- */

// A device's attempt ids: a UUID, or anything else in the same alphabet. The
// alphabet keeps `~` free for the receipts the server records itself.
const ATTEMPT_ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;

/** The id of the skip the server records after a graph's last allowed miss. */
export const autoSkipAttemptId = (attemptId) => `${attemptId}~auto-skip`;

/** A client attempt, shape-checked. Returns null for anything malformed. */
export const normalizeRushAttempt = (raw = {}) => {
  const attemptId = String(raw?.attemptId || '').trim();
  if (!ATTEMPT_ID_PATTERN.test(attemptId)) return null;
  const questionIndex = integerOr(raw?.questionIndex, null);
  if (questionIndex === null || questionIndex < 0) return null;
  const kind = Object.values(RUSH_ATTEMPT_KIND).includes(raw?.kind) ? raw.kind : null;
  if (!kind) return null;
  const x = finiteOr(raw?.x);
  const y = finiteOr(raw?.y);
  if (kind === RUSH_ATTEMPT_KIND.TAP && (x === null || y === null)) return null;
  // A check carries the student's drawing, shape-checked: at most two dots on
  // the half grid, each once (numberLineSets.normalizeDrawing).
  const drawing = kind === RUSH_ATTEMPT_KIND.CHECK ? normalizeDrawing(raw?.drawing) : null;
  if (kind === RUSH_ATTEMPT_KIND.CHECK && !drawing) return null;
  return Object.freeze({
    attemptId,
    questionIndex,
    kind,
    x,
    y,
    tolerance: Object.freeze({ x: finiteOr(raw?.tolerance?.x), y: finiteOr(raw?.tolerance?.y) }),
    pointer: normalizePointerKind(raw?.pointer),
    clientElapsedMs: finiteOr(raw?.clientElapsedMs),
    ...(drawing ? { drawing } : {}),
  });
};

/*
 * WHERE A WRONG TAP LANDED (N42), for the teacher's report: the feature of
 * the same graph that the tap would have found had the question asked for
 * it — within the round's own tolerance of it, by the same distance the hit
 * test measures — such as the y-intercept tapped on a question that asked
 * for the zeros. The features are the graph's own, from the server's copy of
 * the question (graphFeatureGenerator.graphFeaturesFor); only those the
 * feature catalog asks of the graph's family are named (a cubic's turning
 * point is never "the maximum"), only those in view, and never the feature
 * that was asked. The nearest wins; where two coincide (a parabola's vertex
 * is also its minimum), the vertex is named, except that on a question
 * asking for one extreme the other one is — the slip worth knowing about.
 *
 * Recorded on the miss's receipt as `diagnosis` and nowhere else: it changes
 * no verdict, no points and no timing, the reply to the device never carries
 * it, and only the teacher's report reads it. Null when the tap reached no
 * other feature, or the question carries none (the device's copy, a
 * practice round, an inequality).
 */
const DIAGNOSIS_ORDER = Object.freeze([
  GRAPH_FEATURE.VERTEX,
  GRAPH_FEATURE.MAXIMUM,
  GRAPH_FEATURE.MINIMUM,
  GRAPH_FEATURE.Y_INTERCEPT,
  GRAPH_FEATURE.X_INTERCEPT,
  GRAPH_FEATURE.ASYMPTOTE,
]);
// A system of two lines (systemsRush.mjs) has its intercepts and its crossing,
// each asked of every system: the crossing first, where it is an intercept too.
const SYSTEM_DIAGNOSIS_ORDER = Object.freeze(['solution', GRAPH_FEATURE.Y_INTERCEPT, GRAPH_FEATURE.X_INTERCEPT]);
const OTHER_EXTREME = Object.freeze({ [GRAPH_FEATURE.MAXIMUM]: GRAPH_FEATURE.MINIMUM, [GRAPH_FEATURE.MINIMUM]: GRAPH_FEATURE.MAXIMUM });

const featureInView = (target, view) => {
  const inX = (x) => Number.isFinite(x) && x >= view.xMin && x <= view.xMax;
  const inY = (y) => Number.isFinite(y) && y >= view.yMin && y <= view.yMax;
  if (target?.geometry === 'line') return target.orientation === 'vertical' ? inX(Number(target.x)) : inY(Number(target.y));
  return inX(Number(target?.x)) && inY(Number(target?.y));
};

/** The other feature of the graph a wrong tap landed on, or null. */
export const rushTapDiagnosis = ({ question, tap = {}, tolerance = {} } = {}) => {
  const features = question?.graphFeatures;
  const asked = String(question?.feature || '');
  const view = question?.view;
  const x = finiteOr(tap.x);
  const y = finiteOr(tap.y);
  if (!features || typeof features !== 'object' || !asked || !view || x === null || y === null) return null;
  const limits = clampTolerance(tolerance, view);
  const system = isSystemQuestion(question);
  const other = OTHER_EXTREME[asked];
  let order = other ? [other, ...DIAGNOSIS_ORDER.filter((id) => id !== other)] : DIAGNOSIS_ORDER;
  if (system) order = SYSTEM_DIAGNOSIS_ORDER;
  let nearest = null;
  order.forEach((featureId) => {
    // A graph's family names the features asked of it; a system's are all asked.
    if (featureId === asked || (!system && !catalogSupportsFeature(question.family, featureId))) return;
    (Array.isArray(features[featureId]) ? features[featureId] : []).forEach((target) => {
      if (!featureInView(target, view)) return;
      const distance = targetDistance(target, { x, y }, limits);
      // Strictly nearer: at an equal distance the feature named first stays.
      if (distance !== null && distance <= 1 && (!nearest || distance < nearest.distance)) nearest = { featureId, distance };
    });
  });
  return nearest ? nearest.featureId : null;
};

/** The verdict a recorded receipt stands for (a replayed attempt reports it again). */
export const verdictOfReceipt = (receipt = {}) => {
  if (globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ !== false && receipt.revealed === true) return RUSH_VERDICT.MISS;
  if (receipt.forfeit === true) return RUSH_VERDICT.SKIPPED;
  return receipt.isCorrect === true ? RUSH_VERDICT.HIT : RUSH_VERDICT.MISS;
};

const verdictRow = (attempt, verdict, extra = {}) => Object.freeze({
  attemptId: attempt?.attemptId ?? null,
  questionIndex: attempt?.questionIndex ?? null,
  verdict,
  targetId: null,
  completesQuestion: false,
  ...extra,
});

/**
 * Grade a batch of attempts against the student's regenerated questions and
 * produce the receipts to write. Pure: the submit transaction calls it with
 * the player exactly as it read them, and writes what it returns.
 *
 * @param {object}   input
 * @param {object}   input.player            private player record
 * @param {number}   input.roundIndex
 * @param {number}   input.roundVersion
 * @param {Array}    input.attempts          raw attempts, in the order made
 * @param {Function} input.questionFor       (questionIndex) => issued question
 * @param {number}   input.arrivedAtMs       server arrival time of the request
 * @param {number}   input.arrivalElapsedMs  server-observed elapsed round time
 * @param {number}   input.roundDurationMs
 * @param {object}   input.strategy          the room's scoring strategy
 * @param {number}   input.poolSize
 */
export const applyRushAttempts = ({
  player = {},
  roundIndex,
  roundVersion = 0,
  attempts = [],
  questionFor,
  arrivedAtMs = 0,
  arrivalElapsedMs = 0,
  roundDurationMs = 60_000,
  strategy,
  poolSize = 50,
} = {}) => {
  const round = integerOr(roundIndex, -1);
  const receipts = { ...player.submissionReceipts };
  let sequence = Math.max(0, integerOr(player.attemptSequence, 0));
  const lastElapsed = roundReceiptsOf(receipts, round)
    .reduce((latest, [, receipt]) => Math.max(latest, finiteOr(receipt.elapsedMs, 0)), 0);
  let elapsedFloor = lastElapsed;
  const ceiling = Math.max(0, Math.min(finiteOr(arrivalElapsedMs, 0), finiteOr(roundDurationMs, 0)));
  const questionCache = new Map();
  const questionOf = (index) => {
    if (!questionCache.has(index)) questionCache.set(index, (typeof questionFor === 'function' ? questionFor(index) : null) || null);
    return questionCache.get(index);
  };
  let roundRecorded = roundReceiptsOf(receipts, round).length;
  let matchRecorded = Object.values(receipts).filter((receipt) => isAttemptReceipt(receipt) && receiptKindOf(receipt) === RECEIPT_KIND.TARGET).length;
  // The time the student's recorded attempts must have taken, against the
  // round's elapsed time on the server's clock when this request arrived.
  let pace = rushRoundPace({ receipts, roundIndex: round });
  const paceBudgetMs = Math.max(0, finiteOr(arrivalElapsedMs, 0)) + RUSH_PACING.slackMs;
  let paceRefused = 0;
  const verdicts = [];
  let recorded = 0;
  let completed = 0;

  (Array.isArray(attempts) ? attempts : []).slice(0, RUSH_LIMITS.batch).forEach((raw) => {
    const attempt = normalizeRushAttempt(raw);
    if (!attempt) {
      verdicts.push(verdictRow({ attemptId: raw?.attemptId ? String(raw.attemptId).slice(0, 100) : null }, RUSH_VERDICT.INVALID));
      return;
    }
    const prior = receipts[attempt.attemptId];
    if (prior) {
      verdicts.push(verdictRow(attempt, verdictOfReceipt(prior), {
        replay: true,
        targetId: prior.isCorrect === true ? prior.targetId ?? null : null,
        completesQuestion: prior.completesQuestion === true,
        ...(receipts[autoSkipAttemptId(attempt.attemptId)] || (globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ !== false && prior.revealed === true) ? { autoSkipped: true } : {}),
      }));
      return;
    }
    if (attempt.questionIndex >= poolSize) {
      verdicts.push(verdictRow(attempt, RUSH_VERDICT.INVALID));
      return;
    }
    const state = rushRoundState({ receipts, roundIndex: round, poolSize });
    if (attempt.questionIndex < state.cursor) {
      verdicts.push(verdictRow(attempt, RUSH_VERDICT.RESOLVED));
      return;
    }
    if (attempt.questionIndex > state.cursor) {
      verdicts.push(verdictRow(attempt, RUSH_VERDICT.OUT_OF_ORDER));
      return;
    }
    if (state.cursorAttempts >= RUSH_LIMITS.perQuestion || roundRecorded >= RUSH_LIMITS.perRound || matchRecorded >= RUSH_LIMITS.perMatch) {
      verdicts.push(verdictRow(attempt, RUSH_VERDICT.LIMIT));
      return;
    }
    const question = questionOf(attempt.questionIndex);
    if (!question) {
      verdicts.push(verdictRow(attempt, RUSH_VERDICT.INVALID));
      return;
    }
    // Sooner than the student's own device could have taken it — a script
    // skipping the flash, the skip pause or the cooldown (SI08). Not
    // recorded: no credit, no penalty; the device resynchronizes.
    if (requiredBefore(pace, attempt.questionIndex) > paceBudgetMs) {
      verdicts.push(verdictRow(attempt, RUSH_VERDICT.TOO_FAST));
      paceRefused += 1;
      return;
    }
    const targetCount = Math.max(1, integerOr(question.targetCount, 1));
    // The server's own copy says what the item is worth, never the device.
    const weight = Math.max(1, integerOr(question.weight, rushQuestionWeight(question)));
    const found = [...state.cursorTargetsFound];

    let targetId;
    let isCorrect = false;
    let forfeit = false;
    let diagnosis = null;
    if (attempt.kind === RUSH_ATTEMPT_KIND.CHECK) {
      // A domain, a range or an inequality's solutions: the set the drawing
      // means against the answer, exactly. A drawing that names no set, or a
      // check on a question that asks for none (an inequality with no
      // solution), is a miss like any other.
      const target = question.targets.find((entry) => entry?.geometry === 'set');
      const drawn = drawingSet(attempt.drawing);
      const answer = target ? setFromPlain(target.set) : null;
      isCorrect = Boolean(drawn && answer && setsEqual(drawn, answer));
      targetId = isCorrect ? target.id : 'miss';
      if (!isCorrect && drawn && answer) {
        // A question may name the set one known slip draws (`flipSet`: the
        // sign left unflipped after dividing by a negative).
        const slip = question.flipSet ? setFromPlain(question.flipSet) : null;
        diagnosis = slip && setsEqual(drawn, slip) ? RUSH_SIGN_FLIP : diagnoseSet(drawn, answer).kind;
      }
    } else if (attempt.kind === RUSH_ATTEMPT_KIND.SKIP) {
      targetId = 'skip';
      forfeit = true;
    } else if (attempt.kind === RUSH_ATTEMPT_KIND.DOES_NOT_EXIST) {
      targetId = DOES_NOT_EXIST_TARGET_ID;
      // Right only where there is nothing to find: a feature past the edge of
      // the view exists, and a system that is one line twice, or whose one
      // solution its graph cannot show, has a press of its own
      // (graphFeatureRushRules.rushPressAnswer).
      isCorrect = rushPressAnswer(question) === RUSH_ATTEMPT_KIND.DOES_NOT_EXIST;
    } else if (attempt.kind === RUSH_ATTEMPT_KIND.OFF_SCREEN) {
      targetId = OFF_SCREEN_TARGET_ID;
      isCorrect = question.offScreen === true;
    } else if (attempt.kind === RUSH_ATTEMPT_KIND.INFINITELY_MANY || attempt.kind === RUSH_ATTEMPT_KIND.CANNOT_DETERMINE) {
      // A system's "Infinitely Many" or "Can't Be Determined": right exactly
      // where the question names that press, a miss everywhere else (a graph
      // and an inequality never name one).
      targetId = attempt.kind;
      isCorrect = rushPressAnswer(question) === attempt.kind;
    } else {
      const tap = resolveTap({
        targets: question.targets,
        found,
        tap: { x: attempt.x, y: attempt.y },
        tolerance: attempt.tolerance,
        view: question.view,
      });
      if (tap.result === TAP_RESULT.ALREADY_FOUND) {
        verdicts.push(verdictRow(attempt, RUSH_VERDICT.ALREADY_FOUND, { targetId: tap.targetId }));
        return;
      }
      isCorrect = tap.result === TAP_RESULT.HIT;
      targetId = isCorrect ? tap.targetId : 'miss';
      // The verdict is decided; a miss is told, for the teacher alone, which
      // other feature of the graph it landed on (rushTapDiagnosis).
      if (!isCorrect) diagnosis = rushTapDiagnosis({ question, tap: { x: attempt.x, y: attempt.y }, tolerance: attempt.tolerance });
    }

    // The engine's own attempt rule has the last word (completed question,
    // duplicate target), so the rush cannot drift from the contract.
    const plan = planAttempt({
      receipts,
      roundIndex: round,
      questionIndex: attempt.questionIndex,
      spec: TARGET_SPEC(targetCount, weight),
      attemptId: attempt.attemptId,
      targetId,
    });
    if (plan.decision !== ATTEMPT_DECISION.ACCEPT) {
      verdicts.push(verdictRow(attempt, RUSH_VERDICT.RESOLVED));
      return;
    }

    const completesQuestion = isCorrect && found.length + 1 >= targetCount;
    const claimed = finiteOr(attempt.clientElapsedMs, ceiling);
    // Server-observed bounds: never after arrival, never before the previous
    // attempt, never earlier than the claim window allows.
    const elapsedMs = Math.round(Math.min(ceiling, Math.max(elapsedFloor, ceiling - RUSH_LIMITS.claimWindowMs, claimed)));
    elapsedFloor = elapsedMs;
    // A correct answer earns its share of the item: a point a target found
    // (the weight of a tapped feature is its target count), the whole weight
    // for a checked set, "Does Not Exist" or "Off screen".
    const fullPoints = isCorrect ? Math.round((weight * (found.length + 1)) / targetCount) - Math.round((weight * found.length) / targetCount) : 0;
    // In a room where guessing does not pay (liveChallengeFairGuessing.mjs), an
    // answer after a miss on this item earns half, and the miss that uses the
    // last try ends the item in its own receipt.
    const fair = globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ !== false && Boolean(question.guessRule);
    const points = fair && state.cursorAttempts > found.length ? secondTryPoints(fullPoints) : fullPoints;
    const endsItem = fair && !isCorrect && !forfeit && fairMissEnds(question, state.cursorAttempts - found.length + 1, attempt.kind);
    const score = strategy?.scoreTargetAttempt
      ? strategy.scoreTargetAttempt({ completesQuestion, isCorrect, points })
      : { pointsAwarded: points };
    const record = (receiptId, fields) => {
      sequence += 1;
      receipts[receiptId] = {
        receiptKind: RECEIPT_KIND.TARGET,
        submissionId: receiptId,
        roundIndex: round,
        roundVersion: integerOr(roundVersion, 0),
        questionIndex: attempt.questionIndex,
        targetCount,
        // What the item is worth (the engine reads it back for the round's points).
        questionWeight: weight,
        // What was asked, for the teacher's report.
        feature: question.feature,
        family: question.family,
        tier: question.tier,
        ...fields,
        sequence,
        arrivedAtMs: finiteOr(arrivedAtMs, 0),
        elapsedMs,
        serverConfirmed: true,
      };
      recorded += 1;
      roundRecorded += 1;
      matchRecorded += 1;
    };
    record(attempt.attemptId, {
      attemptKind: attempt.kind,
      targetId,
      isCorrect,
      ...(forfeit || endsItem ? { forfeit: true } : {}),
      ...(endsItem ? { revealed: true, waitMs: fairRevealMs(question, attempt.kind) } : {}),
      ...(fair ? { guessRule: question.guessRule } : {}),
      completesQuestion,
      // Where a tap landed, for analysing what students mistake for a feature.
      ...(attempt.kind === RUSH_ATTEMPT_KIND.TAP ? { x: round3(attempt.x), y: round3(attempt.y), pointer: attempt.pointer } : {}),
      // What a checked set looked like, and what was off about a wrong one;
      // on a wrong tap, the other feature it landed on (the report counts
      // the diagnoses).
      ...(attempt.kind === RUSH_ATTEMPT_KIND.CHECK ? { drawing: drawingToPlain(attempt.drawing) } : {}),
      ...(diagnosis ? { diagnosis } : {}),
      pointsAwarded: Math.max(0, Math.round(Number(score?.pointsAwarded) || 0)),
    });
    pace = paceAfter(pace, receipts[attempt.attemptId]);
    if (completesQuestion) completed += 1;

    // THE LAST ALLOWED MISS SKIPS THE GRAPH, decided here and not only on the
    // device: the rule holds for a device that never sends the skip, and a
    // student who refreshes after that miss resumes on the next graph.
    let autoSkipped = endsItem;
    if (!isCorrect && !forfeit) {
      const progress = rushQuestionProgress({ receipts, roundIndex: round, questionIndex: attempt.questionIndex, targetCount, weight });
      // Three wrong checks of a set (a domain, a range, an interval), eight misses on a tap question.
      if (!progress.completed && progress.incorrectAttempts >= rushAutoSkipMisses(question)) {
        record(autoSkipAttemptId(attempt.attemptId), {
          attemptKind: RUSH_ATTEMPT_KIND.SKIP,
          automatic: true,
          targetId: 'skip',
          isCorrect: false,
          forfeit: true,
          completesQuestion: false,
          pointsAwarded: 0,
        });
        pace = paceAfter(pace, receipts[autoSkipAttemptId(attempt.attemptId)]);
        autoSkipped = true;
      }
    }
    verdicts.push(verdictRow(attempt, forfeit ? RUSH_VERDICT.SKIPPED : (isCorrect ? RUSH_VERDICT.HIT : RUSH_VERDICT.MISS), {
      targetId: isCorrect ? targetId : null,
      completesQuestion,
      ...(autoSkipped ? { autoSkipped: true } : {}),
    }));
  });

  const state = rushRoundState({ receipts, roundIndex: round, poolSize });
  return Object.freeze({
    receipts,
    verdicts: Object.freeze(verdicts),
    recorded,
    completed,
    paceRefused,
    attemptSequence: sequence,
    state,
    totals: rushPlayerTotals({ player, receipts, strategy }),
  });
};

/**
 * The player-level numbers a batch of receipts implies: the match score, the
 * raw work total, questions completed, rounds taken part in and accuracy.
 */
export const rushPlayerTotals = ({ player = {}, receipts = {}, strategy } = {}) => {
  const attempts = Object.values(receipts).filter((receipt) => isAttemptReceipt(receipt) && receiptKindOf(receipt) === RECEIPT_KIND.TARGET);
  const rawScore = authoritativeReceiptTotal(receipts);
  const perRound = strategy?.accumulation === SCORE_ACCUMULATION.PER_ROUND;
  const rounds = [...new Set(attempts.map((receipt) => integerOr(receipt.roundIndex, -1)).filter((round) => round >= 0))].sort((a, b) => a - b);
  const hits = attempts.filter((receipt) => receipt.isCorrect === true && receipt.forfeit !== true).length;
  return Object.freeze({
    rawScore,
    // A placement strategy's score changes only when a round closes.
    score: perRound ? Math.max(0, Math.round(Number(player.score) || 0)) : rawScore,
    correctCount: attempts.filter((receipt) => receipt.completesQuestion === true && receipt.isCorrect === true).length,
    roundsAnswered: rounds.length,
    answeredRounds: rounds,
    targetAttempts: attempts.length,
    targetHits: hits,
    matchAccuracy: attempts.length ? hits / attempts.length : null,
  });
};

/* --------------------------------- device -------------------------------- */

export { POINTER_KIND };

/* --------------------------------- report -------------------------------- */

const percent = (numerator, denominator) => (denominator > 0 ? Math.round((numerator / denominator) * 100) : null);

const breakdown = (rows, labelOf) => Object.entries(rows || {})
  .map(([key, value]) => ({
    key,
    label: labelOf(key),
    questions: value.questions,
    completed: value.completed,
    attempts: value.attempts,
    hits: value.hits,
    completionPercent: percent(value.completed, value.questions),
    accuracyPercent: percent(value.hits, value.attempts),
  }))
  // Hardest first: what the class completed least often, then least accurately.
  .sort((left, right) => (left.completionPercent ?? 101) - (right.completionPercent ?? 101)
    || (left.accuracyPercent ?? 101) - (right.accuracyPercent ?? 101)
    || (left.key < right.key ? -1 : 1));

const mergeBuckets = (target, source) => {
  Object.entries(source || {}).forEach(([key, value]) => {
    const entry = target[key] || { questions: 0, completed: 0, attempts: 0, hits: 0 };
    entry.questions += value.questions || 0;
    entry.completed += value.completed || 0;
    entry.attempts += value.attempts || 0;
    entry.hits += value.hits || 0;
    target[key] = entry;
  });
};

/*
 * WHERE WRONG TAPS LANDED, in a teacher's words (N42): "Tapped the
 * y-intercept when asked for zeros (x-intercepts)". One phrase for each
 * feature a student taps (a point or a line), as tapped and as asked; a
 * feature added to the registry needs both (a test holds it).
 */
export const WRONG_TAP_WORDS = Object.freeze({
  tapped: Object.freeze({
    [GRAPH_FEATURE.X_INTERCEPT]: 'a zero (x-intercept)',
    [GRAPH_FEATURE.Y_INTERCEPT]: 'the y-intercept',
    [GRAPH_FEATURE.VERTEX]: 'the vertex',
    [GRAPH_FEATURE.MAXIMUM]: 'the maximum',
    [GRAPH_FEATURE.MINIMUM]: 'the minimum',
    [GRAPH_FEATURE.ASYMPTOTE]: 'an asymptote',
  }),
  asked: Object.freeze({
    [GRAPH_FEATURE.X_INTERCEPT]: 'zeros (x-intercepts)',
    [GRAPH_FEATURE.Y_INTERCEPT]: 'the y-intercept',
    [GRAPH_FEATURE.VERTEX]: 'the vertex',
    [GRAPH_FEATURE.MAXIMUM]: 'the maximum',
    [GRAPH_FEATURE.MINIMUM]: 'the minimum',
    [GRAPH_FEATURE.ASYMPTOTE]: 'asymptotes',
  }),
});

/** "Tapped the y-intercept when asked for zeros (x-intercepts)". */
export const wrongTapLabel = (asked, tapped) => `Tapped ${WRONG_TAP_WORDS.tapped[tapped] || getGraphFeature(tapped)?.shortLabel || tapped} when asked for ${WRONG_TAP_WORDS.asked[asked] || getGraphFeature(asked)?.shortLabel || asked}`;

// How the report names its rows: Graph Feature Rush's features and families,
// the number-line diagnoses of wrong checks, and where wrong taps landed.
// Inequality Graphing Rush passes its own (inequalityRush.INEQUALITY_REPORT_LABELS).
const GRAPH_REPORT_LABELS = Object.freeze({
  featureLabel: (key) => getGraphFeature(key)?.shortLabel || key,
  familyLabel: (key) => graphFamilyLabel(key) || key,
  mistakeLabel: (key) => SET_DIAGNOSIS_LABELS[key] || key,
  wrongTapLabel,
});

/**
 * The teacher's after-game breakdown, from the match result's standings
 * (each carries its questionSetSummary). Never a verdict on a student: counts
 * and percentages only. `labels` names the rows (GRAPH_REPORT_LABELS).
 */
export const buildRushReport = (matchResult = {}, labels = GRAPH_REPORT_LABELS) => {
  const { featureLabel, familyLabel, mistakeLabel, wrongTapLabel: tapLabel } = { ...GRAPH_REPORT_LABELS, ...labels };
  const standings = Array.isArray(matchResult.standings) ? matchResult.standings : [];
  const totals = {
    questions: 0,
    completed: 0,
    skipped: 0,
    attempts: 0,
    hits: 0,
    dnePresses: 0,
    dneCorrect: 0,
    offScreenPresses: 0,
    offScreenCorrect: 0,
    infinitePresses: 0,
    infiniteCorrect: 0,
    undeterminedPresses: 0,
    undeterminedCorrect: 0,
  };
  const byFeature = {};
  const byFamily = {};
  const mistakes = {};
  const wrongTaps = new Map();
  const players = standings.map((standing) => {
    const summary = standing.questionSetSummary || {};
    Object.keys(totals).forEach((key) => { totals[key] += Number(summary[key]) || 0; });
    mergeBuckets(byFeature, summary.byFeature);
    mergeBuckets(byFamily, summary.byFamily);
    // What wrong checks got wrong (a domain, a range, an inequality), counted.
    Object.entries(summary.mistakes || {}).forEach(([key, count]) => { mistakes[key] = (mistakes[key] || 0) + (Number(count) || 0); });
    // Where wrong taps landed (N42), by what was asked and what was tapped,
    // across the class. A match result from before it has none.
    Object.entries(summary.wrongTaps || {}).forEach(([asked, tapped]) => {
      Object.entries(tapped && typeof tapped === 'object' ? tapped : {}).forEach(([feature, count]) => {
        const key = `${asked}:${feature}`;
        const row = wrongTaps.get(key) || { key, asked, tapped: feature, count: 0 };
        row.count += Number(count) || 0;
        wrongTaps.set(key, row);
      });
    });
    return {
      studentId: standing.studentId || null,
      alias: String(standing.alias || 'Player'),
      joined: standing.joined === true,
      rank: standing.rank ?? null,
      score: Number(standing.score) || 0,
      graphsCompleted: Number(summary.completed) || 0,
      skipped: Number(summary.skipped) || 0,
      attempts: Number(summary.attempts) || 0,
      accuracyPercent: percent(Number(summary.hits) || 0, Number(summary.attempts) || 0),
    };
  });
  return Object.freeze({
    graphsCompleted: totals.completed,
    graphsAttempted: totals.questions,
    skipped: totals.skipped,
    attempts: totals.attempts,
    accuracyPercent: percent(totals.hits, totals.attempts),
    doesNotExist: { presses: totals.dnePresses, correct: totals.dneCorrect, accuracyPercent: percent(totals.dneCorrect, totals.dnePresses) },
    // "Off screen" presses, beside "Does Not Exist": the feature exists past
    // the edge of the view. None in a game without off-screen features, or in
    // a match result written before they were counted.
    offScreen: { presses: totals.offScreenPresses, correct: totals.offScreenCorrect, accuracyPercent: percent(totals.offScreenCorrect, totals.offScreenPresses) },
    // A system's own presses (systemsRush.mjs), beside them: "Infinitely Many"
    // and "Can't Be Determined". None in any other game.
    infinitelyMany: { presses: totals.infinitePresses, correct: totals.infiniteCorrect, accuracyPercent: percent(totals.infiniteCorrect, totals.infinitePresses) },
    cannotDetermine: { presses: totals.undeterminedPresses, correct: totals.undeterminedCorrect, accuracyPercent: percent(totals.undeterminedCorrect, totals.undeterminedPresses) },
    byFeature: breakdown(byFeature, featureLabel),
    byFamily: breakdown(byFamily, familyLabel),
    // Most common first.
    mistakes: Object.entries(mistakes)
      .filter(([, count]) => count > 0)
      .map(([key, count]) => ({ key, label: mistakeLabel(key), count }))
      .sort((left, right) => right.count - left.count || (left.key < right.key ? -1 : 1)),
    // Beside them, where wrong taps landed: "Tapped the y-intercept when
    // asked for zeros (x-intercepts)", most common first. Class counts only.
    wrongTaps: [...wrongTaps.values()]
      .filter((row) => row.count > 0)
      .map((row) => ({ ...row, label: tapLabel(row.asked, row.tapped) }))
      .sort((left, right) => right.count - left.count || (left.key < right.key ? -1 : 1)),
    players,
  });
};

/** The configured round seconds a room plays, for its round openings. */
export const rushRoundSeconds = (room = {}, limits) => {
  const seconds = Math.round(Number(room.roundSeconds) || limits.defaultSeconds);
  return Math.max(limits.minSeconds, Math.min(limits.maxSeconds, seconds));
};

/** Round-clamped tolerance as the server applies it (exported for the device). */
export { clampTolerance };
