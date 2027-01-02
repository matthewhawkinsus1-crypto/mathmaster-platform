"use strict";

/**
 * THE SWITCH FOR READING AN UNTOUCHED TOOL ON A SECURE TEST AS UNANSWERED.
 * ON AS SHIPPED. Off, any number or yes/no value in a tool's saved work counts
 * as an answer, so a data modeling lab nobody touched is "answered and wrong".
 * On, the tool's own rule (shared/serverGrading/blankWork.mjs), the one its
 * Submit button follows, says whether the student entered anything.
 *
 * NO SCORE MOVES: work worth any credit is always an answer, whatever the rule
 * says. What moves is the "no answer yet" label, the answered count, and that
 * an unanswered item writes no mastery evidence when the Test is released, as
 * any unanswered item today. Going forward only: nothing stored is rewritten.
 *
 * Turning it off is a change here, reviewed and deployed with a release, as
 * PATH_ACTIVE_TIME_SWITCHES (functions/lib/pathActiveTime.js) is.
 */
const TEST_BLANK_ANSWER_SWITCHES = Object.freeze({
  useToolRule: true,
});

let switches = TEST_BLANK_ANSWER_SWITCHES;

/** Tests only: stand in other switch values; returns the function that puts them back. */
function standInTestBlankAnswerSwitchesForTest(values) {
  const before = switches;
  switches = Object.freeze({ ...TEST_BLANK_ANSWER_SWITCHES, ...values });
  return () => {
    switches = before;
  };
}

const testsUseToolBlankRule = () => switches.useToolRule === true;

module.exports = { TEST_BLANK_ANSWER_SWITCHES, standInTestBlankAnswerSwitchesForTest, testsUseToolBlankRule };
