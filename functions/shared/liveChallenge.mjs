import { challengeSpeedTier } from './liveChallengeParity.mjs';
import { scaleLegacySpeedPoints } from './liveChallengeExperience.mjs';
import { SESSION_STATUS } from './liveChallengeLifecycle.mjs';
import { RANK_DIRECTION, rankEntries } from './liveChallengeRanking.mjs';
import { roundReadyToClose, timestampToMillis } from './liveChallengeTimer.mjs';

// Pure Live Challenge rules shared by Cloud Functions and tests.
//
// The game is deliberately accuracy-first. A correct answer is worth 1000
// points; speed can add at most 100 and a streak can add at most another 100.
// That means a fast guess can never outweigh actually knowing one more problem.
//
// This file holds the rules of the classic accuracy-first game. The engine
// contracts every mode shares live beside it: liveChallengeLifecycle.mjs
// (states and commands), liveChallengeTimer.mjs, liveChallengeRanking.mjs,
// liveChallengeScoring.mjs, liveChallengeResponses.mjs, liveChallengeModes.mjs
// and liveChallengeResults.mjs. See docs/architecture/live-challenge-engine.md.

// The session status vocabulary. One definition, owned by the lifecycle.
export const LIVE_CHALLENGE_STATUS = SESSION_STATUS;

export const DEFAULT_ROUND_COUNT = 10;
export const MIN_ROUND_COUNT = 3;
export const MAX_ROUND_COUNT = 20;
export const DEFAULT_ROUND_SECONDS = 45;
export const MIN_ROUND_SECONDS = 15;
export const MAX_ROUND_SECONDS = 120;
export const ROUND_CLOSING_THRESHOLD_OPTIONS = Object.freeze([null, 60, 70, 80, 90, 100]);
export const DEFAULT_ROUND_CLOSING_THRESHOLD = 70;
export const ROUND_CLOSING_SECONDS = 5;
export const CHALLENGE_TIMING_MODES = Object.freeze(['timed', 'pace']);

export const normalizeRoundClosingThreshold = (value) => {
  if (value === null || value === false || String(value).toLowerCase() === 'off') return null;
  const numeric = Math.round(Number(value));
  return ROUND_CLOSING_THRESHOLD_OPTIONS.includes(numeric) ? numeric : DEFAULT_ROUND_CLOSING_THRESHOLD;
};

export const normalizeChallengeTimingMode = (value) => (
  CHALLENGE_TIMING_MODES.includes(String(value)) ? String(value) : 'timed'
);

export const roundClosingDecision = ({ joinedCount = 0, answeredCount = 0, threshold = DEFAULT_ROUND_CLOSING_THRESHOLD } = {}) => {
  const normalized = normalizeRoundClosingThreshold(threshold);
  const joined = Math.max(0, Math.floor(Number(joinedCount) || 0));
  const answered = Math.max(0, Math.floor(Number(answeredCount) || 0));
  const thresholdCount = normalized == null || !joined ? null : Math.ceil(joined * normalized / 100);
  return {
    shouldClose: thresholdCount != null && answered >= thresholdCount,
    threshold: normalized,
    thresholdCount,
    joinedCount: joined,
    answeredCount: answered,
  };
};

/*
 * WHETHER AN ANSWER COULD BE THE ONE THAT STARTS THE CLOSING COUNTDOWN — and so
 * whether the server should count the class at all. Not when the room's
 * threshold is off, not once the round is already closing, and not when its
 * deadline is already inside the closing window (compressing could not bring
 * it closer). Every answer used to count the class and then open a
 * transaction on the ROOM document — the one document every other answer in
 * flight also reads — so a class answering together waited seconds for its
 * "Correct!" (20 answers at once: 2.4-3.9 s with the threshold on, 0.3 s off).
 * `room` is the room as the answer's own transaction read it. Same threshold
 * normalization as roundClosingDecision, so a legacy room keeps its default.
 */
export const roundCompressionMayApply = (room = {}, nowMs = Date.now()) => {
  if (!room || normalizeRoundClosingThreshold(room.roundClosingThreshold) === null) return false;
  if (room.closingStartedAt) return false;
  if (normalizeChallengeTimingMode(room.timingMode) === 'pace') return true;
  const endsAtMs = timestampToMillis(room.endsAt) ?? timestampToMillis(room.roundEndsAt);
  return Boolean(endsAtMs) && endsAtMs > Number(nowMs) + ROUND_CLOSING_SECONDS * 1000;
};

// The teacher's selection is a baseline. The secure authored question decides
// the actual duration, so a literal/absolute-value race is not forced into the
// same window as a one-step foundation question.
export const complexityAdjustedRoundSeconds = ({ baselineSeconds = DEFAULT_ROUND_SECONDS, question = {} } = {}) => {
  const baseline = normalizeRoundSeconds(baselineSeconds);
  const depth = Math.max(1, Math.floor(Number(question?.solutionDepth || question?.expectedProductiveStepCount) || 1));
  const family = String(question?.challengeFamily || question?.pathToolId || '').toLowerCase();
  const difficulty = String(question?.difficultyBand || question?.difficulty || '').toLowerCase();
  let reference = depth <= 1 ? 25 : depth === 2 ? 35 : depth === 3 ? 45 : 55 + Math.min(15, (depth - 4) * 5);
  if (/literal|absolute/.test(family)) reference = Math.max(reference, 55);
  if (/advanced|challenge/.test(difficulty)) reference += 5;
  return normalizeRoundSeconds(Math.round(reference * (baseline / DEFAULT_ROUND_SECONDS)));
};

/*
 * PERSEVERANCE POINTS.
 *
 * Every bonus in the original scoring was gated on being fully correct: speed
 * only pays on a correct answer, and a streak only exists while you keep
 * getting them right. So the student having the hardest time could not reach a
 * single bonus in the game, and a student who missed four in a row scored
 * identically whether they fought each one or typed anything to make it stop.
 *
 * These two rules put points on the behaviour of not giving up.
 */

// Paid for a correct answer immediately after a miss. Deliberately larger than
// the streak bonus: recovering is the harder thing and the design should say
// so. It cannot be farmed — missing on purpose costs a 1000-point base to win
// 150 back, which is a bad trade in every direction.
export const COMEBACK_BONUS = 150;

// A replayed question is worth most of its points to the student who missed it
// the first time...
export const SECOND_CHANCE_RECOVERY_SHARE = 0.75;
// ...and a little to the student who already had it right, so the round is not
// dead time for them. The shares are chosen so first-time-correct still outranks
// missed-then-recovered on the same question (1000 + 250 against 0 + 750): the
// leaderboard keeps meaning what it means, and the recovery is still worth
// fighting for.
export const SECOND_CHANCE_CONFIRM_SHARE = 0.25;

// Enough to matter, few enough that the game still ends.
export const MAX_SECOND_CHANCE_ROUNDS = 3;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const normalizeRoundCount = (value) => clamp(
  Math.round(Number(value) || DEFAULT_ROUND_COUNT),
  MIN_ROUND_COUNT,
  MAX_ROUND_COUNT,
);

export const normalizeRoundSeconds = (value) => clamp(
  Math.round(Number(value) || DEFAULT_ROUND_SECONDS),
  MIN_ROUND_SECONDS,
  MAX_ROUND_SECONDS,
);

/**
 * The length of the round that is open, for scoring its speed: the seconds it
 * was opened with (activeRoundSeconds, written only by the server). A round
 * whose clock came from its question may run past MAX_ROUND_SECONDS, which
 * bounds the teacher's setting, so its own length is never cut to it.
 */
export const openedRoundSeconds = (room = {}) => {
  const opened = Math.round(Number(room?.activeRoundSeconds));
  return opened > MAX_ROUND_SECONDS && Number.isFinite(opened)
    ? opened
    : normalizeRoundSeconds(room?.activeRoundSeconds || room?.roundSeconds);
};

export const canonicalChallengeStandard = (value) => {
  const raw = String(value || '').trim();
  if (!raw || raw.toLowerCase() === 'mixed') return 'mixed';
  return raw.replace(/^texas:/i, '').toUpperCase().replace(/\s+/g, '');
};

const ADJECTIVES = Object.freeze([
  'Vector', 'Prime', 'Rapid', 'Clever', 'Delta', 'Bright', 'Nimble', 'Logic',
  'Sigma', 'Graph', 'Algebra', 'Cosmic', 'Golden', 'Silver', 'Turbo', 'Nova',
]);
const NOUNS = Object.freeze([
  'Falcon', 'Fox', 'Owl', 'Panther', 'Wolf', 'Eagle', 'Comet', 'Rocket',
  'Solver', 'Ranger', 'Pilot', 'Tiger', 'Hawk', 'Dragon', 'Orbit', 'Vertex',
]);

export const challengeAlias = (index = 0, seed = 0) => {
  const safeIndex = Math.max(0, Math.floor(Number(index) || 0));
  const safeSeed = Math.abs(Math.floor(Number(seed) || 0));
  const adjective = ADJECTIVES[(safeIndex + safeSeed) % ADJECTIVES.length];
  const noun = NOUNS[(safeIndex * 3 + safeSeed) % NOUNS.length];
  const number = ((safeIndex + safeSeed) % 89) + 11;
  return `${adjective} ${noun} ${number}`;
};

/**
 * Accuracy-first round scoring.
 *
 * gradeScore is the server grader's 0..1 score, so multipart tools can earn
 * partial credit without pretending the whole response was correct. Speed and
 * streak bonuses are reserved for fully correct work.
 *
 * A SECOND-CHANCE ROUND IS SCORED AS A DIFFERENT KIND OF ROUND. It pays no
 * speed bonus, because a replay exists to be learned from rather than raced,
 * and it leaves the streak untouched in both directions — a bonus round should
 * neither rescue a broken streak nor break an intact one. What it pays instead
 * is recovery: most of the question's value to whoever missed it first time.
 */
export const scoreChallengeRound = ({
  gradeScore = 0,
  isCorrect = false,
  remainingMs = 0,
  totalMs = DEFAULT_ROUND_SECONDS * 1000,
  previousStreak = 0,
  previousRoundMissed = false,
  secondChance = false,
  missedOriginally = false,
  elapsedMs = null,
} = {}) => {
  const ratio = clamp(Number(gradeScore) || 0, 0, 1);
  const safeTotal = Math.max(1, Number(totalMs) || 1);
  const speedTier = challengeSpeedTier(
    elapsedMs == null ? safeTotal - Math.max(0, Number(remainingMs) || 0) : elapsedMs,
    safeTotal,
  );
  const remainingRatio = speedTier.multiplier;
  const carriedStreak = Math.max(0, Math.floor(Number(previousStreak) || 0));

  if (secondChance) {
    const share = missedOriginally ? SECOND_CHANCE_RECOVERY_SHARE : SECOND_CHANCE_CONFIRM_SHARE;
    const recoveryPoints = isCorrect ? Math.round(1000 * ratio * share) : 0;
    return {
      basePoints: 0,
      speedBonus: 0,
      streakBonus: 0,
      comebackBonus: 0,
      recoveryPoints,
      pointsAwarded: recoveryPoints,
      newStreak: carriedStreak,
      secondChance: true,
      speedTier: 'none',
    };
  }

  const basePoints = Math.round(1000 * ratio);
  const speedBonus = isCorrect ? Math.round(100 * remainingRatio) : 0;
  const newStreak = isCorrect ? carriedStreak + 1 : 0;
  const streakBonus = isCorrect ? Math.min(100, Math.max(0, newStreak - 1) * 25) : 0;
  const comebackBonus = isCorrect && previousRoundMissed === true ? COMEBACK_BONUS : 0;
  return {
    basePoints,
    speedBonus,
    streakBonus,
    comebackBonus,
    recoveryPoints: 0,
    pointsAwarded: basePoints + speedBonus + streakBonus + comebackBonus,
    newStreak,
    secondChance: false,
    speedTier: speedTier.tier,
  };
};

/**
 * Server-side architecture for progressive speed credit. Callers persist the
 * returned milestone records with the private player. Only a strictly deeper,
 * server-validated productive state is accepted; repeated hashes, undo and
 * restart cycles therefore cannot farm points.
 */
export const recordValidatedSpeedMilestone = ({
  milestones = [], stateHash = '', productiveDepth = 0, expectedDepth = 1,
  elapsedMs = 0, totalMs = DEFAULT_ROUND_SECONDS * 1000, validated = false,
} = {}) => {
  const current = Array.isArray(milestones) ? milestones : [];
  const depth = Math.max(0, Math.floor(Number(productiveDepth) || 0));
  const expected = Math.max(1, Math.floor(Number(expectedDepth) || 1));
  const hash = String(stateHash || '').trim();
  const highestDepth = current.reduce((max, item) => Math.max(max, Number(item?.productiveDepth) || 0), 0);
  if (!validated || !hash || depth <= highestDepth || current.some((item) => item?.stateHash === hash)) {
    return { accepted: false, milestones: current, speedPoints: 0 };
  }
  const perMilestoneCap = 100 / expected;
  const multiplier = challengeSpeedTier(elapsedMs, totalMs).multiplier;
  const speedPoints = Math.max(0, Math.round(perMilestoneCap * multiplier));
  const milestone = Object.freeze({
    stateHash: hash,
    productiveDepth: depth,
    elapsedMs: Math.max(0, Math.round(Number(elapsedMs) || 0)),
    speedPoints,
    validated: true,
  });
  return { accepted: true, milestones: [...current, milestone], milestone, speedPoints };
};

// Secure Path grading returns a server-derived fraction of the authored
// solution depth for validated intermediate solver states. Converting that
// fraction back to a depth here means the browser can report raw work but can
// never claim how far along that work is.
export const productiveDepthFromSecureGrade = ({ gradeScore = 0, expectedDepth = 1, isCorrect = false } = {}) => {
  const expected = Math.max(1, Math.floor(Number(expectedDepth) || 1));
  if (isCorrect) return expected;
  const score = clamp(Number(gradeScore) || 0, 0, 1);
  return Math.max(0, Math.min(expected - 1, Math.floor((score * expected) + 1e-9)));
};

export const authoritativeReceiptTotal = (submissionReceipts = {}) => Object.values(submissionReceipts || {})
  .filter((receipt) => receipt?.serverConfirmed === true)
  .reduce((sum, receipt) => sum + Math.max(0, Math.round(Number(receipt?.pointsAwarded) || 0)), 0);

const milestoneReceiptsForRound = (submissionReceipts = {}, roundIndex = -1, roundVersion = -1) => Object.values(submissionReceipts || {})
  .filter((receipt) => receipt?.serverConfirmed === true
    && receipt?.receiptKind === 'productiveSpeedMilestone'
    && Number(receipt?.roundIndex) === Number(roundIndex)
    && Number(receipt?.roundVersion) === Number(roundVersion));

// Milestone speed actually PAID this round, at the room's speed setting.
export const milestoneSpeedTotalForRound = (submissionReceipts = {}, roundIndex = -1, roundVersion = -1) => milestoneReceiptsForRound(submissionReceipts, roundIndex, roundVersion)
  .reduce((sum, receipt) => sum + Math.max(0, Math.round(Number(receipt?.speedBonus) || 0)), 0);

// The same milestones on the mature 100-point scale. The final answer's speed
// is computed on that scale, so this is what it must subtract. Receipts written
// before speed was scaled at the source were already on this scale.
export const legacyMilestoneSpeedTotalForRound = (submissionReceipts = {}, roundIndex = -1, roundVersion = -1) => milestoneReceiptsForRound(submissionReceipts, roundIndex, roundVersion)
  .reduce((sum, receipt) => sum + Math.max(0, Math.round(Number(receipt?.legacySpeedBonus ?? receipt?.speedBonus) || 0)), 0);

export const applyProductiveMilestoneAward = ({
  player = {}, roundIndex = 0, roundVersion = 0, secureMilestone = null, secondChance = false,
  // The room's speed setting. Omitted means the mature 100-point scale.
  speedInfluencePercent = null,
} = {}) => {
  const progressKey = `${Number(roundIndex)}:${Number(roundVersion)}`;
  const priorProgress = player?.challengeMilestoneProgress?.[progressKey] || {};
  if (secondChance || !secureMilestone?.validated) {
    return { accepted: false, duplicate: false, speedPoints: 0, totalScore: authoritativeReceiptTotal(player?.submissionReceipts) };
  }
  const targetDepth = Math.max(0, Math.min(
    Math.floor(Number(secureMilestone.expectedDepth) || 1),
    Math.floor(Number(secureMilestone.productiveDepth) || 0),
  ));
  const priorMilestones = Array.isArray(priorProgress.milestones) ? priorProgress.milestones : [];
  const priorDepth = priorMilestones.reduce((max, entry) => Math.max(max, Number(entry?.productiveDepth) || 0), 0);
  if (targetDepth <= priorDepth) {
    return {
      accepted: false, duplicate: true, speedPoints: 0,
      productiveDepth: targetDepth,
      totalScore: authoritativeReceiptTotal(player.submissionReceipts),
    };
  }
  let milestones = priorMilestones;
  let speedPoints = 0;
  const receipts = { ...(player.submissionReceipts || {}) };
  const receiptIds = [];
  for (let depth = priorDepth + 1; depth <= targetDepth; depth += 1) {
    // A milestone never replaces a receipt already in the log under its key.
    if (receipts[`milestone:${Number(roundVersion)}:${depth}`]) continue;
    const milestone = recordValidatedSpeedMilestone({
      milestones,
      ...secureMilestone,
      productiveDepth: depth,
      stateHash: `${secureMilestone.stateHash}:depth:${depth}`,
    });
    if (!milestone.accepted) continue;
    milestones = milestone.milestones;
    const paidSpeed = scaleLegacySpeedPoints(milestone.speedPoints, speedInfluencePercent);
    speedPoints += paidSpeed;
    const receiptId = `milestone:${Number(roundVersion)}:${depth}`;
    receiptIds.push(receiptId);
    receipts[receiptId] = {
      submissionId: receiptId,
      roundIndex: Number(roundIndex),
      roundVersion: Number(roundVersion),
      receiptKind: 'productiveSpeedMilestone',
      productiveDepth: depth,
      stateHash: milestone.milestone.stateHash,
      speedBonus: paidSpeed,
      legacySpeedBonus: milestone.speedPoints,
      pointsAwarded: paidSpeed,
      serverConfirmed: true,
    };
  }
  if (!receiptIds.length) return { accepted: false, duplicate: false, speedPoints: 0, productiveDepth: targetDepth, totalScore: authoritativeReceiptTotal(receipts) };
  const totalScore = authoritativeReceiptTotal(receipts);
  let runningTotal = totalScore - speedPoints;
  receiptIds.forEach((receiptId) => {
    runningTotal += receipts[receiptId].pointsAwarded;
    receipts[receiptId] = { ...receipts[receiptId], totalScore: runningTotal };
  });
  return {
    accepted: true,
    duplicate: false,
    speedPoints,
    productiveDepth: targetDepth,
    totalScore,
    receiptIds,
    submissionReceipts: receipts,
    challengeMilestoneProgress: {
      ...(player.challengeMilestoneProgress || {}),
      [progressKey]: {
        roundIndex: Number(roundIndex),
        roundVersion: Number(roundVersion),
        milestones,
      },
    },
  };
};

export const planSecondChanceRounds = ({
  roundMisses = {},
  scheduledRoundCount = 0,
  limit = MAX_SECOND_CHANCE_ROUNDS,
} = {}) => {
  const scheduled = Math.max(0, Math.floor(Number(scheduledRoundCount) || 0));
  const cap = clamp(Math.floor(Number(limit) || 0), 0, MAX_SECOND_CHANCE_ROUNDS);
  if (!scheduled || !cap) return [];

  return Object.entries(roundMisses || {})
    .map(([index, misses]) => ({ roundIndex: Number(index), misses: Math.floor(Number(misses) || 0) }))
    .filter((entry) => Number.isInteger(entry.roundIndex)
      && entry.roundIndex >= 0
      && entry.roundIndex < scheduled
      && entry.misses > 0)
    .sort((a, b) => b.misses - a.misses || a.roundIndex - b.roundIndex)
    .slice(0, cap)
    .map((entry) => entry.roundIndex);
};

export const CHALLENGE_QUESTION_STYLES = ['any', 'tools', 'noTools'];

export const canonicalQuestionStyle = (value) => {
  const style = String(value ?? '').trim();
  return CHALLENGE_QUESTION_STYLES.includes(style) ? style : 'any';
};

// Bank records spell the tool three different ways depending on their vintage.
export const pathToolIdOf = (question) => {
  const id = question?.pathToolId || question?.toolId || question?.tool?.id || '';
  const trimmed = String(id).trim();
  return trimmed || null;
};

const CHOICE_RESPONSE_PROFILES = new Set([
  'choice', 'multiplechoice', 'multiple-choice', 'singlechoice', 'single-choice', 'select',
]);
const MATH_RESPONSE_PROFILES = new Set([
  'basic', 'math', 'expression', 'equation', 'interval', 'inequality', 'set', 'function',
  'algebra-operation', 'basic+set', 'number', 'numeric', 'integer', 'decimal', 'fraction',
  'orderedpair', 'ordered-pair',
]);
const TEXT_RESPONSE_PROFILES = new Set(['', 'text', 'shortanswer', 'short-answer', 'string']);

const responseProfile = (field = {}) => String(
  field?.inputProfile ?? field?.inputMode ?? field?.type ?? '',
).trim().toLowerCase();

const visibleChoices = (question, field) => {
  const source = Array.isArray(field?.choices) && field.choices.length
    ? field.choices
    : (Array.isArray(question?.choices) ? question.choices : []);
  return source.filter((choice) => {
    if (choice == null) return false;
    if (typeof choice === 'object') return String(choice.label ?? choice.text ?? choice.value ?? '').trim() !== '';
    return String(choice).trim() !== '';
  });
};

const explicitlyRequestsChoice = (question, field) => {
  const text = [field?.label, field?.responseHint, question?.prompt]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return /\b(choose|select)\b/.test(text);
};

const mathLabelForProfile = (profile) => {
  if (profile === 'interval') return 'Interval input';
  if (['number', 'numeric', 'integer', 'decimal', 'fraction'].includes(profile)) return 'Number input';
  if (['orderedpair', 'ordered-pair'].includes(profile)) return 'Ordered-pair input';
  if (profile === 'inequality') return 'Inequality input';
  if (profile === 'set') return 'Set input';
  if (profile === 'equation') return 'Equation input';
  return 'Math input';
};

/**
 * Whether Live Challenge can actually present the public response contract.
 *
 * This is deliberately presentation-only. It never reads expected answers or
 * grading data. Path's issuability gate still decides whether the server can
 * grade the question; this gate prevents a securely gradeable question from
 * reaching a timed round through a UI that cannot let the student answer it.
 */
export const liveChallengeResponseReadiness = (question = {}) => {
  if (pathToolIdOf(question)) {
    return { eligible: true, mode: 'tool', label: 'Interactive tool', reason: null, choiceCount: 0 };
  }

  const fields = Array.isArray(question?.responseFields) ? question.responseFields : [];
  if (!fields.length) {
    return { eligible: false, mode: 'invalid', label: 'Invalid for Live Challenge', reason: 'no_response_fields', choiceCount: 0 };
  }

  const modes = [];
  const labels = [];
  let choiceCount = 0;

  for (const field of fields) {
    const profile = responseProfile(field);
    const choices = visibleChoices(question, field);
    const choiceProfile = CHOICE_RESPONSE_PROFILES.has(profile);

    if (choiceProfile) {
      if (choices.length < 2) {
        return { eligible: false, mode: 'invalid', label: 'Invalid for Live Challenge', reason: 'choice_field_has_no_choices', choiceCount: choices.length };
      }
      modes.push('choice');
      choiceCount += choices.length;
      labels.push(`Multiple choice · ${choices.length} choices`);
      continue;
    }

    // Do not "helpfully" turn a text field into choice UI just because options
    // are present. Private grading only remaps choice ids for a choice field, so
    // that would create a beautiful UI whose correct button can never grade.
    if (explicitlyRequestsChoice(question, field)) {
      return {
        eligible: false,
        mode: 'invalid',
        label: 'Invalid for Live Challenge',
        reason: choices.length >= 2 ? 'choice_profile_mismatch' : 'choice_instruction_has_no_choices',
        choiceCount: choices.length,
      };
    }

    const declaresMathNotation = Boolean(
      field?.answerFormat
      || field?.inputContract?.format
      || (Array.isArray(field?.requiredSymbols) && field.requiredSymbols.length)
      || (Array.isArray(field?.inputContract?.requiredSymbols) && field.inputContract.requiredSymbols.length),
    );
    if (MATH_RESPONSE_PROFILES.has(profile) || declaresMathNotation) {
      modes.push('math');
      labels.push(mathLabelForProfile(profile));
      continue;
    }

    if (TEXT_RESPONSE_PROFILES.has(profile)) {
      modes.push('text');
      labels.push('Text input');
      continue;
    }

    return { eligible: false, mode: 'invalid', label: 'Invalid for Live Challenge', reason: 'unsupported_response_profile', choiceCount: choices.length };
  }

  const uniqueModes = [...new Set(modes)];
  const mode = uniqueModes.length === 1 ? uniqueModes[0] : 'mixed';
  const label = fields.length === 1 ? labels[0] : `${fields.length} response parts`;
  return { eligible: true, mode, label, reason: null, choiceCount };
};

/**
 * Does this question match the style the teacher asked for?
 *
 * STYLE ONLY. Whether the response can be rendered safely is a separate
 * question with a separate answer, and `liveChallengeEligible` below is where
 * it is asked. Folding the two together made `matchesQuestionStyle(q, 'any')`
 * able to return false, which is a contradiction in terms — and it cost the
 * teacher the one diagnostic this feature exists for. A game that cannot be
 * filled is supposed to name the style that emptied it; with both filters in
 * one predicate, a teacher who picked "Any" and got nothing was told their
 * style was at fault when the truth was that the bank held nothing renderable.
 */
export const matchesQuestionStyle = (question, style) => {
  const normalized = canonicalQuestionStyle(style);
  if (normalized === 'any') return true;
  const hasTool = pathToolIdOf(question) !== null;
  return normalized === 'tools' ? hasTool : !hasTool;
};

/**
 * Can a live round actually render and grade this question's response?
 *
 * Live Challenge fails closed: the Path server could technically grade a field
 * this round cannot draw — a choose-one prompt with no options, say — and a
 * student would meet an unanswerable question under a countdown. Applied as its
 * own step in the candidate filter, so "nothing renderable" and "nothing in
 * your chosen style" stay distinguishable.
 */
export const liveChallengeEligible = (question) => liveChallengeResponseReadiness(question).eligible === true;

export const LIVE_PROVISIONAL_MAX_POINTS = 1000;

export const provisionalPointsFor = (player, activeRound = null) => {
  if (activeRound == null) return 0;
  if (Number(player?.provisionalRound) !== Number(activeRound)) return 0;
  if (Number(player?.answeredRound) === Number(activeRound)) return 0;
  const points = Math.round(Number(player?.provisionalPoints) || 0);
  return Math.max(0, Math.min(LIVE_PROVISIONAL_MAX_POINTS, points));
};

/*
 * The accuracy-first match ranking: live score, then correct answers. Players
 * equal on both are TIED and share a rank — the alias only orders them on the
 * screen. (The board used to break exact ties alphabetically, so the student
 * whose name sorted first always took the higher place.)
 */
export const ACCURACY_FIRST_MATCH_RANKING = Object.freeze({
  id: 'accuracyFirst.match',
  metrics: Object.freeze([
    Object.freeze({ key: 'liveScore', direction: RANK_DIRECTION.HIGHER_IS_BETTER }),
    Object.freeze({ key: 'correctCount', direction: RANK_DIRECTION.HIGHER_IS_BETTER }),
  ]),
});

const nonNegativeInt = (value) => Math.max(0, Math.round(Number(value) || 0));

/**
 * The anonymous leaderboard, from public player documents.
 *
 * `ranking` is the scoring strategy's match ranking (accuracy-first unless a
 * room says otherwise — see leaderboardOptionsFor in liveChallengeScoring.mjs).
 * `includeProvisional` adds a player's in-progress round work to their live
 * score; it is only meaningful for strategies that score per response.
 */
export const publicLeaderboard = (players = {}, {
  activeRound = null,
  ranking = ACCURACY_FIRST_MATCH_RANKING,
  includeProvisional = true,
} = {}) => rankEntries(
  (Array.isArray(players) ? players : Object.values(players || {}))
    .filter((player) => player?.joined !== false)
    .map((player) => {
      const score = nonNegativeInt(player.score);
      const provisionalPoints = includeProvisional ? provisionalPointsFor(player, activeRound) : 0;
      return {
        playerKey: player?.playerKey ? String(player.playerKey).slice(0, 80) : null,
        alias: String(player.alias || 'Player').slice(0, 60),
        score,
        provisionalPoints,
        liveScore: score + provisionalPoints,
        correctCount: nonNegativeInt(player.correctCount),
        roundsAnswered: nonNegativeInt(player.roundsAnswered),
        streak: nonNegativeInt(player.streak),
        answeredRound: Number.isInteger(Number(player.answeredRound)) ? Number(player.answeredRound) : -1,
        // Championship fields; zero for strategies that do not use them.
        matchPoints: nonNegativeInt(player.matchPoints ?? player.score),
        roundWins: nonNegativeInt(player.roundWins),
        rawScore: nonNegativeInt(player.rawScore ?? player.score),
        // Hits over attempts, recorded only by modes with per-tap attempts
        // (Correct Count's tiebreak there). Null — tied — everywhere else.
        matchAccuracy: typeof player.matchAccuracy === 'number' && Number.isFinite(player.matchAccuracy) ? player.matchAccuracy : null,
      };
    }),
  ranking,
);

export const joinedPlayerCount = (players = {}) => (Array.isArray(players) ? players : Object.values(players || {}))
  .filter((player) => player?.joined !== false).length;

export const currentAnsweredCount = (players = {}, roundIndex = null) => (Array.isArray(players) ? players : Object.values(players || {}))
  .filter((player) => player?.joined !== false && (roundIndex == null ? player?.answeredCurrent === true : Number(player?.answeredRound) === Number(roundIndex))).length;

/**
 * May the host move past the current round? The same rule the server's close
 * guard applies (roundReadyToClose): everyone who joined has answered, or the
 * authoritative deadline has passed. A Pace Race round without a deadline is
 * never "expired" merely because its deadline is null.
 */
export const challengeCanAdvance = ({ joinedCount = 0, answeredCount = 0, roundEndsAtMs = 0, nowMs = Date.now() } = {}) => {
  const deadline = Number(roundEndsAtMs) || 0;
  return roundReadyToClose({
    timer: { endsAtMs: deadline > 0 ? deadline : null, pausedAtMs: null },
    nowMs,
    participantCount: joinedCount,
    completedCount: answeredCount,
  }).ready;
};

export const deriveRoundTallies = ({
  players = [],
  secondChanceOf = {},
  storedRoundAnswers = null,
  storedRoundMisses = null,
} = {}) => {
  const replays = new Set(
    Object.keys(secondChanceOf || {})
      .map((key) => Math.round(Number(key)))
      .filter((value) => Number.isFinite(value)),
  );

  const roundAnswers = {};
  const roundMisses = {};
  const bump = (target, round) => {
    const key = String(round);
    target[key] = (target[key] || 0) + 1;
  };

  (Array.isArray(players) ? players : []).forEach((player) => {
    const answered = Array.isArray(player?.answeredRounds) ? player.answeredRounds : [];
    const missed = new Set(
      (Array.isArray(player?.missedRounds) ? player.missedRounds : [])
        .map((value) => Math.round(Number(value)))
        .filter((value) => Number.isFinite(value)),
    );
    const seen = new Set();
    answered
      .map((value) => Math.round(Number(value)))
      .filter((value) => Number.isFinite(value) && value >= 0)
      .forEach((round) => {
        if (replays.has(round) || seen.has(round)) return;
        seen.add(round);
        bump(roundAnswers, round);
        if (missed.has(round)) bump(roundMisses, round);
      });
  });

  const withFallback = (derived, stored) => {
    if (!stored || typeof stored !== 'object') return derived;
    const merged = { ...derived };
    Object.entries(stored).forEach(([key, value]) => {
      const legacy = Math.round(Number(value)) || 0;
      if (legacy > (merged[key] || 0)) merged[key] = legacy;
    });
    return merged;
  };

  return {
    roundAnswers: withFallback(roundAnswers, storedRoundAnswers),
    roundMisses: withFallback(roundMisses, storedRoundMisses),
  };
};
