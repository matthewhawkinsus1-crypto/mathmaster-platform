/*
 * "CHOOSE A QUESTION", BY KEYBOARD (WCAG 3.2.2, On Input).
 *
 * A closed list changes its value on every arrow key, and the page used to go
 * to each question it passed: one press opened the next question and put the
 * cursor in its answer box, so nobody could read down the list. Now the arrows
 * only move through the list, and Enter goes. A choice made in the open list,
 * by mouse, finger or keyboard, goes at once, as before.
 *
 * Leaving the list without Enter leaves the student where they were, and the
 * list says that question again.
 */
import { useId, useRef, useState } from 'react';
import { SR_ONLY_STYLE } from '../../ui/srOnly.js';

// Under the row of controls and over the page, so nothing moves when it shows. The list and its two notes stand
// in that row (a grid) with nothing around them: on a phone the row hides its list, and a wrapper would keep a place.
const ENTER_NOTE_STYLE = {
  position: 'absolute', justifySelf: 'center', alignSelf: 'end', transform: 'translateY(calc(100% + 4px))', zIndex: 3, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap',
  background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', border: '1px solid var(--mm-primary-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800,
};

// `onChange` is a list's own, called when a question is chosen, not when one is only looked at.
export default function QuestionChooser({ 'aria-label': label, value, onChange, children }) {
  const [looking, setLooking] = useState(null);
  // True from a key that moves through the closed list until something else happens.
  const steppingRef = useRef(false);
  const hintId = useId();
  const waiting = looking !== null && looking !== String(value);
  const go = (next) => { steppingRef.current = false; setLooking(null); onChange({ target: { value: next } }); };
  return (
    <>
      <select
        aria-label={label}
        aria-describedby={hintId}
        value={looking ?? value}
        onPointerDown={() => { steppingRef.current = false; }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && waiting) { event.preventDefault(); go(looking); return; }
          // Space, and Alt with an arrow, open the list; Shift and Tab do nothing to it.
          steppingRef.current = !event.altKey && event.key !== ' ' && event.key !== 'Enter';
        }}
        onChange={(event) => { if (steppingRef.current) setLooking(event.target.value); else go(event.target.value); }}
        onBlur={() => { steppingRef.current = false; setLooking(null); }}
      >
        {children}
      </select>
      <span id={hintId} style={SR_ONLY_STYLE}>Use the arrow keys to look through the questions, then press Enter to open one.</span>
      {waiting && <span aria-hidden="true" style={ENTER_NOTE_STYLE}>Press Enter to go</span>}
    </>
  );
}
