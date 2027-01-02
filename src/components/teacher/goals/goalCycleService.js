// A CLASS'S GOAL CYCLE, FOR ITS TEACHER: the four callables of functions/mathPathFunctions.js (getClassGoalCycle,
// saveClassGoalCycle, getClassGoalProgress, conferOnClassGoal). Fetched only with the goal cycle screen. The server
// answers the class's teacher of record and nobody else; this file names a class and a student of it, nothing more.
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../firebase.js';

const ask = async (name, data) => (await httpsCallable(functions, name)(data)).data;

/** { cycle, nextSettings, settingsList, past } */
export const fetchClassCycle = (classId) => ask('getClassGoalCycle', { classId });
/** `action`: 'start' (with optional changes), 'change' (with changes: [{ key, value }]) or 'close'. The view again. */
export const saveClassCycle = ({ classId, action, changes = null }) => ask('saveClassGoalCycle', { classId, action, ...(changes ? { changes } : {}) });
/** { cycle, studentsInClass, students, goalsOfStudentsNotInClass, incomplete, conferring } */
export const fetchClassProgress = ({ classId, cycleId = null }) => ask('getClassGoalProgress', { classId, ...(cycleId ? { cycleId } : {}) });
/** The conference the server kept. */
export const conferOnGoal = ({ classId, studentId, agreed, plan = null, note = '' }) => ask('conferOnClassGoal', {
  classId, studentId, agreed, ...(plan ? { plan } : {}), ...(String(note).trim() ? { note } : {}),
});
