// The standards' official wording, which this shows (platform/path/standardsText.js).
import '../../texasStandards.js';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CalculatorPanel from '../CalculatorPanel.jsx';
import ProblemUnderstandingPanel from '../ProblemUnderstandingPanel.jsx';
import QuestionEngine from '../../QuestionEngine.jsx';
import { actionBarFocusOverlap } from '../../platform/layout/actionBarFocusReveal.js';
import useActionBarFocusReveal from '../common/useActionBarFocusReveal.js';
import QuestionPrompt from '../../QuestionPrompt.jsx';
import MathText from '../common/MathText.jsx';
import PathResponseFields, { pathFieldsHaveSteps, pathResponseComplete } from './PathResponseFields.jsx';
import { useAnswerFormRules } from '../../platform/interaction/useAnswerFormRules.js';
import { getStudentSupportPresentation } from '../../studentSupport.js';
import PathQuestionStimulus from './PathQuestionStimulus.jsx';
import PathSolutionReview from './PathSolutionReview.jsx';
import { getEffectiveActivityPolicy, isActivityRole } from '../../platform/policies/activityPolicies.js';
import { resolveCalculatorPolicy } from '../../platform/policies/calculatorPolicy.js';
import { useRuleCourse } from '../../platform/policies/courseRuleContext.js';
import { SUPPORT } from '../../../functions/shared/supportEntitlements.mjs';
import { useLargerText } from '../../platform/layout/largerText.js';
import PathSupportBar, { speechTextFor, supportPresentationStyle } from './PathSupportBar.jsx';
import { questionFromToolPayload } from '../../platform/path/pathToolResponses.js';
import { foldPathDelivery, pathUniversalDesignRole, toolsEntitlementFromPath } from '../../platform/language/supportToolsEntitlement.js';
import { seenHelpText } from '../../platform/language/seenHelpText.js';
import { describeSkill, teksSkillId } from '../../platform/path/skillGraph.js';
import { toDisplayCode } from '../../utils/teksUtils.js';
import StandardBadge from '../common/StandardBadge.jsx';
import { FRAMEWORK_LABELS } from '../../platform/ccmr/assessmentCrosswalk.js';
import { questionAssessmentFramework } from '../../platform/student/questionAlignmentInfo.js';
import { getAssessmentStandardReferences, referenceLabel } from '../../platform/ccmr/assessmentStandardReferences.js';
import { assessmentItemTypeLabel, describeChallengeTier, frameworkExperience } from '../../platform/ccmr/assessmentFidelity.js';
import { ENTER_TO_CONTINUE_HINT, shouldAdvanceOnEnter } from '../../platform/interaction/answerEntryUx.js';
import { gradingClosesQuestion, latestAttemptCount, pathEngineQuestionRecord, sessionHeaderQuestionNumber } from '../../platform/path/pathProgression.js';
import { forgetPathAnswers, readPathAnswers, savePathAnswers } from '../../platform/path/pathAnswerDraft.js';
import { coursePathLevelName } from '../../platform/path/pathPassPresentation.js';
import { PURPOSE_LABEL } from '../../platform/path/recommendationV2.js';
import { toneTextColor } from '../../theme/themeColorRoles.js';

// Three ways a path question can arrive, in order of preference.
//
// SECURE TOOL — the instance carries `pathToolId` and a `tool` payload built by
// the Path Tool Contract. The real MathMaster tool renders from it, and the
// verdict comes back from the server: a systems question is the systems
// workspace, a graphing question is the graphing tool, a relation question is
// the mapping diagram, and none of them holds the answer.
//
// CANONICAL — the instance carries a whole authored question. The simulator
// still uses this for questions whose tool has no contract yet, and grading
// there is local by construction.
//
// SECURE GENERIC — `responseFields`, `choices` and `stimulus`. This is what a
// bank question issues when the mathematics does not need a full tool, and it
// is a real interaction now rather than a row of text boxes: choices are
// choices, an interval is typed with an interval pad, and the material the
// student reads sits in the same card as the answer they are giving.
//
// The distinction is the payload's, not a setting.

const WRAPPER = {
  width: '100%',
  maxWidth: 880,
  minWidth: 0,
  margin: '0 auto',
  padding: '14px 14px 44px',
  boxSizing: 'border-box',
  overflowX: 'clip',
};

// A tool needs the room. 880px is right for a prompt and an answer box, but a
// coordinate plane shares that width with a panel of point tasks, and the plane
// ends up too small to aim at. Reading text still wraps at a comfortable
// measure inside the tool's own shell.
const TOOL_WRAPPER = { ...WRAPPER, maxWidth: 1180 };

const CARD = {
  padding: '18px 18px 20px',
  border: '1px solid var(--mm-border)',
  borderRadius: 14,
  background: 'var(--mm-surface)',
  textAlign: 'left',
  boxShadow: '0 3px 14px rgba(0,0,0,.05)',
};

const DECISION_TONE = {
  support: { background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', border: 'var(--mm-warning-border-soft)' },
  return: { background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', border: 'var(--mm-primary-border)' },
  challenge: { background: 'var(--mm-accent-soft)', color: 'var(--mm-accent-text)', border: 'var(--mm-accent-border)' },
  retention: { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', border: 'var(--mm-success-border)' },
  teacher: { background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)', border: 'var(--mm-error-border-soft)' },
};

/** The skill a student is working on, named the way a student names it. */
const skillNameFor = (questionInstance, session) => {
  // The demo school's skills are named, not standards with a code to look up.
  if (session?.skillName) return session.skillName;
  const code = toDisplayCode(
    questionInstance?.teksCode
    || questionInstance?.alignmentKey
    || session?.currentSkillCode
    || session?.target?.alignmentKey
    || '',
  );
  if (!code) return 'My Math Path';
  const described = describeSkill(teksSkillId(code));
  return described.studentLabel || 'My Math Path';
};

/**
 * The session banner.
 *
 * Says what the student is working on, how far through they are, and how many
 * tries are left on THIS question. Deliberately no score: a running percentage
 * on a practice session turns every question into a grade, which is the
 * opposite of what practice is for.
 */
function SessionHeader({ session, questionInstance, attemptsLeft, attemptsAllowed, assessmentFramework = null, weeklyGoalRequired = null, weeklyLabel = null, onExit = null, reviewing = false }) {
  const total = Number(session?.requiredQuestions) || 5;
  const done = Number(session?.summary?.completedQuestions) || 0;
  // While a closed question and its review are on screen, the server has
  // already counted it: the header names THAT question, not the next one
  // (QA round 2, R2-m2: "Question 2 of 5" over Question 1's review).
  const current = sessionHeaderQuestionNumber({ total, done, reviewing });
  const isRetention = session?.sessionKind === 'retentionProbe';
  // The standard THIS question is on, not the standard the session started on:
  // the routing engine can descend into a prerequisite mid-session, and when it
  // does, the badge has to follow the student.
  const questionCode = toDisplayCode(
    questionInstance?.teksCode
    || questionInstance?.alignmentKey
    || session?.currentSkillCode
    || session?.target?.alignmentKey
    || '',
  );
  const authoredAssessment = questionAssessmentFramework(questionInstance || {});
  const bridgeFramework = questionInstance?.assessmentBridgeFramework || null;
  // New issued questions carry their own assessmentContext. The fallback keeps
  // an already-open pre-deploy CCMR session labelled correctly without ever
  // overriding an explicit course foundation bridge.
  const directFramework = authoredAssessment.examStyle
    ? authoredAssessment.framework
    : (!bridgeFramework && assessmentFramework && !questionInstance?.assessmentContext ? assessmentFramework : null);
  const challengeTier = Number(questionInstance?.ccmrChallengeTier || session?.ccmrChallengeTier || 1);
  const challenge = describeChallengeTier(challengeTier, directFramework);
  const experience = directFramework ? frameworkExperience(directFramework) : null;
  const weeklyPurposeLabel = session?.weeklySlotKey
    ? (weeklyLabel || PURPOSE_LABEL[session?.weeklyPurpose] || String(session?.weeklyPurpose || 'Weekly Path'))
    : null;
  const courseChallengeIntent = !weeklyPurposeLabel
    && !directFramework
    && !bridgeFramework
    && !isRetention
    && String(questionInstance?.coursePracticeIntent || session?.coursePracticeIntent || '') === 'challenge';
  const rawCoursePassLevel = Number(questionInstance?.coursePassLevel || session?.coursePassLevel || 0);
  const coursePassLevel = !courseChallengeIntent && !weeklyPurposeLabel && !directFramework && !bridgeFramework && !isRetention && Number.isFinite(rawCoursePassLevel) && rawCoursePassLevel > 0
    ? Math.max(1, Math.min(3, Math.floor(rawCoursePassLevel)))
    : 0;
  const assessmentReferences = directFramework && questionCode
    ? getAssessmentStandardReferences(teksSkillId(questionCode), directFramework)
    : [];
  const primaryAssessmentReference = assessmentReferences[0] || null;

  return (
    <header style={{ marginBottom: 12 }}>
      {/* AN ACTIVE SESSION HAD NO EXIT AT ALL.
          Not a broken one — none. A student part-way through who needed to stop
          had the browser back button or a reload, which is exactly the "no state
          should require browser refresh" case. Progress is held server-side and
          the session resumes from its lock, so leaving costs nothing; the
          wording says so, because a student who fears losing their work will sit
          on a question rather than go and ask for help. */}
      {onExit && (
        <div style={{ marginBottom: 8 }}>
          <button
            type="button"
            {...(globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeExit(isRetention ? 'Retention check' : skillNameFor(questionInstance, session)) : null)}
            onClick={onExit}
            style={{
              appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
              minHeight: 44, padding: '8px 2px', border: 0, background: 'transparent',
              color: 'var(--mm-primary-text)', fontWeight: 800, fontSize: 'calc(13.5 * var(--mm-px))', cursor: 'pointer',
            }}
          >
            ← Back to My Math Path
          </button>
          <span style={{ display: 'block', color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', lineHeight: 1.45 }}>
            Your work so far is saved. You can pick this session up again.
          </span>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
        <strong style={{ color: 'var(--mm-primary-text)', fontSize: 'calc(16 * var(--mm-px))' }}>
          {isRetention ? 'Quick retention check' : skillNameFor(questionInstance, session)}
        </strong>
        <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
          Question {current} of {total}
          {attemptsAllowed > 1 && attemptsLeft > 0 ? ` · ${attemptsLeft} ${attemptsLeft === 1 ? 'try' : 'tries'} left` : ''}
        </span>
      </div>
      {session?.weeklySlotKey && (
        <div role="status" style={{ marginTop: 8, padding: '9px 11px', borderRadius: 9, background: 'var(--mm-success-bg)', border: '1px solid var(--mm-success-border)', color: 'var(--mm-success-text)', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 850, lineHeight: 1.45 }}>
          WEEKLY PATH · {weeklyPurposeLabel || 'Assigned practice'} · Session {session?.weeklySlot || '?'}{weeklyGoalRequired ? ` of ${weeklyGoalRequired}` : ''} · Completing this session counts toward your weekly target.
        </div>
      )}
      {courseChallengeIntent && (
        <div role="status" style={{ margin: '9px 0 0', padding: '9px 11px', width: 'fit-content', maxWidth: '100%', borderRadius: 9, background: 'var(--mm-accent-soft)', border: '1px solid var(--mm-accent-border)', color: 'var(--mm-accent-text)', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 900, lineHeight: 1.45 }}>
          MY MATH PATH · Challenge · Ahead of your class, and earned
        </div>
      )}
      {coursePassLevel > 0 && (
        <div
          role="status"
          style={{
            margin: '9px 0 0',
            padding: '9px 11px',
            width: 'fit-content',
            maxWidth: '100%',
            borderRadius: 9,
            background: coursePassLevel >= 3 ? 'var(--mm-accent-soft)' : 'var(--mm-primary-subtle)',
            border: `1px solid ${coursePassLevel >= 3 ? 'var(--mm-accent-border)' : 'var(--mm-tint-border)'}`,
            color: coursePassLevel >= 3 ? 'var(--mm-accent-text)' : 'var(--mm-primary-text)',
            fontSize: 'calc(12.5 * var(--mm-px))',
            fontWeight: 900,
            lineHeight: 1.45,
          }}
        >
          MY MATH PATH · Level {coursePassLevel} · {coursePathLevelName(coursePassLevel)}
        </div>
      )}
      {directFramework && !bridgeFramework && (
        <div
          role="status"
          style={{
            margin: '9px 0 0', padding: '11px 13px', borderRadius: 11,
            background: challengeTier >= 2 ? 'var(--mm-accent-soft)' : 'var(--mm-primary-soft)',
            border: `2px solid ${challengeTier >= 2 ? '#7e57c2' : '#1a73e8'}`,
            color: 'var(--mm-text-strong)', lineHeight: 1.45,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'baseline' }}>
            <strong style={{ color: challengeTier >= 2 ? 'var(--mm-accent-text)' : 'var(--mm-primary-text)', fontSize: 'calc(13 * var(--mm-px))', letterSpacing: 0.35 }}>
              {experience?.shortLabel || FRAMEWORK_LABELS[directFramework] || directFramework} · {challenge.shortLabel}
            </strong>
            <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 800 }}>
              {assessmentItemTypeLabel(questionInstance || {})}
            </span>
          </div>
          {primaryAssessmentReference && (
            <div style={{ marginTop: 4, color: 'var(--mm-accent-text)', fontWeight: 850, fontSize: 'calc(12 * var(--mm-px))' }}>
              {referenceLabel(primaryAssessmentReference)}
            </div>
          )}
          <div style={{ marginTop: 5, display: 'flex', flexWrap: 'wrap', gap: '4px 12px', color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))' }}>
            <span>{experience?.calculatorSummary || (questionInstance?.calculatorPolicy === 'none' ? 'No calculator' : 'Calculator policy follows the assessment')}</span>
            <span>{challenge.label}</span>
          </div>
          {challengeTier >= 2 && (
            <div style={{ marginTop: 5, color: 'var(--mm-accent-text)', fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 750 }}>
              {challenge.explanation}
            </div>
          )}
        </div>
      )}
      {bridgeFramework && (
        <p role="status" style={{ margin: '6px 0 0', padding: '7px 10px', width: 'fit-content', maxWidth: '100%', borderRadius: 8, background: 'var(--mm-warning-bg)', border: '1px solid var(--mm-warning-border-soft)', color: 'var(--mm-warning-text)', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 800, lineHeight: 1.45 }}>
          Foundation bridge for {FRAMEWORK_LABELS[bridgeFramework] || bridgeFramework} practice · strengthen this math first, then return to exam-format questions.
        </p>
      )}
      {questionCode && (
        <StandardBadge code={questionCode} framework={directFramework} domainId={questionInstance?.assessmentContext?.domainId || null} examStyle={Boolean(directFramework)} style={{ marginTop: 7 }} />
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label="Progress through this session"
        style={{ display: 'flex', gap: 4, marginTop: 8 }}
      >
        {Array.from({ length: total }, (unused, index) => (
          <span
            key={index}
            // Done, the one being worked, or to come: forced colours draw none
            // of the three fills, so each step says which it is (theme/forcedColors.css).
            data-mm-progress-step={index < done ? 'done' : index === done ? 'current' : 'todo'}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 999,
              background: index < done ? '#1a73e8' : index === done ? '#a8c7fa' : 'var(--mm-surface-control)',
            }}
          />
        ))}
      </div>
    </header>
  );
}

/** Why the path just changed direction, in the student's own terms. */
function DecisionBanner({ notice }) {
  if (!notice?.message) return null;
  const tone = DECISION_TONE[notice.tone] || DECISION_TONE.return;
  return (
    <div
      role="status"
      style={{
        margin: '0 0 12px',
        padding: '10px 13px',
        borderRadius: 10,
        border: `1px solid ${tone.border}`,
        background: tone.background,
        color: toneTextColor(tone.color),
        fontSize: 'calc(13.5 * var(--mm-px))',
        lineHeight: 1.55,
      }}
    >
      {notice.headline && <strong style={{ display: 'block', marginBottom: 2 }}>{notice.headline}</strong>}
      {notice.message}
    </div>
  );
}

export const PathSessionPlayer = ({
  session,
  questionInstance,
  lastGradingResult,
  lastFeedback = null,
  lastSupport = null,
  solutionReview = null,
  routeNotice = null,
  isSubmitting,
  isAdvancing = false,
  continueLabel = 'Next question',
  assessmentFramework = null,
  weeklyGoalRequired = null,
  weeklyLabel = null,
  studentProfile,
  onSubmitAnswer,
  onContinue = null,
  // One logical level up: My Math Path, never Home. Null in the teacher
  // simulator, which has its own frame around this.
  onExit = null,
  // The session is the page's <main>, as every student's is. A teacher's page (the Path
  // Simulator, Demo Experience) has one already and passes false: the session is then a plain
  // <div>, so the page has one main and not a main inside a main (TT27).
  mainLandmark = true,
  // A student's own session keeps what is typed on this device (pathAnswerDraft.js).
  // Demo Experience does not: its questions have the same ids every time.
  keepAnswers = false,
}) => {
  const [responsesByQuestion, setResponsesByQuestion] = useState({});
  // SHOW THE STEP (SP-4b): whether each field's step lets its box open, for
  // the question on screen (PathResponseFields reports it).
  const [stepsOpen, setStepsOpen] = useState({ instanceId: '', open: true });
  const [calculatorUsed, setCalculatorUsed] = useState(false);
  const [contextScaffoldUsed, setContextScaffoldUsed] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  // What the support bar actually rendered and what the student pressed. The
  // server intersects both with the authorized set before believing them.
  const [supportDelivery, setSupportDelivery] = useState({ presented: [], used: [] });
  const feedbackRef = useRef(null);
  const checkRef = useRef(null);
  const workspaceRef = useRef(null);
  // The Path has the sticky action bar but not the assignment screen's
  // scroll-padding: Tab must not park a control under it (S5, job H).
  useActionBarFocusReveal(workspaceRef);

  const instanceId = questionInstance?.questionInstanceId || '';
  // What this device kept of the question on screen: its boxes open with it.
  const keptAnswers = useMemo(() => (keepAnswers ? readPathAnswers(instanceId) : {}), [keepAnswers, instanceId]);
  // Closed (right, or out of tries): the kept copy has done its work.
  useEffect(() => {
    if (keepAnswers && gradingClosesQuestion(lastGradingResult)) forgetPathAnswers(instanceId);
  }, [keepAnswers, lastGradingResult, instanceId]);
  // The responses the last result is about: a choice changed since then has not been checked.
  const [checked, setChecked] = useState(null);
  const responsesRef = useRef(responsesByQuestion);
  responsesRef.current = responsesByQuestion;
  useEffect(() => {
    setChecked(lastGradingResult ? { grading: lastGradingResult, values: responsesRef.current[instanceId] || keptAnswers } : null);
  }, [lastGradingResult, instanceId]);
  // The form a box asks for (answerForm, Q51/Q52), loaded only when such a box
  // is on screen; until it is in, those boxes hold their entry and Check waits (useAnswerFormRules.js).
  useAnswerFormRules(questionInstance?.responseFields);
  const activityRole = questionInstance?.activityRole || 'practice';
  const activityPolicy = getEffectiveActivityPolicy(activityRole);
  // The engine runs the role's policy without replacement. My Math Path never
  // replaces a question: the session moves on with "Next question". Under the
  // role's own policy a question closed by a miss offered "Request New
  // Question", a button with nothing behind it here (the engine is given no
  // onRequestNewQuestion). An unknown role passes no policy, so the engine's
  // support ladder still fails closed on it.
  const engineActivityPolicy = useMemo(
    () => (isActivityRole(activityRole) ? { ...activityPolicy, allowReplacement: false } : null),
    [activityRole, activityPolicy],
  );
  const ruleCourse = useRuleCourse();
  const calculatorPolicy = useMemo(() => resolveCalculatorPolicy({
    questionSpec: questionInstance || {},
    activityPolicy,
    studentSupportProfile: studentProfile,
    course: ruleCourse,
  }), [questionInstance, activityPolicy, studentProfile, ruleCourse]);

  // Keyed on the question instance, not on the payload object: the container
  // replaces `questionInstance` after every attempt to update the attempt
  // count, and rebuilding the question object each time would reset the tool
  // and throw away the student's work between attempts.
  const secureQuestion = useMemo(
    () => questionFromToolPayload(questionInstance),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questionInstance?.questionInstanceId, questionInstance?.pathToolId],
  );

  // A new question closes the hint panel; a second attempt on the SAME question
  // does not, because the student is still using it.
  useEffect(() => { setHintOpen(false); }, [instanceId]);

  // Which authorized supports apply to THIS question. Decided by the server at
  // issue time — the browser does not read a profile and decide for itself
  // what it is allowed to offer.
  const applicableSupports = useMemo(
    () => (Array.isArray(questionInstance?.applicableSupports) ? questionInstance.applicableSupports : []),
    [questionInstance],
  );

  // A tool question renders QuestionEngine, not the support bar. Its Support
  // tools come from the same server list, and what its tray showed and what
  // the student opened travel with the attempt exactly like the bar's —
  // keyed to this question instance, so one question's facts never ride on
  // the next.
  const supportLanguage = questionInstance?.supportLanguage || null;
  // Vocabulary and Read aloud for every student in an ordinary practice
  // session (universal design, as on assignments); null — nothing extra — on a
  // retention check, exam-framework practice or a diagnostic item.
  const universalDesignRole = pathUniversalDesignRole({ session, questionInstance, assessmentFramework });
  const engineSupportTools = useMemo(
    () => toolsEntitlementFromPath({ applicableSupports, translationLanguage: supportLanguage, activityRole: universalDesignRole }),
    [applicableSupports, supportLanguage, universalDesignRole],
  );
  const [engineDelivery, setEngineDelivery] = useState({ key: '', presented: [], used: [] });
  const onEngineSupportEvidence = useCallback((record) => {
    setEngineDelivery((current) => foldPathDelivery(current, record, { key: instanceId, applicableSupports }));
  }, [applicableSupports, instanceId]);
  const engineSupports = engineDelivery.key === instanceId ? engineDelivery : { presented: [], used: [] };

  // Everything a student would need read to them, in the order they meet it.
  // Deliberately excludes anything the server holds back — a read-aloud button
  // must never become a way to hear the answer.
  const speechText = useMemo(() => {
    if (!questionInstance) return '';
    const parts = [
      questionInstance.context?.scenario,
      questionInstance.prompt,
      questionInstance.formulaLatex,
      ...(questionInstance.choices || []).map((choice, index) => `Option ${index + 1}. ${choice?.label ?? ''}`),
      ...(questionInstance.responseFields || []).map((field) => field?.label),
    ];
    return speechTextFor(parts.filter(Boolean).join('. '));
  }, [questionInstance]);

  // Larger text grows the page's root, as it does on an assignment: from the server's list, like every support here.
  useLargerText((questionInstance?.applicableSupports || []).includes(SUPPORT.LARGE_TEXT));
  const presentationStyle = useMemo(
    () => supportPresentationStyle(supportDelivery.presented),
    [supportDelivery.presented],
  );

  // Path pages must never pan sideways. MathLive, native numeric fields and
  // SVG keyboard interaction can all ask Chromium to reveal a focused caret.
  // When browser zoom/device scaling makes a wide tool barely exceed the visual
  // viewport, Chromium may satisfy that request by changing document scrollX.
  // Preserve vertical scrolling, but force the document's horizontal origin
  // back to zero for the entire Path question.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return undefined;
    let frame = 0;

    let trailingTimer = 0;

    const restoreHorizontalOrigin = () => {
      frame = 0;
      const top = Number(window.scrollY || window.pageYOffset || 0);

      // Reset the page AND any horizontally-scrollable ancestor Chromium chose
      // while trying to reveal the MathLive caret.
      let node = workspaceRef.current;
      while (node) {
        if (Number(node.scrollLeft || 0) !== 0) node.scrollLeft = 0;
        node = node.parentElement;
      }

      if (Number(window.scrollX || window.pageXOffset || 0) !== 0) window.scrollTo(0, top);
      if (document.documentElement) document.documentElement.scrollLeft = 0;
      if (document.body) document.body.scrollLeft = 0;
    };

    const scheduleRestore = () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (trailingTimer) window.clearTimeout(trailingTimer);

      // MathLive and Chromium can schedule their own reveal AFTER the keydown
      // handler. Reset once on the next paint and once after that work settles.
      frame = window.requestAnimationFrame(() => {
        restoreHorizontalOrigin();
        window.requestAnimationFrame(restoreHorizontalOrigin);
      });
      trailingTimer = window.setTimeout(restoreHorizontalOrigin, 40);
    };

    const root = workspaceRef.current;
    root?.addEventListener('focusin', scheduleRestore, true);
    root?.addEventListener('keydown', scheduleRestore, true);
    root?.addEventListener('input', scheduleRestore, true);
    document.addEventListener('scroll', scheduleRestore, true);
    window.addEventListener('scroll', scheduleRestore, { passive: true });
    window.visualViewport?.addEventListener?.('scroll', scheduleRestore, { passive: true });
    scheduleRestore();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (trailingTimer) window.clearTimeout(trailingTimer);
      root?.removeEventListener('focusin', scheduleRestore, true);
      root?.removeEventListener('keydown', scheduleRestore, true);
      root?.removeEventListener('input', scheduleRestore, true);
      document.removeEventListener('scroll', scheduleRestore, true);
      window.removeEventListener('scroll', scheduleRestore);
      window.visualViewport?.removeEventListener?.('scroll', scheduleRestore);
    };
  }, [instanceId]);

  // Move the reader to the response when it changes. Chromebook screens are
  // short, and a student who submitted at the bottom of the card should not
  // have to hunt for what the platform said back.
  useEffect(() => {
    if (!lastFeedback && !lastGradingResult) return;
    feedbackRef.current?.focus?.();
    // An older Chrome leaves out the room kept for the button when the words are already in the window, so measure.
    const covered = actionBarFocusOverlap({ target: feedbackRef.current?.getBoundingClientRect?.(), bar: checkRef.current?.getBoundingClientRect?.(), gap: 18 });
    if (covered > 0) window.scrollBy(0, covered);
  }, [lastFeedback, lastGradingResult]);

  // Once a response is correct, Enter becomes the same deliberate continue
  // action as the visible Next question button. A window listener is used here
  // because locking the answer can move focus away from the disabled field.
  // This only activates after correctness is confirmed; wrong/finalized work
  // still requires the student to review the on-screen next step.
  useEffect(() => {
    const canAdvance = Boolean(gradingClosesQuestion(lastGradingResult) && typeof onContinue === 'function' && !isAdvancing);
    if (!canAdvance || typeof window === 'undefined') return undefined;
    const handleContinueShortcut = (event) => {
      if (!shouldAdvanceOnEnter({ event, canAdvance })) return;
      event.preventDefault();
      event.stopPropagation();
      onContinue();
    };
    window.addEventListener('keydown', handleContinueShortcut, true);
    return () => window.removeEventListener('keydown', handleContinueShortcut, true);
  }, [lastGradingResult, onContinue, isAdvancing]);

  if (!questionInstance) {
    return <div style={{ padding: 50, textAlign: 'center', color: 'var(--mm-text-muted)' }}>Preparing the next question…</div>;
  }

  const attemptsUsed = latestAttemptCount(questionInstance, lastGradingResult);
  const attemptsAllowed = Number(questionInstance.attemptsAllowed) || activityPolicy.attempts || 3;
  const finalized = gradingClosesQuestion(lastGradingResult);
  // The header names the reviewed question while its review is on screen:
  // when the grading closed it, or while the container holds for Continue.
  // The container decides that hold from the whole response
  // (responseClosesQuestion), so an older server that signals closure only
  // with needsNextQuestion still counts, and so does a failed advance.
  const reviewing = finalized || typeof onContinue === 'function';
  // A question whose review the session holds has no try left: one answered
  // on the first of three tries said "2 tries left" over its own review.
  const attemptsLeft = typeof onContinue === 'function' ? 0 : Math.max(0, attemptsAllowed - attemptsUsed);
  const Landmark = mainLandmark ? 'main' : 'div';

  // A secure payload wins over a canonical one: if the server built a tool
  // payload it also kept the grading definition, and the verdict is its own.
  const canonical = secureQuestion || questionInstance.canonicalQuestion || null;
  if (canonical) {
    return (
      <Landmark ref={workspaceRef}
        {...(globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeQuestion({
          title: 'My Path',
          sectionLabel: skillNameFor(questionInstance, session),
          number: sessionHeaderQuestionNumber({ total: Number(session?.requiredQuestions) || 5, done: Number(session?.summary?.completedQuestions) || 0, reviewing }),
          count: Number(session?.requiredQuestions) || 5,
        }, workspaceRef) : null)}
        style={TOOL_WRAPPER}
      >
        <SessionHeader
          session={session}
          questionInstance={questionInstance}
          attemptsLeft={attemptsLeft}
          attemptsAllowed={attemptsAllowed}
          assessmentFramework={assessmentFramework}
          weeklyGoalRequired={weeklyGoalRequired}
          weeklyLabel={weeklyLabel}
          onExit={onExit}
          reviewing={reviewing}
        />
        <DecisionBanner notice={routeNotice} />

        <QuestionEngine
          question={canonical}
          // The session owns the attempt count, so the renderer is told where
          // the student actually is. Passing null gave the student unlimited
          // attempts on screen while the session finalized underneath them;
          // the stored count alone left a question the server had closed open
          // with a try left. Closed while the session holds its review for
          // "Next question" (pathEngineQuestionRecord).
          questionRecord={pathEngineQuestionRecord({ questionInstance, grading: lastGradingResult, closed: typeof onContinue === 'function', attemptsAllowed })}
          studentProfile={studentProfile}
          supportEntitlement={engineSupportTools}
          onSupportEvidence={onEngineSupportEvidence}
          maximumAttempts={questionInstance.attemptsAllowed}
          activityRole={questionInstance.activityRole || 'practice'}
          activityPolicy={engineActivityPolicy}
          showStandardBadge={false}
          draftKey={`path-${questionInstance.questionInstanceId}`}
          // With a secure payload the engine collects raw work and the server
          // decides; `onGrade` is not used at all on that route.
          serverGrading={secureQuestion ? {
            pathToolId: questionInstance.pathToolId,
            submit: async (rawWork, supportUsage, meta) => onSubmitAnswer?.(
              { raw: rawWork, responseKey: meta?.responseKey || '' },
              {
                ...supportUsage,
                calculatorUsed: supportUsage?.calculatorUsed ?? calculatorUsed,
                supportsPresented: engineSupports.presented,
                supportsUsed: engineSupports.used,
              },
            ),
          } : null}
          onGrade={async (isCorrect, questionDetails, parts, supportUsage) => {
            // Everything the engine observed about assistance travels with the
            // result, so the player never has to assert that a student worked
            // independently.
            await onSubmitAnswer?.(
              { responses: parts, questionDetails },
              {
                ...supportUsage,
                calculatorUsed: supportUsage?.calculatorUsed ?? calculatorUsed,
                supportsPresented: engineSupports.presented,
                supportsUsed: engineSupports.used,
              },
              { isCorrect },
            );
            return null;
          }}
        />

        <PathSolutionReview review={solutionReview} wasCorrect={Boolean(lastGradingResult?.isCorrect)} />
        {onContinue && (
          <ContinueAction onContinue={onContinue} pending={isAdvancing} label={continueLabel} />
        )}
      </Landmark>
    );
  }

  // --- The secure generic renderer ---------------------------------------------

  const fields = questionInstance.responseFields?.length
    ? questionInstance.responseFields
    : [{ id: 'answer', label: 'Answer', inputProfile: questionInstance.choices?.length ? 'choice' : 'text' }];
  const values = responsesByQuestion[instanceId] || keptAnswers;
  // A field with a step is not answered, and Check waits, until its step lets
  // the box open (SP-4b). The student's See every part at once support opens
  // every box at once.
  const stepsOptional = getStudentSupportPresentation(studentProfile).everyPartAtOnce === true;
  const stepsReady = stepsOptional || !pathFieldsHaveSteps(fields) || (stepsOpen.instanceId === instanceId && stepsOpen.open);
  const complete = pathResponseComplete(fields, values) && stepsReady;

  // The server's word on a field, while it still holds what the server read.
  const wasRight = (fieldId) => {
    if (!checked || checked.grading !== lastGradingResult || checked.values[fieldId] !== values[fieldId]) return null;
    const verdict = checked.grading.parts?.find((part) => part.id === fieldId) || (fields.length === 1 ? checked.grading : null);
    return typeof verdict?.isCorrect === 'boolean' ? verdict.isCorrect : null;
  };

  const setFieldValue = (fieldId, value) => {
    setResponsesByQuestion((current) => {
      // Keyed by question instance, so a second attempt opens with the work the
      // student already did rather than an empty box.
      const next = { ...(current[instanceId] || keptAnswers), [fieldId]: value };
      if (keepAnswers) savePathAnswers(instanceId, next);
      return { ...current, [instanceId]: next };
    });
  };

  const submit = async () => {
    if (!complete || isSubmitting || finalized) return;
    await onSubmitAnswer?.(
      { responses: values },
      {
        calculatorUsed,
        contextScaffoldUsed,
        // A conceptual hint the student opened is mathematical help, and it
        // travels so mastery evidence records that this success was supported.
        hintUsed: hintOpen && Boolean(lastSupport?.hint),
        teacherAssisted: false,
        scaffoldUsed: contextScaffoldUsed,
        remediationUsed: false,
        workedExampleUsed: false,
        isMathematicallyIndependent: !contextScaffoldUsed && !(hintOpen && Boolean(lastSupport?.hint)),
        // ACCESS accommodations. Sent as what actually rendered and what the
        // student actually pressed — not as a copy of their profile. The
        // server intersects both with the authorized set, so this can only
        // ever narrow what gets recorded, never widen it.
        supportsPresented: supportDelivery.presented,
        supportsUsed: supportDelivery.used,
      },
    );
  };

  const feedbackTone = lastGradingResult?.isCorrect
    ? { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' }
    : finalized
      ? { background: 'var(--mm-surface-control)', color: 'var(--mm-text)' }
      : { background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)' };

  return (
    <Landmark ref={workspaceRef} style={WRAPPER}>
      <SessionHeader
        session={session}
        questionInstance={questionInstance}
        attemptsLeft={attemptsLeft}
        attemptsAllowed={attemptsAllowed}
        assessmentFramework={assessmentFramework}
        weeklyGoalRequired={weeklyGoalRequired}
        weeklyLabel={weeklyLabel}
        onExit={onExit}
        reviewing={reviewing}
      />
      <DecisionBanner notice={routeNotice} />

      <section style={{ ...CARD, ...presentationStyle }}>
        <PathSupportBar
          applicableSupports={applicableSupports}
          speechText={speechText}
          questionInstanceId={instanceId}
          onDelivery={setSupportDelivery}
          disabled={isSubmitting}
          prompt={questionInstance?.prompt || ''}
          // The hint they opened and the feedback on the screen (AX43): the
          // hint is on screen only until the question is finished.
          seenText={seenHelpText({
            hints: lastSupport?.hint && !finalized ? [lastSupport.hint] : [],
            revealed: hintOpen ? 1 : 0,
            feedback: lastFeedback?.message || '',
          })}
          toolType={questionInstance?.pathToolId || questionInstance?.questionType || ''}
          supportLanguage={supportLanguage}
          universalDesignRole={universalDesignRole}
        />

        {questionInstance.isDevelopmentSandbox && (
          <p style={{ margin: '0 0 12px', padding: '8px 11px', borderRadius: 8, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>
            Developer sandbox — this is not authored MathMaster content.
          </p>
        )}

        {questionInstance.context?.scenario && (
          <ProblemUnderstandingPanel context={questionInstance.context} onScaffoldComplete={() => setContextScaffoldUsed(true)} />
        )}

        <QuestionPrompt variant="task">{questionInstance.prompt}</QuestionPrompt>

        {questionInstance.formulaLatex && (
          <MathText as="div" style={{ margin: '0 0 14px', fontSize: 'calc(19 * var(--mm-px))', textAlign: 'center' }}>
            {`$${questionInstance.formulaLatex}$`}
          </MathText>
        )}

        <PathQuestionStimulus stimulus={questionInstance.stimulus} />

        <PathResponseFields
          key={instanceId}
          fields={fields}
          questionChoices={questionInstance.choices || []}
          values={values}
          onChangeField={setFieldValue}
          onSubmit={submit}
          disabled={isSubmitting || finalized}
          stepsClosed={finalized}
          wasRight={wasRight}
          stepsOptional={stepsOptional}
          draftKey={`path-${instanceId}`}
          onStepsOpenChange={(open) => setStepsOpen((current) => (current.instanceId === instanceId && current.open === open ? current : { instanceId, open }))}
        />

        {/* The conceptual hint, released by the server on the second miss and
            never before. It is opened deliberately, and opening it is recorded. */}
        {lastSupport?.hint && !finalized && (
          <div style={{ marginTop: 14 }}>
            {hintOpen ? (
              <div style={{ padding: '11px 13px', borderRadius: 9, background: 'var(--mm-surface-tint)', border: '1px solid var(--mm-tint-border)', color: 'var(--mm-primary-text)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.6 }}>
                <strong style={{ display: 'block', marginBottom: 3 }}>Something to think about</strong>
                <MathText>{lastSupport.hint}</MathText>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setHintOpen(true)}
                style={{ minHeight: 40, padding: '0 14px', border: '1px solid var(--mm-tint-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 800, cursor: 'pointer' }}
              >
                Show me something to think about
              </button>
            )}
          </div>
        )}

        {(lastFeedback || lastGradingResult) && (
          <div
            ref={feedbackRef}
            tabIndex={-1}
            aria-live="polite"
            // Room for "Check my answer", which sticks to the bottom of the window over this: 48px of button, 10 below it
            // and 18 above. Without it the button hid the result of the try it asked for.
            style={{ marginTop: 16, scrollMarginBottom: 76, padding: '12px 14px', borderRadius: 9, fontSize: 'calc(14.5 * var(--mm-px))', lineHeight: 1.6, ...feedbackTone }}
          >
            <MathText>
              {lastFeedback?.message
                || (lastGradingResult?.isCorrect
                  ? 'Correct.'
                  : finalized ? 'Recorded. Moving forward.' : 'Not yet. Try again.')}
            </MathText>
          </div>
        )}

        {/* STICKY ON A SHORT SCREEN.
            A school Chromebook at 1366x768 leaves roughly 600px of page once
            the browser chrome is accounted for. Prompt, stimulus, response
            fields, hint panel and feedback all live above this button, so on a
            longer question the student had to scroll down to submit and back up
            to read the response. The action follows them instead.
            `position: sticky` degrades to normal flow wherever it is not
            supported, so nothing is lost on an older browser. */}
        {!finalized && (
          <button
            ref={checkRef}
            type="button"
            onClick={submit}
            disabled={!complete || isSubmitting}
            style={{
              position: 'sticky',
              bottom: 10,
              zIndex: 2,
              width: '100%',
              marginTop: 18,
              minHeight: 48,
              padding: '12px 16px',
              border: 0,
              borderRadius: 9,
              background: !complete || isSubmitting ? '#dadce0' : '#1a73e8',
              color: '#fff',
              fontSize: 'calc(16 * var(--mm-px))',
              fontWeight: 900,
              boxShadow: '0 -2px 12px rgba(255,255,255,.9)',
              cursor: !complete || isSubmitting ? 'not-allowed' : 'pointer',
            }}
          >
            {isSubmitting ? 'Checking…' : 'Check my answer'}
          </button>
        )}
      </section>

      <PathSolutionReview review={solutionReview} wasCorrect={Boolean(lastGradingResult?.isCorrect)} />

      {finalized && onContinue && (
        <ContinueAction onContinue={onContinue} pending={isAdvancing} label={continueLabel} />
      )}

      <CalculatorPanel policy={calculatorPolicy} onCalculatorOpened={() => setCalculatorUsed(true)} />
    </Landmark>
  );
};

const ContinueAction = ({ onContinue, pending = false, label = 'Next question' }) => (
  <div style={{ marginTop: 16 }}>
    <button
      type="button"
      onClick={onContinue}
      disabled={pending}
      aria-keyshortcuts="Enter"
      aria-busy={pending ? 'true' : undefined}
      style={{
        ...continueButtonStyle,
        marginTop: 0,
        opacity: pending ? 0.7 : 1,
        cursor: pending ? 'wait' : 'pointer',
      }}
    >
      {pending ? 'Loading next question…' : label}
    </button>
    <p style={{ margin: '7px 0 0', textAlign: 'center', color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 750 }}>
      {ENTER_TO_CONTINUE_HINT}
    </p>
  </div>
);

const continueButtonStyle = {
  width: '100%',
  marginTop: 16,
  minHeight: 48,
  padding: '12px 16px',
  border: 0,
  borderRadius: 9,
  background: '#1a73e8',
  color: '#fff',
  fontSize: 'calc(16 * var(--mm-px))',
  fontWeight: 900,
  cursor: 'pointer',
};

export default PathSessionPlayer;
