import { useEffect, useState } from 'react';

/*
 * WHAT THE SERVER REOPENED, FOR THE SCREENS A STUDENT FINDS WORK ON.
 *
 * Near the end of a marking period its assignments reopen, and a reopened
 * assignment can still earn up to a cap ("Reopened: earn up to 50 until
 * Fri, Dec 18"). The server decides which, and says so in the student's own
 * TEAMS grades (platform/student/myTeamsGrades.js, from getMyTeamsGrades).
 * Home, the Assignments list and an open assignment's header show that line
 * beside the assignment it belongs to.
 *
 * Returns { [assignmentId]: [{ section, line, chip, untilLabel, … }] }, in
 * words ready to draw (reopenedWorkByAssignment). It is {} until the answer
 * arrives, while nothing is reopened, and for as long as the callable is not
 * wired — and then no screen says anything about a reopen.
 *
 * The grades' reader and their store load on demand, after Home: the first
 * load carries only this hook. The request is the one Grades shares
 * (useMyTeamsGrades.js), so the server is asked once per student per page.
 */
const NOTHING_REOPENED = Object.freeze({});

export default function useReopenedWork(studentId) {
  const owner = String(studentId ?? '').trim();
  const [held, setHeld] = useState({ owner: '', byAssignment: NOTHING_REOPENED });

  useEffect(() => {
    if (!owner) return undefined;
    let active = true;
    let unsubscribe = () => {};
    let read = () => {};
    // A Chromebook opened again the next morning shows the page it was closed
    // on: read again when the page is looked at, so a window that ended
    // overnight is no longer promised (an offer past its last day is not
    // listed: myTeamsGrades.js).
    const onShown = () => { if (document.visibilityState === 'visible') read(); };
    document.addEventListener('visibilitychange', onShown);
    Promise.all([import('../../platform/student/useMyTeamsGrades.js'), import('../../platform/student/myTeamsGrades.js')])
      .then(([store, grades]) => {
        if (!active) return;
        read = () => {
          if (!active) return;
          const byAssignment = grades.reopenedWorkByAssignment(store.myTeamsGradesState(owner).grades);
          setHeld({ owner, byAssignment: Object.keys(byAssignment).length ? byAssignment : NOTHING_REOPENED });
        };
        unsubscribe = store.subscribeMyTeamsGrades(read);
        store.requestMyTeamsGrades(owner).then(read);
      })
      // Code that could not load: the screens show what they always have.
      .catch(() => {});
    return () => { active = false; unsubscribe(); document.removeEventListener('visibilitychange', onShown); };
  }, [owner]);

  // By owner on every render: the next student on a shared Chromebook is
  // never shown what was reopened for the last one.
  return held.owner === owner ? held.byAssignment : NOTHING_REOPENED;
}
