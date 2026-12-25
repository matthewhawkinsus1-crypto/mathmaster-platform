/*
 * What a control's pop-up says when a change was refused: MathMaster's own
 * sentence if it wrote one, else the app's, never the database's "Missing or
 * insufficient permissions." The same as teacherErrorSentence
 * (../../platform/teacher/teacherErrorWords.js), whose import here would make
 * a chunk of its own, named in every student's first load.
 */
import { studentErrorSentence } from '../../platform/student/studentErrorWords.js';

const GENERIC = 'Something went wrong on our side. Try again in a moment.';

export const refusedInWords = (error, fallback = GENERIC) => {
  const code = String(error?.code || '').replace(/^functions\//, '');
  const message = String(error?.message || '').trim();
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  // A server failure with no words of its own is ours, not the Wi-Fi's.
  if (!offline && code === 'internal' && (!message || /^internal$/i.test(message))) return GENERIC;
  return studentErrorSentence(error, fallback);
};

/** For a check of ours that can say more than one short sentence (which class, which question): its words whole; any other error, refusedInWords. */
export const refusedInFull = (error, fallback) => (error?.name === 'Error' && !error.code ? error.message : refusedInWords(error, fallback));
