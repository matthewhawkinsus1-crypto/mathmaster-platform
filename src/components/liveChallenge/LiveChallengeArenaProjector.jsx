import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../common/MathText.jsx';
import { useModalDialog } from '../../ui/Dialog.jsx';
import { RushRaceBoard, rushBadges, rushSettingsLine } from './GraphFeatureRushHost.jsx';
import { lineSettingsLine } from './LineGraphHost.jsx';
import RevealedLine from './RevealedLine.jsx';
import RoundQuestionMaterial from './RoundQuestionMaterial.jsx';
import {
  ChallengeClockText,
  ChallengeCountdown,
  ChallengeShellStyles,
  Confetti,
  RoundResultsTable,
  StandingsBoard,
  useLowTime,
} from './ChallengeShellParts.jsx';
import { LINE_GRAPH_FORMAT, lineGraphFormatOfMode } from '../../../functions/shared/lineGraphRules.mjs';
import { rushPlayingCount, rushRaceRows } from '../../platform/liveChallenge/rushStandingsModel.js';
import { CHALLENGE_STAGE, HOST_COMMAND, QUESTION_SET_GAME, formatChallengeClock, isRushGame, questionSetGameOf, roomRunsQuestionSets, rushGameWords } from '../../platform/liveChallenge/challengeShellModel.js';
import { useChallengeClock } from '../../platform/liveChallenge/challengeHooks.js';
import { amountText, rewardSummaryLines, scorePresentation, standingsRows } from '../../platform/liveChallenge/challengeStandingsModel.js';
import {
  STILL_FINISHING_HOST_HINT,
  STILL_FINISHING_MESSAGE,
  finalBoardRows,
  fitStackedStep,
  podiumRecognitionRows,
  projectorDifficultyLabel,
  projectorFamilyLabel,
  projectorGameLabel,
  projectorShowsClosingThreshold,
  projectorShowsSolution,
  publicStandingsRows,
  roundStillFinishing,
  rushRaceRanked,
  stackedResultsPlan,
} from '../../platform/liveChallenge/liveChallengeProjectorModel.js';
import { solverRaceRoundCourseSuffix } from '../../../functions/shared/solverRaceCourse.mjs';
import { SOLUTION_STATE, answerSummaryLabel, projectorSteps, solutionStateMessage, solutionTitle } from '../../platform/liveChallenge/challengeSolutionModel.js';

/*
 * THE PROJECTOR: THE GAME AS THE WHOLE CLASS SEES IT.
 *
 * Built to be read from the back of a classroom on a 1366×768 projector with
 * nothing scrolling during a round: the stage fills the screen, the clock is
 * the biggest thing on it, and standings show the top of the class plus how
 * many more are playing — never the bottom of the class by name.
 *
 * NOBODY IS EVER PUBLICLY LAST. Every list here — the live board, the race,
 * a round's table, the standings after it, the podium and the rows under it —
 * is what liveChallengeProjectorModel.publicStandingsRows decides: the top few
 * (PUBLIC_TOP_COUNT) at most, never a place tied with the class's last, never
 * exactly one player left unnamed; then "and N more players · everyone sees
 * their own place on their device". A teacher may opt the room into full
 * standings (room.standingsDisplay).
 *
 * NOTHING HERE SAYS WHO HAS AN ACCOMMODATION, OR THAT ANYONE DOES. The host
 * strip is inside the projected element, so while a round waits for a student
 * with extended time every word on screen is neutral ("Waiting for the last
 * answers"); the reason is on the teacher's own console only.
 *
 * WHAT IT NEVER SHOWS. A correct answer, a graph, a target, a coordinate, a
 * student's own response, or a real name the teacher did not choose to show
 * (it receives the anonymous game aliases only). Classic rounds show the
 * shared question — everyone is answering it — and only from GO.
 *
 * THE WORKED SOLUTION arrives as a prop (`solution`, `solutionState`): the
 * console reads it once the server has published it, and this screen draws it
 * only on a closed round's results — never in a countdown or an open round.
 * For a Graph the Line round the class played together that solution is its
 * line, drawn, with the wrong answer most of the class gave (a count, never a
 * name). The projector stays presentation-only: no Firebase, no callables.
 *
 * Every view derives from the room's lifecycle (useChallengeClock):
 * lobby → countdown → round → Time! → results → … → final standings. The
 * host's controls sit in a strip at the bottom, inside the full-screen
 * element, so a teacher presenting full screen never has to leave it.
 */

const FAMILY_ACCENTS = Object.freeze({
  linearEquation: '#5ee7ff',
  literalEquation: '#8df7c9',
  linearInequality: '#ffd166',
  absoluteValueEquation: '#c9a7ff',
  absoluteValueInequality: '#ff8fb1',
});

const arenaButton = {
  minHeight: 40,
  border: '1px solid rgba(255,255,255,.22)',
  borderRadius: 12,
  padding: '8px 14px',
  background: 'rgba(12,18,42,.72)',
  color: '#f7f9ff',
  fontWeight: 900,
  cursor: 'pointer',
};

const bigButton = {
  ...arenaButton,
  minHeight: 54,
  padding: '13px 30px',
  fontSize: 'clamp(calc(17 * var(--mm-px)), calc(1.6vw * var(--mm-text-scale, 1)), calc(22 * var(--mm-px)))',
  border: 0,
  background: 'linear-gradient(135deg, #536dfe, #8c52ff)',
  boxShadow: '0 0 28px rgba(112,104,255,.3)',
};

const glassPanel = {
  background: 'linear-gradient(145deg, rgba(18,28,62,.88), rgba(11,18,42,.9))',
  border: '1px solid rgba(163,185,255,.22)',
  boxShadow: '0 20px 50px rgba(0,0,0,.25), inset 0 1px rgba(255,255,255,.04)',
  borderRadius: 22,
  minHeight: 0,
  boxSizing: 'border-box',
};

const labelStyle = {
  fontSize: 'clamp(calc(12 * var(--mm-px)), calc(1.1vw * var(--mm-text-scale, 1)), calc(15 * var(--mm-px)))',
  fontWeight: 1000,
  letterSpacing: '.11em',
  textTransform: 'uppercase',
  color: '#9cb8ff',
};

const familyAccent = (room) => FAMILY_ACCENTS[room?.currentQuestion?.challengeFamily] || '#7aa8ff';

/** How many standings rows the screen has room for without scrolling. */
function useViewportRows() {
  const measure = () => {
    const height = typeof window === 'undefined' ? 900 : window.innerHeight;
    if (height >= 1000) return 10;
    if (height >= 860) return 8;
    if (height >= 700) return 6;
    // A small or zoomed projector (1366×768 at 150% is 911×512): fewer, still
    // full-size rows, with room left for "and N more".
    if (height >= 600) return 5;
    if (height >= 500) return 4;
    return 3;
  };
  const [rows, setRows] = useState(measure);
  useEffect(() => {
    const changed = () => setRows(measure());
    window.addEventListener('resize', changed);
    return () => window.removeEventListener('resize', changed);
  }, []);
  return rows;
}

/*
 * How many rows each of the two stacked results lists can show WHOLE (LC03:
 * they share the column beside a worked solution), and whether the round's
 * table is there at all. Both start at their ceilings, the most each list may
 * show, and after every render, while either panel's own content runs past
 * its bottom edge (a panel is overflow:hidden, so that is what would be cut
 * off, or what would eat its bottom padding), one list gives up a row:
 * fitStackedStep decides which, and the standings keep their top three
 * longest. A new ceiling or `resetKey` (another round), the stacking switched
 * on again, or a change in the column's size (a resize, a zoom) starts again
 * from the top, so a bigger screen shows more. Measured, not read off the
 * viewport: the first version of this was a table of screen heights, right in
 * one font and cut off in another. `enabled` off (the tables side by side,
 * where the screen's own row budget is used) returns the ceilings and
 * measures nothing.
 */
function useStackedRowsThatFit({ columnRef, roundRef, standingsRef }, { roundCeiling, standingsCeiling, standingsFirst, resetKey, enabled }) {
  const top = { round: roundCeiling, standings: standingsCeiling, roundShown: true };
  const [fitted, setFitted] = useState({ roundCeiling, standingsCeiling, resetKey, enabled, ...top });
  const current = fitted.roundCeiling === roundCeiling && fitted.standingsCeiling === standingsCeiling
    && fitted.resetKey === resetKey && fitted.enabled === enabled;
  const have = current
    ? { round: Math.min(fitted.round, roundCeiling), standings: Math.min(fitted.standings, standingsCeiling), roundShown: fitted.roundShown }
    : top;
  useLayoutEffect(() => {
    if (!enabled || !columnRef.current) return;
    const overflowOf = (panel) => (panel ? panel.scrollHeight - panel.clientHeight : 0);
    const next = fitStackedStep({
      ...have,
      overflowPx: Math.max(overflowOf(roundRef.current), overflowOf(standingsRef.current)),
      standingsCeiling,
      standingsFirst,
    });
    const moved = next.round !== have.round || next.standings !== have.standings || next.roundShown !== have.roundShown;
    if (moved || !current) setFitted({ roundCeiling, standingsCeiling, resetKey, enabled, ...next });
  });
  useLayoutEffect(() => {
    const column = columnRef.current;
    if (!enabled || !column || typeof ResizeObserver !== 'function') return undefined;
    // The first callback only reports the size it started with.
    let seen = false;
    const observer = new ResizeObserver(() => {
      if (!seen) { seen = true; return; }
      setFitted({ roundCeiling, standingsCeiling, resetKey, enabled, round: roundCeiling, standings: standingsCeiling, roundShown: true });
    });
    observer.observe(column);
    return () => observer.disconnect();
  }, [columnRef, roundCeiling, standingsCeiling, resetKey, enabled]);
  return enabled ? have : top;
}

/** One of the results moment's two tables: its label and heading, and its list drawn for the rows it has room for (`space`). */
function ResultsPanel({ kind, label, title, panelStyle, labelLook, headingStyle, panelRef, space, children }) {
  return (
    <section ref={panelRef} data-mm-results-panel={kind} style={panelStyle}>
      <div style={labelLook}>{label}</div>
      <div style={headingStyle}>{title}</div>
      {children(space)}
    </section>
  );
}

function ArenaBadge({ children, accent = '#7aa8ff' }) {
  if (!children) return null;
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      minHeight: 28,
      padding: '4px 12px',
      borderRadius: 999,
      border: `1px solid ${accent}66`,
      background: `${accent}18`,
      color: '#f7f9ff',
      fontSize: 'clamp(calc(12 * var(--mm-px)), calc(1.1vw * var(--mm-text-scale, 1)), calc(16 * var(--mm-px)))',
      fontWeight: 900,
      letterSpacing: '.035em',
      // A long skill name wraps on a phone: on one line it widened the panel past the screen.
      maxWidth: '100%',
      boxSizing: 'border-box',
    }}>
      {children}
    </span>
  );
}

function RoundProgress({ currentRound, roundCount, accent }) {
  const count = Math.max(1, Math.min(30, roundCount));
  return (
    // A picture of the rounds so far, so it is an image with its text alternative
    // (a label on a bare div is not read, AX18).
    <div role="img" aria-label={`Round ${currentRound} of ${roundCount}`} style={{ display: 'flex', gap: count > 16 ? 4 : 6, width: '100%' }}>
      {Array.from({ length: count }, (_, index) => {
        const round = index + 1;
        const complete = round < currentRound;
        const active = round === currentRound;
        return (
          <span
            key={round}
            title={`Round ${round}`}
            // Under a contrast theme the fills below are not drawn: src/theme/forcedColors.css draws each round
            // from this (done filled, the one being played ringed).
            data-mm-progress-step={complete ? 'done' : active ? 'current' : 'todo'}
            style={{
              height: active ? 9 : 6,
              flex: 1,
              minWidth: 4,
              borderRadius: 999,
              alignSelf: 'center',
              background: complete ? `linear-gradient(90deg, ${accent}, var(--mm-primary-soft))` : active ? 'var(--mm-surface)' : 'rgba(255,255,255,.14)',
              boxShadow: active ? `0 0 18px ${accent}` : 'none',
              opacity: complete ? 0.82 : 1,
              transition: 'height 160ms ease, background 160ms ease',
            }}
          />
        );
      })}
    </div>
  );
}

/** The round clock, as big as the screen allows. Time left; "Time!" at zero; elapsed in an open Pace Race. */
function ArenaClock({ room, clock, clockOffsetMs, finishing = false }) {
  const low = useLowTime(room, clockOffsetMs);
  const locked = clock.stage === CHALLENGE_STAGE.ROUND_LOCKED;
  const paceOpen = clock.openEnded;
  // Past the class's deadline while students with extended time finish: not a
  // frozen "Time!" (which would tell them to stop), never who, and never why.
  if (finishing) {
    return (
      <div className="mm-arena-timer" data-mm-arena-clock="stillFinishing" role="status" style={{
        padding: 'clamp(10px, 1.6vh, 18px) clamp(14px, 1.6vw, 24px)',
        textAlign: 'center',
        borderRadius: 18,
        background: 'rgba(95,145,255,.12)',
        border: '1px solid rgba(130,165,255,.36)',
      }}>
        <div style={{ ...labelStyle, color: '#a8c2ff' }}>Almost there</div>
        <div style={{ marginTop: 6, fontSize: 'clamp(calc(20 * var(--mm-px)), calc(3.4vh * var(--mm-text-scale, 1)), calc(32 * var(--mm-px)))', fontWeight: 1000, lineHeight: 1.2, color: '#fff' }}>{STILL_FINISHING_MESSAGE}</div>
      </div>
    );
  }
  const label = locked ? 'Time!' : paceOpen ? 'Elapsed' : room?.timingMode === 'pace' ? 'Round closes in' : 'Time left';
  return (
    <div className={low || locked ? 'mm-arena-timer mm-arena-timer-low' : 'mm-arena-timer'} data-mm-arena-clock={clock.stage} style={{
      padding: 'clamp(10px, 1.6vh, 18px) clamp(14px, 1.6vw, 24px)',
      textAlign: 'center',
      borderRadius: 18,
      background: low || locked ? 'rgba(255,87,120,.15)' : 'rgba(95,145,255,.12)',
      border: `1px solid ${low || locked ? 'rgba(255,105,135,.5)' : 'rgba(130,165,255,.36)'}`,
    }}>
      <div style={{ ...labelStyle, color: low || locked ? '#ff9bb0' : '#a8c2ff' }}>{label}</div>
      <div className="mm-arena-clock-digits" style={{ marginTop: 2, fontSize: 'clamp(calc(54 * var(--mm-px)), calc(11vh * var(--mm-text-scale, 1)), calc(120 * var(--mm-px)))', fontWeight: 1000, lineHeight: 1, letterSpacing: '-.04em', color: '#fff' }}>
        {locked ? '0:00' : <ChallengeClockText room={room} clockOffsetMs={clockOffsetMs} />}
      </div>
    </div>
  );
}

const PODIUM_RANKS = Object.freeze({
  1: { medal: '🥇', title: 'Champion', accent: '#ffd166' },
  2: { medal: '🥈', title: '2nd Place', accent: '#cbd5e1' },
  3: { medal: '🥉', title: '3rd Place', accent: '#d99562' },
});

function PodiumPlace({ row, place, height, revealDelay, presentation, rewards = null }) {
  // The step's height and position come from its place; the medal, title and
  // number come from the player's rank, which tied players share.
  const rank = Math.max(1, Math.min(3, Number(row.rank) || place));
  const { medal, accent } = PODIUM_RANKS[rank];
  const title = `${PODIUM_RANKS[rank].title}${row.tied ? ' · Tied' : ''}`;
  return (
    <div className="mm-arena-podium-place" data-mm-podium={place} style={{ animationDelay: `${revealDelay}ms`, alignSelf: 'end', minWidth: 0 }}>
      <div style={{
        padding: place === 1 ? '16px 14px 14px' : '12px 12px 11px',
        borderRadius: '20px 20px 10px 10px',
        textAlign: 'center',
        background: `linear-gradient(160deg, ${accent}28, rgba(255,255,255,.055))`,
        border: `1px solid ${accent}70`,
        boxShadow: place === 1 ? `0 0 38px ${accent}25` : '0 16px 30px rgba(0,0,0,.2)',
      }}>
        <div aria-hidden="true" style={{ fontSize: place === 1 ? 'clamp(calc(34 * var(--mm-px)), calc(5vh * var(--mm-text-scale, 1)), calc(46 * var(--mm-px)))' : 'clamp(calc(28 * var(--mm-px)), calc(4vh * var(--mm-text-scale, 1)), calc(36 * var(--mm-px)))', lineHeight: 1 }}>{medal}</div>
        <div style={{ ...labelStyle, marginTop: 6, color: accent }}>{title}</div>
        <div style={{ marginTop: 5, fontWeight: 1000, fontSize: place === 1 ? 'clamp(calc(22 * var(--mm-px)), calc(2.4vw * var(--mm-text-scale, 1)), calc(32 * var(--mm-px)))' : 'clamp(calc(18 * var(--mm-px)), calc(1.9vw * var(--mm-text-scale, 1)), calc(26 * var(--mm-px)))', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#fff' }}>{row.alias}</div>
        <div style={{ marginTop: 4, color: 'rgba(240,244,255,.8)', fontWeight: 800, fontSize: 'clamp(calc(14 * var(--mm-px)), calc(1.3vw * var(--mm-text-scale, 1)), calc(18 * var(--mm-px)))' }}>{amountText(row.score, presentation.total)}</div>
        {rewards && rewards.map((reward) => (
          <div key={reward.rewardCode} style={{ marginTop: 6, fontWeight: 900, color: '#ffd166', fontSize: 'clamp(calc(13 * var(--mm-px)), calc(1.2vw * var(--mm-text-scale, 1)), calc(16 * var(--mm-px)))' }}>
            {reward.rewardCode === 'practicePass' ? '🎟' : reward.rewardCode === 'badge' ? '🏅' : '⭐'} {reward.label}
          </div>
        ))}
      </div>
      <div style={{
        height,
        display: 'grid',
        placeItems: 'center',
        borderRadius: '0 0 18px 18px',
        background: `linear-gradient(180deg, ${accent}38, ${accent}12)`,
        border: `1px solid ${accent}55`,
        borderTop: 0,
        color: '#fff',
        fontSize: place === 1 ? 'clamp(calc(30 * var(--mm-px)), calc(4.5vh * var(--mm-text-scale, 1)), calc(40 * var(--mm-px)))' : 'clamp(calc(24 * var(--mm-px)), calc(3.5vh * var(--mm-text-scale, 1)), calc(30 * var(--mm-px)))',
        fontWeight: 1000,
        textShadow: '0 3px 12px rgba(0,0,0,.35)',
      }}>
        {rank}
      </div>
    </div>
  );
}

/*
 * How many standings rows fit WHOLE in the box `ref` points at (a box that
 * fills the space it is given), up to `wanted`, with room left for a one-line
 * note under them — and whether even the note fits (`room`). The viewport's
 * row budget cannot know how tall the podium above came out: at 1366×768 it
 * asked for five rows where three fit, and the last ones, with "Everyone sees
 * their own final place", were cut off; at 150% zoom nothing fits at all.
 */
const FINAL_NOTE_PX = 30;
const FINAL_PANEL_CHROME_PX = 34;
function useRowsThatFit(ref, wanted) {
  const [fit, setFit] = useState({ rows: wanted, room: true });
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    const measure = () => {
      const panel = box.firstElementChild;
      let chrome = FINAL_PANEL_CHROME_PX;
      if (panel) {
        const styles = window.getComputedStyle(panel);
        chrome = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth']
          .reduce((sum, key) => sum + (parseFloat(styles[key]) || 0), 0);
      }
      const row = panel?.querySelector('li');
      const rowHeight = (row ? row.getBoundingClientRect().height : 56) + 6;
      const space = box.clientHeight - chrome;
      const rows = Math.max(0, Math.min(wanted, Math.floor((space - FINAL_NOTE_PX + 6) / rowHeight)));
      const room = space >= FINAL_NOTE_PX;
      setFit((current) => (current.rows === rows && current.room === room ? current : { rows, room }));
    };
    measure();
    if (typeof ResizeObserver !== 'function') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [ref, wanted]);
  return { rows: Math.min(fit.rows, wanted), room: fit.room };
}

/*
 * Recognitions under the podium: growth, steadiness, comebacks and the class's
 * own effort, by game alias — "Most improved: Nova Panther 90". Positive and
 * public; a room without them (recognitions off, or finished before they
 * existed) shows nothing.
 */
function PodiumRecognitions({ room }) {
  const recognitions = podiumRecognitionRows(room);
  if (!recognitions.length) return null;
  return (
    <ul data-mm-recognitions={recognitions.length} aria-label="Recognitions" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'clamp(6px, 1vw, 10px)', maxWidth: 1100, width: '100%', justifySelf: 'center' }}>
      {recognitions.map((entry) => (
        <li key={entry.id} data-mm-recognition={entry.id} title={entry.detail || undefined} style={{
          padding: '7px 14px',
          borderRadius: 999,
          background: entry.classWide ? 'rgba(141,247,201,.14)' : 'rgba(255,209,102,.13)',
          border: `1px solid ${entry.classWide ? 'rgba(141,247,201,.45)' : 'rgba(255,209,102,.42)'}`,
          color: '#f7f9ff',
          fontWeight: 900,
          fontSize: 'clamp(calc(14 * var(--mm-px)), calc(1.45vw * var(--mm-text-scale, 1)), calc(20 * var(--mm-px)))',
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          <span aria-hidden="true">{entry.classWide ? '🤝' : '⭐'} </span>
          <span style={{ color: entry.classWide ? '#8df7c9' : '#ffd166' }}>{entry.label}</span>
          {entry.classWide ? ` — ${entry.who}` : `: ${entry.who}`}
        </li>
      ))}
    </ul>
  );
}

function FinalPodium({ room = null, leaderboard = [], presentation, rewardsByKey = null, rewardSummary = null, rows = 6 }) {
  // The podium and the rows under it are one public list (finalBoardRows):
  // never a place tied with the last, never one player left unnamed, so a
  // game of two projects no ranking and a game of three its winner only. Full
  // standings (the teacher's opt-in) fill the space as before.
  const board = finalBoardRows(room, leaderboard, rows);
  const remaining = board.rows;
  const podium = board.podium;
  const hasPodium = Boolean(podium.first);
  // Fewer than six players (or a tie) leave steps out, never to be guessed from an empty one: the title
  // names what is shown, the steps that are left stand in the middle, and with none the screen thanks
  // everyone instead of announcing a podium.
  const steps = [podium.first, podium.second, podium.third].filter(Boolean).length;
  const title = ['Great work, everyone!', 'Challenge Winner', 'Top Two', 'Final Podium'][steps];
  const boardRef = useRef(null);
  const fit = useRowsThatFit(boardRef, remaining.length);
  const shownBelow = fit.room ? remaining.slice(0, fit.rows) : [];
  const unseenCount = board.hiddenCount + (remaining.length - shownBelow.length);
  const someoneUnseen = unseenCount > 0;
  const lines = rewardSummaryLines(rewardSummary);
  const hasRecognitions = podiumRecognitionRows(room).length > 0;
  return (
    <div className="mm-arena-finish" style={{ display: 'grid', ...(hasPodium ? { gridTemplateRows: hasRecognitions ? 'auto auto auto minmax(0,1fr)' : 'auto auto minmax(0,1fr)' } : { alignContent: 'center' }), gap: hasPodium ? 'clamp(10px, 1.8vh, 20px)' : 'clamp(18px, 4vh, 40px)', minHeight: 0, height: '100%' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={labelStyle}>Challenge Complete</div>
        {/* Its own colour: the global h2 rule (index.css) would paint it dark on the arena. */}
        <h2 style={{ margin: '4px 0 0', fontSize: 'clamp(calc(32 * var(--mm-px)), calc(6vh * var(--mm-text-scale, 1)), calc(58 * var(--mm-px)))', lineHeight: 1, letterSpacing: '-.025em', color: '#f7f9ff', fontWeight: 1000 }}>{title}</h2>
        <div style={{ marginTop: 6, color: 'rgba(236,241,255,.72)', fontWeight: 800, fontSize: 'clamp(calc(14 * var(--mm-px)), calc(1.4vw * var(--mm-text-scale, 1)), calc(19 * var(--mm-px)))' }}>
          {hasPodium && (presentation.placementPoints ? 'Ranked by championship points.' : `Ranked by ${presentation.total.long}.`)}{lines.length ? ` Rewards: ${lines.join(' · ')}.` : ''}
          {/* No room under the podium (a small or zoomed projector): the note moves up here. */}
          {hasPodium && !fit.room && someoneUnseen && <span data-mm-final-more="header"> Everyone sees their own final place on their device.</span>}
        </div>
      </div>
      {hasPodium ? (
        <div style={{ maxWidth: [0, 400, 660, 940][steps], width: '100%', margin: '0 auto', display: 'grid', gridTemplateColumns: ['', 'minmax(0,1fr)', 'minmax(0,1fr) minmax(0,1.12fr)', 'minmax(0,1fr) minmax(0,1.12fr) minmax(0,1fr)'][steps], gap: 14, alignItems: 'end' }}>
          {podium.second && <PodiumPlace row={podium.second} place={2} height="clamp(44px, 8vh, 72px)" revealDelay={80} presentation={presentation} rewards={rewardsByKey?.get(podium.second.playerKey) || null} />}
          <PodiumPlace row={podium.first} place={1} height="clamp(70px, 12vh, 112px)" revealDelay={620} presentation={presentation} rewards={rewardsByKey?.get(podium.first?.playerKey) || null} />
          {podium.third && <PodiumPlace row={podium.third} place={3} height="clamp(32px, 6vh, 52px)" revealDelay={350} presentation={presentation} rewards={rewardsByKey?.get(podium.third.playerKey) || null} />}
        </div>
      ) : (
        // No place may be projected (two players, or everyone tied): no ranking at all.
        <section data-mm-podium-none={board.totalCount} style={{ ...glassPanel, padding: 'clamp(14px, 2.4vh, 26px)', maxWidth: 860, width: '100%', margin: '0 auto', textAlign: 'center', color: '#f7f9ff', fontWeight: 900, lineHeight: 1.35, fontSize: 'clamp(calc(20 * var(--mm-px)), calc(2.8vw * var(--mm-text-scale, 1)), calc(38 * var(--mm-px)))' }}>
          {board.totalCount === 1 ? '1 player finished.' : `${board.totalCount} players finished.`} Everyone sees their own final place on their device.
        </section>
      )}
      <PodiumRecognitions room={room} />
      {hasPodium && (remaining.length > 0 || someoneUnseen) && (
        <div ref={boardRef} style={{ minHeight: 0, overflow: 'hidden', display: 'grid', alignContent: 'start' }}>
          {fit.room && (
            <section data-mm-final-board={shownBelow.length} style={{ ...glassPanel, padding: 'clamp(10px, 1.6vh, 16px)', maxWidth: 860, width: '100%', margin: '0 auto', overflow: 'hidden', boxSizing: 'border-box' }}>
              {shownBelow.length > 0 && (
                <StandingsBoard rows={standingsRows(shownBelow)} presentation={presentation} look="projector" limit={shownBelow.length} showMovement={false} rewardsByKey={rewardsByKey} label="Final standings" />
              )}
              {someoneUnseen && (
                <div data-mm-final-more="1" style={{ marginTop: shownBelow.length ? 6 : 0, color: 'rgba(236,241,255,.7)', fontWeight: 800 }}>
                  {unseenCount === 1 ? 'And 1 more player.' : `And ${unseenCount} more players.`} Everyone sees their own final place on their device.
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function LobbyView({ room, leaderboard, joinedCount, busy, onStart }) {
  const eligible = Math.max(0, Number(room?.eligibleCount) || 0);
  const names = leaderboard.map((row) => ({ key: row.playerKey, alias: row.alias }));
  // Every name that fits; a big class shrinks the chips before it hides anyone.
  const shown = names.slice(0, 48);
  const dense = names.length > 24;
  const lines = rewardSummaryLines(room?.rewardSummary);
  return (
    <div className="mm-arena-lobby-grid" style={{ height: '100%', minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(min(100%, 320px),1.15fr)', gap: 'clamp(12px, 1.6vw, 22px)' }}>
      <section style={{ ...glassPanel, padding: 'clamp(18px, 3vw, 44px)', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="mm-arena-orb mm-arena-orb-a" />
        <div className="mm-arena-orb mm-arena-orb-b" />
        {/* Taller than the card at large text: these words scroll and Start Challenge stays under them. All in one, both
            ends were cut and the button could not be reached. A named stop, as the question's box is: the browser makes
            words that scroll a stop of its own, and the projector's Tab order skipped the button after one it did not
            know. */}
        <div role="region" aria-label="Arena Lobby" tabIndex={0} style={{ position: 'relative', zIndex: 1, minHeight: 0, overflowY: 'auto' }}>
          <div style={labelStyle}>Arena Lobby</div>
          <div data-mm-lobby-count={joinedCount} style={{ marginTop: 8, fontSize: 'clamp(calc(76 * var(--mm-px)), calc(17vh * var(--mm-text-scale, 1)), calc(150 * var(--mm-px)))', lineHeight: 0.85, fontWeight: 1000, letterSpacing: '-.06em' }}>{joinedCount}</div>
          <div style={{ marginTop: 10, fontSize: 'clamp(calc(20 * var(--mm-px)), calc(2.2vw * var(--mm-text-scale, 1)), calc(28 * var(--mm-px)))', fontWeight: 900 }}>{joinedCount === 1 ? 'student ready' : 'students ready'}</div>
          {eligible > 0 && <div style={{ marginTop: 4, color: 'rgba(236,241,255,.65)', fontWeight: 700 }}>{joinedCount} of {eligible} invited</div>}
          <div style={{ marginTop: 18, color: '#dbe6ff', fontWeight: 800, fontSize: 'clamp(calc(15 * var(--mm-px)), calc(1.5vw * var(--mm-text-scale, 1)), calc(20 * var(--mm-px)))', lineHeight: 1.4 }}>
            Open MathMaster and choose <strong>Live Challenge</strong> on your dashboard.
          </div>
          {lines.length > 0 && <div style={{ marginTop: 10, color: '#ffd166', fontWeight: 900, fontSize: 'clamp(calc(15 * var(--mm-px)), calc(1.5vw * var(--mm-text-scale, 1)), calc(20 * var(--mm-px)))' }}>🏆 {lines.join(' · ')}</div>}
          <div style={{ marginTop: 18, display: 'inline-flex', alignItems: 'center', gap: 9, padding: '10px 14px', borderRadius: 999, background: 'rgba(99,226,255,.1)', border: '1px solid rgba(99,226,255,.28)', color: '#c8f6ff', fontWeight: 900 }}>
            <span className="mm-arena-pulse" data-mm-status-dot="" /> Waiting for teacher to start
          </div>
        </div>
        {typeof onStart === 'function' && <div style={{ marginTop: 18, position: 'relative', zIndex: 1, flexShrink: 0 }}>
          <button type="button" disabled={joinedCount < 1 || busy === 'start'} onClick={onStart} style={{ ...bigButton, opacity: joinedCount < 1 || busy === 'start' ? 0.5 : 1 }}>
            {busy === 'start' ? 'Starting Challenge…' : 'Start Challenge'}
          </button>
        </div>}
      </section>

      <section style={{ ...glassPanel, padding: 'clamp(14px, 1.6vw, 22px)', overflow: 'hidden', display: 'grid', gridTemplateRows: 'auto minmax(0,1fr)', gap: 12 }}>
        <div style={labelStyle}>Contestants</div>
        {shown.length ? (
          <div style={{ display: 'flex', gap: dense ? 6 : 9, flexWrap: 'wrap', alignContent: 'flex-start', overflow: 'hidden' }}>
            {shown.map(({ key, alias }) => (
              <span key={key || alias} style={{ padding: dense ? '6px 10px' : '9px 13px', borderRadius: 999, background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.1)', fontWeight: 900, fontSize: dense ? 'clamp(calc(13 * var(--mm-px)), calc(1.2vw * var(--mm-text-scale, 1)), calc(16 * var(--mm-px)))' : 'clamp(calc(15 * var(--mm-px)), calc(1.5vw * var(--mm-text-scale, 1)), calc(20 * var(--mm-px)))' }}>
                {alias}
              </span>
            ))}
            {names.length > shown.length && <span style={{ padding: '6px 10px', color: 'rgba(236,241,255,.7)', fontWeight: 900 }}>+{names.length - shown.length} more</span>}
          </div>
        ) : <div style={{ color: 'rgba(236,241,255,.62)', fontSize: 'clamp(calc(15 * var(--mm-px)), calc(1.5vw * var(--mm-text-scale, 1)), calc(20 * var(--mm-px)))' }}>Players appear here as they join.</div>}
      </section>
    </div>
  );
}

// What the room is told while the countdown runs.
const countdownDetail = (room) => {
  const game = questionSetGameOf(room);
  if (isRushGame(game)) return rushGameWords(room).countdown;
  if (game === QUESTION_SET_GAME.LINE_GRAPH) {
    const together = lineGraphFormatOfMode(room?.challengeMode) === LINE_GRAPH_FORMAT.CLASSIC && room?.lineGraph?.config?.sameEquations === true;
    return together ? 'Everyone graphs the same line' : 'Everyone gets their own lines';
  }
  return 'Eyes on your own screen';
};

function CountdownView({ room, clock }) {
  return (
    <section style={{ ...glassPanel, height: '100%', display: 'grid', placeItems: 'center' }}>
      <ChallengeCountdown
        clock={clock}
        look="projector"
        title={clock.isReplay ? `Second Chance · Final round ${clock.replayNumber}` : `Round ${clock.roundNumber} of ${clock.roundCount}`}
        detail={countdownDetail(room)}
      />
    </section>
  );
}

/** A classic round: the shared question (from GO), the clock, who has locked in, the live board. */
function RunningView({ room, clock, clockOffsetMs, leaderboard, presentation, joinedCount, answeredCount, rows }) {
  const family = `${projectorFamilyLabel(room)}${solverRaceRoundCourseSuffix(room)}`;
  const difficulty = projectorDifficultyLabel(room);
  const accent = familyAccent(room);
  const locked = clock.stage === CHALLENGE_STAGE.ROUND_LOCKED;
  const finishing = roundStillFinishing({ room, locked, joinedCount, answeredCount });
  const liveRows = standingsRows(leaderboard);
  const liveBoard = publicStandingsRows(room, liveRows, { spaceForRows: rows });
  const prompt = String(room?.currentQuestion?.prompt || '');
  // A question with a table, a graph or steps under it is written at the long question's size, so both are on screen.
  const promptSize = prompt.length > 220 || room?.currentQuestion?.stimulus ? 'clamp(calc(20 * var(--mm-px)), calc(3vh * var(--mm-text-scale, 1)), calc(30 * var(--mm-px)))' : prompt.length > 120 ? 'clamp(calc(24 * var(--mm-px)), calc(3.8vh * var(--mm-text-scale, 1)), calc(38 * var(--mm-px)))' : 'clamp(calc(28 * var(--mm-px)), calc(5vh * var(--mm-text-scale, 1)), calc(48 * var(--mm-px)))';
  // A graph stands beside the words, where the screen has its height; under them only its top showed.
  const graphBeside = Boolean(room?.currentQuestion?.stimulus?.graph || room?.currentQuestion?.stimulus?.panels?.length);
  const answeredShare = joinedCount > 0 ? Math.min(100, Math.round((answeredCount / joinedCount) * 100)) : 0;
  return (
    <div className="mm-arena-running-grid" style={{ height: '100%', minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1.45fr) minmax(min(100%, 320px),.85fr)', gap: 'clamp(12px, 1.6vw, 20px)' }}>
      <section style={{ ...glassPanel, padding: 'clamp(16px, 2.4vw, 32px)', display: 'grid', gridTemplateRows: 'auto minmax(0,1fr) auto', gap: 'clamp(10px, 1.6vh, 18px)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
          <ArenaBadge accent={accent}>{clock.isReplay ? `FINAL ROUND ${clock.replayNumber}` : `Round ${clock.roundNumber} / ${clock.roundCount}`}</ArenaBadge>
          {clock.isReplay && <ArenaBadge accent="#ffd166">SECOND CHANCE</ArenaBadge>}
          <ArenaBadge accent={accent}>{family}</ArenaBadge>
          {difficulty && <ArenaBadge accent="#b79cff">{difficulty}</ArenaBadge>}
        </div>
        {/* A long question scrolls in this box, and on a phone the column around it scrolls, and neither held anything
            Tab could reach (TT27, fifth slice; axe scrollable-region-focusable on a phone): a named region the keyboard
            can reach and scroll from. */}
        <div role="region" aria-label="Question" tabIndex={0} style={{ minHeight: 0, overflow: 'auto', ...(graphBeside ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 16, alignItems: 'start' } : null) }}>
          <div>
          <div style={labelStyle}>{finishing ? 'Finishing up' : locked ? 'Time is up' : 'Solve now'}</div>
          <MathText
            as="div"
            style={{ marginTop: 10, whiteSpace: 'pre-wrap', fontSize: promptSize, lineHeight: 1.32, fontWeight: 900, color: '#fff' }}
          >
            {room?.currentQuestion?.prompt}
          </MathText>
          </div>
          <RoundQuestionMaterial question={room?.currentQuestion} projector />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 'clamp(calc(14 * var(--mm-px)), calc(1.4vw * var(--mm-text-scale, 1)), calc(19 * var(--mm-px)))', fontWeight: 900, color: 'rgba(236,241,255,.78)' }}>
            <span>Locked in</span><span data-mm-locked-in={answeredCount}>{answeredCount} / {joinedCount}</span>
          </div>
          {/* The bar's track and fill, named for a contrast theme, which draws neither (src/theme/forcedColors.css). */}
          <div data-mm-progress-track="" style={{ height: 12, marginTop: 7, background: 'rgba(255,255,255,.08)', borderRadius: 999, overflow: 'hidden' }}>
            <div data-mm-progress-fill="" style={{ width: `${answeredShare}%`, height: '100%', borderRadius: 999, background: `linear-gradient(90deg, ${accent}, var(--mm-primary-soft))`, transition: 'width 200ms ease' }} />
          </div>
          <div style={{ marginTop: 8, color: 'rgba(236,241,255,.6)', fontSize: 'clamp(calc(12 * var(--mm-px)), calc(1.1vw * var(--mm-text-scale, 1)), calc(15 * var(--mm-px)))', fontWeight: 800 }}>
            {finishing ? `${STILL_FINISHING_MESSAGE}.` : locked ? 'Collecting the last answers — results next.' : 'Scores update as answers lock.'}
          </div>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateRows: 'auto minmax(0,1fr)', gap: 'clamp(10px, 1.4vh, 16px)', minHeight: 0 }}>
        <ArenaClock room={room} clock={clock} clockOffsetMs={clockOffsetMs} finishing={finishing} />
        <div style={{ ...glassPanel, padding: 'clamp(10px, 1.4vw, 18px)', overflow: 'hidden' }}>
          <div style={{ ...labelStyle, marginBottom: 10 }}>{presentation.placementPoints ? 'Championship' : 'Live standings'}</div>
          <StandingsBoard board={liveBoard} presentation={presentation} look="projector" showMovement={false} label="Live standings" />
        </div>
      </section>
    </div>
  );
}

/*
 * GRAPH FEATURE RUSH ON THE PROJECTOR. Every student has their own graphs, so
 * the room sees the race — graphs completed this round — and never a graph or
 * an answer. An Inequality Graphing Rush room races the same way, in its own
 * words: inequalities, never one of them.
 */
function RushRunningView({ room, clock, clockOffsetMs, players, joinedCount, rows }) {
  const roundIndex = Number(room?.currentRound) || 0;
  const locked = clock.stage === CHALLENGE_STAGE.ROUND_LOCKED;
  const playing = rushPlayingCount(players, roundIndex);
  const graphs = rushRaceRows(players, roundIndex).reduce((sum, row) => sum + row.completed, 0);
  const words = rushGameWords(room);
  const features = rushBadges(room);
  // The race is ranked by graphs this round (equal counts share a place), so
  // the same rule keeps everyone tied at the bottom — at GO, everyone — off it.
  const raceBoard = publicStandingsRows(room, rushRaceRanked(rushRaceRows(players, roundIndex)), { spaceForRows: rows });
  const boardLimit = raceBoard.rows.length;
  const racersMore = raceBoard.moreText;
  return (
    <div className="mm-arena-running-grid" style={{ height: '100%', minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(min(100%, 320px),1fr)', gap: 'clamp(12px, 1.6vw, 20px)' }}>
      <section style={{ ...glassPanel, padding: 'clamp(16px, 2.4vw, 32px)', display: 'grid', gridTemplateRows: 'auto minmax(0,1fr) auto', gap: 14, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
          <ArenaBadge accent="#5ee7ff">{`Round ${clock.roundNumber} / ${clock.roundCount}`}</ArenaBadge>
          {features.map((feature) => <ArenaBadge key={feature} accent="#b79cff">{feature}</ArenaBadge>)}
        </div>
        <div style={{ alignSelf: 'center' }}>
          <div style={labelStyle}>{locked ? 'Time is up' : words.task}</div>
          <div style={{ marginTop: 10, fontSize: 'clamp(calc(28 * var(--mm-px)), calc(5vh * var(--mm-text-scale, 1)), calc(48 * var(--mm-px)))', lineHeight: 1.2, fontWeight: 900, color: '#f7f9ff' }}>
            {locked ? 'Saving the last answers — results next.' : words.go}
          </div>
          <div style={{ marginTop: 10, color: 'rgba(236,241,255,.68)', fontWeight: 800, fontSize: 'clamp(calc(14 * var(--mm-px)), calc(1.4vw * var(--mm-text-scale, 1)), calc(19 * var(--mm-px)))' }}>{rushSettingsLine(room)}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', color: 'rgba(236,241,255,.78)', fontWeight: 900, fontSize: 'clamp(calc(15 * var(--mm-px)), calc(1.5vw * var(--mm-text-scale, 1)), calc(20 * var(--mm-px)))' }}>
          <span>{playing} of {joinedCount} racing</span>
          <span>{graphs} {graphs === 1 ? words.one : words.many} completed</span>
        </div>
      </section>
      <section style={{ display: 'grid', gridTemplateRows: 'auto minmax(0,1fr)', gap: 'clamp(10px, 1.4vh, 16px)', minHeight: 0 }}>
        <ArenaClock room={room} clock={clock} clockOffsetMs={clockOffsetMs} />
        <div style={{ ...glassPanel, padding: 'clamp(10px, 1.4vw, 18px)', overflow: 'hidden' }}>
          <div style={{ ...labelStyle, marginBottom: 10 }}>Live race · points this round</div>
          {boardLimit > 0 && <RushRaceBoard players={players} roundIndex={roundIndex} limit={boardLimit} look="projector" label="Points this round" />}
          {/* RushRaceBoard lists only its rows; how many more are racing is said here. */}
          {racersMore && (
            <div data-mm-board-more="rush" style={{ marginTop: 6, paddingLeft: 4, color: 'rgba(236,241,255,.7)', fontWeight: 800, fontSize: 'clamp(calc(14 * var(--mm-px)), calc(1.4vw * var(--mm-text-scale, 1)), calc(20 * var(--mm-px)))' }}>{racersMore}</div>
          )}
        </div>
      </section>
    </div>
  );
}

/*
 * GRAPH THE LINE ON THE PROJECTOR. The room sees the race — lines right this
 * round, and in a Classic or Sprint round who has finished — and never an
 * equation or a line while the round is open: the room's public card carries
 * neither, and each student may have their own. The line the class graphed
 * together comes after the round closes (ProjectorSolution).
 */
const LINE_FORMAT_LABELS = Object.freeze({
  [LINE_GRAPH_FORMAT.CLASSIC]: 'Classic',
  [LINE_GRAPH_FORMAT.SPRINT]: 'Sprint',
  [LINE_GRAPH_FORMAT.RUSH]: 'Rush',
});

// What a Classic round asks, from the room's settings. The room's public card
// does not say whether THIS round is drawn or named, so a game with both says
// both: "Place two points" stood over a round answered by choosing an equation.
export const lineTaskWords = ({ itemTypes = [], nameStyle } = {}) => {
  const kinds = Array.isArray(itemTypes) ? itemTypes : [];
  if (!kinds.includes('name')) return 'Place two points — let go to check.';
  if (kinds.includes('graph')) return 'Draw it or name it, as your screen asks.';
  return nameStyle === 'build' ? 'Build its equation.' : 'Choose its equation.';
};

// `finishing`: past the class's buzzer while students with extended time
// finish their set (Classic, Sprint) — the room's neutral "still finishing",
// never who. Their lines after the buzzer never move the race board.
function LineRunningView({ room, clock, clockOffsetMs, players, joinedCount, rows, finishing = false }) {
  const roundIndex = Number(room?.currentRound) || 0;
  const locked = clock.stage === CHALLENGE_STAGE.ROUND_LOCKED;
  const format = lineGraphFormatOfMode(room?.challengeMode);
  const finishes = format !== LINE_GRAPH_FORMAT.RUSH;
  const race = rushRaceRows(players, roundIndex);
  const playing = rushPlayingCount(players, roundIndex);
  const finished = race.filter((row) => row.finished).length;
  const right = race.reduce((sum, row) => sum + row.completed, 0);
  const config = room?.lineGraph?.config || {};
  const together = format === LINE_GRAPH_FORMAT.CLASSIC && config.sameEquations === true;
  // Ranked by lines right this round; the public rule keeps everyone tied at
  // the bottom — at GO, everyone — off the board.
  const raceBoard = publicStandingsRows(room, rushRaceRanked(race), { spaceForRows: rows });
  let headline = 'Everyone has their own lines. Graph as many as you can!';
  if (locked) headline = 'Saving the last answers — results next.';
  else if (together) headline = `Everyone has the same line. ${lineTaskWords(config)}`;
  else if (format === LINE_GRAPH_FORMAT.SPRINT) headline = `Everyone works through ${config.sprintLength || 'their'} lines. Accuracy breaks ties.`;
  else if (format === LINE_GRAPH_FORMAT.CLASSIC) headline = `Everyone has their own line. ${lineTaskWords(config)}`;
  return (
    <div className="mm-arena-running-grid" data-mm-line-running={format || 'line'} style={{ height: '100%', minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(min(100%, 320px),1fr)', gap: 'clamp(12px, 1.6vw, 20px)' }}>
      <section style={{ ...glassPanel, padding: 'clamp(16px, 2.4vw, 32px)', display: 'grid', gridTemplateRows: 'auto minmax(0,1fr) auto', gap: 14, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
          <ArenaBadge accent="#5ee7ff">{`Round ${clock.roundNumber} / ${clock.roundCount}`}</ArenaBadge>
          {LINE_FORMAT_LABELS[format] && <ArenaBadge accent="#8df7c9">{LINE_FORMAT_LABELS[format]}</ArenaBadge>}
        </div>
        <div style={{ alignSelf: 'center' }}>
          <div style={labelStyle}>{locked ? 'Time is up' : 'Graph the line'}</div>
          <div style={{ marginTop: 10, fontSize: 'clamp(calc(28 * var(--mm-px)), calc(5vh * var(--mm-text-scale, 1)), calc(48 * var(--mm-px)))', lineHeight: 1.2, fontWeight: 900, color: '#f7f9ff' }}>{headline}</div>
          <div style={{ marginTop: 10, color: 'rgba(236,241,255,.68)', fontWeight: 800, fontSize: 'clamp(calc(14 * var(--mm-px)), calc(1.4vw * var(--mm-text-scale, 1)), calc(19 * var(--mm-px)))' }}>{lineSettingsLine(room)}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', color: 'rgba(236,241,255,.78)', fontWeight: 900, fontSize: 'clamp(calc(15 * var(--mm-px)), calc(1.5vw * var(--mm-text-scale, 1)), calc(20 * var(--mm-px)))' }}>
          <span>{playing} of {joinedCount} graphing</span>
          <span data-mm-line-progress={finishes ? 'finished' : 'right'}>{finishes ? `${finished} of ${joinedCount} finished` : `${right} ${right === 1 ? 'line' : 'lines'} right`}</span>
        </div>
      </section>
      <section style={{ display: 'grid', gridTemplateRows: 'auto minmax(0,1fr)', gap: 'clamp(10px, 1.4vh, 16px)', minHeight: 0 }}>
        <ArenaClock room={room} clock={clock} clockOffsetMs={clockOffsetMs} finishing={finishing} />
        <div style={{ ...glassPanel, padding: 'clamp(10px, 1.4vw, 18px)', overflow: 'hidden' }}>
          <div style={{ ...labelStyle, marginBottom: 10 }}>Live race · lines right this round</div>
          {raceBoard.rows.length > 0 && <RushRaceBoard players={players} roundIndex={roundIndex} limit={raceBoard.rows.length} look="projector" label="Lines right this round" points={false} />}
          {raceBoard.moreText && (
            <div data-mm-board-more="line" style={{ marginTop: 6, paddingLeft: 4, color: 'rgba(236,241,255,.7)', fontWeight: 800, fontSize: 'clamp(calc(14 * var(--mm-px)), calc(1.4vw * var(--mm-text-scale, 1)), calc(20 * var(--mm-px)))' }}>{raceBoard.moreText}</div>
          )}
        </div>
      </section>
    </div>
  );
}

// The revealed line's side on this screen: big enough to read from the back.
const revealGraphSize = () => (typeof window === 'undefined'
  ? 320
  : Math.max(220, Math.min(460, Math.round(window.innerHeight * 0.42))));

/*
 * THE WORKED SOLUTION, as the class reads it from the back of the room: the
 * question, the key idea, the steps and the answer, in MathText. Only ever
 * rendered by ResultsView (a closed round), from the console's prop. A Graph
 * the Line round the class played together shows its line, and the wrong
 * answer most of the class gave (LineRevealGraph: counts, never names).
 */
function ProjectorSolution({ solution, state }) {
  // A Graph Feature Rush round's document is a reading guide to the game's features, not a worked solution.
  const title = solutionTitle(solution);
  if (state !== SOLUTION_STATE.READY) {
    return (
      <section data-mm-projector-solution={state} style={{ ...glassPanel, padding: 'clamp(12px, 1.6vw, 20px)', display: 'grid', alignContent: 'center' }}>
        <div style={labelStyle}>{title}</div>
        <div style={{ marginTop: 6, color: '#dbe6ff', fontWeight: 800, fontSize: 'clamp(calc(17 * var(--mm-px)), calc(2.2vh * var(--mm-text-scale, 1)), calc(24 * var(--mm-px)))', lineHeight: 1.4 }}>{solutionStateMessage(state)}</div>
      </section>
    );
  }
  const review = solution?.solutionReview || {};
  // A long guide keeps its answers line (challengeSolutionModel.projectorSteps).
  const steps = projectorSteps(solution);
  if (solution?.lineGraph) {
    return (
      <section data-mm-projector-solution="ready" data-mm-projector-line="1" aria-label="The line" style={{ ...glassPanel, padding: 'clamp(14px, 2vw, 26px)', overflow: 'auto', minHeight: 0, display: 'grid', alignContent: 'start', gap: 'clamp(8px, 1.4vh, 14px)', fontSize: 'clamp(calc(17 * var(--mm-px)), calc(2.4vh * var(--mm-text-scale, 1)), calc(24 * var(--mm-px)))' }}>
        <div style={labelStyle}>The line</div>
        <RevealedLine lineGraph={solution.lineGraph} size={revealGraphSize()} dark />
        {review.headline && <MathText as="div" style={{ color: '#fff', fontWeight: 1000, lineHeight: 1.25, textAlign: 'left' }}>{review.headline}</MathText>}
        {steps.length > 0 && (
          <ol style={{ margin: 0, paddingLeft: '1.4em', display: 'grid', gap: 6, color: '#f7f9ff', fontWeight: 800, lineHeight: 1.35, textAlign: 'left' }}>
            {steps.map((step, index) => <li key={index}><MathText>{step}</MathText></li>)}
          </ol>
        )}
      </section>
    );
  }
  return (
    <section data-mm-projector-solution="ready" aria-label={title} style={{ ...glassPanel, padding: 'clamp(14px, 2vw, 26px)', overflow: 'auto', minHeight: 0, display: 'grid', alignContent: 'start', gap: 'clamp(8px, 1.4vh, 14px)' }}>
      <div style={labelStyle}>{title}</div>
      {solution?.prompt && (
        <MathText as="div" style={{ whiteSpace: 'pre-wrap', color: 'rgba(236,241,255,.82)', fontWeight: 800, fontSize: 'clamp(calc(17 * var(--mm-px)), calc(2.5vh * var(--mm-text-scale, 1)), calc(24 * var(--mm-px)))', lineHeight: 1.35 }}>{solution.prompt}</MathText>
      )}
      {review.headline && <MathText as="div" style={{ color: '#fff', fontWeight: 1000, fontSize: 'clamp(calc(22 * var(--mm-px)), calc(3.4vh * var(--mm-text-scale, 1)), calc(32 * var(--mm-px)))', lineHeight: 1.25 }}>{review.headline}</MathText>}
      {steps.length > 0 && (
        // Steps read down a numbered left edge; the page around them is centred.
        <ol style={{ margin: 0, paddingLeft: '1.4em', display: 'grid', gap: 6, color: '#f7f9ff', fontWeight: 800, fontSize: 'clamp(calc(18 * var(--mm-px)), calc(2.7vh * var(--mm-text-scale, 1)), calc(26 * var(--mm-px)))', lineHeight: 1.35, textAlign: 'left' }}>
          {steps.map((step, index) => <li key={index}><MathText>{step}</MathText></li>)}
        </ol>
      )}
      {review.answerSummary && (
        <div style={{ padding: '8px 14px', borderRadius: 12, background: 'rgba(141,247,201,.12)', border: '1px solid rgba(141,247,201,.4)', color: '#f7f9ff', fontWeight: 900, fontSize: 'clamp(calc(19 * var(--mm-px)), calc(2.9vh * var(--mm-text-scale, 1)), calc(28 * var(--mm-px)))' }}>
          <span style={{ color: '#8df7c9' }}>{answerSummaryLabel(review.answerSummary)}: </span><MathText>{review.answerSummary}</MathText>
        </div>
      )}
      {review.commonError && (
        <div style={{ color: '#ffd9a8', fontWeight: 800, fontSize: 'clamp(calc(16 * var(--mm-px)), calc(2.3vh * var(--mm-text-scale, 1)), calc(22 * var(--mm-px)))', lineHeight: 1.35 }}>
          <span style={{ fontWeight: 1000 }}>Watch out: </span><MathText>{review.commonError}</MathText>
        </div>
      )}
    </section>
  );
}

/**
 * A closed round: its own table, and the standings it left (with movement since the round before).
 *
 * WITH A WORKED SOLUTION READY (LC03) the solution takes the left of the screen
 * and the round's table stays in view beside it, above the standings, so the
 * class sees what the round paid (a championship game's points for the round)
 * while the teacher talks the solution through, with no press of "Hide
 * solution". The two tables share the right column in compact rows, each
 * showing the rows that FIT (useStackedRowsThatFit measures; the standings
 * keep their top three longest, and on a screen too short for those and one
 * round row the round's table steps aside, back behind "Hide solution"; the
 * public rule, publicStandingsRows, still decides which rows); on a narrow
 * screen everything stacks in one scrolling column.
 */
function ResultsView({ room, clock, roundView, presentation, leaderboard, rows, solution = null, solutionState = SOLUTION_STATE.NONE, solutionHidden = false }) {
  const showSolution = !solutionHidden && projectorShowsSolution({ stage: clock.stage, solutionState });
  // A ready solution takes the left of the screen; the round's table and the
  // standings share the right. A held or missing one is a line above both.
  const solutionFills = showSolution && solutionState === SOLUTION_STATE.READY;
  // Two tables in the space of one: each starts at the most it may show and
  // they give up rows until both fit (useStackedRowsThatFit). Alone, a table
  // has the whole screen's rows (the viewport budget).
  const plan = stackedResultsPlan(room, rows);
  const roundCeiling = solutionFills ? plan.rowCeiling : Math.max(3, rows - 1);
  const standingsCeiling = solutionFills ? plan.rowCeiling : rows;
  // A new round starts the fitting again from the top.
  const resetKey = `${room?.roomId || room?.id || ''}:${room?.currentRound}:${room?.roundVersion || 0}`;
  const columnRef = useRef(null);
  const roundRef = useRef(null);
  const standingsRef = useRef(null);
  const fit = useStackedRowsThatFit(
    { columnRef, roundRef, standingsRef },
    { roundCeiling, standingsCeiling, standingsFirst: plan.standingsFirst, resetKey, enabled: solutionFills },
  );
  // The standings arrive with the round's result, written when it closed —
  // never the live board's rows from before it. A round closed before results
  // carried standings shows the live board.
  const standings = roundView ? (roundView.standings || standingsRows(leaderboard)) : null;
  const panel = {
    ...glassPanel,
    padding: solutionFills ? 'clamp(8px, 1.1vw, 14px) clamp(10px, 1.4vw, 18px)' : 'clamp(14px, 2vw, 26px)',
    overflow: 'hidden',
  };
  const labelLook = solutionFills ? { ...labelStyle, lineHeight: 1.2 } : labelStyle;
  const heading = {
    margin: solutionFills ? '1px 0 6px' : '4px 0 12px',
    lineHeight: solutionFills ? 1.2 : undefined,
    fontSize: solutionFills
      ? 'clamp(calc(20 * var(--mm-px)), calc(3.2vh * var(--mm-text-scale, 1)), calc(32 * var(--mm-px)))'
      : 'clamp(calc(26 * var(--mm-px)), calc(4.6vh * var(--mm-text-scale, 1)), calc(42 * var(--mm-px)))',
    fontWeight: 1000,
    color: '#fff',
  };
  const roundPanel = (
    <ResultsPanel
      kind="round"
      label={clock.isReplay ? `Second Chance round ${clock.replayNumber}` : `Round ${clock.roundNumber} of ${clock.roundCount}`}
      title={`Round results${presentation.placementPoints ? ' · championship points' : ''}`}
      panelStyle={panel}
      labelLook={labelLook}
      headingStyle={heading}
      panelRef={roundRef}
      space={fit.round}
    >
      {(space) => (
        <RoundResultsTable view={roundView} board={roundView ? publicStandingsRows(room, roundView.rows, { spaceForRows: space }) : null} presentation={presentation} look="projector" compact={solutionFills} />
      )}
    </ResultsPanel>
  );
  const standingsPanel = (
    <ResultsPanel
      kind="standings"
      label={presentation.placementPoints ? 'Championship' : 'Standings'}
      title={`After round ${clock.roundNumber}`}
      panelStyle={panel}
      labelLook={labelLook}
      headingStyle={heading}
      panelRef={standingsRef}
      space={fit.standings}
    >
      {(space) => (standings
        ? <StandingsBoard board={publicStandingsRows(room, standings, { spaceForRows: space })} presentation={presentation} look="projector" showMovement label="Standings after this round" compact={solutionFills} />
        : <p style={{ margin: 0, color: 'rgba(236,241,255,.7)', fontSize: 'clamp(calc(16 * var(--mm-px)), calc(1.7vw * var(--mm-text-scale, 1)), calc(24 * var(--mm-px)))' }}>Tallying the round…</p>)}
    </ResultsPanel>
  );
  if (solutionFills) {
    return (
      <div className="mm-arena-running-grid mm-arena-solution-grid" data-mm-results-layout="solution" style={{ height: '100%', minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1.35fr) minmax(0,1fr)', gap: 'clamp(12px, 1.6vw, 20px)' }}>
        <ProjectorSolution solution={solution} state={solutionState} />
        {/* The round's table as tall as its rows, the standings the rest; the round's table alone steps aside. */}
        <div
          ref={columnRef}
          className="mm-arena-results-tables"
          data-mm-results-tables="stacked"
          data-mm-round-table={fit.roundShown ? 'beside' : 'aside'}
          style={{ minHeight: 0, display: 'grid', gridTemplateRows: fit.roundShown ? 'minmax(0,auto) minmax(0,1fr)' : 'minmax(0,1fr)', gap: 'clamp(10px, 1.4vh, 16px)' }}
        >
          {fit.roundShown && roundPanel}
          {standingsPanel}
        </div>
      </div>
    );
  }
  return (
    <div style={{ height: '100%', minHeight: 0, display: 'grid', gridTemplateRows: showSolution ? 'auto minmax(0,1fr)' : 'minmax(0,1fr)', gap: 'clamp(10px, 1.4vh, 16px)' }}>
      {showSolution && <ProjectorSolution solution={solution} state={solutionState} />}
      <div className="mm-arena-running-grid mm-arena-tables-grid" data-mm-results-layout="tables" style={{ minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 'clamp(12px, 1.6vw, 20px)' }}>
        {roundPanel}
        {standingsPanel}
      </div>
    </div>
  );
}

/** Host controls along the bottom: the one thing to press, plus what the stage allows. */
function HostStrip({ room, stage, primaryAction, busy, controlBusy, finishing = false, solutionToggle = null, onStart, onAdvance, onPlayAgain, onNewChallenge, onRequestEndGame, onRequestEndRound, onThresholdChange }) {
  const openRound = [CHALLENGE_STAGE.COUNTDOWN, CHALLENGE_STAGE.ROUND_ACTIVE, CHALLENGE_STAGE.ROUND_LOCKED].includes(stage);
  // Ending a round early is for a round in play: not one still counting down,
  // and not one past its buzzer, which closes itself in a moment — unless it
  // is waiting on students with extended time, which the teacher may cut short.
  const endableRound = stage === CHALLENGE_STAGE.ROUND_ACTIVE || stage === CHALLENGE_STAGE.ROUND_PAUSED || finishing;
  const handlers = {
    [HOST_COMMAND.START]: onStart,
    [HOST_COMMAND.ADVANCE]: onAdvance,
    [HOST_COMMAND.PLAY_AGAIN]: onPlayAgain,
    [HOST_COMMAND.NEW_CHALLENGE]: onNewChallenge,
  };
  const primary = primaryAction?.command && stage !== CHALLENGE_STAGE.LOBBY ? primaryAction : null;
  const primaryHandler = primary ? handlers[primary.command] : null;
  const working = busy === 'advance' ? 'Loading…' : busy === 'replay' ? 'Creating the lobby…' : null;
  return (
    <footer data-mm-arena-host="1" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', minHeight: 54 }}>
      {primary && typeof primaryHandler === 'function' && (
        <button type="button" data-mm-primary-action={primary.command} disabled={primary.disabled || controlBusy || busy === 'replay'} onClick={primaryHandler} style={{ ...bigButton, opacity: primary.disabled || controlBusy ? 0.55 : 1 }}>
          {(primary.command === HOST_COMMAND.ADVANCE && busy === 'advance') || (primary.command === HOST_COMMAND.PLAY_AGAIN && busy === 'replay') ? working : primary.label}
        </button>
      )}
      {stage === CHALLENGE_STAGE.COMPLETED && typeof onNewChallenge === 'function' && <button type="button" onClick={onNewChallenge} style={arenaButton}>New Challenge</button>}
      {endableRound && typeof onRequestEndRound === 'function' && <button type="button" disabled={controlBusy} onClick={onRequestEndRound} style={{ ...arenaButton, opacity: controlBusy ? 0.55 : 1 }}>End Round Now</button>}
      {solutionToggle && (
        <button type="button" data-mm-solution-toggle={solutionToggle.hidden ? 'show' : 'hide'} aria-pressed={!solutionToggle.hidden} onClick={solutionToggle.onToggle} style={arenaButton}>
          {solutionToggle.hidden ? 'Show solution' : 'Hide solution'}
        </button>
      )}
      {(openRound || stage === CHALLENGE_STAGE.ROUND_RESULTS) && typeof onRequestEndGame === 'function' && <button type="button" disabled={controlBusy} onClick={onRequestEndGame} style={{ ...arenaButton, color: '#ffb4ab', opacity: controlBusy ? 0.55 : 1 }}>End Game</button>}
      {projectorShowsClosingThreshold(room) && typeof onThresholdChange === 'function' && stage !== CHALLENGE_STAGE.COMPLETED && <label style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 900, color: 'rgba(236,241,255,.75)' }}>Round closing threshold
        <select aria-label="Round closing threshold" value={room.roundClosingThreshold ?? 'off'} onChange={(event) => onThresholdChange(event.target.value)} style={{ ...arenaButton, WebkitTextFillColor: arenaButton.color, marginLeft: 7, minHeight: 36 }}>
          <option value="off">Off</option>{[60, 70, 80, 90, 100].map((value) => <option key={value} value={value}>{value}%</option>)}
        </select>
      </label>}
      {/* Projected with the rest of the screen: neutral words only (STILL_FINISHING_HOST_HINT). */}
      {(finishing || primaryAction?.hint) && stage !== CHALLENGE_STAGE.LOBBY && <span data-mm-arena-hint="1" style={{ flex: '1 1 260px', color: 'rgba(236,241,255,.6)', fontWeight: 700, fontSize: 'clamp(calc(12 * var(--mm-px)), calc(1.1vw * var(--mm-text-scale, 1)), calc(15 * var(--mm-px)))' }}>{finishing ? STILL_FINISHING_HOST_HINT : primaryAction.hint}</span>}
    </footer>
  );
}

export const formatArenaClock = (milliseconds) => formatChallengeClock(milliseconds);

export default function LiveChallengeArenaProjector({
  room = null,
  loading = false,
  leaderboard = [],
  players = [],
  joinedCount = 0,
  answeredCount = 0,
  clockOffsetMs = 0,
  roundView = null,
  // The closed round's worked solution, read by the console (useRoundSolution)
  // and its state (challengeSolutionModel.roundSolutionState). Drawn only on
  // the results screen.
  solution = null,
  solutionState = SOLUTION_STATE.NONE,
  presentation: presentationProp = null,
  rewardsByKey = null,
  primaryAction = null,
  busy = '',
  controlBusy = false,
  error = '',
  audioReady = false,
  audioMuted = false,
  onToggleMute,
  onEnableAudio,
  onStart,
  onAdvance,
  onPlayAgain,
  onNewChallenge,
  onRequestEndGame,
  onRequestEndRound,
  onThresholdChange,
  onExit,
  dialog = null,
}) {
  const shellRef = useRef(null);
  // A LAYER OVER THE WHOLE WORKSPACE, AND MODAL (TT27, fifth slice). It was a fixed box and nothing more: the sidebar,
  // the header and the rest of the workspace stayed in the tab order under it, so Tab passed 25 controls nobody could
  // see (24 on a phone) before it reached this screen's own, and a screen reader read the page behind it. Focus now
  // moves in when it opens and stays in; what is behind it is left out (aria-modal); Escape leaves it, as "Exit
  // Projector View" does. The console's confirmations (End Game, End Round Now) open on top of it, as before.
  useModalDialog(shellRef, { onClose: onExit });
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const clock = useChallengeClock(room, clockOffsetMs);
  const rows = useViewportRows();
  // The teacher may hide the worked solution (to talk it through first, or to
  // see the round's table). It shows again on the next round's results.
  const [solutionHiddenFor, setSolutionHiddenFor] = useState(null);
  const roundKey = room ? `${room.roomId || room.id || ''}:${room.currentRound}:${room.roundVersion || 0}` : null;
  const solutionHidden = solutionHiddenFor !== null && solutionHiddenFor === roundKey;
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const changed = () => setNativeFullscreen(document.fullscreenElement === shellRef.current);
    document.addEventListener('fullscreenchange', changed);
    return () => { document.body.style.overflow = previous; document.removeEventListener('fullscreenchange', changed); };
  }, []);
  const enterFullscreen = async () => {
    try { await shellRef.current?.requestFullscreen?.(); } catch { setNativeFullscreen(false); }
  };
  const exitFullscreen = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen?.(); } catch { /* CSS viewport remains active */ }
  };
  const stage = room ? clock.stage : null;
  const presentation = presentationProp || scorePresentation({ scoringStrategyId: room?.scoringStrategyId, questionSet: roomRunsQuestionSets(room), itemPoints: globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ ? isRushGame(questionSetGameOf(room)) || Boolean(room?.lineGraph?.config?.guessRule) : isRushGame(questionSetGameOf(room)) });
  const gameLabel = room ? projectorGameLabel(room) : 'Live Challenge';
  const accent = familyAccent(room);
  const title = room?.title || 'MathMaster Live Challenge';
  const openRound = [CHALLENGE_STAGE.ROUND_ACTIVE, CHALLENGE_STAGE.ROUND_LOCKED, CHALLENGE_STAGE.ROUND_PAUSED].includes(stage);
  const showProgress = room && room.status === 'running';
  const finishing = roundStillFinishing({ room, locked: stage === CHALLENGE_STAGE.ROUND_LOCKED, joinedCount, answeredCount });
  const solutionOnScreen = projectorShowsSolution({ stage, solutionState });

  return (
    <div ref={shellRef} className="mm-arena-shell" role="dialog" aria-modal="true" aria-label={`Projector view: ${title}`} data-mm-arena-stage={loading ? 'loading' : stage || 'none'} style={{
      width: '100vw',
      height: '100dvh',
      position: 'fixed',
      inset: 0,
      zIndex: 10000,
      overflow: 'hidden',
      borderRadius: 0,
      boxSizing: 'border-box',
      padding: 'clamp(12px, 2vw, 28px)',
      display: 'grid',
      gridTemplateRows: 'auto minmax(0,1fr) auto',
      gap: 'clamp(8px, 1.4vh, 16px)',
      color: '#f7f9ff',
      colorScheme: 'dark',
      // The last gradient is opaque: it covers the page under the projector. The contrast review reads the glows over
      // it where the text is (tests/browser/support/backgroundLayers.mjs), so the stage needs no colour beneath them.
      background: 'radial-gradient(circle at 12% 12%, rgba(74,103,255,.24), transparent 34%), radial-gradient(circle at 88% 4%, rgba(174,83,255,.2), transparent 31%), radial-gradient(circle at 74% 90%, rgba(0,206,209,.12), transparent 36%), linear-gradient(145deg, #111831 0%, #091128 48%, #12142e 100%)',
      boxShadow: 'none',
    }}>
      <ChallengeShellStyles />
      <style>{`
        .mm-arena-shell::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: .2;
          background-image:
            linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px);
          background-size: 42px 42px;
          mask-image: linear-gradient(to bottom, rgba(0,0,0,.8), transparent 85%);
        }
        .mm-arena-shell > * { position: relative; z-index: 1; min-width: 0; }
        /* The question before a game or a round is ended covers the screen, as on the console. As one more row of the
           stage (the rule above) it opened under the controls and squeezed the results out of their panels. */
        .mm-arena-shell > .mm-shell-dialog-backdrop { position: fixed; z-index: 20000; }
        .mm-arena-shell button:focus-visible, .mm-arena-shell select:focus-visible, .mm-arena-shell [role="region"]:focus-visible { outline: 3px solid #8ab4f8; outline-offset: 2px; }
        .mm-arena-pulse {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #72f1ff;
          box-shadow: 0 0 0 0 rgba(114,241,255,.45);
          animation: mmArenaPulse 1.6s infinite;
        }
        .mm-arena-orb {
          position: absolute;
          width: 240px;
          height: 240px;
          border-radius: 50%;
          filter: blur(6px);
          opacity: .23;
          pointer-events: none;
        }
        .mm-arena-orb-a { left: -90px; top: -100px; background: #536dfe; }
        .mm-arena-orb-b { right: -80px; bottom: -110px; background: #8c52ff; }
        .mm-arena-timer-low { animation: mmArenaTimerPulse .85s ease-in-out infinite alternate; }
        .mm-arena-podium-place {
          opacity: 0;
          transform: translateY(22px) scale(.98);
          animation: mmArenaPodiumReveal 520ms cubic-bezier(.2,.75,.25,1) forwards;
        }
        @keyframes mmArenaPulse {
          70% { box-shadow: 0 0 0 9px rgba(114,241,255,0); }
          100% { box-shadow: 0 0 0 0 rgba(114,241,255,0); }
        }
        @keyframes mmArenaTimerPulse {
          from { box-shadow: 0 0 0 rgba(255,92,125,0); }
          to { box-shadow: 0 0 26px rgba(255,92,125,.2); }
        }
        @keyframes mmArenaPodiumReveal {
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        /* A narrow screen, or large text: 56.25em is 900px at the default text size and 1800px at 200%, so a 1366×768
           projector whose text is made twice as big gets this layout too, where the wide one ran its header's buttons
           off the screen and cut the standings (TT27, fifth slice). */
        @media (max-width: 56.25em) {
          .mm-arena-running-grid,
          .mm-arena-lobby-grid {
            grid-template-columns: 1fr !important;
            overflow-y: auto;
          }
          /* A round, too (TT27, fifth slice): squeezed to the screen's height, a phone showed one word of the question
             in a box of its own and scrolled the rest out of sight. Each section is as tall as its content, no wider
             than the column, and the column scrolls. The header's buttons wrap under the title instead of running past
             the screen's edge, where Exit Projector View could not be reached by a finger, and the title wraps instead
             of being cut short. The clock is no wider than the screen at 200% text. And the stage scrolls as one page,
             its header, round and host controls each as tall as they need: at 200% text on a phone the header and the
             controls took the whole height, squeezing the round to nothing and cutting the controls' last line. */
          .mm-arena-shell { overflow-y: auto !important; grid-template-rows: auto auto auto !important; }
          .mm-arena-running-grid { grid-auto-rows: max-content; }
          .mm-arena-lobby-grid { grid-auto-rows: max-content; }
          .mm-arena-running-grid > * { min-width: 0; }
          .mm-arena-header-row { flex-wrap: wrap; min-width: 0; }
          .mm-arena-header-row h1 { white-space: normal !important; overflow-wrap: anywhere; }
          .mm-arena-header-actions { flex-wrap: wrap; flex-shrink: 1 !important; min-width: 0; }
          .mm-arena-clock-digits { font-size: min(clamp(calc(54 * var(--mm-px)), calc(11vh * var(--mm-text-scale, 1)), calc(120 * var(--mm-px))), calc(18vw * var(--mm-text-scale, 1))) !important; }
          /* The results moment (the two tables, or those beside a worked
             solution and the round's table): all in one column, each as tall
             as its content, and the column scrolls (a row squeezed to the
             screen's height would cut a table off). */
          .mm-arena-solution-grid,
          .mm-arena-tables-grid { grid-auto-rows: max-content; }
          .mm-arena-results-tables { grid-template-rows: auto auto !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          .mm-arena-pulse,
          .mm-arena-timer-low,
          .mm-arena-podium-place {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
          .mm-arena-shell * {
            transition-duration: 0.001ms !important;
          }
        }
      `}</style>

      <header style={{ display: 'grid', gap: 8 }}>
        <div className="mm-arena-header-row" style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'center' }}>
          <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
                <span style={labelStyle}>MathMaster Arena</span>
                <ArenaBadge accent={accent}>{gameLabel}</ArenaBadge>
              </div>
              {/* Its own colour: the global h1 rule (index.css) would paint it dark on the arena. */}
              <h1 style={{ margin: '4px 0 0', fontSize: 'clamp(calc(22 * var(--mm-px)), calc(3vw * var(--mm-text-scale, 1)), calc(40 * var(--mm-px)))', lineHeight: 1.05, letterSpacing: '-.02em', color: '#f7f9ff', fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</h1>
            </div>
          </div>
          <div className="mm-arena-header-actions" style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            {!audioReady && typeof onEnableAudio === 'function' && <button type="button" onClick={onEnableAudio} style={arenaButton}>Enable Audio</button>}
            {audioReady && typeof onToggleMute === 'function' && <button type="button" aria-pressed={audioMuted} onClick={onToggleMute} style={arenaButton}>{audioMuted ? 'Unmute' : 'Mute'}</button>}
            <button type="button" onClick={nativeFullscreen ? exitFullscreen : enterFullscreen} style={arenaButton}>{nativeFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}</button>
            <button type="button" onClick={onExit} style={arenaButton}>Exit Projector View</button>
          </div>
        </div>
        {showProgress && <RoundProgress currentRound={clock.roundNumber} roundCount={clock.roundCount} accent={accent} />}
      </header>

      <div style={{ minHeight: 0, display: 'grid', gridTemplateRows: error ? 'auto minmax(0,1fr)' : 'minmax(0,1fr)', gap: 10 }}>
        {error && <div role="alert" style={{ padding: '10px 16px', borderRadius: 12, background: 'rgba(255,87,120,.16)', border: '1px solid rgba(255,105,135,.5)', color: '#ffd9e1', fontWeight: 800 }}>{error}</div>}
        <div style={{ minHeight: 0, minWidth: 0 }}>
          {loading && <section style={{ ...glassPanel, height: '100%', display: 'grid', placeItems: 'center', fontSize: 'clamp(calc(24 * var(--mm-px)), calc(4vh * var(--mm-text-scale, 1)), calc(40 * var(--mm-px)))', fontWeight: 900 }} aria-busy="true">Opening the new lobby…</section>}
          {!loading && stage === CHALLENGE_STAGE.LOBBY && <LobbyView room={room} leaderboard={leaderboard} joinedCount={joinedCount} busy={busy} onStart={onStart} />}
          {!loading && stage === CHALLENGE_STAGE.COUNTDOWN && <CountdownView room={room} clock={clock} />}
          {!loading && openRound && isRushGame(questionSetGameOf(room)) && <RushRunningView room={room} clock={clock} clockOffsetMs={clockOffsetMs} players={players} joinedCount={joinedCount} rows={rows} />}
          {!loading && openRound && questionSetGameOf(room) === QUESTION_SET_GAME.LINE_GRAPH && <LineRunningView room={room} clock={clock} clockOffsetMs={clockOffsetMs} players={players} joinedCount={joinedCount} rows={rows} finishing={finishing} />}
          {!loading && openRound && !roomRunsQuestionSets(room) && <RunningView room={room} clock={clock} clockOffsetMs={clockOffsetMs} leaderboard={leaderboard} presentation={presentation} joinedCount={joinedCount} answeredCount={answeredCount} rows={rows} />}
          {!loading && stage === CHALLENGE_STAGE.ROUND_RESULTS && <ResultsView room={room} clock={clock} roundView={roundView} presentation={presentation} leaderboard={leaderboard} rows={rows} solution={solution} solutionState={solutionState} solutionHidden={solutionHidden} />}
          {!loading && stage === CHALLENGE_STAGE.COMPLETED && (
            <>
              <Confetti />
              <FinalPodium room={room} leaderboard={leaderboard} presentation={presentation} rewardsByKey={rewardsByKey} rewardSummary={room?.rewardSummary} rows={rows} />
            </>
          )}
        </div>
      </div>

      {!loading && room && (
        <HostStrip
          room={room}
          stage={stage}
          primaryAction={primaryAction}
          busy={busy}
          controlBusy={controlBusy}
          finishing={finishing}
          solutionToggle={solutionOnScreen ? { hidden: solutionHidden, onToggle: () => setSolutionHiddenFor(solutionHidden ? null : roundKey) } : null}
          onStart={onStart}
          onAdvance={onAdvance}
          onPlayAgain={onPlayAgain}
          onNewChallenge={onNewChallenge}
          onRequestEndGame={onRequestEndGame}
          onRequestEndRound={onRequestEndRound}
          onThresholdChange={onThresholdChange}
        />
      )}
      {dialog}
    </div>
  );
}
