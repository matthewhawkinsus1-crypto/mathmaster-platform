import { useEffect } from 'react';
import { homeLateAnswerWords } from '../../platform/student/homeLateAnswers.js';
import useMyLateAnswers from '../../platform/student/useMyLateAnswers.js';

/**
 * Draws nothing: it tells Home what its cards say while the student's late
 * answers wait for their teacher. Loaded after Home's first draw, so neither
 * the words nor the listener is in the first load.
 */
export default function HomeLateAnswers({ studentId, teacherGrades, groups, watch, onWords }) {
  const waiting = useMyLateAnswers(studentId, watch);
  useEffect(() => { onWords({ studentId, words: homeLateAnswerWords({ groups, teacherGrades, waiting }) }); }, [groups, teacherGrades, studentId, waiting, onWords]);
  return null;
}
