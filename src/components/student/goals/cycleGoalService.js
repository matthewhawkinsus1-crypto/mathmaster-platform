// THE STUDENT'S GOAL IN THEIR CLASS'S GOAL CYCLE: the three callables of functions/mathPathFunctions.js (getMyGoalCycle,
// setMyCycleGoal, reflectOnMyGoal). Fetched only with the cycle goal panel, and called only for the signed-in student:
// the server takes the student and their class from the sign-in, so there is nothing here to name another one.
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../firebase.js';

// A district without goals answers once a session, not once a visit. By student: devices are shared.
const withoutGoals = new Set();
// The server's "your district does not have this" (see studentGoalService.js for why it is read here).
const districtHasNone = (error) => Boolean(error?.details?.districtFeatureOff);
const ask = async (name, data) => (await httpsCallable(functions, name)(data)).data;

/** { cycle, goal, earlier, choices }, or null where the student's district does not have goals. */
export const fetchMyCycle = async (studentId) => {
  if (withoutGoals.has(studentId)) return null;
  try {
    return await ask('getMyGoalCycle', {});
  } catch (error) {
    if (!districtHasNone(error)) throw error;
    withoutGoals.add(studentId);
    return null;
  }
};

/** The goal the server set. */
export const setMyCycleGoal = async (request) => (await ask('setMyCycleGoal', request)).goal;

/** { goalId, reflection }: the look back the server kept. */
export const reflectOnMyGoal = (request) => ask('reflectOnMyGoal', request);
