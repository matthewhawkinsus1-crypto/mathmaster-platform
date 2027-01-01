import React, { useCallback, useEffect, useRef, useState } from 'react';
import SecureExamContainer from '../assessment/SecureExamContainer.jsx';
import SecureExamReview from '../assessment/SecureExamReview.jsx';
import TestCycleCorrections from './TestCycleCorrections.jsx';
import { getStudentTestCycle } from '../../services/testCycleService.js';
import { TEST_CYCLE_STAGE, stageIsSecure } from '../../platform/assessment/testCycle.js';
import { studentScheduleBlocks } from '../../platform/student/testCycleScheduleView.js';
import { formatDateTime } from '../../assignmentLifecycle.js';
import { testCycleBringText, testCycleDeliveryText } from '../../platform/student/assignedTestCyclesModel.js';
import { opensWhenPhrase } from '../../platform/student/studentWhen.js';
import { describeStudentError } from '../../platform/student/studentErrorText.js';
import { LEVEL } from '../../platform/student/navigationModel.js';
import { isSecureExamActive } from '../../platform/assessment/secureExamPresence.js';
import {
  TEST_CYCLE_VIEW,
  readTestCycleView,
  testCycleModeFor,
  testCycleViewFor,
  testCycleViewOffered,
  writeTestCycleView,
} from '../../platform/student/testCycleViewHistory.js';
import {
  markTestCycleSeen,
  retestPolicyRelevant,
  reviewRequirementText,
  reviewSkillRows,
  reviewWasWaived,
  testCycleCardDueFacts,
  testReviewLabel,
  testReviewSessionIdFor,
  testSkillsSection,
} from '../../platform/student/testCycleDiscovery.js';

/*
 * ONE CARD. ONE STAGE. ONE GRADE.
 *
 * A student meets Review, Test, Corrections and Retest as a single assignment,
 * and at any moment this card offers exactly one of them — the one the SERVER
 * says they are eligible to enter. The stage is never computed here: a browser
 * that could work out its own stage could work out that it is allowed into a
 * retest it has not earned.
 *
 * WHAT EACH STAGE OPENS.
 *
 *   review        the ordinary MathMaster assignment runtime, via onOpenReview
 *   test/retest   SecureExamContainer — the SAME component the SAT, ACT,
 *                 TSIA2 and ASVAB simulations use, with the same integrity
 *                 logger, timer, autosave and proctor lock
 *   corrections   TestCycleCorrections, which is deliberately not secure
 *
 * There is no fourth runtime, and no stage-specific fork inside the secure one.
 *
 * WHAT A STUDENT IS TOLD, WITHOUT ASKING. Why the next thing is locked and what
 * unlocks it (per phase), whether the Test is timed, what a retest can do to a
 * grade, when the assessment is due or opens, and how far along Review and
 * Corrections are. None of it is a score the teacher has not released.
 *
 * AND WHAT HELPS THEM PREPARE. Before the Test, what is on it (the blueprint's
 * skills and how many questions each). During Review, how they are doing on
 * each Review skill, weakest first, with a way to practise the ones they have
 * started — the teacher's Review rule still decides what unlocks the Test.
 * Once a Test's results are released, "Review my Test" reaches its answers and
 * worked solutions from Corrections and afterwards — never while a Retest can
 * be answered. The retest rule ("can raise your grade up to 70%") is shown
 * only while a retest could still change the grade: a student who passed is
 * not read a cap meant for failing. Each of these is shaped by a tested helper
 * in testCycleDiscovery.js, and every skill is named the way
 * secureExamResultsModel.js names it everywhere else.
 *
 * A REVIEW OPENED FROM CORRECTIONS LIES OVER THEM. Corrections stay mounted,
 * hidden, while the released Test is open, so the practice question, an
 * answer typed and not yet checked, and its tries left are all as the student
 * left them; Back returns focus to the corrections heading. Back from any
 * review to the card returns focus to the card's heading.
 *
 * IT FOLLOWS THE SERVER. `refreshKey` changes when the student's grade document
 * changes — Review progress landing, a teacher releasing results, a retest
 * opening — and the card asks the server again, so a student never has to
 * reload to find their Test unlocked.
 *
 * CORRECTIONS AND EACH REVIEW ARE BROWSER ENTRIES (NV14). Browser Back from
 * them returns to the card (from a review opened in Corrections, to
 * Corrections), and a reload stays on them — while the card would still open
 * them (testCycleViewHistory.js). `historyOwner` is the signed-in account
 * that owns the entries; without one (a teacher's preview) the card writes
 * no history.
 */

const shell = {
  background: 'var(--mm-surface)',
  border: '1px solid var(--mm-border)',
  borderRadius: 14,
  padding: 'clamp(16px, 4vw, 24px)',
  display: 'grid',
  gap: 12,
  color: 'var(--mm-text)',
};

const STAGE_TONE = {
  [TEST_CYCLE_STAGE.REVIEW]: { background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)' },
  [TEST_CYCLE_STAGE.TEST]: { background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' },
  [TEST_CYCLE_STAGE.AWAITING_RELEASE]: { background: 'var(--mm-surface-control)', color: 'var(--mm-text)' },
  [TEST_CYCLE_STAGE.PASSED]: { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' },
  [TEST_CYCLE_STAGE.CORRECTIONS]: { background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)' },
  [TEST_CYCLE_STAGE.RETEST_READY]: { background: 'var(--mm-surface-control)', color: 'var(--mm-text)' },
  [TEST_CYCLE_STAGE.RETEST]: { background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' },
  [TEST_CYCLE_STAGE.RETEST_SUBMITTED]: { background: 'var(--mm-surface-control)', color: 'var(--mm-text)' },
  [TEST_CYCLE_STAGE.COMPLETE]: { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' },
  [TEST_CYCLE_STAGE.RETEST_CLOSED]: { background: 'var(--mm-surface-control)', color: 'var(--mm-text)' },
};

const PHASE_STATUS_LABEL = {
  available: 'Available', locked: 'Locked', ready: 'Ready', inProgress: 'In progress',
  completed: 'Complete', pending: 'Pending', required: 'Required', notRequired: 'Not required',
  unavailable: 'Unavailable', closed: 'Closed',
  // The Test's class-time window closed before it was started.
  missed: 'Not taken',
};

const PHASE_STATUS_COLOR = {
  ready: 'var(--mm-success-text)',
  inProgress: 'var(--mm-primary-text)',
  available: 'var(--mm-primary-text)',
  required: 'var(--mm-warning-text)',
  completed: 'var(--mm-success-text)',
  missed: 'var(--mm-warning-text)',
};

const actionButtonStyle = ({ enabled }) => ({
  minHeight: 48,
  padding: '10px 20px',
  border: 0,
  borderRadius: 9,
  fontWeight: 900,
  cursor: enabled ? 'pointer' : 'not-allowed',
  // Disabled is a readable token pair in both themes. It used to be white text
  // on #dadce0, which a student read as a blank grey bar.
  background: enabled ? 'var(--mm-primary)' : 'var(--mm-surface-control-strong)',
  color: enabled ? 'var(--mm-on-primary)' : 'var(--mm-disabled-text)',
});

const quietButtonStyle = {
  minHeight: 48,
  padding: '10px 16px',
  borderRadius: 9,
  border: '1px solid var(--mm-border-strong)',
  background: 'var(--mm-surface)',
  color: 'var(--mm-text)',
  fontWeight: 800,
  cursor: 'pointer',
};

const factStyle = { margin: 0, fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.5 };

// How often an open Test review asks whether it may still be shown.
const TEST_REVIEW_RECHECK_MS = 30000;

// `exitLabel`: the Back control's words, naming where it goes ("← Home");
// App derives it from where the card was opened (NAV-9).
export const TestCycleCard = ({ assignmentId, studentId = null, studentProfile = null, dueAt = null, lateDueAt = null, onOpenReview = null, onExit = null, exitLabel = '← Assignments', refreshKey = null, previewCard = null, onPreviewEnter = null, onPracticeSkill = null, historyOwner = null }) => {
  /*
   * PREVIEW MODE. A teacher previewing a stage hands the card a locally built
   * payload in exactly the shape the server returns. The card then makes NO
   * call at all — no student callable, no session, no record — and its action
   * button goes to the preview's own handler instead of a secure runtime.
   */
  const previewing = Boolean(previewCard);
  const [card, setCard] = useState(previewCard);
  const [mode, setMode] = useState('card');
  // Where "Review my Test" was opened from, so its Back returns there — to
  // the card, or to the corrections question the student was working on.
  const [testReviewReturn, setTestReviewReturn] = useState('card');
  const [loading, setLoading] = useState(true);
  // What the last failed load said, in a student's words (NAV-11), and how
  // many loads have failed in a row (Try again stops being offered after two,
  // unless the request got no answer at all: a dropped connection is retried
  // for as long as the student wants, TC17).
  const [error, setError] = useState(null);
  const failedLoadsRef = useRef(0);
  const modeRef = useRef(mode);
  useEffect(() => { modeRef.current = mode; }, [mode]);

  // This card's own browser entries (NV14, testCycleViewHistory.js): the
  // signed-in student's card only, never a teacher's preview.
  const tracksHistory = !previewing && Boolean(historyOwner) && typeof window !== 'undefined';
  const historyRef = useRef(null);
  historyRef.current = { assignmentId, owner: historyOwner };
  // The screen this card's entry named when the card opened on it (Back,
  // Forward or a reload): opened once the server's card says it still may be.
  const [recordedView] = useState(() => (tracksHistory ? readTestCycleView(window.history.state, { assignmentId, owner: historyOwner }) : null));
  const pendingViewRef = useRef(recordedView && recordedView !== TEST_CYCLE_VIEW.CARD ? recordedView : null);
  const showViewRef = useRef(null);
  const view = testCycleViewFor({ mode, testReviewReturn });
  const viewRef = useRef(view);
  viewRef.current = view;
  const cardRef = useRef(card);
  cardRef.current = card;

  // Where focus goes when a full-screen review hands the screen back: the
  // card's heading, or the corrections heading the student left.
  const headingRef = useRef(null);
  const correctionsRef = useRef(null);
  const returnFocusRef = useRef(null);
  useEffect(() => {
    const returnTo = returnFocusRef.current;
    if (!returnTo || returnTo !== mode) return;
    returnFocusRef.current = null;
    if (returnTo === 'corrections') correctionsRef.current?.querySelector('[data-corrections-heading]')?.focus();
    else headingRef.current?.focus();
  }, [mode, card]);

  // The server writes a release in steps (score, then the corrections plan), so
  // two loads can be in flight at once. Only the newest one may set the card:
  // an older answer landing last would put "Corrections being prepared" back.
  const loadSeqRef = useRef(0);
  const load = useCallback(async () => {
    if (previewing) { setLoading(false); return; }
    loadSeqRef.current += 1;
    const seq = loadSeqRef.current;
    setLoading(true);
    try {
      const next = await getStudentTestCycle({ assignmentId });
      if (seq !== loadSeqRef.current) return;
      setCard(next);
      setError(null);
      failedLoadsRef.current = 0;
      // The screen the entry named opens with this answer, if it may.
      const pending = pendingViewRef.current;
      if (pending) {
        pendingViewRef.current = null;
        showViewRef.current?.(pending, next, { focus: false });
      }
      // Opening the card is seeing it: the list's "New" marker for this cycle
      // clears until its stage changes again.
      if (studentId) markTestCycleSeen(studentId, assignmentId);
    } catch (loadError) {
      if (seq !== loadSeqRef.current) return;
      failedLoadsRef.current += 1;
      setError(describeStudentError(loadError, { level: LEVEL.TEST_CYCLE, retryCount: failedLoadsRef.current - 1 }));
    } finally {
      if (seq === loadSeqRef.current) setLoading(false);
    }
  }, [assignmentId, studentId, previewing]);

  useEffect(() => { load(); }, [load]);

  // The review the student opened, and the check that it is still theirs to
  // see (below). Only a review the server no longer offers changes anything:
  // while it holds, the card (and the corrections behind the review) stay as
  // they are.
  const openTestReviewIdRef = useRef(null);
  const recheckTestReview = useCallback(async () => {
    if (previewing || modeRef.current !== 'testReview') return;
    try {
      const next = await getStudentTestCycle({ assignmentId });
      if (modeRef.current !== 'testReview') return;
      if (testReviewSessionIdFor(next) === openTestReviewIdRef.current) return;
      openTestReviewIdRef.current = null;
      setCard(next);
      returnFocusRef.current = 'card';
      setMode('card');
    } catch {
      // A check that fails says nothing about permission; the next one asks again.
    }
  }, [assignmentId, previewing]);
  useEffect(() => { if (previewCard) setCard(previewCard); }, [previewCard]);

  // Opens the screen an entry names, if the card's own button would open it
  // now (judged on `current`, the server's card); otherwise the card, and the
  // entry — while it is still this card's — is rewritten to say so. Returns
  // the screen shown.
  showViewRef.current = (wanted, current, { focus = true } = {}) => {
    const shown = testCycleViewOffered(wanted, current) ? wanted : TEST_CYCLE_VIEW.CARD;
    if (shown !== wanted && readTestCycleView(window.history.state, historyRef.current) !== null) {
      writeTestCycleView(TEST_CYCLE_VIEW.CARD, { ...historyRef.current, replace: true });
    }
    const next = testCycleModeFor(shown);
    if (next.mode === 'testReview') openTestReviewIdRef.current = testReviewSessionIdFor(current);
    // Back within the card puts focus where its own Back buttons do.
    if (focus) returnFocusRef.current = next.mode === 'corrections' || next.mode === 'card' ? next.mode : null;
    setTestReviewReturn(next.testReviewReturn);
    setMode(next.mode);
    return shown;
  };

  // The screen on show, as this card's entry: a new screen is a new entry, so
  // Back returns to the one before it. Nothing is written while the entry
  // still names a screen waiting for the server, or when the entry is not
  // this card's (App has not written it yet, or the student is leaving).
  useEffect(() => {
    if (!tracksHistory || pendingViewRef.current) return;
    const recorded = readTestCycleView(window.history.state, historyRef.current);
    if (recorded === null || recorded === view) return;
    writeTestCycleView(view, historyRef.current);
  }, [view, tracksHistory]);

  // Back and Forward between the card's entries.
  useEffect(() => {
    if (!tracksHistory) return undefined;
    const restore = (event) => {
      // Back never leaves a running secure Test: App puts its entry back.
      if (isSecureExamActive()) return;
      const recorded = readTestCycleView(event.state, historyRef.current);
      // Another screen's entry: App changes the screen.
      if (recorded === null) return;
      if (!cardRef.current) {
        pendingViewRef.current = recorded === TEST_CYCLE_VIEW.CARD ? null : recorded;
        return;
      }
      if (recorded === viewRef.current) return;
      // Back on the card, it asks the server again, as its own Back does.
      if (showViewRef.current(recorded, cardRef.current) === TEST_CYCLE_VIEW.CARD) load();
    };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [tracksHistory, load]);

  // The server's answer can change while the card is open. Ask again when the
  // student's own grade document says something moved, and when they come back
  // to the tab — but never underneath an open secure exam or corrections set.
  useEffect(() => {
    if (refreshKey === null || refreshKey === undefined) return;
    if (modeRef.current === 'card') load();
    else if (modeRef.current === 'testReview') recheckTestReview();
  }, [refreshKey, load, recheckTestReview]);
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible' && modeRef.current === 'card') load(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [load]);

  // THE TEST REVIEW CLOSES WHEN ITS PERMISSION DOES. While the released Test
  // (every answer and worked solution) is open, the card keeps asking the
  // server whether it may still be shown: when the student's grade document
  // changes, when they come back to the tab or window, and every 30 seconds.
  // The moment the server stops offering it (a Retest opened, Corrections
  // waived) the review closes, its data with it. The server already refuses a
  // new review then; this stops an open one outliving that.
  useEffect(() => {
    if (mode !== 'testReview') return undefined;
    const onVisible = () => { if (document.visibilityState === 'visible') recheckTestReview(); };
    const interval = window.setInterval(recheckTestReview, TEST_REVIEW_RECHECK_MS);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', recheckTestReview);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', recheckTestReview);
    };
  }, [mode, recheckTestReview]);

  if (loading && !card) return <section style={shell}><p role="status" style={{ color: 'var(--mm-text-muted)', margin: 0 }}>Loading your assessment…</p></section>;
  if (error && !card) {
    // Never a dead end: the server's sentence or "Can't reach MathMaster",
    // Try again only while it can help, and always a named way out.
    return (
      <section style={shell} data-test-cycle-error>
        <h1 style={{ margin: 0, letterSpacing: '-0.24px', lineHeight: '118%', fontSize: 'calc(20 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>This test could not be opened</h1>
        <p role="alert" style={{ color: 'var(--mm-error-text)', margin: 0 }}>{error.text}</p>
        {error.exhaustedMessage && <p style={{ margin: 0, color: 'var(--mm-text)' }}>{error.exhaustedMessage}</p>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {error.retry && (
            <button type="button" onClick={load} style={{ ...quietButtonStyle, minHeight: 44 }}>Try again</button>
          )}
          {onExit && (
            <button type="button" data-test-cycle-exit {...(globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeExit('Test', exitLabel) : null)} onClick={onExit} style={{ ...quietButtonStyle, minHeight: 44 }}>{exitLabel}</button>
          )}
        </div>
      </section>
    );
  }
  if (!card) return null;

  // The released original Test, when this stage may show it (see the helper).
  // A teacher preview has no student session to open, so it never offers one.
  const testReviewId = previewing ? null : testReviewSessionIdFor(card);
  const openTestReview = (from) => { openTestReviewIdRef.current = testReviewId; setTestReviewReturn(from); setMode('testReview'); };
  const backToCard = () => { returnFocusRef.current = 'card'; setMode('card'); load(); };

  // Secure delivery owns the whole screen while it runs, and there is no exit
  // control inside it — leaving through an app button would unmount the
  // integrity logger and break the monitored-session contract.
  if (mode === 'secure' && card.examSessionId) {
    return (
      <SecureExamContainer
        examSessionId={card.examSessionId}
        examType="courseTest"
        studentSupportProfile={studentProfile}
        title={card.stage === TEST_CYCLE_STAGE.RETEST ? `${card.title} — Retest` : card.title}
        startLabel={card.actionLabel}
        delivery={card.delivery || null}
        exitLabel="Back to my assessment"
        onFinished={() => {}}
        onExitAfterFinished={() => { setMode('card'); load(); }}
      />
    );
  }

  // A completed cycle's action is "Review Test" / "Review Retest", and it has
  // to actually open the released review. Falling through to onExit would have
  // made the advertised action a way of leaving the screen.
  if (mode === 'review' && card.reviewExamSessionId) {
    return (
      <SecureExamReview
        examSessionId={card.reviewExamSessionId}
        onBack={backToCard}
        onPracticeSkill={onPracticeSkill}
        skillLabels={card.testSkills}
        backLabel="Back to my assessment"
        studentSupportProfile={studentProfile}
      />
    );
  }

  // Corrections — and the released Test opened from inside them, drawn over
  // the corrections rather than instead of them (see above).
  const reviewingFromCorrections = mode === 'testReview' && testReviewReturn === 'corrections' && Boolean(testReviewId);
  if ((mode === 'corrections' || reviewingFromCorrections) && card.corrections) {
    return (
      <>
        <div ref={correctionsRef} style={reviewingFromCorrections ? { display: 'none' } : undefined}>
          <TestCycleCorrections
            assignmentId={assignmentId}
            corrections={card.corrections}
            reviewExamSessionId={testReviewId}
            testAnswersHeld={card.testAnswersHeld === true}
            studentSupportProfile={studentProfile}
            onReviewTest={() => openTestReview('corrections')}
            onProgress={load}
            onComplete={backToCard}
            onExit={backToCard}
          />
        </div>
        {reviewingFromCorrections && (
          <SecureExamReview
            examSessionId={testReviewId}
            onBack={() => { returnFocusRef.current = 'corrections'; setMode('corrections'); }}
            onPracticeSkill={onPracticeSkill}
            skillLabels={card.testSkills}
            backLabel="Back to my corrections"
            studentSupportProfile={studentProfile}
          />
        )}
      </>
    );
  }

  if (mode === 'testReview' && testReviewId) {
    return (
      <SecureExamReview
        examSessionId={testReviewId}
        onBack={backToCard}
        onPracticeSkill={onPracticeSkill}
        skillLabels={card.testSkills}
        backLabel="Back to my assessment"
        studentSupportProfile={studentProfile}
      />
    );
  }

  const tone = STAGE_TONE[card.stage] || { background: 'var(--mm-surface-control)', color: 'var(--mm-text)' };
  // The two stages whose action is "open the released secure review".
  const isReviewAction = [TEST_CYCLE_STAGE.PASSED, TEST_CYCLE_STAGE.COMPLETE].includes(card.stage);
  const enter = () => {
    if (previewing) return onPreviewEnter?.(card.stage);
    if (card.stage === TEST_CYCLE_STAGE.REVIEW) return onOpenReview?.(assignmentId);
    if (stageIsSecure(card.stage)) return setMode('secure');
    if (card.stage === TEST_CYCLE_STAGE.CORRECTIONS) return setMode('corrections');
    if (card.reviewExamSessionId) return setMode('review');
    return onExit?.();
  };
  const enabled = card.canEnter && !(isReviewAction && !card.reviewExamSessionId);
  const availability = card.availability || null;
  const review = card.reviewProgress || null;
  // An external-original cycle's one secure session is the retest.
  const noun = card.policy?.external ? 'Retest' : 'Test';
  // How the secure sitting runs is only news while one is ahead: not in
  // Corrections, not after submitting, not once the cycle is finished.
  const sittingAhead = [TEST_CYCLE_STAGE.REVIEW, TEST_CYCLE_STAGE.TEST, TEST_CYCLE_STAGE.RETEST_READY, TEST_CYCLE_STAGE.RETEST].includes(card.stage);
  const reviewSkills = card.stage === TEST_CYCLE_STAGE.REVIEW ? reviewSkillRows(card.reviewBySkill) : [];
  // Said as it is: a waived Review is not a finished one, a Retest is not
  // called the Test or given the Test's length, and late work that is still
  // open says until when (each from a tested helper in testCycleDiscovery.js).
  const reviewWaived = reviewWasWaived(card);
  // How long the sitting ahead is, and what to have for it, are the Tests &
  // Exams row's own sentences (TC16): said in one helper, so the card and the
  // row cannot drift apart.
  const deliveryText = testCycleDeliveryText(card);
  const bringText = testCycleBringText(card);
  // The student's own dates; in Corrections and the Retest, the home-window
  // close the server enforces (testCycleCardDueFacts).
  const due = testCycleCardDueFacts({ card, dueAt, lateDueAt });
  const scheduleBlocks = studentScheduleBlocks(card);
  const testSkills = testSkillsSection(card);

  return (
    <section style={shell} data-test-cycle-stage={card.stage} data-availability={availability?.reason || 'open'}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ ...tone, fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase', padding: '5px 10px', borderRadius: 999 }}>{card.statusLabel}</span>
        {/* A fact about the Test, not a warning: red is for something wrong. */}
        {card.secure && (
          <span data-secure-label="" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-muted)' }}>
            <svg width="1.1em" height="1.1em" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
            </svg>
            Secure · monitored
          </span>
        )}
        {card.hintsAllowed && <span style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-success-text)' }}>Help allowed</span>}
      </div>
      {/* The screen's top heading (NAV-15): the test's name. */}
      <h1 ref={headingRef} tabIndex={-1} style={{ margin: 0, letterSpacing: '-0.24px', lineHeight: '118%', fontSize: 'clamp(calc(18 * var(--mm-px)), calc(4vw * var(--mm-text-scale, 1)), calc(23 * var(--mm-px)))', color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>{card.title}</h1>
      <p style={{ margin: 0, color: 'var(--mm-text)', lineHeight: 1.55 }}>{globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeGradeWords(card.detail) ?? card.detail : card.detail}</p>

      {availability?.reason === 'scheduled' && availability.opensAt && (
        <p role="status" style={{ margin: 0, padding: '10px 12px', borderRadius: 9, background: 'var(--mm-info-bg)', color: 'var(--mm-info-text)', fontWeight: 800 }}>
          Opens {opensWhenPhrase(availability.opensAt)}.
        </p>
      )}

      {/* When each part is open, in exact school times, and whether it can be
          done from home. Only what is still ahead of this student is shown
          (studentScheduleBlocks); nothing here grants entry — the server
          checks the same windows when Start is pressed. */}
      {scheduleBlocks.length > 0 && (
        <div data-test-cycle-schedule="" style={{ display: 'grid', gap: 8, padding: '12px 14px', background: 'var(--mm-surface-sunken)', borderRadius: 10 }}>
          {scheduleBlocks.map((block) => (
            <div key={block.id} data-schedule-block={block.id} data-window-state={block.state} style={{ display: 'grid', gap: 2 }}>
              <strong style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>{block.title}: {block.headline}</strong>
              <span style={{ fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, color: 'var(--mm-text)' }}>{block.detail}</span>
              {block.home && <span style={{ fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, fontWeight: 700, color: 'var(--mm-text)' }}>{block.home}</span>}
            </div>
          ))}
          <span style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>Times are school time. A window is when you can start; it is not a timer.</span>
        </div>
      )}

      {card.stage === TEST_CYCLE_STAGE.REVIEW && review && review.total > 0 && (
        <p style={factStyle}>
          Review: {review.attempted} of {review.total} questions answered. {reviewRequirementText(review, noun)}
        </p>
      )}

      {/* Always show the whole cycle. The server supplies status-only phase
          metadata; secure questions are fetched only after the secure runtime
          independently authorizes Start Test/Retest. */}
      {Array.isArray(card.phases) && (
        <ol aria-label="Test Cycle phases" style={{ listStyle: 'none', display: 'grid', gap: 8, padding: 0, margin: 0 }}>
          {card.phases.map((phase) => (
            <li key={phase.id} data-test-cycle-phase={phase.id} data-phase-status={phase.status} style={{ padding: '10px 12px', border: '1px solid var(--mm-border-soft)', borderRadius: 9, background: 'var(--mm-surface-sunken)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <strong style={{ color: 'var(--mm-text-strong)' }}>{phase.label}{phase.secure ? ' · Secure' : ''}</strong>
                <span style={{ fontWeight: 800, color: PHASE_STATUS_COLOR[phase.status] || 'var(--mm-text-muted)' }}>{phase.id === 'review' && phase.status === 'completed' && reviewWaived ? 'Waived by your teacher' : (PHASE_STATUS_LABEL[phase.status] || phase.status)}</span>
              </div>
              {phase.reason && <p style={{ margin: '5px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{phase.reason}</p>}
            </li>
          ))}
        </ol>
      )}

      {card.stage === TEST_CYCLE_STAGE.TEST && card.canEnter && card.actionLabel === 'Start Test' && (
        <p role="status" aria-live="polite" style={{ margin: 0, padding: '10px 12px', borderRadius: 9, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontWeight: 800 }}>
          {reviewWaived ? 'Test unlocked — your teacher waived the rest of your Review.' : 'Test unlocked — your Review is complete.'}
        </p>
      )}

      {/* The grade breakdown, from the one canonical record. When no retest
          happened this is deliberately just the test score. */}
      {card.grade?.rows?.length > 0 && (
        <dl style={{ display: 'grid', gap: 6, margin: 0, padding: '12px 14px', background: 'var(--mm-surface-sunken)', borderRadius: 10 }}>
          {card.grade.rows.map((row) => (
            <div key={row.key} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <dt style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{row.label}</dt>
              <dd style={{ margin: 0, fontWeight: row.key === 'recordedGrade' ? 900 : 600, fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>{globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeGrade(row.value) ?? row.value : row.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* The facts a student would otherwise have to ask about. */}
      <div style={{ display: 'grid', gap: 4 }}>
        {deliveryText && sittingAhead && (
          <p data-test-cycle-delivery="" style={factStyle}>
            {/* The minutes are this student's own, extended time included
                (testCycleDeliveryFacts). Answers stay changeable until Submit:
                every secure item is a draft until the session is finalized. */}
            {deliveryText} You can change your answers until you submit.
          </p>
        )}
        {bringText && sittingAhead && (
          <p data-test-cycle-bring="" style={factStyle}>{bringText}</p>
        )}
        {/* Only while a retest could still happen. A student who passed is not
            read a cap meant for a failing grade, and once the cycle is finished
            the breakdown above already shows the rule that was applied. */}
        {card.policy?.summary && retestPolicyRelevant(card) && <p style={factStyle}>{card.policy.summary}</p>}
        {due.dueAt && (
          <p data-test-cycle-due="" style={factStyle}>
            Due {formatDateTime(due.dueAt)}.{due.finalLateDueAt ? ` Late work is accepted until ${formatDateTime(due.finalLateDueAt)}.` : ''}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          disabled={!card.canEnter || (isReviewAction && !card.reviewExamSessionId)}
          onClick={enter}
          style={actionButtonStyle({ enabled })}
        >
          {card.actionLabel}
        </button>
        {testReviewId && (
          <button type="button" onClick={() => openTestReview('card')} style={quietButtonStyle}>
            {testReviewLabel(card)}
          </button>
        )}
        {onExit && (
          <button type="button" data-test-cycle-exit {...(globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeExit(card.title, exitLabel) : null)} onClick={onExit} style={quietButtonStyle}>
            {exitLabel}
          </button>
        )}
      </div>

      {/* How the Review is going, skill by skill — what to practise, not what
          unlocks the Test (the Review line above states the teacher's rule).
          Below the action, like the study guide, so "Continue Review" stays on
          the first screen of a Chromebook. */}
      {reviewSkills.length > 0 && (
        <section aria-labelledby="review-skill-progress" style={{ display: 'grid', gap: 6, paddingTop: 12, borderTop: '1px solid var(--mm-border-soft)', textAlign: 'left' }}>
          <h3 id="review-skill-progress" style={{ margin: 0, fontSize: 'calc(14 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>How your Review is going</h3>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
            {reviewSkills.map((skill) => (
              <li key={skill.key} data-review-skill={skill.key} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '6px 12px', padding: '8px 12px', border: '1px solid var(--mm-border-soft)', borderRadius: 9, background: 'var(--mm-surface-sunken)' }}>
                <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                  <strong style={{ display: 'block', color: 'var(--mm-text-strong)', fontSize: 'calc(14 * var(--mm-px))', overflowWrap: 'anywhere' }}>{skill.label}</strong>
                  <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{skill.summary}</span>
                </div>
                {onPracticeSkill && skill.canPractise && !previewing && (
                  <button type="button" onClick={() => onPracticeSkill({ alignmentKey: skill.alignmentKey, framework: null, domainId: null })} aria-label={`Practise ${skill.label}`} style={{ ...quietButtonStyle, minHeight: 44, color: 'var(--mm-primary-text)', border: '1px solid var(--mm-primary-border)' }}>
                    Practise this skill
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* The study guide: what the next secure session asks about. Below the
          action, so the button that starts it stays on the first screen. */}
      {testSkills && (
        <section aria-labelledby="test-cycle-skills" data-test-skills="" style={{ display: 'grid', gap: 6, paddingTop: 12, borderTop: '1px solid var(--mm-border-soft)', textAlign: 'left' }}>
          <h3 id="test-cycle-skills" style={{ margin: 0, fontSize: 'calc(14 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>{testSkills.title}</h3>
          {testSkills.note && <p style={{ ...factStyle, color: 'var(--mm-text)' }}>{testSkills.note}</p>}
          <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 4, color: 'var(--mm-text)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.45 }}>
            {testSkills.rows.map((skill) => (
              <li key={skill.key} style={{ overflowWrap: 'anywhere' }}>
                {skill.label}
                {testSkills.showCounts && skill.questionCount > 0 && (
                  <span style={{ color: 'var(--mm-text-muted)' }}> · {skill.questionCount} {skill.questionCount === 1 ? 'question' : 'questions'}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
};

export default TestCycleCard;
