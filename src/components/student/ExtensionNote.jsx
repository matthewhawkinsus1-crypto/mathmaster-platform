import React from 'react';

/*
 * Why this student has more time, under the due date it explains (owner
 * 2026-11-30: the student, and a parent looking with them, sees that it
 * happened and why). The words come from extensionReasons.mjs; nothing is drawn
 * for work that has no extension.
 */
export default function ExtensionNote({ words = null }) {
  if (!words?.why) return null;
  return (
    <div
      data-extension-note
      style={{
        marginTop: 8, padding: '8px 10px', borderRadius: 8, background: 'var(--mm-info-bg)', border: '1px solid var(--mm-info-border)',
        color: 'var(--mm-info-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.45, textAlign: 'left', overflowWrap: 'anywhere',
      }}
    >
      <strong>More time: </strong>{words.text}
    </div>
  );
}
