import React from 'react';

// The row of numbered steps above the one stage a phone draws (see
// bridgeStageSteps.js). Each step is a real button, 44px square, named for its
// stage and its state ("Step 2: General form, correct"). A step that is done
// carries a tick, the current one a heavier border and aria-current, a locked
// one a padlock and a dashed border and is disabled: three shapes, so the row
// reads the same in forced colours and without colour vision.

const stepButton = {
  position: 'relative',
  minWidth: 44,
  minHeight: 44,
  padding: '0 8px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 3,
  borderRadius: 999,
  border: '1px solid var(--mm-tint-border)',
  background: 'var(--mm-surface)',
  color: 'var(--mm-text-strong)',
  fontWeight: 800,
  fontSize: 'calc(15 * var(--mm-px))',
  cursor: 'pointer',
};

const Padlock = () => (
  <svg aria-hidden="true" focusable="false" width="0.8em" height="0.8em" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
    <path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" />
  </svg>
);

// `label` names the row for a screen reader; the free-order board
// (LinearMultipleRepresentationsBoard.jsx) draws the same row with its own.
export default function BridgeStageSteps({ steps, onSelect, label = 'Steps of this bridge' }) {
  const current = steps.find((step) => step.current);
  return (
    <nav aria-label={label} data-bridge-steps="" style={{ margin: '0 0 12px' }}>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        {steps.map((step) => (
          <li key={step.id}>
            <button
              type="button"
              data-bridge-step={step.id}
              data-bridge-step-state={step.locked ? 'locked' : step.done ? 'done' : 'open'}
              aria-label={step.label}
              aria-current={step.current ? 'step' : undefined}
              disabled={step.locked}
              onClick={() => onSelect(step.id)}
              style={{
                ...stepButton,
                border: step.current ? '3px solid var(--mm-primary-text)' : step.locked ? '1px dashed var(--mm-tint-border)' : stepButton.border,
                background: step.done ? 'var(--mm-success-bg)' : stepButton.background,
                color: step.locked ? 'var(--mm-text-muted)' : stepButton.color,
                cursor: step.locked ? 'default' : 'pointer',
              }}
            >
              {step.locked ? <Padlock /> : null}
              {step.done ? <span aria-hidden="true">✓</span> : null}
              <span aria-hidden="true">{step.number}</span>
            </button>
          </li>
        ))}
      </ol>
      {current ? (
        <p data-bridge-step-count="" style={{ margin: '8px 0 0', fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
          Step {current.number} of {steps.length}
        </p>
      ) : null}
    </nav>
  );
}
