import { Suspense, lazy, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { StaarHostContext, staarPresentationProps } from './platform/staar/staarHostContext.js';
import { CHECKPOINT_DEBOUNCE_MS, responseSignature, studentChangedResponse } from './platform/performance/responseCheckpoint.js';
import GraphLine from './GraphLine';
import NumberLine from './NumberLine';
import FractionGrader from './FractionGrader';
import LiteralGrader from './LiteralGrader';
import SystemGrader from './SystemGrader';
import TableGrader from './TableGrader';
import OrderedPairGrader from './OrderedPairGrader';
import MultiAnswerGrader from './MultiAnswerGrader';
import FunctionGraphBuilder from './FunctionGraphBuilder';
import GraphAnalysis from './GraphAnalysis';
import StepByStepAlgebra from './StepByStepAlgebra';
import StepByStepAlgebraCore from './StepByStepAlgebraCore';
import LinearInterceptsOrchestrator from './LinearInterceptsOrchestrator';
import MultiRelationAlgebra from './MultiRelationAlgebra';
import {
  ALGEBRA_WORKSPACE_ROUTES,
  prepareQuestionForRuntimeRouting,
  resolveAlgebraWorkspaceRoute,
} from './platform/algebra/algebraWorkspaceRoute.js';
import ScratchpadOverlay from './ScratchpadOverlay';
import { legacySolutionReviewContent } from './SolutionReview';
import SolutionReviewPanel from './SolutionReviewPanel';
import HintPanel from './platform/supports/hints/HintPanel.jsx';
import { useAttemptSignals } from './platform/signals/useAttemptSignals.js';
import { SupportedTextActions } from './platform/supports/SupportedText.jsx';
import MathText from './components/common/MathText.jsx';
import { buildQuestionHints, diagnosisHint, hintLadderView, hintRelease } from './platform/supports/hints/questionHints.js';
import { hintCostSentence } from './platform/supports/hints/hintCopy.js';
import { hintPanelFocusTarget, keepHintPanelInView, requestedHintPanelPlace } from './platform/supports/hints/hintPanelReveal.js';
import { pinnedReferenceCards } from './platform/supports/referenceCards/referenceCardRule.js';
import { EXAMPLE_OPENED_ANNOUNCEMENT, exampleOpensByItself, exampleSectionRule, fadedExample, lessonExampleContext, workedExampleFor } from './platform/supports/workedExample/examplePlayer.js';
import { focusAfterYourTurn } from './platform/supports/workedExample/yourTurnFocus.js';
import { spotTheMistakeFor } from './platform/supports/workedExample/spotTheMistake.js';
import { SR_ONLY_STYLE } from './ui/srOnly.js';
import PracticeLikeThis from './platform/supports/workedExample/PracticeLikeThis.jsx';
import ExampleDialog from './platform/supports/workedExample/ExampleDialog.jsx';
import SupportSheet from './platform/supports/SupportSheet.jsx';
import { chosenOptionReasons, oneTryNotice } from './platform/supports/feedback/oneTryChoice.js';
import { focusOnText, missOutcomeText, sameAnswerAgainText, submitActionLabel, submitTryCost, triesLeftText } from './platform/student/submitCost.js';
import { LANGUAGE_TOOLS, START_OVER, START_QUESTION_OVER, STARTING_OVER } from './platform/student/studentWords.js';
import './components/student/SubmitCost.css';
import { closedQuestionEnterAction } from './platform/interaction/closedQuestionEnter.js';
import { READ_ONLY_WORK_AREA_LABEL, READ_ONLY_WORK_AREA_SELECTOR, bindReadOnlyWorkArea } from './platform/interaction/readOnlyWorkArea.js';
import { GRAPH_READ_OUT_SUPPORT_ID, GraphReadOutProvider, graphReadOutEntitled } from './platform/supports/graphReadOut.js';
import { questionModuleFailureKey } from './platform/runtime/questionModuleFailureKey.js';
import { practiceLikeThisOffered } from './platform/supports/workedExample/practiceLikeThis.js';
import { buildPartReviewRows, closedQuestionHasReview, responseIsProse } from './platform/supports/review/closedQuestionReview.js';
import { closedAttemptText, feedbackOpenForItem, hintOfferedAfterMiss, missFeedback } from './platform/supports/feedback/attemptFeedbackPlan.js';
import { attemptSupportUsageFrom, rememberSupportUse, restoredSupportUse } from './platform/supports/supportUseMemory.js';
import { diagnoseMiss, displayFamilyValues } from './platform/supports/feedback/missDiagnosis.js';
import { standardFormMultipleNote } from './platform/supports/feedback/standardFormMultipleNote.js';
import { backUpStepFor, backUpStepWritten } from './platform/supports/feedback/backUpStep.js';
import { partialCreditBreakdown } from './platform/supports/feedback/partialCreditBreakdown.js';
import { displayGradingSurface } from './platform/grading/displayGradingSurface.js';
import { ATTEMPT_RESULT_FOCUS_ATTRIBUTE, revealAttemptResult } from './platform/student/attemptResultsReveal.js';
import { prefersReducedMotion, scrollMotion } from './motionPreference.js';
import { isReplacementNotQueued, isSubmissionNotQueued } from './platform/student/submissionNotQueued.js';
import { parseFamilyGenerationKey } from './problemGenerator';
import { clearDraftSaveProblemsForFamily } from './platform/persistence/draftSaveHealth.js';
import GuidedClassworkCoach from './GuidedClassworkCoach';
import { resolveGuidedNotes } from './guidedNotes';
import RelationshipModel from './RelationshipModel';
import WorkflowRunner from './platform/workflow/WorkflowRunner';
import { readComposedQuestion } from './platform/workflow/questionWorkflow';
import { DRAWN_QUESTION_ROUTE, drawnQuestionKind } from './platform/question/drawnQuestionKind.js';
import { composedReasonsNote } from './platform/workflow/workflowReviewState.js';
import { withShuffledSortCards } from './platform/workflow/sortCardOrder.js';
import { buildLiteralWorkspaceQuestion, usesLiteralWorkspace } from './literalWorkspace';
import GraphScenarioMatch from './GraphScenarioMatch';
import GraphComparison from './GraphComparison';
import GraphStory from './GraphStory';
import ContextInterpretation from './ContextInterpretation';
import MathDisplay from './MathDisplay';
import { generateQuestion } from './problemGenerator';
import { buildSupportUsage, getStudentSupportPresentation } from './studentSupport';
import { quarantineQuestionDraftFamily, removeQuestionDraftFamily, resetQuestionDraftFamily } from './questionDraftStorage';
import { graphingLinesKeyFor } from './components/calculator/graphingLineMemory.js';
import CalculatorPanel from './components/CalculatorPanel';
import ProblemUnderstandingPanel from './components/ProblemUnderstandingPanel';
import MobileViewportContainer, { isMobileQuestionViewport } from './components/student/MobileViewportContainer';
import { normalizeContextualQuestion } from './platform/context/wordProblemLayer';
import { getEffectiveActivityPolicy, isActivityRole } from './platform/policies/activityPolicies';
import { CALCULATOR_MODES, calculatorKeyPointsShown, calculatorSolutionHintsShown, resolveCalculatorPolicy } from './platform/policies/calculatorPolicy';
import { useRuleCourse } from './platform/policies/courseRuleContext.js';
import { getToolDefinition } from './tools/toolRegistry';
import { buildRawPathResponse } from './platform/path/pathToolResponses';
import { ToolRuntimeProvider } from './tools/shared/ToolRuntimeContext';
import { createAttemptOutcomeSlots } from './tools/shared/attemptOutcomeSlots.js';
import { createToolHintChannel } from './tools/shared/toolHintChannel.js';
import { readableStoredResponseLatex } from './tools/graphing2/storedLineText.js';
import { TOOL_GRADING_DECLARATIONS } from '../functions/shared/serverGrading/gradingManifest.mjs';
import { toolWorkIsBlank } from '../functions/shared/serverGrading/blankRules.mjs';
import { gradeRegistryToolWork, sharedVerdictWithholdsAttempt } from './platform/grading/registryToolGrading.js';
import { attemptInputsFromGrading } from '../functions/shared/serverGrading/gradingResult.mjs';
import { AUTO_SUBMIT_DELAY_MS, shouldAutoSubmitWhenSolved, submitIsBlocked } from './platform/interaction/autoSubmitWhenSolved.js';
import { buildModelingLabResponse, gradeModelingLabEvaluation } from '../functions/shared/serverGrading/modelingLabGrading.mjs';
import { ToolDraftScopeProvider, forgetToolDrafts, stampToolDraftSubmission } from './tools/shared/usePersistentToolState.js';
import InteractiveModelingLabPlayer from './components/labs/InteractiveModelingLabPlayer.jsx';
import { useToast } from './ui/Toast';
import Dialog from './ui/Dialog.jsx';

// The "values have not changed" confirm can open from Work View's own Submit,
// so it must sit above Work View (2147483000, WorkViewShell.css) and its
// floating calculator (2147483400): at 12000 it opened BEHIND Work View and
// took focus there, invisible (review of #463).
const UNCHANGED_CONFIRM_Z_INDEX = 2147483450;
// The Notes pop-up's words (the work bar's Notes button, SupportSheet).
const NOTES_BUTTON_LABEL = 'Notes';
const NOTES_BUTTON_TITLE = 'Open the notes for this lesson';
// The same button in a secure Test, where it never holds a lesson's notes.
const TOOL_DIRECTIONS_LABEL = 'How to use this tool';
const NOTES_NUDGE_TEXT = 'New skill: open these and write them down first';
const NOTES_SHEET_TITLE = 'Notes for this lesson';
const NOTES_WRITE_DOWN_TEXT = 'Write these in your own notes, then keep them next to you while you work.';
const NOTES_DONE_LABEL = 'I wrote it down';
// Where the lesson has no notes and the pop-up holds only how the tool on screen is worked.
const DIRECTIONS_SHEET_TITLE = 'How to do this';
const DIRECTIONS_LEAD_TEXT = 'How to work this question, step by step.';
const DIRECTIONS_DONE_LABEL = 'Got it';
// What a weighted question counts, in one sentence (also the assignment's own line: assignmentWorkspaceView.jsx).
const gradeWeightSentence = (weight) => `This question counts ${weight} times a standard-weight question in this section's grade and in the assignment grade.`;
// The work bar's overflow menu, which holds "Start question over".
const MORE_ACTIONS_LABEL = 'More';
// The element in the results region that carries a submit's result (RUN-1).
const ATTEMPT_RESULT_FOCUS = Object.freeze({ [ATTEMPT_RESULT_FOCUS_ATTRIBUTE]: '' });
// Read by a screen reader, not shown.
const VISUALLY_HIDDEN = Object.freeze({ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' });
// "Show a hint" and "See a similar problem worked", wherever they are offered.
// Asks exampleOpensByItself every condition but the example's own fade, which
// only the played example knows (a Step Algebra example played when wanted).
const EXAMPLE_THAT_HANDS_OVER = Object.freeze({ handOverAfter: 1 });
// A tool of the bar, drawn in its More menu (declutter).
const FOLDED_TOOL_STYLE = { padding: '9px 14px', borderRadius: '999px', border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', cursor: 'pointer' };
const HINT_OFFER_BUTTON_STYLE = Object.freeze({ marginLeft: 6, minHeight: 36, padding: '6px 12px', borderRadius: 999, border: '1px solid var(--mm-primary-border)', background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontWeight: 800, cursor: 'pointer' });
import QuestionModuleBoundary from './QuestionModuleBoundary';
import QuestionResolutionBoundary, { QuestionResolutionFailure, questionFailureContext, recordQuestionResolutionDiagnostic } from './QuestionResolutionBoundary';
import QuestionSupplementBoundary from './QuestionSupplementBoundary';
import { canonicalResponseSavedAt } from './platform/persistence/canonicalResponseTime.js';
import StandardBadge from './components/common/StandardBadge.jsx';
import { questionAssessmentFramework } from './platform/student/questionAlignmentInfo.js';
import { normalizeQuestionStandards } from './questionMetadata';
import ReferenceInfoCard from './ReferenceInfoCard';
import { resolveReferenceInfo } from './referenceInfo';
import { resolveReferenceSheet } from './platform/assessment/referenceSheets';
import {
  getAttemptsRemaining,
  normalizeQuestionRecord,
  resolveQuestionMaximumAttempts,
} from './attemptPolicy';
import { stableStringify } from './utils/idUtils';
import { ENTER_TO_CONTINUE_HINT, answerFocusPosition, countAnswerParts, focusFirstAnswerControl, focusForEnter, isTouchPrimaryPointer, nextEmptyAnswerField, resolveQuestionEnterIntent, restoreAnswerFocus, shouldAdvanceOnEnter, shouldFocusAnswerOnOpen } from './platform/interaction/answerEntryUx.js';
import { AnswerFocusPolicyProvider, DeferredFocusProvider, useDeferredFocusAuthority } from './platform/interaction/answerFocusPolicy.js';
import { normalizeQuestionWeight } from './platform/grading/questionWeights.js';
import { resolveTaskContextPresentation } from './platform/workflow/taskContextPresentation.js';
import { WorkViewCapabilityProvider } from './platform/workView/workViewCapabilities.js';
import { TaskDirectionsOpen } from './tools/shared/taskDirectionsPresentation.js';
import { WorkViewUndoProvider } from './platform/workView/useMathUndoHistory.js';
import { QuestionLifecycleProvider } from './platform/question/QuestionLifecycleContext.jsx';
import { FigureReadingPortProvider, FigureWordsProvider, figureReadingEntries, updateFigureReadings } from './platform/language/figureReadings.js';
import { loadFigureWords } from './platform/language/figureSay.js';
import UniversalUndoButton from './components/common/UniversalUndoButton.jsx';
import { toolSubmissionParts } from './tools/shared/toolSubmissionParts.js';
import EnlargeableFigure from './components/common/EnlargeableFigure.jsx';
import CalculatorIcon from './components/common/CalculatorIcon.jsx';
import { startPerformanceSpan } from './platform/performance/performanceTelemetry.js';
import { useRenderPerformance } from './platform/performance/useRenderPerformance.js';
import { useActiveWorkTab } from './platform/persistence/activeWorkTab.js';
import { pausedWorkNeedsRefresh, recordAttemptRevision } from './platform/persistence/pausedWorkRefresh.js';
import { StudentSupportTray } from './components/student/StudentSupportTools.jsx';
import { toolsEntitlementFromProfile } from './platform/language/supportToolsEntitlement.js';
import { seenHelpText } from './platform/language/seenHelpText.js';
import { useFocusReturnAfterLock } from './components/common/useFocusReturnAfterLock.js';
import { speakAloud, speechAvailable } from './platform/language/speechText.js';
import { backUpQuestionText, questionReadingParts, questionReadingText, readingPartsShown } from './platform/language/questionReading.js';
import { useFollowThroughRules } from './platform/interaction/useFollowThroughRules.js';
import { KeypadConstantsProvider, keypadConstantsFor } from './platform/interaction/keypadConstants.js';
import { readTechniqueSnapshot } from './platform/calculatorTechnique/techniqueObserverBus.js';
import { testTheAnswerChoicesEvidence } from '../functions/shared/calculatorTechniques/testTheAnswerChoices.mjs';

// G9's evidence for an attempt (only called with CALCULATOR_TECHNIQUES on; see attemptSupportUsage).
const answerChoicesEvidence = (question) => {
  const evidence = testTheAnswerChoicesEvidence(question, readTechniqueSnapshot());
  return evidence ? { calculatorTechniqueEvidence: evidence } : null;
};

// The graphing calculator (pass 3, PR-26) loads only for a question whose
// calculator is graphing. If its chunk cannot load, the keypad drawer stands
// in rather than the question failing, and the control is named for it.
const GraphingCalculatorUnavailable = ({ fallback = null, onUnavailable = null }) => {
  useEffect(() => { onUnavailable?.(); }, [onUnavailable]);
  return fallback;
};
// SHOW THE STEP (SP-4): a part's checkpoint, drawn above its answer box by the
// answer boxes (MultiAnswerGrader's StepComponent). Loaded from here, where
// the tools it draws with are already loaded, and only for such a part.
// Late points in words; no file of a build with the switch off holds them.
const LateWords = globalThis.__LATE_POINTS__ ? lazy(() => import('./components/student/LateWords.jsx')) : null;
const LazyShowTheStep = lazy(() => import('./platform/supports/showTheStep/ShowTheStep.jsx'));
// The Step Algebra workspace a `stepMoves` step is done in is the one this
// engine already holds; it is handed in, so the step's chunk brings none.
const ShowTheStep = (props) => <LazyShowTheStep {...props} StepByStepAlgebraCore={StepByStepAlgebraCore} />;
// The same step for the screens that draw a field's box themselves, with no
// engine around it (SP-4b: a secure Test's field item, Corrections, My Math
// Path). They load it through this module, which they already load lazily, so
// no new chunk joins anyone's first load.
export const ShowTheStepForField = ShowTheStep;
// THE PINNED REFERENCE CARDS (WE-H): loaded, with the card library, only for a
// question with a card pinned (referenceCardRule.js), so a DOL, quiz, test or
// Home downloads none of it. A chunk that cannot be fetched draws nothing: the
// card is a support beside the question, and the question stays.
const ReferenceCards = lazy(() => import('./platform/supports/referenceCards/ReferenceCards.jsx')
  .catch(() => ({ default: () => null })));
// Classwork's fill-in-the-word notes, behind the Notes button (before the first question: QuestionEngineGate.jsx).
// Not in the build with the switch off (CLASSWORK_NOTES).
const LazyClassworkNotes = globalThis.__CLASSWORK_NOTES__ ? lazy(() => import('./platform/notes/ClassworkNotes.jsx')
  .catch(() => ({ default: () => null }))) : null;
const AssignmentGraphingCalculator = lazy(() => import('./components/calculator/AssignmentGraphingCalculator.jsx')
  .catch(() => ({ default: GraphingCalculatorUnavailable })));
// A question's reference sheet (TL07) loads only for a question that names one
// the platform has, so every other question downloads nothing for it.
const AssignmentReferenceSheet = lazy(() => import('./components/assessment/AssignmentReferenceSheet.jsx')
  .catch(() => ({ default: () => null })));

const WorkViewReadySignal = ({ span }) => {
  useEffect(() => {
    span?.finish({ status: 'interactive' });
  }, [span]);
  return null;
};

// THE REGISTRY TOOL HAS MOUNTED, WITH THIS QUESTION (hint-ladder timing). It
// stands after the tool: a sibling's effect runs after the effects of the tool
// before it, so by now every panel the tool mounted has published its rungs
// (toolHintChannel.js), and the ladder holds them in the same render.
const ToolRungsReadySignal = ({ question, onReady }) => {
  useEffect(() => {
    onReady(question);
  }, [question, onReady]);
  return null;
};

// Shown when the server will not mark this work, so nothing was recorded.
const UNCHECKABLE_WORK_FEEDBACK = Object.freeze({
  blocked: true,
  isCorrect: false,
  message: 'MathMaster could not check this answer, so it was not submitted and no try was used. Your work is saved. Let your teacher know about this question.',
});

const EMPTY_ANSWER_STATE = {
  isComplete: false,
  isCorrect: false,
  responseKey: '',
  questionDetails: '',
  parts: [],
};

// Answer states are small plain objects (flags, a response key, a details
// sentence, a parts list), so a serialized comparison is cheap and exact.
const sameAnswerState = (left, right) => {
  if (left === right) return true;
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false;
  try {
    return JSON.stringify(left) === JSON.stringify(right);
  } catch {
    return false;
  }
};

const MULTIPART_TYPES = new Set([
  'functionGraph',
  'functionInvestigation',
  'graphAnalysis',
  'table',
  'multiAnswer',
  'system',
  'stepAlgebra',
  'relationshipModel',
  'graphScenarioMatch',
  'graphComparison',
  'graphStory',
  'contextInterpretation',
  'modelingLab',
]);

// Firestore listeners and several teacher-authoring screens legitimately
// rebuild plain question objects even when the question itself has not
// changed. Tool workspaces reset when their `question` prop changes identity,
// so passing those fresh-but-equivalent objects through QuestionEngine used to
// erase whatever the teacher/student was typing or plotting.
//
// Keep the previous object identity while its CONTENT is the same. A real edit,
// variant change, or profile change still produces a new stable value and
// therefore still resets the workspace exactly once, as intended.
const useDeepStableValue = (value) => {
  const signature = stableStringify(value ?? null);
  const ref = useRef({ signature, value });
  if (ref.current.signature !== signature) ref.current = { signature, value };
  return ref.current.value;
};

// Read aloud, with the mathematics spoken as mathematics
// (platform/language/speechText.js — the same reader My Math Path uses).
// True only when the browser actually spoke.
const speakText = (text, language = 'en') => Boolean(text) && speakAloud(text, { language });

// "Next question →" and "Continue to Unit 2 →" did not fit the phone's one-row
// bar beside the icon tools: "Next quest…" at 390px (release-candidate QA m8).
// The middle words sit in the span a phone hides, so the bar shows "Next →" /
// "Continue →"; the button's aria-label keeps the whole label everywhere.
const barActionLabel = (label) => {
  const parts = /^(\S+)( .+)( →)$/.exec(label);
  return parts ? <>{parts[1]}<span className="mathmaster-action-label-long">{parts[2]}</span>{parts[3]}</> : label;
};

// The engine's types that are answer boxes and nothing else: for these alone
// can "no tool work" be said of an attempt (teacher signals).
const ANSWER_BOX_TYPES = ['multiAnswer', 'fraction', 'orderedPair', 'system', 'table', 'literal'];

// What a question says and which version it is: equal for two builds of the
// same question. The rest of the delivery record is not part of what it says.
const questionAsShown = (question) => {
  const { familyDelivery, familyPinNotice, ...shown } = question || {};
  return stableStringify([shown, familyDelivery?.fingerprint]);
};

function QuestionEngineBody({
  question,
  onGrade,
  onStepGrade,
  onRequestNewQuestion,
  onLoadScratchpad,
  onSaveScratchpad,
  generationKey,
  // For a question-family slot: the student's seat allocation, the variant and
  // any delivery pin (src/platform/generation/familyDelivery.js). Null for
  // every other question and every host that does not seat students.
  familyContext = null,
  // Told which family instance was shown, so the host can pin it and send the
  // pin with the student's work.
  onFamilyDelivery = null,
  // The assignment-adaptation decision for this student and this question,
  // resolved by the caller so the generator and the evidence writer agree.
  // Null means "not adapted", which is what preview and every legacy
  // assignment pass.
  adaptation = null,
  questionRecord,
  maximumAttempts = null,
  teacherGrantedExtraAttempts = 0,
  attemptsDoNotExpire = false,
  draftKey = null,
  studentProfile = null,
  guidedMode = false,
  guidedNotesMode = 'automatic',
  // Classwork's note cards: { lines, draftKey, generation }, on Classwork and Practice only (classworkNotesFor), or null.
  classworkNotes = null,
  assignmentLocked = false,
  assignmentLockedMessage = '',
  replacementWarning = '',
  dolMode = false,
  activityRole = 'practice',
  // The role exactly as the host passed it (null when omitted): universal
  // support tools are granted only on an explicit warm-up/classwork/practice.
  explicitActivityRole = null,
  // The host vouches that this item may offer "Practise one like this" after
  // its last miss (the classroom assignment, for a Classwork or Practice
  // section). Recovery, corrections, Path and previews of other hosts never
  // pass it, whatever policy they run on (practiceLikeThis.js).
  practiceLikeThisAllowed = false,
  activityPolicy = null,
  feedbackReleased = false,
  // The teacher released the ASSIGNMENT's feedback (not the per-item
  // right/wrong a DOL shows as each item closes). Only this opens a
  // diagnosis or worked solution on a DOL, quiz or test item.
  assessmentReviewReleased = false,
  assessmentContext = null,
  teacherCalculatorChoice = null,
  // The assignment's calculator setting (toolPolicy.calculator), above the
  // question's own (calculatorPolicy.js resolveCalculatorPolicy).
  assignmentCalculatorMode = null,
  // The host already has this question's calculator in its own toolbar (a
  // Digital SAT or ACT item's graphing calculator, SecureExamContainer): the
  // engine draws no Calculator of its own, so a student sees one calculator,
  // not two (student pass 3, H-19).
  calculatorInToolbar = false,
  // A speed game (Live Challenge, LC13): no graphing calculator, whose zeros,
  // minimum and maximum would answer a round faster than the mathematics.
  // A graphing item there gets the scientific keypad instead.
  graphingCalculatorAllowed = true,
  // A speed game (Live Challenge step algebra): the work is sent the moment the
  // shared check says it is finished (the variable is isolated), without the
  // student also pressing Submit. Off everywhere else.
  autoSubmitWhenSolved = false,
  assignmentId = null,
  executionScope = 'student',
  showStandardBadge = true,
  onNextQuestion = null,
  nextQuestionLabel = '',
  sectionComplete = false,
  sectionLabel = '',
  sectionQuestionCount = 0,
  onContinueSection = null,
  continueSectionLabel = '',
  // Nothing workable ahead and this section not done: the way back to the
  // question the student skipped, "Go back to Practice Q1 (not answered)"
  // (RUN-12, assignmentHandoff.resolveSkippedQuestion).
  onGoBackToQuestion = null,
  goBackLabel = '',
  // Secure server grading. When present, this question's verdict belongs to the
  // server: the engine collects the student's raw work, sends it, and displays
  // what comes back. Nothing the tools compute about correctness is reported as
  // the result, and the tools are told not to show a verdict of their own.
  //   { pathToolId, submit(rawWork, supportUsage, meta) -> feedback }
  serverGrading = null,
  onResponseStateChange = null,
  // What this question's final action is called, when the host decides. A
  // secure Test passes "Record answer": the action records the student's one
  // answer and withholds the verdict, so a button that says "Check" (a tool's)
  // or "Checking…" would mislead. Reaches every registry tool through
  // ToolRuntimeContext (useSubmitLabel). Null keeps every existing label.
  submitLabel: hostSubmitLabel = null,
  // false: the action costs no try, so the strip never counts them. A secure
  // Test the student moves around in saves drafts until the whole test is
  // submitted; "1 of 1 try left" over a free "Save answer" was untrue (RUN-4).
  // A closed or locked question still says so.
  showTriesCount = true,
  onResponseCheckpoint = null,
  // The question's own section, for the answer handed over to be kept.
  sectionRole = null,
  // Set when this mount only shows work a server copy restored after the
  // question had opened (App.jsx): { position } — where the student's cursor
  // was, from answerFocusPosition. Such a mount is not an opening.
  draftRestore = null,
  onSpotlightFrame = null,
  // Support evidence: ({ supportId, eventType }) when a support is on screen
  // ('available'), applied to this item ('provided') or used ('used'). The
  // caller filters to supports the student is entitled to and de-duplicates.
  // Student assignment work only; previews pass nothing.
  onSupportEvidence = null,
  // Teacher signals (docs/platform/SHOWING_THE_PROCESS.md, section 7): told
  // each fact an attempt raised ({ kind, ... }: a position and counts, never a
  // response). Only the student's classroom assignment passes it. It is not
  // part of grading: nothing it is told reaches onGrade.
  onAttemptSignal = null,
  // The host's own note of which question this engine is showing, handed
  // back with each fact (the host may be on another question by then).
  attemptSignalContext = null,
  // Which Language tools to offer, when the caller already knows
  // (supportToolsEntitlement.js toolsEntitlementFromPath on My Math Path).
  supportEntitlement = null,
  // The graph read-out (AX03), when the caller already knows (a secure item
  // decides it from the student's own plan for a test). Null: from
  // `studentProfile` for this activity.
  graphReadOut: graphReadOutChoice = null,
  // A multi-part answer-box question opens one part at a time
  // (MultiAnswerGrader, part by part; docs/platform/SHOWING_THE_PROCESS.md).
  // Only the student answering a classroom item or a secure Test item asks
  // for it; every other host (a teacher's preview or review, Path, Live
  // Challenge, Recovery) draws every part at once, as before.
  partByPart = false,
  // The teacher's View as Student: the screen is drawn as the student's own.
  viewAsStudent = false,
  // STAAR MODE (src/platform/staar/staarPresentation.js): the question sits on
  // the STAAR test screen (src/components/staar/StaarShell.jsx), whose toolbar
  // carries the calculator, the graph paper and the reference sheet. The work
  // bar then draws none of those three (one of each on screen), and tells the
  // host what its calculator and scratchpad can do through `onHostTools`.
  // Grading, feedback, hints and tries are untouched: a presentation, not a
  // test lock (owner decision 3). Null everywhere else.
  presentation = null,
  // ({ calculator, scratchpad, toggleCalculator, openScratchpad } | null) =>
  // void; called when any of them changes, and with null as the question goes.
  onHostTools = null,
  // STAAR mode: (true | false | null) => void — whether the answer on screen
  // was changed by the student and not checked yet (see the effect below).
  onDraftState = null,
  // STAAR mode: () => void — the graphing calculator's "Choose a different
  // calculator": the screen shows its chooser again.
  onChooseCalculator = null,
  // Supplied by the QuestionEngine wrapper: prepare this question again from
  // scratch (a remount). Offered only for a failure a retry can clear.
  onResolutionRetry = null,
  // Optional: told when this question could not be prepared (a classified
  // failure), with its classification. Recovery reports it to the server so
  // the question is never counted against the student.
  onResolutionFailure = null,
  // false: the failure panel shows no classification code and no copyable
  // report (Recovery says what happened in its own words).
  resolutionTechnicalDetails = true,
  // The host's own sentence about the student's work on a failure panel, where
  // "your grade is not affected" is not true there (a secure Test:
  // SecureExamQuestionPlayer). Used by the wrapper's boundary too.
  resolutionSavedWorkNote = '',
  // true: a response module that throws is not given its own panel here
  // (QuestionModuleBoundary); the failure goes to the wrapper's boundary, in
  // the host's words above. A secure Test sets it.
  moduleFailuresToHost = false,
  // true: a secure Test. Its Notes button holds only how the tool is worked,
  // and says that (owner decision 2026-12-22, Q194).
  secureTest = false,
  // "Ask my teacher": (requested: boolean) → the host raises or clears the
  // help signal the teacher's live monitor reads (App.jsx → presence).
  // Null where there is no live teacher (previews, Path, post-due practice).
  onAskTeacher = null,
  helpRequested = false,
  // What the host knows about asking on THIS question (App.jsx,
  // useAskMyTeacher): 'hand' in class or 'question' outside it, the teacher's
  // "Seen" / "On my way", the question already left and how to send one.
  askTeacherContext = null,
  // The sentence beside every hint offer, where a host's hint costs something
  // the platform's does not: Recovery practice, where an item answered with
  // help does not count toward unlocking (HELP-4). Null: "Hints never lower
  // your score. Your teacher can see you used one." (hintCopy.js).
  hintCostNote = null,
  // The lesson around this question, for its worked example (examplePlayer.js
  // lessonExampleContext): the assignment's stored questions (each carries its
  // section's OWN role as activityRole), the storage indices of the ones this
  // student is given ("0,1,4"), and the lesson's own examples. Absent on
  // every other host: the example is then on request only, wherever hints
  // are allowed.
  lessonQuestions = null,
  lessonGiven = null,
  lessonSupports = null,
}) {
  useRenderPerformance('QuestionEngine', String(question?.toolId || question?.type || 'question'));
  const resolvedActivityPolicy = activityPolicy || getEffectiveActivityPolicy(activityRole);
  const showOutcomeFeedback = resolvedActivityPolicy?.feedback === 'immediate' || feedbackReleased === true;
  // The support ladder (Hint control, miss diagnosis, worked review) fails
  // closed on a role nobody recognises, which getEffectiveActivityPolicy would
  // otherwise read as classwork. An omitted role is the prop default,
  // 'practice': legacy practice content mounts without one.
  const ladderRoleKnown = Boolean(activityPolicy) || isActivityRole(String(activityRole ?? '').trim().toLowerCase());
  const stableQuestion = useDeepStableValue(question);
  const stableStudentProfile = useDeepStableValue(studentProfile);
  // Deep-stabilised like the profile: `adaptation` is rebuilt on every parent
  // render, so a raw object reference in the dependency list would regenerate
  // the question on every keystroke — and leaving it OUT would serve a stale
  // band after the student's evidence moves.
  const stableAdaptation = useDeepStableValue(adaptation);
  // Same treatment: the host rebuilds this object on every render, and a new
  // identity must not regenerate the question.
  const stableFamilyContext = useDeepStableValue(familyContext);
  // ONE RUNTIME VIEW FOR EVERY HOST. The student assignment player repaired
  // stored questions before they got here; Teacher Question Review, library
  // and Path previews, Live Challenge and the demo did not, so a stored
  // `stepAlgebra2` intercept question opened the mature engine for a student
  // and a retired mini-solver for the teacher checking it. The repair is pure
  // and idempotent, so the player's already-repaired question passes through
  // unchanged (same identity).
  const serverGraded = Boolean(serverGrading);
  const runtimeQuestion = useMemo(
    () => prepareQuestionForRuntimeRouting(stableQuestion, { serverGraded }),
    [stableQuestion, serverGraded],
  );
  // A sort's cards take a stable shuffled order here, once, so everything that
  // names a card by its position names the same card (sortCardOrder.js, P-2).
  // A question that has not changed keeps what the student typed: made again
  // with the same key and the same content, it is the same question.
  const madeQuestionRef = useRef(null);
  const sameQuestion = (made) => {
    const signature = stableStringify([generationKey ?? null, made ?? null]);
    if (madeQuestionRef.current?.signature !== signature) madeQuestionRef.current = { signature, made };
    return madeQuestionRef.current.made;
  };
  const processedQuestion = useMemo(
    () => withShuffledSortCards(normalizeContextualQuestion(generateQuestion(runtimeQuestion, generationKey, stableStudentProfile, stableAdaptation, stableFamilyContext)), sameQuestion),
    [runtimeQuestion, generationKey, stableStudentProfile, stableAdaptation, stableFamilyContext],
  );
  const familyDelivery = processedQuestion?.familyDelivery || null;
  const familyDeliverySignature = familyDelivery
    ? `${familyDelivery.slot}|${familyDelivery.variant}|${familyDelivery.fingerprint}`
    : '';
  useEffect(() => {
    if (familyDelivery && typeof onFamilyDelivery === 'function') onFamilyDelivery(familyDelivery, processedQuestion);
    // Reported once per distinct delivery, not once per render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [familyDeliverySignature]);
  // A device pin that could not be used (familyPinReplay.js): the question on
  // screen is a fresh allocation, and support can see which pin was dropped.
  const familyPinNotice = processedQuestion?.familyPinNotice || null;
  useEffect(() => {
    if (!familyPinNotice) return;
    recordQuestionResolutionDiagnostic({
      kind: 'family-pin-superseded',
      context: { assignmentId, questionId: familyPinNotice.questionId, familyId: familyPinNotice.familyId, familyVersion: familyPinNotice.familyVersion, activityRole, executionScope },
      failure: { classification: familyPinNotice.classification, recovery: 'fresh-allocation', diagnostics: familyPinNotice },
    });
    // Once per distinct notice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [familyPinNotice?.classification, familyPinNotice?.pinFingerprint, familyDeliverySignature]);
  // A classified failure, reported to a host that asked (Recovery), once per
  // distinct failure. Never thrown back into this question.
  const platformFailure = processedQuestion?.type === 'platformQuestionError' ? processedQuestion.platformError || {} : null;
  const platformFailureSignature = platformFailure ? `${platformFailure.classification || 'unclassified'}|${platformFailure.recovery || ''}` : '';
  useEffect(() => {
    if (!platformFailureSignature || typeof onResolutionFailure !== 'function') return;
    try {
      onResolutionFailure({ classification: platformFailure.classification || null, recovery: platformFailure.recovery || null });
    } catch { /* the host's problem, never this question's */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platformFailureSignature]);
  // Which algebra workspace this question opens — decided once, by the same
  // React-free resolver the capability certification tests call.
  const algebraWorkspaceRoute = useMemo(
    () => resolveAlgebraWorkspaceRoute(processedQuestion),
    [processedQuestion],
  );
  const resolvedMaximumAttempts = resolveQuestionMaximumAttempts({
    question: processedQuestion,
    maximumAttempts,
    activityPolicy: resolvedActivityPolicy,
    teacherGrantedExtraAttempts,
  });
  // The primary standard this question is aligned to, for the badge beneath the
  // prompt. Read through the same normalizer the rest of the platform uses, so
  // a question aligned in any of the accepted shapes resolves the same way.
  const questionStandardCode = useMemo(
    () => normalizeQuestionStandards(processedQuestion).primary?.[0]?.code || '',
    [processedQuestion],
  );
  const questionAssessment = useMemo(
    () => questionAssessmentFramework(processedQuestion, assessmentContext),
    [processedQuestion, assessmentContext],
  );
  const questionGradeWeight = normalizeQuestionWeight(processedQuestion);
  const referenceInfo = useMemo(() => resolveReferenceInfo(processedQuestion), [processedQuestion]);
  // The sheet this question offers from the work bar, if any (referenceSheets.js).
  const referenceSheet = useMemo(() => resolveReferenceSheet(processedQuestion), [processedQuestion]);
  const presentationQuestion = useMemo(
    () => (referenceInfo ? { ...processedQuestion, suppressScenarioDisplay: true } : processedQuestion),
    [processedQuestion, referenceInfo],
  );
  const { confirm: confirmAction, toastInfo } = useToast();
  // Built once per question, not once per render. StepByStepAlgebra resets its
  // whole workspace when its `question` prop changes identity, so handing it a
  // freshly-built object on every render wiped the armed operation the instant
  // a student clicked it.
  const literalWorkspace = useMemo(
    () => (usesLiteralWorkspace(processedQuestion) ? buildLiteralWorkspaceQuestion(processedQuestion) : null),
    [processedQuestion],
  );
  // WHAT THIS QUESTION DRAWS, decided by the rule the assignment validator
  // refuses a question by (drawnQuestionKind.js): its workflow, else a registry
  // tool named by its toolId and then by its type, else this engine's own
  // module for its type (the switch in renderModule), else the panel there.
  const drawnKind = useMemo(() => drawnQuestionKind(processedQuestion), [processedQuestion]);
  // A composed question is defined by its workflow, not by its type name.
  const isComposed = drawnKind?.route === DRAWN_QUESTION_ROUTE.WORKFLOW;
  const missingToolDefinition = useMemo(
    // A malformed item can carry a toolId the registry doesn't know while its
    // `type` names a real tool: the rule falls through to `type` rather than
    // to the unsupported-question panel for a tool that exists.
    // A composed question never routes to the registry, and must not be treated
    // as a self-submitting tool either — it is submitted here like every other
    // question, so the rule names no tool for one.
    () => (drawnKind?.route === DRAWN_QUESTION_ROUTE.REGISTRY_TOOL ? getToolDefinition(drawnKind.toolId) : null),
    [drawnKind],
  );
  const workViewSpan = useMemo(
    () => (missingToolDefinition ? startPerformanceSpan('workview_ready_ms', { toolId: missingToolDefinition.toolId }) : null),
    [missingToolDefinition],
  );
  const record = normalizeQuestionRecord(questionRecord);
  /*
   * WHEN THIS QUESTION WAS LAST REALLY ANSWERED.
   *
   * The precedence an unfinished draft has to respect: a newer submitted answer
   * outranks it. Read from the question record the platform already keeps —
   * never from anything a tool or a browser reports about its own freshness —
   * and 0 while the question has never been submitted, which is the common case
   * and leaves the draft entirely in charge. A deadline auto-submit is dated by
   * when its work was captured, not by the close it was recorded at, so the
   * workspace that produced it is not mistaken for an older one
   * (canonicalResponseTime.js).
   */
  const canonicalAnswerSavedAt = canonicalResponseSavedAt(record);
  const [answerState, setAnswerState] = useState(EMPTY_ANSWER_STATE);
  // SP-3: a question with a followThrough part starts loading its rules as it
  // opens, and its Submit is held, busy, until they arrive, so the device
  // marks it as the server will (useFollowThroughRules.js). Any other question
  // loads nothing and is not held.
  const followThrough = useFollowThroughRules(processedQuestion?.answerFields);
  const followThroughLoading = followThrough.pending;
  // WHAT EVERY RESPONSE MODULE REPORTS INTO.
  //
  // Modules report their answer state from effects, and most rebuild the object
  // on every render. Stored as-is, an unchanged report still re-rendered this
  // engine, which re-rendered the module, whose effect reported again. Any
  // module whose effect also depended on a value rebuilt per render — a `|| {}`
  // or `= []` fallback for a field an imported question lacks — then looped
  // without end. Keeping the previous object for structurally equal work lets
  // React bail out, so that whole class of loop cannot start here.
  const reportAnswerState = useCallback((next) => {
    setAnswerState((current) => (sameAnswerState(current, next) ? current : next));
  }, []);

  useEffect(() => {
    onSpotlightFrame?.({ question: processedQuestion, answerState });
  }, [answerState, processedQuestion, onSpotlightFrame]);
  const [feedback, setFeedback] = useState(null);
  // PQ-022: the verdict areas of the registry tool on screen, and which of
  // them shows the outcome of which attempt (attemptOutcomeSlots.js). The
  // owner is tied to the feedback object it was chosen for, so it can never
  // carry over to another attempt's feedback.
  const [toolOutcomeSlots] = useState(createAttemptOutcomeSlots);
  const [toolOutcomeOwner, setToolOutcomeOwner] = useState(null);
  const toolOutcomeSequenceRef = useRef(0);
  const [lastSubmittedResponseKey, setLastSubmittedResponseKey] = useState(() => record.lastResponseKey || '');
  const [submitting, setSubmitting] = useState(false);
  // Keyboard focus survives the Check lock (src/components/common/useFocusReturnAfterLock.js).
  useFocusReturnAfterLock(submitting);
  const submissionInFlightRef = useRef(false);
  const [requesting, setRequesting] = useState(false);
  // The host could not queue a new-problem request (REPLACEMENT_NOT_QUEUED).
  const [replacementNotice, setReplacementNotice] = useState('');
  const [baseUndoController, setBaseUndoController] = useState(null);
  const [undoController, setUndoController] = useState(null);
  // Enter on a multi-part, DOL or one-try question brings this into focus
  // instead of submitting; the student's second Enter presses it.
  const submitButtonRef = useRef(null);
  const continueButtonRef = useRef(null);
  const closedCardRef = useRef(null);
  const wasLockedRef = useRef(null);
  // The latest completeness and submit, for an Enter that arrived before the
  // render following its keystroke (see the Enter handler).
  const enterFreshRef = useRef(null);
  const [questionResetVersion, setQuestionResetVersion] = useState(0);
  // How many times this question's module has been restarted from a fresh
  // workspace after it failed to render (QuestionModuleBoundary). Once per
  // question, held with the draft it was spent on: an engine reused for the
  // next question (My Math Path, MP12) gives that one its own fresh start.
  const [moduleRecovery, setModuleRecovery] = useState({ draftKey: null, count: 0 });
  const moduleRecoveries = moduleRecovery.draftKey === draftKey ? moduleRecovery.count : 0;
  // Which module failed to render (QuestionModuleBoundary): the boundary key
  // and question it failed under. See `moduleFailed` below.
  const [failedModule, setFailedModule] = useState(null);
  const [resettingQuestion, setResettingQuestion] = useState(false);
  const [solverWorkspaceMode, setSolverWorkspaceMode] = useState('normal');
  const solverWorkspaceActive = solverWorkspaceMode !== 'normal';
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [scratchpadLoading, setScratchpadLoading] = useState(false);
  const previousSectionCompleteRef = useRef(Boolean(sectionComplete));
  const [sectionCompletionCelebrating, setSectionCompletionCelebrating] = useState(false);
  const questionEngineRef = useRef(null);
  // This mount's say over every focus that lands a frame or more after it was
  // asked for — its own, its tools', MathLive's. A press, tap or key from the
  // student after the mount (or after the request) cancels them; so does the
  // question going away. See deferredFocusAuthority.js.
  const focusAuthority = useDeferredFocusAuthority();
  const checkpointTimerRef = useRef(null);
  const checkpointWrittenRef = useRef(false);
  const checkpointPendingRef = useRef({ eligible: false, state: null });
  // Has the student touched THIS question in this session, and what did the
  // response look like before they did? (See studentChangedResponse.)
  const studentInteractedRef = useRef(false);
  const openingResponseSignatureRef = useRef(null);
  const checkpointIdentityRef = useRef(null);
  const markStudentInteraction = useCallback(() => {
    studentInteractedRef.current = true;
  }, []);

  useEffect(() => {
    const wasComplete = previousSectionCompleteRef.current;
    previousSectionCompleteRef.current = Boolean(sectionComplete);
    if (wasComplete || !sectionComplete) return undefined;
    setSectionCompletionCelebrating(true);
    const timer = window.setTimeout(() => setSectionCompletionCelebrating(false), 1400);
    return () => window.clearTimeout(timer);
  }, [sectionComplete]);
  const [scratchpadDataUrl, setScratchpadDataUrl] = useState('');
  const [scratchpadPages, setScratchpadPages] = useState(null);
  const scratchpadSavedForRef = useRef(undefined);
  const [unchangedConfirmOpen, setUnchangedConfirmOpen] = useState(false);
  // The "values have not changed" confirm: named by its heading, opens on
  // Go Back (the safe choice), Escape = Go Back, focus returns to Submit.
  const unchangedConfirmTitleId = useId();
  const unchangedGoBackRef = useRef(null);
  const scaffoldRef = useRef(null);
  // HELP ALREADY HAD ON THIS VERSION OF THE QUESTION SURVIVES A REMOUNT
  // (supportUseMemory.js): App remounts the question per index, and a hint
  // revealed before leaving must still mark the next attempt as supported.
  const [restoredSupport] = useState(() => restoredSupportUse({ draftKey, record }));
  const [scaffoldComplete, setScaffoldComplete] = useState(restoredSupport.backUpStepUsed);
  const [specificStepUsed, setSpecificStepUsed] = useState(restoredSupport.scaffoldUsed);
  const [feedbackAssisted, setFeedbackAssisted] = useState(restoredSupport.feedbackAssisted);
  const [scaffoldMessage, setScaffoldMessage] = useState('');
  const [contextScaffoldComplete, setContextScaffoldComplete] = useState(false);
  const [contextScaffoldUsed, setContextScaffoldUsed] = useState(false);
  const [calculatorUsed, setCalculatorUsed] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [referenceSheetOpen, setReferenceSheetOpen] = useState(false);
  const [hintUsed, setHintUsed] = useState(restoredSupport.hintUsed);
  // The platform Hint control: how many of this question's hints the student
  // has revealed, whether the panel is open, and the worked sibling problem.
  const [hintsRevealed, setHintsRevealed] = useState(restoredSupport.hintsRevealed);
  const [hintPanelOpen, setHintPanelOpen] = useState(false);
  // WHERE THE PANEL IS (FB10): 'top' of the work area, where the 💡 control and
  // the one-try notice open it, or 'results', directly under the miss a student
  // pressed "Show a hint" in, so the hint appears where they clicked and the
  // page stays put.
  const [hintPanelPlace, setHintPanelPlace] = useState('top');
  // The hints the student read, as read (questionHints.js hintLadderView): a
  // tool's rungs can change with its stage, and a hint already read must not.
  const [revealedHintTexts, setRevealedHintTexts] = useState([]);
  // ONE LADDER PER QUESTION (HELP-10): the registry tool's rungs, handed over
  // by its HintPanels through ToolRuntimeContext (toolHintChannel.js).
  const [toolHints, setToolHints] = useState([]);
  const [toolHintChannel] = useState(() => createToolHintChannel((hints) => setToolHints(hints)));
  // WHICH QUESTION THE REGISTRY TOOL HAS MOUNTED WITH (hint-ladder timing):
  // set by ToolRungsReadySignal. Its chunk loads after the question, so until
  // then its rungs are on their way (toolRungsPending below). A press made
  // meanwhile is kept until they arrive (toolRungsAwaited).
  const [toolRungsReadyFor, setToolRungsReadyFor] = useState(null);
  const toolRungsAwaited = useRef(false);
  // "WHAT MIGHT HAVE GONE WRONG?" (HELP-2, D2): the diagnosis of the latest
  // miss, offered as a rung while the question is open — { attempt, hint,
  // shown }. It outlives the first keystroke (like "Your last try") and is
  // replaced by the next submit.
  const [missRung, setMissRung] = useState(null);
  // Each press of "What might have gone wrong?": the reveal below follows a
  // press, never a new miss replacing the rung (a Submit brings its own result
  // into view).
  const [missRungReads, setMissRungReads] = useState(0);
  const [workedExampleUsed, setWorkedExampleUsed] = useState(restoredSupport.workedExampleUsed);
  // An example Classwork opened by itself (examplePlayer.js): recorded apart
  // from one the student asked for, and never counted as help.
  const [workedExampleShown, setWorkedExampleShown] = useState(restoredSupport.workedExampleShown);
  // "Spot the mistake" answered after the example (WE-F): a fact for the
  // teacher, never a grade (spotTheMistake.js).
  const [spotTheMistakeUsed, setSpotTheMistakeUsed] = useState(restoredSupport.spotTheMistakeUsed);
  // A reference card was on the screen with this question (WE-H): a fact for
  // the teacher, never help asked for and never a grade (supportUseMemory.js).
  const [referenceCardShown, setReferenceCardShown] = useState(false);
  const [similarOpen, setSimilarOpen] = useState(false);
  // The question whose Step Algebra example has been played because it was
  // opened (by the student, or by itself): it stays played once closed, so
  // opening it again plays nothing twice.
  const [exampleReplayFor, setExampleReplayFor] = useState(null);
  // The graded work behind the feedback on screen, kept beside it for the
  // display-only miss message (missDiagnosis.js). Never sent anywhere.
  const [gradedForDisplay, setGradedForDisplay] = useState(null);
  // THE LAST MISS STAYS ON SCREEN, DIMMED, UNTIL THE NEXT SUBMIT (student pass
  // 3, HELP-8). The first keystroke after a miss clears `feedback` (the effect
  // below), which used to take "Not quite… Focus on: Slope" and the hint offer
  // with it at the very moment the student started fixing the answer. The
  // words of the miss on screen are kept here, display only: nothing grades,
  // records or announces from this copy.
  const [previousMiss, setPreviousMiss] = useState(null);
  const lastMissShownRef = useRef(null);
  // The results region inside the work area (RUN-1), brought into view once
  // per submit.
  const attemptResultsRef = useRef(null);
  const [workflowGuidanceState, setWorkflowGuidanceState] = useState(null);
  const [workflowSubmissionReview, setWorkflowSubmissionReview] = useState(null);
  const workflowGuidanceQuestionKey = processedQuestion?.questionId
    ?? processedQuestion?.id
    ?? processedQuestion?.prompt
    ?? null;
  const currentWorkflowGuidance = workflowGuidanceState?.questionKey === workflowGuidanceQuestionKey
    ? workflowGuidanceState
    : null;
  const taskContextPresentation = resolveTaskContextPresentation({
    originalTaskPrompt: processedQuestion?.prompt || processedQuestion?.scenario,
    currentStagePrompt: currentWorkflowGuidance?.currentStagePrompt,
    composed: isComposed,
  });

  const supportPresentation = useMemo(
    () => processedQuestion?.supportPresentation || getStudentSupportPresentation(stableStudentProfile),
    [processedQuestion, stableStudentProfile],
  );
  const supportUsage = useMemo(
    () => buildSupportUsage(stableStudentProfile, stableQuestion),
    [stableStudentProfile, stableQuestion],
  );
  // The parent re-creates this callback every render; the effects below must
  // fire when the ITEM changes, not on every render.
  const onSupportEvidenceRef = useRef(onSupportEvidence);
  useEffect(() => { onSupportEvidenceRef.current = onSupportEvidence; });
  const reportSupportEvidence = (supportId, eventType, details = null) => onSupportEvidenceRef.current?.({ supportId, eventType, ...(details ? { details } : {}) });
  // Read aloud is offered only where this browser can actually speak; where it
  // cannot, that is recorded as unavailable — never as available.
  const [readAloudReady] = useState(() => speechAvailable());
  const readAloudOffered = supportPresentation.textToSpeech && readAloudReady;
  // The prompt is in the student's language when an authored translation was
  // applied (src/studentSupport.js), and is read in that language.
  const readAloudLanguage = processedQuestion?.authoredPrompt !== undefined ? (supportPresentation.translationLanguage || 'en') : 'en';
  useEffect(() => {
    // Read aloud is on screen for this item (or could not be).
    if (supportPresentation.textToSpeech && readAloudReady) reportSupportEvidence('text-to-speech', 'available');
    else if (supportPresentation.textToSpeech) reportSupportEvidence('text-to-speech', 'unavailable', { reason: 'speech-engine-missing', surface: 'assignment' });
    // A modification that actually changed this item (never one that did not).
    (supportUsage.modifications || []).forEach((modificationId) => reportSupportEvidence(modificationId, 'provided'));
  }, [stableQuestion, supportPresentation.textToSpeech, supportUsage]); // eslint-disable-line react-hooks/exhaustive-deps
  // SEE EVERY PART AT ONCE: the student's support turns part by part off.
  // Provided where it changed what this question shows: a multi-part answer
  // its host would have opened one part at a time.
  const walkAnswerParts = partByPart === true && supportPresentation.everyPartAtOnce !== true;
  // The parts the screen shows while they open one at a time (null: all).
  const [shownAnswerParts, setShownAnswerParts] = useState(null);
  const everyPartShownBySupport = partByPart === true && supportPresentation.everyPartAtOnce === true
    && processedQuestion?.type === 'multiAnswer'
    && (Array.isArray(processedQuestion?.answerFields) ? processedQuestion.answerFields.filter((field) => field?.id).length : 0) > 1;
  useEffect(() => {
    if (everyPartShownBySupport) reportSupportEvidence('every-part-at-once', 'provided');
  }, [stableQuestion, everyPartShownBySupport]); // eslint-disable-line react-hooks/exhaustive-deps

  // LANGUAGE SUPPORT TOOLS for this item — from the same effective profile as
  // every other support, shown only when entitled and backed by a resource
  // (platform/language/supportToolsModel.js). Nothing at all for a student
  // without one: the tray and its language data are a lazily loaded chunk.
  // My Math Path passes the server's own list instead (`supportEntitlement`):
  // the Path client never decides from a profile it read itself.
  const languageTools = useMemo(
    () => supportEntitlement || toolsEntitlementFromProfile(stableStudentProfile, { activityRole, universalDesignRole: explicitActivityRole }),
    [supportEntitlement, stableStudentProfile, activityRole, explicitActivityRole],
  );
  const supportItemKey = `${processedQuestion?.questionId ?? processedQuestion?.id ?? ''}|${record.variantIndex ?? 0}`;
  const reportToolEvidence = useCallback((evidence) => onSupportEvidenceRef.current?.(evidence), []);
  // GRAPH READ-OUT (AX03): the full graph description while the question is
  // open, from the student's own plan for this activity (graphReadOut.js). My
  // Math Path decides supports on its server, whose list does not carry it:
  // not there, rather than given without a record.
  const graphReadOut = useMemo(
    () => graphReadOutChoice ?? (supportEntitlement ? false : graphReadOutEntitled(stableStudentProfile, { activityRole })),
    [graphReadOutChoice, supportEntitlement, stableStudentProfile, activityRole],
  );
  // Provided once per item, when a graph on it was read out in full.
  const graphReadOutReportedRef = useRef('');
  const reportGraphReadOut = useCallback(() => {
    if (graphReadOutReportedRef.current === supportItemKey) return;
    graphReadOutReportedRef.current = supportItemKey;
    onSupportEvidenceRef.current?.({ supportId: GRAPH_READ_OUT_SUPPORT_ID, eventType: 'provided' });
  }, [supportItemKey]);
  const supportTrayFor = (surface) => (languageTools.tools.length ? (
    <StudentSupportTray
      entitlement={languageTools}
      prompt={processedQuestion?.prompt || ''}
      seenText={seenHelp}
      readingParts={readingParts}
      readingLanguage={readAloudLanguage}
      question={processedQuestion}
      toolType={processedQuestion?.type || ''}
      surface={surface}
      itemKey={supportItemKey}
      // The work bar already carries Read aloud on the question; Work View does not.
      // Without the plan support the bar has none: the tray offers it (universal design).
      includeReadAloud={supportPresentation.textToSpeech ? surface === 'enlarged' && readAloudOffered : true}
      onEvidence={reportToolEvidence}
    />
  ) : null);

  /*
   * A NEW QUESTION STARTS CLEAN — AND A QUESTION THAT HAS JUST OPENED IS NOT RESET.
   *
   * Everything below starts at these values, so on mount there is nothing to
   * reset. Resetting then was not harmless: React runs a child's effects before
   * its parent's, so this wiped what the response module had already reported
   * on mounting. Most modules report again on their next render; WorkflowRunner
   * reports only when an answer changes, so a finished composed question opened
   * again could not be submitted until the student changed an answer. The
   * question this state belongs to is remembered, not a first-run flag, so
   * React's development double mount is not mistaken for a new question.
   *
   * A question built again unchanged (`questionAsShown`) is the same question:
   * the answer typed into it and what the student has open stay. Another
   * problem (`generationKey`) is new, whatever it says.
   */
  const resetForQuestionRef = useRef({ question: processedQuestion, generationKey });
  useEffect(() => {
    const was = resetForQuestionRef.current;
    if (was.question === processedQuestion) return;
    resetForQuestionRef.current = { question: processedQuestion, generationKey };
    if (was.generationKey === generationKey && questionAsShown(was.question) === questionAsShown(processedQuestion)) return;
    setAnswerState(EMPTY_ANSWER_STATE);
    setFeedback(null);
    setLastSubmittedResponseKey(record.lastResponseKey || '');
    setSubmitting(false);
    submissionInFlightRef.current = false;
    setRequesting(false);
    setBaseUndoController(null);
    setUndoController(null);
    setQuestionResetVersion(0);
    setResettingQuestion(false);
    setSolverWorkspaceMode('normal');
    setScratchpadOpen(false);
    setScratchpadDataUrl('');
    setScratchpadPages(null);
    setUnchangedConfirmOpen(false);
    // A new question (or a replacement version: a new draft key) starts with
    // the help already recorded for IT — normally none.
    const restored = restoredSupportUse({ draftKey, record });
    setScaffoldComplete(restored.backUpStepUsed);
    setSpecificStepUsed(restored.scaffoldUsed);
    setFeedbackAssisted(restored.feedbackAssisted);
    setScaffoldMessage('');
    setContextScaffoldComplete(false);
    setContextScaffoldUsed(false);
    setCalculatorUsed(false);
    setCalculatorOpen(false);
    setReferenceSheetOpen(false);
    setHintUsed(restored.hintUsed);
    setHintsRevealed(restored.hintsRevealed);
    setRevealedHintTexts([]);
    toolRungsAwaited.current = false;
    setMissRung(null);
    setHintPanelOpen(false);
    setWorkedExampleUsed(restored.workedExampleUsed);
    setWorkedExampleShown(restored.workedExampleShown);
    setSpotTheMistakeUsed(restored.spotTheMistakeUsed);
    setSimilarOpen(false);
    setGradedForDisplay(null);
    setWorkflowSubmissionReview(null);
    setPreviousMiss(null);
    lastMissShownRef.current = null;
  }, [processedQuestion]);

  useEffect(() => {
    // A registry tool reports its work through ATTEMPT_SUBMITTED, never through
    // `answerState`, whose response key therefore stays '' for it. Compared
    // with the last response key of a question that already had an attempt on
    // its record, '' looked like "the answer changed", and the outcome of the
    // tool's new attempt was cleared the instant it arrived (PQ-022). A tool
    // clears its own verdict when its work changes.
    if (missingToolDefinition) return;
    if (
      feedback?.isCorrect === false &&
      answerState.responseKey !== lastSubmittedResponseKey
    ) {
      // The miss the student was reading stays, dimmed, as "Your last try"
      // (HELP-8) — only the live verdict goes.
      setPreviousMiss(lastMissShownRef.current);
      setFeedback(null);
    }
  }, [answerState.responseKey, feedback, lastSubmittedResponseKey, missingToolDefinition]);

  const registerUndo = useCallback((controller) => {
    setBaseUndoController(controller ? { ...controller, ownerId: 'current-tool' } : null);
  }, []);

  const remainingAttempts = getAttemptsRemaining(record, resolvedMaximumAttempts);
  const isCorrect = record.status === 'correct' || feedback?.status === 'correct';
  // An expired record is terminal only while the CURRENT policy still has no
  // attempts left. A teacher DOL grant raises the effective maximum, so the
  // same preserved record becomes editable again without deleting its history.
  const isExpired = remainingAttempts <= 0 && (record.status === 'expired' || feedback?.expired);
  // A right answer the student has come back to: nothing on this visit says it was right.
  const cameBackRight = isCorrect && !feedback;
  const locked = Boolean(isCorrect || isExpired || assignmentLocked);
  // TEACHER SIGNALS. Facts for the teacher's "worth a conversation", raised
  // beside the attempt and never inside it (useAttemptSignals.js).
  // Answered in boxes and nothing else, by the module drawn (a literal
  // question on the balance workspace is not).
  const drawnInAnswerBoxes = drawnKind?.route === DRAWN_QUESTION_ROUTE.QUESTION_TYPE
    && ANSWER_BOX_TYPES.includes(drawnKind.type)
    && !(drawnKind.type === 'literal' && literalWorkspace?.question);
  const attemptSignals = useAttemptSignals({
    onAttemptSignal,
    studentProfile: stableStudentProfile,
    answerState,
    attemptNumber: (Number(record.totalAttempts) || 0) + 1,
    open: !locked,
    answerBoxesOnly: drawnInAnswerBoxes,
    context: attemptSignalContext,
  });
  // THE WAY ON FROM A CLOSED QUESTION, one rule for the action bar, the Enter
  // shortcut and where focus goes: Continue when the section is done, Next,
  // or — nothing workable ahead — back to the question skipped (RUN-12).
  const closedQuestionWayOn = !locked
    ? null
    : sectionComplete && typeof onContinueSection === 'function'
      ? { kind: 'continue', label: `Continue to ${continueSectionLabel || 'next section'} →`, onClick: onContinueSection }
      : !sectionComplete && typeof onNextQuestion === 'function'
        ? { kind: 'next', label: 'Next question →', onClick: onNextQuestion }
        : !sectionComplete && typeof onGoBackToQuestion === 'function'
          ? { kind: 'back', label: goBackLabel || 'Go back to the question you skipped', onClick: onGoBackToQuestion }
          : null;
  // Said with the result, in its one announcement: "Classwork complete."
  const sectionMilestoneWords = locked && sectionComplete && (isCorrect || isExpired) ? `${sectionLabel || 'Section'} complete.` : '';
  // Where this question stands, for any failure report from its panels and
  // its module — scrubbed: no student, no draft key, no answer
  // (QuestionResolutionBoundary.jsx questionFailureContext).
  const failureContext = questionFailureContext({
    assignmentId,
    question,
    questionRecord: record,
    familyContext,
    activityRole,
    executionScope,
    assignmentLocked,
  });
  // A teacher's lesson or test preview: tools may show the teacher policy copy
  // a student never reads (pass 3, Q-12). Not in View as Student
  // (`viewAsStudent`): that preview is the student's screen, and no teacher
  // badge or sentence is drawn into it.
  const teacherPolicyView = (executionScope === 'teacherPreview' && viewAsStudent !== true) || executionScope === 'teacherRepairPreview';
  const supplementResetKey = `${generationKey}|${record.variantIndex}|reset-${questionResetVersion}`;
  const sameIncorrectResponse =
    record.status === 'attempted' &&
    Boolean(answerState.responseKey) &&
    answerState.responseKey === (record.lastResponseKey || lastSubmittedResponseKey);
  /*
   * DEADLINE RESPONSE CHECKPOINTING.
   *
   * ONE set of eligibility rules, obeyed by both the debounce and the page
   * lifecycle flush. They used to differ, and the difference was the bug: a
   * student who pressed Submit and then closed the tab had the cleanup handler
   * write a fresh checkpoint for work that was already an attempt, which the
   * deadline could then submit a second time.
   *
   * An INCOMPLETE or cleared response is checkpointed too — but only once this
   * question already has a checkpoint to supersede. That is what stops a
   * deleted answer from being auto-submitted: the later, empty revision
   * replaces the completed one rather than leaving it as the latest state.
   *
   * Nothing here waits on the network. The callback hands the revision to the
   * durable outbox and returns.
   */
  // ONE TAB WORKS ON A QUESTION AT A TIME (activeWorkTab.js). If this
  // question has since been opened in another tab, this copy holds work as it
  // was when it loaded: it is paused — no typing, no draft, no checkpoint —
  // until the student chooses to continue here, which reloads the latest work.
  const activeWorkTab = useActiveWorkTab(executionScope === 'student' && draftKey ? draftKey : null);
  const pausedByAnotherTab = activeWorkTab.paused;
  // A new attempt on the record while this tab is paused came from the tab in
  // charge (pausedWorkRefresh.js). Drop the work held here — it is never
  // saved — and re-read the saved work, as "Continue here" does, so a verdict
  // that arrives is shown over the answer it was recorded for and never over
  // this tab's unsubmitted one. The question stays paused.
  const recordRevision = recordAttemptRevision(record);
  const seenRecordRevisionRef = useRef({ scope: draftKey, revision: recordRevision });
  useEffect(() => {
    const previous = seenRecordRevisionRef.current;
    const next = { scope: draftKey, revision: recordRevision };
    seenRecordRevisionRef.current = next;
    if (!pausedWorkNeedsRefresh({ paused: pausedByAnotherTab, previous, next })) return;
    setAnswerState(EMPTY_ANSWER_STATE);
    setQuestionResetVersion((current) => current + 1);
  }, [draftKey, recordRevision, pausedByAnotherTab]);
  const responseAlreadySubmitted = Boolean(answerState.responseKey)
    && (answerState.responseKey === lastSubmittedResponseKey
      || answerState.responseKey === record.lastResponseKey);
  const checkpointAllowed = Boolean(onResponseCheckpoint)
    && !serverGrading
    && !locked
    // A paused tab's answer is older than the work in the tab that owns the
    // question; closing it must not checkpoint that older answer.
    && !pausedByAnotherTab
    // `submitting` is state and arrives a render later; the ref flips the
    // instant Submit is pressed. A pagehide in that gap must not checkpoint
    // work that is already becoming an attempt.
    && !submitting
    && !submissionInFlightRef.current
    && !responseAlreadySubmitted;
  // A new question, variant or delivery starts with no interaction of its own
  // (decided during render, so the first render of the next question can never
  // inherit this one's).
  const checkpointIdentity = `${generationKey}|${draftKey}`;
  if (checkpointIdentityRef.current !== checkpointIdentity) {
    checkpointIdentityRef.current = checkpointIdentity;
    studentInteractedRef.current = false;
  }
  // Until the student interacts, the response on screen is the OPENING state
  // (defaults, or a draft restored from an earlier session); see
  // studentChangedResponse in responseCheckpoint.js.
  if (!studentInteractedRef.current) openingResponseSignatureRef.current = responseSignature(answerState);
  const checkpointPending = checkpointAllowed
    && (
      (Boolean(answerState.isComplete && answerState.responseKey) && studentChangedResponse({
        interacted: studentInteractedRef.current,
        openingSignature: openingResponseSignatureRef.current,
        answerState,
      }))
      || checkpointWrittenRef.current
    );
  checkpointPendingRef.current = { eligible: checkpointPending, state: answerState };

  // A different question, variant or delivery starts its own checkpoint history.
  useEffect(() => {
    checkpointWrittenRef.current = false;
  }, [generationKey, draftKey]);

  const flushResponseCheckpoint = useCallback((reason) => {
    const { eligible, state } = checkpointPendingRef.current;
    if (!eligible || !state) return;
    checkpointWrittenRef.current = true;
    // An answer is kept only for the question it was typed on: its assignment,
    // its place and version (the end of generationKey) and its section go with it.
    const [, questionIndex, variantIndex] = /\|(\d+)\|variant:(\d+)$/.exec(generationKey) || [];
    onResponseCheckpoint?.({ ...state, typedOn: [assignmentId, Number(questionIndex), Number(variantIndex), sectionRole] }, { reason });
  }, [onResponseCheckpoint, assignmentId, generationKey, sectionRole]);

  useEffect(() => {
    if (!checkpointPending) return undefined;
    window.clearTimeout(checkpointTimerRef.current);
    checkpointTimerRef.current = window.setTimeout(
      () => flushResponseCheckpoint('debounce'),
      CHECKPOINT_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(checkpointTimerRef.current);
  }, [answerState, checkpointPending, flushResponseCheckpoint]);

  // Read through a ref so the listener below can be registered ONCE.
  const flushCheckpointRef = useRef(flushResponseCheckpoint);
  flushCheckpointRef.current = flushResponseCheckpoint;

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    /*
     * REGISTERED ONCE, SO THE CLEANUP MEANS UNMOUNT.
     *
     * `onResponseCheckpoint` changes identity whenever the parent re-renders
     * with new grades. If this effect depended on it, React would tear down and
     * re-run it on ordinary state churn — and the cleanup flushes. That turns a
     * "the page is going away" signal into "something re-rendered", which is
     * not the same thing and can flush repeatedly while the student is still
     * working. The ref keeps the handler current without making the
     * SUBSCRIPTION depend on it.
     */
    const flush = () => flushCheckpointRef.current('page-lifecycle');
    const visibility = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', flush);
      flush();
    };
    // Mount/unmount only — see above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isMultipart = MULTIPART_TYPES.has(processedQuestion?.type) || (answerState.parts || []).length > 1;
  // The inclusion "Let's back up" step: authored, else one quick question
  // about THIS problem's first move from its question family (backUpStep.js).
  // Only a step written for this problem covers the work (HELP-19): the
  // platform's generic Yes/No taught nothing and held the student up.
  const scaffold = useMemo(() => backUpStepFor(processedQuestion), [processedQuestion]);
  const scaffoldRequired = Boolean(backUpStepWritten(scaffold) && resolvedActivityPolicy?.remediationAllowed !== false && supportPresentation.inclusion && record.status === 'attempted' && record.attemptCount >= 2 && !locked && !scaffoldComplete);
  // The scaffold appears in place of the work: take the student to it.
  useEffect(() => {
    if (!scaffoldRequired) return undefined;
    const frame = window.requestAnimationFrame(() => scaffoldRef.current?.querySelector('button')?.focus({ preventScroll: false }));
    return () => window.cancelAnimationFrame(frame);
  }, [scaffoldRequired]);
  const contextScaffoldEnabled = Boolean(processedQuestion?.context?.scenario && processedQuestion?.context?.scaffold?.enabled !== false);
  const contextScaffoldRequired = contextScaffoldEnabled && !contextScaffoldComplete && !locked;
  const terminalFeedbackHidden = !showOutcomeFeedback && (isCorrect || isExpired);
  // THE FAILURE BELONGS TO THE MODULE THAT FAILED, NOT TO THE MOUNT. "Start
  // this question fresh" remounts the boundary under a new key, and My Math
  // Path swaps the question under one engine with no key at all; either way
  // the next module is a different one and starts not-failed. A flag held for
  // the mount left a closed question editable after a fresh start (review of
  // Batch 5). The draft key tells My Math Path's items apart: they share every
  // other part (questionModuleFailureKey.js).
  const moduleBoundaryKey = `${generationKey}|${record.variantIndex}|reset-${questionResetVersion}`;
  const moduleFailureKey = questionModuleFailureKey({ boundaryKey: moduleBoundaryKey, questionId: question?.questionId ?? question?.id, draftKey });
  // Held with the question it failed on, too: a failure recorded for another
  // question never counts, even if a host gives two items the same key. (Not
  // cleared in the new-question effect: a module that throws as it first mounts
  // reports during the commit, before that effect, and would lose its panel.)
  const moduleFailed = failedModule !== null && failedModule.key === moduleFailureKey && failedModule.question === processedQuestion;
  // The work area cannot be changed while the question is closed or waiting —
  // except when its module failed: then it holds only the failure panel.
  const workAreaClosed = !moduleFailed && Boolean(locked || scaffoldRequired || contextScaffoldRequired || submitting || pausedByAnotherTab);
  // WAITING work is `inert`: a submit in flight, the "Let's back up" step over
  // it, the question open in another tab. The student is meant to be
  // elsewhere for a moment.
  const workAreaInert = !moduleFailed && Boolean(scaffoldRequired || contextScaffoldRequired || submitting || pausedByAnotherTab);
  // FINISHED work is read-only, not inert (AX01, Q-97): it stays in the
  // accessibility tree, so a screen-reader student can review the graph and
  // their own answers, and it stays locked — the disabled fieldset, and a
  // guard that stops every key, press, paste and drop that could change it
  // (readOnlyWorkArea.js).
  const workAreaReadOnly = workAreaClosed && !workAreaInert;
  // The attempt strip at the top of the question states the lock reason where
  // the student lands. When it does, the notice below the tool would repeat the
  // same sentence (two copies of "This assignment is closed.").
  // Anything but the count of tries left: the strip shows it whatever
  // `showTriesCount` says.
  const stripNamesState = Boolean(terminalFeedbackHidden || record.status === 'correct' || isExpired || assignmentLocked);
  // A try spent, or credit held: what the untouched question's Submit does not already say.
  const triesStripHasNews = Number(record.attemptCount) > 0 || Number(record.bestPartialCredit) > 0;
  const lockReasonInAttemptStrip = Boolean(
    assignmentLocked && !supportPresentation.declutter && !terminalFeedbackHidden
      && record.status !== 'correct' && !isExpired,
  );

  // Every ordinary assignment and canonical Path question passes through this
  // runtime. Focus the first real answer control once the question is ready —
  // unless doing so would open a keypad over work the student has not read, or
  // would point at one cell of a composed workspace as though it were the
  // answer. See shouldFocusAnswerOnOpen.
  //
  // Touch-first devices (an iPad is laid out like a laptop but raises an
  // on-screen keyboard) are excluded too. The decision is shared with the
  // registry tools through AnswerFocusPolicyProvider, because ToolShell used to
  // focus its first input regardless of it. A registry tool decides WHICH box,
  // if any: it knows whether it has one answer or twelve.
  const answerAutoFocusAllowed = !locked && !scaffoldRequired && !contextScaffoldRequired
    && shouldFocusAnswerOnOpen({ composed: isComposed, narrowViewport: isMobileQuestionViewport(), touchPrimary: isTouchPrimaryPointer() });
  // A remount that only shows restored work puts the cursor back where the
  // student had it, or nowhere — never in the first box, where a keystroke
  // already on its way would land over the restored answer. Read once, and
  // spent inside the frame (StrictMode runs this effect twice on mount).
  //
  // Both focuses are requests to the authority, made for this mount: once the
  // student presses, taps or keys anything after the mount, neither may move
  // the cursor any more (the click that beat the restore is where they want
  // to be). A later run of this effect — the scaffold finished, the question
  // unlocked — is a consequence of what just happened, so only an interaction
  // after IT cancels it, and it never pulls the cursor out of a box the
  // student is already in.
  const draftRestoreRef = useRef(draftRestore);
  const openingFocusSpentRef = useRef(false);
  useEffect(() => {
    const restore = draftRestoreRef.current;
    if (restore) {
      if (missingToolDefinition) return undefined;
      return focusAuthority.request(() => {
        draftRestoreRef.current = null;
        openingFocusSpentRef.current = true;
        restoreAnswerFocus(questionEngineRef.current, restore.position);
      });
    }
    if (!answerAutoFocusAllowed || missingToolDefinition) return undefined;
    const opening = !openingFocusSpentRef.current;
    return focusAuthority.request(() => {
      const root = questionEngineRef.current;
      if (!opening && answerFocusPosition(root)) return;
      if (focusFirstAnswerControl(root)) openingFocusSpentRef.current = true;
    }, { since: opening ? 'generation' : 'now' });
  }, [processedQuestion, record.variantIndex, answerAutoFocusAllowed, missingToolDefinition, focusAuthority]);

  // Two-step keyboard flow: Enter submits a complete single-line answer; after
  // the platform confirms it is correct, the NEXT Enter advances. Keeping the
  // advance listener at window level makes the shortcut reliable even after the
  // now-locked answer field loses focus. It never steals Enter from dialogs or
  // multiline editing.
  //
  // EVERY CLOSED QUESTION WITH A WAY ON (student pass 3, "Focus and Enter after
  // a correct or final answer"). The shortcut was live only after a correct
  // answer with feedback shown, while the "press Enter again" hint showed on
  // every locked question — after a final miss Enter did nothing. Now it is
  // live wherever the hint is: any locked question with Next, Continue or the
  // way back to a skipped question. A press on another control (Request New
  // Question, a practice box, Read aloud) stays that control's.
  useEffect(() => {
    const nextAction = closedQuestionWayOn?.onClick || null;
    const canAdvance = Boolean(locked && nextAction && !scratchpadOpen && !unchangedConfirmOpen);
    if (!canAdvance || typeof window === 'undefined') return undefined;
    const handleAdvanceShortcut = (event) => {
      if (!shouldAdvanceOnEnter({ event, canAdvance })) return;
      // The way on's own click does it; a control keeps its Enter
      // (closedQuestionEnter.js).
      if (closedQuestionEnterAction(event.target) !== 'advance') return;
      event.preventDefault();
      event.stopPropagation();
      nextAction();
    };
    window.addEventListener('keydown', handleAdvanceShortcut, true);
    return () => window.removeEventListener('keydown', handleAdvanceShortcut, true);
  }, [locked, closedQuestionWayOn, scratchpadOpen, unchangedConfirmOpen]);

  // FOCUS GOES WHERE THE STUDENT GOES NEXT WHEN A SUBMIT CLOSES THE QUESTION.
  // The field went inert, Submit was replaced, and focus fell to <body>. After
  // a final miss with its review shown, focus lands on the closed card (its
  // verdict, then the worked solution, are next in reading order); otherwise
  // on the bar's Next / Continue. Only on the change: opening a question that
  // was already closed moves nothing, and a press or key in between wins.
  // Focus a close left on the finished work (read-only now, not inert, so it
  // is not dropped to <body>) is stranded there too: Enter there would belong
  // to a box that can no longer be changed, not to the way on.
  useEffect(() => {
    const was = wasLockedRef.current;
    wasLockedRef.current = locked;
    if (was !== false || !locked || assignmentLocked || typeof window === 'undefined') return undefined;
    // Two frames: the lock's own focus return (useFocusReturnAfterLock) puts
    // focus back on the bar button the student pressed — the same element,
    // now Next — a frame earlier. That is not the student's choice; a press
    // or key since this point, or focus anywhere else, is.
    const ticket = focusAuthority.ticket({ since: 'now', channel: 'closed-question' });
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => {
        frame = null;
        if (focusAuthority.generation !== ticket.generation || focusAuthority.interactions !== ticket.interactions) return;
        const active = document.activeElement;
        const stranded = Boolean(active?.closest?.(READ_ONLY_WORK_AREA_SELECTOR) && questionEngineRef.current?.contains?.(active));
        const ours = !active || active === document.body || active === continueButtonRef.current || active === submitButtonRef.current || stranded;
        if (!ours) return;
        const target = isExpired && showOutcomeFeedback && closedCardRef.current
          ? closedCardRef.current
          : continueButtonRef.current;
        target?.focus?.({ preventScroll: true });
      });
    });
    return () => { if (frame !== null) window.cancelAnimationFrame(frame); };
  }, [locked, assignmentLocked, isExpired, showOutcomeFeedback, focusAuthority]);

  // The no-calculator rule for grades 6 and 7 reads the course of the student's class (courseCalculatorRule.mjs).
  const ruleCourse = useRuleCourse();
  const calculatorPolicy = useMemo(() => resolveCalculatorPolicy({
    questionSpec: processedQuestion || {},
    activityPolicy: resolvedActivityPolicy,
    studentSupportProfile: studentProfile,
    teacherCalculatorChoice,
    assignmentCalculatorMode,
    assessmentContext,
    course: ruleCourse,
  }), [processedQuestion, resolvedActivityPolicy, studentProfile, teacherCalculatorChoice, assignmentCalculatorMode, assessmentContext, ruleCourse]);
  // A graphing calculator is a real one (enter f(x), trace, zeros, min, max),
  // opened by the same control. Not inside an assessment context: a secure
  // test brings its own (SecureExamContainer), and must not get a second.
  const [graphingCalculatorFailed, setGraphingCalculatorFailed] = useState(false);
  const markGraphingCalculatorFailed = useCallback(() => setGraphingCalculatorFailed(true), []);
  const graphingCalculatorOffered = Boolean(calculatorPolicy?.available)
    && calculatorPolicy.mode === CALCULATOR_MODES.GRAPHING
    && !assessmentContext
    && graphingCalculatorAllowed !== false;
  // STAAR mode's chooser (Desmos-like calculator, phase 7): where the graphing
  // calculator is offered, the student may pick the keypad calculator instead,
  // as the test offers two. The policy is unchanged: the keypad is the same
  // one that stands in when the graphing calculator cannot load.
  const [keypadChosen, setKeypadChosen] = useState(false);
  const calculatorShowsGraphing = graphingCalculatorOffered && !graphingCalculatorFailed;
  const calculatorName = calculatorShowsGraphing ? 'Graphing calculator' : 'Calculator';
  const calculatorUnavailableReason = calculatorPolicy?.reason || 'No calculator is allowed for this skill.';
  useEffect(() => {
    if (calculatorPolicy?.available) reportSupportEvidence('calculator', 'available');
  }, [stableQuestion, calculatorPolicy?.available]); // eslint-disable-line react-hooks/exhaustive-deps
  const markCalculatorOpened = () => {
    setCalculatorUsed(true);
    reportSupportEvidence('calculator', 'used');
  };
  const handleCalculatorControl = () => {
    if (!calculatorPolicy?.available) {
      toastInfo('Calculator unavailable', calculatorUnavailableReason);
      return;
    }
    if (calculatorOpen) {
      setCalculatorOpen(false);
      return;
    }
    markCalculatorOpened();
    setCalculatorOpen(true);
  };
  // STAAR mode: the host's toolbar has the calculator, graph paper and sheet.
  const hostToolbar = presentation === 'staar';
  // READ ALOUD READS THE WHOLE QUESTION (pass 3, HELP-6): the "Let's back
  // up" question while it blocks the work, the prompt, "Information you need",
  // the matrices and system the question shows, a composed question's current
  // step and every field with its choices — in screen order
  // (platform/language/questionReading.js). The tray lists the same parts so
  // a student can hear one again.
  const readingStage = useMemo(() => {
    const stageId = currentWorkflowGuidance?.currentStageId;
    if (!isComposed || !stageId) return null;
    const { workflow } = readComposedQuestion(processedQuestion);
    const stage = (workflow || []).find((entry) => entry.id === stageId);
    return stage ? { stage, index: currentWorkflowGuidance.currentStageIndex, total: currentWorkflowGuidance.total || workflow.length, workflow: processedQuestion?.workflow } : null;
  }, [isComposed, processedQuestion, currentWorkflowGuidance?.currentStageId, currentWorkflowGuidance?.currentStageIndex, currentWorkflowGuidance?.total]);
  // The tables, graphs and tool drawings on the screen publish what they
  // already say (figureReadings.js); a figure's description keeps its own
  // rule — no positions while the question can be answered.
  const [publishedFigures, setPublishedFigures] = useState([]);
  const publishFigureReading = useCallback((id, entry) => setPublishedFigures((current) => updateFigureReadings(current, id, entry)), []);
  const figureReadings = useMemo(() => figureReadingEntries(publishedFigures), [publishedFigures]);
  // FIGURES IN THE READER'S LANGUAGE (AX05). Under an authored Spanish
  // translation a figure is read in Spanish from the language's own figure
  // words (figureSay.js), loaded only then; until they arrive, or for a
  // figure they cannot say, it is read in English and the reader says so.
  // The same words write each figure's screen-reader description, marked
  // lang="es" (figureReadings.js FigureWordsProvider, slice 2).
  const [loadedFigureWords, setLoadedFigureWords] = useState(null);
  useEffect(() => {
    if (readAloudLanguage === 'en') return undefined;
    let current = true;
    loadFigureWords(readAloudLanguage)
      .then((pack) => { if (current) setLoadedFigureWords({ language: readAloudLanguage, pack }); })
      .catch(() => { /* not loaded: the figures are read in English, and say so */ });
    return () => { current = false; };
  }, [readAloudLanguage]);
  const figurePack = loadedFigureWords?.language === readAloudLanguage ? loadedFigureWords.pack : null;
  // SP-3: a part that builds on an earlier one (followThrough) is read with
  // the student's own value in its label, as the screen shows it. Only for a
  // question that has one: any other question is read as before, and is not
  // read again on every keystroke.
  const followThroughQuestion = followThrough.rules !== null || followThrough.pending;
  const readingAnswersKey = followThroughQuestion
    ? JSON.stringify(Object.fromEntries((answerState.parts || []).map((part) => [String(part?.id ?? ''), String(part?.response ?? '')])))
    : '';
  const readingAnswers = useMemo(() => (readingAnswersKey ? JSON.parse(readingAnswersKey) : null), [readingAnswersKey]);
  const everyReadingPart = useMemo(
    () => questionReadingParts(processedQuestion, {
      referenceInfo,
      backUp: scaffoldRequired ? scaffold : null,
      stage: readingStage,
      language: readAloudLanguage,
      figures: figureReadings,
      figurePack,
      answers: readingAnswers,
      followThrough: followThrough.rules,
    }),
    [processedQuestion, referenceInfo, scaffoldRequired, scaffold, readingStage, readAloudLanguage, figureReadings, figurePack, readingAnswers, followThrough.rules],
  );
  // PART BY PART (SP-1c): Read aloud reads the open part and the answered
  // lines, never a part the screen does not show yet.
  const readingParts = useMemo(() => readingPartsShown(everyReadingPart, shownAnswerParts), [everyReadingPart, shownAnswerParts]);
  const referenceSpeechText = useMemo(() => questionReadingText(readingParts), [readingParts]);

  // WHAT AN ATTEMPT RECORDS (supportUseMemory.js). A hint, a worked example,
  // a back-up step written for THIS problem (authored or family: it names the
  // first move) and a miss message shown after an earlier attempt are help
  // with the mathematics; the platform's generic back-up step, true of every
  // problem of the type, is recorded (backUpStepUsed) but is not.
  const attemptSupportUsage = () => attemptSupportUsageFrom({
    // G9, test the answer choices, as evidence only (calculatorTechniques/
    // testTheAnswerChoices.mjs): with CALCULATOR_TECHNIQUES on, how many of a
    // multiple-choice item's choices the question's graphing calculator shows
    // tried, read from its state at submit (never a key press). Never graded;
    // never under an assessment context, where no graphing calculator is
    // offered. Off, the build folds this to `supportUsage` alone.
    supportUsage: globalThis.__CALCULATOR_TECHNIQUES__ && calculatorUsed && graphingCalculatorOffered
      ? { ...supportUsage, ...answerChoicesEvidence(processedQuestion) }
      : supportUsage,
    hintUsed,
    workedExampleUsed,
    workedExampleShown,
    spotTheMistakeUsed,
    referenceCardShown,
    backUpStepDone: scaffoldComplete,
    backUpStepSource: scaffold.source,
    scaffoldUsed: specificStepUsed,
    feedbackAssisted,
    contextScaffoldUsed,
    calculatorUsed,
  });
  // Kept per draft key, so leaving and coming back does not forget it. Only
  // help actually had is written; memory never shrinks.
  useEffect(() => {
    const backUpSpecific = specificStepUsed || (scaffoldComplete && scaffold.source !== 'platform');
    if (!hintUsed && !hintsRevealed && !workedExampleUsed && !workedExampleShown && !spotTheMistakeUsed && !scaffoldComplete && !feedbackAssisted) return;
    rememberSupportUse(draftKey, { hintUsed, hintsRevealed, workedExampleUsed, workedExampleShown, spotTheMistakeUsed, backUpStepUsed: scaffoldComplete, scaffoldUsed: backUpSpecific, feedbackAssisted });
  }, [draftKey, hintUsed, hintsRevealed, workedExampleUsed, workedExampleShown, spotTheMistakeUsed, scaffoldComplete, specificStepUsed, scaffold.source, feedbackAssisted]);

  // Secure callers sometimes need to finalize the work already on screen
  // (for example, at a synchronized round deadline). Publish only the same
  // canonical raw payload manual Submit uses; no browser verdict or step score
  // is included in this seam.
  //
  // PUBLISHED WHEN THE WORK CHANGES, NOT WHEN THE HOST RE-RENDERS. A host
  // passes `serverGrading` and `onResponseStateChange` inline, and the Live
  // Challenge round stores what it receives in state. With both in the
  // dependency list every report re-rendered the host, which handed over new
  // props, which re-ran this: an endless loop for the whole of every Warm-Up
  // challenge round ("Maximum update depth exceeded" in development; a pinned
  // CPU on every Chromebook in production). The callback is read through a
  // ref, and a payload identical to the last one published is not sent again.
  const onResponseStateChangeRef = useRef(onResponseStateChange);
  onResponseStateChangeRef.current = onResponseStateChange;
  const lastPublishedResponseRef = useRef(null);
  const serverGradingToolId = serverGrading?.pathToolId ?? null;
  const publishesResponseState = Boolean(serverGrading && onResponseStateChange);
  useEffect(() => {
    if (!publishesResponseState) return;
    const rawWork = buildRawPathResponse({ pathToolId: serverGradingToolId, answerState });
    const signature = stableStringify(rawWork ?? null);
    if (signature === lastPublishedResponseRef.current) return;
    lastPublishedResponseRef.current = signature;
    onResponseStateChangeRef.current?.(rawWork);
  }, [answerState, publishesResponseState, serverGradingToolId]);

  // The one place a server-graded attempt is sent. Returns the server's
  // feedback, or a refusal — never a locally computed verdict.
  const submitToServer = async (rawWork, meta = {}) => {
    if (!rawWork) {
      return {
        isCorrect: false,
        status: 'attempted',
        attemptCount: record.attemptCount,
        remainingAttempts,
        blocked: true,
        message: 'This question cannot be scored securely, so it was not submitted. Tell your teacher.',
      };
    }
    return (await serverGrading.submit(rawWork, attemptSupportUsage(), meta)) || null;
  };

  const performSubmit = async () => {
    if (!answerState.isComplete || followThroughLoading || submitting || submissionInFlightRef.current || locked || pausedByAnotherTab) return;
    /*
     * A SERVER-GRADED QUESTION WHOSE WORK THE SHARED GRADER DECLINED.
     *
     * A composed question reports `sharedGradingWithheld` when its shared
     * grader will not mark this work: text it will not run on the server
     * (ingestion holds that attempt for teacher review) or a response too
     * large to read. Recording the device's own marking would spend an
     * attempt, and show a result, the gradebook never receives — the same
     * rule as a registry tool's withheld verdict below.
     */
    if (!serverGrading && answerState.sharedGradingWithheld) {
      setFeedback(UNCHECKABLE_WORK_FEEDBACK);
      return;
    }
    submissionInFlightRef.current = true;
    const localAckSpan = startPerformanceSpan('submit_local_ack_ms', {
      flow: serverGrading ? 'secure' : 'ordinary_assignment',
    });
    if (serverGrading) {
      setSubmitting(true);
      queueMicrotask(() => localAckSpan.finish({ status: 'acknowledged' }));
      setUnchangedConfirmOpen(false);
      setLastSubmittedResponseKey(answerState.responseKey ?? '');
      try {
        setFeedback(await submitToServer(
          buildRawPathResponse({ pathToolId: serverGrading.pathToolId, answerState }),
          { responseKey: answerState.responseKey ?? '', questionDetails: answerState.questionDetails },
        ));
      } finally {
        submissionInFlightRef.current = false;
        setSubmitting(false);
        // As for a registry tool (handleMissingToolAction): a composed
        // question's stage tools keep their own workspaces under this draft
        // key, and the work just submitted must not read as older than it.
        stampToolDraftSubmission(draftKey);
      }
      return;
    }
    setSubmitting(true);
    queueMicrotask(() => localAckSpan.finish({ status: 'acknowledged' }));
    setUnchangedConfirmOpen(false);
    setLastSubmittedResponseKey(answerState.responseKey ?? '');
    try {
      const result = await onGrade(
        answerState.isCorrect,
        answerState.questionDetails,
        answerState.parts || [],
        attemptSupportUsage(),
        answerState.responseKey ?? '',
        // Extensible metadata bag rather than a positional argument, so future
        // attempt facts can be added without re-threading every caller.
        // Self-grading tools report one score instead of per-part results.
        // A question graded through the shared structured-response contract
        // (serverGrading/) reports its raw work as `toolResponse`, which rides
        // with the attempt so the server re-grades exactly that work.
        { partialCreditPercent: answerState.partialCreditPercent ?? null, toolResponse: answerState.toolResponse || null },
      );
      // The device could not queue it: not submitted, so no verdict and no
      // attempt — the question stays open and Submit stays (RUN-3).
      if (isSubmissionNotQueued(result)) {
        setFeedback(result);
        return;
      }
      // Submitted (not blocked): the work is in the device queue, so a draft that
      // could not be saved is no longer the student's only copy.
      if (!result?.blocked) clearDraftSaveProblemsForFamily(draftKey);
      // The attempt is with the host's grading; only now, and only beside it,
      // are its facts for the teacher raised (never a part of `result`).
      if (!result?.blocked) {
        // A composed question's stages are its work.
        if (isComposed) attemptSignals.noteToolWork();
        attemptSignals.attemptSubmitted({
          drawnInAnswerBoxes,
          question: processedQuestion,
          answerState,
          // The marks the host's grading returned, where it returns them.
          gradedParts: Array.isArray(result?.partGrades) ? result.partGrades : null,
          // The host's verdict where it gives one, else this device's own.
          isCorrect: typeof result?.isCorrect === 'boolean' ? result.isCorrect : answerState.isCorrect === true,
          attemptNumber: (Number(record.totalAttempts) || 0) + 1,
        }, { savedWork: onLoadScratchpad ? async () => Boolean(await onLoadScratchpad()) : null });
      }
      const nextFeedback = result || {
        isCorrect: answerState.isCorrect,
        status: answerState.isCorrect ? 'correct' : 'attempted',
        attemptCount: record.attemptCount + 1,
        remainingAttempts: Math.max(0, resolvedMaximumAttempts - record.attemptCount - 1),
        expired: !answerState.isCorrect && record.attemptCount + 1 >= resolvedMaximumAttempts,
        // `graded: false` marks a part whose correctness this tool cannot
        // judge — a table cell checked against the student's own function
        // rather than an answer key. Listing it as incorrect would tell a
        // student they got wrong something nobody here checked.
        incorrectParts: (answerState.parts || [])
          .filter((part) => part.graded !== false && !part.isCorrect)
          .map((part) => part.label),
      };
      setFeedback(nextFeedback);
      setGradedForDisplay({
        feedback: nextFeedback,
        // A structured surface graded here (Graphing Lines, the Relationship
        // Model…) names its surface and mode as the server does, so the
        // misconception classifier keyed on them speaks on screen too
        // (displayGradingSurface.js; student pass 3, HELP-15).
        grading: { graded: true, isCorrect: Boolean(answerState.isCorrect), parts: (answerState.parts || []).map((part) => ({ ...part })), ...displayGradingSurface(processedQuestion) },
        response: answerState.toolResponse || null,
      });
      if (isComposed) {
        // Freeze the exact submitted responses and per-step verdicts. The live
        // answerState keeps changing as the student repairs work; without this
        // snapshot a newly edited response could inherit the old green/red
        // verdict. WorkflowRunner compares each current response with this
        // snapshot and marks edited steps "check again" until the next submit.
        setWorkflowSubmissionReview({
          responseKey: answerState.responseKey ?? '',
          parts: (answerState.parts || []).map((part) => ({ ...part })),
          // Why each red step missed, shown under it (wave 7). This review is
          // handed to the runner only where outcome feedback is shown.
          stageReasons: answerState.stageReasons || null,
          isCorrect: nextFeedback?.isCorrect === true,
          attemptNumber: Number(nextFeedback?.attemptCount) || (record.attemptCount + 1),
        });
      }
    } finally {
      submissionInFlightRef.current = false;
      setSubmitting(false);
      // A composed question's stage tools (interval number line, relation
      // mapping, …) keep their workspaces under `${draftKey}:work:stage-*`
      // and are handed this question's canonical time (WorkflowRunner). The
      // attempt just recorded is newer than their last edit, so without the
      // stamp toolDraftIsSuperseded deleted them on the next visit and the
      // stages came back empty.
      stampToolDraftSubmission(draftKey);
    }
  };

  /*
   * SUBMIT SENDS THE ANSWER ON SCREEN.
   *
   * MathLive reports a key from a timer, and the report reaches `answerState`
   * a render and an effect later. On a stalled page a submit overtook both:
   * over an earlier complete answer it sent that one, the box showing the new
   * (chromebook-day review, finding 1). So a submit first waits for the
   * reports already on their way (the timer), then until `answerState` has
   * held still for two renders (a composed question's stages report through
   * two effects), and only then acts, on what is there.
   */
  const [submitSettling, setSubmitSettling] = useState(null);
  const submitSettledRef = useRef(false);
  const handleSubmit = async () => {
    if (!answerState.isComplete || submitting || locked || pausedByAnotherTab) return;
    if (!submitSettledRef.current) {
      window.setTimeout(() => setSubmitSettling((current) => current || { seen: null, still: 0, turns: 0 }), 0);
      return;
    }
    // Resubmitting what the device could not queue is not "the same answer
    // again": no try was used on it.
    if (sameIncorrectResponse && isMultipart && !isSubmissionNotQueued(feedback)) {
      setUnchangedConfirmOpen(true);
      return;
    }
    await performSubmit();
  };

  useEffect(() => {
    if (!submitSettling) return;
    const still = submitSettling.seen === answerState ? submitSettling.still + 1 : 0;
    if (still < 2 && submitSettling.turns < 20) {
      setSubmitSettling({ seen: answerState, still, turns: submitSettling.turns + 1 });
      return;
    }
    setSubmitSettling(null);
    submitSettledRef.current = true;
    void handleSubmit();
    submitSettledRef.current = false;
  }, [submitSettling]);

  // Submit by itself when asked (autoSubmitWhenSolved): a step algebra round only,
  // on a positive verdict, once per finished piece of work, after a short visible
  // "sending" moment that the student's next edit (an Undo) cancels. It goes
  // through performSubmit and refuses what the button refuses.
  const autoSubmittedKeyRef = useRef(null);
  const performSubmitRef = useRef(performSubmit);
  performSubmitRef.current = performSubmit;
  const [autoSendPending, setAutoSendPending] = useState(false);
  const autoSubmitWanted = shouldAutoSubmitWhenSolved({
    enabled: autoSubmitWhenSolved && serverGraded,
    toolId: serverGradingToolId,
    isComplete: answerState.isComplete,
    isCorrect: answerState.isCorrect,
    responseKey: answerState.responseKey ?? '',
    submittedKey: autoSubmittedKeyRef.current,
    followThroughLoading,
    submitting: submitting || submissionInFlightRef.current,
    locked,
    scaffoldRequired,
    contextScaffoldRequired,
    pausedByAnotherTab,
  });
  const autoSubmitKey = answerState.responseKey ?? '';
  useEffect(() => {
    if (!autoSubmitWanted) return undefined;
    setAutoSendPending(true);
    const timer = window.setTimeout(() => {
      autoSubmittedKeyRef.current = autoSubmitKey;
      setAutoSendPending(false);
      void performSubmitRef.current();
    }, AUTO_SUBMIT_DELAY_MS);
    return () => { window.clearTimeout(timer); setAutoSendPending(false); };
  }, [autoSubmitWanted, autoSubmitKey]);

  enterFreshRef.current = { isComplete: answerState.isComplete, submitDisabled: !answerState.isComplete || followThroughLoading || submitting || locked || scaffoldRequired || contextScaffoldRequired, handleSubmit };

  /*
   * A REGISTRY TOOL'S LIVE WORK, AS A CHECKPOINTABLE RESPONSE.
   *
   * Ordinary graders report their state through `onStateChange`; a registry
   * tool reports its raw work through the runtime context
   * (useReportToolWork). Turning it into the same `answerState` shape lets
   * the existing checkpoint machinery — debounce, page-lifecycle flush,
   * "already submitted" detection — carry tool work to a deadline unchanged.
   * Completeness comes from the shared grader, so a deadline only
   * auto-submits work the server itself would call finished.
   */
  const toolWorkQuestionRef = useRef(null);
  toolWorkQuestionRef.current = processedQuestion;
  const toolWorkSequenceRef = useRef(0);
  const registryToolId = missingToolDefinition?.toolId || null;
  const registryToolLabel = missingToolDefinition?.label || 'Math tool';
  const blankRuleApplies = Boolean(registryToolId && TOOL_GRADING_DECLARATIONS[registryToolId]) && !hostSubmitLabel;
  /*
   * NOTHING ENTERED IS NOT AN ATTEMPT (blankWork.mjs, one rule for every
   * tool). While the live work holds no answer the tool's Submit is closed and
   * says so, and a press that gets here anyway records nothing. A host that
   * names the action itself (a secure Test's "Save answer") keeps its own
   * rule: there a student may leave a question blank and move on.
   */
  const toolWorkHoldsNothing = useCallback(
    (work) => blankRuleApplies && toolWorkIsBlank(registryToolId, TOOL_GRADING_DECLARATIONS[registryToolId], toolWorkQuestionRef.current, work),
    [blankRuleApplies, registryToolId],
  );
  const [blankToolKey, setBlankToolKey] = useState(null);
  const blankToolQuestionKey = `${registryToolId}|${generationKey}|${questionResetVersion}`;
  const handleToolWork = useCallback((work) => {
    if (!registryToolId) return;
    setBlankToolKey(toolWorkHoldsNothing(work) ? blankToolQuestionKey : null);
    /*
     * A SERVER-GRADED REGISTRY TOOL'S LIVE WORK IS ITS RAW RESPONSE.
     *
     * A registry tool reports the SAME work object its Check submits
     * (useReportToolWork), which is exactly the raw shape its Path Tool
     * Contract grades — so under server grading it is published as is, with
     * no local grading and no verdict. Before this, nothing was published for
     * a registry tool: a secure Test could not autosave a half-built graph, and
     * a reload lost it. Deduplicated by canonical value like every other
     * published response.
     */
    if (serverGrading) {
      // Only a host that keeps live tool work asks for it. Live Challenge also
      // grades on the server, and its round-end buzzer submits whatever it was
      // last given: half-built graphs reached the server as answers.
      if (serverGrading.publishToolWork !== true || !onResponseStateChangeRef.current) return;
      const signature = stableStringify(work ?? null);
      if (signature === lastPublishedResponseRef.current) return;
      lastPublishedResponseRef.current = signature;
      onResponseStateChangeRef.current?.(work ?? null);
      return;
    }
    const question = toolWorkQuestionRef.current;
    toolWorkSequenceRef.current += 1;
    const sequence = toolWorkSequenceRef.current;
    void gradeRegistryToolWork({ toolId: registryToolId, question, work }).then((result) => {
      if (sequence !== toolWorkSequenceRef.current || toolWorkQuestionRef.current !== question) return;
      if (!result?.toolResponse?.value) return;
      setAnswerState({
        isComplete: result.graded === true && result.isComplete === true,
        // Never a verdict: nothing reads correctness from a draft, and the
        // checkpoint schema refuses to carry one.
        isCorrect: false,
        responseKey: result.toolResponse.value,
        questionDetails: `${registryToolLabel} work in progress.`,
        parts: [],
        toolResponse: result.toolResponse,
      });
    });
  }, [registryToolId, registryToolLabel, serverGrading, toolWorkHoldsNothing, blankToolQuestionKey]);

  const handleMissingToolAction = async (type, payload = {}) => {
    // A hint revealed inside a tool is mathematical help, exactly like a hint
    // from the coach panel, so it has to reach the same support-usage record
    // that discounts mastery weight.
    if (type === 'HINT_USED') {
      setHintUsed(true);
      return;
    }
    // A press on a tool's own calculator (the Matrix Lab's [A]⁻¹·[B]) is a
    // calculator use, recorded exactly as opening the platform calculator is
    // (student pass 3, P2-12). Not help with the mathematics: it does not
    // touch isMathematicallyIndependent.
    if (type === 'CALCULATOR_USED') {
      markCalculatorOpened();
      return;
    }
    if (type !== 'ATTEMPT_SUBMITTED' || submitting || locked || pausedByAnotherTab) return;
    if (toolWorkHoldsNothing(payload?.response)) return;
    if (serverGrading) {
      // The registry tools already hand back the student's work in the shape
      // the contract grades. `payload.isCorrect` and `payload.score` are the
      // tool's own opinion and are not read here.
      setSubmitting(true);
      try {
        setFeedback(await submitToServer(payload?.response, { responseKey: JSON.stringify(payload?.response ?? {}) }));
      } finally {
        setSubmitting(false);
        // The work the student just submitted is current, not stale. Writing the
        // same values back keeps `toolDraftIsSuperseded` meaningful without
        // creating an attempt or touching a grade.
        stampToolDraftSubmission(draftKey);
      }
      return;
    }
    setSubmitting(true);
    try {
      /*
       * THE RECORDED VERDICT COMES FROM THE SHARED GRADER, NOT THE TOOL.
       *
       * The student's raw work is marked here by the same pure grader the
       * server runs (functions/shared/serverGrading), through the same
       * bounded bytes the server will read. Whatever the tool computed for
       * its own on-screen feedback is only a fallback for a tool mode that
       * is documented as not yet server-gradable. The structured work rides
       * with the attempt as `toolResponse`, so ingestion — or a deadline, or
       * a queue drained days later — reaches the identical verdict.
       */
      const sharedVerdict = await gradeRegistryToolWork({
        toolId: missingToolDefinition?.toolId,
        question: processedQuestion,
        work: payload?.response,
      });
      const toolResponse = sharedVerdict.toolResponse;
      /*
       * A MODE THE SERVER GRADES, BUT THIS WORK COULD NOT BE GRADED.
       *
       * The tool's question could not be computed ('invalid-question',
       * 'no-answer-key'), or the work is unreadable or oversize. The server
       * holds such a submission for teacher review instead of recording it,
       * so recording the tool's own fallback verdict here would spend an
       * attempt the gradebook never sees. Nothing is recorded; the work stays
       * in the tool's saved draft. Only a mode documented as graded on the
       * device (or a grader that could not load) uses the tool's verdict.
       */
      if (sharedVerdictWithholdsAttempt(sharedVerdict)) {
        setFeedback(UNCHECKABLE_WORK_FEEDBACK);
        return;
      }
      if (sharedVerdict.graded && Boolean(payload?.isCorrect) !== sharedVerdict.isCorrect) {
        // A tool whose own Check disagrees with its shared grader is a parity
        // defect worth seeing in development; the shared verdict stands.
        console.warn(`[grading-parity] ${missingToolDefinition?.toolId}: tool reported ${Boolean(payload?.isCorrect)}, shared grader ${sharedVerdict.isCorrect}.`);
      }
      if (sharedVerdict.graded) {
        const attemptInputs = attemptInputsFromGrading(sharedVerdict);
        const details = `${missingToolDefinition?.label || 'Math tool'} response submitted.`;
        const result = await onGrade?.(
          attemptInputs.isCorrect,
          details,
          attemptInputs.parts,
          attemptSupportUsage(),
          toolResponse?.value || JSON.stringify(payload?.response ?? {}),
          { partialCreditPercent: attemptInputs.partialCreditPercent, toolResponse },
        );
        // Not queued, so not submitted: no verdict in the tool's slot either.
        if (isSubmissionNotQueued(result)) {
          setFeedback(result);
          return;
        }
        if (!result?.blocked) clearDraftSaveProblemsForFamily(draftKey);
        const gradedFeedback = result || {
          isCorrect: attemptInputs.isCorrect,
          status: attemptInputs.isCorrect ? 'correct' : record.attemptCount + 1 >= resolvedMaximumAttempts ? 'expired' : 'attempted',
          attemptCount: record.attemptCount + 1,
          remainingAttempts: Math.max(0, resolvedMaximumAttempts - record.attemptCount - 1),
          expired: !attemptInputs.isCorrect && record.attemptCount + 1 >= resolvedMaximumAttempts,
          partialCredit: attemptInputs.partialCreditPercent || 0,
        };
        setFeedback(gradedFeedback);
        setGradedForDisplay({ feedback: gradedFeedback, grading: sharedVerdict, response: payload?.response ?? null });
        // The tool's verdict for this Check mounted when Check was pressed,
        // before the attempt was graded, so it is the latest slot (PQ-022).
        toolOutcomeSequenceRef.current += 1;
        setToolOutcomeOwner({ feedback: gradedFeedback, slot: toolOutcomeSlots.latest(), id: toolOutcomeSequenceRef.current });
        return;
      }
      // A mode graded on the device: only the parts this question asked, under
      // their names (toolSubmissionParts).
      const parts = toolSubmissionParts(payload?.metadata);
      const score = Number(payload?.score);
      const partialCreditPercent = Number.isFinite(score)
        ? Math.max(0, Math.min(100, Math.round((score <= 1 ? score * 100 : score))))
        : null;
      // Still carried as structured work, so the server stores exactly what
      // the student did even for a mode whose verdict stays on the device.
      const responseKey = toolResponse?.value || JSON.stringify(payload?.response ?? {});
      const details = `${missingToolDefinition?.label || 'Math tool'} response submitted.`;
      const result = await onGrade?.(
        Boolean(payload?.isCorrect),
        details,
        parts,
        attemptSupportUsage(),
        responseKey,
        { partialCreditPercent, toolResponse },
      );
      if (isSubmissionNotQueued(result)) {
        setFeedback(result);
        return;
      }
      if (!result?.blocked) clearDraftSaveProblemsForFamily(draftKey);
      const nextFeedback = result || {
        isCorrect: Boolean(payload?.isCorrect),
        status: payload?.isCorrect ? 'correct' : record.attemptCount + 1 >= resolvedMaximumAttempts ? 'expired' : 'attempted',
        attemptCount: record.attemptCount + 1,
        remainingAttempts: Math.max(0, resolvedMaximumAttempts - record.attemptCount - 1),
        expired: !payload?.isCorrect && record.attemptCount + 1 >= resolvedMaximumAttempts,
        partialCredit: partialCreditPercent || 0,
      };
      setFeedback(nextFeedback);
      // The tool's verdict for this Check mounted when Check was pressed,
      // before the attempt was graded, so it is the latest slot (PQ-022).
      toolOutcomeSequenceRef.current += 1;
      setToolOutcomeOwner({ feedback: nextFeedback, slot: toolOutcomeSlots.latest(), id: toolOutcomeSequenceRef.current });
    } finally {
      setSubmitting(false);
      stampToolDraftSubmission(draftKey);
    }
  };

  const handleModelingLabGrade = async (evaluation, serverResult = null) => {
    if (submitting || locked) return null;
    setSubmitting(true);
    try {
      // The lab was graded by the server (submitModelingLab). The attempt
      // queued here carries only a REFERENCE to that evaluation — the lab and
      // submission ids — and ingestion records it from the server-written
      // marker. Parts and partial credit come from the same shared mapping
      // the server applies, so the student sees what the gradebook keeps.
      const grading = gradeModelingLabEvaluation(evaluation);
      const attemptInputs = attemptInputsFromGrading(grading);
      const partialCreditPercent = Math.max(0, Math.min(100, Math.round(Number(evaluation?.compositeScore || 0) * 100)));
      const labId = processedQuestion?.labDefinition?.labId;
      const toolResponse = buildModelingLabResponse({ question: processedQuestion, labId, submissionId: serverResult?.submissionId });
      const result = await onGrade?.(
        attemptInputs.isCorrect,
        `Server-graded modeling lab · ${partialCreditPercent}% composite.`,
        attemptInputs.parts,
        attemptSupportUsage(),
        toolResponse.value || `lab:${labId}:${partialCreditPercent}`,
        { partialCreditPercent: attemptInputs.partialCreditPercent, toolResponse },
      );
      setFeedback(result || {
        isCorrect: Boolean(evaluation?.isMastered),
        status: evaluation?.isMastered ? 'correct' : record.attemptCount + 1 >= resolvedMaximumAttempts ? 'expired' : 'attempted',
        attemptCount: record.attemptCount + 1,
        remainingAttempts: Math.max(0, resolvedMaximumAttempts - record.attemptCount - 1),
        expired: !evaluation?.isMastered && record.attemptCount + 1 >= resolvedMaximumAttempts,
        partialCredit: partialCreditPercent,
      });
      return result;
    } finally {
      setSubmitting(false);
      // The lab's workspace is now its submitted work, not older than it.
      stampToolDraftSubmission(draftKey);
    }
  };

  // Each of the three below asks first, in the app's own dialog, which stays when the student leaves this question: answered
  // then, it would clear work they are no longer looking at. So each asks again whether this question's work is the one on the
  // page (My Math Path puts the next question in this same screen), and starting over whether it is still open.
  const draftOnPageRef = useRef(null);
  useEffect(() => { draftOnPageRef.current = draftKey; return () => { draftOnPageRef.current = null; }; }, [draftKey]);
  const mayStartOverRef = useRef(false);
  mayStartOverRef.current = !(locked || resettingQuestion || submitting || requesting);

  const handleRequestNewQuestion = async () => {
    if (!resolvedActivityPolicy?.allowReplacement || !onRequestNewQuestion || requesting) return;
    if (replacementWarning) {
      const proceed = await confirmAction({
        title: 'Start a new problem?',
        message: replacementWarning,
        confirmLabel: 'New problem',
      });
      if (!proceed) return;
      if (draftOnPageRef.current !== draftKey) return;
    }
    setRequesting(true);
    setReplacementNotice('');
    try {
      // Asked first: a request this device could not queue changed nothing,
      // so the question keeps its work and says so here, under the button
      // (pass 3, wave 7). The work used to be thrown away before asking.
      const result = await onRequestNewQuestion({ clearHistory: Boolean(dolMode), clearBest: Boolean(dolMode) });
      if (isReplacementNotQueued(result)) {
        setReplacementNotice(result.message);
        return;
      }
      // The new problem has its own draft key (the variant is part of it),
      // so clearing this one after the host's answer never touches it.
      removeQuestionDraftFamily(draftKey);
      // The stored entries are gone; drop the parsed copies too, or a
      // replacement that reuses this key could still be answered from the
      // previous variant's workspace.
      forgetToolDrafts(draftKey);
      setAnswerState(EMPTY_ANSWER_STATE);
      setFeedback(null);
      setLastSubmittedResponseKey('');
      setWorkflowSubmissionReview(null);
    } finally {
      setRequesting(false);
    }
  };

  /*
   * THE WAY BACK FROM A QUESTION THAT CANNOT OPEN ITS SAVED WORK.
   *
   * QuestionModuleBoundary calls this when the student chooses "Start this
   * question fresh". The question's drafts are set aside — a copy is kept on
   * this device, and the family is tombstoned so the server backup cannot
   * bring the same draft back elsewhere — and the module remounts clean.
   *
   * No confirmation and no lock check, unlike Reset: the work it sets aside is
   * already unusable, and a locked (closed) question still has to be viewable.
   * It never submits, never grades and never touches the attempt record.
   */
  const handleRecoverQuestionModule = async () => {
    // Asked first, as Reset is: the saved work is set aside (a copy is kept);
    // the tries and grade history are not touched.
    const proceed = await confirmAction({
      title: 'Start this question fresh?',
      message: 'Your saved work on this question is set aside, and a copy is kept for your teacher. Your recorded tries and grade history do not change.',
      confirmLabel: 'Start fresh',
    });
    if (!proceed) return;
    if (draftOnPageRef.current !== draftKey) return;
    quarantineQuestionDraftFamily(draftKey, { reason: 'question-module-error' });
    forgetToolDrafts(draftKey);
    setAnswerState(EMPTY_ANSWER_STATE);
    setFeedback(null);
    setWorkflowSubmissionReview(null);
    setBaseUndoController(null);
    setUndoController(null);
    setModuleRecovery((current) => ({ draftKey, count: (current.draftKey === draftKey ? current.count : 0) + 1 }));
    setFailedModule(null);
    setQuestionResetVersion((current) => current + 1);
  };

  const handleResetQuestion = async () => {
    if (locked || resettingQuestion || submitting || requesting) return;

    const proceed = await confirmAction({
      title: 'Start this question over?',
      message: 'This clears all work on this question and returns every tool to its starting state. Your tries and your grade stay as they are.',
      confirmLabel: START_OVER,
    });
    if (!proceed) return;
    if (draftOnPageRef.current !== draftKey || !mayStartOverRef.current) return;

    setResettingQuestion(true);
    try {
      // Reset every nested draft (Step Algebra, intercept workflows, registry
      // tools, etc.) through the normal persistence channel so an older server
      // backup cannot resurrect the work on a later session/device.
      resetQuestionDraftFamily(draftKey);
      forgetToolDrafts(draftKey);

      // The attempt record is intentionally untouched. Reset means "start the
      // current workspace over", never "erase an attempt".
      setAnswerState(EMPTY_ANSWER_STATE);
      setFeedback(null);
      // A fresh start shows no "Your last try" (HELP-8).
      setPreviousMiss(null);
      lastMissShownRef.current = null;
      setLastSubmittedResponseKey(record.lastResponseKey || '');
      setWorkflowSubmissionReview(null);
      setWorkflowGuidanceState(null);
      setUnchangedConfirmOpen(false);
      setCalculatorOpen(false);
      setReferenceSheetOpen(false);

      // Drop stale Undo owners before remounting the response module. The new
      // tool registers its own fresh controller after it mounts.
      setBaseUndoController(null);
      setUndoController(null);
      setQuestionResetVersion((current) => current + 1);
    } finally {
      setResettingQuestion(false);
    }
  };

  const openScratchpad = async () => {
    if (scratchpadLoading) return;
    setScratchpadLoading(true);
    try {
      // My Math Path and Corrections keep no pages of their own: what was saved
      // here for this question is what opens again. The draft key names it: the
      // same question dealt again is another one, with a clean page.
      const saved = await onLoadScratchpad?.()
        || (scratchpadSavedForRef.current === draftKey ? { pages: scratchpadPages } : null);
      setScratchpadDataUrl(saved?.dataUrl || '');
      // A record saved before pages existed carries only dataUrl, and the
      // overlay falls back to it. Nothing already saved needs migrating.
      setScratchpadPages(Array.isArray(saved?.pages) && saved.pages.length ? saved.pages : null);
      setScratchpadOpen(true);
      // Graph paper is a support only for a student entitled to it; opening the
      // scratchpad is their use of it.
      if (supportPresentation.graphPaper) reportSupportEvidence('graph-paper', 'used');
    } finally {
      setScratchpadLoading(false);
    }
  };

  const saveScratchpad = async (pages, metadata) => {
    if (locked) return;
    const list = Array.isArray(pages) ? pages : [pages].filter(Boolean);
    await onSaveScratchpad?.(list, metadata);
    // Work on the scratchpad is work the teacher can open.
    if (list.length) attemptSignals.noteToolWork();
    scratchpadSavedForRef.current = draftKey;
    setScratchpadPages(list);
    setScratchpadDataUrl(list[0] || '');
  };

  // WHO MAY CHECK THEIR OWN GRAPH, DECIDED HERE AND NOT IN THE CONTENT.
  //
  // Checking a plotted point against the function is mathematical help, so it
  // follows the same permission as a hint: available while practising, absent
  // on a DOL. Deciding it from the section policy rather than from a question
  // field means an author cannot switch it on for an exit ticket, and a bank
  // question carried into a DOL loses it automatically. The same three gates as
  // the hint ladder (hintControlAllowed below): no server-graded host, and an
  // activity role the platform recognises — an unknown role fails closed.
  const selfCheckAllowed = resolvedActivityPolicy?.hintsAllowed !== false && !serverGrading && ladderRoleKnown && !locked;
  // The same permission, handed to every registry tool through
  // ToolRuntimeContext: their hint panels (and any other hint affordance) are
  // absent where the activity withholds help, not merely recorded.
  const toolHintsAllowed = resolvedActivityPolicy?.hintsAllowed !== false;
  // Which of π, e and logₐ this item's keypads offer: the ones its math uses
  // (TL23, keypadConstants.js) — only where help is allowed and outcomes are
  // shown. An assessment item keeps every key: its keypad says nothing about
  // the form of the answer.
  const keypadConstants = useMemo(
    () => (toolHintsAllowed && showOutcomeFeedback ? keypadConstantsFor(processedQuestion) : null),
    [toolHintsAllowed, showOutcomeFeedback, processedQuestion],
  );
  // A hint revealed anywhere — a tool's panel, the Work View Help drawer, the
  // solver's "Need a strategic hint?" — is recorded the same way.
  const recordHintUse = () => setHintUsed(true);

  /*
   * THE PLATFORM HINT CONTROL (questionHints.js, HintPanel.jsx). Every
   * question type, multi-answer included: authored hints, then the question
   * family's hints with this problem's numbers, then a generic one. Withheld
   * wherever the activity withholds help (DOL, quiz, test) and on a
   * server-graded host, which owns its own support; gone once the question
   * closes. Each reveal is recorded as hint use, so the next attempt is not
   * counted as independent.
   */
  const hintControlAllowed = toolHintsAllowed && !serverGrading && ladderRoleKnown;
  /*
   * A PRESS BEFORE THE TOOL'S RUNGS ARRIVE (hint-ladder timing). A registry
   * tool loads after the question, and until it has mounted with this question
   * (ToolRungsReadySignal) the ladder of an item with no hints of its own was
   * only the fallbacks: a press in the first second or so opened the generic
   * first rung, where a press a second later opened the tool's. Meanwhile a
   * press counts at once, as every press does (the count, hintUsed, the cost),
   * but a fallback it opens is pending (hintLadderView): the panel says the
   * hint is loading, and once the tool's rungs are here it is the rung they
   * give, kept as read from then on (the effect below). Until then no rung the
   * channel holds is this question's tool's, so none is read. A tool that
   * failed to load has no rungs to wait for.
   */
  const toolRungsPending = Boolean(missingToolDefinition) && hintControlAllowed && !moduleFailed && toolRungsReadyFor !== processedQuestion;
  const questionHints = useMemo(
    () => (hintControlAllowed ? buildQuestionHints(processedQuestion, { toolHints: toolRungsPending ? [] : toolHints }) : []),
    [hintControlAllowed, processedQuestion, toolHints, toolRungsPending],
  );
  const hintLadder = hintLadderView({ ladder: questionHints, revealedTexts: revealedHintTexts, revealedCount: hintsRevealed, toolRungsPending });
  useEffect(() => {
    if (toolRungsPending || !toolRungsAwaited.current) return;
    toolRungsAwaited.current = false;
    setRevealedHintTexts(hintLadder.hints.slice(0, hintLadder.revealed));
  }, [toolRungsPending]);
  const hintState = hintRelease({ hints: hintLadder.hints, revealed: hintLadder.revealed, attemptCount: record.attemptCount, hintsAllowed: hintControlAllowed, closed: locked });
  // Where the platform carries the ladder, a registry tool hands its rungs to
  // it instead of showing a second ladder (ToolShell HintPanel).
  const toolHintPublisher = hintControlAllowed ? toolHintChannel.publish : null;
  /*
   * THE WORKED EXAMPLE (WE-A; examplePlayer.js). The section's role decides:
   * never on a DOL, quiz or test, whatever role the question runs under (a
   * DOL practised after its due date is still a DOL); on request everywhere
   * else hints are allowed; and on Classwork it also opens by itself before
   * the first question on a new skill. Where it is not offered it is not
   * built, so nothing of it can reach the page.
   */
  const workedExampleContext = useMemo(() => {
    if (!Array.isArray(lessonQuestions)) return null;
    const given = typeof lessonGiven === 'string'
      ? lessonGiven.split(',').filter(Boolean).map(Number)
      : lessonQuestions.map((_, index) => index);
    // The section's OWN role, never the role the question runs under: a DOL
    // practised after its due date is still a DOL.
    const roleOf = (candidate) => (isActivityRole(candidate?.activityRole) ? String(candidate.activityRole).trim().toLowerCase() : null);
    return lessonExampleContext({
      questions: given.map((index) => lessonQuestions[index]),
      index: given.indexOf(lessonQuestions.indexOf(question)),
      sectionRole: roleOf(question),
      roleOf,
      lessonSupports,
      assignmentQuestions: lessonQuestions,
    });
  }, [lessonQuestions, lessonGiven, lessonSupports, question]);
  /*
   * THE REFERENCE CARDS (WE-H; referenceCardRule.js): the lesson's cards, pinned
   * above the work on a Classwork or Practice section, by the section's OWN
   * role (a DOL practised after its due date is still a DOL) and the role it
   * runs under, wherever the hint control is allowed. Never on a DOL, quiz or
   * test. Where none is pinned nothing of the card is loaded or drawn.
   */
  const pinnedCards = useMemo(() => pinnedReferenceCards({
    lessonSupports,
    sectionRole: isActivityRole(question?.activityRole) ? question.activityRole : null,
    sectionId: question?.sectionId ?? null,
    activityRole: resolvedActivityPolicy?.role,
    hintsAllowed: hintControlAllowed,
  }), [lessonSupports, question?.activityRole, question?.sectionId, resolvedActivityPolicy?.role, hintControlAllowed]);
  const exampleRule = exampleSectionRule({
    sectionRole: workedExampleContext?.sectionRole,
    activityRole: resolvedActivityPolicy?.role,
    hintsAllowed: hintControlAllowed,
  });
  /*
   * A STEP ALGEBRA EXAMPLE IS PLAYED WHEN IT IS WANTED, NOT ON EVERY ARRIVAL.
   * Played, its every move runs on the engine: about 200 parses and a third of
   * a second at 4x CPU, in the render that puts the question on screen
   * (studentRuntimePerformance.mjs; docs/plans/2026-12-19-step-algebra-parse-
   * count.md). Unplayed (examplePlayer.js `playStepAlgebra`), the example is
   * there or not exactly as the played one is, so "Try a similar one" is
   * offered just as before; what is shown is always the played example. It is
   * played in the render that needs it:
   *   - where it may open by itself here (every condition of
   *     exampleOpensByItself but its own fade holds): on arrival, exactly as
   *     before, so the pop-up and the question still arrive together;
   *   - when the student opens it (the press's render plays it);
   *   - once the question is closed (Practise one like this avoids its problem);
   *   - and from then on for this question.
   */
  const exampleMayOpenByItself = exampleOpensByItself({
    rule: exampleRule,
    newSkill: workedExampleContext?.newSkill === true,
    fadeTurn: workedExampleContext?.fadeTurn === true,
    example: EXAMPLE_THAT_HANDS_OVER,
    alreadyUsed: restoredSupport.workedExampleUsed || workedExampleUsed,
    alreadyShown: restoredSupport.workedExampleShown || workedExampleShown,
    attemptCount: record.attemptCount,
    totalAttempts: record.totalAttempts,
    locked,
  });
  const playStepAlgebraExample = similarOpen || locked || exampleMayOpenByItself || exampleReplayFor === processedQuestion;
  const similarExample = useMemo(
    () => (exampleRule.offered ? workedExampleFor(processedQuestion, {
      seed: Number(record.variantIndex) || 0,
      lessonSupports: workedExampleContext?.lessonSupports,
      sectionRole: workedExampleContext?.sectionRole,
      assignmentProblems: workedExampleContext?.assignmentProblems,
      coveringExample: workedExampleContext?.coveringExample,
      subSkills: exampleRule.subSkills,
      playStepAlgebra: playStepAlgebraExample,
    }) : null),
    [exampleRule.offered, exampleRule.subSkills, processedQuestion, record.variantIndex, workedExampleContext, playStepAlgebraExample],
  );
  // SPOT THE MISTAKE (WE-F): after an example, wherever the section shows one
  // (so never on a DOL, quiz or test), built from this question's own common
  // error and held to the same guard as the example (spotTheMistake.js). Its
  // wrong choices come from the other questions' common errors on the same
  // assignment: the questions the example context reads too.
  const spotTheMistake = useMemo(
    () => (exampleRule.spotTheMistake && similarExample ? spotTheMistakeFor(processedQuestion, { seed: Number(record.variantIndex) || 0, assignmentQuestions: lessonQuestions }) : null),
    [exampleRule.spotTheMistake, similarExample, processedQuestion, record.variantIndex, lessonQuestions],
  );
  const askTeacher = typeof onAskTeacher === 'function' && !locked && !serverGrading
    ? { ...askTeacherContext, requested: Boolean(helpRequested), onToggle: () => onAskTeacher(!helpRequested) }
    : null;
  const helpControlAvailable = Boolean((hintState.allowed || askTeacher) && !locked);
  const handRaised = Boolean(askTeacher?.requested);
  // A raised hand comes down when this question can no longer be worked on —
  // closed, or locked by the DOL timer, a section the teacher closed or the
  // Warm-Up window — because Ask and Cancel go with it (PR #462 review M4).
  useEffect(() => {
    if (locked && helpRequested && typeof onAskTeacher === 'function') onAskTeacher(false);
  }, [locked, helpRequested, onAskTeacher]);
  const hintPanelRef = useRef(null);
  // What a press asked the panel for ('hint', 'example' or 'diagnosis'), with
  // the moment it asked (a deferred-focus ticket): focus goes there once it is
  // drawn. A press made in a panel stays in that panel: Work View's Help
  // drawer draws one of its own beside the one in the work.
  const hintFocusRequestRef = useRef(null);
  const requestHintFocus = (asked, from) => {
    const scope = from?.currentTarget?.closest?.('[data-hint-panel]') || null;
    hintFocusRequestRef.current = { asked, scope, ticket: focusAuthority.ticket({ since: 'now', channel: 'hint' }) };
  };
  // Where the panel opens (FB10): 'results' from an offer under a miss, 'top'
  // from the one-try notice. Anything else leaves it where it is — the panel's
  // own buttons hand their click event over, and must not move the panel.
  const placeHintPanel = (place) => {
    const requested = requestedHintPanelPlace(place);
    if (requested) setHintPanelPlace(requested);
  };
  const revealNextHint = (place) => {
    if (!hintState.canRevealNext || !hintLadder.next) return;
    requestHintFocus('hint', place);
    const next = hintLadder.next;
    // A fallback opened while the tool's rungs are on their way is read when
    // they arrive (above); every other rung is kept as read now.
    if (toolRungsPending && next.source === 'generic') toolRungsAwaited.current = true;
    else setRevealedHintTexts(() => [...hintLadder.hints.slice(0, hintLadder.revealed), next]);
    setHintsRevealed((count) => count + 1);
    recordHintUse();
    placeHintPanel(place);
    setHintPanelOpen(true);
  };
  // Offered from the Hint panel, and after a miss beside "Show a hint" (HELP-9).
  // The example plays in a pop-up of its own (ExampleDialog.jsx), which takes
  // focus: the panel and the page under it stay as they are.
  const openSimilarExample = () => {
    if (!similarExample) return;
    setExampleOpenedByItself(false);
    setExampleReplayFor(processedQuestion);
    setSimilarOpen(true);
    setWorkedExampleUsed(true);
  };
  // CLASSWORK OPENS IT BEFORE THE FIRST QUESTION ON A NEW SKILL, once: a
  // question the student has been shown or has opened an example on, tried or
  // closed never opens one again (exampleOpensByItself). Nobody asked for
  // this one, so it is recorded apart (workedExampleShown) and the attempt
  // that follows stays independent: only an example the student asks for, or
  // opens again, is workedExampleUsed. It opens as a pop-up over the question
  // (owner decision 2026-12-02): the page under it holds the question alone.
  // Its close button is "Skip to my question"; that, "Your turn" and Escape
  // all bring focus to the student's own work.
  const [exampleOpenedByItself, setExampleOpenedByItself] = useState(false);
  const [exampleAnnouncement, setExampleAnnouncement] = useState('');
  const exampleOpensNow = exampleOpensByItself({
    rule: exampleRule,
    newSkill: workedExampleContext?.newSkill === true,
    fadeTurn: workedExampleContext?.fadeTurn === true,
    example: similarExample,
    alreadyUsed: restoredSupport.workedExampleUsed || workedExampleUsed,
    alreadyShown: restoredSupport.workedExampleShown || workedExampleShown,
    attemptCount: record.attemptCount,
    totalAttempts: record.totalAttempts,
    locked,
  });
  useEffect(() => {
    if (!exampleOpensNow) return;
    setExampleOpenedByItself(true);
    setExampleReplayFor(processedQuestion);
    setSimilarOpen(true);
    setWorkedExampleShown(true);
    setExampleAnnouncement(EXAMPLE_OPENED_ANNOUNCEMENT);
  }, [exampleOpensNow]);
  // The second Classwork question on a skill is shown a FADED example: its
  // first moves only, the rest left to the student (fadedExample). One the
  // student asks for is always the whole example.
  const shownExample = useMemo(
    () => (exampleOpenedByItself && workedExampleContext?.fadeTurn === true ? fadedExample(similarExample) : similarExample),
    [exampleOpenedByItself, similarExample, workedExampleContext],
  );
  // "Your turn": the example folds away and the cursor goes to the student's
  // own work, or failing that somewhere they can act (yourTurnFocus.js). The
  // panel closes with it unless it holds a hint they have read.
  const exampleYourTurn = () => {
    setSimilarOpen(false);
    if (!hintLadder.revealed && !missRung?.shown) setHintPanelOpen(false);
    const ticket = focusAuthority.ticket({ since: 'now', channel: 'hint' });
    window.requestAnimationFrame(() => {
      if (focusAuthority.isLive(ticket)) focusAfterYourTurn(questionEngineRef.current);
    });
  };
  // If the player's chunk cannot be fetched (a tab left open across a
  // release, a school network), only the player is replaced, by the whole
  // example as a list: the question stays (QuestionSupplementBoundary).
  const exampleFailure = { context: failureContext, draftKey, resetKey: supplementResetKey };
  // The diagnosis rung, read on request: recorded exactly like a hint.
  const showMissDiagnosis = (from) => {
    if (!missRung || locked) return;
    requestHintFocus('diagnosis', from);
    setMissRung((current) => (current ? { ...current, shown: true } : current));
    setMissRungReads((count) => count + 1);
    recordHintUse();
    setHintPanelOpen(true);
  };
  useEffect(() => {
    if (!hintPanelOpen) return undefined;
    const panel = hintPanelRef.current;
    // Focus goes to what the press asked for: the button pressed is usually
    // gone by now, and focus with it (hintPanelFocusTarget). Not after the
    // student has pressed, tapped or typed anything else, or moved focus. A
    // rung still loading holds it on the panel until the hint is here.
    const request = hintFocusRequestRef.current;
    hintFocusRequestRef.current = null;
    if (request && focusAuthority.isLive(request.ticket)) {
      const target = hintPanelFocusTarget(request.scope?.isConnected ? request.scope : panel, { asked: request.asked });
      target?.focus?.({ preventScroll: true });
      if (target && request.asked === 'hint' && !target.matches?.('li[data-hint-source]')) {
        hintFocusRequestRef.current = { ...request, ticket: focusAuthority.ticket({ since: 'now', channel: 'hint' }) };
      }
    }
    // Under a miss the page moves only as far as the newest hint needs (or
    // "What might have gone wrong", just asked for); a rung that was loading is
    // that hint again once it is here. And again while the page settles around
    // it: a staged step in Work View can flow a frame or two after the panel
    // takes its room, and move the hint out of the view.
    return keepHintPanelInView(panel, { place: hintPanelPlace, similarOpen, asked: request?.asked, behavior: scrollMotion() });
  }, [hintPanelOpen, hintPanelPlace, hintsRevealed, similarOpen, toolRungsPending, missRungReads, focusAuthority]);
  const supportedTextReadAloud = readAloudOffered || (languageTools.tools.includes('read-aloud') && readAloudReady)
    ? { language: 'en' }
    : null;
  const supportedTextTranslation = languageTools.tools.includes('translate') && languageTools.language
    ? { language: languageTools.language }
    : null;
  const reportSupportedTextUse = (supportId, eventType, details = null) => reportSupportEvidence(supportId, eventType, details);
  const [noBuiltInCards, setNoBuiltInCards] = useState(false);
  const referenceCards = pinnedCards.length ? (
    <div className="mathmaster-top-panel-row" data-reference-cards-row="">
      <Suspense fallback={null}>
        <QuestionSupplementBoundary stage="reference-cards" context={failureContext} draftKey={draftKey} resetKey={supplementResetKey}>
          <ReferenceCards
            MathText={MathText}
            SupportedTextActions={SupportedTextActions}
            cards={pinnedCards}
            readAloud={supportedTextReadAloud}
            translation={supportedTextTranslation}
            onSupportEvidence={reportSupportedTextUse}
            onShown={() => setReferenceCardShown(true)}
            onNone={() => setNoBuiltInCards(true)}
          />
        </QuestionSupplementBoundary>
      </Suspense>
    </div>
  ) : null;
  const hintPanel = helpControlAvailable ? (
    <HintPanel
      hints={hintLadder.hints}
      revealed={hintLadder.revealed}
      release={hintState}
      onReveal={revealNextHint}
      similar={shownExample}
      similarOpen={similarOpen}
      onOpenSimilar={openSimilarExample}
      askTeacher={askTeacher}
      readAloud={supportedTextReadAloud}
      translation={supportedTextTranslation}
      onSupportEvidence={reportSupportedTextUse}
      costNote={hintCostNote}
      diagnosis={missRung && !locked ? { shown: missRung.shown ? missRung.hint : null, onShow: showMissDiagnosis } : null}
      rungsPending={toolRungsPending}
    />
  ) : null;
  // The step-algebra solvers carry their own strategic hint: the same
  // permission, and opening it is reported like any other hint.
  const stepAlgebraHintProps = {
    hintsAllowed: toolHintsAllowed,
    onHintUsed: recordHintUse,
    hintCostNote,
  };
  // The algebra solvers are mounted here directly, not through the registry,
  // but the relation solver embeds a registry tool — its "graph your solution
  // and write it in interval notation" stage is IntervalNumberLine — which
  // reads its policy from ToolRuntimeContext. Without a provider it ran on the
  // context's defaults (verdicts and hints on) on a DOL, quiz or test. The
  // stage's key is the student's own solved relation, which the solver holds
  // under server grading too, so — unlike a registry tool — it follows
  // showOutcomeFeedback alone.
  const withSolverRuntime = (node) => (
    <ToolRuntimeProvider
      hintCost={hintCostSentence(hintCostNote)}
      showImmediateFeedback={showOutcomeFeedback}
      hintsAllowed={toolHintsAllowed}
      onHintUsed={recordHintUse}
      publishHints={toolHintPublisher}
      questionTerminal={locked}
      submitLabel={hostSubmitLabel}
      verdictsWithheld={!showOutcomeFeedback}
      teacherView={teacherPolicyView}
    >
      {node}
    </ToolRuntimeProvider>
  );

  const graphModuleProps = {
    selfCheckAllowed,
    // Reported exactly like a revealed hint, which is what discounts the
    // mastery weight through isMathematicallyIndependent.
    onSelfCheck: () => setHintUsed(true),
    // ...and it says what that costs, in the words every hint offer uses.
    hintCostNote,
    // The point check may name wrong points only where outcomes are shown at
    // once; on a DOL, quiz or test the submission is the check.
    revealPointCorrectness: showOutcomeFeedback,
    // ...and there "Connect my points" is offered only with the keyboard-access
    // support, which the workspace reports as provided when it shows
    // (platform/graph/connectPointsPolicy.js).
    keyboardAccess: supportPresentation.keyboardAccess === true,
    onSupportEvidence: reportToolEvidence,
  };

  const commonModuleProps = {
    question: presentationQuestion,
    onStateChange: reportAnswerState,
    onUndoStateChange: registerUndo,
    workspaceMode: solverWorkspaceMode,
    onWorkspaceModeChange: setSolverWorkspaceMode,
    feedback: showOutcomeFeedback ? feedback : null,
    draftKey,
    disabled: locked || scaffoldRequired || contextScaffoldRequired || submitting,
  };

  /*
   * FEEDBACK THAT TEACHES (attemptFeedbackPlan.js). One gate decides whether
   * anything beyond right/wrong may be shown for this item: outcome feedback
   * open, not a server-graded host, and — on a DOL, quiz or test — the item
   * closed AND the assignment's feedback released by the teacher. Inside it:
   * a specific message for the miss (authored, else the display-only
   * diagnosis), a hint offered from the second miss, and the worked solution
   * once the question closes. "Closed" is the question closing, never a
   * section lock; a role nobody recognises gets none of it.
   */
  const isToolQuestion = Boolean(missingToolDefinition);
  const feedbackOpen = feedbackOpenForItem({
    showOutcomeFeedback,
    immediateFeedback: resolvedActivityPolicy?.feedback === 'immediate',
    closed: isCorrect || isExpired,
    assessmentReleased: assessmentReviewReleased === true,
    serverGraded,
    roleKnown: ladderRoleKnown,
  });
  const reviewAvailable = useMemo(
    () => closedQuestionHasReview({ question: processedQuestion, isToolQuestion, legacyContent: legacySolutionReviewContent }),
    [processedQuestion, isToolQuestion],
  );
  const familyAssignmentId = stableFamilyContext?.assignmentId ?? parseFamilyGenerationKey(generationKey).assignmentId;
  const familyStorageIndex = Number.isInteger(stableFamilyContext?.storageIndex) ? stableFamilyContext.storageIndex : parseFamilyGenerationKey(generationKey).storageIndex;
  const missDetail = useMemo(() => {
    if (!feedback || feedback.isCorrect || feedback.blocked || !feedbackOpen) return null;
    if (!gradedForDisplay || gradedForDisplay.feedback !== feedback) return null;
    const familyValues = displayFamilyValues({
      template: runtimeQuestion,
      delivered: processedQuestion,
      assignmentId: familyAssignmentId,
      storageIndex: familyStorageIndex,
    });
    // While attempts are left, a generic message names no move that yields
    // the answer (genericMissChecks.js).
    const diagnosis = diagnoseMiss({ question: processedQuestion, grading: gradedForDisplay.grading, response: gradedForDisplay.response, familyValues, attemptsLeft: !isExpired });
    return missFeedback({ question: processedQuestion, attemptNumber: Number(feedback.attemptCount) || record.attemptCount, diagnosis, parts: gradedForDisplay.grading?.parts });
  }, [feedback, feedbackOpen, gradedForDisplay, runtimeQuestion, processedQuestion, familyAssignmentId, familyStorageIndex, record.attemptCount, isExpired]);
  // A right line that still carries a common factor (GR29): said under
  // "Correct!", where outcome feedback is open.
  const correctNote = useMemo(() => {
    if (!feedback?.isCorrect || feedback.blocked || !feedbackOpen) return '';
    if (!gradedForDisplay || gradedForDisplay.feedback !== feedback) return '';
    return standardFormMultipleNote({ question: processedQuestion, parts: gradedForDisplay.grading?.parts });
  }, [feedback, feedbackOpen, gradedForDisplay, processedQuestion]);
  // An attempt made after a specific miss message was shown is feedback-
  // assisted, not independent (PR #462 review M6c).
  useEffect(() => {
    if (missDetail?.message) setFeedbackAssisted(true);
  }, [missDetail]);

  // "WHAT MIGHT HAVE GONE WRONG?" (HELP-2, D2). The diagnosis the box holds
  // back while the question is open — the generic checks run as if it had
  // closed — offered as a rung of the hint ladder: only where hints are
  // allowed (never a DOL, quiz or test, nor a server-graded host), only while
  // outcome feedback for this item is open, only on request, and never when
  // the box already says it (questionHints.js diagnosisHint).
  const missRungOffer = useMemo(() => {
    if (!hintControlAllowed || locked || !feedbackOpen) return null;
    if (!feedback || feedback.isCorrect || feedback.blocked) return null;
    if (!gradedForDisplay || gradedForDisplay.feedback !== feedback) return null;
    const familyValues = displayFamilyValues({
      template: runtimeQuestion,
      delivered: processedQuestion,
      assignmentId: familyAssignmentId,
      storageIndex: familyStorageIndex,
    });
    const diagnosis = diagnoseMiss({ question: processedQuestion, grading: gradedForDisplay.grading, response: gradedForDisplay.response, familyValues, attemptsLeft: false });
    return diagnosisHint({ question: processedQuestion, diagnosis, alreadyShown: missDetail?.message || '' });
  }, [hintControlAllowed, locked, feedbackOpen, feedback, gradedForDisplay, runtimeQuestion, processedQuestion, familyAssignmentId, familyStorageIndex, missDetail]);
  const missRungAttempt = feedback ? (Number(feedback.attemptCount) || record.attemptCount) : null;
  useEffect(() => {
    // Editing clears `feedback`; the rung stays until the next submit.
    if (!feedback) return;
    setMissRung((current) => {
      if (!missRungOffer) return null;
      if (current && current.attempt === missRungAttempt && current.hint.text === missRungOffer.text) return current;
      return { attempt: missRungAttempt, hint: missRungOffer, shown: false };
    });
  }, [feedback, missRungOffer, missRungAttempt]);

  // THE ATTEMPT OUTCOME, WORDED ONCE. The box below the question and a
  // registry tool's result area show exactly the same words. A closed
  // question points at a worked solution only when there is one.
  const attemptOutcomeText = feedback
    ? (feedback.message || (feedback.isCorrect
      ? 'Correct! This question is complete.'
      : isExpired
        ? closedAttemptText({ maximumAttempts: resolvedMaximumAttempts, reviewAvailable: reviewAvailable && feedbackOpen, allowReplacement: Boolean(resolvedActivityPolicy?.allowReplacement) })
        : missOutcomeText(remainingAttempts)))
    : '';
  const attemptOutcomeFocus = feedback && !feedback.isCorrect && !isComposed && Array.isArray(feedback.incorrectParts) && feedback.incorrectParts.length > 0
    ? focusOnText(feedback.incorrectParts)
    : '';
  const attemptOutcomeSpecific = missDetail?.message || '';
  // A miss leads with its own message, ahead of the generic outcome sentence.
  const missSpecificFirst = Boolean(feedback && !feedback.isCorrect && !feedback.blocked && attemptOutcomeSpecific);
  // THE HELP THE STUDENT HAS SEEN, for the Language tools' Vocabulary (AX43):
  // the hints they opened (never the rungs still waiting), "What might have
  // gone wrong" once asked for, and the outcome words where the screen shows
  // them — the box below the question, or "Your last try" once they edit.
  // Where hints or feedback are withheld (a DOL, quiz or test) there is nothing.
  const seenHelp = seenHelpText({
    hints: hintLadder.hints,
    revealed: hintLadder.revealed,
    diagnosis: missRung?.shown ? missRung.hint : '',
    feedback: feedback && !feedback.blocked && showOutcomeFeedback
      ? [attemptOutcomeText, attemptOutcomeSpecific]
      : (!feedback && previousMiss && !locked && showOutcomeFeedback ? [previousMiss.text, previousMiss.specific] : []),
  });
  // WHERE A TOOL'S ATTEMPT OUTCOME IS SHOWN (PQ-022). In the tool's result
  // area, beside its own verdict, when the tool showed one for this attempt and
  // the box below would have shown the outcome at all: outcome feedback
  // allowed (never on a DOL, quiz or test before release), the attempt not
  // blocked, and the question still open — a correct or final attempt locks
  // the tool, inert, so the box below announces it as before. Otherwise in the
  // box. Never both, so it is announced once (PQ-017).
  const toolOutcomeSlot = toolOutcomeOwner && toolOutcomeOwner.feedback === feedback ? toolOutcomeOwner.slot : null;
  const outcomeInTool = Boolean(
    missingToolDefinition && toolOutcomeSlot !== null
      && feedback && !feedback.blocked && showOutcomeFeedback && !locked,
  );
  // A hint offered after a miss, wherever the outcome is shown (HELP-7).
  const attemptHintOffered = Boolean(feedback && !feedback.isCorrect && !feedback.blocked
    && hintOfferedAfterMiss({ attemptNumber: Number(feedback.attemptCount) || record.attemptCount, hintsAvailable: hintState.canRevealNext, open: !locked }));
  // "See a similar problem worked" beside it after a miss (HELP-9): the worked
  // sibling the Hint panel offers, while the question is open.
  const similarOffered = Boolean(similarExample && !similarOpen && !locked);
  const attemptSimilarOffered = Boolean(similarOffered && feedback && feedback.isCorrect === false && !feedback.blocked);
  // The first hint is not offered in words under an untouched question any
  // more (D5, withdrawn 2026-12-02): the work bar's Hint button is the offer,
  // and the sentence with a second "Show a hint" was one more thing to read.
  // With the words, what the box offers beside them (student pass 3, HELP-7):
  // Read aloud and Translate for the student entitled to them, and the hint.
  const toolAttemptOutcome = outcomeInTool ? {
    id: toolOutcomeOwner.id,
    slot: toolOutcomeSlot,
    text: attemptOutcomeText,
    detail: attemptOutcomeSpecific,
    // Apart from the detail so a tool that already names what to revisit (a
    // sort that marks its wrong cards) can leave the "Focus on" line out.
    focus: attemptOutcomeFocus,
    tone: feedback.isCorrect ? 'correct' : 'incorrect',
    readAloud: supportedTextReadAloud,
    translation: supportedTextTranslation,
    onEvidence: reportSupportedTextUse,
    // The hint opens under the tool, where the miss was read (FB10).
    onShowHint: attemptHintOffered ? () => revealNextHint('results') : null,
    onShowSimilar: attemptSimilarOffered ? () => openSimilarExample('results') : null,
    // The host's own sentence (Recovery's in a Recovery runner), HELP-17.
    hintCost: hintCostSentence(hintCostNote),
  } : null;

  // The words of the miss box as shown, kept for "Your last try" (HELP-8).
  const missShownNow = Boolean(feedback && feedback.isCorrect === false && !feedback.blocked && showOutcomeFeedback && !isExpired && !outcomeInTool);
  const missShownAttempt = missShownNow ? (Number(feedback.attemptCount) || record.attemptCount) : null;
  useEffect(() => {
    if (!missShownNow) return;
    lastMissShownRef.current = { attempt: missShownAttempt, text: attemptOutcomeText, specific: attemptOutcomeSpecific, focus: attemptOutcomeFocus };
  }, [missShownNow, missShownAttempt, attemptOutcomeText, attemptOutcomeSpecific, attemptOutcomeFocus]);

  // ONCE PER SUBMIT THE RESULT IS BROUGHT INTO VIEW (RUN-1). `feedback` is set
  // only by a submit, so this never fires when a question opens; a tool that
  // shows the outcome in its own result area brings that into view itself
  // (ToolShell AttemptOutcome).
  const resultToReveal = feedback && !outcomeInTool ? feedback : null;
  useEffect(() => {
    if (!resultToReveal || typeof window === 'undefined') return undefined;
    const frame = window.requestAnimationFrame(() => {
      revealAttemptResult(attemptResultsRef.current, { reducedMotion: prefersReducedMotion() });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [resultToReveal]);

  const renderModule = () => {
    if (!processedQuestion) return null;
    // A composed question is defined by its workflow, not by its type name, and
    // that beats every other route including the tool registry: a
    // relationMapping question that composes stages is a composition, while the
    // same type without one is still the standalone tool. A recipe expands into
    // a workflow, so `recipe: { ask: [...] }` and a hand-written workflow reach
    // the same runtime.
    if (isComposed) {
      return (
        // A composed question's steps are the same tools the registry mounts —
        // the mapping-diagram stage is RelationMapping, the number-line stage
        // IntervalNumberLine — and the same graph workspace, so they answer to
        // the same policy. Without this provider they read the context's
        // defaults, verdicts on and hints on: "Correct" / "Not yet" and a hint
        // panel on a mapping step of a DOL, before the question was submitted.
        // They get exactly what a standalone registry tool gets below.
        <ToolRuntimeProvider
          hintCost={hintCostSentence(hintCostNote)}
          showImmediateFeedback={showOutcomeFeedback && !serverGrading}
          hintsAllowed={toolHintsAllowed}
          onHintUsed={recordHintUse}
          publishHints={toolHintPublisher}
          questionTerminal={locked}
          submitLabel={hostSubmitLabel}
          verdictsWithheld={!showOutcomeFeedback}
          teacherView={teacherPolicyView}
        >
          <WorkflowRunner
            question={presentationQuestion}
            onStateChange={commonModuleProps.onStateChange}
            onProgressChange={(progress) => setWorkflowGuidanceState({
              ...progress,
              questionKey: workflowGuidanceQuestionKey,
            })}
            disabled={commonModuleProps.disabled}
            draftKey={draftKey}
            canonicalSavedAt={canonicalAnswerSavedAt}
            showPrompt={false}
            showStagePrompt={false}
            submissionReview={showOutcomeFeedback ? workflowSubmissionReview : null}
            revealCorrectness={showOutcomeFeedback}
            keyboardAccess={graphModuleProps.keyboardAccess}
            onSupportEvidence={graphModuleProps.onSupportEvidence}
          />
        </ToolRuntimeProvider>
      );
    }

    if (missingToolDefinition) {
      const Tool = missingToolDefinition.component;
      return (
        // Under server grading the tool must not render a verdict: it has no
        // answer key in its payload, so its own check would report "not yet"
        // for correct work. The server's result is shown below instead.
        <ToolRuntimeProvider
          showImmediateFeedback={showOutcomeFeedback && !serverGrading}
          hintsAllowed={toolHintsAllowed}
          onHintUsed={recordHintUse}
          publishHints={toolHintPublisher}
          questionTerminal={locked}
          attemptOutcome={toolAttemptOutcome}
          attemptOutcomeSlots={toolOutcomeSlots}
          reportWork={locked ? null : handleToolWork}
          blankSubmit={!locked && blankToolKey === blankToolQuestionKey}
          workIsBlank={toolWorkHoldsNothing}
          submitLabel={hostSubmitLabel}
          // The tool's own final action records an attempt here: it says
          // Submit and what that costs (RUN-4, D9).
          // A closed question spends nothing: its inert button names no cost.
          submitCost={!locked && tryCost.phrase ? tryCost.phrase : null}
          triesUnlimited={tryCost.kind === 'unlimited'}
          verdictsWithheld={!showOutcomeFeedback}
          teacherView={teacherPolicyView}
          // The assignment's switch for Graphing's "Your line" readout
          // (lessonSupports.lineReadout, graphing2/lineReadoutPolicy.js).
          lineReadout={lessonSupports?.lineReadout}
        >
          {/* THE REGISTRY TOOLS REACH THE PLATFORM UNDO BUTTON THROUGH HERE.
              Every other module is handed `onUndoStateChange` as a prop, but a
              registry tool is mounted with `questionData` and `onAction` and
              nothing else — which is why each of them grew a local Undo button
              beside its own controls, and no two of them took back the same
              amount of work. The channel is opened once, at the call site, and
              a tool joins it with `useMathUndoHistory`. */}
          {/* AND THIS IS WHERE THEIR UNFINISHED WORK SURVIVES LEAVING.
              The workspace is remounted on every navigation, so a value held in
              a tool's own `useState` is gone the moment the student presses
              Next. The registry tools adopt the `draftKey` seam through this
              provider: `usePersistentToolState` names a field, the platform
              decides where it lives, and the existing local-draft plus
              background workspace-sync layers carry it from there. A tool still
              knows nothing about Firestore.

              `canonicalSavedAt` is what stops a stale draft outranking a newer
              submitted answer — see `toolDraftIsSuperseded`. */}
          <ToolDraftScopeProvider draftKey={draftKey} canonicalSavedAt={canonicalAnswerSavedAt}>
            {/* A restore mount puts the cursor back itself (above), or nowhere:
                a tool must not focus its one box instead. */}
            <AnswerFocusPolicyProvider allowed={answerAutoFocusAllowed && !draftRestore}>
              {/* Named, so the phone's room under the Work View button does not
                  open for this line and close again when the tool loads
                  (WorkViewShell.css). */}
              <Suspense fallback={<p role="status" className="mathmaster-work-view-loading">Opening Work View…</p>}>
                <WorkViewReadySignal span={workViewSpan} />
                <Tool questionData={presentationQuestion} onAction={handleMissingToolAction} draftKey={draftKey} />
                {/* After the tool, so its rungs are published first (hint-ladder timing). */}
                <ToolRungsReadySignal question={processedQuestion} onReady={setToolRungsReadyFor} />
              </Suspense>
            </AnswerFocusPolicyProvider>
          </ToolDraftScopeProvider>
        </ToolRuntimeProvider>
      );
    }

    switch (processedQuestion.type) {
      case 'modelingLab':
        // The lab is graded on submit and shows its own result; on a DOL,
        // quiz or test that waits for release like every other outcome.
        // Its hypothesis, parameters, trials and justification are drafts in
        // this question's family, like a registry tool's workspace.
        return (
          <ToolDraftScopeProvider draftKey={draftKey} scope="modeling-lab" canonicalSavedAt={canonicalAnswerSavedAt}>
            <InteractiveModelingLabPlayer rawLabSpec={processedQuestion.labDefinition} assignmentId={assignmentId} executionScope={executionScope} supportUsage={supportUsage} disabled={commonModuleProps.disabled} onServerGraded={handleModelingLabGrade} revealEvaluation={showOutcomeFeedback} />
          </ToolDraftScopeProvider>
        );
      case 'graphing':
        return <GraphLine {...commonModuleProps} />;
      case 'functionGraph':
      case 'functionInvestigation':
        return <FunctionGraphBuilder {...commonModuleProps} {...graphModuleProps} />;
      case 'graphAnalysis':
        return <GraphAnalysis {...commonModuleProps} {...graphModuleProps} />;
      case 'stepAlgebra':
        // The relation check runs first, so an inequality never reaches the
        // intercept orchestrator by accident (see algebraWorkspaceRoute.js).
        if (algebraWorkspaceRoute.route === ALGEBRA_WORKSPACE_ROUTES.RELATION) {
          return withSolverRuntime(
            <MultiRelationAlgebra
              {...commonModuleProps}
              workspaceActions={workspaceActions}
              questionRecord={record}
              onStepGrade={(payload) => onStepGrade?.({ ...payload, supportUsage: attemptSupportUsage() })}
              attemptsDoNotExpire={attemptsDoNotExpire}
            />,
          );
        }
        // linearIntercepts keeps its own conceptual zero-substitution stage,
        // but hands the actual one-variable solve to the SAME mature Step
        // Algebra engine as every other stepAlgebra question — never a
        // second, narrower mini-solver (issue #297). Old stored
        // `stepAlgebra2` questions are runtime-migrated onto `type:
        // "stepAlgebra"` (see assignmentRuntimeRepair.js), so they reach this
        // branch too.
        if (algebraWorkspaceRoute.route === ALGEBRA_WORKSPACE_ROUTES.LINEAR_INTERCEPTS) {
          // Under the solver runtime like every other algebra route: the
          // Step Algebra it embeds reads the activity's verdict policy there.
          return withSolverRuntime(
            <LinearInterceptsOrchestrator
              key={draftKey || processedQuestion?.questionId || processedQuestion?.id || generationKey}
              {...commonModuleProps}
              {...stepAlgebraHintProps}
              // Not a registry tool, so the policy comes in as a prop: on a
              // DOL, quiz or test "Check x-intercept" records the point and
              // says nothing about it, and it is graded at submission.
              revealCorrectness={showOutcomeFeedback}
              questionRecord={record}
              onStepGrade={(payload) => onStepGrade?.({ ...payload, supportUsage: attemptSupportUsage() })}
              maximumAttempts={resolvedMaximumAttempts}
              attemptsDoNotExpire={attemptsDoNotExpire}
            />,
          );
        }
        // StepByStepAlgebra hands a prompt-only inequality to the relation
        // solver itself, so it gets the same runtime.
        return withSolverRuntime(
          <StepByStepAlgebra
            {...commonModuleProps}
            {...stepAlgebraHintProps}
            workspaceActions={workspaceActions}
            questionRecord={record}
            onStepGrade={(payload) => onStepGrade?.({ ...payload, supportUsage: attemptSupportUsage() })}
            maximumAttempts={resolvedMaximumAttempts}
            attemptsDoNotExpire={attemptsDoNotExpire}
          />,
        );
      case 'algebra':
        // Retired legacy answer-box solver. Older stored test assignments may
        // still carry the old type, so treat it as an alias for the balance
        // workspace instead of reviving the obsolete EquationGrader UI.
        return withSolverRuntime(
          <StepByStepAlgebra
            {...commonModuleProps}
            {...stepAlgebraHintProps}
            workspaceActions={workspaceActions}
            questionRecord={record}
            onStepGrade={(payload) => onStepGrade?.({ ...payload, supportUsage: attemptSupportUsage() })}
            maximumAttempts={resolvedMaximumAttempts}
            attemptsDoNotExpire={attemptsDoNotExpire}
          />,
        );
      case 'numberLine':
        return <NumberLine {...commonModuleProps} />;
      case 'fraction':
        return <FractionGrader {...commonModuleProps} />;
      case 'literal': {
        // Solving a formula for one of its letters is the same act as solving a
        // numeric equation, so a literal question may ask for the balance
        // workspace instead of a box to type the rearranged expression into.
        if (!literalWorkspace) return <LiteralGrader {...commonModuleProps} />;
        if (!literalWorkspace.question) {
          // Falling back silently would leave a question that asked for the
          // workspace quietly grading something else.
          return (
            <div>
              <LiteralGrader {...commonModuleProps} />
              <p style={{ margin: '12px auto 0', maxWidth: 680, color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.55 }}>
                This question asked to be solved on the balance workspace, but {literalWorkspace.reason}, so it is
                shown as a written answer instead.
              </p>
            </div>
          );
        }
        return withSolverRuntime(
          <StepByStepAlgebra
            {...commonModuleProps}
            {...stepAlgebraHintProps}
            workspaceActions={workspaceActions}
            question={literalWorkspace.question}
            questionRecord={record}
            onStepGrade={(payload) => onStepGrade?.({ ...payload, supportUsage: attemptSupportUsage() })}
            maximumAttempts={resolvedMaximumAttempts}
            attemptsDoNotExpire={attemptsDoNotExpire}
          />,
        );
      }
      case 'system':
        return <SystemGrader {...commonModuleProps} />;
      case 'table':
        return <TableGrader {...commonModuleProps} />;
      case 'orderedPair':
        return <OrderedPairGrader {...commonModuleProps} />;
      case 'multiAnswer':
        // An exit ticket, a quiz or a test before its release: the keypad says
        // nothing about the answer (N56, withheldVerdictKeypad.js).
        return <MultiAnswerGrader {...commonModuleProps} verdictsWithheld={!showOutcomeFeedback} partByPart={walkAnswerParts} onShownPartsChange={setShownAnswerParts} stepsOptional={supportPresentation.everyPartAtOnce === true} StepComponent={ShowTheStep} savesFirst={Boolean(hostSubmitLabel) && !secureTest} />;
      case 'relationshipModel':
        return <RelationshipModel {...commonModuleProps} />;
      case 'graphScenarioMatch':
        return <GraphScenarioMatch {...commonModuleProps} />;
      case 'graphComparison':
        return <GraphComparison {...commonModuleProps} />;
      case 'graphStory':
        return <GraphStory {...commonModuleProps} />;
      case 'contextInterpretation':
        return <ContextInterpretation {...commonModuleProps} />;
      case 'platformQuestionError':
        return resolutionFailurePanel;
      default:
        // Batch A-D interactive tools never reach this switch: they resolve
        // through the shared registry above, so a new tool becomes
        // student-usable by registering it rather than by editing this switch.
        // A type that reaches here is one drawnQuestionKind.js draws nothing
        // for, which the assignment validator refuses: a case added or removed
        // above changes its QUESTION_ENGINE_TYPES too (drawnQuestionKind.test.mjs).
        return (
          // The type is for a support copy, not the student's screen (RUN-16):
          // "Details for your teacher: unsupported question type …".
          <div data-question-type={String(processedQuestion.type)} style={{ padding: '22px 24px', margin: '0 auto', maxWidth: '640px', borderRadius: '12px', background: 'var(--mm-warning-soft, var(--mm-warning-bg))', border: '1px solid var(--mm-warning, #f9ab00)', textAlign: 'left' }}>
            <h3 style={{ margin: 0, color: 'var(--mm-warning-text)' }}>This question could not be displayed</h3>
            <p style={{ margin: '10px 0 0', lineHeight: 1.55 }}>
              It uses a question type this version of MathMaster does not know how to show. Nothing you did caused this and your grade is not affected — let your teacher know.
            </p>
          </div>
        );
    }
  };

  /*
   * A QUESTION THAT COULD NOT BE PREPARED — most importantly a Question
   * Family pin that will not replay, which is never swapped for another
   * instance (src/platform/generation/familyPinReplay.js). Rendered OUTSIDE
   * the locked fieldset below: an already-answered or closed question is
   * still a question the student must be able to move on from. No Submit is
   * offered (shouldShowSubmit), so no attempt or grade can follow.
   */
  const resolutionFailurePanel = processedQuestion?.type === 'platformQuestionError' ? (
    <QuestionResolutionFailure
      failure={processedQuestion.platformError}
      context={{
        ...failureContext,
        questionId: processedQuestion.questionId ?? failureContext.questionId,
        familyId: processedQuestion.platformError?.diagnostics?.familyId ?? null,
        familyVersion: processedQuestion.platformError?.diagnostics?.familyVersion ?? null,
        stage: 'resolution',
      }}
      executionScope={executionScope}
      onRetry={onResolutionRetry}
      onNextQuestion={onNextQuestion}
      nextQuestionLabel={nextQuestionLabel}
      hasRecordedWork={(Number(record.totalAttempts) || 0) > 0 || ['correct', 'expired'].includes(record.status)}
      technicalDetails={resolutionTechnicalDetails !== false}
      savedWorkNote={resolutionSavedWorkNote || ''}
      draftKey={draftKey}
    />
  ) : null;

  // One predicate for what the button refuses; auto-submit (autoSubmitWhenSolved) uses it too.
  const submitDisabled = submitIsBlocked({ isComplete: answerState.isComplete, followThroughLoading, submitting, locked, scaffoldRequired, contextScaffoldRequired, pausedByAnotherTab });
  const shouldShowSubmit = !missingToolDefinition && processedQuestion?.type !== 'modelingLab' && processedQuestion?.type !== 'platformQuestionError' && (processedQuestion?.type !== 'stepAlgebra' || answerState.isComplete);
  const scratchpadQuestionDetails = answerState.questionDetails || processedQuestion?.prompt || 'Show your work for this question.';
  // "40% partial credit so far" says how much, never what for. Where outcome
  // feedback is open, the latest graded attempt's parts say which.
  const partialBreakdown = partialCreditBreakdown(record);
  const partialPercent = Math.max(Number(record.bestPartialCredit) || 0, Number(feedback?.partialCredit) || 0);
  const expiredAlmost = isExpired && partialPercent >= 50;
  const formulaAnchor = processedQuestion?.formulaAnchor || processedQuestion?.formulaLatex || null;
  const heldFeedbackMessage = resolvedActivityPolicy?.feedback === 'teacherRelease'
    ? 'Your answer is saved. You will see whether it is right when your teacher shares the results.'
    : 'Your answer is saved. You will see whether it is right when this activity\'s results open.';

  const questionAlignmentPanel = showStandardBadge && questionStandardCode ? (
    <StandardBadge
      code={questionStandardCode}
      framework={questionAssessment.framework}
      domainId={questionAssessment.domainId}
      examStyle={questionAssessment.examStyle}
      assessmentSkillLabel={processedQuestion?.ccmrAuthenticLanguage?.officialSkillFamily || ''}
      // A student sees "Learning goal", not the reporting codes; a teacher
      // repairing a question keeps them (StandardBadge audience).
      audience={executionScope === 'teacherRepairPreview' ? 'teacher' : 'student'}
      style={{ margin: '8px 0 0', maxWidth: '860px' }}
    />
  ) : null;

  const questionReferencePanel = referenceInfo
    ? <ReferenceInfoCard referenceInfo={referenceInfo} />
    : null;

  const guidedCoachEnabled = resolvedActivityPolicy?.hintsAllowed !== false
    && guidedNotesMode !== 'off'
    && (guidedMode || supportPresentation.visualChunking);
  // Guided Notes reads the question and its own saved step outside the
  // module's boundary: if it cannot render, the question goes on without it.
  // Drawn in the Notes pop-up only (notesOpen, below).
  const guidedCoach = (
    <QuestionSupplementBoundary stage="guided-notes" context={failureContext} draftKey={draftKey} resetKey={supplementResetKey}>
      <GuidedClassworkCoach
        question={processedQuestion}
        draftKey={draftKey}
        enabled={guidedCoachEnabled}
        mode={guidedNotesMode}
        activeStageId={workflowGuidanceState?.currentStageId || null}
        workflowProgress={workflowGuidanceState}
        disabled={locked}
        readAloud={supportedTextReadAloud}
        translation={supportedTextTranslation}
        onSupportEvidence={reportSupportedTextUse}
      />
    </QuestionSupplementBoundary>
  );
  /*
   * NOTES (owner decision 2026-12-02). One button on the work bar opens the
   * lesson's reference cards and this question's Guided Notes in a pop-up
   * (SupportSheet), with a line asking the student to write them down and
   * keep them handy. Neither is drawn in the page any more: students met a
   * card, a notes bar, the hint panel and an example before the answer box.
   * On the first question on a new skill the button carries a mark until the
   * notes have been opened once (kept with the question's draft).
   */
  const guidedNotesAvailable = useMemo(
    () => guidedCoachEnabled && resolveGuidedNotes(processedQuestion, { mode: guidedNotesMode }).length > 0,
    [guidedCoachEnabled, processedQuestion, guidedNotesMode],
  );
  // What a card says loads with the card, so a lesson whose cards name no
  // built-in card is only known once the Notes have been opened (ReferenceCards
  // onNone): the button then goes, unless there are Guided Notes to show.
  const classworkNotesOffered = globalThis.__CLASSWORK_NOTES__ && !dolMode && Boolean(classworkNotes);
  // "Watch it" from here is an example the student asked for on this question, so it marks the next try as every such
  // example does (openSimilarExample). At the start of Classwork no question is open, and nothing is marked (Q726).
  const classworkNotesCards = classworkNotesOffered ? (
    <QuestionSupplementBoundary stage="classwork-notes" context={failureContext} resetKey={supplementResetKey}>
      <Suspense fallback={null}>
        <LazyClassworkNotes key={classworkNotes.generation} lines={classworkNotes.lines} draftKey={classworkNotes.draftKey} readAloud={supportedTextReadAloud} translation={supportedTextTranslation} {...(globalThis.__NOTES_WATCH_IT__ ? { watch: classworkNotes.watch, onWatched: () => { if (!locked) setWorkedExampleUsed(true); } } : {})} />
      </Suspense>
    </QuestionSupplementBoundary>
  ) : null;
  const lessonNotesAvailable = (pinnedCards.length > 0 && !noBuiltInCards) || guidedNotesAvailable || classworkNotesOffered;
  // HOW THE TOOL IS WORKED IS IN THE NOTES TOO (owner decision 2026-12-03).
  // Every tool stood a "How to do this (3 steps)" fold between the task and
  // the work. The tool still writes it (ToolShell.jsx TaskCard) and hands it up
  // as Work View's directions; EnlargeableFigure passes those here, the Notes
  // pop-up shows them opened, and the page hides the fold (data-directions-in-
  // notes, App.css). A question whose lesson has no notes still gets the
  // button for them.
  const [toolDirections, setToolDirections] = useState(null);
  const notesAvailable = lessonNotesAvailable || Boolean(toolDirections);
  const directionsOnly = secureTest && !lessonNotesAvailable;
  const notesLabel = directionsOnly ? TOOL_DIRECTIONS_LABEL : NOTES_BUTTON_LABEL;
  const [notesOpen, setNotesOpen] = useState(false);
  // The work bar's "More" menu, and a press anywhere else closes it.
  const [moreActionsOpen, setMoreActionsOpen] = useState(false);
  const moreActionsRef = useRef(null);
  const moreMenuRef = useRef(null);
  const closeMoreOnEscape = (event) => {
    if (event.key !== 'Escape' || !moreActionsOpen) return;
    event.stopPropagation();
    setMoreActionsOpen(false);
    moreActionsRef.current?.focus();
  };
  const [moreActionsPlace, setMoreActionsPlace] = useState({ bottom: 72, right: 8 });
  const notesLeadRef = useRef(null);
  useEffect(() => {
    if (!moreActionsOpen) return undefined;
    const away = (event) => { if (!moreActionsRef.current?.contains(event.target) && !moreMenuRef.current?.contains(event.target)) setMoreActionsOpen(false); };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [moreActionsOpen]);
  // "Opened once" is not the student's work: it is kept beside the drafts, never among them (a draft is
  // backed up to the server and restored on another device; this is neither), for this tab only.
  const notesSeenKey = draftKey ? `mm:notes-seen:${draftKey}` : null;
  const [notesSeen, setNotesSeenState] = useState(() => {
    try { return Boolean(notesSeenKey) && window.sessionStorage.getItem(notesSeenKey) === '1'; } catch { return false; }
  });
  const setNotesSeen = (seen) => {
    setNotesSeenState(seen);
    try { if (notesSeenKey && seen) window.sessionStorage.setItem(notesSeenKey, '1'); } catch { /* marked again next time */ }
  };
  const notesNudge = lessonNotesAvailable && !notesSeen && !locked && workedExampleContext?.newSkill === true && record.totalAttempts === 0;
  const openNotes = () => { setNotesOpen(true); setNotesSeen(true); };
  const closeNotes = () => setNotesOpen(false);
  // ONE VERB, AND WHAT IT COSTS (RUN-4, D9). "Submit" always spends a try and
  // says how many: "Submit — uses 1 of 3 tries", "Submit — last try", "Submit
  // — your only try" (submitCost.js). It replaces "Submit Answer", "Submit
  // Another Attempt", "Submit Solved Equation" and "Submit Intercepts". A host
  // that names the action (a secure Test's "Record answer") keeps its words.
  const tryCost = submitTryCost({ maximumAttempts: resolvedMaximumAttempts, remainingAttempts, attemptsDoNotExpire });
  const submitLabel = submitActionLabel({ hostLabel: hostSubmitLabel, submitting, cost: tryCost });
  const submitShowsCost = !hostSubmitLabel && !submitting && Boolean(tryCost.phrase);
  const submitLastTry = submitShowsCost && tryCost.kind === 'last';
  // Undo may not change the work while it is being graded, or in a tab paused
  // because the question is open in another one: its restore would write this
  // tab's older work over the draft (pass 3 review; as Reset and Submit).
  const undoUnavailable = locked || submitting || pausedByAnotherTab;
  const workspaceActions = {
    undo: {
      label: '↶ Undo',
      onClick: () => { if (!undoUnavailable) undoController?.onUndo?.(); },
      disabled: !undoController?.canUndo || undoUnavailable,
      title: undoController?.label || 'Undo the most recent response change',
    },
    // ONE WORD FOR BEGINNING AGAIN (studentWords.js): the tools' own button
    // says "Start over" too. This one restarts the whole question, so on a
    // wide screen it says so; a phone's rail shows the short form.
    reset: {
      label: resettingQuestion ? STARTING_OVER : `↺ ${START_QUESTION_OVER}`,
      shortLabel: resettingQuestion ? STARTING_OVER : `↺ ${START_OVER}`,
      onClick: handleResetQuestion,
      disabled: locked || resettingQuestion || submitting || requesting,
      title: 'Clear this question\'s work and return every tool to its starting state',
    },
    scratchpad: {
      label: scratchpadLoading ? 'Opening…' : '✎ Scratchpad',
      onClick: openScratchpad,
      disabled: scratchpadLoading,
      title: 'Open the scratchpad without covering the solver controls',
    },
    calculator: calculatorInToolbar ? null : {
      id: 'calculator',
      label: calculatorName,
      // Drawn, not an emoji: 🧮 is a box on devices without a Unicode 11 emoji
      // font (CalculatorIcon.jsx). The Work View rail renders `icon` before the label.
      icon: <CalculatorIcon unavailable={!calculatorPolicy?.available} />,
      onClick: handleCalculatorControl,
      disabled: false,
      title: calculatorPolicy?.available ? `Open the ${calculatorName.toLowerCase()}` : calculatorUnavailableReason,
      unavailable: !calculatorPolicy?.available,
    },
    // Work View's Help drawer carries the same Hint panel as the work bar.
    // Guided Notes are in the Notes pop-up, which the rail opens too.
    help: helpControlAvailable ? {
      label: hintState.allowed ? 'Hints' : 'Help',
      content: hintPanel,
    } : null,
    submit: !locked && shouldShowSubmit ? {
      label: submitLabel,
      onClick: handleSubmit,
      disabled: submitDisabled,
      title: 'Submit this completed question',
    } : null,
  };

  /*
   * WORK VIEW'S HELP (student pass 3, TOOL-3, R-10). Authoritative: a tool's
   * Help goes below it, never in its place (workViewCapabilities.js). It says
   * whether the activity withholds the method, so a tool's own Help — which
   * is usually the method — is kept out of the drawer there.
   *
   * "Hints are not part of this activity" only where hints really are off. A
   * server-graded host (My Math Path, Corrections) has no platform ladder but
   * keeps the tool's own hints: there the platform says nothing, and the
   * tool's Help is the Help.
   */
  const methodWithheldHere = !toolHintsAllowed || !showOutcomeFeedback;
  const workViewPlatformHelp = workspaceActions.help
    ? { ...workspaceActions.help, authoritative: true, withholdsMethod: methodWithheldHere }
    : locked
      ? { label: 'Help', text: 'This question is closed. Your work stays in place when you open or close Work View.', authoritative: true, withholdsMethod: methodWithheldHere }
      : !toolHintsAllowed
        ? { label: 'Help', text: 'Hints are not part of this activity. Use the task directions and the controls in this workspace; your work stays in place when you open or close Work View.', authoritative: true, withholdsMethod: true }
        : methodWithheldHere ? { authoritative: true, withholdsMethod: true } : null;

  const barContinueAction = closedQuestionWayOn;

  // What the STAAR toolbar's Calculator and Graph/Draw do on this question,
  // told to the host whenever it changes (the functions always reach this
  // render's handlers, so a change of handler alone tells nothing).
  const hostToolHandlersRef = useRef(null);
  const openCalculatorOfKind = (kind) => {
    if (!calculatorPolicy?.available) return;
    setKeypadChosen(kind === 'keypad');
    markCalculatorOpened();
    setCalculatorOpen(true);
  };
  hostToolHandlersRef.current = { toggleCalculator: handleCalculatorControl, openScratchpad, openCalculator: openCalculatorOfKind };
  const hostCalculatorAvailable = Boolean(calculatorPolicy?.available);
  useEffect(() => {
    if (!onHostTools) return;
    onHostTools({
      // `choice`: this question offers the graphing calculator, so the screen's chooser has two to offer.
      calculator: { available: hostCalculatorAvailable, open: calculatorOpen, label: calculatorName, reason: hostCalculatorAvailable ? '' : calculatorUnavailableReason, choice: calculatorShowsGraphing },
      scratchpad: { available: true, open: scratchpadOpen, loading: scratchpadLoading },
      toggleCalculator: () => hostToolHandlersRef.current?.toggleCalculator(),
      openCalculator: (kind) => hostToolHandlersRef.current?.openCalculator(kind),
      openScratchpad: () => hostToolHandlersRef.current?.openScratchpad(),
    });
  }, [onHostTools, hostCalculatorAvailable, calculatorOpen, calculatorName, calculatorUnavailableReason, calculatorShowsGraphing, scratchpadOpen, scratchpadLoading]);
  useEffect(() => () => onHostTools?.(null), [onHostTools]);

  // STAAR MODE: IS THERE AN ANSWER HERE THAT DOES NOT COUNT YET? An answer the
  // student changed and has not checked is a draft: nothing grades it and the
  // test screen's Submit Test does not send it (that would spend a try). The
  // screen shows such a question as "Not checked yet" and names it before
  // Submit Test (StaarShell.jsx). Told only what this question knows: true
  // for a changed, unchecked answer; false once it is checked, emptied, or the
  // question is locked; null when it cannot tell — nothing touched since the
  // question opened, or the answer is as it opened (a draft from earlier, or
  // the tool's starting state): the screen then keeps its last word.
  // Read only; nothing here submits or grades.
  const draftUnchecked = (() => {
    if (locked || responseAlreadySubmitted) return false;
    if (!studentInteractedRef.current) return null;
    if (!answerState.responseKey) return false;
    return studentChangedResponse({ interacted: true, openingSignature: openingResponseSignatureRef.current, answerState }) ? true : null;
  })();
  useEffect(() => {
    if (onDraftState && !submitting) onDraftState(draftUnchecked);
  }, [onDraftState, draftUnchecked, submitting]);

  // UNDO BELONGS WHERE THE HANDS ARE. These lived in a centred row above the
  // tool, which meant that on any question tall enough to scroll — which is most
  // graph questions — the student was several screens away from the control that
  // takes back the arrow they just drew. The work bar keeps them beside the
  // submit button at the bottom of the viewport instead.
  // "Decluttered interface": the bar keeps Calculator, Hint, a support of the
  // student's own (Read aloud, graph paper) and More, and More holds the rest.
  const foldTools = supportPresentation.declutter === true;
  const foldedAway = foldTools ? { display: 'none' } : null;
  const foldedTools = [
    !hostToolbar && !supportPresentation.graphPaper && { icon: '✎', label: 'Scratchpad', open: openScratchpad },
    referenceSheet && !hostToolbar && { icon: '📐', label: referenceSheet.buttonLabel || 'Reference sheet', open: () => setReferenceSheetOpen(true) },
    notesAvailable && { icon: '📓', label: NOTES_BUTTON_LABEL, open: openNotes },
  ].filter(Boolean);
  const questionWorkBar = (
    <>
      {/* Every tool in this bar is an icon plus a word in its own span, so a
          phone whose bar also carries Submit / Next can show the icons alone
          and keep ONE row (MathToolMobileLayout.css). The word stays in the
          accessible name. */}
      {/* No Undo for work that has no history (pass 3, TOOL-2): a greyed ↶ Undo that can never work is hidden, not shown. */}
      {!scratchpadOpen && undoController ? <UniversalUndoButton className="mm-button-neutral mathmaster-work-bar-tool" controller={undoController} disabled={undoUnavailable} style={{ ...foldedAway, minHeight: '44px', padding: '9px 14px', borderRadius: '999px', border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', cursor: undoController?.canUndo && !undoUnavailable ? 'pointer' : 'not-allowed', opacity: undoController?.canUndo && !undoUnavailable ? 1 : 0.45 }} /> : null}
      {/* STAAR mode: the toolbar's Graph/Draw opens this scratchpad. */}
      {!hostToolbar && <button className="mm-button-neutral mathmaster-work-bar-tool" type="button" onClick={openScratchpad} disabled={scratchpadLoading} aria-label={scratchpadLoading ? 'Opening scratchpad…' : 'Scratchpad'} style={{ ...(supportPresentation.graphPaper ? null : foldedAway), minHeight: '44px', padding: '9px 14px', borderRadius: '999px', border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', cursor: 'pointer' }}>
        {scratchpadLoading ? 'Opening…' : <><span aria-hidden="true">✎</span><span className="mathmaster-action-label"> Scratchpad</span></>}
      </button>}
      {!calculatorInToolbar && !hostToolbar && <button
        type="button"
        className="mathmaster-work-bar-tool"
        onClick={handleCalculatorControl}
        aria-expanded={calculatorPolicy?.available ? calculatorOpen : false}
        aria-disabled={!calculatorPolicy?.available}
        aria-label={calculatorPolicy?.available ? calculatorName : `Calculator unavailable. ${calculatorUnavailableReason}`}
        title={calculatorPolicy?.available ? `Open the ${calculatorName.toLowerCase()}` : calculatorUnavailableReason}
        style={{
          minHeight: '44px',
          padding: '9px 14px',
          borderRadius: '999px',
          border: calculatorPolicy?.available ? '1px solid var(--mm-tint-border)' : '1px solid var(--mm-error-border-soft)',
          background: calculatorPolicy?.available && calculatorOpen ? 'var(--mm-primary-subtle)' : calculatorPolicy?.available ? 'var(--mm-surface)' : 'var(--mm-error-bg)',
          color: calculatorPolicy?.available ? 'var(--mm-primary-text)' : 'var(--mm-error-text)',
          fontWeight: 'bold',
          cursor: 'pointer',
          opacity: calculatorPolicy?.available ? 1 : 0.9,
        }}
      >
        {calculatorPolicy?.available
          ? <><CalculatorIcon /><span className="mathmaster-action-label"> {calculatorName}</span></>
          : <><CalculatorIcon unavailable /><span className="mathmaster-action-label"> Calculator</span></>}
      </button>}
      {/* STAAR mode: the toolbar's References opens the Algebra I sheet. */}
      {referenceSheet && !hostToolbar ? (
        <button
          type="button"
          className="mathmaster-work-bar-tool"
          aria-haspopup="dialog"
          aria-expanded={referenceSheetOpen}
          onClick={() => setReferenceSheetOpen((open) => !open)}
          style={{ ...foldedAway, minHeight: '44px', padding: '9px 14px', borderRadius: '999px', border: '1px solid var(--mm-tint-border)', background: referenceSheetOpen ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', cursor: 'pointer' }}
        >
          <span aria-hidden="true">📐</span><span className="mathmaster-action-label"> {referenceSheet.buttonLabel || 'Reference sheet'}</span>
        </button>
      ) : null}
      {notesAvailable ? (
        <button
          type="button"
          className="mathmaster-work-bar-tool"
          data-notes-control=""
          data-notes-nudge={notesNudge ? '' : undefined}
          aria-haspopup="dialog"
          aria-expanded={notesOpen}
          aria-label={notesNudge ? `${notesLabel}. ${NOTES_NUDGE_TEXT}` : notesLabel}
          title={notesNudge ? NOTES_NUDGE_TEXT : directionsOnly ? undefined : NOTES_BUTTON_TITLE}
          onClick={openNotes}
          style={{ ...foldedAway, minHeight: '44px', padding: '9px 14px', borderRadius: '999px', border: `${notesNudge ? 2 : 1}px solid ${notesNudge ? 'var(--mm-accent-text)' : 'var(--mm-tint-border)'}`, background: notesNudge ? 'var(--mm-accent-soft)' : 'var(--mm-surface)', color: notesNudge ? 'var(--mm-accent-text)' : 'var(--mm-primary-text)', fontWeight: 'bold', cursor: 'pointer' }}
        >
          <span aria-hidden="true">{directionsOnly ? '📖' : '📓'}</span><span className="mathmaster-action-label"> {notesLabel}</span>
          {notesNudge ? <span className="mm-notes-nudge-dot" aria-hidden="true" /> : null}
        </button>
      ) : null}
      {helpControlAvailable && (
        // A raised hand shows here too, not only inside the closed panel
        // (FB18): a ✋ and a "Hand up" caption that stays even where the work
        // bar hides its words (MathToolMobileLayout.css, --kept), and the
        // button's name says so.
        <button
          type="button"
          className="mathmaster-work-bar-tool"
          data-hint-control=""
          data-hand-raised={handRaised ? '' : undefined}
          aria-expanded={hintPanelOpen}
          aria-label={`${hintState.allowed ? 'Hint' : 'Ask my teacher'}${handRaised ? ', your hand is raised' : ''}`}
          onClick={() => {
            // Opened from the bar, the panel opens at the top; closing it
            // leaves it where it was (FB10).
            if (!hintPanelOpen) setHintPanelPlace('top');
            setHintPanelOpen((open) => !open);
          }}
          style={{ minHeight: '44px', padding: '9px 14px', borderRadius: '999px', border: `1px solid ${handRaised ? 'var(--mm-warning-border, #f9ab00)' : 'var(--mm-tint-border)'}`, background: hintPanelOpen ? 'var(--mm-primary-subtle)' : handRaised ? 'var(--mm-warning-bg)' : 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', cursor: 'pointer' }}
        >
          <span aria-hidden="true">{hintState.allowed ? (handRaised ? '💡✋' : '💡') : '✋'}</span>
          {handRaised
            ? <span className="mathmaster-action-label mathmaster-action-label--kept"> Hand up</span>
            : <span className="mathmaster-action-label">{hintState.allowed ? ' Hint' : ' Ask'}</span>}
        </button>
      )}
      {readAloudOffered && (
        <button type="button" className="mathmaster-work-bar-tool" aria-label="Read aloud" onClick={() => { if (speakText(referenceSpeechText, readAloudLanguage)) reportSupportEvidence('text-to-speech', 'used'); }} style={{ minHeight: '44px', padding: '9px 14px', borderRadius: '999px', border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', cursor: 'pointer' }}><span aria-hidden="true">🔊</span><span className="mathmaster-action-label"> Read</span></button>
      )}
      {/* "START QUESTION OVER" IS BEHIND "MORE" (2026-12-02). It sat beside
          Undo on every question; it is rarely wanted and clears all the work,
          so it is one press further away, at the end of the tools. A plain
          disclosure: the button says whether it is open, Escape and a press
          anywhere else close it, and the action inside keeps its own name. 
          The button is a tool of the bar like the others (a direct child, so
          the phone bar sizes it as one); its menu is fixed to the screen. */}
      {!scratchpadOpen || foldTools ? (
        <>
          <button
            type="button"
            className="mm-button-neutral mathmaster-work-bar-tool"
            ref={moreActionsRef}
            data-work-bar-more-toggle=""
            onKeyDown={closeMoreOnEscape}
            aria-expanded={moreActionsOpen}
            aria-label={MORE_ACTIONS_LABEL}
            title="More actions for this question"
            onClick={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              setMoreActionsPlace({ bottom: Math.max(8, window.innerHeight - box.top + 8), right: Math.max(8, document.documentElement.clientWidth - box.right) });
              setMoreActionsOpen((open) => !open);
            }}
            style={{ minHeight: '44px', padding: '9px 14px', borderRadius: '999px', border: '1px solid var(--mm-tint-border)', background: moreActionsOpen ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', cursor: 'pointer' }}
          >
            <span aria-hidden="true">⋯</span><span className="mathmaster-action-label"> {MORE_ACTIONS_LABEL}</span>
          </button>
          {moreActionsOpen ? (
            // Fixed to the screen, above the button: the bar clips what is drawn inside it on a phone.
            <span ref={moreMenuRef} data-work-bar-more-menu="" onKeyDown={closeMoreOnEscape} style={{ position: 'fixed', bottom: moreActionsPlace.bottom, right: moreActionsPlace.right, width: 'max-content', maxWidth: 'calc(100vw - 16px)', zIndex: 2147482000, display: 'grid', gap: 6, padding: 8, borderRadius: 14, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', boxShadow: '0 10px 30px rgba(0,0,0,0.22)', whiteSpace: 'nowrap' }}>
              {foldTools ? (
                <span data-folded-tools="" style={{ display: 'grid', gap: 8, marginBottom: 8 }}>
                  {undoController ? <UniversalUndoButton className="mm-button-neutral" controller={undoController} disabled={undoUnavailable} style={{ minHeight: '44px', ...FOLDED_TOOL_STYLE }} /> : null}
                  {foldedTools.map(({ icon, label, open }) => (
                    <button
                      key={label}
                      type="button"
                      className="mm-button-neutral"
                      style={{ minHeight: '44px', ...FOLDED_TOOL_STYLE }}
                      onClick={() => {
                        // What opens gives the keyboard back to More when it closes, so More stays on the page for it.
                        moreActionsRef.current?.focus();
                        setMoreActionsOpen(false);
                        open();
                      }}
                    >
                      <span aria-hidden="true">{icon} </span>{label}
                    </button>
                  ))}
                </span>
              ) : null}
              <button
                className="mm-button-neutral"
                type="button"
                data-start-question-over=""
                onClick={() => { setMoreActionsOpen(false); handleResetQuestion(); }}
                disabled={workspaceActions.reset.disabled}
                title={workspaceActions.reset.title}
                aria-label={resettingQuestion ? STARTING_OVER : START_QUESTION_OVER}
                style={{ minHeight: '44px', padding: '9px 14px', borderRadius: '999px', border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', cursor: workspaceActions.reset.disabled ? 'not-allowed' : 'pointer', opacity: workspaceActions.reset.disabled ? 0.55 : 1 }}
              >
                {resettingQuestion ? STARTING_OVER : <><span aria-hidden="true">↺ </span>{START_QUESTION_OVER}</>}
              </button>
            </span>
          ) : null}
        </>
      ) : null}
    </>
  );

  // What the student wrote, for the closed card (RUN-6): the parts of the
  // final attempt as graded on this device, when each carries its typed
  // response. A tool's work is reviewed by its own panel, so it shows none.
  // A Graphing line reads as the student's readout writes it, y = x, never
  // the stored record's y = 1x + 0 (GR30, storedLineText.js). A part the
  // grader does not mark (`graded: false`: an Open Sort group's names, a line
  // the points only describe) carries neither ✓ nor ✗ (GR16).
  const closedYourAnswer = isExpired && gradedForDisplay && gradedForDisplay.feedback === feedback
    ? (gradedForDisplay.grading?.parts || [])
      .filter((part) => typeof part?.response === 'string' && part.response.trim())
      .map((part, index) => ({ key: String(part.id ?? part.label ?? index), label: String(part.label || ''), response: readableStoredResponseLatex(part.response, processedQuestion), isText: responseIsProse(part.response, (processedQuestion?.answerFields || []).find((field) => String(field?.id) === String(part.id))), isCorrect: part.graded !== false && typeof part.isCorrect === 'boolean' ? part.isCorrect : null }))
    : [];
  // HELP-18. Before the single try of a choice-only item, say so (and that a
  // hint is there — the hint control's own release rule decides that); after
  // it, the author's reason for the option the student chose, where the
  // worked solution may be shown.
  const oneTryLine = oneTryNotice({
    question: processedQuestion,
    maximumAttempts: resolvedMaximumAttempts,
    attemptCount: record.attemptCount,
    open: !locked,
    immediateFeedback: showOutcomeFeedback && resolvedActivityPolicy?.feedback === 'immediate',
    hintAvailable: hintState.canRevealNext,
  });
  const choiceReasons = (isCorrect || isExpired) && feedbackOpen && gradedForDisplay && gradedForDisplay.feedback === feedback
    ? chosenOptionReasons({ question: processedQuestion, parts: gradedForDisplay.grading?.parts })
    : [];
  const choiceReasonBlock = choiceReasons.length > 0 ? (
    <div data-choice-reasons="" style={{ marginTop: '12px', display: 'grid', gap: '6px', color: 'var(--mm-text)', textAlign: 'left' }}>
      {choiceReasons.map((reason) => (
        <p key={reason.id} style={{ margin: 0, lineHeight: 1.5 }}>
          <strong>{choiceReasons.length > 1 ? `${reason.label} — you chose “${reason.chosen}”: ` : `You chose “${reason.chosen}”: `}</strong>
          <MathText>{reason.rationale}</MathText>
          <SupportedTextActions text={`You chose ${reason.chosen}. ${reason.rationale}`} readAloud={supportedTextReadAloud} translation={supportedTextTranslation} label="the reason" onEvidence={reportSupportedTextUse} />
        </p>
      ))}
    </div>
  ) : null;

  // Part by part in the worked solution (HELP-11): with the rows there, the
  // card does not list the same answers a second time above them.
  const closedPartRowsShown = isExpired && feedbackOpen && reviewAvailable && !isToolQuestion
    && buildPartReviewRows({ question: processedQuestion, parts: closedYourAnswer }).length > 0;

  /*
   * "PRACTISE ONE LIKE THIS (NO SCORE)" (HELP-1 / D3, HELP-9). Under the worked
   * solution of a Classwork or Practice item that closed on a miss: a sibling
   * from the item's question family, answered with its own feedback inside
   * PracticeLikeThis and kept there — never this item's attempt, grade or
   * evidence. Never on a Warm-Up (Recovery), DOL, quiz or test, nor on a
   * server-graded host. An item without a sibling shows nothing.
   */
  const practiceOffered = practiceLikeThisOffered({
    hostAllows: practiceLikeThisAllowed,
    activityRole: explicitActivityRole,
    closedOnMiss: isExpired && !isCorrect,
    feedbackOpen,
    hintsAllowed: toolHintsAllowed,
    serverGraded,
  });
  const practiceLikeThis = practiceOffered ? (
    <QuestionSupplementBoundary stage="practice-like-this" context={failureContext} draftKey={draftKey} resetKey={supplementResetKey} fallback={null}>
      {/* The practice is live work beside a closed question: its math boxes
          keep their keypad (MathInput hides it on a closed question). */}
      <QuestionLifecycleProvider terminal={false}>
        <PracticeLikeThis
          question={processedQuestion}
          seed={Number(record.variantIndex) || 0}
          avoidPrompts={similarExample ? [similarExample.prompt] : []}
          readAloud={supportedTextReadAloud}
          translation={supportedTextTranslation}
        />
      </QuestionLifecycleProvider>
    </QuestionSupplementBoundary>
  ) : null;

  /*
   * THE WORKED SOLUTION OF A CLOSED QUESTION (SolutionReviewPanel.jsx) — one
   * panel for every question type and tool, shown once the question is closed
   * (correct or out of attempts) and outcome feedback is open; never while it
   * can still be answered. A closed question stays a question: the review
   * renders outside the module's boundary, inside its own
   * (QuestionSupplementBoundary.jsx — lmr-wu-1's review once took the whole
   * question with it).
   */
  const closedReview = (isCorrect || isExpired) && feedbackOpen ? (
    <QuestionSupplementBoundary
      stage="solution-review"
      context={failureContext}
      draftKey={draftKey}
      resetKey={supplementResetKey}
      fallback={<p role="status" style={{ margin: '10px 0 0' }}>The worked solution for this question could not be shown here. Your answers, tries and grade are kept exactly as they are.</p>}
    >
      <SolutionReviewPanel
        question={processedQuestion}
        isToolQuestion={isToolQuestion}
        wasCorrect={isCorrect}
        incorrectParts={feedback?.incorrectParts || []}
        yourParts={closedYourAnswer}
        readAloud={supportedTextReadAloud}
        translation={supportedTextTranslation}
        onSupportEvidence={reportSupportedTextUse}
      />
    </QuestionSupplementBoundary>
  ) : null;

  const questionContextPanel = (
    <div className="mathmaster-question-context-panel">
      {/* ONE TRY, SAID BEFORE IT IS SPENT (HELP-18). Shown with declutter too:
          an inclusion student needs it most. */}
      {oneTryLine && (
        <p data-one-try-notice="" style={{ margin: '0 0 8px', padding: '8px 12px', borderRadius: '8px', background: 'var(--mm-surface-tint)', border: '1px solid var(--mm-tint-border)', color: 'var(--mm-text)', fontWeight: 700, textAlign: 'left' }}>
          {oneTryLine}
          {/* HELP-17: the hint's cost, in the one sentence every offer uses. */}
          {hintState.canRevealNext && <span data-hint-cost-note=""> {hintCostSentence(hintCostNote)}</span>}
          {hintState.canRevealNext && (
            <button type="button" onClick={() => revealNextHint('top')} style={{ marginLeft: 8, minHeight: 36, padding: '6px 12px', borderRadius: 999, border: '1px solid var(--mm-primary-border)', background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontWeight: 800, cursor: 'pointer' }}>Show a hint</button>
          )}
        </p>
      )}
      {/* ONE LINE, NOT TWO SAYING THE SAME THING.
          This panel used to read "3 attempts on this question" on the left and
          "Variant 1 · 3 of 3 attempts remaining" on the right — the same fact
          twice, in a full-width box, above every question. The variant number
          is a content-authoring detail no student can act on, so it is gone from
          the student's view entirely; the remaining-attempts count is the part
          that changes their decision and is all that is left. */}
      {/* NOT BEFORE A TRY IS USED (2026-12-02). "3 of 3 tries left" stood above
          every untouched question while Submit said the same ("uses 1 of 3
          tries"). The strip is drawn once it has something Submit does not
          say: a try is spent, partial credit is held, or the question's
          state (complete, closed, locked, submitted). */}
      {!supportPresentation.declutter && ((showTriesCount && triesStripHasNews) || stripNamesState) && (
        // Not a live region: the result of a submit is said once, by the
        // outcome (or the closed card), which carries the tries left. Up to
        // five regions changed together on one correct answer.
        <div
          className="mathmaster-question-attempt-strip"
          data-last-try={tryCost.kind === 'last' && !locked ? 'true' : undefined}
          style={{
            border: `${tryCost.kind === 'last' && !locked ? 2 : 1}px solid ${assignmentLocked && !terminalFeedbackHidden && record.status !== 'correct' && !isExpired ? 'var(--mm-border-strong)' : terminalFeedbackHidden ? 'var(--mm-tint-border)' : (record.status === 'attempted' || (record.status === 'expired' && !isExpired)) ? '#f9ab00' : isExpired ? 'var(--mm-error-border-soft)' : record.status === 'correct' ? 'var(--mm-success-border)' : 'var(--mm-tint-border)'}`,
            background: terminalFeedbackHidden ? 'var(--mm-surface-tint)' : (record.status === 'attempted' || (record.status === 'expired' && !isExpired)) ? 'var(--mm-warning-bg)' : isExpired ? 'var(--mm-error-bg)' : record.status === 'correct' ? 'var(--mm-success-bg)' : 'var(--mm-surface-tint)',
            color: 'var(--mm-text)',
          }}
        >
          <strong>
            {terminalFeedbackHidden
              ? 'Response submitted'
              : record.status === 'correct'
                ? 'Question complete'
                : isExpired
                  ? 'This question is closed'
                  // A locked question (Warm-Up after the period, closed section,
                  // ended DOL) rendered every control disabled under "3 of 3
                  // tries left"; the reason sat ~1470px below, past the tool
                  // (live QA, 1536×900). The reason belongs where the student
                  // lands.
                  : assignmentLocked
                    ? (assignmentLockedMessage || 'This assignment is closed. Your saved response is available for review.')
                    : triesLeftText({ maximumAttempts: resolvedMaximumAttempts, remainingAttempts })}
          </strong>
          {globalThis.__LATE_POINTS__ && !terminalFeedbackHidden ? <Suspense fallback={null}><LateWords part="answer" record={record} /></Suspense> : terminalFeedbackHidden && <span className="mathmaster-attempt-detail">Feedback opens later</span>}
          {!terminalFeedbackHidden && record.bestPartialCredit > 0 && record.status !== 'correct' && (
            <span className="mathmaster-attempt-detail" data-partial-credit="">
              {record.bestPartialCredit}% partial credit so far
              {/* Which parts are still wrong steers the remaining attempts, so
                  it follows the same gate as the miss message and the review:
                  a released quiz or test item that can still be answered gets
                  the percentage only (PR #462 review). */}
              {feedbackOpen && partialBreakdown ? <span className="mathmaster-attempt-detail-breakdown"> · {partialBreakdown}</span> : null}
            </span>
          )}
        </div>
      )}

      {/* Decluttered: the tries left, and nothing else of the strip above. */}
      {supportPresentation.declutter && showTriesCount && triesStripHasNews && !stripNamesState && (
        <p data-tries-left="" style={{ margin: '0 0 8px', color: 'var(--mm-text)', fontWeight: 700 }}>
          {triesLeftText({ maximumAttempts: resolvedMaximumAttempts, remainingAttempts })}
        </p>
      )}

      {/* One quiet line in the student's words. It was a full-weight banner in
          grading vocabulary ("records the daily DOL grade during the active
          class window"), louder than the task it sat under. */}
      {globalThis.__LATE_POINTS__ && !dolMode && supportPresentation.declutter && !terminalFeedbackHidden ? <Suspense fallback={null}><LateWords part="answer" record={record} /></Suspense> : dolMode && <div style={{ margin: '0 auto 12px', maxWidth: '860px', padding: '7px 12px', borderRadius: '10px', background: 'var(--mm-accent-soft)', color: 'var(--mm-accent-text)', fontSize: 'calc(14 * var(--mm-px))', fontWeight: 800 }}>Exit ticket · this question counts toward today&apos;s exit ticket grade.</div>}
      {/* The question's grade weight is not drawn above the work (2026-12-02):
          nothing a student does on the question changes with it. The
          assignment says it in its overview and in the phone's status panel
          (assignmentWorkspaceView.jsx), and Notes says it here (below). */}

      {formulaAnchor && supportPresentation.inclusion && (
        <aside style={{ position: 'sticky', top: '8px', zIndex: 4, margin: '0 0 12px auto', width: 'fit-content', maxWidth: '100%', padding: '10px 14px', borderRadius: '10px', background: 'var(--mm-warning-soft)', border: '1px solid #f9ab00', color: 'var(--mm-warning-text)', boxShadow: '0 4px 12px rgba(95,68,0,0.12)' }}>
          <strong style={{ display: 'block', fontSize: 'calc(12 * var(--mm-px))', marginBottom: '4px' }}>A formula you can use</strong>
          <MathDisplay value={formulaAnchor} format="latex" />
        </aside>
      )}

      {contextScaffoldEnabled && !contextScaffoldComplete && !locked && (
        <ProblemUnderstandingPanel
          context={processedQuestion.context}
          onScaffoldComplete={() => {
            setContextScaffoldUsed(true);
            setContextScaffoldComplete(true);
          }}
        />
      )}
      {contextScaffoldEnabled && !referenceInfo && (contextScaffoldComplete || locked) && (
        <aside style={{ maxWidth: '860px', margin: '0 auto 18px', padding: '12px 15px', border: '1px solid var(--mm-tint-border)', borderRadius: '10px', background: 'var(--mm-surface-tint)', textAlign: 'left', color: 'var(--mm-text)' }}>
          <strong style={{ color: 'var(--mm-primary-text)' }}>Context:</strong> {processedQuestion.context.scenario}
        </aside>
      )}

    </div>
  );


  /*
   * THE RESULTS OF A SUBMIT LIVE IN THE WORK AREA (student pass 3, RUN-1).
   * Everything a submit produces — the outcome, the dimmed last try, "See why
   * it works", the closed card with the worked solution, the section
   * milestone, the way on — used to render after the question container. On a
   * phone that container is a fixed full-height box that clips, so none of it
   * could be reached (the outcome sat at y=869 of an 844px screen, the worked
   * solution at y=1244); on a Chromebook it landed under the sticky action
   * bar. It renders inside the work area now, which scrolls on a phone, beside
   * the tool rather than over it (the back-up step still covers only the
   * tool). Nothing is drawn over the answer a student got right. The element carrying the result is brought
   * into view once per submit (attemptResultsReveal.js).
   */
  const previousMissHintOffered = Boolean(previousMiss && hintOfferedAfterMiss({ attemptNumber: Number(previousMiss.attempt) || record.attemptCount, hintsAvailable: hintState.canRevealNext, open: !locked }));
  const attemptResults = (
    <div ref={attemptResultsRef} className="mathmaster-attempt-results" data-attempt-results="">
      {sameIncorrectResponse && !isMultipart && !locked && (
        <p style={{ marginTop: '10px', color: 'var(--mm-text-muted)', fontWeight: 'bold' }}>{sameAnswerAgainText({ maximumAttempts: resolvedMaximumAttempts })}</p>
      )}

      {/* A question the server cannot grade is not quietly marked wrong: the
          student is told it was not submitted, which is what happened. */}
      {feedback?.blocked && (
        <div role="alert" {...ATTEMPT_RESULT_FOCUS} style={{ margin: '25px auto 0', padding: '15px', maxWidth: '700px', borderRadius: '8px', background: 'var(--mm-warning-bg)', border: '1px solid #f9ab00', color: 'var(--mm-warning-text)', fontSize: 'calc(15 * var(--mm-px))', fontWeight: 'bold' }}>
          {feedback.message}
        </div>
      )}

      {/* role="status": the attempt outcome ("Not quite. You have 2 attempts
          remaining") was the one grading message a screen reader never heard —
          only the Correct overlay was a live region (platform quirks audit).
          Rendered only when outcome feedback is allowed, so a DOL stays silent.
          A registry tool that showed its own verdict shows this outcome beside
          it instead (`outcomeInTool`, PQ-022): one place, one announcement.
          A closed question says it once, in the closed card below (RUN-6). */}
      {feedback && !feedback.blocked && showOutcomeFeedback && !outcomeInTool && !isExpired && (
        <div role="status" {...(isCorrect && sectionComplete ? {} : ATTEMPT_RESULT_FOCUS)} style={{ margin: '25px auto 0', padding: '15px', maxWidth: '700px', borderRadius: '8px', backgroundColor: feedback.isCorrect ? 'var(--mm-success-bg)' : 'var(--mm-error-bg)', color: feedback.isCorrect ? 'var(--mm-success-text)' : 'var(--mm-error-text)', fontSize: 'calc(16 * var(--mm-px))', fontWeight: 'bold' }}>
          {/* After a miss the most specific sentence comes first (browser
              check of the Thanksgiving packets, 2026-11-21): the miss's own
              message, then the generic "Not quite. You can try again…". */}
          {missSpecificFirst ? (
            <div data-miss-feedback={missDetail?.source || ''} data-miss-feedback-first="" style={{ marginBottom: '9px', paddingBottom: '9px', borderBottom: '1px solid rgba(197,34,31,0.24)', fontWeight: 600 }}>
              {attemptOutcomeSpecific}
              <SupportedTextActions text={attemptOutcomeSpecific} readAloud={supportedTextReadAloud} translation={supportedTextTranslation} label="the feedback" onEvidence={reportSupportedTextUse} />
            </div>
          ) : null}
          {attemptOutcomeText}
          {sectionMilestoneWords ? <span style={VISUALLY_HIDDEN}> {sectionMilestoneWords}</span> : null}
          {!feedback.isCorrect && isComposed && workflowSubmissionReview?.parts?.some((part) => part?.graded !== false && !part?.isCorrect) && (
            <div style={{ marginTop: '9px', paddingTop: '9px', borderTop: '1px solid rgba(197,34,31,0.24)' }}>
              The red steps above are the specific responses that need revision. MathMaster moved you to the first one.{composedReasonsNote(workflowSubmissionReview)}
            </div>
          )}
          {attemptOutcomeSpecific && !missSpecificFirst && (
            <div data-miss-feedback={missDetail?.source || ''} style={{ marginTop: '9px', paddingTop: '9px', borderTop: '1px solid rgba(197,34,31,0.24)', fontWeight: 600 }}>
              {attemptOutcomeSpecific}
              <SupportedTextActions text={attemptOutcomeSpecific} readAloud={supportedTextReadAloud} translation={supportedTextTranslation} label="the feedback" onEvidence={reportSupportedTextUse} />
            </div>
          )}
          {attemptOutcomeFocus && (
            <div style={{ marginTop: '9px', paddingTop: '9px', borderTop: '1px solid rgba(197,34,31,0.24)' }}>{attemptOutcomeFocus}</div>
          )}
          {correctNote && (
            <div data-correct-note="common-factor" style={{ marginTop: '9px', paddingTop: '9px', borderTop: '1px solid rgba(24,128,56,0.24)', fontWeight: 600 }}>
              {correctNote}
              <SupportedTextActions text={correctNote} readAloud={supportedTextReadAloud} translation={supportedTextTranslation} label="the note" onEvidence={reportSupportedTextUse} />
            </div>
          )}
          {(attemptHintOffered || attemptSimilarOffered) && (
            <div style={{ marginTop: '9px', paddingTop: '9px', borderTop: '1px solid rgba(197,34,31,0.24)', fontWeight: 600 }}>
              {attemptHintOffered ? <>A hint is ready if you want one. {hintCostSentence(hintCostNote)}{' '}
              <button type="button" onClick={() => revealNextHint('results')} style={HINT_OFFER_BUTTON_STYLE}>Show a hint</button></> : null}
              {attemptSimilarOffered ? <button type="button" data-similar-offer="" onClick={() => openSimilarExample('results')} style={HINT_OFFER_BUTTON_STYLE}>See a similar problem worked</button> : null}
            </div>
          )}
        </div>
      )}

      {/* "YOUR LAST TRY", DIMMED (HELP-8). The first keystroke after a miss
          clears the live verdict; the words the student was reading stay
          until the next submit, so fixing the answer does not erase what to
          fix. Display only, and not a live region: it was announced when it
          was new. */}
      {!feedback && previousMiss && !locked && showOutcomeFeedback && (
        <div className="mathmaster-previous-miss" data-attempt-feedback="previous" style={{ margin: '25px auto 0', padding: '12px 15px', maxWidth: '700px', boxSizing: 'border-box', borderRadius: '8px', border: '1px dashed var(--mm-border-strong)', background: 'var(--mm-surface-tint)', color: 'var(--mm-text-muted)', fontSize: 'calc(15 * var(--mm-px))', fontWeight: 700, textAlign: 'left' }}>
          <span style={{ display: 'block', marginBottom: '4px', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Your last try</span>
          {previousMiss.specific ? <div style={{ marginBottom: '6px' }}>{previousMiss.specific}</div> : null}
          {previousMiss.text}
          {previousMiss.focus ? <div style={{ marginTop: '6px' }}>{previousMiss.focus}</div> : null}
          {(previousMissHintOffered || similarOffered) && (
            <div style={{ marginTop: '8px' }}>
              {previousMissHintOffered ? <>A hint is ready if you want one. {hintCostSentence(hintCostNote)}{' '}
              <button type="button" onClick={() => revealNextHint('results')} style={HINT_OFFER_BUTTON_STYLE}>Show a hint</button></> : null}
              {similarOffered ? <button type="button" data-similar-offer="" onClick={() => openSimilarExample('results')} style={HINT_OFFER_BUTTON_STYLE}>See a similar problem worked</button> : null}
            </div>
          )}
        </div>
      )}

      {/* THE HINT, WHERE THE STUDENT ASKED FOR IT (FB10). "Show a hint" under a
          miss opens the panel here, beneath the card that offered it, instead
          of at the top of the work area: the hint arrives where the student is
          looking, the page does not jump up to it, and Check stays in reach.
          The same panel, drawn in one place at a time (see hintPanelPlace). */}
      {/* Said to a screen reader when Classwork opens an example by itself:
          empty when the question mounts, filled as it opens. Only where an
          example can open by itself, so never on a DOL, quiz or test, and
          not on a closed question, whose one live region is its result. */}
      {exampleRule.opensByItself && !locked ? (
        <div role="status" aria-live="polite" data-example-announcement="" style={SR_ONLY_STYLE}>{exampleAnnouncement}</div>
      ) : null}
      {hintPanelOpen && hintPanelPlace === 'results' && hintPanel ? (
        <div ref={hintPanelRef} className="mathmaster-hint-panel" data-hint-panel-place="results" style={{ margin: '16px auto 0', maxWidth: '700px', boxSizing: 'border-box', padding: '14px 16px', borderRadius: 12, border: '1px solid var(--mm-primary-border)', background: 'var(--mm-surface)', boxShadow: '0 4px 14px rgba(26,115,232,0.10)', scrollMarginBottom: 12 }}>
          {hintPanel}
        </div>
      ) : null}

      {isCorrect && choiceReasonBlock}

      {isCorrect && feedbackOpen && reviewAvailable && (
        <details data-correct-review="" style={{ margin: '14px auto 0', maxWidth: '860px', textAlign: 'left' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 800, color: 'var(--mm-primary-text)', minHeight: 32 }}>See why it works</summary>
          {closedReview}
        </details>
      )}

      {/* ONE CLOSED CARD (RUN-6). A final miss used to stack five "closed"
          messages, and the big "Next Question" card came before the worked
          solution, so Enter skipped the one thing a closed question still
          teaches. Now: the verdict once, what the student wrote, the worked
          solution, a new problem where that is allowed. The way on is Next in the
          action bar. A neutral panel, not
          a red box: the solution is to be read. A CLOSED QUESTION STAYS A
          QUESTION: the review renders from the question's data, outside the
          module's boundary (QuestionSupplementBoundary.jsx). */}
      {isExpired && showOutcomeFeedback && (
        <section ref={closedCardRef} tabIndex={-1} className="mathmaster-closed-question-card" data-closed-question-card="" aria-label="Closed question review" style={{ outlineOffset: '3px',  margin: '25px auto 0', padding: '16px 18px', maxWidth: '760px', boxSizing: 'border-box', borderRadius: '12px', border: '1px solid var(--mm-border-soft)', borderLeft: `6px solid ${expiredAlmost ? '#f9ab00' : '#d93025'}`, background: 'var(--mm-surface)', color: 'var(--mm-text)', textAlign: 'left', position: 'relative', zIndex: 45 }}>
          <div role="status" {...ATTEMPT_RESULT_FOCUS} style={{ color: expiredAlmost ? 'var(--mm-warning-text)' : 'var(--mm-error-text)', fontSize: 'calc(16 * var(--mm-px))', fontWeight: 'bold' }}>
            {feedback && !feedback.blocked && attemptOutcomeText
              ? attemptOutcomeText
              : `This question is closed after ${resolvedMaximumAttempts} ${resolvedMaximumAttempts === 1 ? 'try' : 'tries'}.`}
            {sectionMilestoneWords ? <span style={VISUALLY_HIDDEN}> {sectionMilestoneWords}</span> : null}
            {attemptOutcomeSpecific && (
              <div data-miss-feedback={missDetail?.source || ''} style={{ marginTop: '9px', paddingTop: '9px', borderTop: '1px solid var(--mm-border-soft)', color: 'var(--mm-text)', fontWeight: 600 }}>
                {attemptOutcomeSpecific}
                <SupportedTextActions text={attemptOutcomeSpecific} readAloud={supportedTextReadAloud} translation={supportedTextTranslation} label="the feedback" onEvidence={reportSupportedTextUse} />
              </div>
            )}
          </div>
          {closedYourAnswer.length > 0 && !closedPartRowsShown && (
            <div data-your-answer="" style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 14px', color: 'var(--mm-text)' }}>
              <strong>{closedYourAnswer.length === 1 ? 'Your answer:' : 'Your answers:'}</strong>
              {closedYourAnswer.map((part) => (
                <span key={part.key} style={{ display: 'inline-flex', alignItems: 'baseline', gap: '6px' }}>
                  {closedYourAnswer.length > 1 && part.label ? <span style={{ color: 'var(--mm-text-muted)', fontWeight: 700 }}>{part.label}</span> : null}
                  {part.isText ? <MathText>{part.response}</MathText> : <MathDisplay value={part.response} format="latex" />}
                  {part.isCorrect === true ? <span role="img" aria-label="correct" style={{ color: 'var(--mm-success-text)', fontWeight: 900 }}>✓</span> : part.isCorrect === false ? <span role="img" aria-label="not correct" style={{ color: 'var(--mm-error-text)', fontWeight: 900 }}>✗</span> : null}
                </span>
              ))}
            </div>
          )}
          {choiceReasonBlock}
          {closedReview}
          {practiceLikeThis}
          {resolvedActivityPolicy?.allowReplacement && (
            <>
              <p style={{ margin: '8px 0 14px' }}>{reviewAvailable && feedbackOpen ? 'Review the solution, then request' : 'Request'} a new problem at the same difficulty.</p>
              <button type="button" onClick={handleRequestNewQuestion} disabled={requesting || assignmentLocked} style={{ padding: '11px 18px', border: 'none', borderRadius: '8px', background: requesting || assignmentLocked ? 'var(--mm-surface-control-strong)' : '#1a73e8', color: requesting || assignmentLocked ? 'var(--mm-disabled-text)' : '#fff', fontWeight: 'bold', cursor: requesting || assignmentLocked ? 'not-allowed' : 'pointer' }}>
                {requesting ? 'Creating New Question…' : 'Request New Question'}
              </button>
              {replacementNotice && <p role="alert" data-replacement-not-queued="" style={{ margin: '10px 0 0', color: 'var(--mm-error-text)', fontWeight: 700 }}>{replacementNotice}</p>}
            </>
          )}
        </section>
      )}

      {/* THE SECTION IS DONE AT ANY ACCURACY (RUN-12): a section that ended
          on a miss got no card, only a bar button. Shown after the closed
          card's worked solution. Not a live region: the outcome or the closed
          card already says "<section> complete" with the result. */}
      {(isCorrect || isExpired) && sectionComplete && (showOutcomeFeedback || terminalFeedbackHidden) && (
        <section
          {...(isCorrect && showOutcomeFeedback ? ATTEMPT_RESULT_FOCUS : {})}
          className={`mathmaster-section-completion-card${sectionCompletionCelebrating ? ' is-celebrating' : ''}`}
          aria-label={`${sectionLabel || 'Section'} complete`}
        >
          <div className="mathmaster-section-completion-icon" aria-hidden="true">✓</div>
          <div className="mathmaster-section-completion-copy">
            <span>Section milestone</span>
            <strong>{String(sectionLabel || 'Section').toUpperCase()} COMPLETE</strong>
            <small>You completed all {sectionQuestionCount || ''} {sectionLabel || 'section'} question{Number(sectionQuestionCount) === 1 ? '' : 's'}.</small>
          </div>
          {typeof onContinueSection === 'function' ? (
            <div className="mathmaster-section-completion-actions">
              <button type="button" onClick={onContinueSection} aria-keyshortcuts="Enter" className="mathmaster-section-completion-continue">
                <span>Continue to {continueSectionLabel || 'next section'}</span>
                <span aria-hidden="true">→</span>
              </button>
              <small style={{ display: 'block', marginTop: 6, color: 'var(--mm-text-muted)', fontWeight: 750, textAlign: 'center' }}>{ENTER_TO_CONTINUE_HINT}</small>
            </div>
          ) : (
            <div className="mathmaster-section-completion-done">All currently available sections are complete.</div>
          )}
        </section>
      )}

      {/* ONE WAY ON (polish walk, row 415): Next question is the action bar's
          button, where Submit was. No card repeats it here. */}

      {/* NOTHING WORKABLE AHEAD, A QUESTION SKIPPED (RUN-12): the way back to
          it, and why. */}
      {locked && closedQuestionWayOn?.kind === 'back' && (
        <div role="navigation" aria-label="Go back to a question you skipped" style={{ margin: '16px auto 6px', maxWidth: '700px', position: 'relative', zIndex: 50 }}>
          <button
            type="button"
            onClick={closedQuestionWayOn.onClick}
            aria-keyshortcuts="Enter"
            className="mathmaster-go-back-question"
            style={{ width: '100%', minHeight: '56px', padding: '12px 18px', border: '2px solid var(--mm-primary-border)', borderRadius: '14px', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left', fontWeight: 900, fontSize: 'calc(17 * var(--mm-px))' }}
          >
            <span aria-hidden="true">←</span>
            <span>
              {closedQuestionWayOn.label}
              <span style={{ display: 'block', marginTop: '3px', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-muted)' }}>{ENTER_TO_CONTINUE_HINT}</span>
            </span>
          </button>
        </div>
      )}

      {terminalFeedbackHidden && (
        <div role="status" {...ATTEMPT_RESULT_FOCUS} style={{ margin: '25px auto 0', padding: '15px', maxWidth: '700px', borderRadius: '8px', background: 'var(--mm-primary-subtle)', color: 'var(--mm-primary-text)', border: '1px solid var(--mm-primary-border)', fontSize: 'calc(15 * var(--mm-px))', fontWeight: 'bold' }}>
          {heldFeedbackMessage}
          {sectionMilestoneWords ? <span style={VISUALLY_HIDDEN}> {sectionMilestoneWords}</span> : null}
        </div>
      )}

      {assignmentLocked && !isCorrect && !isExpired && !lockReasonInAttemptStrip && (
        <div style={{ margin: '25px auto 0', padding: '18px', maxWidth: '700px', borderRadius: '10px', border: '2px solid #5f6368', background: 'var(--mm-surface-control)', color: 'var(--mm-text)' }}><strong>{assignmentLockedMessage || 'This assignment is permanently closed.'}</strong>{!assignmentLockedMessage && ' The saved response is available for review, but no changes or submissions are allowed.'}</div>
      )}
    </div>
  );

  // Figure descriptions read positions exactly when the worked solution is
  // shown: the closedReview gate (closed AND feedbackOpen, which on a DOL
  // needs the assignment's release). Never from a lock alone — an ended DOL, a
  // waiting Warm-Up, a locked section — and never on a closed DOL item before
  // release, which a teacher's extra try can reopen (W5-2 review S1, S1').
  const positionsReadable = Boolean((isCorrect || isExpired) && feedbackOpen);

  return (
    <DeferredFocusProvider authority={focusAuthority}>
    <QuestionLifecycleProvider terminal={locked} positionsReadable={positionsReadable}>
    <GraphReadOutProvider enabled={graphReadOut} onReadOut={reportGraphReadOut}>
    <WorkViewUndoProvider register={setUndoController} baseController={baseUndoController} resetKey={`${processedQuestion?.questionId ?? processedQuestion?.id ?? processedQuestion?.prompt ?? 'question'}|${questionResetVersion}`}>
    <KeypadConstantsProvider constants={keypadConstants}>
    <div
      ref={questionEngineRef}
      data-directions-in-notes={toolDirections ? 'true' : undefined}
      data-presentation={hostToolbar ? 'staar' : undefined}
      className={`mathmaster-question-engine mathmaster-question-engine-has-anchor ${supportPresentation.highContrast ? 'mathmaster-support-high-contrast' : ''} ${supportPresentation.largeText ? 'mathmaster-support-large-text' : ''}`}
      // Any press, keystroke or edit inside the question (portals included:
      // React delivers their events here too) is the student interacting.
      onPointerDownCapture={markStudentInteraction}
      onInputCapture={markStudentInteraction}
      onChangeCapture={markStudentInteraction}
      onKeyDownCapture={(event) => {
        markStudentInteraction();
        // THE ENTER CONTRACT (answerEntryUx.js), for the question as a whole.
        // A field that owns its own Enter (a MathInput with onSubmit, a stage
        // check) keeps it: this capture handler runs before theirs and must not
        // swallow it. Otherwise, with a submit available:
        //   incomplete           Enter moves to the next empty box
        //   one box, complete    Enter submits (the single-answer convention)
        //   several parts, a DOL
        //   or a one-try item    Enter brings Submit into focus; a second,
        //                        deliberate Enter presses it
        // Textareas, selects and the calculator keep Enter throughout. A part
        // is a typed box or any other answer control (a choice, a select, a
        // plane): a box beside a choice is not the whole answer.
        if (event.target?.closest?.('[data-mm-enter-owner]')) return;
        const multipart = isComposed || countAnswerParts(questionEngineRef.current) > 1;
        const deliberate = Boolean(dolMode) || resolvedMaximumAttempts <= 1;
        const intent = resolveQuestionEnterIntent({
          event,
          responseComplete: answerState.isComplete,
          canSubmit: shouldShowSubmit && !locked,
          // Counted, not read off the type: a one-box `multiAnswer` is a
          // single answer and keeps Enter-to-submit.
          multipart,
          deliberateSubmit: deliberate,
        });
        if (intent === 'none') return;
        if (intent === 'next-field') {
          // A composed question's stages own their Enter; only a plain form of
          // boxes gets "next box".
          if (isComposed) return;
          event.preventDefault();
          event.stopPropagation();
          const next = nextEmptyAnswerField(questionEngineRef.current, event.target);
          if (next) {
            focusForEnter(next);
            return;
          }
          // Every box on the page is filled, but this render has not caught up
          // with the keystroke just before Enter ("6⏎" typed quickly left the
          // question looking incomplete and Enter did nothing). Decide once the
          // answer state has caught up — a few frames — from fresh state.
          const deadline = performance.now() + 400;
          // Moving to Submit a few frames from now is a deferred focus like any
          // other: a press or key after this Enter means the student went on.
          const enterTicket = focusAuthority.ticket({ since: 'now', channel: 'enter' });
          const decideWhenCurrent = () => {
            const fresh = enterFreshRef.current;
            if (!fresh?.isComplete) {
              if (performance.now() < deadline) window.requestAnimationFrame(decideWhenCurrent);
              return;
            }
            if (fresh.submitDisabled) return;
            if (multipart || deliberate) {
              if (focusAuthority.isLive(enterTicket)) focusForEnter(submitButtonRef.current);
            } else fresh.handleSubmit();
          };
          window.requestAnimationFrame(decideWhenCurrent);
          return;
        }
        if (submitDisabled) return;
        event.preventDefault();
        event.stopPropagation();
        if (intent === 'focus-submit') focusForEnter(submitButtonRef.current);
        else handleSubmit();
      }}
      style={{ position: 'relative', padding: '10px', textAlign: 'center', fontFamily: 'sans-serif', overflow: 'visible' }}
    >
      <MobileViewportContainer
        originalTaskPrompt={processedQuestion?.prompt || processedQuestion?.scenario || 'Complete the math task.'}
        currentStagePrompt={taskContextPresentation.currentStagePrompt}
        // The learning goal is in the Notes where a question has them; beside the task otherwise.
        taskMeta={notesAvailable ? null : questionAlignmentPanel}
        taskContextPanel={questionReferencePanel}
        contextPanel={solverWorkspaceActive ? null : questionContextPanel}
        supportTray={supportTrayFor('assignment')}
        supportTrayAfterWork={languageTools.tools.length > 0 && (languageTools.universal?.length || 0) === languageTools.tools.length}
        workspaceMode={solverWorkspaceMode}
        workBar={questionWorkBar}
        toolWorkspace={(
      <WorkViewCapabilityProvider capabilities={{
        undo: { label:workspaceActions.undo.label, onAction:workspaceActions.undo.onClick, disabled:workspaceActions.undo.disabled, title:workspaceActions.undo.title },
        task: { text:processedQuestion?.prompt || processedQuestion?.scenario || 'Complete the math task.', authoritative:true },
        help: workViewPlatformHelp,
        instruction: taskContextPresentation.currentStagePrompt ? { text:taskContextPresentation.currentStagePrompt, authoritative:true } : null,
        // The same Language tools inside Work View, so an enlarged tool never
        // loses them (rendered only while that drawer is open).
        supports: languageTools.tools.length ? { label: LANGUAGE_TOOLS, render: () => supportTrayFor('enlarged') } : null,
        // "Information you need" in Work View too (TOOL-12): the question's own
        // content, so it stays on every activity, assessments included.
        reference: referenceInfo ? { content: <ReferenceInfoCard referenceInfo={referenceInfo} />, authoritative: true } : null,
        primaryActions: workspaceActions.submit ? [{ ...workspaceActions.submit, onAction:workspaceActions.submit.onClick }] : [],
        secondaryActions: [
          { ...workspaceActions.reset, onAction:workspaceActions.reset.onClick },
          { ...workspaceActions.scratchpad, onAction:workspaceActions.scratchpad.onClick },
          ...(workspaceActions.calculator ? [{ ...workspaceActions.calculator, onAction:workspaceActions.calculator.onClick }] : []),
          // The Notes pop-up opens over Work View too, so an enlarged tool keeps the lesson's cards.
          // Not for a tool's steps alone: Work View's Help already holds those, and a short
          // landscape phone has no room in this rail for a second way to the same thing.
          ...(lessonNotesAvailable ? [{ id: 'notes', label: `📓 ${NOTES_BUTTON_LABEL}`, onAction: openNotes, disabled: false, title: NOTES_BUTTON_TITLE }] : []),
        ],
      }}>
      <EnlargeableFigure
        label="Question Work View"
        // A phone gives the work the whole screen already: Work View adds nothing there (2026-12-02).
        hideOpenerOnPhone
        onToolDirections={setToolDirections}
        presentationKey={processedQuestion?.questionId ?? processedQuestion?.id ?? processedQuestion?.prompt ?? null}
        forceClosed={locked}
        // A closed question can be enlarged to look at (TOOL-13): the area
        // inside stays as closed as it is inline, the rail has no Submit,
        // Reset or Undo, and Help says the question is closed.
        reviewWhenClosed
        style={{ width: '100%' }}
      >
      <div
        className="mathmaster-question-tool-workspace"
        data-algebra-route={algebraWorkspaceRoute.route}
        data-algebra-engine={algebraWorkspaceRoute.engine || undefined}
        style={{ position: 'relative' }}
      >
        {/* THE CLOSED QUESTION'S VERDICT SITS IN THE FLOW, BESIDE THE OPENER.
            It used to float over the top-right corner (absolute, top 12 right
            12) — on "⤢ Enlarge question" and on the "Complete Each Part"
            heading at 1366x768 and 390x844 (release-candidate QA m7). Now it is
            the first row of the work: it stops short of the opener
            (--mm-work-view-opener-space, published by EnlargeableFigure) and
            the row is at least as tall as the opener's bottom edge, so nothing
            below it starts under the button either. Still shown only once the
            question is closed and outcome feedback is allowed. A right answer
            has it once the student comes back: just after the answer, the
            outcome below says "Correct!" itself. */}
        {(isExpired || cameBackRight) && showOutcomeFeedback && (
          <div
            className="mathmaster-closed-verdict-row"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              minHeight: 'var(--mm-work-view-opener-bottom, 0px)',
              marginRight: 'var(--mm-work-view-opener-space, 0px)',
              marginBottom: '8px',
            }}
          >
            {/* Not a live region: the closed card below says the verdict
                once (one announcement per result). */}
            <div
              className="mathmaster-closed-verdict"
              style={{
                maxWidth: '100%',
                boxSizing: 'border-box',
                padding: '8px 12px',
                borderRadius: '999px',
                border: `2px solid ${expiredAlmost ? '#f9ab00' : '#d93025'}`,
                background: expiredAlmost ? 'rgba(255,248,225,0.96)' : 'rgba(252,232,230,0.96)',
                color: expiredAlmost ? 'var(--mm-warning-text)' : 'var(--mm-error-text)',
                fontWeight: 900,
                boxShadow: '0 3px 10px rgba(0,0,0,0.12)',
                ...(cameBackRight ? { borderColor: 'var(--mm-success-border)', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' } : {}),
              }}
            >
              {cameBackRight ? 'Correct' : <>{expiredAlmost ? 'Almost' : 'Incorrect'}{reviewAvailable && feedbackOpen ? ' — review below' : ''}</>}
            </div>
          </div>
        )}
        {/* The reference cards and Guided Notes are not drawn here: they open
            from the work bar's Notes button, in a pop-up (notesOpen). */}
        {/* Inside the work area, not after the question container: on a
            phone that container is a fixed full-height box and anything after
            it is clipped (see the Next-question note in the action bar). */}
        {/* In a row of its own, which keeps the Enlarge button clear when
            it starts the work (WorkViewShell.css, student pass 3 HELP-21). */}
        {hintPanelOpen && hintPanelPlace === 'top' && hintPanel ? (
          <div className="mathmaster-top-panel-row">
            <div ref={hintPanelRef} className="mathmaster-hint-panel" style={{ padding: '14px 16px', borderRadius: 12, border: '1px solid var(--mm-primary-border)', background: 'var(--mm-surface)', boxShadow: '0 4px 14px rgba(26,115,232,0.10)' }}>
              {hintPanel}
            </div>
          </div>
        ) : null}
        {pausedByAnotherTab ? (
          <div className="mathmaster-top-panel-row">
            <div
              role="status"
              data-active-work-paused="true"
              className="mathmaster-paused-panel"
              style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, border: '1px solid var(--mm-info-border, var(--mm-primary-border))', background: 'var(--mm-info-bg, var(--mm-primary-soft))', color: 'var(--mm-text-strong)' }}
            >
              <span style={{ flex: '1 1 260px', lineHeight: 1.5 }}>
                <strong>This question is open in another tab.</strong> It is paused here so your work stays in one place.
              </span>
              <button
                type="button"
                onClick={() => {
                  // Take the question back, then re-read the latest saved work:
                  // the module remounts and loads its draft from storage.
                  activeWorkTab.continueHere();
                  setAnswerState(EMPTY_ANSWER_STATE);
                  setQuestionResetVersion((current) => current + 1);
                }}
                style={{ minHeight: 44, padding: '9px 16px', border: 0, borderRadius: 10, background: 'var(--mm-primary, #174ea6)', color: 'var(--mm-on-primary, #ffffff)', fontWeight: 800, cursor: 'pointer' }}
              >
                Continue here
              </button>
            </div>
          </div>
        ) : null}
        {resolutionFailurePanel || (
        // A module that could not render shows only its panel here, and that
        // panel's "Start this question fresh" must work on a closed question —
        // the case it was built for (RUN-13): the area is not disabled then.
        // data-work-view-area: what Work View opens on when the tool marks
        // nothing more precise (TOOL-13, workViewReveal.js).
        // A finished question's work is named as read-only for a screen
        // reader, which does not see the dimming (AX01).
        <fieldset disabled={workAreaClosed} data-work-view-area="true" aria-label={workAreaReadOnly ? READ_ONLY_WORK_AREA_LABEL : undefined} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          {/* Waiting work is `inert`, and it must be a boolean: React 19 reads
              inert="" as false, which left a completed answer's math field
              focused and editable (and swallowing the Enter that should
              continue). Finished work is read-only instead (AX01): the guard
              bound here stops the keys, a screen reader's click and the
              pastes that pointer-events, which only stops the mouse, cannot. */}
          <div aria-disabled={workAreaClosed ? 'true' : undefined} inert={workAreaInert ? true : undefined} data-work-read-only={workAreaReadOnly ? 'true' : undefined} data-work-closed={assignmentLocked && !isCorrect ? 'true' : undefined} ref={bindReadOnlyWorkArea} onPasteCapture={attemptSignals.onPasteCapture} style={{ pointerEvents: workAreaClosed ? 'none' : 'auto', opacity: moduleFailed ? 1 : locked ? 0.72 : scaffoldRequired || contextScaffoldRequired || pausedByAnotherTab ? 0.5 : 1 }}>
            <QuestionModuleBoundary
              key={moduleBoundaryKey}
              questionType={processedQuestion?.type}
              // The question too: an engine reused for the next item (My Math
              // Path) clears a failure the last item left in this boundary.
              resetKey={moduleFailureKey}
              context={{
                assignmentId,
                questionId: processedQuestion?.questionId ?? processedQuestion?.id ?? null,
                family: processedQuestion?.questionFamily?.id ?? question?.questionFamily?.id ?? familyDelivery?.familyId ?? null,
                activityRole,
                lifecycle: assignmentLocked ? 'section-locked' : isCorrect ? 'correct' : isExpired ? 'expired' : 'open',
                draftKey,
                variant: failureContext.variant,
                attempts: failureContext.attempts,
                origin: failureContext.origin,
                pinKind: failureContext.pinKind,
                pinRef: failureContext.pinRef,
              }}
              onRecover={draftKey && moduleRecoveries < 1 ? handleRecoverQuestionModule : null}
              onFailureChange={(failed) => setFailedModule(failed ? { key: moduleFailureKey, question: processedQuestion } : null)}
              failuresToHost={moduleFailuresToHost}
            >
              {/* The figures publish what they say to Read aloud, and write their
                  screen-reader descriptions in the reading's language (AX05). */}
              <FigureReadingPortProvider publish={publishFigureReading}>
                <FigureWordsProvider pack={figurePack}>{renderModule()}</FigureWordsProvider>
              </FigureReadingPortProvider>
            </QuestionModuleBoundary>
          </div>
        </fieldset>
        )}

        {scaffoldRequired && (
          // Not a page-wide modal (review of #463): it covers only the work
          // area, which is already disabled and inert beneath it, so Tab still
          // reaches the support tray (Read aloud, Translate), the calculator
          // and navigation — the tools the inclusion students who see it rely
          // on. Focus moves to its first choice when it appears; it closes
          // only by choosing the right step (no attempt spent).
          <section ref={scaffoldRef} role="region" aria-label="Let's back up" data-scaffold="" style={{ position: 'absolute', inset: 0, zIndex: 35, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'rgba(232,240,254,0.78)' }}>
            {/* The auto margin centres the card only while it fits the work area;
                a taller card starts at the top instead of rising out of it
                (WorkViewShell.css, "Let's back up" on a phone). */}
            <div style={{ width: 'min(560px, 94%)', margin: 'auto', padding: '24px', borderRadius: '16px', background: 'var(--mm-surface)', border: '3px solid #1a73e8', boxShadow: '0 20px 55px rgba(26,115,232,0.25)', textAlign: 'left' }}>
              <div style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-primary-text)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Let&apos;s back up</div>
              {/* A family's step writes its mathematics as $…$ (linearEquations):
                  drawn as mathematics, never as "$x$". */}
              <h2 style={{ margin: '8px 0 16px', color: 'var(--mm-text-strong)' }}><MathText>{backUpQuestionText(scaffold.prompt)}</MathText></h2>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {(scaffold.options || []).map((option) => (
                  <button key={option} type="button" onClick={() => { if (String(option) === String(scaffold.correct)) { setScaffoldComplete(true); setScaffoldMessage(''); } else setScaffoldMessage('Try the other choice. This support step does not use an attempt.'); }} style={{ padding: '11px 18px', borderRadius: '9px', border: '1px solid var(--mm-primary-border)', background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontWeight: 900, cursor: 'pointer' }}><MathText>{option}</MathText></button>
                ))}
              </div>
              {/* Read aloud and Translate on the question that blocks the work (pass 3, HELP-6). */}
              <SupportedTextActions text={[scaffold.prompt, ...(scaffold.options || []).map((option) => `${option}.`)].join('\n')} readAloud={supportedTextReadAloud} translation={supportedTextTranslation} label="the back-up question" onEvidence={reportSupportedTextUse} />
              {scaffoldMessage && <p style={{ margin: '14px 0 0', color: 'var(--mm-error-text)', fontWeight: 'bold' }}>{scaffoldMessage}</p>}
            </div>
          </section>
        )}

      </div>
      {attemptResults}
      </EnlargeableFigure>
      </WorkViewCapabilityProvider>
        )}
        actionButtons={!locked && shouldShowSubmit ? (
        <>
        {autoSendPending ? <span role="status" data-auto-send="" style={{ alignSelf: 'center', fontWeight: 700, color: 'var(--mm-success-text)' }}>Solved — sending your answer…</span> : null}
        <button
          ref={submitButtonRef}
          type="button"
          className={`mathmaster-bar-submit${submitShowsCost ? ' has-try-cost' : ''}${submitLastTry ? ' is-last-try' : ''}`}
          data-try-cost={submitShowsCost ? tryCost.kind : undefined}
          aria-label={submitLabel}
          aria-busy={followThroughLoading || undefined}
          onClick={handleSubmit}
          disabled={submitDisabled}
          style={{
            minHeight: '44px',
            padding: submitShowsCost ? '5px 20px' : '12px 24px',
            fontSize: 'calc(16 * var(--mm-px))',
            fontWeight: 'bold',
            // THE LAST TRY LOOKS LIKE ONE (RUN-4): amber, not the blue of every
            // other Submit, with its words on the button.
            border: submitLastTry && !submitDisabled ? '2px solid #f9ab00' : 'none',
            borderRadius: '8px',
            background: submitDisabled ? 'var(--mm-surface-control-strong)' : submitLastTry ? 'var(--mm-warning-bg)' : '#1a73e8',
            color: submitDisabled ? 'var(--mm-disabled-text)' : submitLastTry ? 'var(--mm-warning-text)' : 'white',
            cursor: submitDisabled ? 'not-allowed' : 'pointer',
            boxShadow: submitDisabled ? 'none' : '0 4px 6px rgba(26, 115, 232, 0.2)',
          }}
        >
          {/* "Submit" over its cost, two short lines: a phone's one-row bar
              has ~80px for it beside six icon tools, so the phone shows the
              short cost ("1 of 3 tries", "last try") and a wider screen the
              whole one. The full label is the button's accessible name. */}
          {submitShowsCost ? (
            <>
              <span className="mathmaster-submit-verb">Submit</span>
              <span className="mathmaster-submit-cost" aria-hidden="true">
                <span className="mathmaster-action-label-long">{tryCost.phrase}</span>
                <span className="mathmaster-action-label-short">{tryCost.short}</span>
              </span>
            </>
          ) : submitLabel}
        </button>
        </>
        ) : barContinueAction ? (
        // THE NEXT STEP GOES WHERE SUBMIT WAS, always on screen: a card after
        // the question sat below a phone's screen, out of reach (live QA round
        // 2), and repeated this button everywhere else (polish walk, row 415).
        <button
          ref={continueButtonRef}
          type="button"
          className="mathmaster-bar-continue"
          data-way-on={barContinueAction.kind}
          onClick={barContinueAction.onClick}
          aria-label={barContinueAction.label}
          aria-keyshortcuts="Enter"
          style={{ minHeight: '44px', padding: '12px 20px', fontSize: 'calc(16 * var(--mm-px))', fontWeight: 'bold', border: 'none', borderRadius: '8px', background: '#1a73e8', color: 'white', cursor: 'pointer', boxShadow: '0 4px 6px rgba(26, 115, 232, 0.2)', whiteSpace: 'nowrap' }}
        >
          {barContinueAction.kind === 'back'
            // "Go back to Practice Q1 (not answered)" is too long for the
            // phone's one-row bar: there it reads "← Go back", the start of
            // its accessible name (label in name, WCAG 2.5.3).
            ? <><span aria-hidden="true">← </span><span className="mathmaster-action-label-long">{barContinueAction.label}</span><span className="mathmaster-action-label-short">Go back</span></>
            : barActionLabel(barContinueAction.label)}
        </button>
        ) : null}
      />

      {/* A Digital SAT or ACT item's calculator is in the secure toolbar (H-19): the
          engine draws neither its keypad nor its graphing calculator. */}
      {!calculatorInToolbar && (() => {
        const keypadCalculator = (
          <CalculatorPanel
            policy={calculatorPolicy}
            estimationRequired={processedQuestion?.estimationRequired === true}
            onCalculatorOpened={markCalculatorOpened}
            open={calculatorOpen}
            onOpenChange={setCalculatorOpen}
            showLauncher={false}
            graphingUnavailable={graphingCalculatorFailed}
          />
        );
        return graphingCalculatorOffered && !(hostToolbar && keypadChosen) ? (
          <Suspense fallback={null}>
            <AssignmentGraphingCalculator
              open={calculatorOpen}
              onOpenChange={setCalculatorOpen}
              // Zeros, minimum and maximum: not where they would state the
              // answer before the assessment is released (calculatorPolicy.js).
              keyPoints={calculatorKeyPointsShown({ policy: calculatorPolicy, assessmentReviewReleased })}
              // How many solutions, an equation's solution point and where two
              // lines meet: practice and classwork only, never on an exit
              // ticket, quiz or test, even once released (calculatorPolicy.js).
              solutionHints={calculatorSolutionHintsShown({ policy: calculatorPolicy })}
              // The student's lines stay for the whole assignment (TL18).
              keepLinesKey={graphingLinesKeyFor(draftKey)}
              // The STAAR screen's chooser: back to "Choose a calculator".
              onSwitchCalculator={hostToolbar && onChooseCalculator ? () => { setCalculatorOpen(false); onChooseCalculator(); } : null}
              // Lower-left on the STAAR screen, as the test's; lower-right on an ordinary assignment.
              staar={hostToolbar}
              fallback={keypadCalculator}
              onUnavailable={markGraphingCalculatorFailed}
            />
          </Suspense>
        ) : keypadCalculator;
      })()}

      {referenceSheet ? (
        <Suspense fallback={null}>
          <AssignmentReferenceSheet sheet={referenceSheet} open={referenceSheetOpen} onOpenChange={setReferenceSheetOpen} roomRef={questionEngineRef} />
        </Suspense>
      ) : null}

      {/* THE WORKED EXAMPLE, IN A POP-UP OVER THE QUESTION (ExampleDialog.jsx).
          Only where the section offers one and the question is still open. */}
      {similarOpen && shownExample && helpControlAvailable ? (
        <ExampleDialog
          example={shownExample}
          openedByItself={exampleOpenedByItself}
          onDone={exampleYourTurn}
          whyThisStep={exampleRule.whyThisStep}
          spotTheMistake={shownExample?.faded === true ? null : spotTheMistake}
          onSpotTheMistake={() => setSpotTheMistakeUsed(true)}
          failure={exampleFailure}
          readAloud={supportedTextReadAloud}
          translation={supportedTextTranslation}
          onSupportEvidence={reportSupportedTextUse}
        />
      ) : null}

      {/* THE STUDENT'S NOTES, IN A POP-UP (owner decision 2026-12-02): the
          lesson's reference cards and Guided Notes, which used to sit in the
          page above the work. */}
      {notesOpen && notesAvailable ? (
        <SupportSheet
          title={lessonNotesAvailable ? NOTES_SHEET_TITLE : directionsOnly ? TOOL_DIRECTIONS_LABEL : DIRECTIONS_SHEET_TITLE}
          tone="notes"
          onClose={closeNotes}
          // Focus starts on the line at the top, whatever has loaded under it by then.
          initialFocusRef={notesLeadRef}
          data-notes-sheet=""
          footer={<button type="button" data-notes-done="" onClick={closeNotes} style={{ minHeight: 44, marginLeft: 'auto', padding: '9px 18px', borderRadius: 999, border: '2px solid var(--mm-accent-text)', background: 'var(--mm-accent-text)', color: 'var(--mm-on-primary)', fontWeight: 800, cursor: 'pointer' }}>{lessonNotesAvailable ? NOTES_DONE_LABEL : DIRECTIONS_DONE_LABEL}</button>}
        >
          <p ref={notesLeadRef} tabIndex={-1} data-notes-lead="" style={{ margin: 0, fontWeight: 700, lineHeight: 1.5, color: 'var(--mm-text-strong)' }}>{lessonNotesAvailable ? NOTES_WRITE_DOWN_TEXT : DIRECTIONS_LEAD_TEXT}</p>
          {classworkNotesCards}
          {lessonNotesAvailable ? referenceCards : null}
          {guidedNotesAvailable ? guidedCoach : null}
          {toolDirections ? (
            <TaskDirectionsOpen>
              <section data-notes-directions="" aria-label={DIRECTIONS_SHEET_TITLE} style={{ display: 'grid', gap: 6, padding: '12px 14px', borderRadius: 12, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface-tint)', textAlign: 'left' }}>
                {toolDirections}
              </section>
            </TaskDirectionsOpen>
          ) : null}
          {questionAlignmentPanel || questionGradeWeight !== 1 ? (
            <div data-notes-about="" style={{ display: 'grid', gap: 8, paddingTop: 10, borderTop: '1px solid var(--mm-tint-border)' }}>
              {questionAlignmentPanel}
              {questionGradeWeight !== 1 ? <p data-grade-weight="" style={{ margin: 0, color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))' }}>{gradeWeightSentence(questionGradeWeight)}</p> : null}
            </div>
          ) : null}
        </SupportSheet>
      ) : null}

      {unchangedConfirmOpen && (
        <div role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setUnchangedConfirmOpen(false)} data-unchanged-confirm="" style={{ position: 'fixed', inset: 0, zIndex: UNCHANGED_CONFIRM_Z_INDEX, background: 'rgba(32,33,36,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <Dialog aria-labelledby={unchangedConfirmTitleId} onClose={() => setUnchangedConfirmOpen(false)} initialFocusRef={unchangedGoBackRef} style={{ width: 'min(520px, 94vw)', padding: '24px', borderRadius: '14px', background: 'var(--mm-surface)', boxShadow: '0 24px 70px rgba(0,0,0,0.35)', textAlign: 'left' }}>
            <h2 id={unchangedConfirmTitleId} style={{ marginTop: 0, color: 'var(--mm-text-strong)' }}>Your answers have not changed</h2>
            <p style={{ color: 'var(--mm-text-muted)', lineHeight: 1.55 }}>These are the same answers as your last try. Submitting them again uses another try. Submit anyway?</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button ref={unchangedGoBackRef} type="button" onClick={() => setUnchangedConfirmOpen(false)} style={{ padding: '10px 15px', borderRadius: '8px', border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', fontWeight: 'bold' }}>Go Back</button>
              <button type="button" onClick={performSubmit} style={{ padding: '10px 15px', borderRadius: '8px', border: 'none', background: '#1a73e8', color: '#fff', fontWeight: 'bold' }}>Submit the same answers</button>
            </div>
          </Dialog>
        </div>
      )}

      <ScratchpadOverlay open={scratchpadOpen} questionKey={processedQuestion?.questionId ?? processedQuestion?.id ?? null} questionDetails={scratchpadQuestionDetails} initialDataUrl={scratchpadDataUrl} initialPages={scratchpadPages} onSave={saveScratchpad} onClose={() => setScratchpadOpen(false)} readOnly={locked} gridBackground={supportPresentation.graphPaper === true || hostToolbar} />
    </div>
    </KeypadConstantsProvider>
    </WorkViewUndoProvider>
    </GraphReadOutProvider>
    </QuestionLifecycleProvider>
    </DeferredFocusProvider>
  );
}

/*
 * THE QUESTION-LEVEL BOUNDARY AROUND EVERYTHING THE ENGINE PREPARES.
 *
 * The body above resolves the question before any module renders: runtime
 * repair, the Question Family instance (replayed from its delivery pin), the
 * word-problem layer, and every memo derived from them. A throw there used to
 * escape to AppErrorBoundary and take down the whole assignment.
 * QuestionResolutionBoundary contains it to this question; navigation, the
 * neighbouring questions and the grade display all live outside it. "Try
 * again" remounts the body, which prepares the question from scratch —
 * always safe, because preparing a question writes nothing.
 */
export default function QuestionEngine(props) {
  const [resolutionAttempt, setResolutionAttempt] = useState(0);
  const retry = useCallback(() => setResolutionAttempt((value) => value + 1), []);
  // On the STAAR screen (StaarShell.jsx) the question is presented the STAAR
  // way and its own Next goes where the toolbar's does. Nothing else changes.
  const staarHost = useContext(StaarHostContext);
  const { question, generationKey, assignmentId, activityRole, executionScope, onNextQuestion, nextQuestionLabel, questionRecord } = props;
  const record = questionRecord && typeof questionRecord === 'object' ? questionRecord : {};
  // Read defensively: this runs above the boundary, on a question that may be
  // the very thing that cannot be prepared.
  const context = questionFailureContext({
    assignmentId,
    question,
    questionRecord: record,
    familyContext: props.familyContext,
    activityRole,
    executionScope,
    assignmentLocked: props.assignmentLocked,
  });
  return (
    <QuestionResolutionBoundary
      resetKey={`${generationKey ?? ''}|${context.questionId ?? ''}|${resolutionAttempt}`}
      context={context}
      executionScope={executionScope ?? 'student'}
      onRetry={retry}
      onNextQuestion={onNextQuestion}
      nextQuestionLabel={nextQuestionLabel}
      hasRecordedWork={(Number(record.totalAttempts) || 0) > 0 || ['correct', 'expired'].includes(record.status)}
      onResolutionFailure={props.onResolutionFailure}
      technicalDetails={props.resolutionTechnicalDetails !== false}
      savedWorkNote={props.resolutionSavedWorkNote || ''}
      draftKey={props.draftKey || null}
    >
      <QuestionEngineBody key={resolutionAttempt} {...props} explicitActivityRole={activityRole ?? null} onResolutionRetry={retry} {...staarPresentationProps(staarHost, props)} />
    </QuestionResolutionBoundary>
  );
}
