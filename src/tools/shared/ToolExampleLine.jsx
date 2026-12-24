import React from 'react';

/** "For example …" above an empty answer box, in the words the multi-answer boxes use. */
export default function ToolExampleLine({ example, id }) {
  return example ? (
    <p id={id} data-tool-example="" style={{ margin: '4px 0 6px', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.4, fontWeight: 600, color: 'var(--mm-text-muted)' }}>
      For example <strong style={{ color: 'var(--mm-text)' }}>{example}</strong>.
    </p>
  ) : null;
}
