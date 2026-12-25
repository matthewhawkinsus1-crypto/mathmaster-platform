/*
 * LIVE CHALLENGE'S OWN SWITCHES: ONE CONSTANT EACH, READ BY THE SERVER AND BY
 * THE BUILD (docs/plans/2026-12-22-live-challenge-game-design.md, LC-2, LC-19).
 *
 * LIVE_CHALLENGE_CAREFUL_CLOCK: a round's clock comes from its question. OFF as
 * shipped. Flipping it is this one line.
 *
 *   Off: a question that records no step count runs 25 seconds at the default
 *   setting, whatever it asks, and a multi-step (DOK 3) question is left out of
 *   a timed game unless the setting is long.
 *   On: the platform works out the seconds a careful student needs for each
 *   question (liveChallengeRoundTiming.mjs, carefulSecondsFor) and the round
 *   runs twice that. No question is left out for want of time.
 *
 * The server and tests read the constant through carefulClockOn. The build
 * reads it too: vite.config.js defines globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__
 * from it, so off the minifier drops every branch and the build is main's.
 * tests/platform/liveChallengeCarefulClock.test.mjs holds the two equal.
 */
export const LIVE_CHALLENGE_CAREFUL_CLOCK = false;

/*
 * LIVE_CHALLENGE_FAIR_GUESSING: guessing does not pay (LC-4). OFF as shipped.
 *
 *   Off: a wrong answer costs 1/20 of a question, a rush lets a student press
 *   or tap again up to three or eight times, and an equation can be chosen from
 *   four in a rush.
 *   On, for a room made from then on: two tries, the second worth half; a wrong
 *   press shows the answer and holds the next item back; nothing is ever taken
 *   off a score; a rush has no choosing (liveChallengeFairGuessing.mjs).
 *
 * The build defines globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ from it. Code
 * the browser shares compares that with `!== false`: folded away in the build
 * while off, and on the server it follows the room's own settings.
 */
export const LIVE_CHALLENGE_FAIR_GUESSING = false;

/*
 * LIVE_CHALLENGE_PACE: the teacher picks a pace, not seconds (LC-2, step 3). OFF
 * as shipped. It means something only while LIVE_CHALLENGE_CAREFUL_CLOCK is on
 * too: a pace is a share of the careful seconds that switch works out.
 *
 *   On, for a room made from then on: Quick, Regular, More time or No clock
 *   (liveChallengePace.mjs), and the cut to five seconds once most of the class
 *   has answered starts off.
 *
 * The build defines globalThis.__LIVE_CHALLENGE_PACE__ from both constants.
 */
export const LIVE_CHALLENGE_PACE = false;

/** For the build: is the pace setting shown? */
export const LIVE_CHALLENGE_PACE_SHOWN = LIVE_CHALLENGE_PACE && LIVE_CHALLENGE_CAREFUL_CLOCK;

/** For server code and tests: are new rooms made with a pace? */
export const paceSettingOn = () => carefulClockOn() && (globalThis.__LIVE_CHALLENGE_PACE__ ?? LIVE_CHALLENGE_PACE) === true;

/** For server code and tests: are new rooms made with the rule? */
export const fairGuessingOn = () => (globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ ?? LIVE_CHALLENGE_FAIR_GUESSING) === true;

/** For server code and tests (never folded by a build): is it on? */
export const carefulClockOn = () => (globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__ ?? LIVE_CHALLENGE_CAREFUL_CLOCK) === true;
