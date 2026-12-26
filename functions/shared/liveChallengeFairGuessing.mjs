/*
 * GUESSING DOES NOT PAY: THE SERVER'S HALF (LC-4 of
 * docs/plans/2026-12-22-live-challenge-game-design.md). Behind
 * LIVE_CHALLENGE_FAIR_GUESSING, off as shipped.
 *
 *   Placing, drawing or building   two tries. The second is worth half. Then
 *                                  the answer shows and the next item comes.
 *   One press ("No Solution")      one try. A wrong press shows the answer for
 *                                  as long as a careful student needs for the
 *                                  item, up to ten seconds.
 *   Nothing                        is ever taken off a score.
 *
 * A ROOM KEEPS THE RULES IT WAS MADE WITH. `withGuessRule` writes the rule into
 * a new room's settings, and everything after follows that: the items
 * (`fairRushQuestion` gives each its tries and its wait, which the student's
 * device reads too), the attempts, and the points on their receipts. So
 * turning the switch on re-scores no game that is stored or being played.
 *
 * Points are whole numbers everywhere (receipts, boards, reports), so an item
 * is worth twice what it was, and the second try pays the old amount.
 *
 * Pure: Cloud Functions and tests.
 */

import { RUSH_ITEM_TRIES, isNumberLineQuestion, isSystemSolutionQuestion } from './graphFeatureRushRules.mjs';
import { INEQUALITY_ITEM, isInequalityQuestion } from './inequalityRush.mjs';
import { LINE_GRAPH_FORMAT, LINE_ITEM_TYPE } from './lineGraphRules.mjs';
import { LINE_NAME_STYLE } from './lineGraphConfig.mjs';
import { fairGuessingOn } from './liveChallengeSwitches.mjs';

export const GUESS_RULE = 'twoTries';

/** The longest a wrong press holds the answer on screen. */
export const MAX_WAIT_MS = 10_000;

const RUSH_CONFIG_KEYS = Object.freeze(['graphFeatureRush', 'inequalityRush', 'systemsRush']);

/*
 * Graph the Line: at most two tries, and in a Sprint or a Rush no choosing
 * from four. "Name it" is built in the form's boxes there, and a horizontal or
 * vertical line, which has no boxes, is only drawn (lineGraphGenerator.mjs).
 * Classic keeps choosing: it is one item in a slow round.
 */
export const fairLineConfig = (config) => {
  const classic = config.format === LINE_GRAPH_FORMAT.CLASSIC;
  return Object.freeze({
    ...config,
    guessRule: GUESS_RULE,
    triesPerItem: config.triesPerItem === 1 ? 1 : 2,
    ...(classic ? {} : {
      nameStyle: LINE_NAME_STYLE.BUILD,
      specialLines: config.specialLines === true && config.itemTypes.includes(LINE_ITEM_TYPE.GRAPH),
    }),
  });
};

/** A new room's settings, with the rule written in; as they came while it is off. */
export const withGuessRule = (modeConfig) => {
  if (!fairGuessingOn() || !modeConfig || typeof modeConfig !== 'object') return modeConfig;
  const next = { ...modeConfig };
  RUSH_CONFIG_KEYS.forEach((key) => {
    if (next[key]) next[key] = Object.freeze({ ...next[key], guessRule: GUESS_RULE });
  });
  if (next.lineGraph) next.lineGraph = fairLineConfig(next.lineGraph);
  return Object.freeze(next);
};

/* ------------------------------ careful seconds --------------------------- */

const TIER_STEP = Object.freeze({ easy: 0, standard: 1, challenge: 2 });
const TAP_SECONDS = 1.5;

// Reading and thinking, before the first tap, for each kind of inequality.
const INEQUALITY_THINKING = Object.freeze({
  [INEQUALITY_ITEM.SIMPLE]: 1.5,
  [INEQUALITY_ITEM.REVERSED]: 3,
  [INEQUALITY_ITEM.COMPOUND_AND]: 5,
  [INEQUALITY_ITEM.COMPOUND_OR]: 5,
  [INEQUALITY_ITEM.ONE_STEP]: 5,
  [INEQUALITY_ITEM.TWO_STEP]: 10,
  [INEQUALITY_ITEM.ABSOLUTE]: 8,
});

/**
 * The seconds a rush item takes a student who does not rush: read, think, then
 * tap. Estimates, by the kind of item and its difficulty; no class was timed.
 * `taps` is what its answer takes (graphFeatureRushRules.rushQuestionWeight).
 */
export const carefulRushSeconds = (question, taps = 1) => {
  const step = TIER_STEP[question?.tier] ?? 1;
  if (isInequalityQuestion(question)) return 1.5 + (INEQUALITY_THINKING[question.family] ?? 5) + taps * TAP_SECONDS;
  if (isNumberLineQuestion(question)) return 4 + step + taps * (TAP_SECONDS + 0.7);
  if (!question?.targets?.length) return 3.5 + step + TAP_SECONDS;
  return 1.5 + question.targets.length * ([1.5, 2, 3][step] + TAP_SECONDS) + (isSystemSolutionQuestion(question) ? step : 0);
};

/* ----------------------------------- items -------------------------------- */

/** An issued rush item under its room's rule: its tries, its wait, its points. */
export const fairRushQuestion = (question, config) => {
  if (!question || config?.guessRule !== GUESS_RULE) return question;
  return Object.freeze({
    ...question,
    guessRule: GUESS_RULE,
    weight: question.weight * 2,
    tries: RUSH_ITEM_TRIES,
    waitMs: Math.min(MAX_WAIT_MS, Math.round(carefulRushSeconds(question, question.weight) * 1000)),
  });
};

/** What the student's device receives of it, beside the item's own fields. */
export const fairPublicFields = (question) => (question?.guessRule === GUESS_RULE
  ? { guessRule: question.guessRule, tries: question.tries, waitMs: question.waitMs }
  : null);

/** A rush generator's two functions, under the room's rule. */
export const fairRushSource = (source) => Object.freeze({
  ...source,
  generate: (input) => fairRushQuestion(source.generate(input), input?.config),
  publicQuestion: (question) => {
    const fields = fairPublicFields(question);
    const sent = source.publicQuestion(question);
    return fields ? Object.freeze({ ...sent, ...fields }) : sent;
  },
});
