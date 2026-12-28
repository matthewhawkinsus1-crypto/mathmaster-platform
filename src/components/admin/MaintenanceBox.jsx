import { useId, useState } from 'react';

/*
 * MAINTENANCE: THE FOUR REPAIR BOXES, PUT AWAY (the owner, 27 December 2026, Q608).
 *
 * Closed when the page opens. What needs attention is said outside it, in words, whether it is open or closed, so nothing
 * that asks for a person is folded away with the tools. The boxes stay mounted while it is closed: the last one reads its
 * own status as the page opens, as it did before, and what a check found is still there when the box is opened again.
 */
export default function MaintenanceBox({ attention = [], children }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  return (
    <section style={{ border: '1px solid var(--mm-border)', borderRadius: 12, padding: '14px 22px', marginBottom: 18, background: 'var(--mm-surface)', textAlign: 'left' }}>
      <h3 style={{ margin: 0 }}>
        <button type="button" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)} style={{ display: 'flex', alignItems: 'center', gap: 9, width: '100%', minHeight: 44, padding: 0, border: 0, background: 'transparent', color: 'var(--mm-text-strong)', font: 'inherit', textAlign: 'left', cursor: 'pointer' }}>
          <span aria-hidden="true" style={{ fontSize: 'calc(13 * var(--mm-px))' }}>{open ? '▾' : '▸'}</span>Maintenance
        </button>
      </h3>
      <p style={{ margin: '2px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(13.5 * var(--mm-px))', lineHeight: 1.55 }}>
        One-off checks and repairs: rosters, who can open a student&apos;s records, privacy on assignments, and students&apos; own controls.
      </p>
      {attention.length > 0 && (
        <div data-maintenance-attention style={{ marginTop: 10, padding: '10px 14px', border: '1px solid var(--mm-warning)', borderRadius: 9, background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', fontSize: 'calc(13.5 * var(--mm-px))', lineHeight: 1.55 }}>
          <strong>Needs attention</strong>
          <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
            {attention.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </div>
      )}
      <div id={bodyId} hidden={!open} style={open ? { marginTop: 16 } : undefined}>{children}</div>
    </section>
  );
}
