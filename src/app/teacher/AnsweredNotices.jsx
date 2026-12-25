import { useEffect } from 'react';
import { useToast } from '../../ui/Toast.jsx';

/*
 * A NOTICE GOES WHEN THE NEXT STEP ANSWERS IT.
 *
 * Assigning a lesson says what to do next, a step at a time. Each step answers
 * the one before, so the notice before it goes then, and does not stay over
 * the next one. The workspace draws this once: it holds the pop-ups' own
 * dismiss, no state, and draws nothing.
 */
let dismiss = null;
let shown = null;

/** Close the last step's notice; `next` is the id of the notice that replaces it. */
export const answerNotices = (next = null) => {
  if (shown !== null) dismiss?.(shown);
  shown = next;
};

export default function AnsweredNotices() {
  const { dismissToast } = useToast();
  useEffect(() => {
    dismiss = dismissToast;
    return () => { dismiss = null; };
  }, [dismissToast]);
  return null;
}
