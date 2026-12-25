import MathText from '../common/MathText.jsx';
import { PathQuestionStimulus } from '../student/PathQuestionStimulus.jsx';
import { equationEms, roundEquationLatex } from '../../platform/liveChallenge/roundEquationLatex.js';

/*
 * WHAT A CLASSIC ROUND'S QUESTION ASKS ABOUT, under its prompt on the
 * projector and the teacher's console: the equation of a round solved in the
 * algebra workspace (its prompt says only "Solve for x"), and the table,
 * graph, pairs, steps or list the question refers to. A student's own screen
 * draws the same card through the same PathQuestionStimulus.
 *
 * The equation is as large as the wall allows and never wider than its box: a
 * long one is drawn smaller, not cut off.
 *
 * The card has the page's own colours, so on the dark arena its text colour
 * is set here too: what inherits it (a graph's curve) would otherwise be
 * drawn white on white.
 */
export default function RoundQuestionMaterial({ question, projector = false }) {
  const latex = roundEquationLatex(question);
  const stimulus = question?.stimulus || null;
  if (!latex && !stimulus) return null;
  const largest = projector ? 'calc(8vh * var(--mm-text-scale, 1)), calc(84 * var(--mm-px))' : 'calc(26 * var(--mm-px))';
  return (
    <>
      {latex && (
        <div data-mm-round-equation="1" style={{ marginTop: projector ? 18 : 8, containerType: 'inline-size' }}>
          <MathText as="div" style={{ paddingBottom: '.35em', fontSize: `min(${largest}, calc(100cqi / ${equationEms(latex)}))` }}>{`$${latex}$`}</MathText>
        </div>
      )}
      {stimulus && (
        <div data-mm-round-stimulus="1" style={{ marginTop: 10, textAlign: 'left', color: 'var(--mm-text-strong)', ...(projector ? { zoom: stimulus.graph || stimulus.panels?.length ? 1 : 1.2 } : null) }}>
          <PathQuestionStimulus stimulus={stimulus} headingLevel={3} />
        </div>
      )}
    </>
  );
}
