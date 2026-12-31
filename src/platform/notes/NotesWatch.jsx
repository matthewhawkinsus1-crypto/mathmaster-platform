import { Component, useEffect, useMemo, useRef } from 'react';
import MathText from '../../components/common/MathText.jsx';
import { SupportedTextActions } from '../supports/SupportedText.jsx';
import WorkedExamplePlayer from '../supports/workedExample/WorkedExamplePlayer.jsx';
import { exampleMoves, noteExampleFor } from './noteExamples.js';

/*
 * "WATCH IT" ON A NOTE CARD (NOTES_WATCH_IT). The worked-example player, in
 * place of the card: it starts to play, and its own buttons pause it, play
 * it again, slow it down or stop it moving. A device that asks for less motion
 * gets the finished steps, one press at a time. Loaded when the button is
 * pressed. Nothing here is graded or kept. `onWatched` is told once when an
 * example is shown: a question whose Notes button opened this marks it as help.
 */
class WatchBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }

  static getDerivedStateFromError() { return { failed: true }; }

  render() { return this.state.failed ? <NothingToWatch /> : this.props.children; }
}

export const NothingToWatch = () => <p role="status" data-notes-watch-none="" style={{ margin: 0, lineHeight: 1.5 }}>This example cannot be shown right now. Your notes still work.</p>;

export default function NotesWatch({ question, watch, readAloud = null, translation = null, onWatched = null, onClose, buttonStyle }) {
  // The lesson may have changed since the teacher picked: an example that no longer moves is not played here.
  const example = useMemo(() => { const found = noteExampleFor(question, watch); return exampleMoves(found) ? found : null; }, [question, watch]);
  const shown = Boolean(example);
  useEffect(() => { if (shown) onWatched?.(); /* Once for this example: onWatched is new on every render. */ }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  const headingRef = useRef(null);
  const playerRef = useRef(null);
  const sectionRef = useRef(null);
  // The button pressed is gone (and the page is tall enough from the first step to bring the whole example up): the example's name takes its place, and the buttons come next.
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); sectionRef.current?.scrollIntoView?.({ block: 'start' }); }, []);
  // The press asked to watch, so its Play is pressed too. A device that asks for less motion has no Play: nothing starts.
  useEffect(() => { playerRef.current?.querySelector('[data-moving-play="play"]')?.click(); }, []);
  return (
    <section ref={sectionRef} data-notes-watch="" aria-label="Watch it" style={{ display: 'grid', gap: 12, minWidth: 0, scrollMarginTop: 8, alignContent: 'start', minHeight: 'min(calc(100dvh - 190px), 540px)' }}>
      {/* One Back and one Next at a time: the notes' own row, and what was last said of the card, wait until the card is back. */}
      <style>{'[data-classwork-notes]:has(> [data-notes-watch]) > :is([data-notes-said], :last-child) { display: none !important }'}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <p ref={headingRef} tabIndex={-1} style={{ margin: 0, fontWeight: 800, color: 'var(--mm-primary-text)' }}>Watch one worked out</p>
        <button type="button" data-notes-watch-close="" onClick={onClose} style={buttonStyle}>Close</button>
      </div>
      <div ref={playerRef} style={{ minWidth: 0 }}><WatchBoundary>
        {example
          ? <WorkedExamplePlayer MathText={MathText} SupportedTextActions={SupportedTextActions} example={example} readAloud={readAloud} translation={translation} onYourTurn={onClose} />
          : <NothingToWatch />}
      </WatchBoundary></div>
    </section>
  );
}
