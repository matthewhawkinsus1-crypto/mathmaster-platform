import React from 'react';

/*
 * Every extension this student holds, in one place on Grades, the screen a
 * family reads together (owner 2026-11-30). One sentence each: the days they
 * were marked absent, how much that added, and their last day to turn it in.
 */
export default function MyExtensions({ wordsByAssignmentId = {} }) {
  const rows = Object.entries(wordsByAssignmentId || {}).map(([assignmentId, words]) => ({ assignmentId, ...words }));
  if (!rows.length) return null;
  return (
    <section
      aria-labelledby="my-extensions-heading"
      data-my-extensions
      style={{ boxSizing: 'border-box', width: '100%', minWidth: 0, margin: '12px 0', padding: '12px clamp(10px, 3vw, 16px)', borderRadius: 12, border: '1px solid var(--mm-info-border)', background: 'var(--mm-info-bg)', textAlign: 'left' }}
    >
      <h2 id="my-extensions-heading" style={{ margin: '0 0 8px', fontSize: 'calc(16 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-info-text)' }}>
        Extra time for absences ({rows.length})
      </h2>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
        {rows.map((row) => (
          <li key={row.assignmentId} data-my-extension={row.assignmentId} style={{ fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.45, color: 'var(--mm-text)', overflowWrap: 'anywhere' }}>
            <strong>{row.title}: </strong>{row.text}
          </li>
        ))}
      </ul>
    </section>
  );
}
