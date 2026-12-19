/**
 * SUBMIT BY ITSELF WHEN THE WORK IS SOLVED (Live Challenge step algebra).
 *
 * In a speed game a student who has isolated the variable has nothing left to
 * decide, so pressing Submit is only lost time. A host that asks for it
 * (QuestionEngine `autoSubmitWhenSolved`) has the finished work sent through
 * the same path the button uses, once per piece of finished work, after a
 * short visible "sending" moment (AUTO_SUBMIT_DELAY_MS).
 *
 * THREE THINGS KEEP IT NARROW:
 *   - an explicit list of tools (AUTO_SUBMIT_TOOLS), step algebra only: never
 *     "every tool a round can deal";
 *   - a POSITIVE verdict: the shared check says the work is finished AND graded
 *     correct (`isCorrect === true`). A tool that reports complete with no
 *     verdict, or a wrong one, is never sent for the student;
 *   - the button's own refusals (submitIsBlocked), one predicate for both: what
 *     the Submit button will not send, auto-submit will not send.
 */

// The tools a Live Challenge round may send for the student. Add one here, with
// its own test, on purpose.
export const AUTO_SUBMIT_TOOLS = Object.freeze(['stepAlgebra']);

// Long enough that the student sees their finished answer and the "sending"
// note, and that Undo still works in the moment; short enough to be a speed-up
// (a round is a minute or more).
export const AUTO_SUBMIT_DELAY_MS = 500;

/**
 * Will the Submit button refuse this work? The button is disabled by exactly
 * this, and auto-submit uses it too.
 */
export const submitIsBlocked = ({
  isComplete = false, followThroughLoading = false, submitting = false, locked = false,
  scaffoldRequired = false, contextScaffoldRequired = false, pausedByAnotherTab = false,
} = {}) => (
  !isComplete || followThroughLoading || submitting || locked
  || scaffoldRequired || contextScaffoldRequired || pausedByAnotherTab
);

export const shouldAutoSubmitWhenSolved = ({
  enabled = false, toolId = null, isCorrect = null, responseKey = '', submittedKey = null, ...guards
} = {}) => (
  enabled === true
  && AUTO_SUBMIT_TOOLS.includes(toolId)
  && !submitIsBlocked(guards)
  && isCorrect === true
  && String(responseKey ?? '') !== String(submittedKey ?? '\u0000no key')
);

export default shouldAutoSubmitWhenSolved;
