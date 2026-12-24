// Single screens drawn from made-up players and students, for check.mjs. ?screen=<name>
import { createRoot } from 'react-dom/client';
import '/src/index.css';
import '/src/App.css';
import Projector from '/src/components/liveChallenge/LiveChallengeArenaProjector.jsx';
import { GrandPrixStyles, StudentRoundResultsCard } from '/src/components/liveChallenge/ChallengeStudentShell.jsx';
import { roundResultsView, scorePresentation } from '/src/platform/liveChallenge/challengeStandingsModel.js';
import GradeSectionBreakdown from '/src/components/student/GradeSectionBreakdown.jsx';
import { buildStudentGradeCenter, findGradeCenterEntry } from '/src/platform/student/studentGradeCenterModel.js';
import { assignments, gradeCenterOptions, tracker } from '/tests/platform/fixtures/studentGradesRaiseFixtures.mjs';
import StudentLearningProfileView from '/src/components/teacher/StudentLearningProfileView.jsx';

const NAMES = ['Logic Ranger 75', 'Nimble Comet 74', 'Cosmic Fox 34', 'Nova Dragon 38', 'Sigma Solver 31', 'Algebra Orbit 33', 'Silver Rocket 36', 'Happy Penguin 12'];
const params = new URLSearchParams(window.location.search);
// ?view=new: the page as the new teacher view marks it, with that view's stylesheet.
if (params.get('view') === 'new') { document.documentElement.dataset.teacherView = 'new'; await import('/src/components/teacher/next/teacherNext.css'); }
if (params.get('long')) NAMES[0] = 'Logic Ranger With A Very Long Playing Name 75';
const tiedWith = Number(params.get('tied') || 0);
const place = Number(params.get('place') || 1);
const rankOf = (index) => (index >= place - 1 && index < place - 1 + tiedWith ? place : index + 1);
const standing = (index) => ({ playerKey: `p${index}`, alias: NAMES[index], rank: rankOf(index), tied: tiedWith > 1 && rankOf(index) === place, position: index, score: 15 - index, totalPoints: 1500 - index * 100, correctCount: 3, roundsAnswered: 1 });
const summary = (scoringStrategyId) => ({
  roundIndex: 0, scoringStrategyId, fieldSize: NAMES.length, participantCount: NAMES.length,
  standings: NAMES.map((alias, index) => ({ ...standing(index), participated: true, roundPoints: 1500 - rankOf(index) * 100, matchPointsAwarded: 15 - index, accuracyPercent: 100, isCorrect: true })),
  standingsAfterRound: NAMES.map((alias, index) => standing(index)),
});
const room = (extra) => ({ roomId: 'made-up', title: 'Period 5 Algebra I Live Challenge', roundCount: 5, currentRound: 1, scoringStrategyId: 'grandPrix', ...extra });

// Points of 1, 1, 12 and 1: shares of 6.7, 6.7, 80 and 6.7.
const weighted = { ...assignments.find((item) => item.id === 'graded'), sections: [['warmup', 1], ['classwork', 1], ['practice', 12], ['dol', 1]].map(([role, questionWeight]) => ({ id: role, role, title: role, questions: [{ id: `${role}-1`, questionWeight }] })) };
const correct = { status: 'correct', attemptCount: 1, totalAttempts: 1 };
const shares = () => {
  const options = gradeCenterOptions();
  const answered = { ...tracker, graded: { 0: correct, 1: correct, 2: correct, 3: correct } };
  const swap = (value) => (value === tracker ? answered : value);
  const next = Object.fromEntries(Object.entries(options).map(([key, value]) => [key, Array.isArray(value) && value.some((item) => item?.id === 'graded') ? value.map((item) => (item.id === 'graded' ? weighted : item)) : swap(value)]));
  if (next.student?.gradesByAssignment) next.student = { ...next.student, gradesByAssignment: answered };
  return findGradeCenterEntry(buildStudentGradeCenter(next), 'graded');
};

const session = (purpose, purposeLabel, studentExplanation, targetReason, teksCode) => ({ skillId: teksCode, slot: teksCode, purpose, purposeLabel, studentExplanation, targetReason, teksCode, dok: 2, difficultyBand: 3, context: 'course' });
const SCREENS = {
  round: () => <Projector room={room({ status: 'running', roundState: 'closed' })} leaderboard={NAMES.map((_, i) => standing(i))} joinedCount={NAMES.length} roundView={roundResultsView({ summary: summary('grandPrix') })} />,
  podium: () => <Projector room={room({ status: 'finished', currentRound: 5 })} leaderboard={NAMES.map((_, i) => standing(i))} joinedCount={NAMES.length} />,
  tie: () => <div style={{ background: '#0a1034', padding: 16 }}><GrandPrixStyles /><StudentRoundResultsCard room={room({ status: 'running', roundState: 'closed' })} view={roundResultsView({ summary: summary(null), selfKey: `p${place - 1}` })} presentation={scorePresentation({})} guidance={{ headline: 'Round 1 results' }} /></div>,
  shares: () => { const entry = shares(); return <div style={{ padding: 24, maxWidth: 700 }}><h2>{entry.title}</h2><GradeSectionBreakdown sections={entry.sections} shares={entry.sectionShares} /></div>; },
  week: () => <StudentLearningProfileView studentName="Parker Adler" profile={{ baseline: { complete: true, events: 12, distinctSkills: 3, distinctSources: 2, requirement: { events: 12, distinctSkills: 3, distinctSources: 2 } } }} plan={{ sessions: [
    session('currentLearning', 'Current learning', 'This supports what you are learning right now.', 'core_expectation_at_stable_band', 'A2.3B'),
    session('retention', 'Retention check', 'A quick check that this one has stuck.', 'retention_checks_what_was_held', 'A2.2A'),
    session('extension', 'Challenge', 'You have shown this, so here is a version that goes further.', 'extension_raises_demand_before_complexity', 'A2.4F')] }} />,
};
createRoot(document.getElementById('root')).render(SCREENS[params.get('screen')]());
