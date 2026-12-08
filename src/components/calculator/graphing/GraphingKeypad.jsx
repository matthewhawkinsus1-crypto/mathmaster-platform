import React, { useState } from 'react';
import { KEYPAD_TABS, keypadLayout, keypadTab } from '../../../platform/assessment/graphingCalculatorKeypad.js';
import { KeyboardHideIcon } from './calcIcons.jsx';

/*
 * THE GRAPHING CALCULATOR'S ON-SCREEN KEYS (Desmos-like calculator, phase 2).
 *
 * Three sets of keys — 123, f(x), ABC — as tabs, laid out from
 * graphingCalculatorKeypad.js: wide in the panel, seven across on a phone, so
 * every key is at least 44px (the platform's size for anything pressed). A key types into the line the student is on:
 * `onKey(key)` is handed exactly what a hardware key would have typed, so the
 * two cannot differ. Pressing a key never takes the cursor out of the line
 * (the press is cancelled before focus moves), and every key is a real button
 * with a name, so a keyboard and a screen reader reach it too.
 */
export default function GraphingKeypad({ baseId, onKey, onHide, narrow = false }) {
  const [tabId, setTabId] = useState(KEYPAD_TABS[0].id);
  const tab = keypadTab(tabId);
  // A phone's screen holds seven keys across at a size a thumb can press.
  const { columns, keys } = keypadLayout(tab, { narrow });
  // Each tab is its own Tab stop as well: a student who only knows Tab can reach all three.
  const tabKeys = (event) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const at = KEYPAD_TABS.findIndex((entry) => entry.id === tabId);
    const next = KEYPAD_TABS[(at + step + KEYPAD_TABS.length) % KEYPAD_TABS.length];
    setTabId(next.id);
    event.currentTarget.parentElement?.querySelector(`[data-keypad-tab="${next.id}"]`)?.focus();
  };
  return (
    <div className="gc-keys" data-graphing-keypad={tab.id}>
      <div className="gc-keys-bar">
        <div role="tablist" aria-label="Keys" className="gc-keys-tabs">
          {KEYPAD_TABS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="tab"
              id={`${baseId}-keys-tab-${entry.id}`}
              data-keypad-tab={entry.id}
              aria-selected={entry.id === tab.id}
              aria-controls={`${baseId}-keys-panel`}
              aria-label={entry.name}
              className="gc-keys-tab"
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => setTabId(entry.id)}
              onKeyDown={tabKeys}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <button type="button" className="gc-icon-button" aria-label="Hide the keys" onPointerDown={(event) => event.preventDefault()} onClick={onHide}>
          <KeyboardHideIcon />
        </button>
      </div>
      <div
        role="tabpanel"
        id={`${baseId}-keys-panel`}
        aria-labelledby={`${baseId}-keys-tab-${tab.id}`}
        className="gc-keys-grid"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {keys.map((entry, index) => (
          <button
            // The same key may sit on a tab twice (a bracket on ABC): its place is its key.
            key={`${tab.id}-${index}`} // eslint-disable-line react/no-array-index-key
            type="button"
            className="gc-key"
            data-key={entry.id}
            data-key-kind={entry.kind || 'symbol'}
            aria-label={entry.name}
            // Keep the cursor (and a phone's focus) in the line.
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => onKey(entry.key)}
          >
            {entry.glyph === 'fraction'
              ? <span className="gc-key-fraction" aria-hidden="true"><span /><span /></span>
              : <span aria-hidden="true">{entry.label}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
