import { Suspense, lazy, useId, useState } from 'react';
import MathText from '../common/MathText.jsx';
import { MAX_NOTE_CARDS, noteCard, noteLines, noteLinesFromTips, noteWarnings, picksAfterEdit } from '../../platform/notes/classworkNotes.js';

// "Watch it" for the cards (NOTES_WATCH_IT). It plays the lesson's examples to see which move, so it loads once notes are ticked.
const LazyWatchSetup = globalThis.__NOTES_WATCH_IT__ ? lazy(() => import('./NotesWatchSetup.jsx').catch(() => ({ default: () => null }))) : null;
// Finish-the-example cards (NOTES_EXAMPLES). It carries the step maker, so it loads once notes are ticked.
const LazyExamplesSetup = globalThis.__NOTES_EXAMPLES__ ? lazy(() => import('./NotesExamplesSetup.jsx').catch(() => ({ default: () => null }))) : null;

/*
 * PRE-FLIGHT: NOTES AT THE START OF CLASSWORK
 * (docs/plans/2026-12-22-guided-notes-design.md, section 7; CLASSWORK_NOTES).
 *
 * Off until the teacher ticks it. One line is one card, and [[ ]] around a
 * word makes the blank: typed by hand, or filled in from the tips the lesson
 * already has. A warning never stops the assignment.
 */
export default function ClassworkNotesSetup({ value, onChange, questions, disabled = false, legendStyle, fieldsetStyle, inputStyle, buttonStyle, lesson = null, assignment = null }) {
  const id = useId();
  const on = value?.on === true;
  const cards = Array.isArray(value?.cards) ? value.cards : [];
  const [text, setText] = useState(cards.join('\n'));
  const lines = noteLines(text);
  const watch = globalThis.__NOTES_WATCH_IT__ ? { watch: lines.map((_, index) => value?.watch?.[index] || '') } : {};
  // The finish-the-example cards go along with every change to the others.
  const examples = globalThis.__NOTES_EXAMPLES__ && Array.isArray(value?.examples) ? value.examples : [];
  const kept = globalThis.__NOTES_EXAMPLES__ && examples.length ? { examples } : {};
  const write = (next) => {
    setText(next);
    onChange({ on, cards: noteLines(next), ...(globalThis.__NOTES_WATCH_IT__ ? { watch: picksAfterEdit(lines, watch.watch, noteLines(next)) } : {}), ...kept });
  };
  const fromTips = noteLinesFromTips(questions).filter((line) => !lines.includes(line));
  const warnings = [
    ...noteWarnings(lines),
    ...(String(text).split('\n').filter((line) => line.trim()).length > MAX_NOTE_CARDS ? [`Only the first ${MAX_NOTE_CARDS} cards are used.`] : []),
    ...(globalThis.__NOTES_EXAMPLES__ && examples.length > MAX_NOTE_CARDS - lines.length ? [`Only ${MAX_NOTE_CARDS} cards are used, so ${examples.length - (MAX_NOTE_CARDS - lines.length) === 1 ? 'the last example is' : `the last ${examples.length - (MAX_NOTE_CARDS - lines.length)} examples are`} left out. Take out a card, or remove an example.`] : []),
  ];
  const small = { margin: '8px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5 };
  return (
    <fieldset data-classwork-notes-setup="" style={{ ...fieldsetStyle, textAlign: 'left' }}>
      <legend style={legendStyle}>Notes at the start of Classwork</legend>
      <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontWeight: 800, color: 'var(--mm-text-strong)' }}>
        <input type="checkbox" data-notes-on="" checked={on} disabled={disabled} onChange={(event) => onChange({ on: event.target.checked, cards: lines, ...watch, ...kept })} />
        Open Classwork with fill-in-the-word notes
      </label>
      <p style={small}>Not graded. Students work at their own pace and can go to Classwork at any time. The notes stay behind the Notes button in Classwork and Practice, never on a DOL, quiz or test.</p>
      {on ? (
        <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
          <label htmlFor={`${id}-cards`} style={{ fontWeight: 800, color: 'var(--mm-text-strong)' }}>One card on each line. Put [[ ]] around a word to make it a blank.</label>
          <textarea
            id={`${id}-cards`}
            data-notes-lines=""
            aria-describedby={`${id}-example`}
            rows={6}
            value={text}
            disabled={disabled}
            onChange={(event) => write(event.target.value)}
            style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', lineHeight: 1.5, resize: 'vertical' }}
          />
          <p id={`${id}-example`} style={{ ...small, margin: 0 }}>For example: An [[equation]] uses an equals sign to show that two expressions are equal.</p>
          {fromTips.length ? (
            <div><button type="button" data-notes-from-tips="" disabled={disabled} onClick={() => write([...lines, ...fromTips].join('\n'))} style={buttonStyle}>Add {fromTips.length} {fromTips.length === 1 ? 'card' : 'cards'} from this lesson’s tips</button></div>
          ) : null}
          {lines.length ? (
            <ol data-notes-preview="" aria-label="What students see" style={{ margin: 0, paddingLeft: 24, display: 'grid', gap: 6, lineHeight: 1.6 }}>
              {lines.map(noteCard).map((card, index) => (
                <li key={`${card.id}-${index}`}>{card.parts.map((part, at) => (typeof part === 'string'
                  ? <MathText key={at}>{part}</MathText>
                  : <span key={at} style={{ borderBottom: '2px solid var(--mm-primary)', padding: '0 10px', color: 'var(--mm-text-muted)' }}>{card.answers[part.blank]}</span>))}</li>
              ))}
            </ol>
          ) : globalThis.__NOTES_EXAMPLES__ && examples.length ? null : <p style={{ ...small, margin: 0 }}>With no cards, Classwork opens as usual.</p>}
          {globalThis.__NOTES_WATCH_IT__ && lines.length ? (
            <Suspense fallback={<p role="status" style={{ ...small, margin: 0 }}>Finding this lesson’s moving examples…</p>}>
              <LazyWatchSetup lesson={lesson} lines={lines} watch={watch.watch} disabled={disabled} onChange={(next) => onChange({ on, cards: lines, watch: next, ...kept })} inputStyle={inputStyle} small={small} buttonStyle={buttonStyle} />
            </Suspense>
          ) : null}
          {globalThis.__NOTES_EXAMPLES__ ? (
            <Suspense fallback={null}>
              <LazyExamplesSetup examples={examples} room={MAX_NOTE_CARDS - lines.length} assignment={assignment} disabled={disabled} onChange={(next) => onChange({ on, cards: lines, ...watch, examples: next })} inputStyle={inputStyle} small={small} buttonStyle={buttonStyle} />
            </Suspense>
          ) : null}
          {warnings.length ? <ul data-notes-warnings="" role="status" style={{ margin: 0, paddingLeft: 22, color: 'var(--mm-warning-text)', lineHeight: 1.6 }}>{warnings.map((line) => <li key={line}>{line}</li>)}</ul> : null}
        </div>
      ) : null}
    </fieldset>
  );
}
