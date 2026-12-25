import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useActionBarFocusReveal from '../common/useActionBarFocusReveal.js';
import CalculatorPanel from '../CalculatorPanel.jsx';
import MathText from '../common/MathText.jsx';
import MathDisplay from '../../MathDisplay.jsx';
import PathQuestionStimulus from '../student/PathQuestionStimulus.jsx';
import SolutionReviewPanel from '../../SolutionReviewPanel.jsx';
import LinearRegressionPanel from '../assessment/LinearRegressionPanel.jsx';
import SecureItemAccessSupports from '../assessment/SecureItemAccessSupports.jsx';
import SecureMathAnswerField from '../assessment/SecureMathAnswerField.jsx';
import TypedEntryNotice from '../common/TypedEntryNotice.jsx';
import { typedEntryNotice, withoutTrailingFullStop } from '../../../functions/shared/typedEntryGuard.mjs';
import { ANSWER_FORM_LOADING, answerFormHold, useAnswerFormRules } from '../../platform/interaction/useAnswerFormRules.js';
import { secureFieldTakesWords } from '../../platform/assessment/unfinishedAnswer.js';
import { withFollowThroughLabels } from '../../../functions/shared/followThroughNames.mjs';
import { useFollowThroughRules } from '../../platform/interaction/useFollowThroughRules.js';
import { normalizeInteractionInputProfile } from '../../platform/interaction/interactionContract.js';
import { SECURE_ACTIVITY_ROLE, secureAccessEntitlement, secureFigureLanguage } from '../../platform/assessment/secureItemAccess.js';
import { FigureWordsProvider } from '../../platform/language/figureReadings.js';
import { loadFigureWords } from '../../platform/language/figureSay.js';
import { GraphReadOutProvider, graphReadOutEntitled } from '../../platform/supports/graphReadOut.js';
import { toolsEntitlementFromProfile } from '../../platform/language/supportToolsEntitlement.js';
import { workedSolutionSupports } from '../../platform/supports/workedSolutionSupports.js';
import { speechAvailable } from '../../platform/language/speechText.js';
import { resolveExamCalculatorPolicy } from '../../platform/policies/examPolicyResolver.js';
import { resolveCalculatorPolicy } from '../../platform/policies/calculatorPolicy.js';
import { useRuleCourse } from '../../platform/policies/courseRuleContext.js';
import { questionFromToolPayload } from '../../platform/path/pathToolResponses.js';
import { engineActivityPolicyForMode, resolveQuestionRuntimePolicy } from '../../platform/assessment/questionRuntimePolicy.js';
import { readQuestionDraftFamily, restoreQuestionDrafts, subscribeToQuestionDrafts } from '../../questionDraftStorage.js';
// The Undo history stays on this device (persistedMathUndo.js).
import { withoutPersistedUndo } from '../../platform/workView/persistedMathUndo.js';
import { createToolWorkGate } from './toolWorkGate.js';
import { draftNormalizer, draftShape } from '../../tools/shared/toolDraftShape.js';
import { assessmentSupportProfile, getStudentSupportPresentation } from '../../studentSupport.js';
import { SUBMIT_VERB, submitActionLabel, submitTryCost } from '../../platform/student/submitCost.js';
import { checkpointOf, checkpointWorkKey } from '../../platform/supports/showTheStep/checkpointShape.js';

/*
 * THE SHARED RICH QUESTION RUNTIME.
 *
 * One way to render a MathMaster question that came from the server, wherever
 * it is met: a secure Test, a secure Retest, Corrections, and the teacher's
 * preview of a Test. The surfaces differ in AUTHORITY — who issued the item,
 * what the payload may contain, who grades it, when the verdict is released —
 * and that stays in each surface's container and on the server. They do not
 * differ in the question. A graphing item is the Graphing tool on all four.
 *
 *   tool item   (`pathToolId` + `tool`, built by the Path Tool Contract's
 *               allowlist and stripped of assistance for a secure mode)
 *               → QuestionEngine and the real registry tool, LAZY-loaded: a
 *               Test of response fields never downloads the engine, and a
 *               graphing item downloads the graphing tool and nothing else.
 *   field item  (`responseFields` / `choices`)
 *               → the secure response fields: choices are choices, numbers are
 *               typed as text so 3/4 is a legal answer.
 *
 * WHAT A MODE CHANGES — and nothing else changes. `runtimeMode` comes on the
 * payload from the server; resolveQuestionRuntimePolicy maps it onto the
 * activity policy QuestionEngine and every tool already enforce (hints, self
 * checks, outcome feedback, replacement). A Secure Test keeps every response
 * tool and loses every assistance capability; Corrections keeps the tool and
 * adds hints, immediate feedback and three tries. An unknown mode resolves to
 * Secure Test, never to practice.
 *
 * WHAT IT NEVER DOES. Decide correctness. The engine runs in server-grading
 * mode: it serializes the student's construction and hands it up; the verdict
 * (or, on a secure item, the absence of one) comes back from the server.
 *
 * WORK SURVIVES. A tool keeps its drafts under `draftKey` on the device (a
 * refresh, a Chromebook sleep, a dropped connection, a proctor lock), and its
 * raw construction plus those drafts go up with every autosave through
 * `onDraftChange`, so the item reopens on another device as it was left.
 *
 * ITS LANDMARK (`mainLandmark`, TT27). The item is the page's <main>. A teacher's
 * page already has one, and draws this inside it (the Test Cycle preview): there
 * it passes `mainLandmark={false}` and the item is a plain <div>, so the page has
 * one main and not a main inside a main. Every student surface leaves it at its
 * default, which draws the <main> it always drew.
 *
 * NAVIGATION MODE (`navigationMode`). A secure test the student moves around
 * in — Previous, Next, a question list, change any answer until Submit — has
 * no per-question "record" step: every answer is a draft the server grades
 * once, when the whole test is submitted. So in this mode nothing here
 * records, gates or continues. A field item has no button of its own (the
 * container's Previous/Next move on, and autosave keeps the answer); a Rich
 * Tool's final action is "Save answer", which hands the work to `onSubmit` to
 * be saved as a draft and always comes back with no result — so the engine
 * shows no verdict and leaves the tool open for more changes.
 */

const QuestionEngine = lazy(() => import('../../QuestionEngine.jsx'));
// SHOW THE STEP (SP-4b): a field's checkpoint, the step the student does in a
// tool before its answer box opens. Loaded only for a field that has one, from
// the engine's module (the step and the Step Algebra workspace it hands in).
const StepForPart = lazy(() => import('../../QuestionEngine.jsx').then((module) => ({ default: module.ShowTheStepForField })));
const NO_STEPS = Object.freeze({});

const belongsToDraft = (key, draftKey) => Boolean(draftKey) && (key === draftKey || String(key || '').startsWith(`${draftKey}:`));

const card = {
  background: 'var(--mm-surface)',
  border: '1px solid var(--mm-border)',
  borderRadius: 14,
  padding: 'clamp(18px, 4vw, 30px)',
  boxShadow: '0 5px 22px rgba(0,0,0,.07)',
};

const sectionLabelStyle = { color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase' };

/**
 * The instructional panels a mode allows, below whichever renderer ran. The
 * worked solution is the one panel every closed question uses
 * (SolutionReviewPanel), given only the review the server released, with
 * Read aloud and Translate from the student's own plan for this mode's
 * activity (Corrections: 'corrections'), and its heading under the item's h1.
 */
const InstructionalSupport = ({ policy, feedback, isToolItem, supportProfile = null }) => {
  const solutionSupports = useMemo(() => {
    let entitlement = null;
    try {
      entitlement = toolsEntitlementFromProfile(supportProfile, { activityRole: policy.activityRole || null, universalDesignRole: policy.activityRole || null });
    } catch {
      entitlement = null;
    }
    return workedSolutionSupports(entitlement, { speechReady: speechAvailable() });
  }, [supportProfile, policy.activityRole]);
  if (!feedback) return null;
  const caps = policy.capabilities;
  return (
    <>
      {/* A tool item's verdict is shown by QuestionEngine itself, from the
          feedback the container returned; a field item's is shown here. */}
      {!isToolItem && caps.immediateFeedback && (
        <div role="status" style={{ marginTop: 14, padding: 13, borderRadius: 9, background: feedback.isCorrect ? 'var(--mm-success-bg)' : 'var(--mm-error-bg)', color: feedback.isCorrect ? 'var(--mm-success-text)' : 'var(--mm-error-text)', lineHeight: 1.55 }}>
          <MathText>{feedback.message || (feedback.isCorrect ? 'Correct.' : 'Not yet.')}</MathText>
        </div>
      )}
      {caps.hints && feedback.hint && !feedback.isCorrect && (
        <div style={{ marginTop: 12, padding: 13, background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', borderRadius: 9, border: '1px solid var(--mm-warning-border)' }}>
          <strong style={{ display: 'block', marginBottom: 3 }}>Something to think about</strong>
          <MathText style={{ lineHeight: 1.55 }}>{feedback.hint}</MathText>
        </div>
      )}
      {caps.workedSolution && feedback.solutionReview && (
        <SolutionReviewPanel
          question={{ solutionReview: feedback.solutionReview }}
          wasCorrect={Boolean(feedback.isCorrect)}
          headingLevel={2}
          readAloud={solutionSupports.readAloud}
          translation={solutionSupports.translation}
        />
      )}
    </>
  );
};

/*
 * A FIELD ITEM'S SAVED ANSWER (the server's draft, or this device's copy of
 * it) is read back as the kinds the item writes: each response is what was
 * typed or chosen, and the regression panel's table a list of [x, y] rows of
 * typed cells. A response that is not one is dropped and its box opens
 * empty; a regression table that is not one is not restored. A cell that is
 * not a value stays a blank cell in its place. A valid answer comes back as
 * saved.
 */
const FIELD_RESPONSES_DRAFT = draftNormalizer(draftShape.map(draftShape.nullable(draftShape.cell())));
const regressionRow = draftShape.list(draftShape.cell({ or: '' }), { keepPositions: true });
const REGRESSION_DRAFT = draftNormalizer(draftShape.record({
  rows: draftShape.required(draftShape.list(draftShape.either(regressionRow, draftShape.record({ cells: draftShape.required(regressionRow) })))),
  ran: draftShape.boolean(),
}));
const restoredFieldResponses = (payload) => FIELD_RESPONSES_DRAFT(payload?.responses).value || {};
const restoredRegression = (payload) => {
  const saved = payload?.toolState?.linearRegression;
  return saved ? REGRESSION_DRAFT(saved).value || null : null;
};

/*
 * A FIELD ITEM. The secure response renderer: radio cards for choices; for a
 * typed answer, the math editor students use everywhere else, or a plain text
 * box where the server grader reads typed text and not the editor's LaTeX
 * (SecureMathAnswerField / secureAnswerEntry.js, which pins every case
 * against the real grader — 3/4 typed in the editor is accepted); the
 * regression calculator panel where the item permits it. On a secure item,
 * Read aloud / Translate / Vocabulary for the PROMPT ONLY, for a student
 * whose own support plan grants them on a test (SecureItemAccessSupports —
 * given the raw profile, because the flattened assessment profile loses the
 * plan's per-activity limits). Nothing here reads or computes correctness.
 */
// Part-by-part lines and buttons, as MultiAnswerGrader draws them.
const SR_ONLY = { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 };
const PART_LINE_STYLE = {
  display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 14px', padding: '10px 14px',
  borderRadius: '10px', background: 'var(--mm-surface-sunken)', color: 'var(--mm-text)', minWidth: 0, border: '2px solid var(--mm-border)',
};
const partButtonStyle = (enabled, quiet = false) => ({
  minHeight: '44px', padding: quiet ? '6px 14px' : '8px 18px', borderRadius: '8px',
  border: `2px solid ${enabled ? 'var(--mm-primary)' : 'var(--mm-border)'}`,
  background: enabled ? 'var(--mm-surface)' : 'var(--mm-surface-control-strong)',
  color: enabled ? 'var(--mm-primary-text)' : 'var(--mm-disabled-text)',
  fontSize: 'calc(15 * var(--mm-px))', fontWeight: 800, cursor: enabled ? 'pointer' : 'not-allowed',
});

const FieldItem = ({ question, policy, calculatorPolicy, studentSupportProfile, rawStudentSupportProfile = null, graphReadOut = false, draftKey = null, initialResponsePayload, busy, closed, feedback, attempt = null, navigationMode = false, calculatorInToolbar = false, examType = null, mainLandmark = true, partByPart = false, onSubmit, onDraftChange }) => {
  const Landmark = mainLandmark ? 'main' : 'div';
  const [responses, setResponses] = useState(() => restoredFieldResponses(initialResponsePayload));
  const [calculatorUsed, setCalculatorUsed] = useState(false);
  const [regressionState, setRegressionState] = useState(() => {
    const saved = restoredRegression(initialResponsePayload);
    return saved ? { ...saved, rows: saved.rows.map((row) => (Array.isArray(row) ? row : row.cells)) } : null;
  });
  // FIGURES IN THE STUDENT'S LANGUAGE (AX05, slice 3). Where a secure item
  // offers the student an authored translation of its prompt (Translate on
  // their plan: secureItemAccess.js secureFigureLanguage), its figures write
  // their screen-reader descriptions in that language, marked lang="es", from
  // the words QuestionEngine loads the same way for an assignment, under the
  // figure's own rule: no position while the item can be answered. Until the
  // words arrive, or in a language without them, the figures stay English.
  const figureLanguage = useMemo(
    () => (policy.secure ? secureFigureLanguage(question, rawStudentSupportProfile) : null),
    [policy.secure, question, rawStudentSupportProfile],
  );
  const [loadedFigureWords, setLoadedFigureWords] = useState(null);
  useEffect(() => {
    if (!figureLanguage) return undefined;
    let current = true;
    loadFigureWords(figureLanguage)
      .then((pack) => { if (current) setLoadedFigureWords({ language: figureLanguage, pack }); })
      .catch(() => { /* not loaded: the figures describe themselves in English */ });
    return () => { current = false; };
  }, [figureLanguage]);
  const figurePack = loadedFigureWords?.language === figureLanguage ? loadedFigureWords.pack : null;
  const authoredFields = useMemo(
    () => (question?.responseFields?.length ? question.responseFields : [{ id: 'answer', label: 'Answer', inputProfile: 'text' }]),
    [question?.responseFields],
  );
  // SP-3: a field that builds on an earlier one (its public `followThrough`
  // names which) shows the student's own value in its label, or "your slope …"
  // before there is one, on its box, its line and Review all parts. The rules
  // that read the value load only for such an item, and its action waits for
  // them. Only the student's own responses are read, never a key: the item
  // has none. With no followThrough, the fields themselves, and nothing loads.
  const followThrough = useFollowThroughRules(authoredFields);
  // The form a box asks for (answerForm, Q51/Q52), loaded only when such a box
  // is on screen; until it is in, those boxes hold their entry (useAnswerFormRules.js).
  useAnswerFormRules(authoredFields);
  const fields = useMemo(
    () => withFollowThroughLabels(authoredFields, responses, { value: followThrough.rules?.followThroughValue }),
    [authoredFields, responses, followThrough.rules],
  );
  const choices = Array.isArray(question?.choices) ? question.choices : [];
  // An entry left unfinished (`12 +`, `4*`) or longer than an answer may be
  // (typedEntryGuard.mjs; #557, #558) is said at its box. Where this item has
  // a Submit (Corrections), it is not submitted and no try is used. In a
  // secure test nothing is submitted per question: the draft is still saved as
  // typed, so nothing is lost, and the box says the entry will not be marked
  // right as it stands (the server refuses it at the close).
  const entryProblems = Object.fromEntries(fields.map((field) => {
    const typed = !(field.choices?.length || (fields.length === 1 && choices.length));
    // A box of words takes `12 +` as written; a text box that names a math
    // format holds mathematics, so there it is unfinished and its part is
    // not answered (unfinishedAnswer.js).
    const words = secureFieldTakesWords(field);
    // A box that asks for a form on top of the value (answerForm, public on the
    // field; answerFormRules.mjs) says so too: the grader refuses an entry
    // not in it.
    const message = typed
      ? (typedEntryNotice(responses[field.id], { words, tries: !navigationMode })
        || (words ? '' : answerFormHold(field, withoutTrailingFullStop(responses[field.id] ?? ''))))
      : '';
    // The loading sentence is not a verdict on the entry: nothing is appended to it.
    return [field.id, message && navigationMode && message !== ANSWER_FORM_LOADING ? `${message} As it stands it cannot be marked right.` : message];
  }));
  const locked = busy || closed;
  // SHOW THE STEP (SP-4b; docs/platform/SHOWING_THE_PROCESS.md section 5). A
  // field with a `checkpoint` asks for one step in a tool before its box
  // opens, as on the assignment's own runner: the same step, the same engine,
  // and the same line beside the answer (`<id>::step` among the responses),
  // so the draft and the recorded response carry it. No grader reads it.
  //   a secure Test       nothing says right or wrong: the box opens once the
  //                       step is done, as on a DOL;
  //   Corrections         "Check my step" says what is off, and after two
  //                       refusals "Answer without this step" opens the box;
  //   See every part      (the student's support) the box is open at once.
  //   at once
  // A closed item draws no step: there is nothing left to answer.
  const verdictsWithheld = policy.secure || !policy.capabilities?.immediateFeedback;
  const everyPartAtOnce = getStudentSupportPresentation(studentSupportProfile).everyPartAtOnce === true;
  const [stepStatus, setStepStatus] = useState(NO_STEPS);
  // A field that already had an answer when the item opened (a saved draft,
  // perhaps from another device) keeps its box open, showing that answer: the
  // step never locks an answer already given behind redoing it. Its step is
  // still drawn to be done; one that did not come with the draft is recorded
  // as nothing (no line), neither skipped nor done.
  const [answeredOnOpen] = useState(() => new Set(Object.entries(restoredFieldResponses(initialResponsePayload))
    .filter(([id, value]) => !id.endsWith('::step') && String(value ?? '').trim())
    .map(([id]) => id)));
  const stepOf = (field) => (closed ? null : checkpointOf(field));
  const stepIsOpen = (field) => everyPartAtOnce || !stepOf(field) || answeredOnOpen.has(field.id) || stepStatus[field.id]?.open === true;
  const reportStep = useCallback((id, status) => setStepStatus((current) => (
    current[id]?.open === status.open && current[id]?.done === status.done ? current
      // Settled as the box opens: an open box never asks for the cursor later.
      : { ...current, [id]: current[id]?.open && status.open ? { ...status, takesCursor: current[id].takesCursor } : status }
  )), []);
  const complete = fields.every((field) => String(responses[field.id] ?? '').trim() && stepIsOpen(field)) && !Object.values(entryProblems).some(Boolean);

  // PART BY PART (SP-1b; docs/platform/SHOWING_THE_PROCESS.md section 3), as
  // MultiAnswerGrader does it for a tool item: a field item of two or more
  // fields, answered by the student in a secure test, opens one field at a
  // time inside the item. A field before the open one that has an answer is
  // one line (its label, the answer and Change); a field after it is not
  // drawn; once every field has an answer, "Review all parts, then submit"
  // lists them all before the item's own action (or, in a test the student
  // moves around in, before the test's Next). Next part and Change save
  // nothing new and grade nothing: the draft is the responses, as before, so
  // a reload comes back to the first field with no answer. See every part at
  // once (a per-student support) and a closed item draw every field.
  const walkFields = partByPart === true && !closed && fields.length > 1
    && getStudentSupportPresentation(studentSupportProfile).everyPartAtOnce !== true;
  const fieldDone = (field) => Boolean(String(responses[field.id] ?? '').trim()) && !entryProblems[field.id] && stepIsOpen(field);
  const firstOpenField = () => fields.find((field) => !fieldDone(field))?.id ?? null;
  const [walk, setWalk] = useState(() => ({ open: firstOpenField(), focus: 0, announcement: '' }));
  // A field emptied since it was passed (a restored draft) opens again.
  const openFieldId = (walk.open !== null && fields.some((field) => field.id === walk.open)) ? walk.open : firstOpenField();
  const reviewHeading = 'Review all parts, then submit';
  const fieldPartName = (id) => `Part ${fields.findIndex((field) => field.id === id) + 1} of ${fields.length}`;
  const fieldState = (field) => {
    if (!walkFields) return 'open';
    if (field.id === openFieldId) return 'open';
    return fieldDone(field) ? 'answered' : 'hidden';
  };
  // Where Next part goes: the next field with no answer, else an earlier one,
  // else Review all parts.
  const nextField = (id) => {
    const index = fields.findIndex((field) => field.id === id);
    const waiting = [...fields.slice(index + 1), ...fields.slice(0, Math.max(0, index))].find((field) => !fieldDone(field));
    return waiting ? waiting.id : null;
  };
  const moveToField = (id) => setWalk((current) => ({
    open: id, focus: current.focus + 1, announcement: id === null ? reviewHeading : fieldPartName(id),
  }));
  // Focus goes to the new part's heading (or the review's), only after the
  // student moved, never on mount.
  const partFocusRef = useRef(null);
  useEffect(() => {
    if (!walk.focus) return;
    const target = partFocusRef.current;
    if (typeof target?.focus !== 'function') return;
    target.focus({ preventScroll: true });
    target.scrollIntoView?.({ block: 'nearest' });
  }, [walk.focus]);
  const inReview = walkFields && openFieldId === null;
  const supportUsage = (used = calculatorUsed) => ({ calculatorUsed: used, accommodations: studentSupportProfile?.accommodations || [], modifications: studentSupportProfile?.modifications || [] });

  const submit = async (event) => {
    event.preventDefault();
    // Part by part: Enter in the open field is Next part, once it has an
    // answer, and never records the item.
    if (walkFields && openFieldId !== null) {
      const open = fields.find((field) => field.id === openFieldId);
      if (open && fieldDone(open) && !locked) moveToField(nextField(openFieldId));
      return;
    }
    // Navigation mode: Enter in an answer box records nothing and moves
    // nowhere. The answer is already autosaving as a draft.
    if (navigationMode || !complete || locked) return;
    // SP-3: not until the follow-through rules that write its labels arrive.
    if (followThrough.pending) return;
    await onSubmit?.({ responses, toolState: { linearRegression: regressionState } }, supportUsage());
  };
  const updateResponse = (id, value) => {
    // While an answer is being recorded the item is already gone: a keystroke
    // here would autosave a draft onto the submitted item and show "Answer
    // saved" over the next question, which then appears empty.
    if (locked) return;
    setResponses((current) => {
      const next = { ...current, [id]: value };
      onDraftChange?.({ responses: next, toolState: { linearRegression: regressionState } }, supportUsage());
      return next;
    });
  };

  // Outside a secure test this is Corrections, where every press spends a try,
  // so it is Submit with what it costs, as everywhere else (D9; TC06). It said
  // "Check my answer", the word that never costs a try.
  const actionLabel = policy.secure
    ? (busy ? 'Recording securely…' : complete ? 'Record answer & continue' : 'Answer to continue')
    : (attempt
      ? submitActionLabel({ submitting: busy, cost: submitTryCost({ maximumAttempts: attempt.allowed, attemptCount: attempt.used }) })
      : (busy ? 'Submitting…' : SUBMIT_VERB));
  const enabled = complete && !locked && !followThrough.pending;

  return (
    <Landmark style={{ width: 'min(820px, 100%)', margin: '0 auto', padding: '28px 18px 64px', boxSizing: 'border-box' }}>
      <section style={card}>
        {policy.secure && <div style={sectionLabelStyle}>Secure exam question</div>}
        {/* Secure mode deliberately hides TEKS/domain labels while answering,
            but the mathematics itself must still render exactly as authored. */}
        <MathText as="h1" style={{ color: 'var(--mm-text-strong)', fontSize: 'clamp(calc(20 * var(--mm-px)), calc(4vw * var(--mm-text-scale, 1)), calc(27 * var(--mm-px)))', lineHeight: 1.45, margin: '10px 0 24px', fontWeight: 760 }}>{question.prompt}</MathText>
        {policy.secure && <SecureItemAccessSupports question={question} studentSupportProfile={rawStudentSupportProfile} />}
        {question.formulaLatex && <div style={{ background: 'var(--mm-surface-sunken)', padding: 12, borderRadius: 8, marginBottom: 18, overflowX: 'auto' }}><MathDisplay value={question.formulaLatex} /></div>}
        {/* The graph read-out (AX03): the stimulus graph read in full for a
            student whose plan gives it. Recorded with the item's
            accommodations (supportUsage), as every secure accommodation is. */}
        <GraphReadOutProvider enabled={graphReadOut}>
          <FigureWordsProvider pack={figurePack}>
            <PathQuestionStimulus stimulus={question.stimulus} />
          </FigureWordsProvider>
        </GraphReadOutProvider>
        {question.permittedTools?.includes('linearRegression') && <LinearRegressionPanel value={regressionState} onUsed={() => setCalculatorUsed(true)} onChange={(next) => {
          setRegressionState(next);
          if (locked) return; // the item is being recorded; see updateResponse
          onDraftChange?.({ responses, toolState: { linearRegression: next } }, supportUsage(true));
        }} />}
        <form onSubmit={submit}>
          <div style={{ display: 'grid', gap: 15 }} {...(walkFields ? { 'data-answer-part-count': fields.length } : {})}>
            {walkFields && <p role="status" data-part-announcer="true" style={SR_ONLY}>{walk.announcement}</p>}
            {inReview && (
              <h2 ref={partFocusRef} tabIndex={-1} style={{ margin: 0, color: 'var(--mm-text-strong)', fontSize: 'calc(17 * var(--mm-px))' }}>{reviewHeading}</h2>
            )}
            {fields.map((field, fieldIndex) => {
              const fieldChoices = field.choices?.length ? field.choices : fields.length === 1 ? choices : [];
              const state = fieldState(field);
              if (state === 'hidden') return null;
              if (state === 'answered') {
                const value = String(responses[field.id] ?? '');
                const chosen = fieldChoices.find((choice) => choice.id === value);
                const label = field.label || `Response ${fieldIndex + 1}`;
                return (
                  <div key={field.id} data-part-state="answered" data-part-id={field.id} data-part-index={fieldIndex} data-part-value={value} style={PART_LINE_STYLE}>
                    <MathText style={{ fontWeight: 800 }}>{`${label}${field.unit ? ` (${field.unit})` : ''}`}</MathText>
                    <span style={{ color: 'var(--mm-text-strong)', fontSize: 'calc(17 * var(--mm-px))', minWidth: 0, overflowWrap: 'anywhere' }}>
                      {chosen
                        ? <MathText>{chosen.label}</MathText>
                        : (normalizeInteractionInputProfile(field.inputProfile) || 'text') === 'text' ? value : <MathDisplay value={value} format="latex" inline />}
                    </span>
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => moveToField(field.id)}
                      // Named by the part, and starting with what it says (WCAG 2.5.3).
                      aria-label={`Change part ${fieldIndex + 1}, ${label}`}
                      style={{ ...partButtonStyle(!locked, true), marginLeft: 'auto' }}
                    >
                      Change
                    </button>
                  </div>
                );
              }
              const next = walkFields ? nextField(field.id) : undefined;
              const done = fieldDone(field);
              const step = stepOf(field);
              const stepKey = checkpointWorkKey(field.id);
              const boxOpen = stepIsOpen(field);
              return (
                <fieldset key={field.id} style={{ border: 0, padding: 0, margin: 0 }} {...(walkFields ? { 'data-part-state': 'open', 'data-part-id': field.id, 'data-part-index': fieldIndex, 'data-part-value': String(responses[field.id] ?? '') } : {})}>
                  {walkFields && (
                    <h2 ref={partFocusRef} tabIndex={-1} style={{ margin: '0 0 8px', color: 'var(--mm-text-strong)', fontSize: 'calc(15 * var(--mm-px))' }}>{fieldPartName(field.id)}</h2>
                  )}
                  <legend style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text)', marginBottom: 7 }}>
                    <MathText>{field.label || `Response ${fieldIndex + 1}`}{field.unit ? ` (${field.unit})` : ''}</MathText>
                  </legend>
                  {step ? (
                    <div style={{ marginBottom: 14 }}>
                      <Suspense fallback={<p role="status" style={{ margin: 0, color: 'var(--mm-text-muted)' }}>Loading the step…</p>}>
                        <StepForPart
                          checkpoint={field.checkpoint}
                          value={String(responses[stepKey] ?? '')}
                          onChange={(line) => updateResponse(stepKey, line)}
                          onStatus={(status) => reportStep(field.id, status)}
                          verdictsWithheld={verdictsWithheld}
                          optional={everyPartAtOnce}
                          carriedOver={answeredOnOpen.has(field.id)}
                          disabled={locked}
                          draftKey={draftKey ? `${draftKey}:step-${field.id}` : null}
                          partLabel={field.label || `Response ${fieldIndex + 1}`}
                        />
                      </Suspense>
                    </div>
                  ) : null}
                  {!boxOpen ? null : fieldChoices.length ? fieldChoices.map((choice) => {
                    const selected = responses[field.id] === choice.id;
                    return (
                      <label key={choice.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '12px 13px', marginBottom: 8, border: selected ? '2px solid var(--mm-primary)' : '1px solid var(--mm-border)', borderRadius: 9, cursor: 'pointer', background: selected ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)', boxShadow: selected ? '0 0 0 1px rgba(26,115,232,.08)' : 'none' }}>
                        <input type="radio" name={field.id} value={choice.id} checked={selected} disabled={locked} onChange={(event) => updateResponse(field.id, event.target.value)} style={{ marginTop: 3 }} />
                        <MathText style={{ lineHeight: 1.5 }}>{choice.label}</MathText>
                      </label>
                    );
                  }) : (
                    <SecureMathAnswerField
                      field={field}
                      value={responses[field.id] ?? ''}
                      onChange={(next) => updateResponse(field.id, next)}
                      readOnly={locked}
                      autoFocus={stepStatus[field.id]?.takesCursor !== false && (walkFields ? (walk.focus === 0 && field.id === openFieldId) : fieldIndex === 0)}
                      // Part by part: Enter in the open box is Next part once
                      // it has an answer (the math editor routes Enter only
                      // to a handler it is given). Otherwise nothing, as before.
                      onEnter={walkFields ? () => { if (fieldDone(field) && !locked) moveToField(nextField(field.id)); } : null}
                      ariaLabel={field.label || `Response ${fieldIndex + 1}`}
                      prompt={question?.prompt || ''}
                      // A practice exam's number line keeps its test's rule
                      // on mixed numbers; a course Test's does not (TS04).
                      examType={examType}
                    />
                  )}
                  {boxOpen ? <TypedEntryNotice message={locked ? '' : entryProblems[field.id]} entry={responses[field.id] ?? ''} /> : null}
                  {walkFields && (
                    <button type="button" disabled={!done || locked} onClick={() => moveToField(next)} style={{ ...partButtonStyle(done && !locked), marginTop: 10 }}>
                      {next === null ? 'Review all parts' : 'Next part'}
                    </button>
                  )}
                </fieldset>
              );
            })}
          </div>
          {/* Disabled is a token pair, not white on light grey: that read at
              about 1.4:1 in both themes, so "why can't I continue?" had no
              visible answer. In navigation mode there is no per-question
              action at all: nothing is gated on answering, and moving on is
              the container's Previous/Next. */}
          {!navigationMode && (!walkFields || inReview) && <button type="submit" disabled={!enabled} aria-busy={followThrough.pending || undefined} style={{ width: '100%', minHeight: 48, marginTop: 22, border: 0, borderRadius: 9, background: !enabled ? 'var(--mm-surface-control-strong)' : 'var(--mm-primary)', color: !enabled ? 'var(--mm-disabled-text)' : 'var(--mm-on-primary)', fontWeight: 900, cursor: !enabled ? 'not-allowed' : 'pointer' }}>{actionLabel}</button>}
        </form>
        <InstructionalSupport policy={policy} feedback={feedback} isToolItem={false} supportProfile={rawStudentSupportProfile || studentSupportProfile} />
      </section>
      {/* One calculator (H-19): where the exam toolbar has the graphing
          calculator, the item draws no second, scientific one. */}
      {!calculatorInToolbar && <CalculatorPanel policy={calculatorPolicy} onCalculatorOpened={() => setCalculatorUsed(true)} />}
    </Landmark>
  );
};

/*
 * A RICH TOOL ITEM. QuestionEngine and the authentic registry tool, in
 * server-grading mode, under the mode's activity policy.
 */
/*
 * On a secure Rich Tool item the engine's own support tray offers what a
 * secure item allows — Read aloud, Translate and Vocabulary, from the
 * student's own plan for a test — and nothing else: no Break it down and no
 * Help me say it. Vocabulary defines the PROMPT's words only
 * (`promptTermsOnly`: a tool's own word list — distribute, elimination,
 * shade — defines its method, so those words show as labels with no
 * definition, TS07), each with its definition and WITHOUT the
 * glossary's worked example (`showExamples: false`): an example applies the
 * word, and can apply it to exactly what the item asks. Both match the secure
 * field item's tray. A student with a glossary accommodation kept the terms
 * on a field item but lost them on a tool item (student pass 3, H-16). A
 * practice surface keeps its tray, examples included.
 */
const secureToolTrayEntitlement = (rawStudentSupportProfile) => {
  const entitlement = secureAccessEntitlement(rawStudentSupportProfile);
  return { tools: entitlement.tools, language: entitlement.language, showExamples: false, promptTermsOnly: true };
};

const ToolItem = ({ question, policy, calculatorPolicy, supportProfile, rawStudentSupportProfile = null, graphReadOut = false, draftKey, initialResponsePayload, busy, closed, closedMessage, feedback, attempt, executionScope, navigationMode = false, calculatorInToolbar = false, mainLandmark = true, itemFailure = null, onSubmit, onDraftChange }) => {
  const Landmark = mainLandmark ? 'main' : 'div';
  const latestRawRef = useRef(initialResponsePayload?.raw || null);
  const onSubmitRef = useRef(onSubmit);
  onSubmitRef.current = onSubmit;
  // Read at press time: the grader below is built once per item.
  const navigationModeRef = useRef(navigationMode);
  navigationModeRef.current = navigationMode;
  const onDraftChangeRef = useRef(onDraftChange);
  onDraftChangeRef.current = onDraftChange;
  const supportUsageRef = useRef({});
  const busyRef = useRef(busy);
  // The secure exam / Test Cycle host has the sticky action bar but not the
  // assignment screen's scroll-padding: Tab must not park a control under
  // it (S5, job H).
  const hostRef = useRef(null);
  useActionBarFocusReveal(hostRef);
  busyRef.current = busy || closed;

  // Server-held drafts go back onto this device BEFORE the engine mounts and
  // reads them, newest wins (restoreQuestionDrafts). The device copy of an
  // item the student worked on here is never overwritten by an older one.
  useState(() => {
    const drafts = Array.isArray(initialResponsePayload?.workspaceDrafts) ? initialResponsePayload.workspaceDrafts : [];
    const own = drafts.filter((entry) => belongsToDraft(entry?.key, draftKey));
    if (own.length) restoreQuestionDrafts(own);
    return null;
  });

  const emitDraft = useCallback(() => {
    if (busyRef.current || !onDraftChangeRef.current) return;
    onDraftChangeRef.current({
      responses: {},
      ...(latestRawRef.current ? { raw: latestRawRef.current } : {}),
      workspaceDrafts: draftKey ? withoutPersistedUndo(readQuestionDraftFamily(draftKey)) : [],
    }, supportUsageRef.current);
  }, [draftKey]);

  // The tool's raw construction, as its Path Tool Contract grades it: only
  // the student's work, or work the server does not hold (toolWorkGate).
  const [toolWorkGate] = useState(() => createToolWorkGate({ serverRaw: initialResponsePayload?.raw || null }));
  const handleRawWork = useCallback((raw) => {
    latestRawRef.current = raw && typeof raw === 'object' ? raw : null;
    if (toolWorkGate(latestRawRef.current)) emitDraft();
  }, [emitDraft, toolWorkGate]);

  // A tool's own draft writes that are the STUDENT's edits (not a workspace
  // writing back what it read on mount) also go up, coalesced: subscribers are
  // told synchronously, mid-keystroke, and must not do work there.
  useEffect(() => {
    if (!draftKey) return undefined;
    let timer = 0;
    const unsubscribe = subscribeToQuestionDrafts(({ key, edit }) => {
      if (!edit || !belongsToDraft(key, draftKey)) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => { timer = 0; emitDraft(); }, 0);
    });
    return () => { unsubscribe(); if (timer) window.clearTimeout(timer); };
  }, [draftKey, emitDraft]);

  const serverGrading = useMemo(() => ({
    pathToolId: question.pathToolId,
    // This host keeps a registry tool's live work (the secure autosave); a host
    // that does not ask for it (Live Challenge) is never sent it.
    publishToolWork: true,
    submit: async (rawWork, engineSupportUsage) => {
      supportUsageRef.current = engineSupportUsage || {};
      const raw = rawWork && typeof rawWork === 'object' ? rawWork : latestRawRef.current;
      const supportUsage = {
        calculatorUsed: Boolean(engineSupportUsage?.calculatorUsed),
        accommodations: supportProfile?.accommodations || [],
        modifications: supportProfile?.modifications || [],
      };
      if (navigationModeRef.current) {
        /*
         * "SAVE ANSWER" SAVES A DRAFT AND HANDS THE ENGINE NOTHING BACK.
         *
         * Whatever this resolves to becomes QuestionEngine's `feedback`, and
         * null is the one value that shows nothing and closes nothing: a
         * result box needs a feedback object, "question complete" needs
         * status 'correct', a closed question needs `expired` with no tries
         * left, and `blocked` prints its message as an alert. So the save's
         * own outcome never comes back through here — the container shows
         * whether it saved — and the tool stays open to be changed.
         */
        if (raw) latestRawRef.current = raw;
        try {
          await onSubmitRef.current?.({
            responses: {},
            ...(raw ? { raw } : {}),
            workspaceDrafts: draftKey ? withoutPersistedUndo(readQuestionDraftFamily(draftKey)) : [],
          }, supportUsage);
        } catch { /* the container reports a save that did not land */ }
        return null;
      }
      return (await onSubmitRef.current?.({ responses: {}, raw }, supportUsage)) || null;
    },
  // The grader is chosen by the server from what it stored; the tool id only
  // selects how the engine serializes work. Stable per item.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [question.questionInstanceId, question.pathToolId]);

  // The tool's own question shape, rebuilt from the public payload with the
  // answer fields simply absent (questionFromToolPayload). Keyed on the issued
  // instance so an attempt count update never resets the construction.
  const engineQuestion = useMemo(() => ({
    ...questionFromToolPayload(question),
    questionId: question.questionInstanceId,
    ...(question.calculatorPolicy ? { calculatorPolicy: question.calculatorPolicy } : {}),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [question.questionInstanceId, question.pathToolId]);

  const activityPolicy = useMemo(() => engineActivityPolicyForMode(policy.mode), [policy.mode]);
  // Stable per profile: the engine re-reads its tray when this object changes.
  const trayEntitlement = useMemo(
    () => (policy.secure ? secureToolTrayEntitlement(rawStudentSupportProfile) : null),
    [policy.secure, rawStudentSupportProfile],
  );
  // The calculator is the assessment's, not the tool's: a course Test's
  // blueprint setting, an item's own, or the student's documented
  // accommodation — exactly as for a field item.
  const assessmentContext = useMemo(() => ({
    mode: calculatorPolicy?.available ? calculatorPolicy.mode : 'none',
    forceAvailable: Boolean(calculatorPolicy?.available),
    accommodationOverride: calculatorPolicy?.source === 'accommodation',
  }), [calculatorPolicy?.available, calculatorPolicy?.mode, calculatorPolicy?.source]);

  return (
    <Landmark ref={hostRef} data-rich-question-runtime={policy.mode} data-path-tool={question.pathToolId} style={{ width: 'min(1180px, 100%)', margin: '0 auto', padding: '18px 14px 64px', boxSizing: 'border-box', minWidth: 0, overflowX: 'clip' }}>
      {policy.secure && <div style={{ ...sectionLabelStyle, margin: '0 4px 8px' }}>Secure exam question</div>}
      <Suspense fallback={<p role="status" style={{ padding: 30, textAlign: 'center', color: 'var(--mm-text-muted)' }}>Opening the math workspace…</p>}>
        <QuestionEngine
          calculatorInToolbar={calculatorInToolbar}
          question={engineQuestion}
          questionRecord={{
            status: Number(attempt?.used || 0) > 0 ? 'attempted' : 'unattempted',
            attemptCount: Number(attempt?.used || 0),
          }}
          maximumAttempts={Number(attempt?.allowed) || activityPolicy.attempts}
          activityRole={activityPolicy.role}
          activityPolicy={activityPolicy}
          studentProfile={supportProfile}
          supportEntitlement={trayEntitlement}
          graphReadOut={graphReadOut}
          showStandardBadge={false}
          draftKey={draftKey}
          assessmentContext={assessmentContext}
          // On a secure item the final action records the one answer and the
          // verdict is withheld: it is called that, not "Check". In a test the
          // student moves around in, it saves a draft, and says so.
          submitLabel={policy.secure ? (navigationMode ? 'Save answer' : 'Record answer') : null}
          // Saving a draft in a test the student moves around in costs nothing:
          // no "1 of 1 try left" over it (RUN-4).
          showTriesCount={!navigationMode}
          serverGrading={serverGrading}
          onResponseStateChange={handleRawWork}
          assignmentLocked={Boolean(closed)}
          assignmentLockedMessage={closedMessage || null}
          executionScope={executionScope}
          // A secure Test item's multi-part answer opens one part at a time
          // inside the item (MultiAnswerGrader, part by part): the item
          // boundary is unchanged. Corrections and the teacher's preview of a
          // Test show every part.
          partByPart={policy.secure && executionScope === 'student'}
          secureTest={policy.secure}
          // The host's words for an item that cannot be drawn (`itemFailure`,
          // see the export below): a tool that throws inside the engine meets
          // them too, and not the engine's own panel.
          {...(itemFailure ? {
            moduleFailuresToHost: true,
            resolutionTechnicalDetails: itemFailure.technicalDetails !== false,
            resolutionSavedWorkNote: itemFailure.savedWorkNote || '',
          } : {})}
          onGrade={async () => null}
        />
      </Suspense>
      <InstructionalSupport policy={policy} feedback={feedback} isToolItem supportProfile={rawStudentSupportProfile || supportProfile} />
    </Landmark>
  );
};

export default function RichQuestionRuntime({
  question,
  mode = null,
  draftKey = null,
  initialResponsePayload = null,
  busy = false,
  // Corrections: the item is closed (answered correctly or out of tries).
  closed = false,
  closedMessage = '',
  // The server's latest result for this item, where the mode releases one.
  feedback = null,
  attempt = null,
  // Exam calculator inputs (secure modes). Without `examType` the calculator
  // follows the mode's activity policy and the item's own setting.
  examType = null,
  sessionCalculatorMode = null,
  accommodationConfirmed = false,
  studentSupportProfile = null,
  executionScope = 'student',
  // A secure test the student moves around in (see the header): no
  // per-question record step, and `onSubmit` only saves a draft.
  navigationMode = false,
  // The host's toolbar has the item's calculator (SecureExamContainer).
  calculatorInToolbar = false,
  // The item is the page's <main>, as every student surface has it. A teacher's page has one
  // already and passes false: the item is then a plain <div> (see ITS LANDMARK, above).
  mainLandmark = true,
  // { savedWorkNote, technicalDetails }: what the host says when an item
  // cannot be drawn, as its own QuestionResolutionBoundary says it (a secure
  // Test: SecureExamQuestionPlayer). A tool item's engine says the same, in
  // place of its own panel, which promises the grade and offers to start the
  // question fresh.
  itemFailure = null,
  onSubmit,
  onDraftChange,
}) {
  const policy = useMemo(() => resolveQuestionRuntimePolicy(mode || question?.runtimeMode), [mode, question?.runtimeMode]);
  // On a secure item the student keeps every ACCESS accommodation and loses
  // every construct change (assessmentSupportProfile).
  const supportProfile = useMemo(
    () => (policy.secure && studentSupportProfile ? assessmentSupportProfile(studentSupportProfile) : studentSupportProfile),
    [policy.secure, studentSupportProfile],
  );
  const ruleCourse = useRuleCourse();
  const calculatorPolicy = useMemo(() => {
    if (!question) return null;
    if (examType) {
      return resolveExamCalculatorPolicy({
        examType,
        // A course test's blueprint names a session-wide calculator setting; it
        // travels on the session, not on each item.
        questionSpec: { ...question, sessionCalculatorMode },
        studentSupportProfile: supportProfile,
        accommodationConfirmed,
        course: ruleCourse,
        isComputationSkill: question.assessedConstruct === 'computation',
      });
    }
    return resolveCalculatorPolicy({
      questionSpec: question,
      activityPolicy: engineActivityPolicyForMode(policy.mode),
      studentSupportProfile: supportProfile,
      course: ruleCourse,
    });
  }, [question, examType, sessionCalculatorMode, supportProfile, accommodationConfirmed, policy.mode, ruleCourse]);
  // GRAPH READ-OUT (AX03), from the student's OWN plan — the flattened
  // assessment profile has lost its per-activity limits — for a test on a
  // secure item (as secureItemAccess.js decides the language tools), else for
  // the mode's activity.
  const graphReadOut = useMemo(
    () => graphReadOutEntitled(studentSupportProfile, { activityRole: policy.secure ? SECURE_ACTIVITY_ROLE : policy.activityRole || null }),
    [studentSupportProfile, policy.secure, policy.activityRole],
  );

  if (!question) return <div style={{ padding: 36, textAlign: 'center', color: 'var(--mm-text-muted)' }}>Preparing the next secure item…</div>;

  if (question.pathToolId) {
    return (
      <ToolItem
        question={question}
        policy={policy}
        calculatorPolicy={calculatorPolicy}
        supportProfile={supportProfile}
        rawStudentSupportProfile={studentSupportProfile}
        graphReadOut={graphReadOut}
        draftKey={draftKey}
        initialResponsePayload={initialResponsePayload}
        busy={busy}
        closed={closed}
        closedMessage={closedMessage}
        feedback={feedback}
        attempt={attempt}
        executionScope={executionScope}
        navigationMode={navigationMode}
        calculatorInToolbar={calculatorInToolbar}
        mainLandmark={mainLandmark}
        itemFailure={itemFailure}
        onSubmit={onSubmit}
        onDraftChange={onDraftChange}
      />
    );
  }
  return (
    <FieldItem
      // A secure test's student opens a field item of several fields one part
      // at a time (SP-1b), as its tool item does; Corrections and a teacher's
      // preview draw every field.
      partByPart={policy.secure && executionScope === 'student'}
      question={question}
      policy={policy}
      calculatorPolicy={calculatorPolicy}
      studentSupportProfile={supportProfile}
      rawStudentSupportProfile={studentSupportProfile}
      graphReadOut={graphReadOut}
      draftKey={draftKey}
      initialResponsePayload={initialResponsePayload}
      busy={busy}
      closed={closed}
      feedback={feedback}
      attempt={attempt}
      navigationMode={navigationMode}
      calculatorInToolbar={calculatorInToolbar}
      examType={examType}
      mainLandmark={mainLandmark}
      onSubmit={onSubmit}
      onDraftChange={onDraftChange}
    />
  );
}
