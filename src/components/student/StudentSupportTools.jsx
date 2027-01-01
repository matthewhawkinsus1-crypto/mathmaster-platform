import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { studentSupportTools } from '../../studentSupport.js';
import { LANGUAGE_TOOLS, SUPPORT_TOOLS } from '../../platform/student/studentWords.js';

// The per-question tray (language tools) is its own chunk: a student with no
// language support never downloads it, its vocabulary or its language packs.
const SupportToolsTray = lazy(() => import('./supportTools/SupportToolsTray.jsx'));
// Set once a tray has been drawn: from then on it is on the page with its question.
let trayHasCome = false;
function TrayArrived({ children }) {
  // An effect: a render that is still waiting for the file never gets this far.
  useEffect(() => { trayHasCome = true; }, []);
  return children;
}

/*
 * THE TRAY'S PLACE IS KEPT WHILE ITS FILE IS ON THE WAY (2026-12-31).
 *
 * On a slow phone the row came after the question and moved the work under it
 * down 44px: a finger already on an operation came up on something else, and
 * the tap was lost. So the question that has to wait for the file holds a row
 * the size of the one that is coming, with the same names in it so that it
 * wraps where that one will. It is kept until the question changes, even if no
 * tool turns out to apply: giving the room back would move the work again.
 * Say it and Break it down are not counted: only the tray knows whether a
 * question has them.
 *
 * Unseen, unread and not buttons: hidden buttons in the page once trapped a
 * maths field's Shift+Tab (MobileViewportContainer.jsx).
 */
const PLACE = { gridArea: '1 / 1', visibility: 'hidden', pointerEvents: 'none', display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', alignSelf: 'start' };
const PLACE_NAME = { fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.04em' };
const PLACE_TOOL = { display: 'inline-flex', alignItems: 'center', boxSizing: 'border-box', minHeight: 44, padding: '7px 13px', fontFamily: 'Arial, sans-serif', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, lineHeight: 'normal', letterSpacing: 'normal' };
const canSpeak = () => typeof window !== 'undefined' && Boolean(window.speechSynthesis);

/** The names of the tools the coming row will most likely show, in its order. */
export const trayPlaceNames = ({ tools = [] } = {}, { includeReadAloud = true, readingParts = null, speech = canSpeak() } = {}) => [
  ...(tools.includes('translate') ? ['文A Translate'] : []),
  ...(tools.includes('vocabulary') ? ['📖 Vocabulary'] : []),
  ...(tools.includes('read-aloud') && speech && includeReadAloud ? ['🔊 Read aloud'] : []),
  ...(tools.includes('read-aloud') && speech && !includeReadAloud && readingParts?.length > 1 ? ['🔊 Read a part'] : []),
];

/*
 * SUPPORT TOOLS — what this student can use, in plain words.
 *
 * A student should not have to diagnose their own plan to get their supports.
 * Automatic supports are already on (a calmer screen, their own due date);
 * this panel lists the tools they can reach for and the materials their
 * teacher attached. It never says why: no program, no "accommodation", no
 * "modified". It renders nothing for a student with no student-facing tool.
 */

const WHERE = {
  'text-to-speech': 'Use 🔊 Read on any question.',
  calculator: 'Use 🧮 Calculator when a question allows it.',
  'graph-paper': 'Open ✎ Scratchpad — it opens on graph paper.',
  translation: 'Use 文A Translate under a question when it is ready in your language.',
  'glossary-lookup': 'Use 📖 Vocabulary under a question to see what math words mean.',
  'chunked-directions': 'Directions are shown as short steps under each question.',
  'sentence-frames': 'Use 💬 Help me say it when a question asks you to explain.',
};

/**
 * LANGUAGE TOOLS FOR ONE QUESTION — read aloud, translate, vocabulary and the
 * rest, under the task. Not the "Support tools" list below: that is the
 * student's own supports and their teacher's materials, and the two do not
 * share a name (studentWords.js, RUN-22).
 *
 * `entitlement` comes from platform/language/supportToolsEntitlement.js (from
 * the student's own profile, or on My Math Path from the server's applicable
 * list). Renders nothing — and loads nothing — when the student has no
 * language tool. Each tool appears only where this item or tool actually has
 * the resource behind it (see the tray).
 */
export function StudentSupportTray({ entitlement = null, ...props }) {
  // Whether this question had to wait for the tray: decided as it opens.
  const waited = useMemo(() => !trayHasCome, [props.itemKey]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!entitlement?.tools?.length) return null;
  const names = waited ? trayPlaceNames(entitlement, props) : [];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
      {names.length > 0 && (
        <div aria-hidden="true" data-support-tray-place="" style={PLACE}>
          <span className="mathmaster-support-tray-name" style={PLACE_NAME}>{LANGUAGE_TOOLS}</span>
          {names.map((name) => <span key={name} style={PLACE_TOOL}>{name}</span>)}
        </div>
      )}
      <div style={{ gridArea: '1 / 1', minWidth: 0 }}>
        <Suspense fallback={null}>
          <TrayArrived><SupportToolsTray entitlement={entitlement} {...props} /></TrayArrived>
        </Suspense>
      </div>
    </div>
  );
}

export default function StudentSupportTools({ profile = null, onResourceOpened = null, nowValue = null, className = '' }) {
  const [open, setOpen] = useState(false);
  const { tools, resources, any } = studentSupportTools(profile, { nowValue: nowValue ?? Date.now() });
  if (!any) return null;
  return (
    <div className={`mathmaster-support-tools${className ? ` ${className}` : ''}`} data-student-support-tools style={{ marginTop: 8 }}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        style={{ minHeight: 36, padding: '6px 12px', borderRadius: 999, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 800, cursor: 'pointer' }}
      >
        {SUPPORT_TOOLS} {open ? '▴' : '▾'}
      </button>
      {open && (
        <div role="region" aria-label={SUPPORT_TOOLS} style={{ marginTop: 8, padding: '10px 12px', borderRadius: 10, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', display: 'grid', gap: 8, textAlign: 'left', maxWidth: 520 }}>
          {tools.map((tool) => (
            <div key={tool.supportId} style={{ fontSize: 'calc(13 * var(--mm-px))' }}>
              <strong>{tool.label}</strong>{WHERE[tool.supportId] ? ` — ${WHERE[tool.supportId]}` : ''}
            </div>
          ))}
          {resources.length > 0 && (
            <div style={{ display: 'grid', gap: 4 }}>
              {resources.map((resource) => (
                <a
                  key={`${resource.supportId}-${resource.url}`}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onResourceOpened?.(resource.supportId)}
                  style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-primary-text)' }}
                >
                  {resource.group}: {resource.label} ↗
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
