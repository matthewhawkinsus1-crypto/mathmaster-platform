import { Suspense, lazy } from 'react';
import MathText from '../../../components/common/MathText.jsx';
import { SupportedTextActions } from '../SupportedText.jsx';
import SupportSheet from '../SupportSheet.jsx';
import QuestionSupplementBoundary from '../../../QuestionSupplementBoundary.jsx';
import { EXAMPLE_COULD_NOT_LOAD_TEXT, EXAMPLE_USE_THE_STEPS_TEXT } from '../hints/hintCopy.js';

// The step-through player, loaded when an example is opened: a page that
// shows none (Home, a DOL, a quiz, a test) never fetches it.
const WorkedExamplePlayer = lazy(() => import('./WorkedExamplePlayer.jsx'));

/*
 * THE WORKED EXAMPLE'S POP-UP (owner decision, 2026-12-02).
 *
 * The example used to play inside the Hint panel, in the page above the
 * question: with the reference card and the panel's own words it put the
 * answer box two screens down. It now plays here, in a SupportSheet over the
 * page, one step at a time, and the page under it holds only the question.
 *
 * Opened two ways, both decided by the caller (QuestionEngine, by the
 * section's rules in examplePlayer.js): by itself before the first Classwork
 * question on a new skill (`openedByItself`), where the close button is
 * "Skip to my question"; and when the student asks ("Try a similar one").
 * Closing it any way (Your turn, Skip, Close, Escape, a press outside) is
 * `onDone`: the caller folds it away and puts the cursor in the student's own
 * work, so focus is not sent back to an opener here.
 *
 * If the player's chunk cannot be fetched, or cannot render, only the player
 * is replaced: the whole example as a list, in the same sheet.
 */
export const EXAMPLE_DIALOG_TITLE = 'A similar problem, worked out';
export const EXAMPLE_SKIP_LABEL = 'Skip to my question';

// The example as one list, for when the step-through player cannot load.
const stepText = (step) => (step && typeof step === 'object' ? [step.show, step.why].filter(Boolean).join(' ') : String(step ?? ''));
function WholeExample({ example, readAloud, translation, onSupportEvidence }) {
  const steps = (Array.isArray(example?.steps) ? example.steps : []).map(stepText).filter(Boolean);
  const answer = example?.source === 'authored' ? '' : String(example?.answer ?? '');
  return (
    <div data-example-whole="" style={{ display: 'grid', gap: 8 }}>
      <p role="status" style={{ margin: 0, color: 'var(--mm-text-muted)' }}>{EXAMPLE_COULD_NOT_LOAD_TEXT}</p>
      <MathText as="p" style={{ margin: 0, fontWeight: 700 }}>{example?.prompt}</MathText>
      <ol style={{ margin: 0, paddingLeft: 22, display: 'grid', gap: 6 }}>
        {steps.map((step, index) => <li key={`ex-${index}`} style={{ lineHeight: 1.55 }}><MathText>{step}</MathText></li>)}
      </ol>
      {answer ? <p style={{ margin: 0, fontWeight: 800 }}>Answer: <MathText>{answer}</MathText></p> : null}
      <p style={{ margin: 0, color: 'var(--mm-text-muted)' }}>{EXAMPLE_USE_THE_STEPS_TEXT}</p>
      <SupportedTextActions text={[example?.prompt, ...steps, answer ? `Answer: ${answer}` : ''].filter(Boolean).join(' ')} readAloud={readAloud} translation={translation} label="the worked example" onEvidence={onSupportEvidence} />
    </div>
  );
}

export default function ExampleDialog({
  example = null,
  openedByItself = false,
  onDone = null,
  whyThisStep = false,
  spotTheMistake = null,
  onSpotTheMistake = null,
  // { context, draftKey, resetKey } for the record of a player that could not
  // load (QuestionSupplementBoundary); the question goes on either way.
  failure = null,
  readAloud = null,
  translation = null,
  onSupportEvidence = null,
}) {
  if (!example) return null;
  return (
    <SupportSheet
      title={EXAMPLE_DIALOG_TITLE}
      tone="example"
      onClose={onDone}
      closeLabel={openedByItself ? EXAMPLE_SKIP_LABEL : 'Close'}
      returnFocus={false}
      data-example-dialog=""
      data-similar-example=""
    >
      <QuestionSupplementBoundary
        stage="worked-example"
        context={failure?.context}
        draftKey={failure?.draftKey}
        resetKey={failure?.resetKey}
        fallback={<WholeExample example={example} readAloud={readAloud} translation={translation} onSupportEvidence={onSupportEvidence} />}
      >
        <Suspense fallback={<p role="status" style={{ margin: 0, color: 'var(--mm-text-muted)' }}>Loading the example…</p>}>
          <WorkedExamplePlayer
            MathText={MathText}
            SupportedTextActions={SupportedTextActions}
            example={example}
            readAloud={readAloud}
            translation={translation}
            onSupportEvidence={onSupportEvidence}
            whyThisStep={whyThisStep}
            spotTheMistake={spotTheMistake}
            onSpotTheMistake={onSpotTheMistake}
            onYourTurn={onDone}
            openedByItself={openedByItself}
          />
        </Suspense>
      </QuestionSupplementBoundary>
    </SupportSheet>
  );
}
