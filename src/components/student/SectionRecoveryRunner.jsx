/*
 * ANSWERING A RECOVERY — ITS PRACTICE AND ITS ASSESSMENT.
 *
 * Every question shown here is a question-family instance identified by a
 * delivery pin, rendered through the ordinary QuestionEngine so each tool
 * behaves exactly as it did in the original section — no extra help, no
 * different workspace. The pin is REQUIRED (`requirePin`): if it will not
 * replay, the student sees an error rather than some other question, because
 * the server marks the answer against that exact instance.
 *
 *   PRACTICE    one item at a time. The raw response goes to the server, which
 *               marks it and updates the mastery gate. One answer per item:
 *               the gate counts unique questions, so a retry would not be new
 *               evidence. The next item is the one the server deals
 *               (targeted at the student's own diagnosed errors —
 *               functions/shared/recoveryMisconceptionTargeting.mjs); the
 *               record's own next item is the fallback.
 *
 *   ASSESSMENT  the plan the server pinned when the student started. Answers
 *               are saved to the student's own server draft (this device's
 *               copy is only the offline fallback), so they follow the student
 *               to any Chromebook, and can be changed until the whole Recovery
 *               is submitted; nothing about correctness is shown before then,
 *               so a Recovery cannot be answered by trial and error
 *               (useRecoveryAnswerDrafts.js, recoveryAnswerDrafts.js).
 *
 * STEP TOOLS KEEP THEIR RULES. Step Algebra spends tries on rejected moves.
 * The runner keeps that bookkeeping with the same `recordQuestionStep` and the
 * same per-section attempt limits the assignment player uses, so a Recovery is
 * never more forgiving — or more revealing — than the original section. An
 * item whose tries run out is over: in the assessment it counts as incorrect;
 * in Practice it is recorded as an incorrect item (a forfeit) so it never
 * blocks the next question and never becomes a free skip.
 *
 * Draft keys use their own assignment namespace (`<id>~recovery…`), so the
 * workspace-draft sync — which only syncs the active assignment's keys — never
 * mixes Recovery work into the original assignment's drafts.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QuestionEngine from '../../QuestionEngine.jsx';
import useActionBarFocusReveal from '../common/useActionBarFocusReveal.js';
import { buildQuestionDraftKey } from '../../questionDraftStorage.js';
import { normalizeCheckpointResponse } from '../../platform/performance/responseCheckpoint.js';
import { ACTIVITY_POLICIES } from '../../platform/policies/activityPolicies.js';
import { recordQuestionStep } from '../../attemptPolicy.js';
import { useToast } from '../../ui/Toast.jsx';
import {
  recoveryErrorCode,
  fetchSectionRecoveryStatus,
  submitRecoveryPracticeItem,
  submitSectionRecovery,
} from '../../services/sectionRecoveryService.js';
import { RecoveryMasteryMeter } from './SectionRecoveryPanel.jsx';
import {
  recoveryClosingNotice,
  recoveryTimeUpNotice,
} from '../../platform/recovery/studentRecoveryModel.js';
import { RECOVERY_TURN_IN_SETTLES_MS } from '../../../functions/shared/sectionRecoveryRecord.mjs';
import { QuestionResolutionFailure } from '../../QuestionResolutionBoundary.jsx';
import { QUESTION_RESOLUTION_FAILURE, recoveryForFailure } from '../../platform/generation/familyPinReplay.js';
import { normalizeDeliveryPin } from '../../../functions/shared/questionGenerationIdentity.mjs';
import { RECOVERY_ANSWER_SAVED_WHERE, describeSavedRecoveryAnswer } from '../../platform/recovery/recoveryAnswerDrafts.js';
import { readRecoveryStepRecords, readRecoveryUnavailable } from '../../platform/recovery/recoveryDeviceRecords.js';
import { recordClientDiagnostic } from '../../platform/runtime/clientDiagnostics.js';
import useRecoveryAnswerDrafts from './useRecoveryAnswerDrafts.js';
import { RECOVERY_PRACTICE_ANSWERS, RECOVERY_PRACTICE_ONE_ANSWER, recoveryAttemptLimit } from '../../platform/recovery/recoveryPracticeAttempts.js';
import { recoveryMeterRule, recoveryPracticeOutcomeMessage } from '../../platform/recovery/recoveryPracticeCopy.js';
import { RECOVERY_HINT_COST_SENTENCE } from '../../platform/supports/hints/hintCopy.js';
import { ASK_MODE } from '../../platform/supports/askTeacher.js';
import { recoveryQuestionPlace } from '../../platform/supports/recoveryTeacherQuestion.js';
import { useAskTeacherControl } from '../../platform/supports/AskTeacherControl.jsx';

// Practice's own attempt policy for step tools; the final answer is still one
// server-graded submission per item.
const PRACTICE_POLICY = Object.freeze({
  ...ACTIVITY_POLICIES.practice,
  allowReplacement: false,
});

// The section's own attempt policy (a DOL keeps its single try), with
// correctness, hints and remediation withheld until the Recovery is submitted.
const assessmentPolicy = (section) => Object.freeze({
  ...(ACTIVITY_POLICIES[section] || ACTIVITY_POLICIES.dol),
  allowReplacement: false,
  feedback: 'afterAssignmentSubmit',
  hintsAllowed: false,
  remediationAllowed: false,
});

const storageKeyFor = ({ kind, studentId, assignmentId, section, opportunity }) => (
  `mathmaster:recovery-${kind}:${encodeURIComponent(studentId)}:${encodeURIComponent(assignmentId)}:${section}:o${opportunity}`
);

/*
 * This device's bookkeeping, read back through its shape
 * (recoveryDeviceRecords.js `read`): a damaged step record or mark is dropped,
 * never shown as a try used or a question MathMaster could not show, and never
 * thrown as the Recovery opens; the rest comes back as saved. What was dropped
 * is reported once, as a repaired draft is.
 */
const readSaved = (key, read, what) => {
  let parsed = null;
  try {
    parsed = JSON.parse(window.localStorage.getItem(key) || 'null');
  } catch {
    return {};
  }
  const { value, issues } = read(parsed);
  if (issues.length) {
    const message = `${what}: ${issues.join(', ')}`;
    console.warn(`MathMaster repaired this device's Recovery record before showing it — ${message}`);
    recordClientDiagnostic({ kind: 'draft-repaired', source: 'recovery-device', message });
  }
  return value;
};

const writeSaved = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // This device's bookkeeping only (tries used, questions it could not
    // show). Saved answers are backed up to the server and do not depend on
    // it (useRecoveryAnswerDrafts.js).
  }
};

const clearSaved = (key) => {
  try { window.localStorage.removeItem(key); } catch { /* see writeSaved */ }
};

const isOver = (record) => record?.status === 'expired';

/*
 * WHAT THE ENGINE DEALT FOR EACH PINNED ITEM, by pin fingerprint. QuestionEngine
 * reports it once per delivery as it renders (onFamilyDelivery); an item's tries
 * are counted on it (recoveryAttemptLimit, P-7). `renderedRef` keeps it for the
 * grade handlers, which read it at Submit; the state re-counts the limit.
 */
const useDealtQuestions = () => {
  const renderedRef = useRef({});
  const [dealt, setDealt] = useState({});
  const noteDealt = useCallback((delivery, rendered) => {
    renderedRef.current[delivery.fingerprint] = rendered;
    setDealt((current) => (current[delivery.fingerprint] === rendered ? current : { ...current, [delivery.fingerprint]: rendered }));
  }, []);
  return { renderedRef, dealt, noteDealt };
};

// Where an answer is saved, in the student's words. "Saved" alone is said only
// once the server has it; until then it is on this device, and says so.
export const RECOVERY_SAVED_COPY = Object.freeze({
  [RECOVERY_ANSWER_SAVED_WHERE.ACCOUNT]: 'Answer saved to your MathMaster account — you can change it until you submit.',
  [RECOVERY_ANSWER_SAVED_WHERE.SAVING]: 'Saving your answer to your MathMaster account…',
  [RECOVERY_ANSWER_SAVED_WHERE.DEVICE]: 'Answer saved on this device only — it will sync to your MathMaster account when you are back online.',
});
const SAVED_LABEL = Object.freeze({
  [RECOVERY_ANSWER_SAVED_WHERE.ACCOUNT]: ', answer saved to your account',
  [RECOVERY_ANSWER_SAVED_WHERE.SAVING]: ', saving answer',
  [RECOVERY_ANSWER_SAVED_WHERE.DEVICE]: ', answer saved on this device only',
});
const SAVED_STATE = Object.freeze({
  [RECOVERY_ANSWER_SAVED_WHERE.ACCOUNT]: 'saved',
  [RECOVERY_ANSWER_SAVED_WHERE.SAVING]: 'saving',
  [RECOVERY_ANSWER_SAVED_WHERE.DEVICE]: 'device',
});

const shellStyle = { maxWidth: 980, margin: '0 auto', padding: '18px 16px 40px', boxSizing: 'border-box', display: 'grid', gap: 14 };
const panelStyle = {
  padding: '14px 16px',
  borderRadius: 12,
  border: '1px solid var(--mm-border)',
  background: 'var(--mm-surface-raised)',
  color: 'var(--mm-text)',
};
const actionButton = (primary, disabled = false) => ({
  padding: '10px 16px',
  borderRadius: 8,
  fontWeight: 800,
  cursor: disabled ? 'not-allowed' : 'pointer',
  opacity: disabled ? 0.6 : 1,
  border: primary ? '1px solid var(--mm-primary)' : '1px solid var(--mm-border)',
  background: primary ? 'var(--mm-primary)' : 'var(--mm-surface)',
  color: primary ? 'var(--mm-on-primary)' : 'var(--mm-text-strong)',
});

function RecoveryHeader({ label, subtitle, onExit }) {
  return (
    <header style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 'calc(22 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>{label}</h1>
        {subtitle && <p style={{ margin: '4px 0 0', fontSize: 'calc(14 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{subtitle}</p>}
      </div>
      <button type="button" {...(globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeExit(label) : null)} onClick={onExit} style={actionButton(false)}>Back</button>
    </header>
  );
}

/** The engine for one pinned item, with the rendered instance reported back. */
function PinnedQuestion({
  item,
  question,
  assignmentId,
  section,
  studentId,
  studentProfile,
  draftNamespace,
  draftIndex,
  activityRole,
  activityPolicy,
  maximumAttempts,
  questionRecord,
  onRendered,
  onGrade,
  onStepGrade,
  // Told when this question cannot be shown here (classified), so the
  // Recovery can tell the server it was never the student's to answer.
  onUnavailable = null,
  // Practice: what a hint costs here (HELP-4). The assessment withholds hints.
  hintCostNote = null,
  // The assignment's calculator setting (RC08): Recovery runs inside the
  // assignment, so its questions follow the same setting, by the same rules
  // (an assessment's setting only narrows; QuestionEngine resolves it).
  assignmentCalculatorMode = null,
  // Scratchpad pages by question, for a runner the student can go back in.
  // In this page's memory only: leaving the Recovery drops them.
  scratchpads = null,
  // The Recovery that is turned in as a whole: here the question's button
  // only saves, so it says that, never "Submit — your only try".
  submitLabel = null,
}) {
  // A stored plan item whose pin did not survive normalizeRecoveryRecord (a
  // pin from another build, a damaged record) is null here. Reading
  // `item.pin.variant` threw while rendering and replaced the whole app; it is
  // this item's failure, classified like any pin that cannot replay, and the
  // Recovery's navigation and other items stay usable.
  const pin = normalizeDeliveryPin(item?.pin);
  const familyContext = useMemo(() => ({
    assignmentId,
    storageIndex: item.storageIndex,
    variant: pin?.variant ?? 0,
    pin,
    requirePin: true,
  }), [assignmentId, item, pin]);
  useEffect(() => {
    if (!pin && typeof onUnavailable === 'function') {
      onUnavailable({ classification: QUESTION_RESOLUTION_FAILURE.PIN_MALFORMED, recovery: recoveryForFailure(QUESTION_RESOLUTION_FAILURE.PIN_MALFORMED) });
    }
  }, [pin, onUnavailable]);
  if (!pin) {
    return (
      <QuestionResolutionFailure
        failure={{
          classification: QUESTION_RESOLUTION_FAILURE.PIN_MALFORMED,
          recovery: recoveryForFailure(QUESTION_RESOLUTION_FAILURE.PIN_MALFORMED),
          diagnostics: { pinKind: 'recovery', detail: 'recovery-plan-pin-unreadable' },
        }}
        context={{ assignmentId, questionId: item?.questionId || null, familyId: question?.questionFamily?.id || null, activityRole }}
        technicalDetails={false}
      />
    );
  }
  return (
    <QuestionEngine
      key={pin.fingerprint}
      question={question}
      generationKey={`${assignmentId}|${section}-recovery|${item.storageIndex}|variant:${pin.variant}`}
      familyContext={familyContext}
      onFamilyDelivery={(delivery, rendered) => onRendered(delivery, rendered)}
      onResolutionFailure={onUnavailable}
      // The student reads UNAVAILABLE_QUESTION_NOTICE: never a classification
      // code or a pin reference (the teacher sees the classification).
      resolutionTechnicalDetails={false}
      onGrade={onGrade}
      onStepGrade={onStepGrade}
      onLoadScratchpad={async () => scratchpads?.current[pin.fingerprint] || null}
      onSaveScratchpad={async (pages) => { if (scratchpads) scratchpads.current[pin.fingerprint] = { pages }; }}
      questionRecord={questionRecord}
      maximumAttempts={maximumAttempts}
      draftKey={buildQuestionDraftKey({
        studentId,
        assignmentId: `${assignmentId}~${draftNamespace}`,
        questionIndex: item.storageIndex,
        variantIndex: draftIndex,
      })}
      studentProfile={studentProfile}
      activityRole={activityRole}
      activityPolicy={activityPolicy}
      assignmentId={assignmentId}
      showStandardBadge={false}
      hintCostNote={hintCostNote}
      submitLabel={submitLabel}
      assignmentCalculatorMode={assignmentCalculatorMode}
      // Recovery is the student answering again: a multi-part answer opens one
      // part at a time, as on the assignment (MultiAnswerGrader, part by part;
      // docs/platform/SHOWING_THE_PROCESS.md). The student's See every part at
      // once support still turns it off (QuestionEngine).
      partByPart
    />
  );
}

// How long the first Practice question waits for the server's targeted deal
// before the record's own next item is shown instead.
export const SERVER_DEAL_TIMEOUT_MS = 4000;

const dealtItem = (value) => (value && typeof value === 'object' && value.pin?.fingerprint ? value : null);

// RC10: the empty Practice sends the student to their teacher, so it offers
// the way to reach them from here: a question left for the teacher, filed
// under one of this section's questions with the Recovery's name
// (recoveryTeacherQuestion.js). The teacher answers it from Teacher Home; the
// answer shows here and in Review My Work. App reads the student's questions
// and hands in the sender (useTeacherQuestionsOn); with no teacher on the
// student's roster there is no sender, and nothing to offer.
const RECOVERY_QUESTION_HELP = 'Say what you have tried and where you are stuck. Your teacher sees this with your Recovery, and their answer will show here and in Review My Work.';

function RecoveryTeacherQuestion({ assignment, entry, questions = [], sendQuestion = null }) {
  const place = recoveryQuestionPlace({
    questions,
    assignmentId: assignment.id,
    questionIndexes: Object.keys(entry.questionsByIndex || {}),
    label: entry.label,
  });
  const askTeacher = sendQuestion && place ? {
    mode: ASK_MODE.QUESTION,
    question: place.question,
    composeHelp: RECOVERY_QUESTION_HELP,
    onSendQuestion: ({ existing, text }) => sendQuestion({
      existing,
      text,
      questionIndex: place.questionIndex,
      questionLabel: entry.label,
      assignmentTitle: assignment.title || '',
    }),
  } : null;
  const { button, status } = useAskTeacherControl(askTeacher, actionButton(false));
  if (!button && !status) return null;
  return (
    <div data-recovery-ask-teacher="" style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
      {button}
      {status}
    </div>
  );
}

function PracticeRunner({ assignment, entry, studentId, studentProfile, teacherQuestions = [], sendTeacherQuestion = null, onExit, onRecord, onStartAssessment }) {
  const [item, setItem] = useState(null);
  // The item the SERVER dealt (targeted Recovery). While one is in play the
  // record's own next item does not replace it.
  const [serverDealt, setServerDealt] = useState(false);
  // Targeting only reorders and picks among unseen versions, so when the
  // record has no next item the server has none either: no wait then.
  const [dealing, setDealing] = useState(Boolean(entry.nextPracticeItem));
  const nextDealtRef = useRef(null);
  const [outcome, setOutcome] = useState(null);
  const [notice, setNotice] = useState('');
  const [stepRecords, setStepRecords] = useState({});
  const [forfeiting, setForfeiting] = useState(false);
  const { renderedRef, dealt: dealtByPin, noteDealt } = useDealtQuestions();

  // The first question: the server's deal, or the record's after a timeout or
  // an error. Nothing is shown in between, so a question never swaps under
  // the student's work.
  useEffect(() => {
    let settled = false;
    const settle = (server) => {
      if (settled) return;
      settled = true;
      const dealt = dealtItem(server);
      setServerDealt(Boolean(dealt));
      setItem(dealt || entry.nextPracticeItem || null);
      setDealing(false);
    };
    if (!entry.nextPracticeItem) { settle(null); return undefined; }
    const timer = setTimeout(() => settle(null), SERVER_DEAL_TIMEOUT_MS);
    fetchSectionRecoveryStatus({ assignmentId: assignment.id, section: entry.section })
      .then((status) => settle(status?.nextPracticeItem))
      .catch(() => settle(null));
    return () => { settled = true; clearTimeout(timer); };
    // Once per opening of Practice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignment.id, entry.section]);

  // Before the first answer, follow the record (another tab may have moved
  // it) — unless the server dealt this item.
  useEffect(() => {
    if (!dealing && !serverDealt && !outcome && entry.nextPracticeItem?.pin?.fingerprint !== item?.pin?.fingerprint) {
      setItem(entry.nextPracticeItem || null);
    }
  }, [dealing, serverDealt, entry.nextPracticeItem, item, outcome]);

  const question = item ? entry.questionsByIndex?.[item.storageIndex] : null;
  const fingerprint = item?.pin?.fingerprint || '';
  // The answer is one graded submission, so the engine is told one try, step
  // items included (recoveryPracticeAttempts.js). The step bookkeeping keeps
  // the Practice policy's count, which no step spends, on the question dealt.
  const stepMaximumAttempts = recoveryAttemptLimit({ dealt: dealtByPin[fingerprint], stored: question, activityPolicy: PRACTICE_POLICY });
  const stepRecord = stepRecords[fingerprint] || null;
  const maximumAttempts = RECOVERY_PRACTICE_ANSWERS;

  const recordOutcome = useCallback((result) => {
    nextDealtRef.current = dealtItem(result?.nextPracticeItem);
    if (result?.record) onRecord(entry.section, result.record);
    setOutcome({ isCorrect: result?.isCorrect === true, unlocked: result?.unlocked === true });
    setNotice('');
  }, [entry.section, onRecord]);

  const handleGrade = useCallback(async (unusedLocalVerdict, unusedDetails, parts, supportUsage, responseKey, attemptMetadata = {}) => {
    if (!item) return null;
    const rendered = renderedRef.current[item.pin.fingerprint];
    if (!rendered) {
      return { blocked: true, message: 'This question is still loading. Try Submit again in a moment.' };
    }
    // A registry tool's structured work travels as itself, so the server can
    // mark it with the tool's shared grader rather than refusing an opaque
    // string.
    const response = normalizeCheckpointResponse(rendered, { parts, responseKey, isComplete: true, toolResponse: attemptMetadata?.toolResponse || null });
    try {
      const result = await submitRecoveryPracticeItem({
        assignmentId: assignment.id,
        section: entry.section,
        pin: item.pin,
        practiceIndex: item.practiceIndex,
        response,
        supportUsage,
        attempts: (Number(stepRecords[item.pin.fingerprint]?.attemptCount) || 0) + 1,
      });
      recordOutcome(result);
      const isCorrect = result?.isCorrect === true;
      return {
        isCorrect,
        status: isCorrect ? 'correct' : 'expired',
        attemptCount: maximumAttempts,
        remainingAttempts: 0,
        expired: !isCorrect,
        // A correct answer given with help does not move the meter, and
        // says so (HELP-4).
        message: recoveryPracticeOutcomeMessage({ isCorrect, supportUsage }),
      };
    } catch (error) {
      const code = recoveryErrorCode(error);
      if (code === 'practice-item-repeated') {
        setOutcome({ isCorrect: null, unlocked: false });
        setNotice('That question was already answered. Here is a fresh one.');
        return { blocked: true, message: 'That question was already answered.' };
      }
      // The item is no longer this Recovery's as dealt (seating moved a
      // provisional seat, or the question changed): retrying cannot help, so
      // move on to the next item the record deals.
      if (code === 'practice-pin-invalid') {
        setOutcome({ isCorrect: null, unlocked: false });
        setNotice('That question is no longer available. Here is a fresh one.');
        return { blocked: true, message: 'That question is no longer available.' };
      }
      if (code === 'practice-response-ungradable') {
        return { blocked: true, message: 'MathMaster could not read that answer. Check it and press Submit again.' };
      }
      if (code === 'recovery-window-ended') {
        return { blocked: true, message: 'The final submission date has passed, so Recovery is closed.' };
      }
      return { blocked: true, message: 'Your answer could not be checked right now. Try Submit again.' };
    }
  }, [assignment.id, entry.section, item, maximumAttempts, recordOutcome, stepRecords]);

  // Rejected steps spend tries exactly as they do in ordinary Practice.
  const handleStepGrade = useCallback(async ({ stepGrade, countsAttempt, statePatch, supportUsage }) => {
    if (!fingerprint) return null;
    const next = recordQuestionStep({ record: stepRecords[fingerprint], stepGrade, countsAttempt, statePatch, supportUsage, maximumAttempts: stepMaximumAttempts });
    setStepRecords((current) => ({ ...current, [fingerprint]: next.record }));
    return next.result;
  }, [fingerprint, stepMaximumAttempts, stepRecords]);

  // Every try used before an answer was submitted: the item is recorded as
  // incorrect so Practice can continue. Never a free skip.
  const forfeitAndContinue = async () => {
    if (!item || forfeiting) return;
    setForfeiting(true);
    try {
      const result = await submitRecoveryPracticeItem({
        assignmentId: assignment.id,
        section: entry.section,
        pin: item.pin,
        practiceIndex: item.practiceIndex,
        response: null,
        forfeit: true,
      });
      recordOutcome(result);
    } catch (error) {
      if (['practice-item-repeated', 'practice-pin-invalid'].includes(recoveryErrorCode(error))) setOutcome({ isCorrect: null, unlocked: false });
      else setNotice('That could not be saved right now. Try again in a moment.');
    } finally {
      setForfeiting(false);
    }
  };

  const nextQuestion = () => {
    const dealt = nextDealtRef.current;
    nextDealtRef.current = null;
    setOutcome(null);
    setServerDealt(Boolean(dealt));
    setItem(dealt || entry.nextPracticeItem || null);
  };

  const unlocked = entry.state === 'unlocked';
  const triesUsedUp = !outcome && isOver(stepRecord);
  const engineRecord = outcome && outcome.isCorrect !== null
    ? { ...stepRecord, status: outcome.isCorrect ? 'correct' : 'expired', attemptCount: maximumAttempts }
    : stepRecord;
  return (
    <div style={shellStyle} {...(globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeQuestion(!dealing && item && question ? { title: assignment.title || entry.label, sectionLabel: `${entry.label} practice`, number: 1, count: 1 } : null) : null)} data-recovery-runner="practice" data-recovery-section={entry.section}>
      <RecoveryHeader label={`${entry.label} practice`} subtitle={`Show what you know. ${RECOVERY_PRACTICE_ONE_ANSWER} Each fresh question counts once.`} onExit={onExit} />
      <div style={{ ...panelStyle, display: 'grid', gap: 8 }}>
        <RecoveryMasteryMeter percent={entry.masteryPercent} />
        {/* The meter's rule, beside the meter (HELP-4): help is fine to use,
            it just does not count toward unlocking. */}
        <p data-recovery-meter-rule="" style={{ margin: 0, fontSize: 'calc(12.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
          {recoveryMeterRule({ requiredCorrect: entry.masteryRequired, windowSize: entry.masteryWindow })}
        </p>
        <p aria-live="polite" style={{ margin: 0, fontSize: 'calc(13.5 * var(--mm-px))' }}>
          {unlocked
            ? `${entry.label} Unlocked — you can start it whenever you are ready.`
            : `${entry.label} Locked — keep practicing to unlock it.`}
        </p>
        {unlocked && (
          <div>
            <button type="button" onClick={() => onStartAssessment(entry.section)} style={actionButton(true)}>
              Start {entry.label}
            </button>
          </div>
        )}
      </div>
      {notice && <p role="status" style={{ margin: 0, color: 'var(--mm-text-muted)' }}>{notice}</p>}
      {dealing ? (
        <p role="status" data-recovery-practice-dealing="true" style={{ ...panelStyle, margin: 0 }}>Loading your practice question…</p>
      ) : item && question ? (
        <PinnedQuestion
          item={item}
          question={question}
          assignmentId={assignment.id}
          assignmentCalculatorMode={assignment?.toolPolicy?.calculator || null}
          section={entry.section}
          studentId={studentId}
          studentProfile={studentProfile}
          draftNamespace={`recoveryPractice~${entry.section}`}
          draftIndex={item.practiceIndex}
          activityRole="practice"
          activityPolicy={PRACTICE_POLICY}
          hintCostNote={RECOVERY_HINT_COST_SENTENCE}
          maximumAttempts={maximumAttempts}
          questionRecord={engineRecord}
          onRendered={noteDealt}
          onGrade={handleGrade}
          onStepGrade={handleStepGrade}
        />
      ) : (
        // Practice deals every version the student has not seen, so this
        // means they have seen them all (or the question cannot be made right
        // now). Either way the next step is a person, not a retry: a teacher
        // can review the practice and, for a DOL, grant another attempt.
        <>
          <p data-recovery-practice-empty="true" style={{ ...panelStyle, margin: 0 }}>
            There are no new practice questions left for this Recovery. Let your teacher know — they can help you with what comes next.
          </p>
          <RecoveryTeacherQuestion assignment={assignment} entry={entry} questions={teacherQuestions} sendQuestion={sendTeacherQuestion} />
        </>
      )}
      {triesUsedUp && (
        <div role="status" style={{ ...panelStyle, display: 'grid', gap: 8 }}>
          <p style={{ margin: 0 }}>Every try on this question is used. It counts as a practice question you did not get — a fresh one is next.</p>
          <div>
            <button type="button" disabled={forfeiting} onClick={forfeitAndContinue} style={actionButton(true, forfeiting)}>
              {forfeiting ? 'Saving…' : 'Continue'}
            </button>
          </div>
        </div>
      )}
      {outcome && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {(entry.nextPracticeItem || nextDealtRef.current) && (
            <button type="button" onClick={nextQuestion} style={actionButton(!unlocked)}>Next practice question</button>
          )}
          {unlocked && (
            <button type="button" onClick={() => onStartAssessment(entry.section)} style={actionButton(true)}>
              Start {entry.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// The brief's words for a question MathMaster could not show or grade. It is
// true on every path: the server never counts such a question against the
// student — it leaves it out of the score, or holds the Recovery for the
// teacher (functions/shared/sectionRecoveryEvidence.mjs).
export const UNAVAILABLE_QUESTION_NOTICE = 'MathMaster could not grade this Recovery question. It will not count against your score.';

/** True once `endsAtMs` has passed. Its own clock: the page's Recovery summary is not recomputed as time goes by. */
function useTimeEnded(endsAtMs) {
  const past = () => endsAtMs !== null && Date.now() > endsAtMs;
  const [ended, setEnded] = useState(past);
  useEffect(() => {
    setEnded(past());
    if (endsAtMs === null) return undefined;
    // A clock read each second, not one long timer: a Chromebook that slept
    // through the close reads the right time as it wakes.
    const timer = setInterval(() => setEnded(past()), 1000);
    return () => clearInterval(timer);
    // `past` reads endsAtMs alone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endsAtMs]);
  return ended;
}

function AssessmentRunner({ assignment, entry, studentId, studentProfile, onExit, onRecord }) {
  const { confirm } = useToast();
  const plan = entry.plan;
  const scratchpads = useRef({});
  // Never a question a teacher replaced: the summary passes the active plan.
  const items = useMemo(() => (Array.isArray(plan?.items) ? plan.items : []), [plan]);
  // Answered and graded before a teacher replaced another question: kept,
  // never asked again.
  const submittedIds = useMemo(() => new Set(Array.isArray(entry.submittedItemIds) ? entry.submittedItemIds : []), [entry.submittedItemIds]);
  const keyArgs = { studentId, assignmentId: assignment.id, section: entry.section, opportunity: plan?.opportunity || 1 };
  const responsesKey = storageKeyFor({ kind: 'responses', ...keyArgs });
  const stepsKey = storageKeyFor({ kind: 'steps', ...keyArgs });
  const unavailableKey = storageKeyFor({ kind: 'unavailable', ...keyArgs });
  // The saved answers, on the server and on this device. `responsesKey` is
  // where builds before this one kept them on this device only: read once,
  // backed up, retired.
  const drafts = useRecoveryAnswerDrafts({
    studentId,
    assignmentId: assignment.id,
    section: entry.section,
    opportunity: plan?.opportunity || 1,
    items,
    localKey: storageKeyFor({ kind: 'answer-drafts', ...keyArgs }),
    legacyKey: responsesKey,
  });
  const { responses } = drafts;
  const [stepRecords, setStepRecords] = useState(() => readSaved(stepsKey, readRecoveryStepRecords, 'step records'));
  // Tries used up here, or on another device (the draft's flag).
  const itemOver = (itemId) => isOver(stepRecords[itemId]) || drafts.closed[itemId] === true;
  const [position, setPosition] = useState(() => Math.max(0, items.findIndex((item) => !submittedIds.has(item.itemId))));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const timeEnded = useTimeEnded(entry.endsAtMs ?? null);
  const turnInSettled = useTimeEnded(entry.endsAtMs ? entry.endsAtMs + RECOVERY_TURN_IN_SETTLES_MS : null);
  // itemId -> classification, for each question this device could not show.
  // Kept on the device like the answers, so leaving and coming back still
  // reports it (and the Submit warning never calls it incorrect).
  const [unavailable, setUnavailable] = useState(() => readSaved(unavailableKey, readRecoveryUnavailable, 'questions not shown'));
  const { renderedRef, dealt: dealtByPin, noteDealt } = useDealtQuestions();
  const policy = useMemo(() => assessmentPolicy(entry.section), [entry.section]);

  const current = items[Math.min(position, Math.max(0, items.length - 1))] || null;
  const currentQuestion = current ? entry.questionsByIndex?.[current.storageIndex] : null;
  // The section's own limit (a DOL keeps one try), on the question dealt.
  const maximumAttempts = recoveryAttemptLimit({ dealt: dealtByPin[current?.pin?.fingerprint], stored: currentQuestion, activityPolicy: policy });
  const openItems = items.filter((item) => !submittedIds.has(item.itemId));
  const answeredCount = openItems.filter((item) => responses[item.itemId] && !itemOver(item.itemId)).length;
  const unavailableCount = openItems.filter((item) => unavailable[item.itemId] && !responses[item.itemId]).length;

  const currentItemId = current?.itemId || null;
  const markUnavailable = useCallback((failure) => {
    if (!currentItemId) return;
    const classification = String(failure?.classification || 'unclassified');
    setUnavailable((previous) => {
      if (previous[currentItemId] === classification) return previous;
      const next = { ...previous, [currentItemId]: classification };
      writeSaved(unavailableKey, next);
      return next;
    });
  }, [currentItemId, unavailableKey]);
  const markShown = useCallback((itemId) => {
    setUnavailable((previous) => {
      if (!previous[itemId]) return previous;
      const { [itemId]: _shown, ...rest } = previous;
      writeSaved(unavailableKey, rest);
      return rest;
    });
  }, [unavailableKey]);

  const { saveAnswer, closeItem } = drafts;
  const currentClosed = Boolean(current && drafts.closed[current.itemId]);
  const handleGrade = useCallback(async (unusedLocalVerdict, unusedDetails, parts, unusedSupportUsage, responseKey, attemptMetadata = {}) => {
    if (!current) return null;
    if (isOver(stepRecords[current.itemId]) || currentClosed) return null;
    const rendered = renderedRef.current[current.pin.fingerprint];
    if (!rendered) return { blocked: true, message: 'This question is still loading. Try again in a moment.' };
    const response = normalizeCheckpointResponse(rendered, { parts, responseKey, isComplete: true, toolResponse: attemptMetadata?.toolResponse || null });
    // Only the student's answer is saved (recoveryAnswerDrafts.js
    // projectRecoveryAnswer): never the rendered question or its key.
    if (!saveAnswer(current, response)) {
      return { blocked: true, message: 'MathMaster could not save that answer. Check it and press Save answer again.' };
    }
    // Nothing about correctness: the Recovery is marked once, on submit.
    return { isCorrect: false, status: 'attempted', attemptCount: 0, remainingAttempts: maximumAttempts, expired: false };
  }, [current, currentClosed, maximumAttempts, saveAnswer, stepRecords]);

  // Rejected steps spend tries exactly as in the original section; an item
  // whose tries are used up is over and counts as incorrect.
  const handleStepGrade = useCallback(async ({ stepGrade, countsAttempt, statePatch, supportUsage }) => {
    if (!current) return null;
    const next = recordQuestionStep({ record: stepRecords[current.itemId], stepGrade, countsAttempt, statePatch, supportUsage, maximumAttempts });
    setStepRecords((previous) => {
      const updated = { ...previous, [current.itemId]: next.record };
      writeSaved(stepsKey, updated);
      return updated;
    });
    // Over on every device: the saved answer is dropped there too, and no
    // other Chromebook offers fresh tries.
    if (isOver(next.record)) closeItem(current);
    return next.result;
  }, [closeItem, current, maximumAttempts, stepRecords, stepsKey]);

  // Closed (the student left, or their sign-in ended) while Submit waited: the saved
  // answers are no longer in hand, so nothing more is asked and nothing is sent.
  const openRef = useRef(false);
  useEffect(() => {
    openRef.current = true;
    return () => { openRef.current = false; };
  }, []);
  const submitAll = async () => {
    if (submitting) return;
    setSubmitting(true);
    // Every answer saved on any Chromebook: the save on its way lands, then
    // the server's newest copy is read (useRecoveryAnswerDrafts.js).
    const latest = await drafts.prepareSubmit();
    if (!openRef.current) return;
    setSubmitting(false);
    // Never a silent partial submission: without the server copy, answers
    // saved on another Chromebook could be missing (and count as unanswered).
    if (!latest.checkedAccount) {
      const anyway = await confirm({
        title: 'We couldn\u2019t check your account',
        message: 'We couldn\u2019t check your account for answers saved on another device. If you submit now, only the answers saved on this device will be sent.',
        confirmLabel: 'Submit anyway',
        cancelLabel: 'Try again',
      });
      if (!openRef.current) return;
      if (!anyway) return submitAll();
    }
    const latestOver = (itemId) => isOver(stepRecords[itemId]) || latest.closed[itemId] === true;
    // Only the student's own unanswered questions "count as incorrect". A
    // question MathMaster could not show is never one of them.
    const unanswered = items.filter((item) => !submittedIds.has(item.itemId)
      && !(latest.responses[item.itemId] && !latestOver(item.itemId))
      && !unavailable[item.itemId]).length;
    if (unanswered > 0) {
      const proceed = await confirm({
        title: `Submit ${entry.label}?`,
        message: `${unanswered} question${unanswered === 1 ? ' has' : 's have'} no saved answer and will count as incorrect.`
          + (unavailableCount ? ` MathMaster could not grade ${unavailableCount === 1 ? 'one other question' : `${unavailableCount} other questions`}, and ${unavailableCount === 1 ? 'it' : 'they'} will not count against your score.` : ''),
        confirmLabel: 'Submit anyway',
        cancelLabel: 'Keep working',
      });
      if (!proceed || !openRef.current) return;
    }
    setSubmitting(true);
    setError('');
    try {
      const sendable = Object.fromEntries(Object.entries(latest.responses)
        .filter(([itemId]) => !latestOver(itemId) && !submittedIds.has(itemId)));
      // The questions this device could not show travel with the submission:
      // the server re-checks each one and never counts it against the student.
      const unavailableItems = Object.fromEntries(Object.entries(unavailable)
        .filter(([itemId]) => !sendable[itemId] && !submittedIds.has(itemId))
        .map(([itemId, classification]) => [itemId, { classification }]));
      const result = await submitSectionRecovery({ assignmentId: assignment.id, section: entry.section, responses: sendable, unavailableItems });
      if (result?.record) onRecord(entry.section, result.record);
      drafts.clearLocal();
      clearSaved(responsesKey);
      clearSaved(stepsKey);
      clearSaved(unavailableKey);
    } catch (submitError) {
      const code = recoveryErrorCode(submitError);
      setError(code === 'recovery-not-in-progress'
        ? 'This Recovery was already submitted.'
        : code === 'recovery-window-ended'
          ? 'The final submission date has passed, so this Recovery can no longer be submitted. Your original score stands.'
          : code === 'recovery-held'
            ? 'Your final submission date has passed, so your teacher will finish your Recovery. The answers you already submitted are kept.'
            : 'Your Recovery could not be submitted right now. Your saved answers are kept — try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (entry.state === 'completed') {
    return (
      <div style={shellStyle} data-recovery-runner="complete" data-recovery-section={entry.section}>
        <RecoveryHeader label={entry.label} subtitle="Recovery complete." onExit={onExit} />
        <div style={{ ...panelStyle, display: 'grid', gap: 10 }}>
          <p style={{ margin: 0 }}>Nice work finishing your Recovery.</p>
          {entry.result && (
            <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
              <div><dt style={{ color: 'var(--mm-text-muted)' }}>Original</dt><dd style={{ margin: 0, fontWeight: 900, fontSize: 'calc(18 * var(--mm-px))' }}>{entry.result.original}</dd></div>
              <div><dt style={{ color: 'var(--mm-text-muted)' }}>Recovery</dt><dd style={{ margin: 0, fontWeight: 900, fontSize: 'calc(18 * var(--mm-px))' }}>{entry.result.recovery}</dd></div>
              <div><dt style={{ color: 'var(--mm-text-muted)' }}>Final</dt><dd style={{ margin: 0, fontWeight: 900, fontSize: 'calc(18 * var(--mm-px))' }}>{entry.result.final}</dd></div>
            </dl>
          )}
          {entry.limit && <p data-recovery-limit="true" style={{ margin: 0, color: 'var(--mm-text-muted)' }}>{entry.limit}</p>}
          {entry.note && <p data-recovery-note="true" style={{ margin: 0, color: 'var(--mm-text-muted)' }}>{entry.note}</p>}
          <div><button type="button" onClick={onExit} style={actionButton(true)}>Done</button></div>
        </div>
      </div>
    );
  }

  // Submitted, but MathMaster could not grade enough of it to score it. The
  // work is saved and a teacher decides; there is no score to show, and
  // nothing here can resubmit it.
  if (entry.state === 'held') {
    return (
      <div style={shellStyle} data-recovery-runner="held" data-recovery-section={entry.section}>
        <RecoveryHeader label={entry.label} subtitle="Recovery submitted." onExit={onExit} />
        <div role="status" style={{ ...panelStyle, display: 'grid', gap: 10 }}>
          <p style={{ margin: 0, fontWeight: 700 }}>{entry.message}</p>
          <p style={{ margin: 0, color: 'var(--mm-text-muted)' }}>
            Nothing you did caused this, and nothing MathMaster could not grade will count against you. Your teacher will let you know what happens next.
          </p>
          <div><button type="button" onClick={onExit} style={actionButton(true)}>Done</button></div>
        </div>
      </div>
    );
  }

  // Time is up and the server turns in what was saved. Nothing more can be
  // typed or submitted; the result replaces this once it is graded. Only when
  // the server will do it (turnsInAtClose): any other Recovery stays as it was.
  if (timeEnded && entry.turnsInAtClose && ['inProgress', 'closed'].includes(entry.state)) {
    const anySaved = openItems.some((item) => responses[item.itemId] && !itemOver(item.itemId)
      && drafts.savedWhere[item.itemId] === RECOVERY_ANSWER_SAVED_WHERE.ACCOUNT);
    return (
      <div style={shellStyle} data-recovery-runner="time-ended" data-recovery-section={entry.section}>
        <RecoveryHeader label={entry.label} subtitle="Recovery closed." onExit={onExit} />
        <div role="status" style={{ ...panelStyle, display: 'grid', gap: 10 }}>
          <p style={{ margin: 0, fontWeight: 700 }}>{recoveryTimeUpNotice({ anySaved, settled: turnInSettled })}</p>
          <div><button type="button" onClick={onExit} style={actionButton(true)}>Done</button></div>
        </div>
      </div>
    );
  }

  if (entry.state === 'closed') {
    return (
      <div style={shellStyle} data-recovery-runner="closed" data-recovery-section={entry.section}>
        <RecoveryHeader label={entry.label} subtitle="Recovery closed." onExit={onExit} />
        <div style={{ ...panelStyle, display: 'grid', gap: 10 }}>
          <p style={{ margin: 0 }}>{entry.message}</p>
          <div><button type="button" onClick={onExit} style={actionButton(true)}>Done</button></div>
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div style={shellStyle} data-recovery-runner="assessment" data-recovery-section={entry.section}>
        <RecoveryHeader label={entry.label} onExit={onExit} />
        <p style={{ ...panelStyle, margin: 0 }}>Your Recovery is being prepared. Go back and press Start again in a moment.</p>
      </div>
    );
  }

  const currentOver = itemOver(current.itemId);
  const currentSavedWhere = drafts.savedWhere[current.itemId] || null;
  // An answer typed on another Chromebook: this device's inputs never saw
  // it, so the student is shown what is saved (their own answer, nothing
  // about whether it is right).
  const savedElsewhere = !currentOver && drafts.fromAccount[current.itemId]
    ? describeSavedRecoveryAnswer(drafts.fromAccount[current.itemId])
    : null;
  const currentSubmitted = submittedIds.has(current.itemId);
  const currentUnavailable = Boolean(unavailable[current.itemId]) && !responses[current.itemId];
  return (
    <div
      style={shellStyle}
      {...(globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeQuestion(currentSubmitted ? null : {
        title: assignment.title || entry.label, sectionLabel: entry.label, number: position + 1, count: items.length,
        previous: position > 0 ? () => setPosition((value) => Math.max(0, value - 1)) : null,
        next: position < items.length - 1 ? () => setPosition((value) => Math.min(items.length - 1, value + 1)) : null,
      }) : null)}
      data-recovery-runner="assessment"
      data-recovery-section={entry.section}
    >
      <RecoveryHeader
        label={entry.label}
        subtitle="Fresh questions on the same skills. Save each answer, then submit when you are done."
        onExit={onExit}
      />
      {entry.note && <p role="status" data-recovery-note="true" style={{ ...panelStyle, margin: 0 }}>{entry.note}</p>}
      <nav aria-label="Recovery questions" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {items.map((item, index) => {
          const active = item.itemId === current.itemId;
          const over = itemOver(item.itemId);
          const saved = Boolean(responses[item.itemId]) && !over;
          const where = saved ? drafts.savedWhere[item.itemId] || RECOVERY_ANSWER_SAVED_WHERE.SAVING : null;
          const submitted = submittedIds.has(item.itemId);
          const notShown = Boolean(unavailable[item.itemId]) && !saved;
          return (
            <button
              key={item.itemId}
              type="button"
              data-recovery-item={item.itemId}
              data-recovery-item-state={submitted ? 'submitted' : notShown ? 'unavailable' : saved ? SAVED_STATE[where] : over ? 'over' : 'open'}
              aria-current={active ? 'step' : undefined}
              aria-label={`Question ${index + 1}${submitted ? ', already submitted' : notShown ? ', MathMaster could not grade this question' : saved ? SAVED_LABEL[where] : over ? ', no tries left' : ''}`}
              onClick={() => setPosition(index)}
              style={{
                minWidth: 40,
                padding: '7px 10px',
                borderRadius: 8,
                fontWeight: 800,
                cursor: 'pointer',
                border: `1px solid ${active ? 'var(--mm-primary)' : saved ? 'var(--mm-success-border)' : 'var(--mm-border)'}`,
                background: active ? 'var(--mm-primary)' : saved ? 'var(--mm-success-bg)' : 'var(--mm-surface)',
                color: active ? 'var(--mm-on-primary)' : saved ? 'var(--mm-success-text)' : 'var(--mm-text-strong)',
              }}
            >
              {index + 1}
            </button>
          );
        })}
      </nav>
      {/* Beside the question count, not in a box above: a laptop has 20 px to spare before Submit leaves the screen. */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 24px' }}>
        {entry.endsAtLabel && (
          <p data-recovery-closes="" style={{ flex: '1 1 300px', margin: 0, textAlign: 'left', fontSize: 'calc(13.5 * var(--mm-px))', lineHeight: 1.35, fontWeight: 700 }}>
            {recoveryClosingNotice({ endsAtLabel: entry.endsAtLabel, turnsInAtClose: entry.turnsInAtClose })}
          </p>
        )}
        <p aria-live="polite" style={{ flex: entry.endsAtLabel ? '0 1 auto' : 1, margin: 0, fontSize: 'calc(13.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
          Question {position + 1} of {items.length}
          {currentSubmitted
            ? ' · Already submitted.'
            : currentOver
              ? ' · Every try on this question is used, so it will count as incorrect.'
              : ''}
        </p>
      </div>
      {!currentSubmitted && !currentOver && responses[current.itemId] && currentSavedWhere && (
        <p
          role="status"
          data-recovery-saved-where={currentSavedWhere}
          style={{ margin: 0, fontSize: 'calc(13.5 * var(--mm-px))', fontWeight: 700, color: currentSavedWhere === RECOVERY_ANSWER_SAVED_WHERE.ACCOUNT ? 'var(--mm-success-text)' : 'var(--mm-text-muted)' }}
        >
          {RECOVERY_SAVED_COPY[currentSavedWhere]}
        </p>
      )}
      {!currentSubmitted && savedElsewhere !== null && (
        <p data-recovery-saved-elsewhere={current.itemId} style={{ ...panelStyle, margin: 0 }}>
          {savedElsewhere
            ? `Your saved answer: ${savedElsewhere}. To change it, answer again below and save.`
            : 'Your saved work for this question is kept with your account. To change it, answer again below and save.'}
        </p>
      )}
      {currentUnavailable && (
        <p role="status" data-recovery-unavailable={current.itemId} style={{ ...panelStyle, margin: 0, fontWeight: 700 }}>
          {UNAVAILABLE_QUESTION_NOTICE}
        </p>
      )}
      {currentSubmitted ? (
        <p data-recovery-submitted={current.itemId} style={{ ...panelStyle, margin: 0 }}>
          Your answer to this question is already saved. You do not need to answer it again.
        </p>
      ) : (
        <PinnedQuestion
          item={current}
          scratchpads={scratchpads}
          question={currentQuestion}
          assignmentId={assignment.id}
          assignmentCalculatorMode={assignment?.toolPolicy?.calculator || null}
          section={entry.section}
          studentId={studentId}
          studentProfile={studentProfile}
          // A replacement question takes the replaced one's place (same
          // storage index, same position), so it gets its own draft: the old
          // question's saved answer must never pre-fill a different question.
          draftNamespace={`recovery~${entry.section}~o${plan?.opportunity || 1}${current.replaces ? `~${current.itemId}` : ''}`}
          draftIndex={position}
          activityRole={entry.section}
          activityPolicy={policy}
          maximumAttempts={maximumAttempts}
          // Tries used up on another device: over here too, never fresh tries.
          questionRecord={stepRecords[current.itemId] || (currentClosed ? { status: 'expired', attemptCount: maximumAttempts } : null)}
          onRendered={(delivery, rendered) => {
            noteDealt(delivery, rendered);
            markShown(current.itemId);
          }}
          submitLabel="Save answer"
          onUnavailable={markUnavailable}
          onGrade={handleGrade}
          onStepGrade={handleStepGrade}
        />
      )}
      {error && <p role="alert" style={{ margin: 0, color: 'var(--mm-error-text)', fontWeight: 700 }}>{error}</p>}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" disabled={position === 0} onClick={() => setPosition((value) => Math.max(0, value - 1))} style={actionButton(false, position === 0)}>
            Previous
          </button>
          <button type="button" disabled={position >= items.length - 1} onClick={() => setPosition((value) => Math.min(items.length - 1, value + 1))} style={actionButton(false, position >= items.length - 1)}>
            Next
          </button>
        </div>
        <button type="button" disabled={submitting} onClick={submitAll} style={actionButton(true, submitting)}>
          {submitting ? 'Submitting…' : `Submit ${entry.label} (${answeredCount}/${openItems.length} saved)`}
        </button>
      </div>
    </div>
  );
}

export default function SectionRecoveryRunner({
  mode = 'practice',
  assignment,
  entry,
  studentId,
  studentProfile = null,
  // The student's questions on this assignment and the way to send one
  // (App.jsx useTeacherQuestionsOn); no sender without a teacher (RC10).
  teacherQuestions = [],
  sendTeacherQuestion = null,
  onExit,
  onRecord,
  onStartAssessment,
}) {
  // Recovery has the assignment screen's sticky action bar but not its
  // scroll-padding: Tab must not park a control under the bar (S5, job H).
  const hostRef = useRef(null);
  useActionBarFocusReveal(hostRef);
  if (!assignment?.id || !entry) return null;
  if (mode === 'assessment') {
    return (
      <div ref={hostRef} data-recovery-host="assessment" style={{ display: 'contents' }}>
      <AssessmentRunner
        assignment={assignment}
        entry={entry}
        studentId={studentId}
        studentProfile={studentProfile}
        onExit={onExit}
        onRecord={onRecord}
      />
      </div>
    );
  }
  return (
    <div ref={hostRef} data-recovery-host="practice" style={{ display: 'contents' }}>
    <PracticeRunner
      assignment={assignment}
      entry={entry}
      studentId={studentId}
      studentProfile={studentProfile}
      teacherQuestions={teacherQuestions}
      sendTeacherQuestion={sendTeacherQuestion}
      onExit={onExit}
      onRecord={onRecord}
      onStartAssessment={onStartAssessment}
    />
    </div>
  );
}
