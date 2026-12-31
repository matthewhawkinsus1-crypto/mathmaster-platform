import { useId, useState } from 'react';
import MathText from '../common/MathText.jsx';
import { exampleLine, exampleOnAssignment, MAX_EXAMPLE_BLANKS, MAX_NOTE_EXAMPLES } from '../../../functions/shared/notesExamples.mjs';
import { blanksIn, EXAMPLE_REFUSAL, makeExample, withLineHidden } from '../../platform/notes/makeExample.js';

/*
 * PRE-FLIGHT: FINISH THE EXAMPLE (NOTES_EXAMPLES). The teacher types an
 * equation, MathMaster works it out (makeExample.js), and the teacher ticks
 * what to hide. An equation it does not take adds nothing, and the teacher is
 * told which kinds it does. An example whose equation has since become a
 * problem in the lesson is named here: its card is not shown to students
 * (notesOf in functions/shared/classworkNotes.mjs).
 */
const REFUSED = Object.freeze({
  [EXAMPLE_REFUSAL.EMPTY]: 'Type an equation first.',
  [EXAMPLE_REFUSAL.KIND]: 'MathMaster cannot work this one out yet, so nothing was added. Today it takes equations in x with whole numbers, at most one x term and one number on each side, and one answer. For example: x + 4 = 9, 2x + 4 = -8 or 5x + 3 = 2x - 9. It does not take parentheses, fractions, decimals, other letters, powers or inequalities.',
  [EXAMPLE_REFUSAL.ON_ASSIGNMENT]: 'This equation is a problem in this lesson, so its example would give the answer. Nothing was added. Change a number and try again.',
  same: 'You already have this example.',
});

export default function NotesExamplesSetup({ examples, onChange, room, assignment, disabled, inputStyle, buttonStyle, small }) {
  const id = useId();
  const [typed, setTyped] = useState('');
  const [said, setSaid] = useState('');
  const full = examples.length >= Math.min(MAX_NOTE_EXAMPLES, room);
  const add = () => {
    const { example, refused } = makeExample(typed, assignment);
    const twice = example && examples.some(({ lines }) => lines[0] === example.lines[0]);
    if (refused || twice) {
      setSaid(REFUSED[refused || 'same']);
      return;
    }
    onChange([...examples, example]);
    setTyped('');
    setSaid(`Added ${example.lines[0]}. Tick what students fill in.`);
  };
  const fullText = room < MAX_NOTE_EXAMPLES ? 'There is no room for another card.' : `${MAX_NOTE_EXAMPLES} examples is the most.`;
  return (
    <div data-notes-examples-setup="" style={{ display: 'grid', gap: 10 }}>
      <label htmlFor={`${id}-equation`} style={{ fontWeight: 800, color: 'var(--mm-text-strong)' }}>Finish the example: type an equation, and MathMaster works out the steps.</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <input
          id={`${id}-equation`}
          data-notes-equation=""
          value={typed}
          disabled={disabled || full}
          placeholder="2x + 4 = -8"
          autoComplete="off"
          spellCheck={false}
          maxLength={60}
          onChange={(event) => { setTyped(event.target.value); setSaid(''); }}
          onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); add(); } }}
          style={{ ...inputStyle, flex: '1 1 180px', width: 'auto', minWidth: 0, minHeight: 44, boxSizing: 'border-box' }}
        />
        <button type="button" data-notes-example-add="" disabled={disabled || full} onClick={add} style={buttonStyle}>Add this example</button>
      </div>
      <p role="status" data-notes-example-said="" style={{ ...small, margin: 0, color: 'var(--mm-text)' }}>{[said, full ? fullText : ''].filter(Boolean).join(' ')}</p>
      {examples.map((example, at) => {
        const hidden = blanksIn(example);
        const hide = (index, on) => onChange(examples.map((other, place) => (place === at ? withLineHidden(example, index, on) : other)));
        return (
          <fieldset key={example.lines[0]} data-notes-example-made="" style={{ margin: 0, minWidth: 0, padding: 12, borderRadius: 8, border: '1px solid var(--mm-border)' }}>
            <legend style={{ padding: '0 6px', fontWeight: 800, color: 'var(--mm-text-strong)' }}>Example {at + 1}: tick what students fill in</legend>
            {exampleOnAssignment(example.lines[0], assignment) ? (
              <p data-notes-example-on-assignment="" role="status" style={{ margin: '0 0 8px', color: 'var(--mm-warning-text)', lineHeight: 1.5 }}>This equation is now a problem in this lesson, so students will not see this example.</p>
            ) : null}
            <div style={{ display: 'grid', gap: 2 }}>
              {example.lines.map((line, index) => {
                const { before, part, after, hidden: isHidden } = exampleLine(line);
                const drawn = <span>{before}<MathText>{`$${part}$`}</MathText>{after}</span>;
                return index === 0 ? <p key={index} style={{ margin: 0, padding: '8px 0', fontWeight: 700 }}>{drawn}</p> : (
                  <label key={index} style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44 }}>
                    <input type="checkbox" data-notes-hide={index} checked={isHidden} disabled={disabled || (!isHidden && hidden >= MAX_EXAMPLE_BLANKS)} onChange={(event) => hide(index, event.target.checked)} />
                    {drawn}
                  </label>
                );
              })}
            </div>
            <p style={{ ...small, margin: '4px 0 8px' }}>{hidden ? `Students fill in ${hidden}. ${MAX_EXAMPLE_BLANKS} is the most.` : 'Nothing is ticked, so students only read this example.'} In a sentence, they fill in the amount.</p>
            <button
              type="button"
              data-notes-example-remove=""
              disabled={disabled}
              aria-label={`Remove example ${at + 1}, ${example.lines[0]}`}
              onClick={() => { onChange(examples.filter((_, index) => index !== at)); setSaid(`Removed ${example.lines[0]}.`); }}
              style={buttonStyle}
            >
              Remove
            </button>
          </fieldset>
        );
      })}
    </div>
  );
}
