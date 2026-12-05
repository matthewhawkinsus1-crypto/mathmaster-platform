import { useEffect, useState } from 'react';
import { rememberTeamsProgress } from './teamsProgressMemory.js';

/*
 * What changed in one class's TEAMS grade since this student last looked on
 * this device (teamsProgressMemory.js): `{ up, done }`, or null until it is
 * known. The browser's own storage is read and written after the card is
 * drawn, never while drawing, and a browser with no storage says nothing.
 */
const deviceStorage = () => {
  try { return window.localStorage; } catch { return null; }
};

export default function useTeamsProgress({ studentId = null, classGrades = null } = {}) {
  const [held, setHeld] = useState(null);
  useEffect(() => {
    if (!studentId || !classGrades) return;
    setHeld({ studentId, classGrades, progress: rememberTeamsProgress({ studentId, classGrades, storage: deviceStorage(), now: new Date() }) });
  }, [studentId, classGrades]);
  // Only ever the answer on screen, for the student on screen.
  return held && held.studentId === studentId && held.classGrades === classGrades ? held.progress : null;
}
