import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ExamPrepHeader, { EXAM_HEADER_CONTROL } from './ExamPrepHeader.jsx';
import GraphingCalculatorPanel from './GraphingCalculatorPanel.jsx';
import SatReferenceSheet from './SatReferenceSheet.jsx';
import SecureExamNavigator from './SecureExamNavigator.jsx';
import Dialog from '../../ui/Dialog.jsx';
import SecureExamQuestionPlayer from './SecureExamQuestionPlayer.jsx';
import SecureExamSubmitReview from './SecureExamSubmitReview.jsx';
import ExamIntegrityLogger from '../../platform/assessment/examIntegrityLogger.js';
import { EXAM_RUNTIME_STATES } from '../../platform/assessment/examRuntimeController.js';
import { clearSecureExamActive, setSecureExamActive } from '../../platform/assessment/secureExamPresence.js';
import { COURSE_TEST_EXAM_TYPE, getExamPolicy } from '../../platform/policies/examPolicyResolver.js';
import { SECURE_ITEM_DRAFT_PREFIX, secureItemDraftKey } from '../../platform/assessment/questionRuntimePolicy.js';
import { resolveSecureExamTools } from '../../platform/assessment/secureExamTools.js';
import { useRuleCourse } from '../../platform/policies/courseRuleContext.js';
import { createSerialSaver, newDraftWriterId } from '../../platform/assessment/serialDraftSaves.js';
import { answeredElsewhere, attemptSave, draftStamp, heldDraftKey, isFinalRefusal, saveWaitMs } from '../../platform/assessment/saveAttempt.js';
import { useSaveRetry } from './useSaveRetry.js';
import { useExamToolRoom, useNarrowScreen } from './examToolDrawerHooks.js';
import { identityStackOffset } from '../../platform/layout/stickyReveal.js';
import {
  EXAM_TOOLBAR_MOVED_EVENT, EXAM_TOOL_CLOSE_EVENT, EXAM_TOOL_PANEL_SELECTOR, examTabEdgeMove, examTabRound,
} from '../../platform/assessment/examToolLayout.js';
import { assessmentSupportProfile } from '../../studentSupport.js';
import {
  DEFAULT_INTEGRITY_LOCK_THRESHOLD,
  INTEGRITY_WARNING_TEXT,
  classifySecureExamError,
  finishedSummary,
  integrityNoticeText,
  integrityPauseText,
  integrityWarningDue,
  moduleClock,
  moduleTimeUpNotice,
  nextActionLabel,
  nextTarget,
  pauseKind,
  pausedStatusAfterRefusal,
  pendingModuleEnd,
  previousTarget,
  readNavigation,
  startScreenRules,
  startScreenTime,
  targetFor,
  timeAllowance,
  withReviewFlag,
} from '../../platform/assessment/secureExamNavigationModel.js';
import { removeQuestionDraftFamily } from '../../questionDraftStorage.js';
import { forgetToolDraftFamily } from '../../tools/shared/usePersistentToolState.js';
import {
  finalizeSecureExam,
  issueSecureExamQuestion,
  listStudentSecureExamSessions,
  recordSecureExamIntegrityEvent,
  saveSecureExamDraft,
  startSecureExamSession,
} from '../../services/secureExamService.js';

const terminal = new Set([EXAM_RUNTIME_STATES.SUBMITTED, EXAM_RUNTIME_STATES.TIME_EXPIRED, EXAM_RUNTIME_STATES.FORCE_SUBMITTED]);
const locked = new Set([EXAM_RUNTIME_STATES.LOCKED_INTEGRITY, EXAM_RUNTIME_STATES.LOCKED_PROCTOR]);

/*
 * LAYERS. QuestionEngine's Work View ("Enlarge question") is a fixed modal at
 * z-index 2147483000, with its keypad and calculator above it up to
 * 2147483400 (WorkViewShell.css). A pause has to cover all of that — a
 * student working in an enlarged question must still see that the test
 * stopped — and the warning before the pause has to reach them there too.
 */
const PAUSE_LAYER = 2147483600;
const WARNING_LAYER = 2147483550;

// While a test is in progress, how often the screen asks whether a teacher
// paused it, added time or turned it in (see the status check below).
const STATUS_CHECK_MS = 30 * 1000;
// While paused the screen asks every 5 seconds; the server banks that much on
// resume (functions/lib/secureExam.js RESUME_GRACE_SECONDS, TS09), so it must
// not ask less often than that.
const PAUSED_POLL_MS = 5 * 1000;

// How long a start screen waits for the student's list before the card's
// facts stand in: a slow list never keeps a student from starting or resuming.
const START_PREVIEW_WAIT_MS = 5 * 1000;

/*
 * A SECURE TEST THE STUDENT MOVES AROUND IN.
 *
 * Every question the student has opened stays open until they submit: they
 * can skip one (Next opens the next question), come back to it (Previous, or
 * the question list from the header), mark it for review, and change any
 * answer. Answers are drafts. The server grades them all once, when the test
 * is submitted, by the student, by the timer or by the teacher — so nothing
 * on this screen ever says, or could say, whether an answer is right.
 *
 * The server decides where a move may go (functions/lib/secureExamNavigation.js);
 * this screen asks for a question by its number, shows the server's own words
 * when a move is refused, and never asks for a question further ahead than
 * the next unopened one. A Digital SAT practice test reviews module 1 before
 * module 2 opens, and module 1 is closed after that.
 *
 * Kept from the linear runtime, unchanged in meaning: the timer from the
 * server's `expiresAt` only, autosave and resume, the device copy of what the
 * student typed, the leave-page guard, the integrity logger, the watermark,
 * the secure-exam presence flag and the accommodations the student is owed.
 */

/*
 * THE STUDENT'S OWN TYPED ANSWER, KEPT ON THIS DEVICE UNTIL THE TEST IS SUBMITTED.
 *
 * Autosave goes to the server (`saveSecureExamDraft`), which is what lets a
 * student resume on another device. It used to fail silently: offline, the
 * debounce fired, the call rejected, `.catch(() => {})` swallowed it, and a
 * refresh then restored an older server draft. The local copy covers exactly
 * that gap — one question, the student's own response text, nothing about the
 * item or its key.
 *
 * Now that a student comes back to questions, there is one copy per question
 * for the whole test, and each copy says whether the server has it yet
 * (`synced`). Only a copy the server never received outranks the server's on
 * the way back in: a synced copy is either what the server already holds or
 * older than what another device has saved since. All of them are removed
 * when the test is finished.
 */
const LOCAL_DRAFT_PREFIX = 'mm-secure-draft:';
const LOCAL_DRAFT_TTL_MS = 12 * 60 * 60 * 1000;
const localDraftKey = (examSessionId, questionInstanceId) => `${LOCAL_DRAFT_PREFIX}${examSessionId}:${questionInstanceId}`;

/*
 * A RICH TOOL ITEM'S OWN WORK lives under its secure item draft key
 * (secureItemDraftKey): the graph's points, the workspace's lines. That is
 * ordinary question draft storage, so it survives a reload, a Chromebook
 * sleep, a pause or moving to another question on this device, and it travels
 * with every server autosave as `workspaceDrafts` so another device reopens
 * the same construction. It is removed with the session once the test is
 * finished.
 */
const itemDraftKey = (examSessionId, questionInstanceId) => (
  examSessionId && questionInstanceId ? secureItemDraftKey({ surface: 'exam', sessionId: examSessionId, questionInstanceId }) : null
);
const sessionDraftFamily = (examSessionId) => `${SECURE_ITEM_DRAFT_PREFIX}:exam:${encodeURIComponent(String(examSessionId || '').trim())}`;
// The device mirror keeps the answer and the raw construction. The tool's own
// drafts are already on this device under the item draft key.
const deviceMirrorOf = (responsePayload) => {
  if (!responsePayload || typeof responsePayload !== 'object') return responsePayload;
  const { workspaceDrafts: _workspaceDrafts, ...rest } = responsePayload;
  return rest;
};

let lastLocalStamp = 0;
const readLocalDraft = (examSessionId, questionInstanceId) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(localDraftKey(examSessionId, questionInstanceId)) || 'null');
    if (!parsed || typeof parsed !== 'object' || Date.now() - Number(parsed.at || 0) > LOCAL_DRAFT_TTL_MS) return null;
    if (!parsed.responsePayload || typeof parsed.responsePayload !== 'object') return null;
    return { responsePayload: parsed.responsePayload, at: Number(parsed.at) || 0, synced: parsed.synced === true, seen: parsed.seen || null };
  } catch { return null; }
};
const writeLocalDraft = (examSessionId, questionInstanceId, responsePayload) => {
  // Unique per write, so a save can tell whether the copy changed after it left.
  const at = Math.max(Date.now(), lastLocalStamp + 1);
  lastLocalStamp = at;
  try { window.localStorage.setItem(localDraftKey(examSessionId, questionInstanceId), JSON.stringify({ at, responsePayload: deviceMirrorOf(responsePayload) })); } catch { /* storage full or blocked: the server copy still applies */ }
  return at;
};
// The copy carries whose draft the server held when it was typed, so that a page loaded again can tell another
// device's newer answer from the one before (saveAttempt.js). A draft without a stamp is not carried.
const noteLocalDraftSeen = (examSessionId, questionInstanceId, writer, openedWith) => {
  if (!openedWith || openedWith.startsWith('{')) return;
  try {
    const key = localDraftKey(examSessionId, questionInstanceId);
    const parsed = JSON.parse(window.localStorage.getItem(key) || 'null');
    if (parsed) window.localStorage.setItem(key, JSON.stringify({ ...parsed, seen: { writer, openedWith } }));
  } catch { /* the copy is treated as before */ }
};
const markLocalDraftSynced = (examSessionId, questionInstanceId, at) => {
  try {
    const key = localDraftKey(examSessionId, questionInstanceId);
    const parsed = JSON.parse(window.localStorage.getItem(key) || 'null');
    // Typed again since this save left: the newer copy is still unsaved.
    if (!parsed || typeof parsed !== 'object' || Number(parsed.at) !== Number(at)) return;
    window.localStorage.setItem(key, JSON.stringify({ ...parsed, synced: true }));
  } catch { /* the copy stays marked unsaved, which only means it is re-sent */ }
};
const clearLocalDrafts = (examSessionId) => {
  try {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith(`${LOCAL_DRAFT_PREFIX}${examSessionId}:`))
      .forEach((key) => window.localStorage.removeItem(key));
  } catch { /* nothing to clear */ }
  // Every Rich Tool construction of this session, too — stored and cached.
  removeQuestionDraftFamily(sessionDraftFamily(examSessionId));
  forgetToolDraftFamily(sessionDraftFamily(examSessionId));
};

const SAVE_LABEL = {
  saving: 'Saving…',
  saved: 'Answer saved',
  offline: 'Offline — your answer is kept on this device and will save when you reconnect.',
  error: 'Not saved yet. Trying again. Your answer is kept on this device, so keep this page open.',
  // The server was reached and will not take it: nothing is being tried again.
  refused: 'Not saved. Your answer is kept on this device. Tell your teacher.',
  // Another device saved this question after this page opened it: that answer stays, and the student decides (saveAttempt.js).
  elsewhere: 'Not saved from this device: your other device has saved an answer to this question. To use the one here, change it.',
};

// The answer on screen could not be saved, so the student stays where it is.
const OFFLINE_MOVE = 'You\'re offline, so this answer isn\'t saved yet. It is kept on this device — reconnect, then try again.';
const unsavedMessage = (problem) => {
  if (problem?.kind === 'elsewhere') return SAVE_LABEL.elsewhere;
  return problem?.kind === 'network' || (typeof navigator !== 'undefined' && navigator.onLine === false)
    ? OFFLINE_MOVE
    : `Your answer to this question isn't saved yet.${problem?.message ? ` ${problem.message}` : ''} Try again.`;
};
// The answer WAS saved; it is the next question that did not arrive.
const OPEN_FAILED = 'That question couldn\'t open. Your answers are saved — check your connection, then try again.';
// The server was not reached: the test did not start, or is not turned in.
const START_OFFLINE = 'Your test couldn\'t start. Check your connection, then try again.';
const SUBMIT_OFFLINE = 'Your test isn\'t turned in yet. Your saved answers are kept. Check your connection, then submit again.';
// Time ran out and the test could not be turned in: the server was not reached.
const TIME_UP_OFFLINE = 'Time is up. Reconnect to the internet so your test can be turned in — your saved answers are kept.';
// Time ran out on this device's clock, and the server's clock is a moment behind it.
const TIME_UP_WAITING = 'Time is up. Turning in your test…';

const primaryButton = (enabled = true, tone = 'var(--mm-primary)') => ({
  minHeight: 48, padding: '10px 22px', border: 0, borderRadius: 8, fontWeight: 900,
  background: enabled ? tone : 'var(--mm-surface-control-strong)',
  color: enabled ? 'var(--mm-on-primary)' : 'var(--mm-disabled-text)',
  cursor: enabled ? 'pointer' : 'not-allowed',
});
const secondaryButton = (enabled = true) => ({
  minHeight: 48, padding: '9px 18px', borderRadius: 8, border: '1px solid var(--mm-border-strong)',
  background: enabled ? 'var(--mm-surface)' : 'var(--mm-surface-control-strong)',
  color: enabled ? 'var(--mm-text)' : 'var(--mm-disabled-text)', fontWeight: 800,
  cursor: enabled ? 'pointer' : 'not-allowed',
});
const bannerStyle = (tone) => ({
  width: 'min(820px, calc(100% - 32px))', margin: '14px auto 0', padding: '10px 14px', boxSizing: 'border-box', borderRadius: 9, lineHeight: 1.5,
  ...(tone === 'error'
    ? { color: 'var(--mm-error-text)', background: 'var(--mm-error-bg)' }
    : tone === 'warning'
      ? { color: 'var(--mm-warning-text)', background: 'var(--mm-warning-bg)', border: '1px solid var(--mm-warning-border)' }
      : { color: 'var(--mm-info-text)', background: 'var(--mm-info-bg)', border: '1px solid var(--mm-info-border)' }),
});

// The finished and pause screens' titles wrap on a phone: sized like the
// start screen's, with a line height of their own (the root's is a fixed
// pixel value, and two lines of a large title overlapped under it).
// The button that ended the test (or the question the clock closed) is gone with it: the keyboard goes to the heading
// that says so.
const focusHeadingOnArrival = (screen) => {
  const heading = screen?.querySelector('h1');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
};
const screenTitle = { marginTop: 0, fontSize: 'clamp(calc(24 * var(--mm-px)), calc(6vw * var(--mm-text-scale, 1)), calc(32 * var(--mm-px)))', lineHeight: 1.2 };
// On the dark pause screen the title takes the screen's own white: a bare <h1>
// takes the page's heading colour (index.css), which in the light theme is
// near-black on the pause screen's near-black — a title nobody could read.
const pauseTitle = { ...screenTitle, color: 'inherit' };
// Opaque. At 94% the question and the student's answers could still be read
// through the pause, and ran through the words that say why it paused. Dark in
// both themes, like the 94% it replaces: the pause's own text is white, so a
// surface token that turns light would leave it unreadable (the one literal
// is recorded in scripts/theme-color-baseline.json).
const PAUSE_SCREEN_BACKGROUND = '#202124';

/*
 * KEYBOARD FOCUS STAYS IN THE TEST.
 *
 * Tab past the last control of a page moves focus to the browser itself, and
 * the window losing focus is exactly what the integrity logger records as
 * leaving the test — so a student who works by keyboard could be paused for
 * pressing Tab. Two empty guards, first and last in the test, send focus round
 * to the other end instead. Controls behind the question list or a pause are
 * inert, so they are skipped; with nothing else to reach, focus stays on the
 * pause screen. (The question list is a panel on the page, not a modal, so
 * it needs no trap of its own.)
 *
 * The round goes through the exam's own open tools. The reference sheet and
 * the graphing calculator are portalled to the end of the body, outside the
 * guards, and Tab past the calculator's last control walked out of the test:
 * to the page, the skip link and the student navigation (and, in a real
 * browser, to the browser itself), and the open drawer was never reached by
 * Tab again. Each open drawer is now a stop of the round after the test's
 * last control (examToolLayout.js examTabRound), and the empty stops around
 * it hand focus back here (onTabOut). A drawer still holds nothing: it is a
 * panel beside the question, as before.
 *
 * ON A PHONE A TOOL IS A SHEET OVER THE QUESTION, and Tab went on under it:
 * to the answer box, its keys, Next and "Review and submit", every one hidden
 * (14 stops of 14 with the calculator, 36 of 36 with the reference sheet),
 * and so did a screen reader. While a sheet is open the question column is
 * inert, so the round is the toolbar above the sheet and the sheet itself;
 * Escape anywhere in the test closes the sheet (EXAM_TOOL_CLOSE_EVENT), as
 * Escape inside it always did, and focus goes back to its toolbar button.
 */
const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, math-field, [contenteditable="true"], [tabindex]:not([tabindex="-1"])';
const leaveFullscreen = () => {
  if (typeof document === 'undefined' || !document.fullscreenElement || typeof document.exitFullscreen !== 'function') return;
  document.exitFullscreen().catch(() => { /* already left, or the browser refused: nothing to undo */ });
};

/*
 * Put the top of the exam where it is when the exam first opens. The exam is
 * the whole screen under the app's name bar, so that is the top of the page;
 * if it is ever mounted further down a page, its own top is used instead.
 */
const scrollExamToTop = (root) => {
  if (typeof window === 'undefined' || !root) return;
  const pageTop = root.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: pageTop < window.innerHeight ? 0 : pageTop, left: 0, behavior: 'instant' });
};

const focusGuardStyle = { position: 'fixed', top: 0, left: 0, width: 1, height: 0, padding: 0, overflow: 'hidden', outline: 'none' };

export const SecureExamContainer = ({
  examSessionId,
  examType = 'digitalSAT',
  studentSupportProfile = null,
  onFinished = null,
  onExitAfterFinished = null,
  title = null,
  startLabel = null,
  delivery = null,
  exitLabel = null,
  // What the student's list already knew about this session before it was
  // opened (question count, time, how results are released): start screen only.
  sessionPreview = null,
  // Opens released results from the finished screen. A practice test comes
  // back from Submit with its results already released.
  onOpenResults = null,
}) => {
  const [session, setSession] = useState(null);
  const [question, setQuestion] = useState(null);
  // The question on screen, as the server numbers it (zero-based).
  const [position, setPosition] = useState(null);
  // The question at `position` is an answer the older runtime locked.
  const [recordedHere, setRecordedHere] = useState(false);
  // 'question' | 'review' (before Submit) | 'moduleEnd' (before module 2)
  const [view, setView] = useState({ kind: 'question' });
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saveState, setSaveState] = useState('idle');
  const [integrityNotice, setIntegrityNotice] = useState('');
  const [fullscreen, setFullscreen] = useState(() => typeof document !== 'undefined' && Boolean(document.fullscreenElement));
  // The session as the student's list knows it, read for the start screen when
  // the screen was opened without one (a course Test, from its card).
  const [loadedPreview, setLoadedPreview] = useState(null);
  // A start screen opened without the session waits for the list's answer
  // before it states any time (a resumed test has less than the full limit).
  const [previewPending, setPreviewPending] = useState(() => !sessionPreview && Boolean(examSessionId));
  const loggerRef = useRef(null);
  const draftTimerRef = useRef(null);
  const pendingDraftRef = useRef(null);
  // This page's stamp on its draft saves (serialDraftSaves.js): its own writer
  // id and a revision that rises with every edit, so the server never lets an
  // older save land over a newer one.
  const draftWriterRef = useRef(null);
  if (!draftWriterRef.current) draftWriterRef.current = newDraftWriterId();
  const draftRevisionRef = useRef(0);
  const nextDraftStamp = useCallback(() => {
    draftRevisionRef.current += 1;
    return { draftWriter: draftWriterRef.current, draftRevision: draftRevisionRef.current };
  }, []);
  /*
   * WHAT THIS SCREEN LAST HAD FOR EACH QUESTION: the copy it opened with, then
   * every change the student made to it. The review before Submit (and before
   * module 2) replaces the question on screen, and "Back to questions" brings
   * it back from here — never from the copy it opened with, which showed a
   * saved answer blank and, on the next change, saved over the parts of it
   * the student had not touched.
   */
  const latestDraftsRef = useRef(new Map());
  const rootRef = useRef(null);
  // The element that holds the question column, padded clear of open tools.
  const columnRef = useRef(null);
  const [referenceSheetOpen, setReferenceSheetOpen] = useState(false);
  const [graphingCalculatorOpen, setGraphingCalculatorOpen] = useState(false);
  // The course the no-calculator rule for grades 6 and 7 reads (courseCalculatorRule.mjs).
  const ruleCourse = useRuleCourse();
  // Questions on which the student opened the graphing calculator: their
  // drafts say a calculator was used, as the scientific one's always did.
  const calculatorUsedRef = useRef(new Set());
  const room = useExamToolRoom(columnRef, { referenceSheetOpen, graphingCalculatorOpen });
  // Where the toolbar ends on the screen, below which the tool drawers open
  // (and above which a phone's bottom sheet stops), so the timer and the tool
  // buttons are never covered by a tool: the surface's --mm-exam-toolbar-offset,
  // which examToolDrawerHooks reads where each launcher sits
  // (examToolLayout.js EXAM_TOOLBAR_MOVED_EVENT).
  const surfaceRef = useRef(null);
  // On a phone an open tool is a sheet over the question, and the test under
  // it is out of reach until the sheet closes (see TABBABLE).
  const narrow = useNarrowScreen();
  const toolSheetOpen = narrow && (referenceSheetOpen || graphingCalculatorOpen);
  const toolSheetOpenRef = useRef(toolSheetOpen);
  toolSheetOpenRef.current = toolSheetOpen;
  const pauseRef = useRef(null);
  const lastFocusRef = useRef(null);
  const busyRef = useRef(false);
  const finishingRef = useRef(false);
  const finishRef = useRef(null);
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const positionRef = useRef(position);
  positionRef.current = position;
  const courseTest = examType === COURSE_TEST_EXAM_TYPE || session?.examType === COURSE_TEST_EXAM_TYPE;
  const inProgress = session?.status === EXAM_RUNTIME_STATES.IN_PROGRESS || locked.has(session?.status);
  const navigation = useMemo(() => readNavigation(session), [session]);

  const setBusyState = useCallback((value) => { busyRef.current = value; setBusy(value); }, []);

  // Tell the shell a secure exam owns the screen, for exactly as long as it does.
  useEffect(() => {
    if (session?.examSessionId && inProgress) setSecureExamActive(session.examSessionId);
    else if (session?.examSessionId) clearSecureExamActive(session.examSessionId);
    return undefined;
  }, [session?.examSessionId, inProgress]);
  useEffect(() => () => clearSecureExamActive(), []);

  // Leaving the page mid-exam is recoverable (answers are saved), but it is
  // rarely meant. The browser's own confirmation is the least intrusive guard.
  useEffect(() => {
    if (!inProgress) return undefined;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; return ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [inProgress]);

  // Kept current as the page scrolls and the toolbar changes size, on the
  // element itself: a React state would draw the whole test again on every
  // frame of a scroll. An open drawer hears that it moved and follows. Once
  // the toolbar has scrolled away a drawer still stops under the student's
  // name bar, which stays pinned over every student screen so a teacher can
  // see whose work it is (StudentIdentityBar.css).
  //
  // Measured in the scroll's own handler, which runs before the frame is
  // drawn, and written straight onto each open drawer as well: a frame or two
  // late, a Tab that scrolled the toolbar back into view found it still under
  // the drawer (CI, secureExamToolFocus.mjs). The drawers' own copy of the
  // value catches up after. The toolbar also moves when something above it
  // changes size (the name bar's second row, a navigation that opens).
  useEffect(() => {
    const toolbar = rootRef.current?.querySelector('[data-secure-exam-header]');
    const surface = surfaceRef.current;
    if (!toolbar || !surface) return undefined;
    const measure = () => {
      const offset = `${Math.ceil(Math.max(0, identityStackOffset(window), toolbar.getBoundingClientRect().bottom))}px`;
      if (surface.style.getPropertyValue('--mm-exam-toolbar-offset') === offset) return;
      surface.style.setProperty('--mm-exam-toolbar-offset', offset);
      document.querySelectorAll(EXAM_TOOL_PANEL_SELECTOR).forEach((panel) => panel.style.setProperty('--mm-exam-toolbar-offset', offset));
      window.dispatchEvent(new CustomEvent(EXAM_TOOLBAR_MOVED_EVENT));
    };
    measure();
    window.addEventListener('scroll', measure, { capture: true, passive: true });
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(toolbar);
    observer?.observe(document.body);
    const nameBar = document.querySelector('.mm-identity-bar');
    if (nameBar) observer?.observe(nameBar);
    return () => {
      window.removeEventListener('scroll', measure, { capture: true });
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [session?.examSessionId, session?.status]);

  // A phone's sheet opens below the toolbar, so the toolbar goes to the top of
  // the screen first, under the name bar (the page's scroll padding): the
  // sheet keeps nearly the room it had, and the timer and the tool buttons
  // stay in sight above it.
  // The question list and a phone's sheet never share the screen: a sheet
  // that opens closes the list (and the list closes the sheet: openNavigator).
  useEffect(() => {
    if (!toolSheetOpen) return;
    setNavigatorOpen(false);
    rootRef.current?.querySelector('[data-secure-exam-header]')?.scrollIntoView?.({ block: 'start', inline: 'nearest', behavior: 'instant' });
  }, [toolSheetOpen]);

  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  /*
   * FULL SCREEN BELONGS TO THE TEST.
   *
   * Start asks for it; nothing gave it back. A student who submitted was left
   * in a full-screen browser on their card, their grades, everything after —
   * until they found the key for it. So the browser is handed back when the
   * test is turned in (by the student, the clock or the teacher) and whenever
   * this screen is left. Both happen after the integrity logger has stopped
   * listening: effect cleanups run before effects, and `fullscreenchange`
   * arrives later still, so leaving here is never counted against the student.
   */
  const finished = Boolean(session?.examSessionId) && terminal.has(session.status);
  useEffect(() => { if (finished) leaveFullscreen(); }, [finished]);
  useEffect(() => () => leaveFullscreen(), []);

  /*
   * A NEW QUESTION OPENS AT ITS TOP.
   *
   * Next and Previous sit under the question, so the page was left scrolled
   * where the student pressed them: on a 768px Chromebook every question
   * opened at its last answer box, its prompt out of sight above. The same for
   * the answer review before Submit and for a jump from the question list.
   * Instant, not animated — nothing slides for a student who asked for reduced
   * motion — and not on the first render, which the start screen leaves at the
   * top already.
   */
  const shownRef = useRef(null);
  useEffect(() => {
    const shown = view.kind === 'question' ? `question:${position}` : view.kind;
    const before = shownRef.current;
    shownRef.current = shown;
    if (before === null || before === shown) return;
    scrollExamToTop(rootRef.current);
  }, [position, view.kind]);

  // What a save tells the screen: the question list's states and the count.
  const mergeSaveResult = useCallback((result) => {
    if (!result || typeof result !== 'object') return;
    setSession((current) => (current ? {
      ...current,
      ...(result.navigation && typeof result.navigation === 'object' ? { navigation: result.navigation } : {}),
      ...(Number.isInteger(result.answeredQuestions) ? { answeredQuestions: result.answeredQuestions } : {}),
    } : current));
  }, []);

  // This screen is gone: the student signed out or left. Nothing goes out after that, a save waiting its turn
  // included. The answer stays on the device for the next opening.
  const goneRef = useRef(false);
  // Whose draft the server held when this page opened each question (saveAttempt.js, two devices).
  const openedWithRef = useRef(new Map());
  // The question whose answer typed here is not saved because another device's is, and those the student was told
  // of when leaving them. The page can find it out by itself, or open on it, so a move asks here, not the save.
  const elsewhereRef = useRef(null);
  const toldRef = useRef(new Set());
  useEffect(() => { goneRef.current = false; return () => { goneRef.current = true; }; }, []);

  /*
   * SAVE THE PENDING DRAFT NOW. Returns { ok } or { ok: false, problem }.
   *
   * Called by the autosave timer, by "Save answer" on a Rich Tool, and before
   * every move and before Submit — the server grades the last SAVED draft, so
   * nothing typed is left behind on a question the student moves away from.
   */
  const sendPendingDraft = useCallback(async () => {
    const pending = pendingDraftRef.current;
    if (!pending || goneRef.current || terminal.has(sessionRef.current?.status)) return { ok: true };
    if (draftTimerRef.current) { window.clearTimeout(draftTimerRef.current); draftTimerRef.current = null; }
    // "Not saved yet" stays until a save gets through: a retry is not announced each time.
    setSaveState((shown) => (shown === 'error' ? shown : 'saving'));
    try {
      // It failed before: another device may have saved this question since.
      if (pending.failed) {
        const { examSessionId, questionInstanceId, draftWriter } = pending.request;
        const held = await attemptSave(() => issueSecureExamQuestion({ examSessionId, position: pending.position }), { waitMs: saveWaitMs({ endsAt: sessionRef.current?.expiresAt }) });
        // Typed here in the meantime, or the screen went: as if asked afresh.
        if (pendingDraftRef.current !== pending || goneRef.current || terminal.has(sessionRef.current?.status)) return sendPendingDraftRef.current();
        if (answeredElsewhere(held.draftResponse, { writer: draftWriter, openedWith: openedWithRef.current.get(questionInstanceId) })) {
          // Its copy stays on this device, not saved: the question shows it again (tellBeforeLeaving).
          pendingDraftRef.current = null;
          openedWithRef.current.set(questionInstanceId, heldDraftKey(held.draftResponse));
          elsewhereRef.current = questionInstanceId;
          toldRef.current.delete(questionInstanceId);
          setSaveState('elsewhere');
          return { ok: false, problem: { kind: 'elsewhere' } };
        }
        pending.request = { ...pending.request, lastSeenDraft: draftStamp(held.draftResponse) };
      }
      const send = async () => {
        const reply = await saveSecureExamDraft(pending.request);
        return reply;
      };
      const result = await attemptSave(send, {
        waitMs: saveWaitMs({ endsAt: sessionRef.current?.expiresAt }),
        // Given up, and received after all: it counts for this answer only, never for one typed since.
        onLateReply: (late) => {
          if (pendingDraftRef.current !== pending) return;
          pendingDraftRef.current = null;
          markLocalDraftSynced(pending.request.examSessionId, pending.request.questionInstanceId, pending.localAt);
          mergeSaveResult(late);
          setSaveState('saved');
        },
      });
      if (pendingDraftRef.current === pending) pendingDraftRef.current = null;
      markLocalDraftSynced(pending.request.examSessionId, pending.request.questionInstanceId, pending.localAt);
      mergeSaveResult(result);
      setSaveState('saved');
      return { ok: true };
    } catch (saveError) {
      pending.failed = true;
      const problem = classifySecureExamError(saveError, { expiresAt: sessionRef.current?.expiresAt });
      if (problem.kind === 'itemClosed') {
        // The question no longer takes answers (its module closed, or it was
        // recorded): there is nothing left to retry.
        if (pendingDraftRef.current === pending) pendingDraftRef.current = null;
        setSaveState('idle');
        return { ok: true };
      }
      setSaveState(navigator.onLine === false ? 'offline' : isFinalRefusal(saveError, problem.kind) ? 'refused' : 'error');
      return { ok: false, problem };
    }
  }, [mergeSaveResult]);
  // One save at a time (serialDraftSaves.js): a save, a move or Submit waits
  // for the save already on its way, then sends the newest draft — two saves
  // of one answer never race, and the last edit is saved before a move.
  const sendPendingDraftRef = useRef(sendPendingDraft);
  sendPendingDraftRef.current = sendPendingDraft;
  const serialSaveRef = useRef(null);
  if (!serialSaveRef.current) serialSaveRef.current = createSerialSaver(() => sendPendingDraftRef.current());
  const saveDraftNow = useCallback(() => serialSaveRef.current(), []);
  // Before a move, after the save: an answer typed here that is not the saved one stops it once, to tell the student.
  // (Submit is on the review, which a move opened.)
  const tellBeforeLeaving = useCallback((saved) => {
    const left = elsewhereRef.current;
    if (!left || toldRef.current.has(left)) return;
    toldRef.current.add(left);
    Object.assign(saved, { ok: false, problem: { kind: 'elsewhere' } });
  }, []);

  // The session as the server has it now (a teacher's pause, resume, added
  // time or submit). Start returns a paused or finished session unchanged.
  const refreshSession = useCallback(async () => {
    const active = sessionRef.current;
    if (!active?.examSessionId || goneRef.current) return null;
    try {
      const result = await startSecureExamSession({ examSessionId: active.examSessionId, examType: active.examType });
      if (result?.session) setSession(result.session);
      return result?.session || null;
    } catch { return null; }
  }, []);

  /*
   * A FAILED CALL THAT CHANGES THE SCREEN, rather than one to report.
   *
   * A paused session shows the pause — never "Preparing the next secure
   * item…" for a question that cannot load. Time that ran out finishes the
   * test as timed out. A refusal to move is shown in the server's words.
   * Returns true when it handled the problem.
   */
  const handleProblem = useCallback((problem) => {
    if (!problem) return false;
    if (problem.kind === 'locked') {
      setNavigatorOpen(false);
      setSession((current) => (current ? { ...current, status: pausedStatusAfterRefusal(problem.status, current.status) } : current));
      // Ask the server where the test stands now: which pause it is, when the
      // refusal does not say, and the stopped clock (the poll below takes over).
      refreshSession();
      return true;
    }
    if (problem.kind === 'paused') {
      // The whole assessment is paused: the server says where the test
      // stands (the clock stopped), and the pause screen follows from it.
      setNavigatorOpen(false);
      refreshSession();
      return true;
    }
    if (problem.kind === 'expired') {
      // After whatever is running now has let go of the screen.
      window.setTimeout(() => finishRef.current?.('timeExpired'), 0);
      return true;
    }
    if (problem.kind === 'finished') {
      refreshSession();
      return true;
    }
    if (problem.kind === 'navigation') {
      const moduleEnd = problem.reason === 'module_end' ? pendingModuleEnd(readNavigation(sessionRef.current)) : null;
      if (moduleEnd) setView({ kind: 'moduleEnd', target: moduleEnd });
      else setNotice(problem.message);
      return true;
    }
    return false;
  }, [refreshSession]);

  const runAutosave = useCallback(async () => {
    const result = await saveDraftNow();
    if (!result.ok) handleProblem(result.problem);
    return result;
  }, [saveDraftNow, handleProblem]);

  /*
   * OPEN THE QUESTION AT `target` — a question already opened, or the next one.
   *
   * The device copy of what the student typed (one per question) wins only if
   * the server never received it; then it is sent straight back so both agree
   * again. A Rich Tool's own drafts come from the server copy too, and
   * restoring them keeps whichever is newer per key (restoreQuestionDrafts),
   * so neither device's work is lost.
   */
  const openPosition = useCallback(async (activeSessionId, target, { closeModule = false } = {}) => {
    const issued = await issueSecureExamQuestion({
      examSessionId: activeSessionId,
      ...(Number.isInteger(target) ? { position: target } : {}),
      ...(closeModule ? { closeModule: true } : {}),
    });
    const instance = issued.recorded === true ? null : (issued.questionInstance || null);
    let resend = null;
    let elsewhere = false;
    if (instance) {
      const local = readLocalDraft(activeSessionId, instance.questionInstanceId);
      const serverDraft = issued.draftResponse?.responsePayload || null;
      const deviceWins = Boolean(local && !local.synced);
      const restored = deviceWins
        ? { ...local.responsePayload, ...(Array.isArray(serverDraft?.workspaceDrafts) ? { workspaceDrafts: serverDraft.workspaceDrafts } : {}) }
        : serverDraft;
      openedWithRef.current.set(instance.questionInstanceId, heldDraftKey(issued.draftResponse));
      latestDraftsRef.current.set(instance.questionInstanceId, restored);
      setQuestion({ ...instance, _draftResponse: restored });
      // `restored`, not the bare mirror: the mirror carries no workspace
      // drafts, and a save replaces the server's draft whole — sending it
      // alone deleted the construction the server held for another device.
      // Another device answered it since this copy was typed: the copy is shown, and not sent.
      elsewhere = Boolean(deviceWins && local.seen && answeredElsewhere(issued.draftResponse, local.seen));
      if (deviceWins && !elsewhere) {
        noteLocalDraftSeen(activeSessionId, instance.questionInstanceId, draftWriterRef.current, heldDraftKey(issued.draftResponse));
        resend = {
          request: { examSessionId: activeSessionId, questionInstanceId: instance.questionInstanceId, responsePayload: restored, supportUsage: {}, ...nextDraftStamp() },
          localAt: local.at,
          position: issued.position,
        };
      }
      setSaveState(serverDraft || deviceWins ? 'saved' : 'idle');
      elsewhereRef.current = elsewhere ? instance.questionInstanceId : null;
      if (elsewhere) setSaveState('elsewhere');
    } else {
      elsewhereRef.current = null;
      setQuestion(null);
      setSaveState('idle');
    }
    setRecordedHere(issued.recorded === true);
    setPosition(Number.isInteger(issued.position) ? issued.position : (Number.isInteger(target) ? target : 0));
    if (issued.session) setSession(issued.session);
    setNotice('');
    if (resend) {
      pendingDraftRef.current = resend;
      runAutosave();
    }
  }, [runAutosave, nextDraftStamp]);

  /*
   * THE ANSWER ON SCREEN, BEFORE IT IS SAVED AND LEFT.
   *
   * A box reports a key from a timer, and a tool a render, an effect and a
   * second timer later. On a stalled page Next overtook the report: it saved
   * the answer before the last keys and took the question away, so the rest
   * was never reported (chromebook-day review, finding 22). So a move first
   * waits for the reports on their way: a timer, then a render and its
   * effects, until two such turns bring no new edit. Twenty turns at most.
   *
   * Submit test is pressed on the review, which a move opened, so it has no
   * box to wait for. Time running out, a pause and a teacher's submit never
   * wait for this, and end the move: it returns false when the student may no
   * longer move, or when a wait is already under way.
   */
  const settlingRef = useRef(false);
  const settleTurnRef = useRef(null);
  const [settleTurn, setSettleTurn] = useState(0);
  useEffect(() => { settleTurnRef.current?.(); }, [settleTurn]);
  const answerSettled = useCallback(async () => {
    if (settlingRef.current) return false;
    settlingRef.current = true;
    let seen = draftRevisionRef.current;
    for (let turn = 0, still = 0; still < 2 && turn < 20; turn += 1) {
      await new Promise((resolve) => { window.setTimeout(resolve, 0); });
      await new Promise((resolve) => { settleTurnRef.current = resolve; setSettleTurn((current) => current + 1); });
      still = seen === draftRevisionRef.current ? still + 1 : 0;
      seen = draftRevisionRef.current;
    }
    settlingRef.current = false;
    const now = sessionRef.current;
    return !busyRef.current && !finishingRef.current && now?.status === EXAM_RUNTIME_STATES.IN_PROGRESS && now.clockPaused !== true;
  }, []);

  /*
   * MOVE: to a question, to the review before Submit, or to a module's end.
   * Always saves what is pending first; an answer that could not be saved
   * keeps the student where it is, with the reason.
   */
  const move = useCallback(async (target) => {
    const active = sessionRef.current;
    if (!active?.examSessionId || !target || busyRef.current) return;
    setNavigatorOpen(false);
    if (target.kind === 'blocked') { setNotice(target.message); return; }
    if (!await answerSettled()) return;
    setBusyState(true); setError(''); setNotice('');
    try {
      const saved = await saveDraftNow();
      tellBeforeLeaving(saved);
      if (!saved.ok) {
        if (!handleProblem(saved.problem)) setError(unsavedMessage(saved.problem));
        return;
      }
      if (target.kind === 'review') { setView({ kind: 'review' }); return; }
      if (target.kind === 'moduleEnd') { setView({ kind: 'moduleEnd', target }); return; }
      await openPosition(active.examSessionId, target.position, { closeModule: target.closeModule === true });
      setView({ kind: 'question' });
    } catch (moveError) {
      // The save above succeeded: what failed is opening the question.
      const problem = classifySecureExamError(moveError, { expiresAt: active.expiresAt });
      if (!handleProblem(problem)) {
        setError(problem.kind === 'network' ? OPEN_FAILED : (problem.message || 'That question did not open. Try again.'));
      }
    } finally {
      setBusyState(false);
    }
  }, [answerSettled, handleProblem, openPosition, saveDraftNow, tellBeforeLeaving, setBusyState]);

  const start = async () => {
    let started = null;
    setBusyState(true); setError('');
    try {
      if (document.documentElement?.requestFullscreen) await document.documentElement.requestFullscreen().catch(() => {});
      const result = await startSecureExamSession({ examSessionId, examType });
      started = result.session || null;
      setSession(started);
      if (started?.status === EXAM_RUNTIME_STATES.IN_PROGRESS) {
        // Where the student left off; a new test opens its first question.
        await openPosition(started.examSessionId, readNavigation(started).cursor);
        if (integrityWarningDue(started)) setIntegrityNotice(INTEGRITY_WARNING_TEXT);
      }
    } catch (startError) {
      // Before a session exists the start screen shows the reason; after, a
      // pause or the end of time changes the screen like any other call.
      const problem = classifySecureExamError(startError, { expiresAt: started?.expiresAt });
      if (!started || !handleProblem(problem)) setError(problem.kind === 'network' ? START_OFFLINE : (problem.message || 'The test could not be started.'));
    } finally { setBusyState(false); }
  };

  useEffect(() => {
    if (!session?.examSessionId || session.status !== EXAM_RUNTIME_STATES.IN_PROGRESS) return undefined;
    const logger = new ExamIntegrityLogger({
      examSessionId: session.examSessionId,
      onEvent: async (event) => {
        const result = await recordSecureExamIntegrityEvent(event);
        if (result.status && result.status !== EXAM_RUNTIME_STATES.IN_PROGRESS) {
          setSession((current) => ({ ...current, status: result.status, violationCount: result.violationCount }));
          return;
        }
        setSession((current) => (current ? {
          ...current,
          violationCount: Number.isInteger(result.violationCount) ? result.violationCount : current.violationCount,
          ...(result.lockThreshold ? { integrityLockThreshold: result.lockThreshold } : {}),
        } : current));
        // Every event that counted says so, with the count (TS06); the event
        // before the one that pauses the test warns, while the student can
        // still act on it.
        const noticeText = integrityNoticeText({ status: EXAM_RUNTIME_STATES.IN_PROGRESS, violationCount: result.violationCount, lockThreshold: result.lockThreshold, warning: result.warning });
        if (noticeText) setIntegrityNotice(noticeText);
      },
    });
    logger.startListening();
    loggerRef.current = logger;
    return () => { logger.stopListening(); loggerRef.current = null; };
  }, [session?.examSessionId, session?.status]);

  // A paused client has no direct Firestore access. Poll the authenticated
  // callable only while paused so a teacher's resume appears without reloading.
  useEffect(() => {
    if (!session?.examSessionId || !(locked.has(session.status) || session.clockPaused === true)) return undefined;
    const id = window.setInterval(() => { refreshSession(); }, PAUSED_POLL_MS);
    return () => window.clearInterval(id);
  }, [session?.examSessionId, session?.status, session?.clockPaused, refreshSession]);

  /*
   * A TEACHER'S PAUSE, ADDED TIME OR SUBMIT, NOTICED WHILE THE STUDENT READS.
   *
   * Saves and moves meet a pause the moment they are refused, but a student
   * reading a long question makes no calls, and kept reading behind a pause
   * the teacher had already set. So while the test is on screen, the screen
   * asks every half minute (never mid-move, never from a hidden tab). From the
   * answer it takes a change of status whole — the pause, the resume, the
   * finished test — and otherwise only the clock: the question list stays as
   * this screen's own saves left it, so a slow answer cannot undo a newer one.
   */
  const checkStatus = useCallback(async () => {
    const active = sessionRef.current;
    if (!active?.examSessionId) return;
    try {
      const fresh = (await startSecureExamSession({ examSessionId: active.examSessionId, examType: active.examType }))?.session;
      if (!fresh || fresh.examSessionId !== active.examSessionId) return;
      setSession((current) => {
        if (!current || current.examSessionId !== fresh.examSessionId) return current;
        if (fresh.status !== current.status) return fresh;
        return {
          ...current,
          expiresAt: fresh.expiresAt,
          timeLimitSeconds: fresh.timeLimitSeconds,
          addedTimeSeconds: fresh.addedTimeSeconds,
          clockPaused: fresh.clockPaused,
          pausedRemainingSeconds: fresh.pausedRemainingSeconds,
        };
      });
    } catch { /* the next save, move or check will tell */ }
  }, []);
  useEffect(() => {
    if (!session?.examSessionId || session.status !== EXAM_RUNTIME_STATES.IN_PROGRESS) return undefined;
    const id = window.setInterval(() => {
      if (busyRef.current || finishingRef.current || document.visibilityState === 'hidden') return;
      checkStatus();
    }, STATUS_CHECK_MS);
    return () => window.clearInterval(id);
  }, [session?.examSessionId, session?.status, checkStatus]);

  /*
   * RESUMED: reopen the question the student was on — whether or not one was
   * showing when the test paused (a pause can land mid-move) — after saving
   * anything that was waiting. The review screen, if that is where they were,
   * stays where it is.
   */
  const resumeAfterPause = useCallback(async () => {
    const active = sessionRef.current;
    if (!active?.examSessionId) return;
    setBusyState(true); setError(''); setNotice('');
    try {
      const saved = await saveDraftNow();
      if (!saved.ok && handleProblem(saved.problem)) return;
      const target = Number.isInteger(positionRef.current) ? positionRef.current : readNavigation(active).cursor;
      await openPosition(active.examSessionId, target);
      if (integrityWarningDue(active)) setIntegrityNotice(INTEGRITY_WARNING_TEXT);
    } catch (resumeError) {
      const problem = classifySecureExamError(resumeError, { expiresAt: active.expiresAt });
      if (!handleProblem(problem)) setError(problem.kind === 'network' ? OPEN_FAILED : (problem.message || 'Your question did not reopen. Try again.'));
    } finally { setBusyState(false); }
  }, [handleProblem, openPosition, saveDraftNow, setBusyState]);

  // Resumed from either pause: a lock lifted, or the assessment open again.
  const pausedNow = Boolean(session && pauseKind(session.status, session.clockPaused === true));
  const wasPausedRef = useRef(false);
  useEffect(() => {
    const wasPaused = wasPausedRef.current;
    wasPausedRef.current = pausedNow;
    if (wasPaused && !pausedNow && session?.status === EXAM_RUNTIME_STATES.IN_PROGRESS) resumeAfterPause();
  }, [pausedNow, session?.status, resumeAfterPause]);

  // Back online: the answer that could not be saved is saved now, unprompted.
  useEffect(() => {
    const retry = () => { if (pendingDraftRef.current) runAutosave(); };
    const markOffline = () => { if (pendingDraftRef.current) setSaveState('offline'); };
    window.addEventListener('online', retry);
    window.addEventListener('offline', markOffline);
    return () => { window.removeEventListener('online', retry); window.removeEventListener('offline', markOffline); };
  }, [runAutosave]);

  // Not saved yet: tried again while the Test is open. When the Wi-Fi stays connected and the internet
  // behind it drops, the browser never says "online", so the effect above does not run when it returns.
  useSaveRetry({
    failed: saveState === 'error' && session?.status === EXAM_RUNTIME_STATES.IN_PROGRESS && session.clockPaused !== true,
    endsAt: session?.expiresAt,
    trySave: async () => { if (pendingDraftRef.current && !busyRef.current && !finishingRef.current) await runAutosave(); },
  });

  const autosaveDraft = useCallback((responsePayload, supportUsage) => {
    const active = sessionRef.current;
    if (!active?.examSessionId || !question?.questionInstanceId) return;
    latestDraftsRef.current.set(question.questionInstanceId, responsePayload);
    const localAt = writeLocalDraft(active.examSessionId, question.questionInstanceId, responsePayload);
    noteLocalDraftSeen(active.examSessionId, question.questionInstanceId, draftWriterRef.current, openedWithRef.current.get(question.questionInstanceId));
    const usage = calculatorUsedRef.current.has(question.questionInstanceId)
      ? { ...supportUsage, calculatorUsed: true }
      : supportUsage;
    pendingDraftRef.current = {
      request: { examSessionId: active.examSessionId, questionInstanceId: question.questionInstanceId, responsePayload, supportUsage: usage, ...nextDraftStamp() },
      localAt,
      position: positionRef.current,
    };
    elsewhereRef.current = null;
    setSaveState('saving');
    if (draftTimerRef.current) window.clearTimeout(draftTimerRef.current);
    draftTimerRef.current = window.setTimeout(() => { draftTimerRef.current = null; runAutosave(); }, 500);
  }, [question?.questionInstanceId, runAutosave, nextDraftStamp]);

  /*
   * A RICH TOOL'S "SAVE ANSWER" (navigation mode): save this work as the
   * question's draft, now. It never records the answer and never returns a
   * result — RichQuestionRuntime hands the engine nothing back, so no verdict
   * can appear and the tool stays open (see its header).
   */
  const saveItemNow = useCallback(async (responsePayload, supportUsage) => {
    autosaveDraft(responsePayload, supportUsage);
    await runAutosave();
    return null;
  }, [autosaveDraft, runAutosave]);

  useEffect(() => () => { if (draftTimerRef.current) window.clearTimeout(draftTimerRef.current); }, []);

  const currentItem = Number.isInteger(position) ? navigation.items.find((item) => item.position === position) || null : null;
  const currentFlagged = Boolean(currentItem?.flagged);

  // Mark for review: shown at once, saved without touching the answer.
  const toggleFlag = useCallback(async () => {
    const active = sessionRef.current;
    const questionInstanceId = question?.questionInstanceId;
    if (!active?.examSessionId || !questionInstanceId) return;
    const flagged = !currentFlagged;
    setSession((current) => withReviewFlag(current, questionInstanceId, flagged));
    try {
      mergeSaveResult(await saveSecureExamDraft({ examSessionId: active.examSessionId, questionInstanceId, flagged }));
    } catch (flagError) {
      setSession((current) => withReviewFlag(current, questionInstanceId, !flagged));
      const problem = classifySecureExamError(flagError, { expiresAt: active.expiresAt });
      if (!handleProblem(problem)) setError('The mark for review was not saved. Check your connection and try again.');
    }
  }, [question?.questionInstanceId, currentFlagged, mergeSaveResult, handleProblem]);

  const openNavigator = useCallback(() => {
    // The list shows saved states, so the answer being typed is saved first.
    if (pendingDraftRef.current) runAutosave();
    // On a phone the list takes the screen a tool's sheet holds: the sheet
    // closes first, and focus stays with the list's toggle, not the tool's
    // button. Under the sheet the list was out of sight and still in reach.
    if (toolSheetOpenRef.current && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EXAM_TOOL_CLOSE_EVENT, { detail: { returnFocus: false } }));
    }
    setNavigatorOpen(true);
  }, [runAutosave]);

  /*
   * "BACK TO QUESTIONS" from a review screen. The question was replaced by the
   * review, so it is mounted again — from the latest copy of its answer
   * (latestDraftsRef), not the one it was opened with. Nothing can change an
   * answer while a review is showing, and the move to it saved first, so this
   * is also what the server holds.
   */
  const backToQuestion = useCallback(() => {
    setQuestion((current) => (
      current?.questionInstanceId && latestDraftsRef.current.has(current.questionInstanceId)
        ? { ...current, _draftResponse: latestDraftsRef.current.get(current.questionInstanceId) }
        : current
    ));
    setView({ kind: 'question' });
  }, []);

  const returnToFullscreen = () => {
    document.documentElement?.requestFullscreen?.().catch(() => {});
  };

  // See TABBABLE: focus leaving `from` (the test, or an open tool's drawer)
  // forward goes to the next stop's first control, and backward to the
  // previous stop's last, round the test and its open tools, instead of
  // leaving the page. Behind a pause the tools are out of the round too:
  // nothing but the pause screen takes focus.
  const tabRound = useCallback((from, forward) => {
    const root = rootRef.current;
    if (!root) return;
    const paused = Boolean(root.querySelector('[data-secure-exam-surface][inert]'));
    const stops = [root, ...(paused ? [] : document.querySelectorAll(EXAM_TOOL_PANEL_SELECTOR))];
    for (const index of examTabRound({ count: stops.length, from: stops.indexOf(from), forward })) {
      const reachable = [...stops[index].querySelectorAll(TABBABLE)].filter((element) => (
        !element.hasAttribute('data-secure-focus-guard')
        && !element.closest('[inert]')
        && element.getClientRects().length > 0
      ));
      if (!forward) reachable.reverse();
      // The first one that really takes focus (a hidden control silently refuses).
      const target = reachable.find((element) => { element.focus(); return document.activeElement === element; });
      if (target) return;
    }
    pauseRef.current?.focus();
  }, []);

  // Focus on one of the round's empty stops: the test's guards, or an open
  // drawer's edges (onTabOut). From inside the round it is leaving `region` the
  // way the stop faces; from outside it (the student navigation, the page, the
  // browser) it is coming in, at the round's first control going forward and at
  // its last going back (examToolLayout.js examTabEdgeMove, student-a11y-3).
  const insideRound = (element) => Boolean(element?.nodeType === 1
    && (rootRef.current?.contains(element) || element.closest(EXAM_TOOL_PANEL_SELECTOR)));
  const tabEdge = useCallback((region, edge, cameFrom) => {
    const move = examTabEdgeMove({ edge, fromInsideRound: insideRound(cameFrom) });
    tabRound(move.into ? null : region, move.forward);
  }, [tabRound]);
  const toolTabOut = useCallback((panel, forward, cameFrom = null) => tabEdge(panel, forward ? 'end' : 'start', cameFrom), [tabEdge]);

  // The pause screen takes focus (everything behind it is inert, so typing
  // cannot reach an answer box under it), and gives it back afterwards to
  // where the student was working. It is the shared Dialog, but with the
  // Dialog's own focus return off: by the time it opens, the surface going
  // inert has already dropped focus to <body>, so only the record kept here
  // knows which answer the student was in.
  const paused = pauseKind(session?.status, session?.clockPaused === true);
  useEffect(() => {
    if (!paused) return undefined;
    pauseRef.current?.focus();
    return () => {
      const last = lastFocusRef.current;
      if (last?.isConnected && typeof last.focus === 'function' && !last.closest('[inert]')) last.focus();
    };
  }, [paused]);

  // A start screen opened without the session asks the student's list for it
  // (read-only), so it can say whether the test is new or resumed and how
  // much time it has. Until it answers the screen says it is loading, not the
  // full time; if it cannot answer, or is slow to, the card's delivery facts
  // stand in.
  useEffect(() => {
    if (sessionPreview || !examSessionId || session) { setPreviewPending(false); return undefined; }
    let cancelled = false;
    setPreviewPending(true);
    const stopWaiting = setTimeout(() => { if (!cancelled) setPreviewPending(false); }, START_PREVIEW_WAIT_MS);
    listStudentSecureExamSessions()
      .then((result) => {
        const found = (Array.isArray(result?.sessions) ? result.sessions : []).find((entry) => entry?.examSessionId === examSessionId);
        if (!cancelled && found) setLoadedPreview(found);
      })
      .catch(() => { /* the delivery facts stand in */ })
      .finally(() => { clearTimeout(stopWaiting); if (!cancelled) setPreviewPending(false); });
    return () => { cancelled = true; clearTimeout(stopWaiting); };
  }, [sessionPreview, examSessionId, session]);

  // Once the finished view is committed, clear again: finishing clears the
  // session's drafts while the item is still mounted, and anything the tool
  // wrote on its way out would otherwise stay on a shared device. A parent's
  // effect runs after its unmounting children's cleanups.
  useEffect(() => {
    if (session?.examSessionId && terminal.has(session.status)) clearLocalDrafts(session.examSessionId);
  }, [session?.examSessionId, session?.status]);

  // The answer on screen when the time ran out was not known to be saved.
  const [unsavedAtEnd, setUnsavedAtEnd] = useState(false);
  const finish = useCallback(async (reason = 'studentSubmit') => {
    const active = sessionRef.current;
    if (!active?.examSessionId || terminal.has(active.status) || finishingRef.current) return;
    finishingRef.current = true;
    setBusyState(true); setError(''); setNavigatorOpen(false);
    try {
      // The answer being typed when Submit was pressed is part of the exam: the
      // server finalizes from the last SAVED draft, so save it first. At the
      // deadline the test ends either way.
      const saved = await saveDraftNow();
      if (goneRef.current) return;
      if (!saved.ok && reason !== 'timeExpired') {
        if (!handleProblem(saved.problem)) setError(unsavedMessage(saved.problem));
        return;
      }
      setUnsavedAtEnd(!saved.ok || Boolean(elsewhereRef.current));
      const result = await finalizeSecureExam({ examSessionId: active.examSessionId, reason });
      pendingDraftRef.current = null;
      latestDraftsRef.current.clear();
      clearLocalDrafts(active.examSessionId);
      setSession(result.session); setQuestion(null); setNavigatorOpen(false);
      onFinished?.(result.session);
    } catch (finishError) {
      if (reason === 'timeExpired') {
        /*
         * The server keeps the clock. A deadline it has not reached yet means
         * a teacher added time (the header counts down to the new deadline and
         * the test goes on), or this device's clock runs a little ahead of the
         * server's — then the test is turned in as soon as the server agrees,
         * without telling an online student to reconnect. Only a server that
         * could not be reached at all is a connection problem.
         */
        const fresh = await refreshSession();
        const deadline = Number(fresh?.expiresAt);
        if (!fresh) {
          setError(TIME_UP_OFFLINE);
          window.setTimeout(() => finishRef.current?.('timeExpired'), 5000);
        } else if (!terminal.has(fresh.status) && Number.isFinite(deadline) && deadline > 0 && Date.now() >= deadline) {
          setNotice(TIME_UP_WAITING);
          window.setTimeout(() => finishRef.current?.('timeExpired'), 3000);
        }
      } else {
        const problem = classifySecureExamError(finishError, { expiresAt: active.expiresAt });
        if (!handleProblem(problem)) setError(problem.kind === 'network' ? SUBMIT_OFFLINE : (problem.message || 'The test could not be submitted yet. Try again.'));
      }
    } finally {
      finishingRef.current = false;
      setBusyState(false);
    }
  }, [handleProblem, onFinished, refreshSession, saveDraftNow, setBusyState]);
  finishRef.current = finish;

  const onTimeExpired = useCallback(() => { finishRef.current?.('timeExpired'); }, []);
  // The end of a module's own time (moduleClock, TS03) ends nothing: the
  // screen draws again, now with the test's own time and the line saying so.
  const [, setModuleClockTick] = useState(0);
  const onModuleTimeUp = useCallback(() => { setModuleClockTick((tick) => tick + 1); }, []);

  const policyTitle = getExamPolicy(examType).title;
  // What the start screen knows about the session: what the student's list
  // passed in, or what this screen asked the list for itself.
  const startPreview = sessionPreview && typeof sessionPreview === 'object' ? sessionPreview : loadedPreview;
  const examTitle = title || startPreview?.title || (courseTest ? 'Secure Test' : `${policyTitle} practice test`);

  if (!session) {
    const rules = startScreenRules({
      courseTest,
      questionCount: startPreview?.requiredQuestions ?? delivery?.questionCount ?? null,
      allowance: startScreenTime({ session: startPreview, delivery, courseTest }),
      calculatorMode: courseTest ? (delivery?.calculatorMode || null) : null,
      modules: Boolean(startPreview && readNavigation(startPreview).modules),
      automaticResults: !courseTest && startPreview?.releasePolicy === 'automatic',
      lockThreshold: startPreview?.integrityLockThreshold,
    });
    const resuming = Boolean(startPreview?.status) && startPreview.status !== EXAM_RUNTIME_STATES.NOT_STARTED;
    // Nothing resumes until the teacher continues it: the open test shows the pause, and goes on by itself when they do.
    const startPaused = Boolean(pauseKind(startPreview?.status, startPreview?.clockPaused === true));
    return (
      <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', padding: '20px 16px', boxSizing: 'border-box' }}>
        <section style={{ width: 'min(600px,100%)', textAlign: 'left', padding: 'clamp(18px, 5vw, 30px)', border: '1px solid var(--mm-border)', borderRadius: 14, background: 'var(--mm-surface)', boxSizing: 'border-box' }}>
          <h1 style={{ marginTop: 0, fontSize: 'clamp(calc(20 * var(--mm-px)), calc(5vw * var(--mm-text-scale, 1)), calc(26 * var(--mm-px)))', lineHeight: 1.25, color: 'var(--mm-text-strong)' }}>{examTitle}</h1>
          <h2 style={{ margin: '0 0 8px', fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>How this test works</h2>
          {previewPending && !loadedPreview ? (
            <p role="status" data-secure-start-loading="" style={{ margin: '0 0 16px', color: 'var(--mm-text-muted)', lineHeight: 1.6 }}>Checking where your test stands…</p>
          ) : (
            <ul data-secure-start-rules="" style={{ margin: '0 0 16px', paddingLeft: 20, color: 'var(--mm-text)', lineHeight: 1.6 }}>
              {rules.map((rule) => <li key={rule}>{rule}</li>)}
            </ul>
          )}
          {error && <p role="alert" style={{ color: 'var(--mm-error-text)' }}>{error}</p>}
          <button type="button" disabled={busy || (previewPending && !loadedPreview)} onClick={start} style={primaryButton(!busy && !(previewPending && !loadedPreview))}>{busy ? 'Opening…' : (startPaused ? 'Open paused test' : startLabel || (resuming ? 'Resume test' : 'Start test'))}</button>
        </section>
      </div>
    );
  }

  if (terminal.has(session.status)) {
    const summary = finishedSummary(session, { courseTest, unsavedAtEnd });
    const showResults = summary.canSeeResults && typeof onOpenResults === 'function';
    return (
      <div ref={focusHeadingOnArrival} style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', padding: '20px 16px', boxSizing: 'border-box' }}>
        <section role="status" data-secure-finished={session.status} style={{ width: 'min(560px,100%)', textAlign: 'center', padding: 'clamp(20px, 5vw, 30px)', borderRadius: 14, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', boxSizing: 'border-box' }}>
          <h1 style={screenTitle}>{summary.title}</h1>
          <p style={{ lineHeight: 1.55 }}>{summary.message}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 10 }}>
            {showResults && <button type="button" onClick={() => onOpenResults(session)} style={primaryButton(true)}>See your results</button>}
            {onExitAfterFinished && <button type="button" onClick={onExitAfterFinished} style={showResults ? secondaryButton(true) : primaryButton(true)}>{exitLabel || 'Back to Tests & Exams'}</button>}
          </div>
        </section>
      </div>
    );
  }

  const current = Number.isInteger(position) ? position : null;
  const next = current === null ? null : nextTarget(navigation, current);
  const previous = current === null ? null : previousTarget(navigation, current);
  const pause = pauseKind(session.status, session.clockPaused === true);
  const allowance = timeAllowance(session);
  // A Digital SAT practice test's timer shows module 1's own time first
  // (TS03); once that has run out, the test's own time, and a line saying so.
  const clock = moduleClock(session);
  const moduleTime = clock && !clock.timeUp ? clock : null;
  const threshold = Number(session.integrityLockThreshold) || DEFAULT_INTEGRITY_LOCK_THRESHOLD;
  const fullscreenAvailable = typeof document !== 'undefined' && document.fullscreenEnabled !== false && typeof document.documentElement?.requestFullscreen === 'function';
  const reviewing = view.kind === 'review' || view.kind === 'moduleEnd';
  const jumpTo = (targetPosition) => move(targetFor(navigation, targetPosition));
  // Behind a pause the test cannot be reached — not by a click, not by Tab,
  // not by typing into an answer box under the pause.
  const surfaceInert = Boolean(pause);
  /*
   * THE EXAM'S OWN TOOLS: the Digital SAT reference sheet, and a graphing
   * calculator wherever the item's calculator policy is graphing — resolved
   * from the same inputs the question runtime gives its calculator, so the two
   * never disagree (secureExamTools.js). They live in the toolbar and are
   * mounted once for the session, so a student's graphed lines carry from
   * question to question; the question column is padded clear of them.
   */
  const examSupportProfile = (courseTest || session.accommodationsConfirmed) && studentSupportProfile
    ? assessmentSupportProfile(studentSupportProfile)
    : null;
  const tools = resolveSecureExamTools({
    examType: session.examType || examType,
    sessionCalculatorMode: session.calculatorMode || null,
    question,
    studentSupportProfile: examSupportProfile,
    accommodationConfirmed: courseTest || session.accommodationsConfirmed === true,
    course: ruleCourse,
  });
  const toolLaunchers = (tools.referenceSheet || tools.graphingCalculator) ? (
    <>
      {tools.referenceSheet && <SatReferenceSheet buttonStyle={EXAM_HEADER_CONTROL} onOpenChange={setReferenceSheetOpen} onTabOut={toolTabOut} />}
      <GraphingCalculatorPanel
        available={tools.graphingCalculator && !pause}
        // A practice test's calculator lists zeros, minimum and maximum, as the
        // Digital SAT's Desmos does (TS04). A teacher's secure Test does not:
        // there a listed point could state an answer (keyPointsAllowed).
        keyPoints={!courseTest}
        // and never `solutionHints`: how many solutions, an equation's
        // solution point and where two lines meet are the answer on a secure
        // exam, practice test or not (calculatorPolicy.js solutionHintsAllowed).
        launcherStyle={EXAM_HEADER_CONTROL}
        onOpenChange={setGraphingCalculatorOpen}
        onOpened={() => { if (question?.questionInstanceId) calculatorUsedRef.current.add(question.questionInstanceId); }}
        // Tab out of the open drawer comes back into the test (TABBABLE).
        onTabOut={toolTabOut}
      />
    </>
  ) : null;

  // Only a tool this item still offers holds the test out of reach. An open
  // state left by a tool that is gone (its panel unmounted on an item with no
  // tools) once kept the question inert on a phone with nothing on the screen
  // to close: no answer, no Next, no Submit.
  const sheetOverTest = toolSheetOpen && Boolean(
    (referenceSheetOpen && tools.referenceSheet) || (graphingCalculatorOpen && tools.graphingCalculator && !pause),
  );

  // Beside a phone's sheet only the toolbar is in reach: Escape there closes
  // the sheet too (see TABBABLE). Escape inside a tool closes it there, and
  // goes no further; Escape in a dialog is the dialog's (the pause screen
  // keeps its own off, and the sheet behind it stays as the student left it).
  const closeToolSheetOnEscape = sheetOverTest ? (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (event.target?.closest?.('[role="dialog"], [role="alertdialog"]') && !event.target.closest(EXAM_TOOL_PANEL_SELECTOR)) return;
    event.preventDefault();
    window.dispatchEvent(new CustomEvent(EXAM_TOOL_CLOSE_EVENT));
  } : undefined;

  return <div ref={rootRef} data-secure-exam-status={session.status} onKeyDown={closeToolSheetOnEscape} style={{ minHeight: '100dvh', background: 'var(--mm-surface-sunken)', position: 'relative' }}>
    <span tabIndex={0} data-secure-focus-guard="start" onFocus={(event) => tabEdge(rootRef.current, 'start', event.relatedTarget)} style={focusGuardStyle} />
    {integrityNotice && session.status === EXAM_RUNTIME_STATES.IN_PROGRESS && (
      <div role="alert" data-secure-integrity-warning="" style={{ ...bannerStyle('warning'), position: 'fixed', top: 12, left: 0, right: 0, margin: '0 auto', zIndex: WARNING_LAYER, background: 'var(--mm-warning-bg)', boxShadow: 'var(--mm-shadow-lg)', display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <span><strong>Stay in the test window.</strong> {integrityNotice}</span>
        <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {fullscreenAvailable && !fullscreen && <button type="button" onClick={returnToFullscreen} style={primaryButton(true)}>Return to full screen</button>}
          <button type="button" onClick={() => setIntegrityNotice('')} style={secondaryButton(true)}>OK</button>
        </span>
      </div>
    )}
    <div inert={surfaceInert || undefined} data-secure-exam-surface="" ref={surfaceRef} onFocus={(event) => { lastFocusRef.current = event.target; }}>
      <ExamPrepHeader
        examType={session.examType || examType}
        title={courseTest ? (session.title || examTitle) : null}
        questionOrdinal={(current ?? navigation.cursor) + 1}
        totalQuestions={navigation.total || session.requiredQuestions}
        expiresAt={moduleTime ? moduleTime.expiresAt : session.expiresAt}
        clockPaused={session.clockPaused === true}
        pausedRemainingSeconds={moduleTime ? moduleTime.pausedRemainingSeconds : session.pausedRemainingSeconds}
        onTimeExpired={moduleTime ? onModuleTimeUp : onTimeExpired}
        timeScope={moduleTime ? { module: moduleTime.number } : null}
        reviewFlagged={currentFlagged}
        onToggleReviewFlag={!reviewing && question && !pause ? toggleFlag : null}
        onOpenNavigator={navigation.total ? (navigatorOpen ? () => setNavigatorOpen(false) : openNavigator) : null}
        navigatorOpen={navigatorOpen}
        navigatorId="secure-question-list"
        extendedTime={allowance.extended}
        tools={toolLaunchers}
      />
      {navigatorOpen && !pause && (
        <SecureExamNavigator
          id="secure-question-list"
          navigation={navigation}
          current={current}
          busy={busy}
          onJump={(cell) => move(cell.target)}
          onReview={() => move({ kind: 'review' })}
          onClose={() => setNavigatorOpen(false)}
        />
      )}
      {session.watermarkEnabled !== false && <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', display: 'grid', placeItems: 'center', opacity: .025, fontSize: 'clamp(calc(36 * var(--mm-px)),calc(10vw * var(--mm-text-scale, 1)),calc(100 * var(--mm-px)))', fontWeight: 900, transform: 'rotate(-20deg)' }}>MATHMASTER SECURE</div>}
      {notice && <div role="status" data-secure-notice="" style={bannerStyle('info')}>{notice}</div>}
      {clock?.timeUp && <div role="status" data-secure-module-time-up={clock.number} style={bannerStyle('info')}>{moduleTimeUpNotice(clock.number)}</div>}
      {error && <div role="alert" style={bannerStyle('error')}>{error}</div>}
      <div ref={columnRef} data-secure-question-column="" inert={sheetOverTest || undefined} style={{ paddingLeft: room.paddingLeft, paddingRight: room.paddingRight }}>
      {reviewing ? (
        <SecureExamSubmitReview
          mode={view.kind === 'moduleEnd' ? 'moduleEnd' : 'submit'}
          navigation={navigation}
          finishing={view.target?.finishing || null}
          next={view.target?.next || null}
          courseTest={courseTest}
          busy={busy}
          onJump={jumpTo}
          onBack={backToQuestion}
          onSubmit={() => finish('studentSubmit')}
          onContinue={() => move({ kind: 'open', position: view.target.next.start, closeModule: true })}
        />
      ) : (
        <>
          {recordedHere ? (
            <main style={{ width: 'min(820px, 100%)', margin: '0 auto', padding: '28px 18px 24px', boxSizing: 'border-box' }}>
              <section role="status" style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-border)', borderRadius: 14, padding: 'clamp(18px, 4vw, 30px)' }}>
                <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase' }}>Question {(current ?? 0) + 1}</div>
                <p style={{ margin: '10px 0 6px', fontSize: 'calc(18 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-strong)' }}>This answer was recorded earlier and can&apos;t be changed.</p>
                <p style={{ margin: 0, color: 'var(--mm-text-muted)' }}>Use Next to keep going, or open the question list.</p>
              </section>
            </main>
          ) : question ? (
            <SecureExamQuestionPlayer
              key={question?.questionInstanceId || 'waiting'}
              examType={session.examType || examType}
              sessionCalculatorMode={session.calculatorMode || null}
              question={question}
              draftKey={itemDraftKey(session.examSessionId, question?.questionInstanceId)}
              initialResponsePayload={question?._draftResponse}
              studentSupportProfile={courseTest || session.accommodationsConfirmed ? studentSupportProfile : null}
              accommodationConfirmed={courseTest || session.accommodationsConfirmed === true}
              busy={busy || Boolean(pause)}
              navigationMode
              // One calculator: the toolbar's graphing calculator, never a
              // second one inside the question (H-19).
              calculatorInToolbar={tools.graphingCalculator}
              onSubmit={saveItemNow}
              onDraftChange={autosaveDraft}
            />
          ) : (
            <div role="status" style={{ padding: 36, textAlign: 'center', color: 'var(--mm-text-muted)' }}>
              {busy || pause ? 'Opening the question…' : (
                <>
                  <p style={{ margin: '0 0 12px' }}>This question didn&apos;t open.</p>
                  <button type="button" onClick={() => move(targetFor(navigation, current ?? navigation.cursor))} style={secondaryButton(true)}>Try again</button>
                </>
              )}
            </div>
          )}
          <nav aria-label="Move between questions" style={{ width: 'min(820px, 100%)', margin: `${question && !recordedHere ? -40 : 0}px auto 0`, padding: '0 18px 32px', boxSizing: 'border-box', display: 'grid', gap: 10, position: 'relative' }}>
            {question && saveState !== 'idle' && (
              <p role="status" aria-live="polite" data-secure-save-state={saveState} style={{ margin: 0, fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: saveState === 'saved' ? 'var(--mm-success-text)' : saveState === 'saving' ? 'var(--mm-text-muted)' : 'var(--mm-warning-text)' }}>
                {SAVE_LABEL[saveState]}
              </p>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" data-secure-nav="previous" onClick={() => move(previous)} disabled={busy || !previous} style={secondaryButton(!busy && Boolean(previous))}>← Previous</button>
              <button type="button" data-secure-nav="next" onClick={() => move(next)} disabled={busy || !next} style={primaryButton(!busy && Boolean(next))}>{nextActionLabel(next)} →</button>
            </div>
            <div style={{ textAlign: 'center' }}>
              <button type="button" data-secure-nav="review" onClick={() => move({ kind: 'review' })} disabled={busy} style={{ ...secondaryButton(!busy), background: 'transparent' }}>Review and submit</button>
            </div>
          </nav>
        </>
      )}
      </div>
    </div>
    {pause && (
      <Dialog ref={pauseRef} role="alertdialog" closeOnEscape={false} returnFocus={false} aria-labelledby="secure-pause-title" aria-describedby="secure-pause-detail" data-secure-pause={pause} style={{ position: 'fixed', inset: 0, zIndex: PAUSE_LAYER, background: PAUSE_SCREEN_BACKGROUND, color: '#fff', display: 'grid', placeItems: 'center', padding: 24, outline: 'none' }}>
        <div style={{ maxWidth: 520, textAlign: 'center' }}>
          {pause === 'teacher' ? (
            <>
              <h1 id="secure-pause-title" style={pauseTitle}>Your teacher paused the test</h1>
              <p id="secure-pause-detail" style={{ lineHeight: 1.55, color: '#e8eaed' }}>{session.timed ? 'Your answers are saved and your time is stopped.' : 'Your answers are saved.'} Wait here — it will continue when your teacher resumes it.</p>
            </>
          ) : (
            <>
              <h1 id="secure-pause-title" style={pauseTitle}>Your test is paused</h1>
              <p id="secure-pause-detail" style={{ lineHeight: 1.55, color: '#e8eaed' }}>{integrityPauseText(threshold)}</p>
            </>
          )}
          <p style={{ color: '#bdc1c6', fontSize: 'calc(14 * var(--mm-px))' }}>This screen continues on its own when your teacher lets you back in.</p>
        </div>
      </Dialog>
    )}
    <span tabIndex={0} data-secure-focus-guard="end" onFocus={(event) => tabEdge(rootRef.current, 'end', event.relatedTarget)} style={focusGuardStyle} />
  </div>;
};

export default SecureExamContainer;
