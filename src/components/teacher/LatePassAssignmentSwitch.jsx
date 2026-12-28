import React, { useId } from 'react';
import { LATE_PASS_CHOICE } from '../../platform/rewards/latePassAssignmentPolicy.js';

/*
 * The Late Passes switch in Assignment Review, beside the Practice Passes
 * switch (docs/plans/2026-12-04-late-pass.md, phase 4). What it stores is
 * latePassAssignmentPolicy.js's; the server reads it when a pass is used.
 *
 * `applies: false` (a quiz, a test or a Test Cycle): no choice is offered, and
 * one line says why.
 */

const OPTIONS = [
  { value: LATE_PASS_CHOICE.DEFAULT, label: 'Yes (not if it is a make-up)' },
  { value: LATE_PASS_CHOICE.ALLOW, label: 'Yes, even as a make-up' },
  { value: LATE_PASS_CHOICE.OFF, label: 'No' },
];

export default function LatePassAssignmentSwitch({ applies, choice, onChange, fieldsetStyle = {}, legendStyle = {} }) {
  const id = useId();
  const muted = { color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5 };
  return (
    <fieldset style={fieldsetStyle} data-preflight-late-passes>
      <legend style={legendStyle}>Late Passes</legend>
      {applies ? (
        <>
          <label htmlFor={`${id}-choice`} style={{ fontWeight: 800, display: 'block' }}>Can a student use a Late Pass on this assignment?</label>
          <select
            id={`${id}-choice`}
            value={choice || LATE_PASS_CHOICE.DEFAULT}
            onChange={(event) => onChange(event.target.value)}
            style={{ marginTop: 6, minHeight: 44, width: '100%', maxWidth: 360, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', color: 'var(--mm-text)' }}
          >
            {OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <p style={{ margin: '10px 0 0', ...muted }}>
            {globalThis.__LATE_PASS_CHOICES__
              ? 'A Late Pass gives one student more time on Classwork and Practice, as the class settings say. The Warm-Up and exit ticket stay closed. Make-ups are off unless you choose “even as a make-up”. Turning this off does not undo a pass already used.'
              : 'A Late Pass reopens Classwork and Practice for one student for 24 hours. The Warm-Up and exit ticket stay closed. Make-ups are off unless you choose “even as a make-up”. Turning this off does not undo a pass already used.'}
          </p>
        </>
      ) : (
        <p style={{ margin: 0, ...muted }}>Never on a quiz, a test or a Test Cycle. Students use the retest instead.</p>
      )}
    </fieldset>
  );
}
