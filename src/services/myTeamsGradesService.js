/*
 * THE STUDENT'S OWN TEAMS GRADES: THE ONE PLACE THE APP ASKS FOR THEM.
 *
 * Every number about a TEAMS grade is worked out by the server — the average
 * TEAMS itself shows, what is missing, the projected average, what each item
 * is costing, what a reopened item can still earn — and answered by one
 * callable, getMyTeamsGrades, for the signed-in student only
 * (docs/plans/2026-12-02-teams-gradebook-and-student-average.md). The student
 * app computes none of it, and a what-if is the same call with the scores the
 * student typed: the server answers what they would give.
 *
 * ONE SWITCH. The callables are live (getMyTeamsGrades and
 * requestMyTeamsSend, functions/lib/myTeamsGrades.js). While
 * MY_TEAMS_GRADES_WIRED is false this answers "nothing to show": every TEAMS
 * surface draws nothing and no student's device calls them. Set it to true
 * and the screens ask. Nothing else changes.
 */
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase.js';
import { nothingWhenDistrictHasNone } from './districtFeatureRefusal.js';

export const MY_TEAMS_GRADES_WIRED = true;

/*
 * A DISTRICT WITH NO GRADEBOOK READ-BACK (its `studentGradebookView` switch
 * is off): the server refuses and says it is the district's switch, and that
 * is answered here exactly as the switch above being off is: "nothing to
 * show". Grades is then MathMaster's own grades alone: no card, no "did not
 * load", no gradebook's name. Any other failure is thrown on as before.
 */
const call = async (payload) => {
  if (!MY_TEAMS_GRADES_WIRED) return null;
  const response = await httpsCallable(functions, 'getMyTeamsGrades')(payload).catch(nothingWhenDistrictHasNone(null));
  return response?.data || null;
};

/**
 * The signed-in student's own TEAMS grades: `{ classes: [one] }`, or
 * `{ classes: [], reason }` when the server has none to show. Null while the
 * switch is off.
 */
export const loadMyTeamsGrades = () => call({});

/**
 * What those grades would be with the scores the student typed for one class:
 * `scores` is { [item key]: number }. The server limits each to what is still
 * possible and answers in the same shape, with that class's `whatIf`.
 */
export const loadMyTeamsWhatIf = ({ classId, scores, moves, sandbox }) => call({
  whatIf: {
    classId,
    scores: scores || {},
    // A score (0 to 100) for a piece of work: the server gives it to every
    // grade that work raises. `sandbox`: any score on any grade, as pretend.
    ...(moves && Object.keys(moves).length ? { moves } : null),
    ...(sandbox === true ? { sandbox: true } : null),
  },
});

/**
 * "Lock it in": asks for one grade to go first in the teacher's next TEAMS
 * sync (the requestMyTeamsSend callable). It never changes a grade.
 *
 * Answers { item }: that item as the server now holds it, to replace the one
 * on screen. A refusal is the server's HttpsError('failed-precondition'),
 * whose message a student can read; it is thrown on as it came. Null while
 * the callables are not wired (the same one switch).
 */
export const requestMyTeamsSend = async ({ classId, key }) => {
  if (!MY_TEAMS_GRADES_WIRED) return null;
  const response = await httpsCallable(functions, 'requestMyTeamsSend')({ classId, key });
  return response?.data || null;
};

