import { useId } from 'react';
import Dialog from '../../ui/Dialog.jsx';
import './SupportSheet.css';

/*
 * THE SUPPORT SHEET: one pop-up for the help a student opens on a question
 * (their Notes, the worked example), so none of it sits in the page with the
 * question and its answer.
 *
 * WHY A POP-UP (owner decision, 2026-12-02). Students opened a one-sentence
 * question and met a reference card, a hint panel, a worked example and
 * Guided Notes before the answer box: about 300 words and two screens of
 * scrolling. The page now holds the question and the work; this holds the
 * rest, one thing at a time, and goes away when it is closed.
 *
 * It is the platform's modal Dialog (ui/Dialog.jsx): focus moves in and is
 * kept in, Escape closes it, and focus goes back to the button that opened it
 * (`returnFocus`; the worked example sends it to the student's work instead).
 * A press on the dimmed page behind closes it too. A centred card on a
 * Chromebook or tablet and the whole screen on a phone (SupportSheet.css).
 * Drawn inside the question, position fixed, so it keeps the question's text
 * size and contrast supports and sits above Work View.
 */
export default function SupportSheet({
  title,
  tone = 'example',
  onClose,
  closeLabel = 'Close',
  returnFocus = true,
  initialFocusRef = null,
  footer = null,
  children,
  ...rest
}) {
  const titleId = useId();
  return (
    <div
      role="presentation"
      className="mm-support-sheet-backdrop"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.(event); }}
    >
      <Dialog
        aria-labelledby={titleId}
        onClose={onClose}
        returnFocus={returnFocus}
        initialFocusRef={initialFocusRef}
        className="mm-support-sheet"
        data-support-sheet={tone}
        data-sheet-tone={tone}
        {...rest}
      >
        <header className="mm-support-sheet__header">
          <h2 id={titleId} className="mm-support-sheet__title">{title}</h2>
          <button type="button" className="mm-support-sheet__close" data-support-sheet-close="" onClick={onClose}>{closeLabel}</button>
        </header>
        <div className="mm-support-sheet__body" data-support-sheet-body="">{children}</div>
        {footer ? <div className="mm-support-sheet__footer">{footer}</div> : null}
      </Dialog>
    </div>
  );
}
