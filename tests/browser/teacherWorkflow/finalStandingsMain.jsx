/*
 * THE TEACHER'S FINAL STANDINGS, with made-up players.
 *
 * The real StandingsBoard as the finished console draws it: a Practice Pass
 * for the top three, and (?names=1) each student's name beside the game name.
 * ?look=projector or student draws the list as those screens do.
 * Driven by finalStandingsNames.mjs beside it.
 */
import { createRoot } from 'react-dom/client';
import { ChallengeShellStyles, StandingsBoard } from '../../../src/components/liveChallenge/ChallengeShellParts.jsx';
import { placementRewardsFor, scorePresentation, standingsRows } from '../../../src/platform/liveChallenge/challengeStandingsModel.js';
import '../../../src/index.css';
import '../../../src/App.css';

const PLAYERS = [
  ['Graph Fox 40', 'Dev Chen', 12444], ['Algebra Wolf 41', 'Ana Kim', 12345, 2, true], ['Bartholomew the Quadratic 7', 'Maria-Fernanda Villanueva Castellanos', 12345, 2, true],
  ['Sigma Orbit 39', 'Ben Ortiz', 1336], ['Nimble Solver 37', 'Fay Rivera', 1200], ['Bright Eagle 36', 'Cara Sato', 0],
];
const rows = standingsRows(PLAYERS.map(([alias, , score, rank, tied], index) => ({ playerKey: `p${index}`, alias, score, rank: rank || index + 1, tied: tied === true, position: index, correctCount: 12 - index, roundsAnswered: 10 })));
const rewards = placementRewardsFor(rows, { placement: [{ maxRank: 3, minRoundsAnswered: 1, rewardCode: 'practicePass', label: 'Practice Pass' }] });
const params = new URLSearchParams(window.location.search);
const look = params.get('look') || 'console';
const names = params.get('names') === '1' ? new Map(PLAYERS.map(([, name], index) => [`p${index}`, name])) : null;

createRoot(document.getElementById('root')).render(
  // The page's own side room on a phone: 42 pixels each side of a row.
  <main style={{ padding: '20px 42px', textAlign: 'left' }}>
    <ChallengeShellStyles />
    <StandingsBoard rows={rows} presentation={scorePresentation({})} look={look} limit={40} showCorrect rewardsByKey={rewards} namesByKey={names} label="Final standings" />
  </main>,
);
