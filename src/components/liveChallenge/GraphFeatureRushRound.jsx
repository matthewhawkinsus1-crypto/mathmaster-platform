import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import GraphFeatureRushGraph from './GraphFeatureRushGraph.jsx';
import InequalityNumberLine from './InequalityNumberLine.jsx';
import StartLights from './StartLights.jsx';
import { ARENA_RUSH_VARS, GP_RACE_CSS, arenaLayerCss } from './grandPrixTheme.js';
import { INEQUALITY_RUSH_MODE_ID, RUSH_ATTEMPT_KIND, SYSTEMS_RUSH_MODE_ID } from '../../../functions/shared/graphFeatureRushRules.mjs';
import { systemAnswerButtons } from '../../../functions/shared/systemsRush.mjs';
import { monotonicRoundOrigin } from '../../../functions/shared/liveChallengeParity.mjs';
import { deviceRoomKey, isAnotherStudentsKey } from '../../platform/liveChallenge/challengeDeviceKeys.js';
import { rushRefusalIsTimeUp } from '../../platform/liveChallenge/challengeAnswerRefusal.js';
import { rushGameWords } from '../../platform/liveChallenge/challengeShellModel.js';
import { axisSetDrawing, graphDrawing, setTapAt } from '../../platform/liveChallenge/rushGraphModel.js';
import {
  RUSH_FEEDBACK,
  RUSH_INPUT,
  RUSH_PREFETCH,
  RUSH_QUEUE_KEY_PREFIX,
  acknowledge,
  answerDrawing,
  createRushSession,
  currentQuestion,
  dropQueue,
  feedbackMessage,
  inputState,
  lockRemainingMs,
  newAttemptId,
  nextBatch,
  parseStoredQueue,
  prefetchRequest,
  promptReserve,
  drawingReady,
  feedbackReserve,
  isInequalityQuestion,
  isNumberLineQuestion,
  isSystemQuestion,
  lineNotation,
  rushItemKind,
  rushRoundKinds,
  recordAxisTap,
  recordCannotDetermine,
  recordCheck,
  recordDoesNotExist,
  recordInfinitelyMany,
  recordOffScreen,
  recordSetTap,
  recordSkip,
  recordTap,
  toggleAxisArrow,
  rushQueueKey,
  settle,
  widestNotation,
  withQuestions,
} from '../../platform/liveChallenge/rushSession.js';
import {
  getGraphFeatureRushRound,
  submitGraphFeatureRushAttempts,
  timestampMillis,
} from '../../platform/liveChallenge/liveChallengeService.js';
import { studentErrorSentence } from '../../platform/student/studentErrorWords.js';
import { SR_ONLY_STYLE } from '../../ui/srOnly.js';

/*
 * GRAPH FEATURE RUSH: A STUDENT'S ROUND.
 *
 * The graph fills the screen; the prompt, "Does Not Exist" and Skip sit in the
 * same places on every graph. Every tap is graded on the device at once
 * (rushSession.js) and queued for the server, which grades it again and alone
 * decides what counts.
 *
 * INEQUALITY GRAPHING RUSH plays on this same screen: a number line
 * (InequalityNumberLine.jsx) in place of the graph, the arrows and ✓ Check of
 * a domain, and "No Solution" — on every item, so its being there says
 * nothing about the one on screen.
 *
 * TIME. The round's start and deadline are the room's, anchored once to this
 * device's monotonic clock — a device clock change mid-round moves nothing,
 * and a refresh resumes on the same deadline. Input stops at zero.
 *
 * NETWORK. Attempts are sent one request at a time, gathered for a moment so
 * a burst of taps travels together, and kept in localStorage until the server
 * answers: a refresh or a dropped connection resends them, and the server
 * answers a resent attempt as a replay. Graphs are fetched ahead of the one
 * on screen, so the next appears the instant the last one completes.
 */

const COALESCE_MS = 700;
const RETRY_MIN_MS = 600;
const RETRY_MAX_MS = 5_000;
const JOIN_WAIT_MS = 1_000;

export const RUSH_SERVICES = Object.freeze({
  getRound: getGraphFeatureRushRound,
  submitAttempts: submitGraphFeatureRushAttempts,
});

const readQueue = (key) => {
  if (!key) return [];
  try { return parseStoredQueue(window.localStorage.getItem(key)); } catch { return []; }
};
const writeQueue = (key, queue) => {
  if (!key) return;
  try {
    if (queue.length) window.localStorage.setItem(key, JSON.stringify(queue));
    else window.localStorage.removeItem(key);
  } catch { /* the server still has everything it acknowledged */ }
};

/** Forget this student's other rounds' queues, and any that names nobody: the server would refuse them. */
export const clearStaleRushQueues = (keepKey, studentId = null) => {
  try {
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith(RUSH_QUEUE_KEY_PREFIX) && key !== keepKey && !isAnotherStudentsKey(key, studentId)) window.localStorage.removeItem(key);
    }
  } catch { /* storage unavailable: nothing to clear */ }
};

const formatClock = (milliseconds) => {
  const total = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

const wait = (milliseconds) => new Promise((resolve) => { window.setTimeout(resolve, milliseconds); });

// The server will never take these: the round is over, stale, or not this student's.
const isFinalRefusal = (error) => /failed-precondition|not-found|permission-denied|invalid-argument/.test(String(error?.code || ''));

function useElementBox(ref) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => {
      const box = element.getBoundingClientRect();
      const width = Math.max(0, Math.floor(box.width));
      const height = Math.max(0, Math.floor(box.height));
      setSize((previous) => (previous.width === width && previous.height === height ? previous : { width, height }));
    };
    measure();
    if (typeof ResizeObserver !== 'function') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

// An inequality's prompt keeps its inequality on one line: "Solve, then
// graph:" may wrap, "|x − 1| > 0" never breaks inside.
const promptWords = (question) => {
  if (!question?.inequality || !question.prompt.endsWith(question.inequality)) return question.prompt;
  return <>{question.prompt.slice(0, question.prompt.length - question.inequality.length)}<span className="mm-rush-math">{question.inequality}</span></>;
};

// What the notation under a set says while nothing is drawn: how to start.
const notationPrompt = (inequality) => (inequality
  ? 'Tap the number line, or use the arrow keys and Enter, to place a dot.'
  : 'Tap the graph, or use the arrow keys and Enter, to place a dot.');

// The hint under the prompt, the same words on every item of a kind
// (rushSession.rushItemKind). Each names the keys beside the tap (AX32): the
// graph takes focus when play begins, its arrow keys move a crosshair and
// Enter presses where it is; a set question's Page Up and Page Down step to
// each arrow and point. The graph's own name says the same.
// A system's solution kind names the game's own buttons (systemsRush
// systemAnswerButtons): the same words on every solution item of the game.
const rushHint = (kind, systemButtons = []) => {
  if (kind.system && kind.solution) {
    return ['Tap where the two lines intersect, or use the arrow keys and Enter.', ...systemButtons.map((button) => button.hint)].join(' ');
  }
  if (kind.system) return 'Tap each one on the graph, or use the arrow keys and Enter. Neither line crosses that axis? Does Not Exist.';
  if (kind.inequality) return 'Tap the number line, or use the arrow keys and Enter: once for a closed dot, twice for open, three times to take it away. Tap an end arrow, or arrow past the last number onto it, for "keeps going". Nothing works? No Solution.';
  // Two lines on a phone: the tip a wrong tap gets says the rest.
  if (kind.set) return `Tap the graph, or use Page Up, Page Down and Enter: an arrow for "keeps going", a point for its ${kind.vertical ? 'y' : 'x'}-value — twice for an open dot.${kind.canBeEmpty ? ' Nowhere? Does Not Exist.' : ''}`;
  if (kind.offScreen) return 'Tap it on the graph, or use the arrow keys and Enter. Past the edge? Off Screen. Not there at all? Does Not Exist.';
  return 'Tap it on the graph, or use the arrow keys and Enter. Not there? Choose Does Not Exist.';
};

// A number line's frame: the area's width (to a readable most), and a
// height that leaves room for the labels and the "Get ready" card.
const lineFrame = ({ width, height }) => {
  const lineWidth = Math.min(width, 960);
  return { width: lineWidth, height: Math.min(height, Math.max(160, Math.min(300, Math.round(lineWidth * 0.36)))) };
};

/*
 * The round clock: its own component, so its ticks redraw nothing else. Its
 * slot holds both its faces, "Starts in 3" before GO and 0:59 after, each with
 * an invisible reserve of the other: where the bar could run out of room, the
 * countdown's longer words wrapped a phone's bar onto a second row (91 px at
 * 390 px wide), so the bar shrank back to 57 px at GO, just as the first graph
 * appeared, and the graph jumped up under the student's finger.
 */
function RushClock({ startMono, endMono }) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(performance.now()), 200);
    return () => window.clearInterval(timer);
  }, []);
  const before = startMono - now;
  if (before > 0) {
    return (
      <span className="mm-rush-clock" data-soon="1" role="timer" aria-label={`Starts in ${Math.ceil(before / 1000)} seconds`}>
        <span className="mm-rush-clock-face">Starts in {Math.ceil(before / 1000)}</span>
        <span className="mm-rush-reserve" aria-hidden="true">0:00</span>
      </span>
    );
  }
  const remaining = Math.max(0, endMono - now);
  return (
    <span className={remaining <= 10_000 ? 'mm-rush-clock mm-rush-clock-low' : 'mm-rush-clock'} role="timer" aria-label={`${Math.ceil(remaining / 1000)} seconds left`}>
      <span className="mm-rush-clock-face">{formatClock(remaining)}</span>
      <span className="mm-rush-reserve mm-rush-clock-soon" aria-hidden="true">Starts in 0</span>
    </span>
  );
}

/*
 * 3 · 2 · 1 in the "Get ready" card, off the round's one clock anchor: every
 * student's number changes on the same server second, and a device that
 * opens mid-countdown shows the step the server is on.
 */
function RushCountdownNumber({ startMono }) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(performance.now()), 100);
    return () => window.clearInterval(timer);
  }, []);
  const before = startMono - now;
  if (before <= 0) return null;
  const step = Math.min(3, Math.max(1, Math.ceil(before / 1000)));
  return (
    <>
      <StartLights step={step} />
      <span key={step} className="mm-rush-count" data-mm-countdown={String(step)} aria-hidden="true">{step}</span>
    </>
  );
}

/** Spoken time warnings, once each: a screen reader is not asked to read a ticking clock. */
function useTimeAnnouncements(endMono, active) {
  const [spoken, setSpoken] = useState('');
  useEffect(() => {
    if (!active) return undefined;
    const timers = [30_000, 10_000].map((left) => {
      const delay = endMono - left - performance.now();
      return delay > 0 ? window.setTimeout(() => setSpoken(`${left / 1000} seconds left`), delay) : null;
    });
    return () => timers.forEach((timer) => timer != null && window.clearTimeout(timer));
  }, [endMono, active]);
  return spoken;
}

// The arena is dark in both themes: its plate, clock and buttons keep fixed
// colours in dark mode too (grandPrixTheme.js, "Fixed colours, on purpose").
const RUSH_CSS = `
.mm-rush-shell {
  /* Full screen below the student identity bar, which stays on top (z 21000)
     and publishes its height; without the offset it covered the round's top
     row (alias, round, count, and the clock once the row wraps). 0 where no
     bar is shown. */
  position: fixed; top: var(--mm-student-identity-stack-offset, 0px); right: 0; bottom: 0; left: 0; z-index: 9000;
  display: grid; grid-template-rows: auto minmax(0, 1fr); grid-template-columns: minmax(0, 1fr);
  color: #eef2ff; font-family: "Segoe UI", system-ui, sans-serif;
  touch-action: manipulation; overscroll-behavior: none;
  /* The Grand Prix's graph: dark glass, the curve cyan, found points green,
     misses red, and asymptotes in a colour of their own (magenta), distinct
     from the axes, the curve and the found/miss marks (grandPrixTheme.js
     ARENA_MARKS). The arena behind it is the rule after this one. */
  ${ARENA_RUSH_VARS};
}
${arenaLayerCss('.mm-rush-shell')}
.mm-rush-bar {
  position: relative; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 8px max(12px, env(safe-area-inset-right)) 8px max(12px, env(safe-area-inset-left));
  min-height: 52px; box-sizing: border-box;
  background: linear-gradient(90deg, rgba(42,15,92,.92), rgba(10,16,52,.92) 55%, rgba(42,15,92,.92));
  border-bottom: 1px solid rgba(53,227,255,.45); box-shadow: 0 1px 0 rgba(255,63,209,.35), 0 6px 18px rgba(0,0,0,.35);
}
/* The student's name on a racing plate. */
.mm-rush-chip { padding: 3px 12px; border-radius: 7px; transform: skewX(-8deg); background: linear-gradient(180deg, #d92a48, #c8102e); border: 1px solid rgba(255,255,255,.85); color: #fff; font-weight: 1000; font-style: italic; font-size: calc(13 * var(--mm-px)); white-space: nowrap; }
.mm-rush-round { font-weight: 1000; font-style: italic; text-transform: uppercase; letter-spacing: .02em; color: #35e3ff; font-size: calc(15 * var(--mm-px)); white-space: nowrap; }
/* The round and its counts, one item of the bar: in its row on a wide screen,
   the round over the counts on a phone (the max-width: 480px rules). */
.mm-rush-tally, .mm-rush-counts { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
.mm-rush-done { font-weight: 1000; font-style: italic; font-size: calc(15 * var(--mm-px)); color: #b8c4ef; font-variant-numeric: tabular-nums; white-space: nowrap; }
/* The round's points: what the race is ranked by. */
.mm-rush-points { font-weight: 1000; font-style: italic; font-size: calc(18 * var(--mm-px)); color: #ffd23f; font-variant-numeric: tabular-nums; white-space: nowrap; }
/* A count and its reserve (its largest count, drawn invisible) share one cell,
   so the slot is as wide as the largest count from the round's start and a
   count that grows moves nothing: on a 360 px phone a three-digit total wrapped
   the bar (57 to 91 px), and the graph jumped 34 px under the student's finger.
   A screen reader reads only the count. Wider than 60em (960 px at the default
   text size, 1920 at 200%) the bar's longest row fits, so there the reserves
   take no room. */
.mm-rush-points, .mm-rush-done { display: inline-grid; align-items: center; justify-items: start; }
.mm-rush-points > *, .mm-rush-done > *, .mm-rush-clock > * { grid-area: 1 / 1; }
.mm-rush-reserve { display: none; }
/* The clock redraws every second: crisp edges only (a blur here would be redrawn with it). */
.mm-rush-clock { display: inline-grid; align-items: center; justify-items: end; margin-left: auto; font-size: calc(30 * var(--mm-px)); font-weight: 1000; font-style: italic; line-height: 1; font-variant-numeric: tabular-nums; color: #fff; text-shadow: 2px 2px 0 rgba(53,227,255,.45); }
/* The last ten seconds: red, and a pulse (a transform: the compositor's). */
.mm-rush-clock-low { color: #ff5d73; text-shadow: 2px 2px 0 rgba(255,63,209,.4); animation: mmGpPulse 1s ease-in-out infinite; }
/* "Reconnecting…" sits on the bar's lower edge and takes no room in it. In the
   bar's row it wrapped a phone's bar onto more rows (57 to 122 px high at 390 px
   wide), so the graph jumped down under the student's finger as the connection
   dropped, and back up as it returned: a finger aimed at a feature landed 65 px
   from it, a miss (the game driver's "did not complete after its answer" on a
   phone). Low enough to sit in the bar's padding and the stage's, clear of the
   prompt; it catches no pointer, so the stage under it stays the student's.
   Every word is shown: one line at 320 px in CI's fonts (294 px wide), and where
   it cannot be (large text on a phone) it wraps (an ellipsis cut it) and grows
   up over the bar, never down over the prompt: its bottom is held half a line
   below the edge (half of 1.25em and its 4px of padding and border), so one
   line sits centred on it. */
.mm-rush-sync {
  position: absolute; left: 50%; bottom: calc(-0.625em - 2px); z-index: 2; transform: translateX(-50%);
  width: max-content; max-width: calc(100% - 16px); box-sizing: border-box; text-align: center; text-wrap: balance;
  padding: 1px 8px; border-radius: 999px; background: #4a3708; border: 1px solid #f9ab00; pointer-events: none;
  font-size: calc(12 * var(--mm-px)); line-height: 1.25; font-weight: 900; color: #fdd663;
}
.mm-rush-exit { min-height: 40px; padding: 6px 12px; border: 1px solid rgba(53,227,255,.45); border-radius: 8px; background: rgba(10,16,52,.6); color: #eef2ff; font-weight: 900; cursor: pointer; }
.mm-rush-stage {
  display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: 10px; min-height: 0;
  padding: 10px max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
}
.mm-rush-prompt h2, .mm-rush-ask-held { margin: 0; font-size: clamp(calc(21 * var(--mm-px)), calc(4.2vmin * var(--mm-text-scale, 1)), calc(34 * var(--mm-px))); line-height: 1.15; font-weight: 800; color: #f7f9ff; }
.mm-rush-hint { margin: 4px 0 0; font-size: calc(13 * var(--mm-px)); color: #b8c4ef; }
.mm-rush-graph-area { position: relative; min-height: 0; min-width: 0; display: grid; place-items: start center; }
/* The graph in neon: a cyan rim and a faint outer ring — crisp, not a blurred
   glow, which every new graph would draw again. */
.mm-rush-graph-frame { position: relative; border-radius: 12px; box-shadow: 0 0 0 1px rgba(53,227,255,.6), 0 0 0 5px rgba(53,227,255,.1), 0 8px 30px rgba(0,0,0,.35); }
.mm-rush-graph-frame[data-paused="1"] .mm-rush-graph { opacity: .55; transition: opacity 120ms; }
.mm-rush-controls { display: grid; gap: 8px; }
.mm-rush-feedback, .mm-rush-feedback-held { min-height: 1.5em; font-weight: 900; font-size: calc(16 * var(--mm-px)); }
/* What comes and goes around the graph keeps its room, so nothing it says or
   shows moves the graph (rushSession.feedbackReserve, promptReserve,
   rushRoundKinds): the feedback line is as tall as the longest things the
   round can say, the prompt as the widest it can ask, the hint as every kind's
   the round deals, the notation as its prompt or its widest set (on every item
   of a round that deals sets), each drawn invisible in its own cell, and the
   cooldown's bar keeps its place between pauses. Only where the screen is tall
   for its text (the min-height: 36em rules below). */
.mm-rush-hold { display: grid; grid-template-columns: minmax(0, 1fr); }
.mm-rush-hold > * { grid-area: 1 / 1; }
.mm-rush-feedback-held, .mm-rush-notation-held, .mm-rush-ask-held, .mm-rush-hint-held { display: none; }
.mm-rush-cooldown-slot:empty { display: none; }
.mm-rush-feedback[data-kind="hit"], .mm-rush-feedback[data-kind="complete"] { color: #45ff8a; }
.mm-rush-feedback[data-kind="miss"], .mm-rush-feedback[data-kind="autoSkipped"] { color: #ff8fa3; }
.mm-rush-buttons { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 10px; }
.mm-rush-buttons[data-off-screen="1"] { grid-template-columns: minmax(0, 3fr) minmax(0, 3fr) minmax(0, 2fr); }
.mm-rush-dne, .mm-rush-off, .mm-rush-skip { min-height: 52px; border-radius: 12px; font-size: calc(17 * var(--mm-px)); font-weight: 1000; cursor: pointer; }
/* Buttons with a little depth (a crisp ledge, no blur), pressed down when pressed (a transform only). */
.mm-rush-dne { border: 0; background: linear-gradient(180deg, #ffe680 0%, #ffc21a 60%, #f59f00 100%); color: #2b1700; box-shadow: 0 4px 0 #a86400; }
.mm-rush-off { border: 2px solid #ffd23f; background: rgba(255,210,63,.1); color: #ffd23f; }
.mm-rush-skip { border: 1px solid rgba(53,227,255,.45); background: rgba(10,16,52,.6); color: #eef2ff; }
.mm-rush-dne:active:not(:disabled), .mm-rush-off:active:not(:disabled), .mm-rush-skip:active:not(:disabled), .mm-rush-check:active:not(:disabled) { transform: translateY(2px); }
.mm-rush-dne:disabled, .mm-rush-off:disabled, .mm-rush-skip:disabled { opacity: .45; cursor: not-allowed; }
.mm-rush-dne:focus-visible, .mm-rush-off:focus-visible, .mm-rush-skip:focus-visible, .mm-rush-exit:focus-visible { outline: 3px solid var(--mm-focus); outline-offset: 2px; }
/* A set marked on the graph (or an inequality on its line): ✓ Check and Skip,
   and "Does Not Exist" / "No Solution" between them where the set can be
   empty. "Keeps going" is the graph's own arrows: no arrow buttons. */
.mm-rush-buttons[data-set="1"] { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); }
.mm-rush-buttons[data-set="1"][data-dne="1"] { grid-template-columns: minmax(0, 2fr) minmax(0, 1.6fr) minmax(0, 1fr); }
/* A system's solution question: the game's own buttons (No Solution,
   Infinitely Many, Can't Be Determined) and Skip, in one row, each label on
   at most two lines — as tall as an intercept question's row. */
.mm-rush-buttons[data-system="1"] { grid-template-columns: repeat(var(--mm-rush-presses, 1), minmax(0, 1.4fr)) minmax(0, 1fr); }
.mm-rush-buttons[data-system="1"] > * { font-size: calc(15 * var(--mm-px)); line-height: 1.1; padding: 4px 6px; }
.mm-rush-buttons[data-system="1"][data-presses="0"] { grid-template-columns: minmax(0, 1fr); }
/* What the round's other kind of item shows there, unseen (rushRoundKinds):
   its room, so the controls never change height from one item to the next.
   The live row keeps its own height at the foot of that room (stretched to
   it, two buttons stood twice as tall as their words). */
.mm-rush-buttons-held { display: none; }
.mm-rush-hold > .mm-rush-buttons[data-system="1"] { align-self: end; }
/* Which line is which: line 1 solid and wide, line 2 dashed and narrow. */
.mm-rush-legend { display: flex; gap: 16px; flex-wrap: wrap; margin: 6px 0 0; font-size: calc(13 * var(--mm-px)); font-weight: 900; color: #b8c4ef; }
.mm-rush-legend > span { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
/* The arena is dark in both themes, so ✓ Check keeps fixed colors, as Does Not
   Exist does: dark text on its green (recorded in scripts/theme-color-baseline.json
   and theme-token-baseline.json). */
.mm-rush-check { min-height: 52px; border-radius: 12px; font-size: calc(19 * var(--mm-px)); font-weight: 1000; cursor: pointer; border: 0; background: linear-gradient(180deg, #8dffb8 0%, #45ff8a 55%, #16c45a 100%); color: #052b14; box-shadow: 0 4px 0 #0c7a37; }
.mm-rush-check:disabled { opacity: .45; cursor: not-allowed; }
.mm-rush-check:focus-visible { outline: 3px solid var(--mm-focus); outline-offset: 2px; }
.mm-rush-notation, .mm-rush-notation-held { font-size: calc(22 * var(--mm-px)); font-weight: 900; font-variant-numeric: tabular-nums; color: #f7f9ff; min-height: 1.3em; }
/* An inequality's two forms break between them, never inside one. */
.mm-rush-notation > span, .mm-rush-notation-held > span { white-space: nowrap; }
.mm-rush-notation-sep { color: #b8c4ef; }
.mm-rush-math { white-space: nowrap; }
/* A number line sits in the middle of its area; a graph fills it from the top. */
.mm-rush-graph-area[data-line="1"] { place-items: center; }
.mm-rush-notation[data-empty="1"], .mm-rush-notation-held[data-empty="1"] { font-size: calc(14 * var(--mm-px)); font-weight: 700; color: #b8c4ef; }
.mm-rush-cooldown { height: 6px; border-radius: 999px; background: rgba(255,255,255,.12); overflow: hidden; }
.mm-rush-cooldown > span { display: block; height: 100%; background: #ff5d73; transform-origin: left; animation: mmRushDrain linear forwards; }
.mm-rush-overlay {
  position: absolute; inset: 0; display: grid; place-content: center; gap: 8px; text-align: center;
  border-radius: 12px; background: radial-gradient(90% 80% at 50% 30%, rgba(42,15,92,.94), rgba(8,12,42,.95)); color: #f7f9ff; padding: 16px;
  border: 1px solid rgba(53,227,255,.35);
}
.mm-rush-overlay strong { font-size: clamp(calc(28 * var(--mm-px)), calc(7vmin * var(--mm-text-scale, 1)), calc(56 * var(--mm-px))); line-height: 1; font-style: italic; text-transform: uppercase; text-shadow: 2px 2px 0 rgba(255,63,209,.6); }
/* A new number each second: neon by offset shadows (a blur would be drawn again each time). */
.mm-rush-count { font-size: clamp(calc(64 * var(--mm-px)), calc(18vmin * var(--mm-text-scale, 1)), calc(140 * var(--mm-px))); font-weight: 1000; font-style: italic; line-height: .9; font-variant-numeric: tabular-nums; color: #fff; text-shadow: 4px 4px 0 rgba(255,63,209,.7), 0 7px 0 rgba(10,16,52,.9); animation: mmRushCountPop 420ms cubic-bezier(.2,.9,.3,1.3); }
.mm-rush-flash { position: absolute; inset: 0; border-radius: 12px; pointer-events: none; box-shadow: inset 0 0 0 6px #45ff8a; animation: mmRushFlash 420ms ease-out forwards; }
.mm-rush-banner { padding: 6px 10px; border-radius: 8px; background: rgba(253,214,99,.14); border: 1px solid rgba(253,214,99,.45); color: #fdd663; font-weight: 800; font-size: calc(13 * var(--mm-px)); }
.mm-rush-alert { padding: 9px 12px; border-radius: 9px; background: #4a3708; color: #ffe9a8; border: 1px solid #f9ab00; font-weight: 800; }
.mm-rush-visually-hidden { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.mm-rush-found-fresh { animation: mmRushPop 360ms cubic-bezier(.2,.9,.3,1.4); }
.mm-rush-miss { animation: mmRushMiss 650ms ease-out forwards; }
.mm-rush-in-a { animation: mmRushInA 160ms ease-out; }
.mm-rush-in-b { animation: mmRushInB 160ms ease-out; }
@keyframes mmRushDrain { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@keyframes mmRushFlash { from { opacity: 1; } to { opacity: 0; } }
@keyframes mmRushCountPop { from { transform: scale(.55); opacity: .2; } to { transform: scale(1); opacity: 1; } }
@keyframes mmRushPop { from { transform: scale(.4); } to { transform: scale(1); } }
@keyframes mmRushMiss { 0% { opacity: 1; transform: scale(.8); } 70% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.05); } }
@keyframes mmRushInA { from { opacity: .6; } to { opacity: 1; } }
@keyframes mmRushInB { from { opacity: .6; } to { opacity: 1; } }
${GP_RACE_CSS}
@media (min-aspect-ratio: 5/4) and (min-width: 600px) {
  .mm-rush-stage {
    grid-template-columns: minmax(0, 1fr) clamp(240px, 30vw, 380px);
    grid-template-rows: auto minmax(0, 1fr);
    grid-template-areas: "graph prompt" "graph controls";
    column-gap: 18px;
  }
  .mm-rush-prompt { grid-area: prompt; padding-top: 6px; }
  .mm-rush-graph-area { grid-area: graph; place-items: center; }
  .mm-rush-controls { grid-area: controls; align-self: end; }
  .mm-rush-buttons, .mm-rush-buttons[data-off-screen="1"], .mm-rush-buttons[data-set="1"], .mm-rush-buttons[data-set="1"][data-dne="1"], .mm-rush-buttons[data-system="1"] { grid-template-columns: 1fr; }
  .mm-rush-buttons[data-system="1"] > * { font-size: calc(17 * var(--mm-px)); }
}
/* Where the bar could run out of room (a phone, a tablet standing up, 200%
   text): every count keeps its slot, and "Starts in 3" is drawn small enough to
   share the clock's. */
@media (max-width: 60em) {
  .mm-rush-reserve { display: block; visibility: hidden; }
  .mm-rush-clock[data-soon="1"] .mm-rush-clock-face, .mm-rush-clock-soon { font-size: calc(15 * var(--mm-px)); }
}
/* A narrow phone: a system's three buttons and Skip two by two (its other
   kind's row, held in the same cell, keeps the room either way). */
@media (max-width: 420px) {
  .mm-rush-buttons[data-system="1"][data-presses="3"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
/* A phone: the round over its counts, so a four-digit total, the items done,
   the status (on the bar's edge), the clock and Exit hold one row at 320 px in
   CI's fonts, where the round's words beside the counts took two. */
@media (max-width: 480px) {
  .mm-rush-chip { display: none; }
  .mm-rush-bar { gap: 6px; }
  .mm-rush-exit { padding-left: 10px; padding-right: 10px; }
  .mm-rush-tally { flex-direction: column; align-items: flex-start; gap: 0; }
  .mm-rush-round { font-size: calc(12 * var(--mm-px)); line-height: 1.2; }
  .mm-rush-counts { gap: 8px; line-height: 1.2; }
  .mm-rush-clock { font-size: calc(26 * var(--mm-px)); }
  .mm-rush-clock[data-soon="1"] .mm-rush-clock-face, .mm-rush-clock-soon { font-size: calc(12 * var(--mm-px)); }
}
@media (max-height: 420px) {
  .mm-rush-bar { min-height: 44px; padding-top: 4px; padding-bottom: 4px; }
  .mm-rush-clock { font-size: calc(24 * var(--mm-px)); }
  .mm-rush-hint { display: none; }
  .mm-rush-dne, .mm-rush-off, .mm-rush-skip { min-height: 46px; }
  .mm-rush-check { min-height: 46px; }
  .mm-rush-notation, .mm-rush-notation-held { font-size: calc(17 * var(--mm-px)); }
}
/* A screen tall for its text: a phone held upright at the default text size
   or 125% (36em is 576 px at the default size), a tablet, a Chromebook. On a
   phone at 150% or 200% text the graph, the prompt and a held line do not all
   fit (at 360 x 740 and 200% a held line would leave the 128 px graph 37 px):
   there the line takes the room its words need, as before, until that layout
   is chosen. */
@media (min-height: 36em) {
  .mm-rush-feedback-held, .mm-rush-notation-held, .mm-rush-ask-held, .mm-rush-hint-held { display: block; visibility: hidden; }
  .mm-rush-buttons-held { display: grid; visibility: hidden; }
  .mm-rush-cooldown-slot:empty { display: block; height: 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .mm-rush-found-fresh, .mm-rush-in-a, .mm-rush-in-b, .mm-rush-count { animation: none; }
  .mm-rush-clock-low { animation: none; }
  .mm-rush-miss { animation: mmRushFlash 650ms linear forwards; }
  .mm-rush-flash { animation: none; opacity: .8; }
}
`;

/**
 * @param {object}   props.room      the room snapshot, with serverNowAtRender
 *                                   (Date.now() + calibrated offset)
 * @param {object}   props.services  { getRound, submitAttempts } — injectable,
 *                                   so a teacher's practice plays the same screen
 * @param {boolean}  props.persist   keep unsent attempts across a refresh
 * @param {boolean}  props.practice  a teacher's practice: nothing is recorded
 */
export default function GraphFeatureRushRound({
  room,
  // Whose unsent answers this device keeps. A practice keeps none.
  studentId = null,
  alias = '',
  onExit,
  exitLabel = 'Exit',
  services = RUSH_SERVICES,
  persist = true,
  practice = false,
  onPracticeAgain = null,
  // Told each new verdict on this device's own answer (its sound). A
  // teacher's practice passes none.
  onFeedback = null,
}) {
  const roomId = room.roomId;
  const roundIndex = Number(room.currentRound) || 0;
  const roundVersion = Number(room.roundVersion) || 0;
  const roundToken = room.roundToken || '';
  const roundCount = Math.max(1, Number(room.roundCount) || 1);
  const roundClosed = room.roundState === 'closed';
  const identity = useMemo(() => ({ roomId, roundIndex, roundVersion, roundToken }), [roomId, roundIndex, roundVersion, roundToken]);
  const queueKey = persist ? rushQueueKey(deviceRoomKey(roomId, studentId), roundIndex, roundVersion) : null;

  // Anchored once per mount; the parent mounts one of these per round.
  const [timing] = useState(() => {
    const startsAtMs = timestampMillis(room.startsAt || room.roundStartedAt);
    const endsAtMs = timestampMillis(room.roundEndsAt || room.endsAt);
    const startMono = monotonicRoundOrigin({
      monotonicNow: performance.now(),
      serverNowMs: Number(room.serverNowAtRender) || Date.now(),
      startsAtMs,
    });
    return { startMono, endMono: startMono + Math.max(0, endsAtMs - startsAtMs) };
  });

  const [session, setSession] = useState(null);
  const sessionRef = useRef(null);
  const [phase, setPhase] = useState('loading');
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [alert, setAlert] = useState('');
  const [connection, setConnection] = useState('ok');
  const [started, setStarted] = useState(() => performance.now() >= timing.startMono);
  // GO over the round's first moment, for a student who watched its countdown
  // (not one who opens the round already running).
  const [sawCountdown] = useState(() => performance.now() < timing.startMono);
  const [timeUp, setTimeUp] = useState(() => performance.now() >= timing.endMono);
  const [, setWake] = useState(0);
  const over = timeUp || roundClosed;
  const overRef = useRef(over);
  overRef.current = over;

  const mountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const flushTimerRef = useRef(null);
  const retryDelayRef = useRef(0);
  const stoppedRef = useRef(false);
  const fetchingRef = useRef(false);
  const flushRef = useRef(() => {});
  const prefetchRef = useRef(() => {});

  const commit = useCallback((next) => {
    const previous = sessionRef.current;
    sessionRef.current = next;
    setSession(next);
    if (queueKey && previous?.queue !== next.queue) writeQueue(queueKey, next.queue);
  }, [queueKey]);

  const scheduleFlush = useCallback((delay = COALESCE_MS) => {
    if (stoppedRef.current || inFlightRef.current || flushTimerRef.current) return;
    flushTimerRef.current = window.setTimeout(() => flushRef.current(), delay);
  }, []);

  flushRef.current = async () => {
    window.clearTimeout(flushTimerRef.current);
    flushTimerRef.current = null;
    const current = sessionRef.current;
    if (!current || inFlightRef.current || stoppedRef.current) return;
    const batch = nextBatch(current);
    if (!batch.length) return;
    inFlightRef.current = true;
    try {
      const reply = await services.submitAttempts({ ...identity, attempts: batch });
      if (!mountedRef.current) return;
      retryDelayRef.current = 0;
      const { session: next } = acknowledge(sessionRef.current, { sent: batch, reply });
      commit(next);
      setConnection('ok');
    } catch (error) {
      if (!mountedRef.current) return;
      const code = String(error?.code || '');
      // "Time is up" from the server, when this device's clock agrees; a
      // client-side timeout with the same code mid-round is retried.
      const timeIsUp = rushRefusalIsTimeUp(code, timing.endMono - performance.now(), error?.details?.reason);
      if (isFinalRefusal(error) || timeIsUp) {
        // The server's own words stay here, for support; the student reads
        // a sentence written for them (studentErrorText.js).
        if (!timeIsUp) console.warn('Round stopped taking answers:', error);
        stoppedRef.current = true;
        commit(dropQueue(sessionRef.current));
        setConnection('ok');
        if (timeIsUp) setTimeUp(true);
        else if (!overRef.current) setAlert(studentErrorSentence(error, 'This round is no longer taking answers.'));
      } else {
        retryDelayRef.current = Math.min(RETRY_MAX_MS, Math.max(RETRY_MIN_MS, retryDelayRef.current * 2));
        setConnection('retrying');
        flushTimerRef.current = window.setTimeout(() => flushRef.current(), retryDelayRef.current);
      }
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current && !stoppedRef.current && sessionRef.current?.queue.length && !flushTimerRef.current) {
        scheduleFlush(overRef.current ? 0 : COALESCE_MS);
      }
    }
  };

  prefetchRef.current = async () => {
    const current = sessionRef.current;
    if (!current || fetchingRef.current || stoppedRef.current || overRef.current) return;
    const request = prefetchRequest(current);
    if (!request) return;
    fetchingRef.current = true;
    try {
      const reply = await services.getRound({ ...identity, ...request });
      if (!mountedRef.current) return;
      if (reply?.roundOpen !== false) commit(withQuestions(sessionRef.current, reply?.questions || []));
    } catch {
      if (mountedRef.current) await wait(1_500);
    } finally {
      fetchingRef.current = false;
    }
    if (mountedRef.current && prefetchRequest(sessionRef.current)) prefetchRef.current();
  };

  // START OR RESUME: first anything this device sent and never heard back
  // about, then where the server says the student is, with their next graphs.
  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;
    if (persist) clearStaleRushQueues(queueKey, studentId);
    const start = async () => {
      let pending = readQueue(queueKey);
      let delay = RETRY_MIN_MS;
      while (pending.length && !cancelled) {
        const batch = pending.slice(0, 12);
        try {
          // eslint-disable-next-line no-await-in-loop
          await services.submitAttempts({ ...identity, attempts: batch });
          pending = pending.slice(batch.length);
          writeQueue(queueKey, pending);
        } catch (error) {
          // The flush's rule: deadline-exceeded is final only once this
          // device's clock says time is up. Earlier it is a batch that reached
          // the server before its GO, or a timeout, and is sent again.
          if (isFinalRefusal(error) || rushRefusalIsTimeUp(error?.code, timing.endMono - performance.now(), error?.details?.reason)) {
            pending = [];
            writeQueue(queueKey, pending);
            break;
          }
          setConnection('retrying');
          // eslint-disable-next-line no-await-in-loop
          await wait(delay);
          delay = Math.min(RETRY_MAX_MS, delay * 2);
        }
      }
      delay = RETRY_MIN_MS;
      while (!cancelled) {
        try {
          // eslint-disable-next-line no-await-in-loop
          const reply = await services.getRound({ ...identity, count: RUSH_PREFETCH.batch });
          if (cancelled) return;
          if (reply?.roundOpen === false) { setPhase('closed'); return; }
          if (reply?.joined === false) {
            // The parent's join is on its way.
            // eslint-disable-next-line no-await-in-loop
            await wait(JOIN_WAIT_MS);
            continue;
          }
          commit(createRushSession({ roundIndex, serverState: reply?.state || {}, questions: reply?.questions || [], poolSize: reply?.poolSize ?? null }));
          setConnection('ok');
          setPhase('ready');
          return;
        } catch (error) {
          if (cancelled) return;
          if (isFinalRefusal(error)) {
            console.warn('Round could not be opened:', error);
            setAlert(studentErrorSentence(error, 'This round could not be opened.'));
            setPhase('closed');
            return;
          }
          setConnection('retrying');
          // eslint-disable-next-line no-await-in-loop
          await wait(delay);
          delay = Math.min(RETRY_MAX_MS, delay * 2);
        }
      }
    };
    start();
    return () => {
      cancelled = true;
      mountedRef.current = false;
      window.clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
      // Leaving mid-round: one last send. What it misses stays stored.
      const batch = sessionRef.current ? nextBatch(sessionRef.current) : [];
      if (batch.length && !stoppedRef.current) services.submitAttempts({ ...identity, attempts: batch }).catch(() => {});
    };
    // One start per mount: the parent remounts this screen for each round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The round's start and its deadline, on the monotonic clock.
  useEffect(() => {
    const now = performance.now();
    const timers = [];
    if (now < timing.startMono) timers.push(window.setTimeout(() => setStarted(true), timing.startMono - now));
    if (now < timing.endMono) timers.push(window.setTimeout(() => setTimeUp(true), timing.endMono - now));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [timing]);

  // At the buzzer, whatever is queued goes now.
  useEffect(() => {
    if (over) flushRef.current();
  }, [over]);

  // A completion flash or skip pause ends: the next graph.
  useEffect(() => {
    if (!session?.transition) return undefined;
    const timer = window.setTimeout(() => {
      if (sessionRef.current) commit(settle(sessionRef.current, performance.now()));
    }, Math.max(0, session.transition.until - performance.now()) + 5);
    return () => window.clearTimeout(timer);
  }, [session?.transition, commit]);

  // A cooldown ends: draw the graph as ready again.
  useEffect(() => {
    const remaining = session ? session.lockedUntil - performance.now() : 0;
    if (!(remaining > 0)) return undefined;
    const timer = window.setTimeout(() => setWake((value) => value + 1), remaining + 5);
    return () => window.clearTimeout(timer);
  }, [session?.lockedUntil, session]);

  // Keep graphs ready ahead of the one on screen.
  useEffect(() => {
    if (phase === 'ready' && session && prefetchRequest(session)) prefetchRef.current();
  }, [phase, session]);

  // Send what is waiting when the connection returns or the page is hidden.
  useEffect(() => {
    const now = () => flushRef.current();
    const hidden = () => { if (document.visibilityState === 'hidden') flushRef.current(); };
    window.addEventListener('online', now);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('online', now);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, []);

  const graphAreaRef = useRef(null);
  const area = useElementBox(graphAreaRef);
  const side = Math.min(area.width, area.height);
  // Inequality Graphing Rush: the same race, its words and its number line.
  const inequalityGame = room.challengeMode === INEQUALITY_RUSH_MODE_ID;
  // Systems of Equations Rush: two lines on every graph, and the game's own
  // answer buttons on every solution question (systemsRush.systemAnswerButtons).
  const systemsGame = room.challengeMode === SYSTEMS_RUSH_MODE_ID;
  const systemsKey = systemsGame ? JSON.stringify(room.systemsRush?.config || {}) : '';
  const systemsConfig = useMemo(() => (systemsKey ? JSON.parse(systemsKey) : null), [systemsKey]);
  const systemButtons = useMemo(() => (systemsConfig ? systemAnswerButtons(systemsConfig) : []), [systemsConfig]);
  const noun = rushGameWords(room);
  const frame = inequalityGame ? lineFrame(area) : { width: side, height: side };
  const question = session ? currentQuestion(session) : null;
  const drawing = useMemo(() => graphDrawing(question), [question]);
  const nowMs = performance.now();
  const input = session ? inputState(session, nowMs) : RUSH_INPUT.WAITING;
  const playing = phase === 'ready' && started && !over;
  const lockMs = session ? lockRemainingMs(session, nowMs) : 0;
  const spoken = useTimeAnnouncements(timing.endMono, playing);

  // Refs only: the tap handler is memoized for the graph, and must never see
  // a stale phase.
  const accepting = () => phaseRef.current === 'ready' && !overRef.current
    && performance.now() >= timing.startMono && performance.now() < timing.endMono;
  const act = (record) => {
    const current = sessionRef.current;
    if (!current || !accepting()) return;
    const at = performance.now();
    const outcome = record(current, { nowMs: at, elapsedMs: at - timing.startMono, attemptId: newAttemptId() });
    if (outcome.session !== current) commit(outcome.session);
    if (outcome.attempt) scheduleFlush();
  };
  const onTap = useCallback(({ x, y, pointer, tolerance, end = null }) => {
    act((current, context) => {
      const tapped = currentQuestion(current);
      // An inequality's number line: a number drops a dot; one of the line's
      // own end arrows turns "keeps going" that way on or off.
      if (isInequalityQuestion(tapped)) {
        return end ? toggleAxisArrow(current, end, context) : recordAxisTap(current, { ...context, x, y });
      }
      // A domain, a range or an interval, marked on the graph itself: an
      // arrow for "keeps going", a point or an asymptote for a number
      // (rushGraphModel.setTapAt). This device only, until ✓ Check.
      if (isNumberLineQuestion(tapped)) {
        return recordSetTap(current, { ...context, hit: setTapAt({ question: tapped, drawing: graphDrawing(tapped), x, y, tolerance }) });
      }
      return recordTap(current, { ...context, x, y, pointer, tolerance });
    });
    // `act` reads only refs and stable callbacks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commit, scheduleFlush]);
  const onDoesNotExist = () => act(recordDoesNotExist);
  const onOffScreen = () => act(recordOffScreen);
  const onInfinitelyMany = () => act(recordInfinitelyMany);
  const onCannotDetermine = () => act(recordCannotDetermine);
  // A system's button for each press: "No Solution" is the "Does Not Exist" press.
  const pressHandlers = {
    [RUSH_ATTEMPT_KIND.DOES_NOT_EXIST]: onDoesNotExist,
    [RUSH_ATTEMPT_KIND.INFINITELY_MANY]: onInfinitelyMany,
    [RUSH_ATTEMPT_KIND.CANNOT_DETERMINE]: onCannotDetermine,
  };
  const onSkip = () => act(recordSkip);
  const onCheck = () => act(recordCheck);
  // A game with off-screen features offers "Off screen" on every graph, so
  // the button being there never says anything about the graph on screen.
  const offScreenGame = room.graphFeatureRush?.config?.offScreen === true;

  // Focus the graph when play begins, so a keyboard is ready at once.
  const frameRef = useRef(null);
  useEffect(() => {
    if (playing) frameRef.current?.querySelector('svg')?.focus({ preventScroll: true });
  }, [playing]);

  const feedback = session?.feedback || null;
  const onFeedbackRef = useRef(onFeedback);
  onFeedbackRef.current = onFeedback;
  useEffect(() => {
    if (feedback) onFeedbackRef.current?.(feedback.kind);
  }, [feedback?.seq]); // eslint-disable-line react-hooks/exhaustive-deps
  const feedbackQuestion = feedback ? session.questions[feedback.questionIndex] : null;
  // A message belongs to its graph: it shows through that graph's flash or
  // skip pause, and clears when the next graph appears.
  const message = feedback && (feedback.questionIndex === session.cursor || session.transition)
    ? feedbackMessage(feedback, feedbackQuestion)
    : '';
  const completed = session?.counts.completed ?? 0;
  // The round's points: each item worth the taps its answer takes.
  const points = session?.counts.points ?? 0;
  const transition = session?.transition || null;
  // A DOMAIN, A RANGE OR AN INEQUALITY: the set as drawn, its notation as it
  // is drawn, and — as the item moves on after the third miss — the answer.
  const setQuestion = isNumberLineQuestion(question);
  const inequalityItem = isInequalityQuestion(question);
  const studentDrawing = session?.drawing;
  const axisSet = useMemo(() => (setQuestion && !inequalityItem && studentDrawing ? axisSetDrawing(question, studentDrawing) : null), [setQuestion, inequalityItem, question, studentDrawing]);
  const revealing = setQuestion && transition?.kind === RUSH_FEEDBACK.AUTO_SKIPPED && transition.questionIndex === question?.questionIndex;
  // The answer as a drawing (an empty line for "no solution"): on a number
  // line as it is; on a graph, on its axis.
  const revealDrawing = useMemo(() => (revealing ? answerDrawing(question) : null), [revealing, question]);
  const revealSet = useMemo(() => (revealDrawing && !inequalityItem ? axisSetDrawing(question, revealDrawing) : null), [revealDrawing, inequalityItem, question]);
  const notation = setQuestion ? lineNotation(question, studentDrawing, { revealing }) : null;
  const queued = session?.queue.length || 0;
  const buttonsDisabled = !playing || input !== RUSH_INPUT.READY;
  // The room the feedback line keeps: what this round can say, never what
  // this graph will (rushSession.feedbackReserve).
  const roundFeatures = (room.graphFeatureRush?.config?.features || []).join(' ');
  const feedbackRoom = useMemo(
    () => feedbackReserve({ features: roundFeatures ? roundFeatures.split(' ') : [], offScreen: offScreenGame, inequality: inequalityGame, systems: systemsConfig }),
    [roundFeatures, offScreenGame, inequalityGame, systemsConfig],
  );
  // The kinds of item this round deals and the widest it can ask, from its
  // settings: the prompt, the hint and the notation keep the room of every
  // one of them, so neither the next item nor the next kind moves the graph
  // (rushSession.rushRoundKinds, promptReserve).
  const inequalityKinds = (room.inequalityRush?.config?.itemTypes || []).join(' ');
  const inequalityDifficulty = room.inequalityRush?.config?.difficulty || '';
  const roundKinds = useMemo(
    () => rushRoundKinds({ features: roundFeatures ? roundFeatures.split(' ') : [], offScreen: offScreenGame, inequality: inequalityGame, systems: systemsConfig }),
    [roundFeatures, offScreenGame, inequalityGame, systemsConfig],
  );
  const promptRoom = useMemo(() => {
    if (systemsConfig) return promptReserve({ systems: systemsConfig });
    return promptReserve(inequalityGame
      ? { inequality: { itemTypes: inequalityKinds ? inequalityKinds.split(' ') : [], difficulty: inequalityDifficulty } }
      : { features: roundFeatures ? roundFeatures.split(' ') : [] });
  }, [systemsConfig, inequalityGame, inequalityKinds, inequalityDifficulty, roundFeatures]);
  const hintRoom = useMemo(() => [...new Set(roundKinds.map((kind) => rushHint(kind, systemButtons)))], [roundKinds, systemButtons]);
  const roundSets = roundKinds.filter((kind) => kind.set);
  const notationAxes = [...new Set(roundSets.map((kind) => (kind.vertical ? 'y' : 'x')))];
  // What the hint and the controls show: the item's kind from GO; before it,
  // the round's own (a point to tap where it deals one), never the first
  // item's, which the countdown would give away.
  const shownKind = started && question
    ? rushItemKind(question, { offScreen: offScreenGame })
    : roundKinds.find((kind) => !kind.set) || roundKinds[0] || rushItemKind(null, { offScreen: offScreenGame });

  const completedWords = `${completed} ${completed === 1 ? noun.one : noun.many} completed`;
  let overlay = null;
  if (phase === 'loading') overlay = <><strong>Loading…</strong><span>{connection === 'retrying' ? 'Reconnecting to the round…' : `Getting your ${noun.many} ready.`}</span></>;
  else if (phase === 'closed' || roundClosed) overlay = <><strong>Round over</strong><span>Waiting for the results…</span></>;
  else if (!started) {
    let ready = 'Tap each feature you are asked for, or use the arrow keys and Enter.';
    if (inequalityGame) ready = 'Graph each inequality on the number line.';
    if (systemsGame) ready = 'Two lines on every graph: tap what you are asked for, or use the arrow keys and Enter.';
    overlay = <><RushCountdownNumber startMono={timing.startMono} /><strong>Get ready</strong><span>{ready}</span></>;
  }
  else if (over) {
    overlay = practice
      ? (
        <>
          <strong>Time!</strong>
          <span>{completedWords} in practice.</span>
          {typeof onPracticeAgain === 'function' && <button type="button" className="mm-rush-skip" style={{ marginTop: 8 }} onClick={onPracticeAgain}>Play again</button>}
        </>
      )
      : <><strong>Time!</strong><span>{completedWords}. {queued ? 'Saving your last answers…' : 'Waiting for the results…'}</span></>;
  } else if (input === RUSH_INPUT.EXHAUSTED) overlay = <><strong>All done!</strong><span>You finished every {noun.one} in this round.</span></>;
  else if (!question) overlay = <><strong>Loading…</strong><span>Getting your next {noun.one}.</span></>;

  const promptHint = rushHint(shownKind, systemButtons);
  // A system's row of buttons for one kind of item (rushSession.SYSTEM_*_KIND):
  // live, or — `live` false — the same row drawn unseen, keeping its room. The
  // unseen row is buttons too (disabled, out of the tab order, in a hidden
  // cell), so its words wrap exactly as the live row's do: a button's own
  // font is not the page's, and a row of spans wrapped "Can't Be Determined"
  // onto a third line, and the graph moved 15 px between kinds of item.
  const systemButtonRow = (kind, live) => {
    const press = (className, onClick, extra = {}) => (live
      ? { type: 'button', className, disabled: buttonsDisabled, onClick, ...extra }
      : { type: 'button', className, disabled: true, tabIndex: -1 });
    const presses = kind.solution ? systemButtons : [{ press: RUSH_ATTEMPT_KIND.DOES_NOT_EXIST, label: 'Does Not Exist' }];
    return (
      <div
        key={kind.solution ? 'solution' : 'intercepts'}
        className={live ? 'mm-rush-buttons' : 'mm-rush-buttons mm-rush-buttons-held'}
        data-system="1"
        data-presses={String(presses.length)}
        style={{ '--mm-rush-presses': Math.max(1, presses.length) }}
        {...(live ? {} : { 'aria-hidden': 'true' })}
      >
        {presses.map((button) => (
          <button key={button.press} data-press={button.press} {...press('mm-rush-dne', pressHandlers[button.press], button.ariaLabel ? { 'aria-label': button.ariaLabel } : {})}>{button.label}</button>
        ))}
        <button {...press('mm-rush-skip', onSkip)}>Skip</button>
      </div>
    );
  };
  // A system item: its graph's words, and — as it moves on after its last
  // allowed miss — its answer marked on it (every target, found).
  const systemItem = isSystemQuestion(question);
  const revealingSystem = (systemItem || (globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ && question?.guessRule && !setQuestion)) && transition?.kind === RUSH_FEEDBACK.AUTO_SKIPPED && transition.questionIndex === question?.questionIndex;
  const shownFound = revealingSystem ? (question.targets || []).map((target) => String(target.id)) : session?.found;
  let graphLabel = `${question?.prompt}. Tap the graph, or use the arrow keys and Enter.`;
  if (setQuestion) graphLabel = `${question.prompt}. Tap the graph's arrows and points; or use Page Up and Page Down to step through them, and Enter.`;
  if (systemItem) graphLabel = `${question.prompt}. Two lines: line 1 solid, line 2 dashed. Tap the graph, or use the arrow keys and Enter.`;

  return (
    <div className="mm-rush-shell" role="region" aria-label={practice ? `${noun.game} practice` : `${noun.game}, round ${roundIndex + 1}`}>
      <style>{RUSH_CSS}</style>
      <header className="mm-rush-bar">
        {alias && <span className="mm-rush-chip">{alias}</span>}
        {/* The round and its counts: in the bar's row, and on a phone the round over the counts. */}
        <span className="mm-rush-tally">
          <span className="mm-rush-round">{practice ? 'Practice' : `Round ${roundIndex + 1} of ${roundCount}`}</span>
          {/* The round's points, and items completed: each pops once as it goes up (keyed to it),
              in a slot that holds its largest count (an invisible reserve), so a count that grows
              never moves the bar: four digits of points, three of items (a round's pool is 150). */}
          <span className="mm-rush-counts">
            <span className="mm-rush-points"><span key={points} className={points > 0 ? 'mm-gp-bump' : undefined} aria-hidden="true">★ {points}</span><span className="mm-rush-reserve" aria-hidden="true">★ 0000</span><span style={SR_ONLY_STYLE}>{`${points} ${points === 1 ? 'point' : 'points'}`}</span></span>
            <span className="mm-rush-done"><span key={completed} className={completed > 0 ? 'mm-gp-bump' : undefined} aria-hidden="true">✓ {completed}</span><span className="mm-rush-reserve" aria-hidden="true">✓ 000</span><span style={SR_ONLY_STYLE}>{`${completed} ${noun.many} completed`}</span></span>
          </span>
        </span>
        {connection === 'retrying' && <span className="mm-rush-sync" role="status">Reconnecting… your answers are saved</span>}
        <RushClock startMono={timing.startMono} endMono={timing.endMono} />
        {typeof onExit === 'function' && <button type="button" className="mm-rush-exit" onClick={onExit}>{exitLabel}</button>}
      </header>
      <div className="mm-rush-stage">
        <section className="mm-rush-prompt" aria-live="polite">
          {practice && <div className="mm-rush-banner" style={{ marginBottom: 6 }}>Practice — nothing is recorded.</div>}
          {/* What is asked and, invisible in its cell, the widest the round can ask: its room. */}
          <div className="mm-rush-hold">
            <h2>{playing && question ? promptWords(question) : noun.game}</h2>
            {promptRoom.map((ask) => <div key={ask.prompt} className="mm-rush-ask-held" aria-hidden="true">{promptWords(ask)}</div>)}
          </div>
          {/* The hint and, the same way, every kind's the round deals. */}
          <div className="mm-rush-hold">
            <p className="mm-rush-hint">{promptHint}</p>
            {hintRoom.map((words) => <p key={words} className="mm-rush-hint mm-rush-hint-held" aria-hidden="true">{words}</p>)}
          </div>
          {/* A system's key, the same on every graph of the game: which line is which. The graph's
              own name says it to a screen reader. */}
          {systemsGame && (
            <p className="mm-rush-legend" aria-hidden="true">
              <span>
                <svg width="34" height="14" viewBox="0 0 34 14" data-mm-plane-key=""><line x1="2" y1="7" x2="32" y2="7" stroke="var(--mm-rush-line1)" strokeWidth="7" /></svg>
                Line 1
              </span>
              <span>
                <svg width="34" height="14" viewBox="0 0 34 14" data-mm-plane-key=""><line x1="2" y1="7" x2="32" y2="7" stroke="var(--mm-rush-line2)" strokeWidth="3" strokeDasharray="8 5" /></svg>
                Line 2
              </span>
            </p>
          )}
        </section>
        <section className="mm-rush-graph-area" ref={graphAreaRef} data-line={inequalityGame ? '1' : '0'}>
          {frame.width > 0 && frame.height > 0 && (
            <div
              ref={frameRef}
              className="mm-rush-graph-frame"
              data-question-index={question && started ? question.questionIndex : ''}
              data-paused={playing && input === RUSH_INPUT.LOCKED ? '1' : '0'}
              style={{ width: frame.width, height: frame.height }}
            >
              {question && inequalityItem && started && phase === 'ready' ? (
                <div className={question.questionIndex % 2 ? 'mm-rush-in-a' : 'mm-rush-in-b'} style={{ width: frame.width, height: frame.height }}>
                  <InequalityNumberLine
                    question={question}
                    drawing={studentDrawing}
                    reveal={revealDrawing}
                    width={frame.width}
                    height={frame.height}
                    paused={input === RUSH_INPUT.LOCKED || over}
                    onTap={onTap}
                    label={`${question.prompt}. Tap the number line, or its end arrows for "keeps going"; or use the arrow keys and Enter.`}
                  />
                </div>
              ) : question && drawing && started && phase === 'ready' ? (
                <div className={question.questionIndex % 2 ? 'mm-rush-in-a' : 'mm-rush-in-b'} style={{ width: side, height: side }}>
                  <GraphFeatureRushGraph
                    question={question}
                    drawing={drawing}
                    side={side}
                    found={shownFound}
                    feedback={feedback}
                    paused={input === RUSH_INPUT.LOCKED || over}
                    onTap={onTap}
                    label={graphLabel}
                    axisSet={axisSet}
                    revealSet={revealSet}
                    picks={setQuestion ? session.arrowPicks : null}
                  />
                </div>
              ) : <div style={{ width: frame.width, height: frame.height, borderRadius: 12, background: 'var(--mm-graph-bg)' }} />}
              {transition?.kind === RUSH_FEEDBACK.COMPLETE && <div key={transition.questionIndex} className="mm-rush-flash" aria-hidden="true" />}
              {/* A gold +N rises off a finished item (its points), inside the flash's own time. */}
              {transition?.kind === RUSH_FEEDBACK.COMPLETE && <span key={`plus-${transition.questionIndex}`} className="mm-gp-plus" aria-hidden="true">+{feedback?.kind === RUSH_FEEDBACK.COMPLETE && feedback.questionIndex === transition.questionIndex ? (feedback.points ?? 1) : 1}</span>}
              {overlay && <div className="mm-rush-overlay">{overlay}</div>}
              {/* Mounted once, at the start; faded out and hidden after (CSS). */}
              {started && sawCountdown && (
                <div className="mm-gp-go-flash" aria-hidden="true"><StartLights go /><span className="mm-gp-go">GO!</span></div>
              )}
            </div>
          )}
        </section>
        <section className="mm-rush-controls">
          {/* The line and, invisible in its cell, the longest things the round can say: its room. */}
          <div className="mm-rush-hold">
            <div className="mm-rush-feedback" data-kind={feedback?.kind || ''} aria-live="polite">{playing ? message : ''}</div>
            {feedbackRoom.map((words) => <div key={words} className="mm-rush-feedback-held" aria-hidden="true">{words}</div>)}
          </div>
          {/* The cooldown's place, kept between pauses. */}
          <div className="mm-rush-cooldown-slot">
            {input === RUSH_INPUT.LOCKED && playing && (
              <div className="mm-rush-cooldown" role="status" aria-label="Short pause after misses">
                <span key={session.lockedUntil} style={{ animationDuration: `${lockMs}ms` }} />
              </div>
            )}
          </div>
          {roundSets.length > 0 && (
            // The set as it is drawn; while the answer is shown, the answer.
            // Its room, on every item of a round that deals sets: its prompt
            // and its widest set on each axis the round marks, invisible in
            // its cell (a point's item shows only the room).
            <div className="mm-rush-hold">
              {shownKind.set && (
                <div className="mm-rush-notation" data-empty={notation ? '0' : '1'} aria-live="polite">
                  {notation
                    ? notation.map((form, index) => (
                      <span key={form}>
                        {index > 0 && <><span className="mm-rush-notation-sep" aria-hidden="true"> · </span><span className="mm-rush-visually-hidden">, </span></>}
                        {form}
                      </span>
                    ))
                    : notationPrompt(shownKind.inequality)}
                </div>
              )}
              <div className="mm-rush-notation-held" data-empty="1" aria-hidden="true">{notationPrompt(inequalityGame)}</div>
              {notationAxes.map((axis) => (
                <div key={axis} className="mm-rush-notation-held" data-empty="0" aria-hidden="true">
                  {widestNotation({ axis }).map((form, index) => <span key={form}>{index > 0 && <span className="mm-rush-notation-sep"> · </span>}{form}</span>)}
                </div>
              ))}
            </div>
          )}
          {shownKind.set ? (
            // "Keeps going" is tapped on the graph's own arrows (or the number
            // line's): no arrow buttons here. A set that can be empty offers its
            // "none" button (rushItemKind's canBeEmpty): an inequality's "No
            // Solution", an interval's "Does Not Exist" (a line that only rises
            // has no decreasing interval). On every such item, so it never
            // gives anything away.
            <div className="mm-rush-buttons" data-set="1" data-inequality={shownKind.inequality ? '1' : '0'} data-dne={shownKind.canBeEmpty ? '1' : '0'}>
              <button type="button" className="mm-rush-check" disabled={buttonsDisabled || !drawingReady(session)} onClick={onCheck}>✓ Check</button>
              {shownKind.inequality && (
                <button type="button" className="mm-rush-dne" disabled={buttonsDisabled} onClick={onDoesNotExist} aria-label="No solution: no number makes it true">No Solution</button>
              )}
              {shownKind.canBeEmpty && !shownKind.inequality && (
                <button type="button" className="mm-rush-dne" disabled={buttonsDisabled} onClick={onDoesNotExist}>Does Not Exist</button>
              )}
              <button type="button" className="mm-rush-skip" disabled={buttonsDisabled} onClick={onSkip}>Skip</button>
            </div>
          ) : shownKind.system ? (
            // A SYSTEM: the row its kind of item offers — on an intercept
            // question "Does Not Exist" and Skip; on a solution question the
            // game's own buttons and Skip, on every solution question of the
            // game, so a button never says anything about the graph — with
            // the round's other kind's row unseen in the same cell, so the
            // controls never change height from one item to the next.
            <div className="mm-rush-hold">
              {systemButtonRow(shownKind, true)}
              {roundKinds.filter((kind) => kind.system && kind.solution !== shownKind.solution).map((kind) => systemButtonRow(kind, false))}
            </div>
          ) : (
            <div className="mm-rush-buttons" data-off-screen={offScreenGame ? '1' : '0'}>
              <button type="button" className="mm-rush-dne" disabled={buttonsDisabled} onClick={onDoesNotExist}>Does Not Exist</button>
              {offScreenGame && (
                <button type="button" className="mm-rush-off" disabled={buttonsDisabled} onClick={onOffScreen} aria-label="Off screen: it exists, past the edge of the graph">Off Screen</button>
              )}
              <button type="button" className="mm-rush-skip" disabled={buttonsDisabled} onClick={onSkip}>Skip</button>
            </div>
          )}
          {alert && <div role="alert" className="mm-rush-alert">{alert}</div>}
          <div aria-live="polite" className="mm-rush-visually-hidden">{spoken}</div>
        </section>
      </div>
    </div>
  );
}
