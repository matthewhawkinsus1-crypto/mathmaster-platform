import { LINE_GRAPH_FORMAT, lineGraphFormatOfMode } from '../../../functions/shared/lineGraphRules.mjs';
import { QUESTION_SET_GAME, arenaGameTitle, arenaTagline, isRushGame, questionSetGameOf, rushGameWords } from '../../platform/liveChallenge/challengeShellModel.js';
import { amountText, ordinal, rewardSummaryLines, roundMedalPlace, roundPlacementSentence } from '../../platform/liveChallenge/challengeStandingsModel.js';
import { finalPlaceIsPrivate, gameGradeSentence, recapHasContent, RESULT_TONE } from '../../platform/liveChallenge/challengeRecapModel.js';
import { publicStandingsRows } from '../../platform/liveChallenge/liveChallengeProjectorModel.js';
import { RoundResultsTable, StandingsBoard } from './ChallengeShellParts.jsx';
import { RoundSolutionCard } from './ChallengeSolutionParts.jsx';
import { MathText } from '../common/MathText.jsx';
import { OWN_ANSWER_FORMAT } from '../../platform/liveChallenge/challengeOwnAnswers.js';
import { SR_ONLY_STYLE } from '../../ui/srOnly.js';
import { GRAND_PRIX_CSS } from './grandPrixTheme.js';

/*
 * A STUDENT'S LIVE CHALLENGE, AROUND THE GAME ITSELF.
 *
 * The game mode owns the round (a question, a graph). These cards own
 * everything around it, and each answers "what do I do now?" in words: you
 * are in and waiting; get ready; you finished, the others are still going;
 * here is how your round went and what comes next; the challenge is over and
 * here is how you finished.
 *
 * A student's own place and points come from the round's result document —
 * written once, when the round closed — so what they read here is exactly
 * what the projector shows, also after a refresh.
 *
 * THE LOOK is the Grand Prix's (grandPrixTheme.js): race-night cards with a
 * checkered edge, a racing plate for the student's name, start lights, gold
 * point badges — all CSS, painted once, moving only on an event.
 */

/** The race-night stylesheet for a student's challenge screens (grandPrixTheme.js). */
export function GrandPrixStyles() {
  return <style>{GRAND_PRIX_CSS}</style>;
}

// A card's own spacing; its colours, border and checkered edge are the
// stylesheet's (.mm-gp-card).
const card = {
  padding: 'clamp(18px, 4vw, 28px)',
  textAlign: 'center',
};
const CARD = 'mm-gp-card mm-gp-flagged';
// The podium's trophy, by place.
const PODIUM_TROPHY = Object.freeze({ 1: '🏆', 2: '🥈', 3: '🥉' });
const eyebrow = { fontSize: 'calc(13 * var(--mm-px))', fontWeight: 1000, fontStyle: 'italic', color: '#35e3ff', textTransform: 'uppercase', letterSpacing: '.1em' };
const quietPanel = { padding: 16, borderRadius: 14, background: 'rgba(10,16,52,.72)', border: '1px solid rgba(53,227,255,.28)', textAlign: 'left', color: '#eef2ff' };

// `medal`: a round's 1st, 2nd or 3rd place, drawn as its medal.
function Stat({ value, label, medal = null }) {
  return (
    <div style={{ minWidth: 92 }}>
      <div style={{ fontSize: 'clamp(calc(30 * var(--mm-px)), calc(8vw * var(--mm-text-scale, 1)), calc(40 * var(--mm-px)))', fontWeight: 1000, fontStyle: 'italic', color: '#f7f9ff', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
        {medal ? <span className="mm-gp-medal" data-place={medal} style={{ fontSize: '.55em' }}>{value}</span> : value}
      </div>
      <div style={{ marginTop: 6, fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, color: '#b8c4ef' }}>{label}</div>
    </div>
  );
}

/** One plain sentence: what is happening and what to do. */
export function StudentGuidance({ guidance, compact = false }) {
  if (!guidance) return null;
  return (
    <div aria-live="polite" data-mm-guidance={guidance.tone} style={{ padding: compact ? '10px 14px' : '14px 18px', borderRadius: 12, background: 'rgba(10,16,52,.85)', border: '1px solid rgba(53,227,255,.4)', boxShadow: '0 0 12px rgba(53,227,255,.15)', color: '#dbe4ff', textAlign: 'left' }}>
      <strong style={{ display: 'block', fontSize: compact ? 'calc(16 * var(--mm-px))' : 'calc(18 * var(--mm-px))', color: '#fff' }}>{guidance.headline}</strong>
      {guidance.detail && <span style={{ display: 'block', marginTop: 3, fontWeight: 700 }}>{guidance.detail}</span>}
    </div>
  );
}

// What a Graph the Line game asks, by format, in the student's words.
const LINE_LOBBY_WORDS = Object.freeze({
  [LINE_GRAPH_FORMAT.CLASSIC]: 'Graph the Line — one line a round, the whole class together',
  [LINE_GRAPH_FORMAT.SPRINT]: 'Graph the Line Sprint — a set of lines in a row',
  [LINE_GRAPH_FORMAT.RUSH]: 'Graph the Line Rush — as many lines as you can',
});

/** What the game is, in one line, for the lobby. */
export const lobbyGameWords = (room = {}) => {
  const game = questionSetGameOf(room);
  if (isRushGame(game)) return rushGameWords(room).lobby;
  if (game === QUESTION_SET_GAME.LINE_GRAPH) return LINE_LOBBY_WORDS[lineGraphFormatOfMode(room?.challengeMode)] || 'Graph the Line';
  return room?.challengeMode === 'solverRace' ? 'Solver Race' : 'Live Challenge';
};

/** The lobby: who you are, who is here, what the game is, and that the teacher starts it. */
export function StudentLobbyCard({ room, alias, joining = false, playerCount = 0 }) {
  // A question-set round lasts exactly its time; a classic one is fitted to its question.
  const rush = questionSetGameOf(room) !== null;
  const rewards = rewardSummaryLines(room?.rewardSummary);
  const rounds = Number(room?.roundCount) || 0;
  const title = arenaGameTitle(room);
  return (
    <section data-mm-student-lobby="1" className={CARD} style={{ ...card, padding: '30px clamp(16px, 5vw, 30px)' }}>
      {/* The race's name, as the poster writes it — and Grand Prix when the game is one. */}
      <h2 style={{ margin: '6px 0 0', fontSize: 'clamp(calc(30 * var(--mm-px)), calc(9vw * var(--mm-text-scale, 1)), calc(52 * var(--mm-px)))' }}>
        <span className="mm-gp-title">{title}</span>
        {room?.scoringStrategyId === 'grandPrix' && (
          <span className="mm-gp-title mm-gp-title-gold" style={{ display: 'block', margin: '4px auto 0', width: 'fit-content', fontSize: '.62em' }}>Grand Prix</span>
        )}
      </h2>
      <div className="mm-gp-banner" style={{ marginTop: 14, fontSize: 'clamp(calc(14 * var(--mm-px)), calc(3.6vw * var(--mm-text-scale, 1)), calc(19 * var(--mm-px)))' }}>
        {title === 'Live Challenge' ? <b>Get ready to race!</b> : <>Live Challenge — <b>get ready to race!</b></>}
      </div>
      <div style={{ ...eyebrow, marginTop: 20 }}>You are in as</div>
      <div style={{ marginTop: 10 }}>
        <span className="mm-gp-plate" style={{ fontSize: 'clamp(calc(24 * var(--mm-px)), calc(7vw * var(--mm-text-scale, 1)), calc(34 * var(--mm-px)))' }}>{alias || 'Player'}</span>
      </div>
      <div style={{ marginTop: 18, display: 'inline-flex', alignItems: 'center', gap: 9, padding: '8px 16px', borderRadius: 999, background: 'rgba(5,8,28,.7)', border: '1px solid rgba(69,255,138,.35)' }}>
        <span aria-hidden="true" className="mm-shell-pulse" data-mm-status-dot="" style={{ width: 9, height: 9, borderRadius: '50%', background: '#45ff8a', boxShadow: '0 0 8px #45ff8a' }} />
        <span style={{ fontSize: 'calc(17 * var(--mm-px))', fontWeight: 800 }}>{joining ? 'Joining…' : `${playerCount} ${playerCount === 1 ? 'player' : 'players'} in`}</span>
      </div>
      <p style={{ margin: '18px 0 0', color: '#f2f5ff', fontWeight: 800, fontSize: 'calc(18 * var(--mm-px))' }}>Waiting for your teacher to start. Keep this screen open.</p>
      <p style={{ margin: '8px 0 0', color: '#b8c4ef' }}>
        {lobbyGameWords(room)}
        {rounds ? ` · ${rounds} round${rounds === 1 ? '' : 's'}` : ''}
        {room?.timingMode === 'pace' ? globalThis.__LIVE_CHALLENGE_PACE__ ? ' · No clock' : ' · Pace Race' : globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__ && !rush && room?.roundSeconds ? ' · each question has its own time' : room?.roundSeconds ? ` · ${rush ? '' : 'about '}${room.roundSeconds}s each` : ''}
      </p>
      {rewards.length > 0 && <p style={{ margin: '10px 0 0', color: '#ffd23f', fontWeight: 900 }}>🏆 {rewards.join(' · ')}</p>}
      <div className="mm-gp-tagline" style={{ marginTop: 20, fontSize: 'clamp(calc(13 * var(--mm-px)), calc(3.4vw * var(--mm-text-scale, 1)), calc(17 * var(--mm-px)))' }}>
        {arenaTagline(room).map((words) => <span key={words}>{words}</span>)}
      </div>
    </section>
  );
}

/**
 * The results moment on a student's device: their place in the round, what
 * they did, the points it earned, and where they stand now — then what comes
 * next. Read from the round's result document (`view`).
 *
 * `solutionSlot` is the round's worked solution (ChallengeSolutionParts), which
 * the caller renders only for this closed round; it sits between how the round
 * went and the standings, where the class talks the question through.
 */
// Classmates' rows follow the projector's rule for `room`
// (liveChallengeProjectorModel.publicStandingsRows): the top few, never a
// place tied with the class's last, never one classmate left unnamed. A
// student's own row is always shown.
export function StudentRoundResultsCard({ view, presentation, guidance, rushRound = false, lineRound = false, solutionSlot = null, room = null }) {
  if (!view) {
    return (
      <section aria-live="polite" className={CARD} style={card}>
        <div style={eyebrow}>{guidance?.headline || 'Round complete'}</div>
        <p style={{ margin: '14px 0 0', color: '#dbe6f7', fontWeight: 800 }}>Tallying the round…</p>
      </section>
    );
  }
  const self = view.self;
  const standing = view.selfStanding;
  const participated = Boolean(self?.participated);
  // In a rush (and in Graph the Line) every joined student has their own
  // items: one who never completed one is told so in graphs or lines, not
  // "no answer".
  const ownItems = rushRound || lineRound;
  // What the game's items are called: lines, graphs, or inequalities.
  const units = lineRound ? { one: 'line', many: 'lines' } : rushGameWords(room);
  const completed = self ? (self.completed ?? 0) : null;
  const headline = ownItems && self && !participated
    ? `No ${units.many} completed this round.`
    : roundPlacementSentence(self, view.fieldSize);
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section aria-live="polite" data-mm-student-results={participated ? 'played' : 'none'} className={CARD} style={card}>
        <div style={eyebrow}>{guidance?.headline || 'Round results'}</div>
        <div style={{ marginTop: 10, fontSize: 'clamp(calc(22 * var(--mm-px)), calc(6vw * var(--mm-text-scale, 1)), calc(30 * var(--mm-px)))', fontWeight: 1000, fontStyle: 'italic', color: '#fff' }}>{headline}</div>
        {self && (participated || ownItems) && (
          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', gap: 26, flexWrap: 'wrap' }}>
            {/* A rush ranks the round by points: each item the taps its answer takes. */}
            {rushRound && <Stat value={self.roundPoints ?? 0} label={self.roundPoints === 1 ? 'point' : 'points'} />}
            {ownItems || self.completed !== null
              ? <Stat value={completed} label={`${completed === 1 ? units.one : units.many} completed`} />
              : <Stat value={presentation.strategyId === 'correctCount' ? (self.roundPoints > 0 ? '✓' : '✗') : `+${self.roundPoints.toLocaleString()}`} label={presentation.strategyId === 'correctCount' ? (self.roundPoints > 0 ? 'correct' : 'not correct') : 'points this round'} />}
            {participated && self.accuracyPercent !== null && <Stat value={`${self.accuracyPercent}%`} label="accuracy" />}
            {participated && <Stat value={self.place.short === '—' ? '—' : self.place.ordinal} label={`of ${view.fieldSize} this round`} medal={roundMedalPlace(view)} />}
          </div>
        )}
        {presentation.placementPoints && self && (
          <div style={{ marginTop: 18, fontSize: 'calc(19 * var(--mm-px))', fontWeight: 1000, color: '#b8c4ef' }}>
            {/* Points earned come as the poster's gold star badge. */}
            {self.matchPointsAwarded > 0
              ? <span className="mm-gp-points" style={{ fontSize: 'clamp(calc(14 * var(--mm-px)), calc(4vw * var(--mm-text-scale, 1)), calc(19 * var(--mm-px)))' }}><span style={{ fontSize: '1.35em' }}>+{self.matchPointsAwarded}</span> championship points</span>
              : 'No championship points this round'}
          </div>
        )}
        {/* A rush round ranks work, and a target found on a graph left
            unfinished is part of it: say so beside "0 graphs completed". */}
        {rushRound && self && completed === 0 && self.matchPointsAwarded > 0 && (
          <p style={{ margin: '10px 0 0', color: '#b8c4ef' }}>Targets you found on a graph you did not finish still count toward your place.</p>
        )}
        {standing && (
          <div style={{ marginTop: 14, fontWeight: 900, color: '#eef2ff' }}>
            Overall: {standing.place.spoken} · {amountText(standing.score, presentation.total)}
            {standing.movement && standing.movement.direction !== 'same' && (
              <span style={{ marginLeft: 8, color: standing.movement.direction === 'up' ? '#45ff8a' : '#ff8fa3' }}>
                <span aria-hidden="true">{standing.movement.text}</span>
                <span style={SR_ONLY_STYLE}>{standing.movement.spoken}</span>
              </span>
            )}
          </div>
        )}
        {self && !participated && rushRound && <p style={{ margin: '12px 0 0', color: '#b8c4ef' }}>{rushGameWords(room).earn}</p>}
        {self && !participated && lineRound && <p style={{ margin: '12px 0 0', color: '#b8c4ef' }}>Graph the lines on your grid to earn points.</p>}
        {guidance?.detail && <p style={{ margin: '14px 0 0', color: '#b8c4ef' }}>{guidance.detail}</p>}
      </section>
      {solutionSlot}
      <section style={quietPanel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', marginBottom: 10 }}>
          <strong>{presentation.placementPoints ? 'Championship' : 'Standings'}</strong>
          <span style={{ color: '#9fb0ec', fontSize: 'calc(13 * var(--mm-px))' }}>{presentation.total.long}</span>
        </div>
        {/* The class's copy lists only the public rows; the view says where
            the class's last group starts and how many play, so the student's
            own row is placed without the rule naming anyone else. */}
        {view.standings
          ? <StandingsBoard board={publicStandingsRows(room, view.standings, { selfKey: standing?.playerKey || null, ...view.standingsBoard })} presentation={presentation} look="student" label="Standings after this round" />
          : <RoundResultsTable view={view} board={publicStandingsRows(room, view.rows, { selfKey: self?.playerKey || null, ...view.tableBoard })} presentation={presentation} look="student" />}
      </section>
    </div>
  );
}

/**
 * A ref for what arrives as the thing with the keyboard goes: the clock closes the choices, the game's end takes the
 * round off the page. The keyboard comes here instead of to nowhere, and what it lands on is read. A student whose
 * keyboard is somewhere that stays keeps it.
 */
export const takeLostFocus = (node) => {
  const at = document.activeElement;
  if (node && (!at || at === document.body || at.matches(':disabled'))) node.focus({ preventScroll: true });
};

/**
 * The end: how you finished, what reached your wallet, then the top of the
 * class (with your own row when you are outside it).
 *
 * NOBODY IS PUBLICLY LAST (liveChallengePrivacy.mjs). The card leads with the
 * place only for a podium finish. Any other finish leads with what the student
 * did — their points, their correct answers, what they earned or beat — and
 * their place is one quiet line that says it is theirs alone. Being 18th of 24
 * is information; making it the headline is a verdict.
 *
 * What the game counts for is said truthfully: a Warm-Up game's accuracy is
 * the student's Warm-Up grade (warmupChallengeGrade.mjs) and its points are
 * not; a standalone game changes no grade.
 */
// `rows` are the snapshot's top of the class and this student; `lastRank` is
// the class's last place (the snapshot's every-seat rank list) and
// `totalPlayers` how many played, so the rule sees the whole class.
// `headline` is the server's word, from this student's own summary, that
// their place may lead the card (finalPlaceIsHeadline: a podium finish that
// does not tie the class's last place). Absent means no.
export function StudentFinalCard({ selfRow, presentation, totalPlayers = 0, rows = [], selfKey = null, rewardsSlot = null, rush = false, lines = false, loading = false, warmup = false, highlights = [], fullStandings = false, room = null, lastRank = null, headline = false }) {
  const podium = Boolean(selfRow) && headline === true;
  // "Only you see this" is said only when no class-wide board shows the row.
  const placeIsPrivate = Boolean(selfRow) && finalPlaceIsPrivate({ rank: selfRow.rank, fullStandings });
  const placeWords = selfRow && selfRow.rank !== null
    ? `${selfRow.tied ? `tied for ${ordinal(selfRow.rank)}` : ordinal(selfRow.rank)} of ${totalPlayers}`
    : null;
  // What the game's items are called: graphs or inequalities (a rush), lines.
  let units = null;
  if (rush) units = rushGameWords(room);
  else if (lines) units = { one: 'line', many: 'lines' };
  // The total, then what it was made of — unless the total is that count
  // itself (Correct Count outside a rush, whose items are worth one each).
  const didLine = selfRow
    ? `${amountText(selfRow.score, presentation.total)}${presentation.placementPoints || presentation.itemPoints || presentation.strategyId !== 'correctCount'
      ? ` · ${selfRow.correctCount} ${units ? (selfRow.correctCount === 1 ? units.one : units.many) : 'correct'}`
      : ''}`
    : '';
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section data-mm-student-final={podium ? 'podium' : '1'} className={CARD} style={card}>
        <h2 ref={takeLostFocus} tabIndex={-1} style={{ ...eyebrow, marginTop: 0, marginBottom: 0 }}>Challenge complete</h2>
        {selfRow && podium && (
          <div data-mm-final-headline="place" style={{ margin: '10px 0 4px' }}>
            {/* A podium finish gets the trophy (silver and bronze below first). */}
            <div className="mm-gp-trophy" aria-hidden="true">{PODIUM_TROPHY[selfRow.rank] || PODIUM_TROPHY[1]}</div>
            <div><span className="mm-gp-title mm-gp-title-gold" style={{ fontSize: 'clamp(calc(40 * var(--mm-px)), calc(12vw * var(--mm-text-scale, 1)), calc(56 * var(--mm-px)))', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{selfRow.place.ordinal}</span></div>
            <div style={{ marginTop: 6, color: '#dbe4ff', fontWeight: 800 }}>
              {selfRow.tied ? `tied for ${ordinal(selfRow.rank)} ` : ''}of {totalPlayers} {totalPlayers === 1 ? 'player' : 'players'}
            </div>
            <div style={{ marginTop: 10, fontSize: 'calc(19 * var(--mm-px))', fontWeight: 900, color: '#ffd23f' }}>{didLine}</div>
          </div>
        )}
        {selfRow && !podium && (
          <div data-mm-final-headline="effort" style={{ margin: '10px 0 4px' }}>
            <div style={{ fontSize: 'clamp(calc(30 * var(--mm-px)), calc(9vw * var(--mm-text-scale, 1)), calc(44 * var(--mm-px)))', fontWeight: 1000, fontStyle: 'italic', color: '#fff', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{didLine}</div>
            {highlights.length > 0 && (
              <ul data-mm-final-highlights="1" style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'grid', gap: 6 }}>
                {highlights.map((line) => (
                  <li key={`${line.kind}-${line.id}`} style={{ color: '#ffd23f', fontWeight: 900 }}>
                    {line.kind === 'recognition' ? '🏅 ' : '⭐ '}{line.label}
                    {line.detail && <span style={{ display: 'block', color: '#dbe4ff', fontWeight: 700 }}>{line.detail}</span>}
                  </li>
                ))}
              </ul>
            )}
            {placeWords && (
              <p data-mm-final-private-place="1" style={{ margin: '12px 0 0', color: '#b8c4ef', fontSize: 'calc(14 * var(--mm-px))' }}>
                Your place: {placeWords}{placeIsPrivate ? ' — only you see this' : ''}
              </p>
            )}
          </div>
        )}
        {!selfRow && (
          // Until the standings arrive (a refresh on the podium) there is no
          // row to find yet — not a student who missed the game.
          <p data-mm-final-loading={loading ? '1' : undefined} style={{ margin: '10px 0 0', color: '#dbe4ff' }}>
            {loading ? 'Loading your final place…' : 'You joined after the last round.'}
          </p>
        )}
        <h2 style={{ margin: '14px 0 6px', fontSize: 'calc(22 * var(--mm-px))', fontStyle: 'italic', textTransform: 'uppercase', color: '#fff' }}>Final Standings</h2>
        <p data-mm-final-grade-note={warmup ? 'warmup' : 'game'} style={{ margin: 0, color: '#b8c4ef' }}>{gameGradeSentence({ warmup })}</p>
      </section>
      {rewardsSlot}
      <section style={quietPanel}>
        <StandingsBoard board={publicStandingsRows(room, rows, { selfKey, lastRank, totalCount: totalPlayers || null })} presentation={presentation} look="student" showMovement={false} label="Final standings" />
      </section>
    </div>
  );
}

const RESULT_COLOURS = {
  [RESULT_TONE.CORRECT]: { background: 'rgba(129,201,149,.18)', color: '#b7f0c8' },
  [RESULT_TONE.PARTIAL]: { background: 'rgba(253,214,99,.16)', color: '#fde49b' },
  [RESULT_TONE.MISSED]: { background: 'rgba(255,255,255,.08)', color: '#dbe6f7' },
  [RESULT_TONE.NONE]: { background: 'rgba(255,255,255,.08)', color: '#c3d2ea' },
};

/**
 * What a student answered in one round (challengeOwnAnswers.js, kept on the
 * device they answered on): what they typed as they typed it, the math editor's
 * LaTeX typeset, a choice in its own words. A typed answer is never handed to
 * MathText, which would read a "$" in it as the start of mathematics.
 */
function OwnAnswer({ rows }) {
  return (
    <div data-mm-recap-own-answer="1" style={{ display: 'grid', gap: 4, padding: '8px 12px', borderRadius: 10, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.14)' }}>
      <span style={{ ...eyebrow, textAlign: 'left' }}>Your answer</span>
      {rows.map((row, index) => (
        <div key={`${row.label}-${index}`} style={{ overflowWrap: 'anywhere' }}>
          {row.label && <><MathText as="span" style={{ color: '#9fb0cc' }}>{row.label}</MathText>{': '}</>}
          {row.format === OWN_ANSWER_FORMAT.LATEX
            ? <MathText as="span" style={{ fontWeight: 800 }}>{`$${row.value}$`}</MathText>
            : row.format === OWN_ANSWER_FORMAT.AUTHORED
              ? <MathText as="span" style={{ fontWeight: 800 }}>{row.value}</MathText>
              : <span style={{ fontWeight: 800 }}>{row.value}</span>}
        </div>
      ))}
    </div>
  );
}

/**
 * THE STUDENT'S OWN RECAP of a finished game (challengeRecapModel.js): what
 * they beat of their own record, what they earned, and each round they could
 * play — how their answer went, what they answered (when this device kept it:
 * LC19) and the worked solution, now that no round can be answered. Only their
 * own facts; nothing here names anyone else. With no recap (the server has not
 * answered, or cannot) it shows nothing at all.
 */
export function StudentMatchRecap({ recap = null }) {
  if (!recapHasContent(recap)) return null;
  return (
    <section data-mm-student-recap="1" aria-label="Your game recap" style={{ ...quietPanel, display: 'grid', gap: 14 }}>
      <div>
        <strong style={{ fontSize: 'calc(19 * var(--mm-px))', color: '#fff' }}>Your game</strong>
        <span style={{ display: 'block', marginTop: 2, color: '#9fb0cc', fontSize: 'calc(13 * var(--mm-px))' }}>Only you see this.</span>
      </div>
      {recap.personalBests.length > 0 && (
        <div data-mm-recap-personal-bests="1">
          <div style={{ ...eyebrow, textAlign: 'left' }}>Your best yet</div>
          <ul style={{ margin: '6px 0 0', paddingLeft: 20, display: 'grid', gap: 4 }}>
            {recap.personalBests.map((line) => (
              <li key={line.id}><strong>{line.label}</strong>{line.detail ? ` — ${line.detail}` : ''}</li>
            ))}
          </ul>
        </div>
      )}
      {recap.recognitions.length > 0 && (
        <div data-mm-recap-recognitions="1">
          <div style={{ ...eyebrow, textAlign: 'left' }}>You earned</div>
          <ul style={{ margin: '6px 0 0', paddingLeft: 20, display: 'grid', gap: 4 }}>
            {recap.recognitions.map((line) => (
              <li key={line.id}><strong>{line.label}</strong>{line.detail ? ` — ${line.detail}` : ''}</li>
            ))}
          </ul>
        </div>
      )}
      {recap.solutionsWithheld && (
        <p data-mm-recap-solutions-withheld="1" style={{ margin: 0, color: '#c3d2ea' }}>
          The worked solutions come back when the game you are in now ends.
        </p>
      )}
      {recap.rounds.length > 0 && (
        <ol data-mm-recap-rounds="1" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
          {recap.rounds.map((round) => (
            <li key={round.roundIndex} data-mm-recap-round={round.result.tone} style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <strong>
                  {round.label}
                  {round.replayOf && <span style={{ marginLeft: 6, color: '#9fb0cc', fontWeight: 700 }}>({round.replayOf})</span>}
                </strong>
                <span style={{ padding: '3px 10px', borderRadius: 999, fontWeight: 900, ...RESULT_COLOURS[round.result.tone] }}>{round.result.text}</span>
              </div>
              {round.ownAnswer && <OwnAnswer rows={round.ownAnswer} />}
              {round.solutionReview && <RoundSolutionCard compact review={round.solutionReview} prompt={round.prompt} />}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
