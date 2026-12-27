/*
 * CAN A CLASS READ THIS QUESTION AND ANSWER IT IN THE ROUND IT IS IN? (LC14)
 *
 * The timing validator for a Live Challenge round set, and the one place the
 * numbers an outside AI is told (the authoring contract's "Live Challenge
 * rounds" section, src/platform/contract/liveChallengeContract.js) come from.
 * A round gives a whole class one question for 15–120 seconds (45 by default);
 * a question written for homework can be a fine question and still be the
 * wrong one for that clock. This answers, for each question of a set, what the
 * game itself would do with it and what it would only be unfair to ask:
 *
 *   ERRORS — the game would refuse it, or could not play it:
 *     notAnswerable   a live round cannot draw its answer box or choices
 *                     (liveChallengeResponseReadiness, the gate the game
 *                     already applies), or the question has no words
 *     tooDeep         a multi-step (DOK 3) question in a round shorter than
 *                     DOK3_MIN_ROUND_SECONDS, or any DOK 4 question, in a timed
 *                     round (liveChallengeDifficulty.fitsTimedRound, the filter
 *                     the game applies when it draws a set)
 *     roundSeconds    the set's round length is outside 15–120 seconds
 *     roundCount      the set has fewer than 3 or more than 20 questions
 *
 *   WARNINGS — the game would play it, and it is probably unfair:
 *     longToRead      reading it takes more than READING_SHARE_PERCENT of the
 *                     round: the round measures reading speed, not mathematics
 *     severalParts    more than one answer box: each part is time
 *     asksToExplain   it asks the student to explain, justify or show work: a
 *                     timed round has nowhere to write one
 *
 * A Pace Race has no clock to fit, so only the errors that do not depend on
 * one (notAnswerable, the set's count) apply to it.
 *
 * WHAT THIS DOES NOT CHECK. Whether the question is unambiguous when read fast,
 * whether it needs a scratchpad or a tool with several stages, and whether it
 * is mathematically right: those are the author's, and the authoring contract
 * says so. Whether the server can issue and grade it is Path's gate
 * (safeBuildTemplateIssuePlan), which an import must still run. A reading pace
 * is an assumption, written down here and nowhere else: about 3 words a second
 * is a comfortable pace for a student reading mathematics on a screen, and
 * reading should not take more than 40% of a round, which leaves most of it to
 * think and answer in. Pure: Cloud Functions, the browser and tests.
 */

import { PACE_TIMES_CAREFUL, isClockPace } from './liveChallengePace.mjs';
import {
  DEFAULT_ROUND_SECONDS,
  MAX_ROUND_COUNT,
  MAX_ROUND_SECONDS,
  MIN_ROUND_COUNT,
  MIN_ROUND_SECONDS,
  complexityAdjustedRoundSeconds,
  liveChallengeResponseReadiness,
  normalizeChallengeTimingMode,
  normalizeRoundSeconds,
  pathToolIdOf,
} from './liveChallenge.mjs';
import { carefulClockOn } from './liveChallengeSwitches.mjs';
import { DOK3_MIN_ROUND_SECONDS, fitsTimedRound, questionDok, timedRoundSecondsFor } from './liveChallengeDifficulty.mjs';

export const READING_WORDS_PER_SECOND = 3;
// Whole percent, so the limit below is exact integer arithmetic.
export const READING_SHARE_PERCENT = 40;
// A formula takes longer to read than a word; it counts as this many.
export const WORDS_PER_FORMULA = 2;

/** The most words a prompt and its choices may have in a round of this length. */
export const maxPromptWordsFor = (roundSeconds) => Math.floor(
  (Math.max(0, Number(roundSeconds) || 0) * READING_SHARE_PERCENT * READING_WORDS_PER_SECOND) / 100,
);

export const CHALLENGE_PROBLEM = Object.freeze({
  NOT_ANSWERABLE: 'notAnswerable',
  TOO_DEEP: 'tooDeep',
  ROUND_SECONDS: 'roundSeconds',
  ROUND_COUNT: 'roundCount',
  LONG_TO_READ: 'longToRead',
  SEVERAL_PARTS: 'severalParts',
  ASKS_TO_EXPLAIN: 'asksToExplain',
});

const SEVERITY = Object.freeze({ ERROR: 'error', WARNING: 'warning' });

const text = (value) => String(value ?? '').trim();

// What a reason from liveChallengeResponseReadiness means to the author.
const NOT_ANSWERABLE_SENTENCE = Object.freeze({
  no_response_fields: 'It has no answer box or choices, so a student could not answer it.',
  choice_field_has_no_choices: 'A multiple-choice answer needs at least two choices.',
  choice_profile_mismatch: 'It says to choose or select, but the answer is a typed box. Make it multiple choice, or reword it.',
  choice_instruction_has_no_choices: 'It says to choose or select, but gives no choices.',
  unsupported_response_profile: 'Its answer box is a kind a live round cannot show.',
});

/*
 * Words a student has to read: the prompt and every choice they are shown.
 * A $formula$ counts as WORDS_PER_FORMULA words however long its markup is,
 * and markup around words (\text{...}) costs nothing.
 */
const countWords = (value) => {
  const source = text(value);
  if (!source) return 0;
  let formulas = 0;
  const prose = source.replace(/\$\$?[^$]+\$\$?/g, () => { formulas += 1; return ' '; });
  const words = prose.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
  return words + formulas * WORDS_PER_FORMULA;
};

const choiceText = (choice) => (choice && typeof choice === 'object' ? text(choice.label ?? choice.text ?? choice.value) : text(choice));

/** The prompt and choices a student reads, as words. */
export const wordsToRead = (question = {}) => {
  const prompt = text(question?.prompt ?? question?.stem ?? question?.question);
  const fields = Array.isArray(question?.responseFields) ? question.responseFields : [];
  // The same choices are often on the question and on its field; read once.
  const seen = new Set();
  const choices = [question?.choices, ...fields.map((field) => field?.choices)]
    .flatMap((list) => (Array.isArray(list) ? list : []))
    .map(choiceText)
    .filter((choice) => choice && !seen.has(choice) && seen.add(choice));
  return countWords(prompt) + choices.reduce((total, choice) => total + countWords(choice), 0);
};

/*
 * CAREFUL SECONDS: WHAT ONE QUESTION TAKES A STUDENT WHO DOES NOT RUSH
 * (LC-2; used only while LIVE_CHALLENGE_CAREFUL_CLOCK is on).
 *
 * Reading, then working, then answering. Nobody types it in: it is worked out
 * from the question as it is issued, so each version of a family gets its own.
 * These are estimates, not a class's measured times.
 *
 *   Reading    everything shown, at READING_WORDS_PER_SECOND: the prompt, the
 *              choices, and the table, steps or graph beside them.
 *   Working    STEP_SECONDS for each step. The steps are the count the question
 *              records; without one, the lines of its worked solution. A DOK 2
 *              or deeper question's steps take a third as long again.
 *   Answering  by the KIND of answer box, never by the answer itself: the clock
 *              is on every screen, and must not say how long the answer is.
 */
export const STEP_SECONDS = 5;
export const DEEPER_STEP_FACTOR = 1.3;
export const STEPS_WHEN_UNKNOWN = 2;
export const CHOICE_ENTRY_SECONDS = 3;
export const TOOL_ENTRY_SECONDS = 12;
export const TYPED_ENTRY_SECONDS = /* @__PURE__ */ Object.freeze({
  number: 4, orderedPair: 5, inequality: 5, expression: 7, equation: 8, interval: 8, set: 8, text: 8,
});
const OTHER_TYPED_ENTRY_SECONDS = 7;
// Reading a graph (its axes, its scale, what is drawn), as words.
export const WORDS_PER_GRAPH = 15;
// A race's equation is solved line by line in the algebra workspace: a glance at
// the equation, then for each step the thinking and the typing of its line.
export const RACE_READ_SECONDS = 5;
export const RACE_STEP_SECONDS = 11;

/** The clock is this many times the careful seconds at the usual setting, and at most. */
export const CLOCK_TIMES_CAREFUL = 2;
export const CLOCK_TIMES_CAREFUL_MOST = 3;
export const CLOCK_ROUNDED_TO_SECONDS = 5;
export const MIN_CAREFUL_CLOCK_SECONDS = 20;
/*
 * The longest any round runs, whatever its question and the teacher's setting:
 * five minutes. No bank question needs more than 205 seconds at the usual setting,
 * and one is held back, by 10 seconds, at the longest. A question that
 * records 500 steps, or is a whole page long, stops here. The import check
 * refuses one that needs more at the usual setting.
 */
export const MAX_CAREFUL_CLOCK_SECONDS = 300;

const listOf = (value) => (Array.isArray(value) ? value : []);
const cellsOf = (row) => (Array.isArray(row) ? row : listOf(row?.cells));

/* The words beside the prompt: a table's cells, worked steps, points, a graph. */
const stimulusWords = (stimulus, depth = 0) => {
  if (!stimulus) return 0;
  if (typeof stimulus !== 'object') return countWords(stimulus);
  const table = stimulus.table && typeof stimulus.table === 'object' ? stimulus.table : stimulus;
  const shown = [
    stimulus.title,
    stimulus.note,
    ...listOf(table.headers ?? table.columns),
    ...listOf(table.rows).flatMap(cellsOf),
    ...listOf(stimulus.expressions),
    ...listOf(stimulus.steps).flatMap((step) => [step?.label, step?.work]),
  ];
  return shown.reduce((total, part) => total + countWords(part && typeof part === 'object' ? part.text ?? part.value : part), 0)
    + listOf(stimulus.orderedPairs).length * WORDS_PER_FORMULA
    + (stimulus.graph ? WORDS_PER_GRAPH : 0)
    + (depth < 2 ? listOf(stimulus.panels).reduce((total, panel) => total + stimulusWords(panel, depth + 1), 0) : 0);
};

const positive = (value) => (Number(value) > 0 ? Number(value) : null);

/** The steps a question takes: the count it records, else its worked solution's lines. */
export const stepsOf = (question = {}) => Math.max(1, Math.floor(
  positive(question?.solutionDepth)
  ?? positive(question?.expectedProductiveStepCount)
  ?? positive(listOf(question?.solutionReview?.reasoning).filter((line) => text(line)).length)
  ?? STEPS_WHEN_UNKNOWN,
));

const answeringSeconds = (question) => {
  if (pathToolIdOf(question)) return TOOL_ENTRY_SECONDS;
  return listOf(question?.responseFields).reduce((total, field) => {
    const profile = text(field?.inputProfile);
    const seconds = profile === 'choice' || (!profile && listOf(field?.choices).length)
      ? CHOICE_ENTRY_SECONDS
      : TYPED_ENTRY_SECONDS[profile] ?? OTHER_TYPED_ENTRY_SECONDS;
    return total + seconds;
  }, 0);
};

/** Seconds a careful student needs for this question, as issued. */
export const carefulSecondsFor = (question = {}) => {
  if (pathToolIdOf(question) === 'stepAlgebra') return RACE_READ_SECONDS + RACE_STEP_SECONDS * stepsOf(question);
  const dok = questionDok(question);
  return (wordsToRead(question) + stimulusWords(question?.stimulus)) / READING_WORDS_PER_SECOND
    + stepsOf(question) * STEP_SECONDS * (dok !== null && dok >= 2 ? DEEPER_STEP_FACTOR : 1)
    + answeringSeconds(question);
};

/**
 * What the teacher's "Time per round" means while the clock comes from the
 * question: 45 seconds or fewer is the usual clock, twice the careful seconds.
 * Longer settings lengthen it in proportion (60 is a third more), to three
 * times at most (90 and over). No setting makes a round shorter than the usual.
 */
export const clockTimesCarefulFor = (settingSeconds = DEFAULT_ROUND_SECONDS) => Math.min(
  CLOCK_TIMES_CAREFUL_MOST,
  Math.max(CLOCK_TIMES_CAREFUL, CLOCK_TIMES_CAREFUL * normalizeRoundSeconds(settingSeconds) / DEFAULT_ROUND_SECONDS),
);

/**
 * The seconds a round runs for its question: twice the careful seconds (more
 * for a longer setting), rounded up to the next 5, never under 20, and never
 * under DOK3_MIN_ROUND_SECONDS for a multi-step question in a timed round.
 * A race already had a clock from its steps, so it is never cut below that one:
 * a one-step literal or absolute-value equation keeps its 55 seconds. And never
 * over MAX_CAREFUL_CLOCK_SECONDS. A room with a pace (liveChallengePace.mjs) is
 * timed by the pace, inside the same limits.
 */
export const carefulClockSecondsFor = ({ question = {}, settingSeconds = DEFAULT_ROUND_SECONDS, timingMode = 'timed', clockPace = null } = {}) => {
  const wanted = Math.max(
    carefulSecondsFor(question) * (isClockPace(clockPace) ? PACE_TIMES_CAREFUL[clockPace] : clockTimesCarefulFor(settingSeconds)),
    pathToolIdOf(question) === 'stepAlgebra' ? complexityAdjustedRoundSeconds({ baselineSeconds: settingSeconds, question }) : 0,
  );
  // A thousandth is taken off first, so 45.0000001 is 45 and not 50.
  const rounded = Math.ceil((wanted - 0.001) / CLOCK_ROUNDED_TO_SECONDS) * CLOCK_ROUNDED_TO_SECONDS;
  return timedRoundSecondsFor({
    question, timingMode, adjustedSeconds: Math.min(MAX_CAREFUL_CLOCK_SECONDS, Math.max(MIN_CAREFUL_CLOCK_SECONDS, rounded)),
  });
};

const EXPLAIN = /\b(?:explain|justify|show (?:your )?work|in your own words|describe how)\b/i;

const asksToExplain = (question = {}) => {
  const fields = Array.isArray(question?.responseFields) ? question.responseFields : [];
  return [question?.prompt, ...fields.flatMap((field) => [field?.label, field?.responseHint])]
    .some((part) => EXPLAIN.test(text(part)));
};

/**
 * Judge one question for a round of `roundSeconds` (the teacher's setting, 15–120).
 *
 * @returns {{ ok: boolean, seconds: number|null, words: number, readSeconds: number,
 *   problems: Array<{ code: string, severity: string, message: string }> }}
 *   `ok` is "no errors" (warnings do not make a question unusable); `seconds` is
 *   how long the game would actually run its round (null in a Pace Race).
 */
export const validateChallengeRound = ({ question = {}, roundSeconds = DEFAULT_ROUND_SECONDS, timingMode = 'timed' } = {}) => {
  const timed = normalizeChallengeTimingMode(timingMode) === 'timed';
  const problems = [];
  const add = (code, severity, message) => problems.push({ code, severity, message });

  // Run the way the game runs it: the teacher's length is a baseline, the
  // question fits its own round (complexityAdjustedRoundSeconds), and a
  // multi-step question is never given less than DOK3_MIN_ROUND_SECONDS.
  // While LIVE_CHALLENGE_CAREFUL_CLOCK is on, the question's own clock instead.
  const adjusted = carefulClockOn()
    ? carefulClockSecondsFor({ question, settingSeconds: roundSeconds, timingMode })
    : complexityAdjustedRoundSeconds({ baselineSeconds: roundSeconds, question });
  const seconds = timed ? timedRoundSecondsFor({ question, adjustedSeconds: adjusted, timingMode: 'timed' }) : null;

  const words = wordsToRead(question);
  if (!text(question?.prompt ?? question?.stem ?? question?.question)) {
    add(CHALLENGE_PROBLEM.NOT_ANSWERABLE, SEVERITY.ERROR, 'It has no question for the class to read.');
  }
  const readiness = liveChallengeResponseReadiness(question);
  if (!readiness.eligible) {
    add(CHALLENGE_PROBLEM.NOT_ANSWERABLE, SEVERITY.ERROR, NOT_ANSWERABLE_SENTENCE[readiness.reason] || 'A live round cannot show how to answer it.');
  }

  if (!fitsTimedRound(question, { roundSeconds: adjusted, timingMode })) {
    add(
      CHALLENGE_PROBLEM.TOO_DEEP,
      SEVERITY.ERROR,
      questionDok(question) >= 4
        ? 'It is an extended-thinking (DOK 4) question, which never fits a timed round. Use a Pace Race, or a shorter question.'
        : `It is a multi-step (DOK 3) question and needs a round of at least ${DOK3_MIN_ROUND_SECONDS} seconds; this game would give it ${adjusted}. Make it a one-step question, or use longer rounds.`,
    );
  }

  // Only the clock that comes from the question can ask for more than a round may have.
  if (carefulClockOn() && timed && CLOCK_TIMES_CAREFUL * carefulSecondsFor(question) > MAX_CAREFUL_CLOCK_SECONDS) {
    add(
      'tooLong',
      SEVERITY.ERROR,
      `It needs about ${Math.ceil((CLOCK_TIMES_CAREFUL * carefulSecondsFor(question)) / 60)} minutes, and a round never runs longer than ${MAX_CAREFUL_CLOCK_SECONDS / 60}. Give it fewer words or fewer steps.`,
    );
  }

  const readSeconds = Math.round((words / READING_WORDS_PER_SECOND) * 10) / 10;
  if (timed && words > maxPromptWordsFor(seconds)) {
    add(
      CHALLENGE_PROBLEM.LONG_TO_READ,
      SEVERITY.WARNING,
      `It is about ${words} words, which takes about ${Math.round(readSeconds)} seconds just to read. A ${seconds}-second round works best at ${maxPromptWordsFor(seconds)} words or fewer.`,
    );
  }

  const fields = Array.isArray(question?.responseFields) ? question.responseFields : [];
  if (fields.length > 1) {
    add(CHALLENGE_PROBLEM.SEVERAL_PARTS, SEVERITY.WARNING, `It has ${fields.length} answers to give. A timed round works best with one.`);
  }
  if (asksToExplain(question)) {
    add(CHALLENGE_PROBLEM.ASKS_TO_EXPLAIN, SEVERITY.WARNING, 'It asks the student to explain or show work. A timed round has no room to write one.');
  }

  return {
    ok: !problems.some((problem) => problem.severity === SEVERITY.ERROR),
    seconds,
    words,
    readSeconds,
    problems,
  };
};

/**
 * Judge a whole round set: its length and size, then every question.
 *
 * @returns {{ ok: boolean, problems: Array, rounds: Array, totalSeconds: number|null }}
 *   `problems` are the set's own; each of `rounds` is validateChallengeRound's
 *   answer for that question (in order, with its `index`). `totalSeconds` is
 *   how long the rounds would run together (null in a Pace Race).
 */
export const validateChallengeRoundSet = ({ questions = [], roundSeconds = DEFAULT_ROUND_SECONDS, timingMode = 'timed' } = {}) => {
  const timed = normalizeChallengeTimingMode(timingMode) === 'timed';
  const list = Array.isArray(questions) ? questions : [];
  const problems = [];
  const seconds = Number(roundSeconds);
  if (timed && !(Number.isInteger(seconds) && seconds >= MIN_ROUND_SECONDS && seconds <= MAX_ROUND_SECONDS)) {
    problems.push({
      code: CHALLENGE_PROBLEM.ROUND_SECONDS,
      severity: SEVERITY.ERROR,
      message: `A round runs ${MIN_ROUND_SECONDS} to ${MAX_ROUND_SECONDS} seconds.`,
    });
  }
  if (list.length < MIN_ROUND_COUNT || list.length > MAX_ROUND_COUNT) {
    problems.push({
      code: CHALLENGE_PROBLEM.ROUND_COUNT,
      severity: SEVERITY.ERROR,
      message: `A game has ${MIN_ROUND_COUNT} to ${MAX_ROUND_COUNT} rounds; this set has ${list.length}.`,
    });
  }
  const rounds = list.map((question, index) => ({
    index,
    ...validateChallengeRound({ question, roundSeconds: Number.isFinite(seconds) ? seconds : DEFAULT_ROUND_SECONDS, timingMode }),
  }));
  return {
    ok: !problems.length && rounds.every((round) => round.ok),
    problems,
    rounds,
    totalSeconds: timed ? rounds.reduce((total, round) => total + (round.seconds || 0), 0) : null,
  };
};
