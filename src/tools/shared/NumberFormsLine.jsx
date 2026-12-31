import React from 'react';

/*
 * The forms the number boxes below it take, in the owner's words (Q243). The
 * grader behind them reads exactly these: toolMath/shared/exactEntry.mjs.
 */
export default function NumberFormsLine() {
  return (
    <p data-number-forms="" style={{ margin: '0 0 10px', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.4, fontWeight: 600, color: 'var(--mm-text-muted)' }}>
      Write a decimal, a fraction or a square root.
    </p>
  );
}
