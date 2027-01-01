import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BACK_TO_HOME } from '../../platform/student/studentWords.js';
import QuestionEngineView from '../../QuestionEngine.jsx';
import useActionBarFocusReveal from '../common/useActionBarFocusReveal.js';
import { LIVE_PROVISIONAL_MAX_POINTS, publicLeaderboard } from '../../../functions/shared/liveChallenge.mjs';
import { acceptChallengeSnapshot, calibrateChallengeClock, challengePhaseAt, monotonicRoundOrigin } from '../../../functions/shared/liveChallengeParity.mjs';
import { getScoringStrategy, leaderboardOptionsFor, provisionalWorth, SCORE_ACCUMULATION } from '../../../functions/shared/liveChallengeScoring.mjs';
import { PROJECTION_KIND, standingsFromProjection } from '../../../functions/shared/liveChallengeStandingsProjection.mjs';
import { summaryFinal, summaryRound, summaryUnansweredRounds } from '../../../functions/shared/liveChallengePlayerSummary.mjs';
import { calculateStepPartialCredit, emptyQuestionRecord, recordQuestionStep } from '../../attemptPolicy.js';
import { hasMeaningfulRawPathResponse, questionFromToolPayload } from '../../platform/path/pathToolResponses.js';
import { CHALLENGE_STAGE, GO_FLASH_MS, LOCKED_WAIT_NOTICE_MS, NO_CLOCK_WAITING, QUESTION_SET_GAME, cueCountdownStep, isRushGame, lockedAnswerLine, personalRoundClock, questionSetGameOf, roundBannerBackground, roundHasNoClock, rushGameWords, studentGuidance } from '../../platform/liveChallenge/challengeShellModel.js';
import { countdownCue, createPlayerSound, cueForFeedback, cueForGrading } from '../../platform/liveChallenge/liveChallengePlayerSound.js';
import { speakAloud, speechAvailable, stopSpeaking } from '../../platform/language/speechText.js';
import { projectionBoardRows, rewardSummaryLines, roundResultsView, scorePresentation, standingsRows } from '../../platform/liveChallenge/challengeStandingsModel.js';
import { deviceRoomKey, isAnotherStudentsKey } from '../../platform/liveChallenge/challengeDeviceKeys.js';
import { readLastSeenRound, roundsClosedWhileAway, seenRoundOf, missedRoundsNotice, writeLastSeenRound } from '../../platform/liveChallenge/challengeMissedRounds.js';
import { normalizeMatchRecap, recapHighlights, withOwnAnswers } from '../../platform/liveChallenge/challengeRecapModel.js';
import { keepOwnAnswer, recallOwnAnswers } from '../../platform/liveChallenge/challengeOwnAnswers.js';
import { readStoredChallengeResult, readStoredPendingAnswer } from '../../platform/liveChallenge/challengeRoundStore.js';
import { roomShowsFullStandings } from '../../../functions/shared/liveChallengePrivacy.mjs';
import { roomFullRoundMs, storedTimeMultiplier } from '../../../functions/shared/liveChallengeAccommodations.mjs';
import { resolveSupportEntitlements } from '../../../functions/shared/supportEntitlements.mjs';
import { useChallengeClock, usePreviousRoundSummary, useRoundSolution, useRoundSummary } from '../../platform/liveChallenge/challengeHooks.js';
import { SOLUTION_STATE, roundSolutionState, solutionRevealed } from '../../platform/liveChallenge/challengeSolutionModel.js';
import { studentConnectionState } from '../../platform/liveChallenge/challengePresenceModel.js';
import { REFUSAL_OUTCOME, classifyAnswerRefusal, resendAtGoDelayMs } from '../../platform/liveChallenge/challengeAnswerRefusal.js';
import { timerFromRoom } from '../../../functions/shared/liveChallengeTimer.mjs';
import LiveChallengeFieldQuestion from './LiveChallengeFieldQuestion.jsx';
import { ChallengeCountdown, ChallengeShellStyles, Confetti, ConnectionPill } from './ChallengeShellParts.jsx';
import { studentScene, useSceneFromTop } from '../../platform/liveChallenge/studentSceneTop.js';
import { createJoinRetry, isFinalJoinRefusal } from '../../platform/liveChallenge/challengeJoinRetry.js';
import { createFinalStandingsRepair } from '../../platform/liveChallenge/challengeFinalRepair.js';
import { readFinalStandingsFromServer } from '../../platform/liveChallenge/challengeFinalStandingsRead.js';
import { db } from '../../firebase.js';
import { GrandPrixStyles, StudentFinalCard, StudentGuidance, StudentLobbyCard, StudentMatchRecap, StudentRoundResultsCard, takeLostFocus } from './ChallengeStudentShell.jsx';
import { GP_RACE_CSS } from './grandPrixTheme.js';
import { RoundSolutionPanel } from './ChallengeSolutionParts.jsx';
import {
  joinLiveChallenge,
  calibrateLiveChallengeClock,
  ensureLiveChallengeFinalStandings,
  getLiveChallengeMatchRecap,
  readLiveChallengePlayerSummary,
  reportLiveChallengeProgress,
  submitLiveChallengeResponse,
  timestampMillis,
  watchLiveChallengePlayer,
  watchLiveChallengePlayerSummary,
  watchLiveChallengeRoom,
  watchLiveChallengeStandings,
} from '../../platform/liveChallenge/liveChallengeService.js';
import { studentErrorSentence } from '../../platform/student/studentErrorWords.js';

// Graph Feature Rush plays on its own full-screen surface, loaded only for a
// rush room — and fetched while the lobby waits, so Round 1 opens at once.
const loadGraphFeatureRushRound = () => import('./GraphFeatureRushRound.jsx');
const GraphFeatureRushRound = lazy(loadGraphFeatureRushRound);
// So does Graph the Line, for its rooms only.
const loadLineGraphRound = () => import('./LineGraphRound.jsx');
const LineGraphRound = lazy(loadLineGraphRound);

function useMonotonicNow(active = true) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setInterval(() => setNow(performance.now()), 250);
    return () => window.clearInterval(timer);
  }, [active]);
  return now;
}

const clampPercent = (value) => Math.max(0, Math.min(100, Number(value) || 0));

const formatClock = (milliseconds) => {
  const total = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

// This device's Live Challenge sound, for the live student screen only: a
// teacher's dry run and practice never make one.
function usePlayerSound() {
  const [player] = useState(() => createPlayerSound());
  const [on, setOn] = useState(player.isOn);
  useEffect(() => () => player.dispose(), [player]);
  return { on, toggle: () => setOn(player.setOn(!player.isOn())), play: player.play };
}

// The server's answer to this device's locked response, kept for the round so
// a refresh shows the result instead of reopening a question already answered.
const challengeResultKey = (roomId, roundIndex, roundVersion) => `live-challenge-result-${roomId}-${roundIndex}-${roundVersion || 0}`;
// The device's storage for a student's own answers in the recap (LC19). A
// browser that refuses it (a private window) shows a recap without answers.
const ownAnswerStorage = () => {
  try { return window.localStorage; } catch { return null; }
};
const readStoredJson = (key) => {
  if (!key) return null;
  try { return JSON.parse(window.localStorage.getItem(key) || 'null'); } catch { return null; }
};
// A round's kept result and locked answer, read through their checks
// (challengeRoundStore.js): what is not one is not kept, never a locked round.
const reportStoreRepair = (what, issues) => {
  if (issues.length) console.warn(`MathMaster set aside a damaged Live Challenge ${what} kept on this device — ${issues.join(', ')}`);
};
const readStoredResult = (key) => {
  const { value, issues } = readStoredChallengeResult(readStoredJson(key));
  reportStoreRepair('result', issues);
  return value;
};
const readStoredPending = (key, round) => {
  const { value, issues } = readStoredPendingAnswer(readStoredJson(key), round);
  reportStoreRepair('locked answer', issues);
  return value;
};
const writeStoredJson = (key, value) => {
  if (!key) return;
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* the server still holds the answer */ }
};

// The tools that grade a student's steps as they go (QuestionEngine routes
// their onStepGrade): only their rounds can bank points before the answer.
const STEP_GRADED_TOOLS = new Set(['stepAlgebra', 'algebra', 'literal']);

// Its words wrap as a row of words, not three narrow columns: the room it keeps
// on a phone is two short rows (it was three columns, 73 px tall at 390 px).
const BANKED_LINE = Object.freeze({ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8, fontWeight: 900 });
function BankedPoints({ points }) {
  return (
    <>
      <span style={{ fontSize: 'calc(13 * var(--mm-px))', opacity: .85 }}>Points banked this round</span>
      <span style={{ fontSize: 'calc(22 * var(--mm-px))', fontVariantNumeric: 'tabular-nums', color: '#fdd663' }}>{points}</span>
      <span style={{ fontSize: 'calc(12 * var(--mm-px))', opacity: .8 }}>keep going — every correct step adds more</span>
    </>
  );
}

/*
 * ROUNDS THAT CLOSED WHILE THIS DEVICE WAS AWAY (challengeMissedRounds.js): one
 * plain notice, and "Got it". It arrives after the room does — a read of the
 * student's own summary once a reconnect brings the room back — so a phone
 * that came back mid-round met it above the question, which it pushed down
 * 140 px as it arrived (82 px on a Chromebook) and back up at "Got it". Above
 * the round between rounds; under the question while a classic round is on
 * screen, where it moves nothing.
 */
const MISSED_NOTICE = Object.freeze({ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', padding: '11px 14px', borderRadius: 10, background: 'rgba(10,16,52,.88)', border: '1px solid rgba(53,227,255,.4)', color: '#dbe4ff', fontWeight: 800 });
function MissedRoundsWords({ notice, onDismiss }) {
  return (
    <>
      <span>{notice}</span>
      <button type="button" onClick={onDismiss} style={{ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,.35)', background: 'transparent', color: '#fff', fontWeight: 900, cursor: 'pointer' }}>Got it</button>
    </>
  );
}

/*
 * A STABLE QUESTION ENGINE. The round around the question redraws its clock
 * four times a second and its board whenever a classmate makes progress; the
 * engine — every interactive tool a question can use — must not redraw with
 * them. This wrapper hands QuestionEngine the same element until something it
 * SHOWS changes (the question, its lock, its record), and routes every
 * callback to the round's latest handler through a ref, so a skipped render
 * can never leave the engine holding an old one.
 */
function QuestionEngine(props) {
  const latest = useRef(props);
  latest.current = props;
  const handlers = useMemo(() => ({
    onStepGrade: (...args) => latest.current.onStepGrade?.(...args),
    onResponseStateChange: (...args) => latest.current.onResponseStateChange?.(...args),
    onGrade: (...args) => latest.current.onGrade?.(...args),
    submit: (...args) => latest.current.serverGrading?.submit?.(...args),
  }), []);
  const {
    question, questionRecord, studentProfile, attemptsDoNotExpire, activityRole,
    assignmentLocked, assignmentLockedMessage, draftKey, serverGrading,
  } = props;
  const pathToolId = serverGrading?.pathToolId;
  const recordStatus = questionRecord?.status;
  const recordAttempts = questionRecord?.attemptCount;
  // Tab must not park a control under the sticky action bar (S5, job H).
  const hostRef = useRef(null);
  useActionBarFocusReveal(hostRef);
  const engine = useMemo(() => (
    <QuestionEngineView
      question={question}
      questionRecord={{ status: recordStatus, attemptCount: recordAttempts }}
      studentProfile={studentProfile}
      attemptsDoNotExpire={attemptsDoNotExpire}
      activityRole={activityRole}
      assignmentLocked={assignmentLocked}
      assignmentLockedMessage={assignmentLockedMessage}
      draftKey={draftKey}
      // A race: a graphing item gets the scientific keypad, never the
      // graphing calculator's listed zeros (LC13; My Math Path and Recovery
      // keep it).
      graphingCalculatorAllowed={false}
      // Speed: the round sends the work the moment the variable is isolated.
      autoSubmitWhenSolved
      serverGrading={pathToolId === undefined ? undefined : { pathToolId, submit: handlers.submit }}
      onResponseStateChange={handlers.onResponseStateChange}
      onStepGrade={handlers.onStepGrade}
      onGrade={handlers.onGrade}
    />
  ), [question, recordStatus, recordAttempts, studentProfile, attemptsDoNotExpire, activityRole, assignmentLocked, assignmentLockedMessage, draftKey, pathToolId, handlers]);
  return <div ref={hostRef} data-live-challenge-engine="" style={{ display: 'contents' }}>{engine}</div>;
}

/*
 * Exported so a teacher's dry run plays the same round a student plays.
 * `submitResponse` is injectable so rehearsal can grade without writing game
 * score while preserving the exact student renderer and countdown behavior.
 */
export function ChallengeRound({
  room,
  alias,
  // This student's own public row as the engine ranks a row (publicLeaderboard):
  // it says whether the server already holds this round's answer. A rehearsal
  // has none.
  //
  // NO BOARD UNDER THE QUESTION. A round shows no standings and no rank while
  // it can be answered: a student thinking about a question should not be
  // watching their name slide down a list (liveChallengePrivacy.mjs). Their
  // place comes with the round's results, on their own screen.
  selfEntry = null,
  studentProfile,
  onResult,
  submitResponse = submitLiveChallengeResponse,
  reportProgress = reportLiveChallengeProgress,
  beforeQuestion = null,
  // Under the question, where nothing that comes and goes can move it.
  underQuestion = null,
  // EXTENDED TIME: this student's own multiplier (their invite; 1 for everyone
  // without it). Their clock, their buzzer and their lock all follow their own
  // deadline, which is the one the server judges their answer against.
  timeMultiplier = 1,
  // READ ALOUD, for a student whose support plan grants text-to-speech.
  readAloud = false,
  // A live room keeps the server's answer across a refresh. A rehearsal does
  // not: a teacher revisiting a dry-run round should be able to answer again.
  persistResult = false,
  // Whose round this is, for what it keeps on the device. A rehearsal has none.
  studentId = null,
  // What a live round says comes next (its results); a rehearsal keeps its own words.
  liveShell = false,
  // Told, once the server has confirmed an answer THIS device sent, what was
  // asked and what was sent, so the screen can keep the answer for the recap
  // (LC19). A rehearsal passes none and keeps nothing.
  onOwnAnswer = null,
}) {
  const question = room.currentQuestion;
  const roundIndex = Number(room.currentRound) || 0;
  // The round's clock re-renders on a quarter-second tick; every reading below
  // is taken at render time, and the countdown's steps and GO get renders of
  // their own (below), so 3 · 2 · 1 and the question land on the server's
  // second — in step with the projector — not up to a tick later.
  useMonotonicNow(true);
  const [, setBoundaryRender] = useState(0);
  const monotonicNow = performance.now();
  const classEndsAtMs = timestampMillis(room.roundEndsAt);
  const startsAtMs = timestampMillis(room.startsAt || room.roundStartedAt);
  // The deadline THIS student answers against: the class's, or later when
  // their plan gives them extended time (challengeShellModel.personalRoundClock).
  const personalClock = personalRoundClock({
    startsAtMs, endsAtMs: classEndsAtMs, timeMultiplier, fullDurationMs: roomFullRoundMs(room),
  });
  const endsAtMs = personalClock.endsAtMs;
  const roundOriginMonoRef = useRef(monotonicRoundOrigin({
    monotonicNow: performance.now(),
    serverNowMs: Number(room.serverNowAtRender) || Date.now(),
    startsAtMs,
  }));
  const startsInMs = Math.max(0, roundOriginMonoRef.current - monotonicNow);
  const roundStarted = startsInMs <= 0;
  const elapsedMs = Math.max(0, monotonicNow - roundOriginMonoRef.current);
  const remainingMs = Math.max(0, personalClock.durationMs - elapsedMs);
  const paceMode = room.timingMode === 'pace';
  // A round the host has closed is over whatever its clock says; the server
  // accepts nothing more for it.
  const roundClosed = room.roundState === 'closed';
  const expired = roundClosed || (endsAtMs > 0 && remainingMs <= 0);
  // Still waiting on the round's results well past this student's deadline:
  // the server's sweep is closing it (LC20, challengeShellModel.js).
  const lockedLong = !roundClosed && endsAtMs > 0 && elapsedMs - personalClock.durationMs >= LOCKED_WAIT_NOTICE_MS;
  // A Pace Race has no deadline until its closing countdown: that is not "no time left".
  const urgent = !expired && endsAtMs > 0 && remainingMs <= 10000;
  const deviceRoom = deviceRoomKey(room.roomId, studentId);
  const resultKey = persistResult ? challengeResultKey(deviceRoom, roundIndex, room.roundVersion) : null;
  const [result, setResult] = useState(() => readStoredResult(resultKey));
  const pendingKey = `live-challenge-pending-${deviceRoom}-${roundIndex}-${room.roundVersion || 0}`;
  const [pending, setPending] = useState(() => readStoredPending(pendingKey, { roomId: room.roomId, roundIndex, roundVersion: room.roundVersion }));
  // The student's own public row says whether the server already holds their
  // answer for this round — true after a refresh on this device or a switch to
  // another one, when no local result or pending envelope survives. It is their
  // own row, never the class's standings snapshot: a snapshot may be a second
  // stale and decides nothing.
  const answeredOnServer = Number(selfEntry?.answeredRound) === roundIndex;
  const answeredOnServerRef = useRef(answeredOnServer);
  answeredOnServerRef.current = answeredOnServer;
  const [alreadyRecorded, setAlreadyRecorded] = useState(false);
  const recoveredPendingRef = useRef(Boolean(pending));
  const submissionInFlightRef = useRef(false);
  const submissionLockRef = useRef(Boolean(pending || result));
  const pendingRef = useRef(pending);
  const resultRef = useRef(result);
  const latestRawResponseRef = useRef(null);
  const [progressRawResponse, setProgressRawResponse] = useState(null);
  const wasExpiredRef = useRef(false);
  const [submitError, setSubmitError] = useState('');
  // A locked answer the server refused because it arrived before GO, waiting
  // to be sent again at GO (holdForGo, below).
  const [waitingForGo, setWaitingForGo] = useState(false);
  // A locked answer the server refused because the teacher had paused the
  // round (LC06). Kept, and sent again when the round resumes.
  const [waitingForResume, setWaitingForResume] = useState(false);
  const roundPaused = Boolean(timerFromRoom(room || {}).pausedAtMs);
  // This student pressed Lock In on a field question in this mount, so that
  // question moved focus to its "Your answer is locked in." note, which a
  // screen reader reads (AX21). The line under the round must not say it again.
  const [lockNoteHasFocus, setLockNoteHasFocus] = useState(false);
  const resendTimerRef = useRef(null);
  const resendsAtGoRef = useRef(0);
  const latestRetryRef = useRef(null);
  const [stepRecord, setStepRecord] = useState(() => emptyQuestionRecord());
  const stepRecordRef = useRef(stepRecord);
  // What this work is worth in THIS round, by the room's own scoring (LC01):
  // a replay round or a Correct Count game pays nothing for work not yet
  // answered, so none is shown or reported. The server applies the same rule
  // to whatever a device reports, and the board only ever shows the server's.
  const scoringStrategyId = room.scoringStrategyId || null;
  const replayRound = room.secondChanceOf != null;
  const workingPoints = useMemo(
    () => provisionalWorth({
      strategyId: scoringStrategyId,
      credit: clampPercent(calculateStepPartialCredit(stepRecord.stepGrades, stepRecord.variantIndex)) / 100,
      secondChance: replayRound,
    }),
    [stepRecord, scoringStrategyId, replayRound],
  );
  const secureQuestion = useMemo(
    () => questionFromToolPayload(question),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [question?.questionInstanceId, question?.pathToolId],
  );
  // "Points banked this round" keeps its room in the banner from GO in a round
  // that can bank points — a tool that grades steps as they go, under a
  // scoring that pays for work in progress — so its arrival with the first
  // right step never moves the question below it, nor its leaving with the
  // answer. Its room holds the most a round's work can bank.
  const canBankPoints = STEP_GRADED_TOOLS.has(secureQuestion?.type)
    && provisionalWorth({ strategyId: scoringStrategyId, credit: 1, secondChance: replayRound }) > 0;
  const banked = workingPoints > 0 && !result;

  pendingRef.current = pending;
  resultRef.current = result;

  // Read aloud speaks this round's prompt only; a new round, or leaving the
  // game, silences whatever is still being read.
  const promptText = typeof question?.prompt === 'string' ? question.prompt : '';
  useEffect(() => () => stopSpeaking(), [roundIndex, question?.questionInstanceId]);

  useEffect(() => {
    const stored = readStoredResult(resultKey);
    setResult(stored);
    resultRef.current = stored;
    setAlreadyRecorded(false);
    setSubmitError('');
    setLockNoteHasFocus(false);
    const fresh = emptyQuestionRecord();
    roundOriginMonoRef.current = monotonicRoundOrigin({
      monotonicNow: performance.now(),
      serverNowMs: Number(room.serverNowAtRender) || Date.now(),
      startsAtMs,
    });
    stepRecordRef.current = fresh;
    setStepRecord(fresh);
    latestRawResponseRef.current = null;
    setProgressRawResponse(null);
    wasExpiredRef.current = false;
    submissionLockRef.current = Boolean(pendingRef.current || stored);
    // The origin is intentionally not recalculated when wall-clock calibration
    // refreshes; device clock changes during a round cannot alter elapsed time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIndex, question?.questionInstanceId, pendingKey]);

  // A render at each countdown step and at GO, off this round's origin.
  useEffect(() => {
    const untilStart = roundOriginMonoRef.current - performance.now();
    if (untilStart <= 0) return undefined;
    const timers = [3_000, 2_000, 1_000, 0]
      .map((before) => untilStart - before)
      .filter((delay) => delay > 0)
      .map((delay) => window.setTimeout(() => setBoundaryRender((value) => value + 1), delay + 5));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // The same identity as the origin itself (the effect above resets it).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIndex, question?.questionInstanceId, pendingKey]);

  // The same lock and messages for each way a round can already be over for
  // this student.
  const settle = (grading) => {
    // The envelope this device sent: its payload is what the server graded.
    // Read before it is cleared, and only here — an answer the server already
    // held from another device (settleAsAlreadyRecorded) is not this payload.
    const sent = pendingRef.current;
    setResult(grading);
    resultRef.current = grading;
    writeStoredJson(resultKey, grading);
    setPending(null);
    pendingRef.current = null;
    window.localStorage.removeItem(pendingKey);
    onResult?.(grading);
    if (sent?.responsePayload) onOwnAnswer?.({ roundIndex: sent.roundIndex, question, responsePayload: sent.responsePayload });
  };
  const settleAsAlreadyRecorded = () => {
    // The server refused a second answer for this round: the first one is
    // recorded. Nothing is lost, so this is information, not an error.
    setPending(null);
    pendingRef.current = null;
    window.localStorage.removeItem(pendingKey);
    setAlreadyRecorded(true);
  };
  // REFUSED BEFORE GO. This device showed GO a moment before the server
  // reached it (its synced clock runs a little ahead), so the server refused
  // the answer as not started yet, without grading it. That is not a closed
  // round: the same envelope, with the same submission id, is sent again once
  // this round's clock passes GO plus a margin (challengeAnswerRefusal.js). It
  // gets a few tries at most and never goes after this student's deadline.
  // Elapsed time comes from the round's monotonic origin, as the clock does.
  const holdForGo = () => {
    window.clearTimeout(resendTimerRef.current);
    const delayMs = resendAtGoDelayMs({
      serverNowMs: startsAtMs + (performance.now() - roundOriginMonoRef.current),
      startsAtMs,
      endsAtMs,
      resendsSoFar: resendsAtGoRef.current,
    });
    if (delayMs === null) {
      // Still locked and kept; the Retry button sends it.
      setWaitingForGo(false);
      setSubmitError('Your answer is locked in but was not sent. Press Retry locked answer to send it.');
      return;
    }
    resendsAtGoRef.current += 1;
    setWaitingForGo(true);
    resendTimerRef.current = window.setTimeout(() => latestRetryRef.current?.(), delayMs);
  };
  useEffect(() => () => window.clearTimeout(resendTimerRef.current), []);

  const holdForResume = () => {
    setSubmitError('');
    setWaitingForResume(true);
  };
  useEffect(() => {
    if (!waitingForResume || roundPaused || !pending || result) return;
    setWaitingForResume(false);
    latestRetryRef.current?.();
  }, [waitingForResume, roundPaused, pending, result]);

  const reportedRef = useRef('');
  useEffect(() => {
    if (result || answeredOnServer || expired || !room?.roomId) return undefined;
    const signature = `${workingPoints}:${JSON.stringify(progressRawResponse || null)}`;
    if (signature === reportedRef.current) return undefined;
    const timer = window.setTimeout(() => {
      reportedRef.current = signature;
      Promise.resolve(reportProgress({
        roomId: room.roomId,
        roundIndex,
        roundVersion: Number(room.roundVersion) || 0,
        roundToken: room.roundToken || '',
        provisionalPoints: workingPoints,
        ...(progressRawResponse ? { responsePayload: { raw: progressRawResponse } } : {}),
      })).catch(() => {});
    }, 900);
    return () => window.clearTimeout(timer);
  }, [workingPoints, progressRawResponse, result, answeredOnServer, expired, room?.roomId, room?.roundVersion, room?.roundToken, roundIndex, reportProgress]);

  // The server found nothing in the answer and recorded nothing: this student
  // has not answered yet.
  const reopenUnanswered = (error, { quietly = false } = {}) => {
    setPending(null);
    pendingRef.current = null;
    window.localStorage.removeItem(pendingKey);
    setSubmitError(quietly ? '' : studentErrorSentence(error, 'Nothing was entered. Enter an answer first.'));
  };

  const submit = async (responsePayload, { atRoundEnd = false } = {}) => {
    if (resultRef.current || pendingRef.current || submissionLockRef.current || answeredOnServerRef.current || (!atRoundEnd && expired) || !roundStarted) return null;
    submissionLockRef.current = true;
    setSubmitError('');
    // Only a field question has that note; an engine question's lock is said by the line below.
    if (!secureQuestion) setLockNoteHasFocus(true);
    const submissionId = globalThis.crypto?.randomUUID?.() || `submission-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const capture = {
      roomId: room.roomId,
      roundIndex,
      roundVersion: Number(room.roundVersion) || 0,
      roundToken: room.roundToken || '',
      submissionId,
      responsePayload,
      humanElapsedMs: atRoundEnd
        ? Math.max(0, endsAtMs - startsAtMs)
        : Math.max(0, performance.now() - roundOriginMonoRef.current),
      connectionQuality: room.connectionQuality || 'unknown',
      timingDegraded: room.connectionQuality === 'degraded',
      autoFinalizedAtRoundEnd: atRoundEnd,
    };
    // Lock and acknowledge before awaiting transport. The exact payload/id is
    // retained so a transient failure retries rather than creating an attempt.
    setPending(capture);
    pendingRef.current = capture;
    window.localStorage.setItem(pendingKey, JSON.stringify(capture));
    submissionInFlightRef.current = true;
    try {
      const grading = await submitResponse(capture);
      settle(grading);
      return {
        isCorrect: grading.isCorrect,
        status: grading.isCorrect ? 'correct' : 'attempted',
        attemptCount: 1,
        remainingAttempts: 0,
        expired: false,
        message: grading.isCorrect
          ? `${grading.comebackBonus > 0 ? 'Comeback! ' : grading.secondChance ? 'Second chance · ' : ''}Correct · +${grading.pointsAwarded} points`
          : `${Number(grading.scorePercent) || 0}% credit · +${Number(grading.pointsAwarded) || 0} points`,
      };
    } catch (error) {
      const outcome = classifyAnswerRefusal(error);
      if (outcome === REFUSAL_OUTCOME.ALREADY_RECORDED) settleAsAlreadyRecorded();
      else if (outcome === REFUSAL_OUTCOME.RETRY_AT_GO) holdForGo();
      else if (outcome === REFUSAL_OUTCOME.PAUSED) holdForResume();
      else if (outcome === REFUSAL_OUTCOME.NOTHING_ENTERED) reopenUnanswered(error, { quietly: atRoundEnd });
      else {
        console.error('Live Challenge answer was not submitted:', error);
        setSubmitError(studentErrorSentence(error, 'Your answer could not be submitted.'));
      }
      return null;
    } finally {
      submissionInFlightRef.current = false;
      submissionLockRef.current = Boolean(pendingRef.current || resultRef.current);
    }
  };

  useEffect(() => {
    const transitionedToExpired = expired && !wasExpiredRef.current;
    wasExpiredRef.current = expired;
    if (!transitionedToExpired || !secureQuestion || resultRef.current || pendingRef.current || answeredOnServerRef.current || submissionInFlightRef.current) return;
    // The buzzer sends work the clock ran out on. A round the host closed is
    // not accepting it, so sending would only end in an error.
    if (roundClosed) return;
    const rawWork = latestRawResponseRef.current;
    // Any meaningful solver state is worth sending at the buzzer. The secure
    // server grader decides whether it earns 0%, partial credit, or full credit;
    // requiring a locally flagged "correct" step here could silently discard
    // mathematically valid progress that used a different route.
    if (!hasMeaningfulRawPathResponse(rawWork)) return;
    void submit({ raw: rawWork }, { atRoundEnd: true });
    // `submit` is deliberately the same finalization path used by the button.
    // Refs provide the synchronous lock that wins a submit/deadline race.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired, secureQuestion]);

  const retryPending = async () => {
    if (!pending || result || submissionInFlightRef.current) return;
    submissionInFlightRef.current = true;
    setSubmitError('');
    setWaitingForGo(false);
    try {
      const grading = await submitResponse(pending);
      settle(grading);
    } catch (error) {
      const outcome = classifyAnswerRefusal(error);
      if (outcome === REFUSAL_OUTCOME.ALREADY_RECORDED) settleAsAlreadyRecorded();
      else if (outcome === REFUSAL_OUTCOME.RETRY_AT_GO) holdForGo();
      else if (outcome === REFUSAL_OUTCOME.PAUSED) holdForResume();
      else if (outcome === REFUSAL_OUTCOME.NOTHING_ENTERED) reopenUnanswered(error, { quietly: pending.autoFinalizedAtRoundEnd === true });
      else if (outcome === REFUSAL_OUTCOME.CLOSED) {
        setPending(null);
        pendingRef.current = null;
        window.localStorage.removeItem(pendingKey);
        setSubmitError('That round has closed. Your screen has caught up safely.');
      } else {
        console.error('Live Challenge answer is still waiting to send:', error);
        setSubmitError(studentErrorSentence(error, 'Still reconnecting. Your locked answer is safe.'));
      }
    } finally {
      submissionInFlightRef.current = false;
      submissionLockRef.current = Boolean(pendingRef.current || resultRef.current);
    }
  };
  // The resend at GO calls the latest retry, with this render's envelope and state.
  latestRetryRef.current = retryPending;

  useEffect(() => {
    if (!pending || result) return undefined;
    const recover = () => retryPending();
    const timer = recoveredPendingRef.current ? window.setTimeout(() => {
      recoveredPendingRef.current = false;
      recover();
    }, 0) : null;
    window.addEventListener('online', recover);
    return () => {
      if (timer != null) window.clearTimeout(timer);
      window.removeEventListener('online', recover);
    };
    // Retry identity is the persisted envelope; never manufacture a new one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending?.submissionId, result]);

  const answerRecorded = Boolean(result) || answeredOnServer || alreadyRecorded;
  const locked = answerRecorded || Boolean(pending);
  const perRoundScoring = getScoringStrategy(result?.scoringStrategyId || room.scoringStrategyId).accumulation === SCORE_ACCUMULATION.PER_ROUND;
  const lockedLine = pending && !result
    ? lockedAnswerLine({ waitingForGo, waitingForResume, noteHasFocus: lockNoteHasFocus })
    : null;

  // WHAT A SCREEN READER IS TOLD OF THE ROUND, in one region that is on the page from the start: a region that arrives
  // with its words already in it is not reliably read. The clock is said once, as the last ten seconds start (the graph
  // games' useTimeAnnouncements), and not to a student who has answered.
  const timeUpWords = !expired || answerRecorded ? '' : liveShell
    ? (lockedLong ? 'Time is up. Still counting everyone’s answers — this can take up to a minute. Keep this screen open.' : 'Time is up! The results are coming.')
    : 'Time is up. Wait for your teacher to start the next round.';
  const resultWords = !result ? '' : result.isCorrect ? 'Correct!' : `${Number(result.scorePercent) || 0}% credit`;
  const comebackWords = result?.comebackBonus > 0 ? `Comeback! You missed the last one and got this one. +${result.comebackBonus}` : '';
  const secondChanceWords = result?.secondChance && result.recoveryPoints > 0 ? `Second chance — you got points back on this one. +${result.recoveryPoints}` : '';
  const pointsWords = !result ? '' : perRoundScoring
    // A championship strategy ranks the round first; the points above
    // are round performance, and placement points arrive at round close.
    ? `+${Number(result.pointsAwarded) || 0} round points · ${(Number(result.totalScore) || 0).toLocaleString()} championship points so far`
    // Their own points only: no rank while the class is still
    // answering (their place comes with the round's results).
    : `+${Number(result.pointsAwarded) || 0} points · Total ${(Number(result.totalScore) || 0).toLocaleString()}`;
  const spoken = resultWords ? [resultWords, comebackWords, secondChanceWords, pointsWords].filter(Boolean).join(' ') : timeUpWords || (urgent && !locked ? '10 seconds left' : '');

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <p role="status" data-mm-round-spoken="" className="mm-visually-hidden">{spoken}</p>
      {/* The start lights' styles (grandPrixTheme.js): this round is also a
          teacher's dry run, which has no student page around it. */}
      <style>{GP_RACE_CSS}</style>
      {beforeQuestion}
      <section
        style={{
          display: 'grid',
          gap: 10,
          padding: '14px 17px',
          borderRadius: 14,
          background: roundBannerBackground(urgent),
          color: '#fff',
          transition: 'background .5s',
          border: '1px solid rgba(53,227,255,.5)',
          // A neon rim, not a blurred glow: the banner redraws as its lines come and go.
          boxShadow: '0 0 0 1px rgba(255,63,209,.18), 0 0 0 4px rgba(53,227,255,.12)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="mm-gp-plate" style={{ padding: '3px 12px', borderWidth: 1, boxShadow: 'none', fontSize: 'calc(13 * var(--mm-px))' }}>{alias}</span>
            <span style={{ fontWeight: 1000, fontStyle: 'italic', textTransform: 'uppercase', fontSize: 'calc(15 * var(--mm-px))' }}>{room.secondChanceOf != null ? `FINAL ROUND ${roundIndex - Number(room.scheduledRoundCount || room.roundCount) + 1}` : `Round ${roundIndex + 1} of ${room.roundCount}`}</span>
            <span style={{ fontSize: 'calc(13 * var(--mm-px))' }}>{question?.teksCode || 'Mixed review'}</span>
            {/* Only once the question is on screen: reading it during the
                countdown would hand this student a head start. */}
            {readAloud && roundStarted && promptText && (
              <button
                type="button"
                data-mm-read-aloud="1"
                onClick={() => speakAloud(promptText)}
                style={{ '--mm-focus': '#fff', minHeight: 44, padding: '6px 14px', borderRadius: 999, border: '1px solid rgba(255,255,255,.45)', background: 'rgba(0,0,0,.2)', color: '#fff', fontWeight: 900, cursor: 'pointer' }}
              >
                <span aria-hidden="true">🔊 </span>Read aloud
              </button>
            )}
          </div>
          <div
            role="timer"
            aria-label={roundStarted ? (endsAtMs > 0 ? `${Math.ceil(remainingMs / 1000)} seconds left` : `${Math.ceil(elapsedMs / 1000)} seconds elapsed`) : `Round starts in ${Math.ceil(startsInMs / 1000)} seconds`}
            style={{
              fontSize: 'calc(40 * var(--mm-px))',
              fontWeight: 1000,
              fontStyle: 'italic',
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
              // Redrawn every second: crisp offsets only, no blur.
              textShadow: urgent ? '2px 2px 0 rgba(255,63,209,.4)' : '2px 2px 0 rgba(53,227,255,.45)',
              animation: urgent ? 'challengePulse .9s ease-in-out infinite' : 'none',
            }}
          >
            {roundStarted ? (paceMode ? `Elapsed: ${formatClock(elapsedMs)}` : formatClock(remainingMs)) : `Starts in ${Math.ceil(startsInMs / 1000)}`}
          </div>
        </div>
        {paceMode && endsAtMs > 0 && <div style={{ fontWeight: 900 }}>Round closes in {formatClock(remainingMs)}</div>}
        {/* Their clock runs longer than the projector's; say why, on their own
            screen only (nobody else's shows who has extra time). */}
        {personalClock.extended && roundStarted && <div data-mm-extended-time="1" style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, opacity: .9 }}>Your extra time is on — this clock is yours.</div>}

        <div style={{ display: 'flex', gap: 5 }} aria-hidden="true">
          {Array.from({ length: Math.max(1, Number(room.roundCount) || 1) }).map((_, pip) => (
            <span
              key={pip}
              // Drawn from this under a contrast theme, which paints none of the fills (src/theme/forcedColors.css).
              data-mm-progress-step={pip < roundIndex ? 'done' : pip === roundIndex ? 'current' : 'todo'}
              style={{
                flex: 1,
                height: 5,
                borderRadius: 999,
                background: pip < roundIndex ? 'rgba(255,255,255,.85)' : pip === roundIndex ? '#fdd663' : 'rgba(255,255,255,.25)',
                transition: 'background .3s',
              }}
            />
          ))}
        </div>

        {canBankPoints && (
          // The line, said as it arrives, over its room: the same words with the
          // most it can bank, unseen and unread, in the same cell.
          <div data-mm-banked-line={banked ? '1' : '0'} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
            <div aria-live="polite" style={{ ...BANKED_LINE, gridArea: '1 / 1' }}>
              {banked && <BankedPoints points={`+${workingPoints.toLocaleString()}`} />}
            </div>
            <div aria-hidden="true" style={{ ...BANKED_LINE, gridArea: '1 / 1', visibility: 'hidden' }}>
              <BankedPoints points={`+${LIVE_PROVISIONAL_MAX_POINTS.toLocaleString()}`} />
            </div>
          </div>
        )}
      </section>

      <div className={roundStarted ? undefined : 'mm-gp-count-stack'} style={{ position: 'relative' }}>
      {/* 3 · 2 · 1 off the round's authoritative start (this device's
          monotonic anchor of it). The question is mounted only at GO (SI08):
          until then it is not in the page at all, so neither the inspector
          nor a screen reader can read it during the countdown. An empty box
          keeps the countdown's least size, in one cell with the card, which is
          as tall as what it says; GO never blocks a tap. */}
      {(!roundStarted || elapsedMs < GO_FLASH_MS) && (
        <div data-mm-round-countdown={roundStarted ? 'go' : 'counting'} style={{ ...(roundStarted ? { position: 'absolute', inset: 0 } : { position: 'relative' }), zIndex: 2, display: 'grid', placeItems: 'center', borderRadius: 14, pointerEvents: roundStarted ? 'none' : 'auto', background: roundStarted ? 'transparent' : 'radial-gradient(120% 90% at 50% 0%, #2a0f5c 0%, #0c1446 60%, #080c2a 100%)', border: roundStarted ? 0 : '1px solid rgba(53,227,255,.35)', minHeight: 220 }}>
          <ChallengeCountdown
            look="student"
            clock={{ countdownStep: roundStarted ? null : Math.min(3, Math.max(1, Math.ceil(startsInMs / 1000))), showGo: roundStarted }}
            title={room.secondChanceOf != null ? 'Second Chance round' : `Round ${roundIndex + 1} of ${room.roundCount}`}
          />
        </div>
      )}
      {!roundStarted ? <div aria-hidden="true" data-mm-question-at-go="1" style={{ minHeight: 220 }} /> : (
      <div>
      {secureQuestion ? (
        <section style={{ background: 'var(--mm-surface)', color: 'var(--mm-text-strong)', borderRadius: 14, border: '1px solid var(--mm-border)', overflow: 'hidden' }}>
          <QuestionEngine
            key={question?.questionInstanceId}
            question={secureQuestion}
            questionRecord={{ status: result?.isCorrect ? 'correct' : result ? 'attempted' : 'unattempted', attemptCount: result ? 1 : 0 }}
            studentProfile={studentProfile}
            attemptsDoNotExpire
            activityRole="practice"
            assignmentLocked={locked || expired || !roundStarted}
            assignmentLockedMessage={!roundStarted ? 'The synchronized round is about to start.' : expired && !answerRecorded ? 'Time is up for this Live Challenge round.' : 'Your answer is locked in for this round.'}
            draftKey={`live-challenge-${deviceRoom}-${roundIndex}`}
            serverGrading={{
              pathToolId: question.pathToolId,
              submit: async (rawWork) => submit({ raw: rawWork }),
            }}
            onResponseStateChange={(rawWork) => {
              latestRawResponseRef.current = rawWork;
              setProgressRawResponse(rawWork);
            }}
            onStepGrade={async ({ stepGrade, statePatch, supportUsage = null }) => {
              const outcome = recordQuestionStep({
                record: stepRecordRef.current,
                stepGrade,
                // Solver Race already penalizes inefficient work through time.
                // Intermediate algebra moves therefore never consume an attempt;
                // only the final locked response is graded authoritatively.
                countsAttempt: false,
                statePatch,
                supportUsage,
                maximumAttempts: Number.MAX_SAFE_INTEGER,
              });
              stepRecordRef.current = outcome.record;
              setStepRecord(outcome.record);
              return outcome.result;
            }}
            onGrade={() => null}
          />
        </section>
      ) : (
        <LiveChallengeFieldQuestion question={question} disabled={locked || expired || !roundStarted} onSubmit={submit} />
      )}
      </div>
      )}
      </div>

      {underQuestion}

      {lockedLine && (
        // A new node when it starts to be announced: a live region speaks what
        // is added to it, not an attribute switched on beside new words.
        <div key={lockedLine.announce ? 'announced' : 'quiet'} data-mm-lock-line={lockedLine.announce ? 'announced' : 'quiet'} aria-live={lockedLine.announce ? 'assertive' : undefined} style={{ padding: 12, borderRadius: 9, background: 'rgba(10,16,52,.88)', border: '1px solid rgba(53,227,255,.35)', color: '#dbe4ff', fontWeight: 900 }}>{lockedLine.text}</div>
      )}

      {submitError && <div role="alert" style={{ padding: 11, borderRadius: 9, background: '#4a3708', color: '#ffe9a8', border: '1px solid #f9ab00' }}>{submitError}</div>}
      {pending && !result && <button type="button" onClick={retryPending}>Retry locked answer</button>}
      {!result && !pending && (answeredOnServer || alreadyRecorded) && <div aria-live="polite" style={{ padding: 12, borderRadius: 9, background: 'rgba(10,16,52,.88)', border: '1px solid rgba(53,227,255,.35)', color: '#dbe4ff', fontWeight: 900 }}>{globalThis.__LIVE_CHALLENGE_PACE__ && liveShell && roundHasNoClock(room) ? `Your answer for this round is recorded. ${NO_CLOCK_WAITING}` : liveShell ? 'Your answer for this round is recorded. The results show when the round ends.' : 'Your answer for this round is recorded. Wait for your teacher to start the next round.'}</div>}
      {timeUpWords && <div ref={takeLostFocus} tabIndex={-1} style={{ padding: 15, borderRadius: 11, background: 'rgba(255,255,255,.08)', color: '#eef1f6', border: '1px solid rgba(255,255,255,.16)', fontWeight: 900 }}>{timeUpWords}</div>}
      {liveShell && result && !expired && <div aria-live="polite" data-mm-finished-early="1" style={{ padding: 12, borderRadius: 9, background: 'rgba(10,16,52,.88)', border: '1px solid rgba(53,227,255,.35)', color: '#dbe4ff', fontWeight: 900 }}>{globalThis.__LIVE_CHALLENGE_PACE__ && roundHasNoClock(room) ? `Round complete for you. ${NO_CLOCK_WAITING}` : 'Round complete for you — waiting for the others. The results show when the round ends.'}</div>}
      {result && (
        <section style={{ padding: 16, borderRadius: 12, background: result.isCorrect ? 'var(--mm-success-bg)' : 'var(--mm-warning-soft)', color: result.isCorrect ? 'var(--mm-success-text)' : 'var(--mm-warning-text)', textAlign: 'left' }}>
          <div style={{ fontSize: 'calc(22 * var(--mm-px))', fontWeight: 1000 }}>{resultWords}</div>
          {[comebackWords, secondChanceWords].filter(Boolean).map((words) => (
            <div key={words} style={{ marginTop: 4, fontSize: 'calc(15 * var(--mm-px))', fontWeight: 900 }}>{words}</div>
          ))}
          <div style={{ marginTop: 5, fontWeight: 800 }}>{pointsWords}</div>
          {!result.secondChance && (result.speedBonus > 0 || result.streakBonus > 0) && <div style={{ marginTop: 4, fontSize: 'calc(13 * var(--mm-px))' }}>Accuracy base {Number(result.basePoints) || 0} · Speed +{Number(result.speedBonus) || 0} · Streak +{Number(result.streakBonus) || 0}</div>}
        </section>
      )}

    </div>
  );
}

/*
 * One closed round on a student's device — Graph Feature Rush and every
 * classic mode alike — read from the round's result document. That document
 * is written once, in the transaction that closes the round, with the
 * standings the round left behind: what a student reads here is exactly what
 * the projector shows, and a refresh or a reconnect reads it back unchanged.
 * (It never waits on the standings listener, which a rush pauses during play.)
 */
function StudentRoundResults({ room, stage, playerKey, alias, ownSummary, guidance, presentation, rushRound = false, lineRound = false }) {
  const roundIndex = Number(room.currentRound) || 0;
  const summary = useRoundSummary(room.roomId, roundIndex, true);
  const previousSummary = usePreviousRoundSummary(room.roomId, roundIndex, true);
  // The class's copy lists only the public rows; the student's own place in
  // the round, and in the match before and after it, is their own summary's,
  // written in the same commit as the copy.
  const ownRound = summaryRound(ownSummary, roundIndex, { roomId: room.roomId });
  const ownPreviousRound = summaryRound(ownSummary, roundIndex - 1, { roomId: room.roomId });
  const view = useMemo(
    () => roundResultsView({ summary, previousSummary, selfKey: playerKey, ownRound, ownPreviousRound, alias }),
    [summary, previousSummary, playerKey, ownRound, ownPreviousRound, alias],
  );
  // THE WORKED SOLUTION, once nobody can answer this round. The server
  // publishes it after the round closes — and holds it while a Second Chance
  // replay of the question may still come — and the room lists it as revealed;
  // only then is it read. This screen adds its own gate on top: it asks only
  // at the results stage of a closed round, never while a round is open.
  const roundClosed = stage === CHALLENGE_STAGE.ROUND_RESULTS && room.roundState === 'closed';
  const solution = useRoundSolution(room.roomId, roundIndex, roundClosed && solutionRevealed(room, roundIndex));
  const solutionState = roundClosed ? roundSolutionState({ room, roundIndex, solution, roundClosed }) : SOLUTION_STATE.NONE;
  return (
    <StudentRoundResultsCard
      view={view}
      presentation={presentation}
      guidance={guidance}
      rushRound={rushRound}
      lineRound={lineRound}
      solutionSlot={<RoundSolutionPanel state={solutionState} solution={solution} />}
      // Classmates' rows follow the projector's rule (publicStandingsRows):
      // never a place tied with the last, never one classmate left unnamed.
      room={room}
    />
  );
}

// One id per browser tab, kept across a refresh of that tab: the teacher's
// roster counts game screens, and a refresh is the same screen coming back.
const CHALLENGE_SESSION_KEY = 'mm-live-challenge-session';
const launchDiagnosticKey = (roomId) => `mm-live-challenge-launch-${roomId}`;
const readLaunchDiagnostics = (roomId) => {
  if (!roomId) return { milestones: {}, reported: {} };
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(launchDiagnosticKey(roomId)) || '{}');
    return {
      milestones: parsed?.milestones && typeof parsed.milestones === 'object' ? parsed.milestones : {},
      reported: parsed?.reported && typeof parsed.reported === 'object' ? parsed.reported : {},
    };
  } catch { return { milestones: {}, reported: {} }; }
};
const writeLaunchDiagnostics = (roomId, report) => {
  if (!roomId) return;
  try { window.sessionStorage.setItem(launchDiagnosticKey(roomId), JSON.stringify(report)); } catch { /* memory copy still retries */ }
};
const challengeSessionId = () => {
  const fresh = () => globalThis.crypto?.randomUUID?.() || `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    const kept = window.sessionStorage.getItem(CHALLENGE_SESSION_KEY);
    if (kept && /^[A-Za-z0-9_-]{6,64}$/.test(kept)) return kept;
    const id = fresh();
    window.sessionStorage.setItem(CHALLENGE_SESSION_KEY, id);
    return id;
  } catch {
    return fresh();
  }
};

// This tab's sessionStorage, or null where the browser refuses it.
const tabStorage = () => {
  try { return window.sessionStorage; } catch { return null; }
};

const exitButton = { minHeight: 44, padding: '11px 20px', border: 0, borderRadius: 9, background: '#1a73e8', color: '#fff', fontWeight: 900, cursor: 'pointer' };

/*
 * A STUDENT'S LIVE CHALLENGE. The screen is a function of the match's stage
 * (challengeShellModel), read from the authoritative room at this device's
 * calibrated server time — never from local flags:
 *
 *   lobby         you're in, who else is, what the game is
 *   countdown     3 · 2 · 1 off the round's own start
 *   roundActive   the mode's round (a question; a rush's graphs)
 *   roundLocked   time's up — work is locked in, the results are coming
 *   roundResults  your place in the round, the points it earned, the standings
 *   completed     how you finished, what reached your wallet, the top of the class
 *   cancelled     the challenge ended; nothing is recorded
 *
 * `renderMatchRewards(roomId, { offered })` is the host's rewards card for a
 * finished match (what reached the wallet; `offered` is what the game put up,
 * in words). It is a slot, not game logic: the game's own placement and
 * points beside it are unchanged and never read rewards.
 */
export default function LiveChallengeStudent({ invite, studentProfile = {}, onExit, exitLabel = BACK_TO_HOME, renderMatchRewards = null }) {
  const [room, setRoom] = useState(null);
  // Whether the room on screen came from this device's cache (the server is
  // unreachable), and whether a server copy has arrived since the screen opened.
  const [roomFromCache, setRoomFromCache] = useState(false);
  const [everInSync, setEverInSync] = useState(false);
  // The server says the room does not exist (an invite to a game that was
  // removed): the screen says so and offers the way out, never "Opening…" forever.
  const [roomMissing, setRoomMissing] = useState(false);
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  // THE STUDENT'S STANDINGS come from three single-document listeners, never
  // the class's player rows (every answer in the class used to be delivered to
  // every screen, and a classmate's score is their place): their OWN public
  // row — their score, and whether the server holds this round's answer — the
  // room's standings SNAPSHOT — the top of the class, as the public rule shows
  // it (liveChallengeStandingsProjection.mjs) — and their OWN SUMMARY — their
  // place, which only they can read (liveChallengePlayerSummary.mjs). None
  // grows with the class.
  const [selfRow, setSelfRow] = useState(null);
  const [projection, setProjection] = useState(null);
  const [ownSummary, setOwnSummary] = useState(null);
  // True once each has delivered since it last (re)started.
  const [selfFresh, setSelfFresh] = useState(false);
  const [projectionFresh, setProjectionFresh] = useState(false);
  const [summaryFresh, setSummaryFresh] = useState(false);
  // The key the join answered with, for a screen opened without one.
  const [joinedPlayerKey, setJoinedPlayerKey] = useState(null);
  const [joining, setJoining] = useState(false);
  // The round a student walked in on, when they joined a game already running.
  const [joinedAtRound, setJoinedAtRound] = useState(null);
  // EXTENDED TIME. The student's own multiplier: the join's answer for this
  // room, else their own invite (readable only by them). Never the room's
  // `extendedTimeInPlay`, which says that someone has more time, not who.
  const [joinedTimeMultiplier, setJoinedTimeMultiplier] = useState(null);
  // Rounds that closed while this device was away (challengeMissedRounds.js).
  const [missedNotice, setMissedNotice] = useState('');
  // The student's own end-of-game recap (challengeRecapModel.js); null shows nothing.
  const [recap, setRecap] = useState(null);
  const [error, setError] = useState('');
  const roomId = invite?.roomId || null;
  const playerKey = invite?.playerKey || joinedPlayerKey || null;
  // Whose summary is this screen's: the invite is the student's own document.
  const studentId = invite?.studentId || studentProfile?.studentId || null;
  const [clock, setClock] = useState({ offsetMs: 0, rttMs: 0, jitterMs: 0, quality: 'reconnecting', sampleCount: 0 });
  // Read by the room listener without being one of its dependencies: a clock
  // re-calibration (every 30 s) must not tear down and re-open the listener.
  const clockOffsetRef = useRef(clock.offsetMs);
  clockOffsetRef.current = clock.offsetMs;
  // A join the server refused for this room is not retried on every snapshot.
  const joinRefusedForRef = useRef(null);
  // A join that succeeded is not repeated either: while a question-set round
  // is open the standings listener is paused, so "am I on the board?" cannot
  // be asked.
  const joinedRoomRef = useRef(null);
  // A join that failed for a reason that may pass is tried again after a pause
  // (challengeJoinRetry.js), not at once: `joinWake` is what ends the pause.
  const joinErrorRef = useRef(null);
  const [joinWake, setJoinWake] = useState(0);
  const joinRetryRef = useRef(null);
  if (joinRetryRef.current === null) joinRetryRef.current = createJoinRetry({ onWake: () => setJoinWake((value) => value + 1) });
  useEffect(() => () => joinRetryRef.current.dispose(), []);
  const sessionId = useMemo(() => challengeSessionId(), []);
  const launchDiagnosticsRef = useRef({ roomId: null, milestones: {}, reported: {} });
  const launchDiagnosticInFlightRef = useRef(false);
  const collectLaunchEvent = (launchEvent, observedRoom = room) => {
    if (!roomId) return;
    if (launchDiagnosticsRef.current.roomId !== roomId) {
      launchDiagnosticsRef.current = { roomId, ...readLaunchDiagnostics(deviceRoomKey(roomId, studentId)) };
    }
    // One bounded entry per event. First observation is the useful one.
    if (launchDiagnosticsRef.current.milestones[launchEvent] || launchDiagnosticsRef.current.reported[launchEvent]) return;
    launchDiagnosticsRef.current.milestones[launchEvent] = {
      clientAtMs: Date.now(),
      roomStatus: observedRoom?.status || null,
      roundIndex: Number.isInteger(Number(observedRoom?.currentRound)) ? Number(observedRoom.currentRound) : null,
    };
    writeLaunchDiagnostics(deviceRoomKey(roomId, studentId), launchDiagnosticsRef.current);
  };
  const sendLaunchDiagnostics = async (extra = {}) => {
    if (!roomId || launchDiagnosticInFlightRef.current) return null;
    const pending = launchDiagnosticsRef.current.roomId === roomId
      ? launchDiagnosticsRef.current.milestones
      : readLaunchDiagnostics(deviceRoomKey(roomId, studentId)).milestones;
    if (!Object.keys(pending).length) {
      return extra.quality ? calibrateLiveChallengeClock({ roomId, sessionId, ...extra }) : null;
    }
    const sent = { milestones: { ...pending } };
    launchDiagnosticInFlightRef.current = true;
    try {
      const reply = await calibrateLiveChallengeClock({ roomId, sessionId, ...extra, launchReport: sent });
      for (const [event, milestone] of Object.entries(sent.milestones)) {
        if (launchDiagnosticsRef.current.milestones[event]?.clientAtMs === milestone.clientAtMs) {
          launchDiagnosticsRef.current.reported[event] = milestone.clientAtMs;
          delete launchDiagnosticsRef.current.milestones[event];
        }
      }
      writeLaunchDiagnostics(deviceRoomKey(roomId, studentId), launchDiagnosticsRef.current);
      return reply;
    } finally {
      launchDiagnosticInFlightRef.current = false;
    }
  };

  useEffect(() => {
    // A different room is a different game. Nothing from the previous one —
    // its final standings, its round, an error about it — may carry over.
    setRoom(null);
    setError('');
    setRoomFromCache(false);
    setEverInSync(false);
    setRoomMissing(false);
    setJoinedAtRound(null);
    setJoinedTimeMultiplier(null);
    setMissedNotice('');
    setRecap(null);
    if (!roomId) return undefined;
    launchDiagnosticsRef.current = { roomId, ...readLaunchDiagnostics(deviceRoomKey(roomId, studentId)) };
    collectLaunchEvent('listener_attached', null);
    return watchLiveChallengeRoom(roomId, (next, { fromCache = false } = {}) => {
      const phase = challengePhaseAt({
        ...next,
        roundEndsAtMs: timestampMillis(next?.endsAt || next?.roundEndsAt),
      }, Date.now() + clockOffsetRef.current);
      setRoomFromCache(fromCache);
      if (!fromCache) {
        setEverInSync(true);
        setRoomMissing(!next);
      }
      setRoom((current) => acceptChallengeSnapshot(current, next ? { ...next, phase } : null));
      if (next?.status === 'running') {
        collectLaunchEvent('running_received', next);
        if (timestampMillis(next.startsAt || next.roundStartedAt) > Date.now() + clockOffsetRef.current) collectLaunchEvent('countdown_received', next);
      }
    }, (watchError) => {
      collectLaunchEvent('listener_error');
      // A screen that never mounts still reports the failure when reachable.
      window.setTimeout(() => { sendLaunchDiagnostics().catch(() => {}); }, 1_000);
      console.error('Live Challenge room listener failed:', watchError);
      setError(studentErrorSentence(watchError, 'Could not load the Live Challenge.'));
    }, { includeMetadataChanges: true });
  }, [roomId]);

  useEffect(() => {
    const update = () => {
      const isOnline = navigator.onLine !== false;
      setOnline(isOnline);
      collectLaunchEvent(isOnline ? 'connection_restored' : 'connection_lost');
      if (isOnline) window.setTimeout(() => { sendLaunchDiagnostics().catch(() => {}); }, 1_000);
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  // The clock is calibrated while the game can still be played. A finished or
  // cancelled match needs no clock, and its screen stops reporting in.
  const calibrating = !room || room.status === 'lobby' || room.status === 'running';
  useEffect(() => {
    if (!roomId || !calibrating) return undefined;
    let stopped = false;
    let timer = 0;
    let failures = 0;
    const sample = async () => {
      try {
        const samples = [];
        for (let index = 0; index < 5; index += 1) {
          const clientSentAt = Date.now();
          // eslint-disable-next-line no-await-in-loop
          const reply = await calibrateLiveChallengeClock({ roomId });
          samples.push({ clientSentAt, clientReceivedAt: Date.now(), serverAt: reply.serverAt });
        }
        const estimate = calibrateChallengeClock(samples);
        failures = 0;
        if (!stopped) setClock(estimate);
        // The report is this screen's heartbeat on the teacher's roster: its
        // quality, and which tab it is (two tabs are two devices).
        // Piggyback anything collected so far on the normal presence heartbeat;
        // this adds no diagnostic request. A failed send leaves the bounded
        // sessionStorage report intact for reconnect or the next heartbeat.
        await sendLaunchDiagnostics({ quality: estimate.quality }).catch(() => (
          calibrateLiveChallengeClock({ roomId, quality: estimate.quality, sessionId }).catch(() => {})
        ));
        if (!stopped) timer = window.setTimeout(sample, 30000);
      } catch {
        failures += 1;
        if (!stopped) setClock((value) => ({
          ...value,
          sampleCount: Number(value.sampleCount) || 0,
          quality: 'degraded',
        }));
        // Quickly retry join calibration; after repeated failure the usable
        // degraded renderer scores from server arrival and gains no advantage.
        if (!stopped) timer = window.setTimeout(sample, failures > 5 ? 10000 : 2000);
      }
    };
    sample();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, [roomId, calibrating, sessionId]);

  // A QUESTION-SET GAME (Graph Feature Rush, Graph the Line) plays on its own
  // full-screen surface. While its round is open that screen shows the
  // student's own count (each of their answers changes their own row), and no
  // standings are published; both standings listeners pause, and the standings
  // return — exact — when the round closes.
  const questionSetGame = questionSetGameOf(room);
  const questionSetRoom = questionSetGame !== null;
  // Graph Feature Rush and Inequality Graphing Rush: the rush's round screen.
  const rushRoom = isRushGame(questionSetGame);
  const lineRoom = questionSetGame === QUESTION_SET_GAME.LINE_GRAPH;
  const questionSetRoundOpen = questionSetRoom && room?.status === 'running' && room?.roundState !== 'closed';
  const rushRoundOpen = rushRoom && questionSetRoundOpen;
  const lineRoundOpen = lineRoom && questionSetRoundOpen;
  useEffect(() => {
    if (rushRoom) loadGraphFeatureRushRound().catch(() => {});
  }, [rushRoom]);
  useEffect(() => {
    if (lineRoom) loadLineGraphRound().catch(() => {});
  }, [lineRoom]);

  // What is held while a listener is paused is from before the round: it stops
  // counting as current the moment the pause begins, so nothing shows it as
  // this round's — not even for the frame before the listener is back.
  useEffect(() => {
    setSelfFresh(false);
    if (!roomId || !playerKey) { setSelfRow(null); return undefined; }
    if (questionSetRoundOpen) return undefined;
    return watchLiveChallengePlayer(roomId, playerKey, (row) => {
      setSelfRow(row);
      setSelfFresh(true);
    }, (watchError) => {
      console.error('Live Challenge player listener failed:', watchError);
      setError(studentErrorSentence(watchError, 'Could not load your Live Challenge score.'));
    });
  }, [roomId, playerKey, questionSetRoundOpen]);
  useEffect(() => {
    setProjectionFresh(false);
    if (!roomId) { setProjection(null); return undefined; }
    if (questionSetRoundOpen) return undefined;
    return watchLiveChallengeStandings(roomId, (snapshot) => {
      setProjection(snapshot);
      setProjectionFresh(true);
    }, (watchError) => {
      console.error('Live Challenge standings listener failed:', watchError);
      setError(studentErrorSentence(watchError, 'Could not load Live Challenge standings.'));
    });
  }, [roomId, questionSetRoundOpen]);
  // Their own place changes only when a round closes or the match ends, so
  // this listener stays open through a question-set round as well.
  useEffect(() => {
    setSummaryFresh(false);
    if (!roomId || !studentId) { setOwnSummary(null); return undefined; }
    return watchLiveChallengePlayerSummary(roomId, studentId, (summary) => {
      setOwnSummary(summary);
      setSummaryFresh(true);
    }, (watchError) => {
      console.error('Live Challenge place listener failed:', watchError);
      setError(studentErrorSentence(watchError, 'Could not load your Live Challenge place.'));
    });
  }, [roomId, studentId]);

  // The match's stage at this device's calibrated server time, re-read at
  // each boundary (a countdown step, the start, the deadline) — not on a timer.
  const stageClock = useChallengeClock(room, clock.offsetMs);
  const stage = stageClock.stage;
  // A new round, its results and the final standings each open at their own top.
  const pageRef = useRef(null);
  useSceneFromTop(pageRef, studentScene(room, stage));
  // SOUND: the shared 3 · 2 · 1 and GO, off the round's own start, and this
  // student's own right or wrong (classic below; the rounds that grade on the
  // device report theirs). Nothing a classmate does makes a sound.
  const { on: soundOn, toggle: toggleSound, play: playSound } = usePlayerSound();
  const countdownStepRef = useRef(null);
  useEffect(() => {
    if (!room || !soundOn) { countdownStepRef.current = null; return undefined; }
    const listen = () => {
      const { step, cue } = countdownCue(countdownStepRef.current, {
        running: room.status === 'running',
        step: cueCountdownStep(room, Date.now() + clockOffsetRef.current),
      });
      countdownStepRef.current = step;
      playSound(cue);
    };
    listen();
    if (room.status !== 'running') return undefined;
    const timer = window.setInterval(listen, 250);
    return () => window.clearInterval(timer);
  }, [room, soundOn, playSound]);
  // LC20: a round left locked LOCKED_WAIT_NOTICE_MS past its deadline is
  // waiting on the server's sweep; the guidance then says it can take a
  // minute. One timer from the deadline, since the stage itself does not tick.
  const [lockedLongAtStage, setLockedLongAtStage] = useState(false);
  const lockedRoundEndsAtMs = stage === CHALLENGE_STAGE.ROUND_LOCKED ? timestampMillis(room?.roundEndsAt) : 0;
  useEffect(() => {
    setLockedLongAtStage(false);
    if (!lockedRoundEndsAtMs) return undefined;
    const wait = Math.max(0, lockedRoundEndsAtMs + LOCKED_WAIT_NOTICE_MS - (Date.now() + clock.offsetMs));
    const timer = window.setTimeout(() => setLockedLongAtStage(true), wait);
    return () => window.clearTimeout(timer);
  }, [lockedRoundEndsAtMs, clock.offsetMs]);
  useEffect(() => {
    if (room?.status !== 'running' || stage !== CHALLENGE_STAGE.ROUND_ACTIVE) return undefined;
    collectLaunchEvent('game_mounted', room);
    // One best-effort batch after the critical transition. Gameplay never
    // awaits it; all earlier milestones travel in this same small report.
    const timer = window.setTimeout(() => { sendLaunchDiagnostics().catch(() => {}); }, 1_000);
    return () => window.clearTimeout(timer);
  }, [room?.status, room?.currentRound, stage]); // eslint-disable-line react-hooks/exhaustive-deps
  // In-progress ("working…") points belong on the board only while the round
  // takes answers; after the buzzer the board is what was banked.
  const activeRound = room && stage === CHALLENGE_STAGE.ROUND_ACTIVE ? Number(room.currentRound) : null;
  const scoringStrategyId = room?.scoringStrategyId || null;
  // This student's own row as the engine reads a row (publicLeaderboard): their
  // live score — work in progress only while the round takes answers — and
  // whether this round's answer is on the server.
  const selfEntry = useMemo(
    () => (selfRow ? publicLeaderboard([selfRow], { activeRound, ...leaderboardOptionsFor(scoringStrategyId) })[0] || null : null),
    [selfRow, activeRound, scoringStrategyId],
  );
  // The class's standings, as the room's snapshot ranks them: the public rows
  // only. The student's own place is their summary's.
  const standings = useMemo(() => standingsFromProjection(projection, { roomId }), [projection, roomId]);
  const ownFinal = useMemo(() => summaryFinal(ownSummary, { roomId }), [ownSummary, roomId]);
  const presentation = useMemo(() => scorePresentation({ scoringStrategyId, questionSet: questionSetRoom, itemPoints: globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ ? rushRoom || Boolean(room?.lineGraph?.config?.guessRule) : rushRoom }), [scoringStrategyId, questionSetRoom, rushRoom]);

  // A FINISHED ROOM WITHOUT ITS FINAL SNAPSHOT, OR WITHOUT THIS STUDENT'S OWN
  // FINAL PLACE (it finished before either existed, or its final snapshot
  // could not be written or is of an older version, or this screen's listener
  // missed the final the server holds): ask once for both to be rebuilt from
  // the match result, and if the screen still waits after that, read the final
  // snapshot from the server once (challengeFinalRepair.js). The finishing
  // commit writes them with the room, so a normal finish never gets here.
  const finalRepairRef = useRef(null);
  const finalMissing = room?.status === 'finished' && projectionFresh && summaryFresh
    && (standings?.kind !== PROJECTION_KIND.FINAL || (selfRow?.joined === true && !ownFinal));
  useEffect(() => {
    const repair = createFinalStandingsRepair({
      ensure: (payload) => ensureLiveChallengeFinalStandings(payload),
      readFinal: (forRoom) => readFinalStandingsFromServer(db, forRoom),
      // Only a final snapshot is ever handed over, and a final is the last.
      onFinal: (_forRoom, snapshot) => setProjection(snapshot),
    });
    finalRepairRef.current = repair;
    return () => {
      repair.dispose();
      if (finalRepairRef.current === repair) finalRepairRef.current = null;
    };
  }, []);
  useEffect(() => {
    finalRepairRef.current?.update({ roomId, missing: finalMissing });
  }, [finalMissing, roomId]);

  useEffect(() => {
    if (!roomId || activeRound == null) return;
    const deviceRoom = deviceRoomKey(roomId, studentId);
    const currentPrefix = `live-challenge-pending-${deviceRoom}-${activeRound}-${room?.roundVersion || 0}`;
    const currentResult = challengeResultKey(deviceRoom, activeRound, room?.roundVersion);
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      // Another student's answer may still be waiting to be sent: theirs to send, not this one's to drop.
      if (isAnotherStudentsKey(key, studentId)) continue;
      if ([`live-challenge-pending-${roomId}-`, `live-challenge-pending-${deviceRoom}-`].some((prefix) => key?.startsWith(prefix)) && key !== currentPrefix) {
        window.localStorage.removeItem(key);
      }
      // A kept result only matters for the round on screen, in any room.
      if (key?.startsWith('live-challenge-result-') && key !== currentResult) {
        window.localStorage.removeItem(key);
      }
    }
  }, [roomId, activeRound, room?.roundVersion, studentId]);

  useEffect(() => {
    if (!roomId || joining || !room || room.roomId !== roomId || !['lobby', 'running'].includes(room.status)) return;
    if (joinRefusedForRef.current === roomId || joinedRoomRef.current === roomId) return;
    if (joinRetryRef.current.waiting) return;
    // Their own row exists once they have joined (on this device or another).
    const alreadyJoined = selfRow?.joined === true;
    if (alreadyJoined) return;
    setJoining(true);
    joinLiveChallenge({ roomId })
      .then((reply) => {
        if (reply?.playerKey) setJoinedPlayerKey(String(reply.playerKey));
        if (reply?.timeMultiplier !== undefined) setJoinedTimeMultiplier(storedTimeMultiplier(reply.timeMultiplier));
        // LATE JOIN. A rostered student who arrives after the start plays from
        // the round that is open now (the server records it, and a round that
        // already closed is not counted against them); the screen says so once.
        if (reply && reply.rejoined === false && room.status === 'running' && room.roundState !== 'closed') {
          setJoinedAtRound(Number(room.currentRound) || 0);
        }
      })
      .then(() => { joinedRoomRef.current = roomId; })
      .then(() => {
        joinRetryRef.current.succeeded();
        // The sentence a failed try put up is not left on a screen that has joined.
        const failed = joinErrorRef.current;
        joinErrorRef.current = null;
        if (failed) setError((current) => (current === studentErrorSentence(failed, 'Could not join the Live Challenge.') ? '' : current));
      })
      .catch((joinError) => {
        // A refusal (the game ended, or this student is not on its roster) will
        // not change by asking again on the next snapshot; a dropped
        // connection might, so only refusals stop the automatic join.
        if (isFinalJoinRefusal(joinError)) {
          joinRefusedForRef.current = roomId;
        } else {
          // Anything else may pass: try again after a pause that grows.
          joinRetryRef.current.failed();
        }
        console.error('Could not join the Live Challenge:', joinError);
        joinErrorRef.current = joinError;
        setError(studentErrorSentence(joinError, 'Could not join the Live Challenge.'));
      })
      .finally(() => setJoining(false));
  }, [roomId, room, joining, selfRow?.joined, joinWake]);

  // MISSED ROUNDS. Each server copy of the room is compared with the last round
  // this tab saw (sessionStorage keeps it across a reload). A device that comes
  // back — a reload, a reconnect, a wake from sleep — to a later round reads the
  // results of the rounds in between once, and says which closed without this
  // student's answer. A copy from the device's cache is not the server's word.
  const mountedRef = useRef(true);
  // Set in the body, not only cleared: StrictMode's development double mount
  // runs the cleanup once, and a ref left false would drop every notice.
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);
  // The room this screen has had in front of the student since the last
  // server copy it compared: visible, and with no cached (offline) copy in
  // between. Hidden (a sleeping phone, another tab) or offline, it is away.
  // A game ended while its round was open — the teacher's End Game, or the
  // server ending a Pace Race round (N73) — ended in front of a student who
  // was watching, and "closed while you were away" would be false.
  const watchingRef = useRef(null);
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const leave = () => { if (document.visibilityState === 'hidden') watchingRef.current = null; };
    document.addEventListener('visibilitychange', leave);
    return () => document.removeEventListener('visibilitychange', leave);
  }, []);
  useEffect(() => { if (!online) watchingRef.current = null; }, [online]);
  useEffect(() => {
    if (roomFromCache) watchingRef.current = null;
    if (!roomId || !playerKey || !room || room.roomId !== roomId || roomFromCache || !everInSync) return;
    const now = seenRoundOf(room);
    if (!now) return;
    const present = watchingRef.current === roomId;
    watchingRef.current = typeof document !== 'undefined' && document.visibilityState === 'hidden' ? null : roomId;
    const storage = tabStorage();
    const seenKey = deviceRoomKey(roomId, studentId);
    const lastSeen = readLastSeenRound(storage, seenKey);
    writeLastSeenRound(storage, seenKey, now);
    const rounds = roundsClosedWhileAway({ lastSeen, now, joinedAtRound, finished: room.status === 'finished', present });
    if (!rounds.length) return;
    const scheduledRoundCount = Number(room.scheduledRoundCount || room.roundCount) || 0;
    // Not cancelled by the next snapshot: the memory above has already moved
    // on, so this read is the only chance to say it. Their own summary has
    // an entry for every round that closed while they were in the game (the
    // class's copy of a round lists only its top rows).
    readLiveChallengePlayerSummary(roomId, studentId)
      .then((summary) => {
        const missed = summaryUnansweredRounds(summary, rounds, { roomId });
        if (missed.length && mountedRef.current) setMissedNotice(missedRoundsNotice(missed, { scheduledRoundCount }));
      })
      .catch(() => {});
  }, [roomId, playerKey, studentId, room?.roomId, room?.status, room?.currentRound, room?.roundState, roomFromCache, everInSync]); // eslint-disable-line react-hooks/exhaustive-deps

  // THE RECAP of a finished game, asked for once. Until the server can answer
  // (or if it refuses), the screen simply shows no recap: the final card has
  // already said how the game went.
  const recapAskedRef = useRef(null);
  useEffect(() => {
    if (!roomId || room?.status !== 'finished' || recapAskedRef.current === roomId) return undefined;
    recapAskedRef.current = roomId;
    let cancelled = false;
    const scheduledRoundCount = Number(room.scheduledRoundCount || room.roundCount) || 0;
    getLiveChallengeMatchRecap({ roomId })
      .then((reply) => { if (!cancelled) setRecap(normalizeMatchRecap(reply, { roomId, scheduledRoundCount })); })
      .catch(() => { if (!cancelled) setRecap(null); });
    return () => { cancelled = true; };
  }, [roomId, room?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  // THEIR OWN ANSWERS (LC19). The server keeps a verdict, not what was typed,
  // so this device keeps the answers it sent (challengeOwnAnswers.js) and the
  // recap shows them beside the rounds they belong to — this student's only.
  // Counted when an answer is kept, so a last answer confirmed after the recap
  // arrived (the room can finish a moment before this device's own reply) still
  // reaches it.
  const [ownAnswersKept, setOwnAnswersKept] = useState(0);
  const keepAnswerHere = useCallback(({ roundIndex, question, responsePayload }) => {
    const kept = keepOwnAnswer({ storage: ownAnswerStorage(), studentId, roomId, roundIndex, question, responsePayload });
    if (kept && mountedRef.current) setOwnAnswersKept((count) => count + 1);
  }, [studentId, roomId]);
  const recapWithAnswers = useMemo(
    () => withOwnAnswers(recap, recallOwnAnswers({ storage: ownAnswerStorage(), studentId, roomId })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [recap, studentId, roomId, ownAnswersKept],
  );

  // READ ALOUD, for a student whose support plan grants text-to-speech, on a
  // browser that can speak.
  const readAloud = useMemo(
    () => resolveSupportEntitlements(studentProfile).granted?.textToSpeech === true && speechAvailable(),
    [studentProfile],
  );

  // These waiting states are the screen's top heading (h1, NAV-15), like the room title once it opens.
  if (!invite || !roomId) {
    return <div style={{ padding: 40, textAlign: 'center' }}><h1 style={{ fontSize: 'calc(24 * var(--mm-px))', lineHeight: '118%', letterSpacing: '-0.24px', margin: '0 0 8px' }}>No Live Challenge is waiting.</h1><button type="button" onClick={onExit}>{exitLabel}</button></div>;
  }

  if (!room || roomMissing) {
    return (
      <div data-mm-student-room={roomMissing ? 'missing' : 'opening'} className="mm-gp-arena-page" style={{ minHeight: '100vh', padding: 40, color: '#eef2ff', textAlign: 'center', fontFamily: '"Segoe UI", sans-serif' }}>
        <GrandPrixStyles />
        {roomMissing ? (
          <>
            <h1 style={{ fontSize: 'calc(24 * var(--mm-px))', lineHeight: '118%', letterSpacing: '-0.24px', margin: '0 0 8px', color: '#fff' }}>This Live Challenge is no longer available.</h1>
            <p>Your teacher may have closed it. Nothing was lost — head back to your dashboard.</p>
          </>
        ) : <h1 style={{ fontSize: 'calc(24 * var(--mm-px))', lineHeight: '118%', letterSpacing: '-0.24px', margin: '0 0 8px', color: '#fff' }}>Opening {invite.title || 'Live Challenge'}…</h1>}
        {error && <p role="alert" style={{ color: '#ffb4ab' }}>{error}</p>}
        {(roomMissing || error) && (
          <button type="button" onClick={onExit} style={{ marginTop: 12, minHeight: 44, padding: '10px 18px', borderRadius: 10, border: '1px solid rgba(255,255,255,.3)', background: 'rgba(255,255,255,.08)', color: '#fff', fontWeight: 900, cursor: 'pointer' }}>{exitLabel}</button>
        )}
      </div>
    );
  }

  const clockReady = clock.sampleCount > 0 || clock.quality === 'degraded';
  const roundOpen = room.status === 'running' && room.roundState !== 'closed';
  const roundIndex = Number(room.currentRound) || 0;
  const guidance = studentGuidance({ room, stage, joinedAtRound, lockedForMs: lockedLongAtStage ? LOCKED_WAIT_NOTICE_MS : 0 });
  const connection = studentConnectionState({ online, fromCache: roomFromCache, everInSync });
  // The header: the student's own score from their own row (it moves the
  // moment their answer lands). Never their place: a rank in the corner of
  // every round is a rank under the question (liveChallengePrivacy.mjs) — it
  // comes with each round's results instead. A paused listener (a rush round)
  // holds values from before the round: the header shows nothing it cannot
  // keep current.
  const headerRow = selfEntry && room.status === 'running' && selfFresh ? selfEntry : null;
  const timeMultiplier = joinedTimeMultiplier ?? (invite?.roomId === roomId ? storedTimeMultiplier(invite?.timeMultiplier) : 1);
  const lateJoinNote = joinedAtRound !== null && joinedAtRound === roundIndex && stage === CHALLENGE_STAGE.ROUND_ACTIVE
    ? <StudentGuidance compact guidance={guidance} />
    : null;
  // A classic round (a Standard Challenge, a Solver Race) on screen: its
  // question is in the page's flow, so what arrives above it moves it.
  const classicRoundShown = Boolean(!questionSetRoom && room.status === 'running' && room.currentQuestion && roundOpen && clockReady);
  const dismissMissed = () => setMissedNotice('');
  // THE FINAL STANDINGS AND PODIUM are the final snapshot's alone: written
  // from the match result in the commit that finished the match. A live
  // snapshot is never shown as the final one.
  const finalStandings = room.status === 'finished' && standings?.kind === PROJECTION_KIND.FINAL ? standings : null;
  // The snapshot's public rows and — from their own summary — this student.
  const finalRows = finalStandings ? standingsRows(projectionBoardRows(finalStandings, { selfKey: playerKey, alias: invite.alias, own: ownFinal }), { selfKey: playerKey }) : [];
  const finalSelfRow = finalRows.find((row) => row.isSelf) || null;
  // Where the class's last group starts, as the server saw the whole class.
  const finalLastRank = finalStandings ? finalStandings.lastRank : null;
  // Their correct answers are the match result's, as their summary records them.
  const finalSelf = finalSelfRow ? { ...finalSelfRow, correctCount: Math.max(0, Math.round(Number(ownFinal?.correctCount ?? selfRow?.correctCount) || 0)) } : null;
  // A podium headline and its confetti only on the server's word for this
  // student (their own summary): it alone saw the whole class's last place,
  // and a place tied with it is never a headline (finalPlaceIsHeadline).
  const finalHeadline = ownFinal?.headline === true;
  // Still waiting: the snapshot, the summary, or — for a student who played —
  // their own final place (the repair above writes it).
  const finalLoading = !finalStandings || !summaryFresh || (selfRow?.joined === true && !ownFinal);

  return (
    <div className="mm-gp-arena-page" style={{ minHeight: '100vh', padding: '20px 14px 50px', fontFamily: '"Segoe UI", sans-serif', color: '#eef2ff' }} ref={pageRef}>
      <ChallengeShellStyles />
      <GrandPrixStyles />
      <div data-mm-student-stage={stage} style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* data-mm-under-round: hidden while a full-screen round covers it (grandPrixTheme.js). */}
        <header data-mm-under-round="" style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
          <div style={{ textAlign: 'left', minWidth: 0 }}>
            <div style={{ color: '#ffd23f', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 1000, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '.08em' }}><span className="mm-gp-checker" aria-hidden="true" style={{ marginRight: 8 }} />MathMaster Live Challenge</div>
            <h1 style={{ margin: '4px 0 0', fontSize: 'calc(25 * var(--mm-px))', fontStyle: 'italic', color: '#fff', overflowWrap: 'anywhere' }}>{room.title}</h1>
          </div>
          {/* "Reconnecting…" beside the score on a wide screen; on the header's
              lower edge, taking no room, where the header can wrap (SHELL_CSS). */}
          <ConnectionPill state={connection} look="student" className="mm-shell-pill-edge" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {headerRow && (
              <div data-mm-student-score="1" style={{ textAlign: 'right', lineHeight: 1.2 }}>
                <div style={{ fontSize: 'calc(11 * var(--mm-px))', textTransform: 'uppercase', letterSpacing: '.06em', color: '#9fb0cc', fontWeight: 900 }}>Your score</div>
                <div style={{ fontSize: 'calc(22 * var(--mm-px))', fontWeight: 1000, fontStyle: 'italic', fontVariantNumeric: 'tabular-nums', color: '#ffd23f', textShadow: '2px 2px 0 rgba(255,63,209,.35)' }}>
                  {(headerRow.liveScore ?? headerRow.score).toLocaleString()}
                  <span style={{ marginLeft: 6, fontSize: 'calc(12 * var(--mm-px))', color: '#c3d2ea' }}>{presentation.total.short}</span>
                </div>
              </div>
            )}
            <button
              type="button"
              data-mm-player-sound={soundOn ? 'on' : 'off'}
              aria-pressed={soundOn}
              onClick={toggleSound}
              style={{ minHeight: 44, padding: '9px 14px', border: '1px solid rgba(255,255,255,.35)', borderRadius: 8, background: 'transparent', color: '#eef1f6', fontWeight: 900, cursor: 'pointer' }}
            >
              {soundOn ? 'Sound on' : 'Sound off'}
            </button>
            <button
              {...(globalThis.__NEW_STUDENT_VIEW__ ? globalThis.mathmasterPlace?.placeExit(room.title, exitLabel) : null)}
              type="button"
              onClick={onExit}
              style={{ minHeight: 44, padding: '9px 14px', border: '1px solid rgba(255,255,255,.35)', borderRadius: 8, background: 'transparent', color: '#eef1f6', fontWeight: 900, cursor: 'pointer' }}
            >
              {exitLabel}
            </button>
          </div>
        </header>
        {error && <div role="alert" style={{ marginBottom: 14, padding: 11, borderRadius: 9, background: '#4a3708', color: '#ffe9a8', border: '1px solid #f9ab00' }}>{error}</div>}
        {/* Between rounds, above them; during a classic round, under its question (MissedRoundsWords). */}
        {missedNotice && !classicRoundShown && (
          <div role="status" data-mm-missed-rounds="1" data-mm-under-round="" style={{ ...MISSED_NOTICE, marginBottom: 14 }}>
            <MissedRoundsWords notice={missedNotice} onDismiss={dismissMissed} />
          </div>
        )}

        {room.status === 'lobby' && (
          <StudentLobbyCard room={room} alias={invite.alias} joining={joining} playerCount={Math.max(standings?.count || 0, selfRow?.joined ? 1 : 0)} />
        )}

        {roundOpen && room.currentQuestion && !clockReady && (
          <section aria-live="polite" className="mm-gp-card">
            <h2>Getting the round ready…</h2>
            <p>Your screen is catching up with your teacher's timer. This only takes a moment.</p>
          </section>
        )}

        {rushRoundOpen && room.currentQuestion && clockReady && (
          <Suspense fallback={<section aria-live="polite" className="mm-gp-card"><h2>Loading your {rushGameWords(room).many}…</h2></section>}>
            <GraphFeatureRushRound
              key={`${room.roomId}-${room.currentRound}-${room.roundVersion}`}
              room={{ ...room, connectionQuality: clock.quality, serverNowAtRender: Date.now() + clock.offsetMs }}
              studentId={studentId}
              alias={invite.alias}
              onExit={onExit}
              exitLabel="Exit"
              onFeedback={(kind) => playSound(cueForFeedback(kind))}
            />
          </Suspense>
        )}

        {lineRoundOpen && room.currentQuestion && clockReady && (
          <Suspense fallback={<section aria-live="polite" className="mm-gp-card"><h2>Loading your grid…</h2></section>}>
            <LineGraphRound
              key={`${room.roomId}-${room.currentRound}-${room.roundVersion}`}
              room={{ ...room, connectionQuality: clock.quality, serverNowAtRender: Date.now() + clock.offsetMs }}
              studentId={studentId}
              alias={invite.alias}
              onExit={onExit}
              exitLabel="Exit"
              timeMultiplier={timeMultiplier}
              onFeedback={(kind) => playSound(cueForFeedback(kind))}
            />
          </Suspense>
        )}

        {classicRoundShown && (
          <ChallengeRound
            key={`${room.roomId}-${room.currentRound}-${room.roundVersion}`}
            room={{ ...room, connectionQuality: clock.quality, serverNowAtRender: Date.now() + clock.offsetMs }}
            alias={invite.alias}
            selfEntry={selfEntry}
            studentProfile={studentProfile}
            studentId={studentId}
            persistResult
            liveShell
            onOwnAnswer={keepAnswerHere}
            onResult={(grading) => playSound(cueForGrading(grading))}
            timeMultiplier={timeMultiplier}
            readAloud={readAloud}
            beforeQuestion={lateJoinNote}
            // What comes and goes mid-question is said under it, where it moves
            // nothing (above, each pushed the question down): rounds that closed
            // while this device was away, told once it is back, and a dropped
            // connection.
            underQuestion={(
              <>
                {missedNotice ? <div role="status" data-mm-missed-rounds="1" style={MISSED_NOTICE}><MissedRoundsWords notice={missedNotice} onDismiss={dismissMissed} /></div> : null}
                {clock.quality === 'degraded' ? <div role="status">Your connection is slow right now. You can still answer — your time is taken when your answer arrives.</div> : null}
              </>
            )}
          />
        )}

        {stage === CHALLENGE_STAGE.ROUND_RESULTS && (
          <StudentRoundResults room={room} stage={stage} playerKey={playerKey} alias={invite.alias} ownSummary={ownSummary} guidance={guidance} presentation={presentation} rushRound={rushRoom} lineRound={lineRoom} />
        )}

        {room.status === 'finished' && (
          <div style={{ display: 'grid', gap: 16 }}>
            {finalSelf && finalHeadline && <Confetti pieces={28} />}
            <StudentFinalCard
              selfRow={finalSelf}
              headline={finalHeadline}
              presentation={presentation}
              totalPlayers={finalStandings?.count || 0}
              rows={finalRows}
              selfKey={playerKey}
              rush={rushRoom}
              lines={lineRoom}
              rewardsSlot={renderMatchRewards && invite?.roomId ? renderMatchRewards(invite.roomId, { offered: rewardSummaryLines(room.rewardSummary) }) : null}
              loading={finalLoading}
              // A Warm-Up game's accuracy is the student's Warm-Up grade.
              warmup={Boolean(room.assignmentId)}
              highlights={recapHighlights(recap)}
              // A teacher's full standings put every place on the projector.
              fullStandings={roomShowsFullStandings(room)}
              room={room}
              lastRank={finalLastRank}
            />
            <StudentMatchRecap recap={recapWithAnswers} />
            <button type="button" onClick={onExit} style={{ ...exitButton, justifySelf: 'center' }}>{exitLabel}</button>
          </div>
        )}

        {room.status === 'cancelled' && (
          <section style={{ padding: 26, borderRadius: 16, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.14)', textAlign: 'center' }}>
            <h2 style={{ marginTop: 0, color: '#fff' }}>This challenge was cancelled.</h2>
            <p style={{ color: '#c3d2ea' }}>Nothing from it is recorded.</p>
            <button type="button" onClick={onExit} style={exitButton}>{exitLabel}</button>
          </section>
        )}
      </div>
    </div>
  );
}
