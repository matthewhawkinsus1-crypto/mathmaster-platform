import { Suspense, lazy, useRef } from 'react';
import HiddenGradeMask from '../HiddenGradeMask.jsx';
import './studentNextScreens.css';

/*
 * THE SMALL PARTS THE NEW VIEW'S SCREENS SHARE (the student view build, slice
 * 3): the chip, the one number, the tabs, and the Late Pass confirm step.
 * Presentational: what each says is decided in
 * src/platform/student/nextView/studentNextWork.js.
 */

const UseLatePassDialog = lazy(() => import('../rewards/UseLatePassDialog.jsx'));

/** A status: a symbol for the eye and the words that say the same, never colour alone. */
export function NextChip({ chip }) {
  return (
    <span className={`svn-chip svn-chip--${chip.kind}`} data-next-chip={chip.kind}>
      <span aria-hidden="true">{chip.icon}</span>{chip.text}
    </span>
  );
}

/** The one number, or the words in its place. A held grade is words whether or not grades are hidden. */
export function NextGrade({ grade, hidden = false }) {
  if (grade.kind === 'held') return <span className="svn-held" data-next-grade="held">{grade.text}</span>;
  if (grade.kind === 'none') return <span className="svn-muted" data-next-grade="none"><span aria-hidden="true">—</span><span className="svn-sr">No grade yet</span></span>;
  return <span className="svn-grade" data-next-grade="number">{hidden ? <HiddenGradeMask /> : grade.text}</span>;
}

/**
 * Real tabs: one Tab stop, the arrow keys, Home and End move and select, and
 * each tab controls the one panel (`panelId`).
 */
export function NextTabs({ label, tabs, active, onSelect, panelId, className = '' }) {
  const buttons = useRef(new Map());
  const move = (event) => {
    const index = tabs.findIndex((tab) => tab.id === active);
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined || index < 0) return;
    event.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    onSelect(target.id);
    buttons.current.get(target.id)?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className={`svn-tabs ${className}`.trim()} onKeyDown={move}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          ref={(node) => { if (node) buttons.current.set(tab.id, node); else buttons.current.delete(tab.id); }}
          type="button"
          role="tab"
          id={`${panelId}-tab-${tab.id}`}
          aria-selected={tab.id === active}
          aria-controls={panelId}
          tabIndex={tab.id === active ? 0 : -1}
          className="svn-tab"
          onClick={() => onSelect(tab.id)}
        >
          {tab.label}{tab.count !== undefined && <> <span className="svn-tab__n">{tab.count}</span></>}
        </button>
      ))}
    </div>
  );
}

/** Today's Late Pass confirm step, on one assignment. It asks the server before anything is spent. */
export function NextLatePassDialog({ start, latePass, nowValue, onClose }) {
  if (!start || !latePass.onCheck || !latePass.onUse) return null;
  return (
    <Suspense fallback={null}>
      <UseLatePassDialog
        start={start}
        passesHeld={latePass.passesHeld}
        onCheck={latePass.onCheck}
        onUse={async (input) => { const result = await latePass.onUse(input); latePass.refresh(); return result; }}
        onClose={onClose}
        nowMs={nowValue}
      />
    </Suspense>
  );
}

export const nextSupportClass = (presentation = {}) => [
  'svn-page',
  presentation?.largeText ? 'mathmaster-support-large-text' : '',
  presentation?.highContrast ? 'mathmaster-support-high-contrast' : '',
].filter(Boolean).join(' ');
