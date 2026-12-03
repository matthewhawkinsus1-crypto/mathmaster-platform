import { useEffect, useState } from 'react';
import MathText from '../../../components/common/MathText.jsx';
import { SupportedTextActions } from '../SupportedText.jsx';
import { useAskTeacherControl } from '../AskTeacherControl.jsx';
import { authoredLineFor } from '../../language/authoredSupportText.js';
import { PENDING_RUNG_TEXT, hintCostSentence } from './hintCopy.js';

/*
 * THE PLATFORM HINT PANEL — opened from the work bar's Hint control (and the
 * Work View Help drawer) on every question type.
 *
 * Shows only what the student asked for: hints already revealed, a button for
 * the next one when its release rule allows (questionHints.js hintRelease),
 * "Try a similar one" (a worked sibling problem, similarProblem.js) and
 * "Ask my teacher". Revealing a hint or opening the worked example is
 * recorded by the caller (QuestionEngine) as hintUsed / workedExampleUsed.
 * Rendered only where hints are allowed and the question is still open.
 *
 * THE WORKED EXAMPLE IS OFFERED HERE AND PLAYED IN A POP-UP (WE-A,
 * WORKED_EXAMPLES.md; owner decision 2026-12-02). "Try a similar one" asks
 * the caller for it (`onOpenSimilar`); the caller plays it in ExampleDialog,
 * over the page, so the panel and the question under it stay as they were.
 * `similar` is the example on offer ({ prompt, steps, answer };
 * examplePlayer.js workedExampleFor), or null wherever the section shows
 * none: the caller decides, and with null nothing of it is offered.
 * `similarOpen` says it is playing now, so the offer is not made twice.
 *
 * WHAT IT COSTS, SAID ONCE (HELP-17): "Hints never lower your grade. Your
 * teacher can see you used one." — or the host's own sentence where a hint
 * does cost something (`costNote`: Recovery practice, HELP-4).
 *
 * "WHAT MIGHT HAVE GONE WRONG?" (HELP-2, D2): after a miss, the diagnosis the
 * box below holds back while the question is open, as a rung the student asks
 * for (`diagnosis`: { onShow, shown }). The caller records it like a hint and
 * offers it only where hints are allowed (questionHints.js diagnosisHint).
 *
 * WHERE NOTHING FITS (HELP-23). When every rung is a fallback (source
 * 'generic': no teacher, family or tool hint is left), the hints are about
 * the kind of question, not this one, and the panel says so and points to the
 * teacher — only where the teacher can be asked (Ask is wired), so the
 * sentence never points at a button that is not there, and not while the hand
 * is up (the button below is then "Cancel my help request").
 *
 * WHILE THE TOOL'S RUNGS ARE ON THEIR WAY (hint-ladder timing). A rung the
 * student asked for before the tool on screen had published its own is
 * `pending` (questionHints.js hintLadderView): in its place the panel says the
 * hint is loading, and shows the rung once the tool's are here — never the
 * fallback it may not be. A tool that takes longer than PENDING_RUNG_WAIT_MS
 * shows the rung the ladder has by then (read again once the tool is there),
 * so nobody waits on a load that does not come. Until the rungs are here
 * (`rungsPending`) the ladder is not known to be only fallbacks, so the
 * pointer above is not shown either.
 */
export const PENDING_RUNG_WAIT_MS = 4000;

// The teacher's own words for this hint in the student's language, or null.
const teachersWords = (hint, translation) => {
  const line = authoredLineFor(hint?.translations, translation?.language);
  return line ? { text: line } : null;
};

const button = {
  minHeight: 40,
  padding: '8px 14px',
  borderRadius: 999,
  border: '1px solid var(--mm-primary-border)',
  background: 'var(--mm-primary-soft)',
  color: 'var(--mm-primary-text)',
  fontWeight: 800,
  cursor: 'pointer',
};

export default function HintPanel({
  hints = [],
  revealed = 0,
  release = { canRevealNext: false, waitingForAttempt: false },
  onReveal = null,
  similar = null,
  similarOpen = false,
  onOpenSimilar = null,
  askTeacher = null,
  readAloud = null,
  translation = null,
  onSupportEvidence = null,
  costNote = null,
  diagnosis = null,
  rungsPending = false,
}) {
  const shown = hints.slice(0, revealed);
  const awaiting = shown.some((hint) => hint?.pending === true);
  const [waitedOut, setWaitedOut] = useState(false);
  useEffect(() => {
    if (!awaiting || waitedOut) return undefined;
    const timer = setTimeout(() => setWaitedOut(true), PENDING_RUNG_WAIT_MS);
    return () => clearTimeout(timer);
  }, [awaiting, waitedOut]);
  const loading = (hint) => hint?.pending === true && !waitedOut;
  // "Ask my teacher": a raised hand in class, a question left for the teacher
  // outside it (AskTeacherControl.jsx).
  const ask = useAskTeacherControl(askTeacher, button);
  // On a DOL (no hints) the panel holds only "Ask my teacher", and says
  // nothing about hints (PR #462 review m9).
  const askOnly = !hints.length && !similar;
  const fallbackOnly = !rungsPending && hints.length > 0 && hints.every((hint) => hint.source === 'generic');
  const diagnosisShown = diagnosis?.shown?.text ? diagnosis.shown : null;
  const diagnosisOffered = !diagnosisShown && typeof diagnosis?.onShow === 'function';
  // ONE THING AT A TIME (student pass 3, HELP-21). The worked example plays
  // in a pop-up of its own (ExampleDialog.jsx), so the hints a student has
  // read stay as they are under it: nothing here folds or moves when it opens.
  const hintList = (list, start) => (
    <ol start={start + 1} style={{ margin: 0, paddingLeft: 22, display: 'grid', gap: 10 }}>
      {list.map((hint, offset) => {
        const index = start + offset;
        if (loading(hint)) {
          return (
            <li key={`hint-${index}`} data-hint-source="pending" style={{ lineHeight: 1.55, color: 'var(--mm-text-muted)' }}>
              <span role="status">{PENDING_RUNG_TEXT}</span>
            </li>
          );
        }
        // Focus comes here when a press reveals it (hintPanelFocusTarget): the
        // button pressed is usually gone. Not a live region, so read once.
        return (
          <li key={`hint-${index}`} data-hint-source={hint.source} tabIndex={-1} style={{ lineHeight: 1.55 }}>
            <MathText>{hint.text}</MathText>
            {/* A hint the teacher wrote carries their own words for a language
                they translated it into (authoredSupportText.js); Translate shows
                them, if they keep the hint's mathematics. */}
            <SupportedTextActions text={hint.text} readAloud={readAloud} translation={translation} label={`hint ${index + 1}`} onEvidence={onSupportEvidence} authored={teachersWords(hint, translation)} />
          </li>
        );
      })}
    </ol>
  );
  return (
    <section aria-label="Hints" data-hint-panel="" data-hint-sources={hints.map((hint) => hint.source || '').join(' ')} tabIndex={-1} style={{ textAlign: 'left', color: 'var(--mm-text)', display: 'grid', gap: 12 }}>
      {shown.length ? (
        hintList(shown, 0)
      ) : askOnly ? (
        <p style={{ margin: 0, color: 'var(--mm-text-muted)' }}>Stuck? Ask your teacher to come over. Asking does not change your score.</p>
      ) : (
        <p style={{ margin: 0, color: 'var(--mm-text-muted)' }}>A hint points you at the next move without giving the answer.</p>
      )}
      {/* Focus comes here once it is asked for (hintPanelFocusTarget): its
          button goes. Not a live region, so read once. */}
      {diagnosisShown ? (
        <div data-miss-diagnosis-hint={diagnosisShown.source || ''} tabIndex={-1} style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface-tint)', lineHeight: 1.55 }}>
          <strong style={{ display: 'block', marginBottom: 4, color: 'var(--mm-primary-text)' }}>What might have gone wrong</strong>
          <MathText>{diagnosisShown.text}</MathText>
          <SupportedTextActions text={diagnosisShown.text} readAloud={readAloud} translation={translation} label="what might have gone wrong" onEvidence={onSupportEvidence} />
        </div>
      ) : null}
      {fallbackOnly && ask.button && !askTeacher?.requested ? (
        <p data-hint-fallback-ask="" style={{ margin: 0, color: 'var(--mm-text-muted)' }}>These hints are general, not written for this question. For help with this one, ask your teacher with the button below.</p>
      ) : null}
      {askOnly ? null : (
        <p data-hint-cost-note="" style={{ margin: 0, color: 'var(--mm-text-muted)', fontWeight: 700 }}>{hintCostSentence(costNote)}</p>
      )}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        {release.canRevealNext && (
          <button type="button" style={button} onClick={onReveal}>
            {revealed ? 'Show the next hint' : 'Show a hint'}
          </button>
        )}
        {diagnosisOffered && (
          <button type="button" data-miss-diagnosis-offer="" style={button} onClick={diagnosis.onShow}>What might have gone wrong?</button>
        )}
        {release.waitingForAttempt && !shown.some(loading) && (
          <span role="status" style={{ color: 'var(--mm-text-muted)', fontWeight: 700 }}>Try again with that hint — the next one opens after your next try.</span>
        )}
        {similar && !similarOpen && (
          <button type="button" style={button} onClick={onOpenSimilar}>Try a similar one</button>
        )}
        {ask.button}
      </div>
      {ask.status}
    </section>
  );
}
