/*
 * ESCAPE CLOSES, AND ASKS FIRST WHEN SOMETHING HAS BEEN TYPED (the owner's decision, 2026-12-10).
 *
 * Three teacher dialogs ignored Escape so that a typed note or name could not be lost to one key: the Response
 * Inspector, the Library's folder dialog and the lesson review (Pre-Flight). Keyboard users expect Escape to close a
 * dialog. Now Escape closes each one at once when nothing has been typed, and asks first, in the app's own confirm
 * (ui/Toast.jsx), when something has: "Keep editing" leaves the dialog as it was. The Close buttons are as they were.
 *
 *   const onEscape = useEscapeThatAsks(typed, close);
 *   <Dialog onClose={onEscape} closeOnEscape={!busy} …>
 *
 * Dialog calls onClose only for Escape (ui/Dialog.jsx), so this is Escape's path alone. The lesson review's buttons use
 * it too, while its lesson is not saved.
 */
import { useCallback } from 'react';
import { useToast } from './Toast.jsx';

export const ESCAPE_ASK = Object.freeze({
  title: 'Close without keeping what you typed?',
  message: 'What you typed here has not been saved.',
  confirmLabel: 'Close',
  cancelLabel: 'Keep editing',
});

// The lesson review, over a lesson that is kept nowhere yet: its Close and Back buttons ask this too (owner's Q489).
export const LEAVE_LESSON_ASK = Object.freeze({
  title: 'This lesson is not saved yet. Leave it?',
  confirmLabel: 'Leave without saving',
  cancelLabel: 'Stay',
});

export function useEscapeThatAsks(typed, close, ask = ESCAPE_ASK) {
  const { confirm } = useToast();
  return useCallback(async () => {
    if (typed && !(await confirm(ask))) return;
    close?.();
  }, [typed, close, ask, confirm]);
}
