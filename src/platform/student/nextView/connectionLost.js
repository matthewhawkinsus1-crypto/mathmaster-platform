/*
 * THE NEW STUDENT VIEW SAYS WHEN THE CONNECTION IS GONE: in the top bar's save place (StudentFrameChrome.js), and in
 * the question's strip where that bar is not drawn (StudentQuestionFrame.jsx). It says nothing of the work: a lesson's
 * answers wait on the device, a live round's do not.
 */
import { useSyncExternalStore } from 'react';

export const NO_CONNECTION_WORDS = 'No internet connection';

const watch = (onChange) => {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => { window.removeEventListener('online', onChange); window.removeEventListener('offline', onChange); };
};
// A browser that cannot say counts as online: never said on a guess.
const isLost = () => typeof navigator !== 'undefined' && navigator.onLine === false;

export const useConnectionLost = () => useSyncExternalStore(watch, isLost, () => false);
