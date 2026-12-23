import { Suspense, lazy, useRef } from 'react';

/*
 * THE PARTS ONLY THE ASSIGNMENTS LIST AND THE ASSIGNMENT PAGE SHARE: the tabs
 * and the Late Pass confirm step. Home draws neither, and these are not in its
 * first load (StudentNextParts.jsx has what all three share).
 */

const UseLatePassDialog = lazy(() => import('../rewards/UseLatePassDialog.jsx'));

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
