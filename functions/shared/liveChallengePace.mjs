/*
 * A PACE IN PLACE OF SECONDS (LC-2, step 3 of LC-19; LIVE_CHALLENGE_PACE).
 *
 * With the clock taken from the question, a teacher no longer picks seconds.
 * They pick how many times the careful seconds a round runs:
 *
 *   Quick 1.5 · Regular 2 · More time 3 · No clock (the room's timing mode
 *   "pace": a round with no deadline).
 *
 * A room made while the switch is on carries its pace (`clockPace`) and keeps
 * it. A room without one keeps the rule it was made under. `roundSeconds` still
 * holds a setting for whatever reads it: 30, 45 or 90, never what a round runs.
 *
 * Pure: shared by the server, the console and tests.
 */
export const CLOCK_PACE = /* @__PURE__ */ Object.freeze({ QUICK: 'quick', REGULAR: 'regular', MORE: 'more' });

/** The clock is this many times the careful seconds. */
export const PACE_TIMES_CAREFUL = /* @__PURE__ */ Object.freeze({ quick: 1.5, regular: 2, more: 3 });

/** The number of seconds stored beside a pace, and what the setup holds for it. */
export const PACE_SETTING_SECONDS = /* @__PURE__ */ Object.freeze({ quick: 30, regular: 45, more: 90 });

export const PACE_LABEL = /* @__PURE__ */ Object.freeze({ quick: 'Quick', regular: 'Regular', more: 'More time' });
export const NO_CLOCK_LABEL = 'No clock';

export const isClockPace = (value) => Object.hasOwn(PACE_TIMES_CAREFUL, String(value));

/**
 * The pace of a room, a memory or a request: its own, or the one its seconds
 * stood for. 45 or fewer was the usual clock and 60 or more a longer one, so a
 * game saved at 20 or 30 seconds is Regular, never Quick.
 */
export const paceOf = ({ clockPace, roundSeconds } = {}) => {
  if (isClockPace(clockPace)) return String(clockPace);
  return Number(roundSeconds) >= 60 ? 'more' : 'regular';
};

/** The pace the setup shows for the setting it holds (30, 45 or 90). */
export const paceOfSetting = (seconds) => (Number(seconds) >= 60 ? 'more' : Number(seconds) > 30 ? 'regular' : 'quick');

/** "Regular", or "No clock" for a game whose rounds have no deadline. */
export const paceLabelOf = (game = {}) => (game.timingMode === 'pace' ? NO_CLOCK_LABEL : PACE_LABEL[paceOf(game)]);
