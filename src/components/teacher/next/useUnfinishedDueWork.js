/*
 * WHO IS NOT FINISHING ENOUGH WORK, FOR GRADING → TO REVIEW.
 *
 * The rule is nextView/unfinishedDueWork.js. What this adds is that nobody is
 * named on a guess:
 *
 *   `ready`            the full grade records are here. Without them every
 *                      lesson would look unfinished;
 *   `studentControls`  the students' excusals and extensions, which App
 *                      follows for the classes on screen
 *                      (platform/teacher/useTeacherClassControls.js). A class
 *                      they have not arrived for names nobody;
 *   Practice Passes    are kept on the server, so a class with someone to name
 *                      is asked for them first. A pass can only take a name
 *                      off, so a class with nobody to name is not asked.
 *
 * Where either could not be read, the class names nobody and `unread` is true,
 * but only if someone there might have been named: otherwise nothing is missing.
 *
 * Worked out when the screen opens, when its class or those excusals change,
 * and every ten minutes: not each time any student answers a question.
 */
import { useEffect, useRef, useState } from 'react';
import { loadClassPracticePassKeys, practicePassKey } from '../../../platform/rewards/rewardsClient.js';
import { studentsBehindOnDueWork } from '../../../platform/teacher/nextView/unfinishedDueWork.js';

const STEP_MS = 10 * 60 * 1000;
const NONE = Object.freeze([]);
const NOTHING = Object.freeze({ rows: NONE, unread: false });

export default function useUnfinishedDueWork({
  ready = false, students = NONE, classes = NONE, classIds = NONE, assignments = NONE, nowValue, studentControls = null,
}) {
  const [found, setFound] = useState({ scope: '', ...NOTHING });
  const latest = useRef(null);
  latest.current = { students, classes, assignments };
  // Rounded down, so a lesson never counts before it is due.
  const nowMs = Math.floor(Number(nowValue) / STEP_MS) * STEP_MS;
  const known = ready && ['ready', 'unavailable'].includes(studentControls?.status) ? studentControls : null;
  const scope = known ? classIds.filter((classId) => known.classIds.includes(classId)).join('|') : '';
  const amount = `${students.length}|${assignments.length}`;

  useEffect(() => {
    if (!scope) return undefined;
    let left = false;
    const work = async () => {
      const given = { ...latest.current, nowMs, controls: known.byAssignment };
      const possible = await studentsBehindOnDueWork({ ...given, classIds: scope.split('|') });
      if (left) return;
      const passes = {};
      let unread = false;
      await Promise.all([...new Set(possible.map((row) => row.classId))].map(async (classId) => {
        try {
          if (known.status !== 'ready') throw new Error('The excusals could not be read.');
          passes[classId] = await loadClassPracticePassKeys(classId);
        } catch (error) {
          unread = true;
          console.warn('Excused work could not be read, so nobody in the class is named:', error);
        }
      }));
      if (left) return;
      const rows = await studentsBehindOnDueWork({
        ...given,
        classIds: Object.keys(passes),
        only: new Set(possible.map((row) => row.studentId)),
        hasPracticePass: (studentId, classId, assignmentId) => passes[classId].has(practicePassKey(studentId, classId, assignmentId)),
      });
      if (!left) setFound({ scope, rows, unread });
    };
    work().catch((error) => console.error('Unfinished work could not be counted:', error));
    return () => { left = true; };
  }, [scope, known, amount, nowMs]);

  return scope && found.scope === scope ? found : NOTHING;
}
