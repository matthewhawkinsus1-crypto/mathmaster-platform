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
 * Dialog calls onClose only for Escape (ui/Dialog.jsx), so this is Escape's path alone.
 */
import { useCallback } from 'react';
import { useToast } from './Toast.jsx';

export const ESCAPE_ASK = Object.freeze({
  title: 'Close without keeping what you typed?',
  message: 'What you typed here has not been saved.',
  confirmLabel: 'Close',
  cancelLabel: 'Keep editing',
});

export function useEscapeThatAsks(typed, close) {
  const { confirm } = useToast();
  return useCallback(async () => {
    if (typed && !(await confirm(ESCAPE_ASK))) return;
    close?.();
  }, [typed, close, confirm]);
}
