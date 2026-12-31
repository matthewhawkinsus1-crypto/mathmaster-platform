import { Suspense, lazy, useId, useLayoutEffect, useRef, useState } from 'react';
import MathText from '../../components/common/MathText.jsx';
import { writeQuestionDraft } from '../../questionDraftStorage.js';
import useLocalDraftState from '../../useLocalDraftState.js';
import { SupportedTextActions } from '../supports/SupportedText.jsx';
import { SR_ONLY_STYLE } from '../../ui/srOnly.js';
import { blanksLeft, filledWords, noteCard, noteCards, notesRecord, placeWord } from './classworkNotes.js';

/*
 * THE NOTE CARDS A STUDENT FILLS IN (classworkNotes.js), one card at a time.
 *
 * Drawn in two places: at the start of Classwork (ClassworkNotesOpening.jsx)
 * and behind the Notes button. A word goes in with one press: the first empty
 * blank is waiting, or the student presses another. The right word stays; a
 * wrong one is "not yet", and after two the student can press Show me. No
 * dragging, no typing, no clock, no points. Next never waits for a card to be
 * finished.
 */
const button = {
  minHeight: 44, padding: '8px 16px', borderRadius: 999, border: '1px solid var(--mm-primary-border)', background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontWeight: 800, cursor: 'pointer',
};
export const primaryNotesButton = { ...button, border: '1px solid var(--mm-primary)', background: 'var(--mm-primary)', color: 'var(--mm-on-primary)' };

// "Watch it" (NOTES_WATCH_IT): the example, its player and all it needs, fetched by the press.
const LazyNotesWatch = globalThis.__NOTES_WATCH_IT__ ? lazy(() => import('./NotesWatch.jsx').catch(() => ({
  default: ({ onClose, buttonStyle }) => <p role="status" data-notes-watch-none="" style={{ margin: 0 }}>This example could not load. Your notes still work. <button type="button" onClick={onClose} style={buttonStyle}>Close</button></p>,
}))) : null;
// The question a card plays the example of, or null: the teacher's choice, while the lesson still has that question in
// Classwork or Practice (it may have been moved since).
const watchedQuestion = (watch, lines, card) => {
  const id = watch?.ids?.[lines.findIndex((line) => noteCard(line).id === card.id)];
  const question = id && watch.questions?.find((entry) => entry?.questionId === id);
  return question && (!question.activityRole || ['classwork', 'practice'].includes(question.activityRole)) ? question : null;
};

// A card with something to watch: the card and its button, or, once pressed, the example in the card's place, so it is
// seen whole on a phone. Close and "Back to the note" bring the card back as it was, and focus with it.
function WatchCard({ question, watch, onWatched, readAloud, translation, children, ...card }) {
  // Which card's example is open: another card is another example, and starts closed.
  const [openCard, setOpenCard] = useState(null);
  const id = card['data-notes-card'];
  const openRef = useRef(null);
  const close = () => { setOpenCard(null); setTimeout(() => openRef.current?.focus()); };
  if (question && openCard === id) {
    return (
      <Suspense fallback={<p role="status" style={{ margin: 0 }}>Loading the example…</p>}>
        <LazyNotesWatch question={question} watch={watch} readAloud={readAloud} translation={translation} onWatched={onWatched} onClose={close} buttonStyle={button} />
      </Suspense>
    );
  }
  return (
    <>
      <div {...card}>{children}</div>
      {question ? <div><button ref={openRef} type="button" data-notes-watch-it="" onClick={() => setOpenCard(id)} style={{ ...button, background: 'var(--mm-surface)' }}><span aria-hidden="true">▶ </span>Watch it</button></div> : null}
    </>
  );
}
const Card = globalThis.__NOTES_WATCH_IT__ ? WatchCard : 'div';

// A finish-the-example card (NOTES_EXAMPLES): the equation, each move and the equation after it, a line each.
function ExampleRows({ rows, drawPart }) {
  return (
    <div data-notes-example="" style={{ display: 'grid', gap: 6, fontSize: 'calc(20 * var(--mm-px))', lineHeight: 1.6, color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>
      {rows.map((row, at) => <p key={at} style={{ margin: 0, ...(at % 2 ? { fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text)' } : {}) }}>{row.map(drawPart)}</p>)}
    </div>
  );
}

// Its blank is typed: a number, a term such as 2x, or a whole line. A line with no equals sign is not a miss: the student is told what the blank is.
function TypedAnswer({ number, wantsLine, onTry, onSay, showMe }) {
  const id = useId();
  const [typed, setTyped] = useState('');
  const box = useRef(null);
  const shownFor = useRef(number);
  // The next blank, or one the student pressed: an empty box, ready to type in, before the next key.
  useLayoutEffect(() => {
    if (shownFor.current === number) return;
    shownFor.current = number;
    setTyped('');
    box.current?.focus();
  }, [number]);
  const check = (event) => {
    event.preventDefault();
    if (!typed.trim()) return onSay('Type your answer first.');
    if (wantsLine && !typed.includes('=')) return onSay('This blank is a whole line, with an equals sign in it.');
    return onTry(typed);
  };
  return (
    <form onSubmit={check} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
      <label htmlFor={id} style={{ fontWeight: 700 }}>Blank {number}{wantsLine ? ' (a whole line)' : ''}</label>
      <input
        ref={box}
        id={id}
        data-notes-type=""
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        maxLength={80}
        style={{ flex: '1 1 140px', maxWidth: 280, minWidth: 0, minHeight: 44, boxSizing: 'border-box', padding: '8px 12px', borderRadius: 8, border: '2px solid var(--mm-primary)', background: 'var(--mm-surface)', color: 'var(--mm-text-strong)', fontSize: 'calc(18 * var(--mm-px))' }}
      />
      <button type="submit" data-notes-check="" style={button}>Check</button>
      {showMe ? <button type="button" data-notes-show="" onClick={showMe} style={{ ...button, background: 'var(--mm-surface)' }}>Show me</button> : null}
    </form>
  );
}

export function ClassworkNotesCards({ lines, draftKey, readAloud = null, translation = null, finish = null, watch = null, onWatched = null }) {
  const cards = noteCards(lines);
  const [stored, setStored] = useLocalDraftState(draftKey, {}, { normalize: (value) => ({ value: notesRecord(value), issues: [] }) });
  const saved = notesRecord(stored);
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [misses, setMisses] = useState(0);
  const [said, setSaid] = useState('');
  const cardRef = useRef(null);
  const card = cards[Math.min(at, cards.length - 1)];
  if (!card) return null;
  const words = filledWords(card, saved);
  const empty = words.findIndex((word) => !word);
  const blank = chosen !== null && !words[chosen] ? chosen : empty;
  const place = (word, shown = false) => {
    const next = placeWord(saved, card, blank, word, { shown });
    if (!next) {
      setMisses(misses + 1);
      setSaid(globalThis.__NOTES_EXAMPLES__ && card.rows ? 'Not yet. Look at the line above, then try again.' : 'Not yet. Look at the board, then try another word.');
      return;
    }
    setStored(next, { edit: true });
    setChosen(null);
    setMisses(0);
    setSaid(`${shown ? (globalThis.__NOTES_EXAMPLES__ && card.rows ? 'It is' : 'The word is') : 'Yes,'} ${card.answers[blank]}. ${blanksLeft([card], next) ? 'Now the next blank.' : 'This card is done.'}`);
    // The word pressed may be gone now: the finished sentence is what comes next.
    if (!blanksLeft([card], next)) cardRef.current?.focus();
  };
  const go = (index) => { setAt(index); setChosen(null); setMisses(0); setSaid(''); cardRef.current?.focus(); };
  const last = at >= cards.length - 1;
  const left = blanksLeft(cards, saved);
  const spokenPart = (part) => (typeof part === 'string' ? part : (globalThis.__NOTES_EXAMPLES__ && part.math) || words[part.blank] || 'blank');
  const spoken = globalThis.__NOTES_EXAMPLES__ && card.rows ? card.rows.map((row) => row.map(spokenPart).join('').replace(/\.?$/, '.')).join(' ') : card.parts.map(spokenPart).join('');
  const drawPart = (part, index) => {
    if (typeof part === 'string') return <MathText key={index}>{part}</MathText>;
    if (globalThis.__NOTES_EXAMPLES__ && part.math) return <MathText key={index}>{'$' + part.math + '$'}</MathText>;
    const word = words[part.blank];
    if (word) return <strong key={index} data-notes-filled="" style={{ padding: '2px 8px', borderRadius: 8, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' }}><MathText>{globalThis.__NOTES_EXAMPLES__ && card.rows ? '$' + word + '$' : word}</MathText></strong>;
    const waiting = part.blank === blank;
    return (
      <button
        key={index}
        type="button"
        data-notes-blank={part.blank}
        aria-pressed={waiting}
        aria-label={`Blank ${part.blank + 1} of ${card.answers.length}, empty`}
        onClick={() => { setChosen(part.blank); setMisses(0); setSaid(''); }}
        style={{ minWidth: 96, minHeight: 44, margin: '0 4px', verticalAlign: 'middle', borderRadius: 8, border: `2px ${waiting ? 'solid' : 'dashed'} var(--mm-primary)`, background: 'var(--mm-surface)', cursor: 'pointer' }}
      />
    );
  };
  return (
    <section data-classwork-notes="" aria-label="Notes" style={{ display: 'grid', gap: 14, minWidth: 0, textAlign: 'left' }}>
      <p ref={cardRef} tabIndex={-1} data-notes-place="" style={{ margin: 0, fontWeight: 800, color: 'var(--mm-primary-text)' }}>Notes · {at + 1} of {cards.length}</p>
      {globalThis.__NOTES_PROGRESS__ ? <p data-notes-seen="" style={{ margin: 0, lineHeight: 1.5, color: 'var(--mm-text-muted)' }}>Your teacher can see when you finish and how often you use Show me.</p> : null}
      <Card {...(globalThis.__NOTES_WATCH_IT__ ? { question: watchedQuestion(watch, lines, card), watch, onWatched, readAloud, translation } : {})} data-notes-card={card.id} style={{ display: 'grid', gap: 14, padding: '18px 16px', borderRadius: 14, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface-tint)', minWidth: 0 }}>
        {globalThis.__NOTES_EXAMPLES__ && card.rows ? <ExampleRows rows={card.rows} drawPart={drawPart} /> : (
          <p style={{ margin: 0, fontSize: 'calc(20 * var(--mm-px))', lineHeight: 2.1, color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>
            {card.parts.map(drawPart)}
          </p>
        )}
        {globalThis.__NOTES_EXAMPLES__ && card.rows && empty >= 0 ? (
          <TypedAnswer key={card.id} number={blank + 1} wantsLine={card.answers[blank].includes('=')} onTry={place} onSay={setSaid} showMe={misses >= 2 ? () => place(card.answers[blank], true) : null} />
        ) : null}
        {empty >= 0 && !(globalThis.__NOTES_EXAMPLES__ && card.rows) ? (
          <div role="group" aria-label={`Words for blank ${blank + 1}`} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {card.bank.map((word) => (
              <button key={word} type="button" data-notes-word={word} onClick={() => place(word)} style={button}><MathText>{word}</MathText></button>
            ))}
            {misses >= 2 ? <button type="button" data-notes-show="" onClick={() => place(card.answers[blank], true)} style={{ ...button, background: 'var(--mm-surface)' }}>Show me</button> : null}
          </div>
        ) : null}
        <SupportedTextActions text={spoken} readAloud={readAloud} translation={translation} label="this note" />
      </Card>
      <p role="status" data-notes-said="" style={said ? { margin: 0, fontWeight: 700, lineHeight: 1.5, color: 'var(--mm-text)' } : SR_ONLY_STYLE}>{said}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        {at > 0 ? <button type="button" data-notes-back="" onClick={() => go(at - 1)} style={button}>Back</button> : null}
        {!last ? <button type="button" data-notes-next="" onClick={() => go(at + 1)} style={primaryNotesButton}>Next note</button> : null}
        {finish ? finish({
          last,
          left,
          // Written here and now: these cards leave the page with this press, before a state change could save it.
          start: () => writeQuestionDraft(draftKey, { ...saved, started: true }, { edit: true }),
        }) : null}
      </div>
    </section>
  );
}

export default ClassworkNotesCards;
