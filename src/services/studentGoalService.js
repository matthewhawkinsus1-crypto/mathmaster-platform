// THE STUDENT'S OWN GOALS: the three callables of functions/mathPathFunctions.js (suggestMyGoals, setMyGoal, getMyGoal).
// Fetched only with the My goal panel, and called only for the signed-in student: the server takes the student from the
// sign-in, so there is nothing here to name another one.
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase.js';
import { districtFeatureOffIn } from './districtFeatureRefusal.js';

// A district without goals answers once a session, not once a visit. By student: devices are shared.
const withoutGoals = new Set();

const ask = async (name, data) => (await httpsCallable(functions, name)(data)).data;

/** { active, past, ownWordsAllowed }, or null where the student's district does not have goals. */
export const fetchMyGoals = async (studentId) => {
  if (withoutGoals.has(studentId)) return null;
  try {
    return await ask('getMyGoal', {});
  } catch (error) {
    if (!districtFeatureOffIn(error)) throw error;
    withoutGoals.add(studentId);
    return null;
  }
};

/** { skills, keepMissing, hasActiveGoal, ownWordsAllowed } */
export const fetchGoalSuggestions = () => ask('suggestMyGoals', {});

/** The goal the server set. */
export const setMyGoal = async (request) => (await ask('setMyGoal', request)).goal;
