/*
 * HOW MANY "ASK MY TEACHER" QUESTIONS WAIT, AS A SCREEN MAY SAY IT.
 *
 * The questions panel (components/teacher/StudentQuestionsPanel.jsx) holds
 * the live list. A screen that counts them beside its own items (the new
 * Home's Grading card) must tell three things apart: not read yet, could not
 * be read, and read with none waiting. Only the last may be said as "nothing
 * waiting". Teacher-only: nothing on a student's page imports this.
 */
import { TEACHER_QUESTIONS_SHOWN } from './askTeacher.js';

export const WAITING = Object.freeze({ LOADING: 'loading', READY: 'ready', FAILED: 'failed' });

/** `more`: the list is capped, so the count is "N or more". */
export const waitingQuestionsReport = ({ arrived = false, unavailable = false, count = 0 } = {}) => {
  if (unavailable) return { status: WAITING.FAILED, count: null, more: false };
  if (!arrived) return { status: WAITING.LOADING, count: null, more: false };
  const waiting = Math.max(0, Number(count) || 0);
  return { status: WAITING.READY, count: waiting, more: waiting >= TEACHER_QUESTIONS_SHOWN };
};
