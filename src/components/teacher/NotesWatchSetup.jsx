import { useEffect, useMemo, useState } from 'react';
import MathText from '../common/MathText.jsx';
import { toPlainMath } from '../common/mathSegments.js';
import { noteCard, noteLinesFromTips } from '../../platform/notes/classworkNotes.js';
import { keptPicks, noteExampleChoices, noteExampleForTip } from '../../platform/notes/noteExamples.js';

/*
 * PRE-FLIGHT: "WATCH IT" ON A NOTE CARD (NOTES_WATCH_IT). For each card, the
 * lesson question whose example it plays, or none. Only questions whose example
 * moves are listed, and of those only the ones with the same numbers for every
 * student (noteExamples.js), so the button is never on a card with nothing to watch.
 * No card gets one by itself: the teacher picks, or presses one button for the
 * cards made from the tips of a question with a moving example on that standard.
 *
 * A lesson changes after it is picked from: a question is edited, moved or taken
 * out. A pick that is no longer on the list is dropped here, and the teacher is
 * told which card lost it, so the list and the student's card always agree.
 */
// The problem alone, in a list that cannot typeset: "Solve 2x + 4 = -8 for x", "Graph the inequality y > 3x - 2".
const problem = (value) => toPlainMath(value).split(/: |\.(?: |$)/)[0].replace(/(\d) (?=[a-z]\b)/g, '$1').replace(/(?<=[a-z\d)])([+-])(?=\d)/g, ' $1 ');
const short = (value) => (value.length > 70 ? `${value.slice(0, 69).trimEnd()}…` : value);

export default function NotesWatchSetup({ lesson, lines, watch, onChange, disabled, inputStyle, buttonStyle, small }) {
  const choices = useMemo(() => noteExampleChoices(lesson), [lesson]);
  const matches = useMemo(() => {
    const found = {};
    for (const section of lesson?.sections || []) {
      if (section.role !== 'classwork') continue;
      for (const question of section.questions || []) {
        const id = noteExampleForTip(question, choices);
        if (id) for (const line of noteLinesFromTips([question])) found[line] ||= id;
      }
    }
    return found;
  }, [lesson, choices]);
  const [dropped, setDropped] = useState([]);
  // Nothing is dropped before the lesson is here to ask.
  const kept = lesson?.sections?.length ? keptPicks(watch, choices) : watch;
  const stale = lines.filter((_, index) => watch[index] && !kept[index]);
  const staleKey = stale.join('\n');
  useEffect(() => {
    if (!staleKey || disabled) return;
    setDropped((before) => [...new Set([...before, ...staleKey.split('\n')])]);
    onChange(kept);
    // The picks themselves are the trigger: the rest is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staleKey, disabled]);
  const lost = lines.flatMap((line, index) => ((stale.includes(line) || dropped.includes(line)) && !kept[index] ? [index + 1] : []));
  const lostNote = lost.length ? <p role="status" data-notes-watch-lost="" style={{ margin: 0, color: 'var(--mm-warning-text)', lineHeight: 1.5 }}>{lost.length === 1 ? `Card ${lost[0]} has` : `Cards ${lost.join(', ')} have`} no Watch it button now: the question picked before has changed. Pick another, or leave it.</p> : null;
  if (!choices.length) return <>{lostNote}<p data-notes-watch-setup="none" style={{ ...small, margin: 0 }}>No question in this lesson can be used here yet, so its cards have no Watch it button. It needs a moving example, and the same numbers for every student.</p></>;
  const waiting = lines.filter((line, index) => !watch[index] && matches[line]).length;
  return (
    <fieldset data-notes-watch-setup="" style={{ margin: 0, padding: '10px 12px', borderRadius: 10, border: '1px solid var(--mm-border)', display: 'grid', gap: 10, minWidth: 0 }}>
      <legend style={{ fontWeight: 800, color: 'var(--mm-text-strong)' }}>Watch it</legend>
      <p style={{ ...small, margin: 0 }}>A card can have a Watch it button. It plays a moving example like one of this lesson’s questions, with different numbers. Not graded. At the start of Classwork it is not marked at all. Opened from Notes on a question, it counts as help on that question, like any example.</p>
      {lostNote}
      {waiting ? (
        <div><button type="button" data-notes-watch-match="" disabled={disabled} onClick={() => onChange(lines.map((line, index) => watch[index] || matches[line] || ''))} style={buttonStyle}>Match {waiting} {waiting === 1 ? 'card' : 'cards'} for me</button></div>
      ) : null}
      {lines.map((line, index) => {
        const chosen = choices.find((choice) => choice.id === watch[index]);
        return (
          <label key={`${index}-${line}`} style={{ display: 'grid', gap: 4, minWidth: 0, lineHeight: 1.5 }}>
            <span>Card {index + 1}: <MathText>{noteCard(line).plain}</MathText></span>
            <select data-notes-watch-choice={index} disabled={disabled} value={chosen?.id || ''} onChange={(event) => onChange(lines.map((_, at) => (at === index ? event.target.value : watch[at] || '')))} style={{ ...inputStyle, width: '100%', maxWidth: '100%', minHeight: 44, boxSizing: 'border-box' }}>
              <option value="">No Watch it button</option>
              {choices.map((choice) => <option key={choice.id} value={choice.id}>{`${choice.place}. Plays: ${short(problem(choice.plays))}`}</option>)}
            </select>
          </label>
        );
      })}
    </fieldset>
  );
}
