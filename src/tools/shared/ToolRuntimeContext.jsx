import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import './blankSubmit.css';

const DEFAULT_RUNTIME = {
  showImmediateFeedback: true,
  questionTerminal: false,
  // Several labs were built as a developer bench and draw the expected result
  // next to the input that asks for it — the intersection point of a system,
  // the composed value of f(g(x)), the product on the complex plane. That is
  // correct for a teacher previewing a tool and ruins the item for a student,
  // so answers stay hidden unless a surface explicitly opts in.
  revealAnswers: false,
  // WHETHER A TOOL MAY OFFER ITS HINTS AT ALL.
  //
  // The activity decides, never the tool or the question: a DOL, quiz or test
  // carries `hintsAllowed: false` in its policy, and every hint affordance in
  // a registry tool reads it from here. Recording a hint's use is not enough —
  // on an exit ticket the hint itself is the help the activity withholds.
  // Defaults to allowed, so a surface with no activity (the tools lab, a
  // teacher's bench) keeps the hints it always had.
  hintsAllowed: true,
  // Who to tell when a hint is revealed somewhere the tool itself does not
  // see — the Work View Help drawer. QuestionEngine passes its hint recorder;
  // outside an activity there is nobody to tell.
  onHintUsed: null,
  // ONE HINT LADDER PER QUESTION (student pass 3, HELP-10). Where the host
  // carries the platform's hint ladder (QuestionEngine's 💡 Hint), a tool's
  // HintPanel hands its rungs to it through this (toolHintChannel.js publish)
  // and shows no ladder of its own: the platform's release rule and leak guard
  // then apply to them. Null where the host has no ladder (the tools lab, a
  // server-graded host), and the tool keeps its own panel.
  publishHints: null,
  // THE PLATFORM'S OUTCOME FOR THE LATEST ATTEMPT, SHOWN BESIDE THE TOOL'S OWN
  // VERDICT (PQ-022; see attemptOutcomeSlots.js). `attemptOutcomeSlots` is the
  // registry a verdict area joins while mounted; `attemptOutcome` is
  // { slot, text, detail, tone } when QuestionEngine hands an outcome to one of
  // them. Both null outside a question (the tools lab), and the outcome is
  // null whenever QuestionEngine shows it in its own box — or shows nothing,
  // as on a DOL before feedback is released.
  attemptOutcome: null,
  attemptOutcomeSlots: null,
  // The channel a tool reports its LIVE raw work through (see
  // useReportToolWork.js). QuestionEngine turns it into the response a
  // deadline checkpoint carries; outside an assignment it is a no-op.
  reportWork: null,
  // WHAT THE TOOL'S FINAL ACTION IS CALLED, WHEN THE HOST SAYS SO.
  //
  // On a secure Test the tool's "Check construction" does not check anything:
  // it records the student's one answer and moves on, and the verdict is
  // withheld until the teacher releases it. A button that says "Check" there
  // invites a student to press it to see whether they are right — and lose
  // the item. A secure host names the action ("Record answer"); null keeps
  // each tool's own wording everywhere else.
  submitLabel: null,
  // WHAT THE TOOL'S FINAL ACTION COSTS, when it spends one of the question's
  // tries (student pass 3, RUN-4; decision D9: "Submit" always spends a try,
  // "Check" never does). QuestionEngine passes the phrase ("uses 1 of 3
  // tries", "last try", "your only try") to a standalone registry tool, whose
  // final action records an attempt; the tool's button then reads "Submit —
  // uses 1 of 3 tries". A composed question's stage check records nothing, so
  // it is given no cost and keeps its own "Check …". A host label wins.
  submitCost: null,
  // Whether this question's tries never run out (an assignment that declares
  // unlimited attempts, or a host whose tries do not expire). A tool reads it
  // only to stop offering an action that could just record a sure miss.
  triesUnlimited: false,
  // WHETHER THE ACTIVITY WITHHOLDS VERDICTS, as the activity says it.
  //
  // `showImmediateFeedback` above is false for two different reasons: the
  // activity withholds verdicts (a secure Test, a DOL before release), OR the
  // tool is server-graded and has no answer key to judge with. A tool that
  // judges from the student's own work (Step Algebra checks a move against the
  // equation it was applied to) needs only the first: on Corrections and My
  // Math Path practice it keeps its move coaching. Defaults to not withheld.
  verdictsWithheld: false,
  // WHETHER A TEACHER IS THE ONE LOOKING (a lesson or test preview). Teacher
  // policy copy, such as Step Algebra's "Support 3 · Standard" and its level
  // sentence, is for them; a student reads student words or nothing (pass 3,
  // Q-12). Defaults to a student, so no surface shows policy by accident.
  teacherView: false,
  // WHAT A HINT COSTS, in the host's words (HELP-17): the platform's sentence,
  // or Recovery's own ("…this question then won't count toward unlocking").
  // Null outside a question; the tool then says the platform's sentence.
  hintCost: null,
  // AN ASSIGNMENT'S SWITCH FOR GRAPHING'S "YOUR LINE: y = …" READOUT
  // (lessonSupports.lineReadout; graphing2/lineReadoutPolicy.js): "hidden"
  // hides it on every graphing item of the assignment. Null leaves each item
  // to its own setting and the tool's rule.
  lineReadout: null,
  // NOTHING ENTERED YET, SO NOTHING TO SUBMIT (functions/shared/serverGrading/
  // blankWork.mjs). `blankSubmit` is true while the tool's live work holds no
  // answer: its final button then says so and does nothing. `workIsBlank`
  // judges the work of one press (useToolSubmission). Both are null/false
  // where the host names the action itself (a secure Test lets a student save
  // and move on) and outside a question.
  blankSubmit: false,
  workIsBlank: null,
};

const ToolRuntimeContext = createContext(DEFAULT_RUNTIME);

export const ToolRuntimeProvider = ({ showImmediateFeedback = true, revealAnswers = false, questionTerminal = false, hintsAllowed = true, onHintUsed = null, publishHints = null, attemptOutcome = null, attemptOutcomeSlots = null, reportWork = null, submitLabel = null, submitCost = null, triesUnlimited = false, verdictsWithheld = false, teacherView = false, hintCost = null, lineReadout = null, blankSubmit = false, workIsBlank = null, children }) => (
  <ToolRuntimeContext.Provider value={{
    showImmediateFeedback: Boolean(showImmediateFeedback),
    revealAnswers: Boolean(revealAnswers),
    questionTerminal: Boolean(questionTerminal),
    // Only an explicit `false` withholds hints, the same reading QuestionEngine
    // gives the policy field (`hintsAllowed !== false`).
    hintsAllowed: hintsAllowed !== false,
    onHintUsed: typeof onHintUsed === 'function' ? onHintUsed : null,
    publishHints: typeof publishHints === 'function' ? publishHints : null,
    attemptOutcome: attemptOutcome && typeof attemptOutcome === 'object' ? attemptOutcome : null,
    attemptOutcomeSlots: attemptOutcomeSlots || null,
    reportWork: typeof reportWork === 'function' ? reportWork : null,
    submitLabel: typeof submitLabel === 'string' && submitLabel.trim() ? submitLabel.trim() : null,
    submitCost: typeof submitCost === 'string' && submitCost.trim() ? submitCost.trim() : null,
    triesUnlimited: triesUnlimited === true,
    verdictsWithheld: verdictsWithheld === true,
    teacherView: teacherView === true,
    hintCost: typeof hintCost === 'string' && hintCost.trim() ? hintCost.trim() : null,
    lineReadout: lineReadout === 'hidden' ? 'hidden' : null,
    blankSubmit: blankSubmit === true,
    workIsBlank: typeof workIsBlank === 'function' ? workIsBlank : null,
  }}>
    {children}
  </ToolRuntimeContext.Provider>
);

export const useToolRuntimeContext = () => useContext(ToolRuntimeContext);

// Convenience for the many render sites that only care whether the worked
// answer may be shown. Defaults to hidden outside a provider.
export const useRevealAnswers = () => useContext(ToolRuntimeContext).revealAnswers === true;

// Whether a teacher is the one looking (teacher policy copy is shown only
// then). Defaults to a student outside a provider.
export const useTeacherView = () => useContext(ToolRuntimeContext).teacherView === true;

// Convenience for every hint affordance. Defaults to allowed outside a provider.
export const useHintsAllowed = () => useContext(ToolRuntimeContext).hintsAllowed !== false;

/** What a tool's final button says while nothing has been entered. */
export const BLANK_SUBMIT_LABEL = 'Submit — enter an answer first';

// The label of a tool's final action: the host's (a secure "Record answer")
// where one is set; "Submit — <cost>" where the action spends one of the
// question's tries (D9); the tool's own everywhere else (a composed stage's
// free check, the tools lab).
export const useSubmitLabel = (ownLabel) => {
  const { submitLabel, submitCost, blankSubmit } = useContext(ToolRuntimeContext);
  if (submitLabel) return submitLabel;
  if (blankSubmit) return BLANK_SUBMIT_LABEL;
  return submitCost ? `Submit — ${submitCost}` : ownLabel;
};

// What a sentence calls that button ("press Submit again"), so the words
// beside it match it (D9): the host's label where it names the action, the
// word "Submit" where the press spends a try, the tool's own word elsewhere.
// The same three cases as useSubmitLabel, without the cost.
export const useSubmitActionName = (ownName) => {
  const { submitLabel, submitCost } = useContext(ToolRuntimeContext);
  if (submitLabel) return submitLabel;
  return submitCost ? 'Submit' : ownName;
};

// The same words on a JSX button: <SubmitText>Check my sort</SubmitText>
// reads "Submit — uses 1 of 3 tries" where that press spends a try, and the
// tool's own words everywhere else.
//
// While nothing is entered it also closes the button it sits in, for every
// tool at once: `aria-disabled` rather than `disabled`, so a student on a
// keyboard still reaches it and hears why, and the press goes nowhere — not
// even to a tool's own "Submit anyway?" question.
//
// A pressed button's name is not read again, so a press is answered in a
// status region that is there before it (beside the button's own dialog when
// it is in one: a modal hides the page behind it from a screen reader).
export const BLANK_SUBMIT_STATUS = 'Nothing is entered yet. Enter an answer first.';
const openBlankStatus = (button) => {
  const region = document.createElement('div');
  region.className = 'mm-sr-only';
  region.setAttribute('role', 'status');
  region.setAttribute('data-mm-blank-status', '');
  (button.closest('[role="dialog"]') || document.body).append(region);
  return region;
};
// `useBlankSubmitRef` is the closing alone, for a button that writes its own
// `useSubmitLabel` text: put it on the button.
export const useBlankSubmitRef = () => {
  const { blankSubmit } = useContext(ToolRuntimeContext);
  const ref = useRef(null);
  useEffect(() => {
    const button = blankSubmit ? ref.current?.closest('button') : null;
    if (!button) return undefined;
    button.setAttribute('aria-disabled', 'true');
    button.setAttribute('data-mm-blank-submit', '');
    const region = openBlankStatus(button);
    let speaking = null;
    const stopPress = (event) => {
      event.preventDefault();
      event.stopPropagation();
      // Emptied first, so a second press is said again.
      region.textContent = '';
      clearTimeout(speaking);
      speaking = setTimeout(() => { region.textContent = BLANK_SUBMIT_STATUS; }, 60);
    };
    button.addEventListener('click', stopPress);
    return () => {
      clearTimeout(speaking);
      region.remove();
      button.removeAttribute('aria-disabled');
      button.removeAttribute('data-mm-blank-submit');
      button.removeEventListener('click', stopPress);
    };
  }, [blankSubmit]);
  return ref;
};
// `ownWords`: the button says something else first ("Use RREF technology
// first"), and is still closed while nothing is entered.
export const SubmitText = ({ children, ownWords = false }) => {
  const submitText = useSubmitLabel(children);
  const label = ownWords ? children : submitText;
  const { blankSubmit } = useContext(ToolRuntimeContext);
  const textRef = useBlankSubmitRef();
  return blankSubmit ? <span ref={textRef}>{label}</span> : label;
};
// The final button of a tool that greys it until its work is complete. With
// nothing entered it is closed as every other tool's is, not `disabled`: a
// disabled button is skipped by Tab and answers no press. Once something is
// entered, the tool's own `disabled` holds again.
export const SubmitButton = ({ disabled = false, children, ...props }) => {
  const { blankSubmit } = useContext(ToolRuntimeContext);
  return <button {...props} disabled={disabled && !blankSubmit}>{children}</button>;
};

/*
 * A tool's Work View rail carries its final action as `primaryActions`, under
 * the tool's own words ("Check graph"). Where the host names that action or it
 * spends a try, the rail says what the button says. An action that does not
 * record an attempt opts out with `spendsTry: false`. With nothing entered the
 * rail's action is closed and says so, as the button is.
 */
export const relabelToolPrimaryActions = (capabilities, { submitLabel = null, submitCost = null, blankSubmit = false } = {}) => {
  if (!capabilities || typeof capabilities !== 'object' || (!submitLabel && !submitCost && !blankSubmit)) return capabilities;
  const actions = capabilities.primaryActions;
  if (!actions) return capabilities;
  const label = submitLabel || (blankSubmit ? BLANK_SUBMIT_LABEL : `Submit — ${submitCost}`);
  const closed = blankSubmit ? { disabled: true } : {};
  const relabel = (action) => (action && typeof action === 'object' && action.spendsTry !== false ? { ...action, label, ...closed } : action);
  return { ...capabilities, primaryActions: Array.isArray(actions) ? actions.map(relabel) : relabel(actions) };
};

// The host's label alone (null when the tool keeps its own), for a tool whose
// wording around that action — a panel title — must not say "Check" either.
export const useHostSubmitLabel = () => useContext(ToolRuntimeContext).submitLabel || null;

/*
 * A NESTED TOOL WHOSE PRESS SPENDS NO TRY (TL29, finding C1-88).
 *
 * The host tells every tool beneath it what its final action costs — and
 * reaches a tool the host does not mount itself: the Systems Workspace is one
 * registry tool, so its rewrite step's relation solver, and the number line
 * that solver asks for once an inequality is solved, inherit "uses 1 of 3
 * tries". That number line's button only RECORDS the graph for the solver to
 * grade at the host's own Submit, so "Submit — uses 1 of 3 tries" on it
 * frightens a student with a cost they never pay. Under this scope the cost is
 * gone and the button keeps its own word ("Check"; a secure host's label
 * still wins). Everything else the host said — hints, verdict policy, the
 * outcome slots — passes through untouched.
 */
export const NoTryCostScope = ({ children }) => {
  const runtime = useContext(ToolRuntimeContext);
  const value = useMemo(() => (runtime.submitCost || runtime.workIsBlank ? { ...runtime, submitCost: null, blankSubmit: false, workIsBlank: null } : runtime), [runtime]);
  return <ToolRuntimeContext.Provider value={value}>{children}</ToolRuntimeContext.Provider>;
};

// The activity's hint recorder, or null. Defaults to null outside a provider.
export const useHintUseReporter = () => useContext(ToolRuntimeContext).onHintUsed || null;

// Where a tool's rungs go when the host carries the platform ladder, or null.
export const useToolHintPublisher = () => useContext(ToolRuntimeContext).publishHints || null;

// Whether a tool shows a hint ladder of its own: hints allowed, and no
// platform ladder to hand them to. Every tool-owned hint surface (the panel,
// a Work View Help that is only hints) reads this.
export const useOwnHintLadder = () => {
  const runtime = useContext(ToolRuntimeContext);
  return runtime.hintsAllowed !== false && !runtime.publishHints;
};

// WHETHER THE TOOL MAY SHOW ITS METHOD (student pass 3, R-10).
//
// A TaskCard's "How to do this" steps are the method the item measures —
// Matrix Lab's exit ticket listed the singular-matrix decision rule. Where the
// activity withholds hints or verdicts (a DOL, quiz or test, a section
// recovery), the method is withheld with them: only directions that say how
// to work the controls stay. Defaults to shown outside a provider.
export const useMethodWithheld = () => {
  const runtime = useContext(ToolRuntimeContext);
  return runtime.hintsAllowed === false || runtime.verdictsWithheld === true;
};

export default ToolRuntimeContext;
