/*
 * WHAT THE OPEN QUESTION'S FRAME TELLS THE PARTS DRAWN ELSEWHERE.
 *
 * The question frame (StudentQuestionFrame.jsx) is drawn beside the question,
 * but three things it decides are drawn by others: the way out in the frame's
 * top bar (StudentFrameChrome.js), the phone's dock in the question's own bar
 * (QuestionWorkBar, studentQuestionSlot.js) and the full-screen button. It
 * says what they need here, and takes it back when the question closes, so
 * each of them reads null and draws as before everywhere else.
 *
 * Nothing here runs when the file loads: imported by today's screens, inside
 * the fold only (tests/platform/studentQuestionFrame.test.mjs).
 */
import { useSyncExternalStore } from 'react';

let shown = null;
let listeners = [];

/** What the open question's frame says, or null when none is drawn. */
export const questionFrameNow = () => shown;

export const setQuestionFrame = (next) => {
  if (Object.is(shown, next)) return;
  shown = next;
  listeners.forEach((listener) => listener());
};

export const subscribeQuestionFrame = (listener) => {
  listeners = [...listeners, listener];
  return () => { listeners = listeners.filter((entry) => entry !== listener); };
};

export const useQuestionFrame = () => useSyncExternalStore(subscribeQuestionFrame, questionFrameNow, questionFrameNow);
