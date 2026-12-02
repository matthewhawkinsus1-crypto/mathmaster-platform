import { createElement as h } from 'react';
import { MIN_TOUCH_TARGET_PX } from '../../platform/mobile/mobileInteractionFoundation.js';
import { practiceQuestionLabel } from '../../platform/recovery/sectionRecoveryDoor.js';

/*
 * WHAT A CLOSED SECTION'S TAB OPENS INSIDE THE ASSIGNMENT.
 *
 * A closed Warm-Up or exit ticket with a second try is no longer a dead end
 * in the navigator: pressing its tab draws this under the tabs. A Recovery
 * still locked says exactly what unlocks it (the bar, where the student
 * stands, which practice counts, until when) and its first button goes to
 * that practice: the assignment's own counting Practice question when one is
 * open now, else the Recovery's "Practice for …" questions. A Recovery that
 * can be started or continued says so, with the button that does it.
 *
 * Presentational. Every word and number arrives in `door`
 * (platform/recovery/sectionRecoveryDoor.js), which is built from the same
 * summary the result page's panel renders, so this can never offer what the
 * server would refuse.
 *
 * It arrives with the student's Recovery decisions
 * (app/student/studentRecoveryKit.js), so no assignment's first load carries
 * it, and it is there whenever there is a door to draw. That kit is imported
 * by node tests, which cannot read JSX: hence createElement.
 */

const button = (primary) => ({
  appearance: 'none',
  WebkitAppearance: 'none',
  fontFamily: 'inherit',
  minHeight: MIN_TOUCH_TARGET_PX,
  padding: '8px 16px',
  borderRadius: 10,
  border: `1px solid ${primary ? 'var(--mm-primary)' : 'var(--mm-border-strong)'}`,
  background: primary ? 'var(--mm-primary)' : 'var(--mm-surface)',
  color: primary ? 'var(--mm-on-primary)' : 'var(--mm-text-strong)',
  fontWeight: 900,
  fontSize: 'calc(14 * var(--mm-px))',
  cursor: 'pointer',
});

const shell = {
  display: 'grid',
  gap: 8,
  margin: 0,
  padding: '10px 12px',
  borderRadius: 12,
  border: '2px solid var(--mm-success-border)',
  background: 'var(--mm-success-subtle)',
  color: 'var(--mm-text)',
  textAlign: 'left',
  fontSize: 'calc(13.5 * var(--mm-px))',
  lineHeight: 1.45,
};

// How far along the unlock is: the right answers counted, of those required.
const unlockMeter = ({ correct, required }) => h('div', {
  role: 'meter',
  'aria-label': 'Right answers toward unlocking',
  'aria-valuemin': 0,
  'aria-valuemax': required,
  'aria-valuenow': Math.min(correct, required),
  'aria-valuetext': `${correct} of ${required} right`,
  'data-section-door-meter': '',
  style: { display: 'flex', alignItems: 'center', gap: 10 },
},
h('div', { style: { flex: '1 1 auto', height: 10, borderRadius: 999, background: 'var(--mm-surface-muted)', border: '1px solid var(--mm-border)', overflow: 'hidden' } },
  h('div', { style: { width: `${required ? Math.min(100, Math.round((correct / required) * 100)) : 0}%`, height: '100%', background: 'var(--mm-primary)' } })),
h('strong', { style: { flex: '0 0 auto', color: 'var(--mm-text-strong)', fontSize: 'calc(14 * var(--mm-px))' } }, `${correct} of ${required} right`));

export default function SectionDoorNote({
  door = null,
  // The assignment's own counting Practice question that is open now
  // ({ storageIndex, number }), or null when there is none.
  practiceQuestion = null,
  onGoToPractice = null,
  onOpenRecovery = null,
  onClose = null,
}) {
  if (!door) return null;
  const toPractice = !door.direct && practiceQuestion && onGoToPractice;
  return h('section', { 'data-section-door-note': door.kind, 'aria-label': door.title, style: shell },
    h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 } },
      // Announced when the tab is pressed: the tab keeps focus, as a locked
      // tab's reason always has (RUN-8).
      h('div', { role: 'status', style: { display: 'grid', gap: 6, minWidth: 0, overflowWrap: 'anywhere' } },
        h('strong', { style: { fontSize: 'calc(15 * var(--mm-px))', color: 'var(--mm-text-strong)' } }, door.title),
        h('span', null, door.lines[0])),
      onClose && h('button', {
        type: 'button',
        onClick: onClose,
        'aria-label': 'Close this note',
        style: { ...button(false), flex: '0 0 auto', minWidth: MIN_TOUCH_TARGET_PX, padding: 0, fontSize: 'calc(18 * var(--mm-px))' },
      }, '×')),
    door.progress && unlockMeter(door.progress),
    ...door.lines.slice(1).map((line) => h('p', { key: line, style: { margin: 0, overflowWrap: 'anywhere' } }, line)),
    door.until && h('p', { 'data-section-door-until': '', style: { margin: 0, fontWeight: 800, color: 'var(--mm-text-strong)' } }, door.until),
    h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
      toPractice && h('button', { type: 'button', 'data-section-door-action': 'question', onClick: onGoToPractice, style: button(true) }, practiceQuestionLabel(practiceQuestion)),
      onOpenRecovery && h('button', { type: 'button', 'data-section-door-action': door.kind, onClick: onOpenRecovery, style: button(!toPractice) }, door.actionLabel)));
}
