// How long the questions of a game take, for the setup (LC-23): "About 10
// minutes of questions, 19 at most." The larger number is the average clock for
// what the teacher chose, times the number of questions. The smaller is half of
// it at the usual pace: the time a careful student needs, whatever the pace.
// Rounds usually end once everyone has answered, so most games are shorter than
// the larger number. Time between rounds is the teacher's, and is not counted.
import { PACE_LABEL } from '../../../functions/shared/liveChallengePace.mjs';
import { QUESTION_CLOCKS, SOLVER_RACE_CLOCKS } from './challengeLengths.js';

// Looked up when asked: a call as the file loads would stay in a build that has the switch off.
const at = (clockPace) => Object.keys(PACE_LABEL).indexOf(clockPace);
const minutes = (seconds) => Math.max(1, Math.round(seconds / 60));

/** The line under the number of questions. `clockPace` is null for No clock. */
export const challengeLengthLine = ({ roundCount, clockPace = null, courseId, standardCode = 'mixed', solverRace = null }) => {
  const course = QUESTION_CLOCKS[courseId] || QUESTION_CLOCKS.algebra1;
  const clocks = solverRace ? SOLVER_RACE_CLOCKS[solverRace.focus][solverRace.difficulty] : course[String(standardCode).toUpperCase()] || course.mixed;
  const about = minutes((roundCount * clocks[at('regular')]) / 2);
  const most = clockPace ? minutes(roundCount * clocks[at(clockPace)]) : null;
  const words = `About ${about} ${about === 1 ? 'minute' : 'minutes'} of questions`;
  return most && most > about ? `${words}, ${most} at most.` : `${words}.`;
};
