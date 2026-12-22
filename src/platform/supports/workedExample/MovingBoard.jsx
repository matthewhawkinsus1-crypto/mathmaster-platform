import { useEffect, useRef, useState } from 'react';
import { HOLD_MS, MOVE_MS, SLOW_TIMES, beatDelay, lastBeatOf, pictureAt } from './movingPlan.js';

/*
 * A STEP THAT MOVES (docs/plans/2026-12-22-moving-mini-explanations-design.md).
 *
 * The same move the still board shows, acted out: the tile lands on both
 * sides, what cancels is crossed out, the new line appears. Two short lines
 * sit under it, the move and its why. Off as shipped; the player draws this
 * only where the build defines globalThis.__MOVING_EXPLANATIONS__ as true.
 *
 * IT MOVES ONLY WHEN ASKED. A step plays when the student presses Next, then
 * stops. "Play" goes on through the steps until Pause, a question, or the
 * end. Nothing loops, and an example that opens by itself opens on the
 * problem, which does not move.
 *
 * THE PICTURE IS DECORATION (aria-hidden): the step's own sentence is in the
 * live region, whole, from the start, so a screen reader hears the move and
 * its result at once and nothing is announced as it moves. Everything is in
 * the page from the first beat and only fades or slides, so nothing below it
 * jumps. With "reduce motion" asked for on the device, or "No movement"
 * ticked, a step is simply there, finished. What is crossed out has a line
 * through it and a tile has an edge: colour is never the only sign.
 *
 * It imports only React and its own plan, as the player does (first load).
 */
export const PLAY_LABEL = 'Play';
export const PAUSE_LABEL = 'Pause';
export const REPLAY_LABEL = 'Watch this step again';
export const SLOWER_LABEL = 'Slower';
export const STILL_LABEL = 'No movement';
export const MORE_LABEL = 'More ways to see it';
export const WORDS_LABEL = 'The steps in words';

const REDUCE = '(prefers-reduced-motion: reduce)';
const motionQuery = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(REDUCE) : null);

// What the student chose stays for the next example, until the page is left.
const chosen = { slow: false, still: false };

/** The player's moving state. `position` and `asking` are the player's own. */
export function useMovingExample({ slides, position, forward, asking }) {
  const [deviceStill, setDeviceStill] = useState(() => motionQuery()?.matches === true);
  const [slow, setSlow] = useState(chosen.slow);
  const [still, setStill] = useState(chosen.still);
  const [playing, setPlaying] = useState(false);
  const [drawn, setDrawn] = useState({ position, asking, beat: 0, moving: false });
  useEffect(() => {
    const query = motionQuery();
    if (!query?.addEventListener) return undefined;
    const changed = (event) => setDeviceStill(event.matches === true);
    query.addEventListener('change', changed);
    return () => query.removeEventListener('change', changed);
  }, []);
  const stage = slides[position]?.board?.stage || null;
  const last = lastBeatOf(stage);
  const noMotion = deviceStill || still;
  let now = drawn;
  if (drawn.position !== position || drawn.asking !== asking) {
    // A step reached by going forward plays; one gone back to is there, finished.
    const plays = forward && !asking && !noMotion && last > 0;
    now = { position, asking, beat: plays ? 0 : last, moving: plays };
    setDrawn(now);
  }
  return {
    offered: slides.some((slide) => slide.board?.stage),
    at: position,
    stage,
    last,
    deviceStill,
    noMotion,
    slow,
    still,
    playing,
    asking,
    // Turned off part-way, the step is finished at once.
    beat: noMotion ? last : Math.min(now.beat, last),
    moving: now.moving && !noMotion,
    setBeat: (beat) => setDrawn({ position, asking, beat, moving: beat < last }),
    setMoving: (moving) => setDrawn({ ...now, moving }),
    setPlaying,
    setSlow: (value) => { chosen.slow = value; setSlow(value); },
    setStill: (value) => { chosen.still = value; setStill(value); if (value) setPlaying(false); },
  };
}

const row = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', columnGap: 10, alignItems: 'center' };
const side = { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 4, minWidth: 0 };
const eased = (still, slow, what) => (still ? 'none' : what.map((name) => `${name} ${Math.round(MOVE_MS * (slow ? SLOW_TIMES : 1))}ms cubic-bezier(0.2, 0.8, 0.2, 1)`).join(', '));
const mathsOf = (latex) => ['$', latex, '$'].join('');

function Struck({ on, still, slow }) {
  return (
    <span
      data-moving-strike={on ? 'on' : 'off'}
      style={{ position: 'absolute', left: -2, right: -2, top: '50%', borderTop: '3px solid var(--mm-accent-text)', transform: `rotate(-14deg) scaleX(${on ? 1 : 0})`, transition: eased(still, slow, ['transform']) }}
    />
  );
}

/*
 * A STEP ON THE PLANE. The player's own figure (PlaneFigure), with what the
 * step adds coming in one part at a time: the rise, the run, the point, the
 * line from that point, the shading. The figure keeps its name in words, the
 * finished picture's; the step's sentence is above it.
 */
function MovingPlane({ MathText, slide, moving, Figure }) {
  const { board } = slide;
  const { stage } = board;
  const { shown } = pictureAt(stage, moving.beat);
  const still = moving.noMotion || moving.beat === 0;
  const arrive = (what, index, [x, y]) => {
    const isNew = what.startsWith('arrow') || stage[what].includes(index);
    if (!isNew) return undefined;
    const there = shown.includes(what);
    return {
      opacity: there ? 1 : 0,
      // Shading fades in; the rest grows from where it starts.
      ...(what === 'regions' ? {} : { transform: `scale(${there ? 1 : 0})`, transformOrigin: `${x}px ${y}px` }),
      transition: eased(still, moving.slow, ['opacity', 'transform']),
    };
  };
  return (
    <div data-moving-board={board.kind} data-moving-beat={moving.beat} data-moving-last={moving.last} data-moving-parts={stage.parts.join(' ')} style={{ display: 'grid', gap: 10, minWidth: 0 }}>
      {/* The step's words come first: under the picture, a phone would hide them. */}
      <p data-moving-words="" style={{ margin: 0, fontWeight: 700, lineHeight: 1.55, overflowWrap: 'anywhere' }}><MathText>{slide.show}</MathText></p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-start', minWidth: 0 }}>
        <div style={{ flex: '0 1 18rem', minWidth: 0 }}><Figure plane={board.plane} arrive={arrive} /></div>
        {slide.why ? <p data-example-why="" className="mm-example-why" style={{ flex: '1 1 12rem', minWidth: 0 }}><strong>Why: </strong><MathText>{slide.why}</MathText></p> : null}
      </div>
    </div>
  );
}

export function MovingBoard({ MathText, slide, moving, Figure }) {
  if (slide.board.stage.kind === 'plane') return <MovingPlane MathText={MathText} slide={slide} moving={moving} Figure={Figure} />;
  const { board } = slide;
  const { stage } = board;
  const picture = pictureAt(stage, moving.beat);
  // Back to the first beat is a cut, not a rewind.
  const still = moving.noMotion || moving.beat === 0;
  const { slow } = moving;
  const arrives = (there, from) => ({ opacity: there ? 1 : 0, transform: there ? 'none' : from, transition: eased(still, slow, ['opacity', 'transform']) });
  const lines = stage.kind === 'lines';
  return (
    <div data-moving-board={board.kind} data-moving-beat={moving.beat} data-moving-last={moving.last} style={{ display: 'grid', gap: 10, minWidth: 0 }}>
      <div
        aria-hidden="true"
        data-moving-stage=""
        style={{ display: 'grid', gap: 8, minWidth: 0, padding: '14px 10px', borderRadius: 12, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', fontSize: 'calc(20 * var(--mm-px))', fontWeight: 700, overflowX: 'auto', overflowY: 'hidden' }}
      >
        {lines ? (
          <>
            <div style={side}><MathText>{mathsOf(board.before)}</MathText></div>
            <div data-moving-line="applied" style={{ ...side, ...arrives(picture.landed, 'translateY(-24px)') }}><MathText>{mathsOf(board.applied)}</MathText></div>
          </>
        ) : (
          <>
            <div style={row}>
              {stage.sides.map((part, index) => (
                <span key={index} data-moving-side={index ? 'right' : 'left'} style={{ ...side, order: index ? 3 : 1 }}>
                  {part.terms.map((term, place) => (
                    <span key={place} data-moving-term={term.gone ? 'cancels' : 'stays'} style={{ position: 'relative', opacity: term.gone && picture.struck ? 0.6 : 1, transition: eased(still, slow, ['opacity']) }}>
                      <MathText>{mathsOf(term.latex)}</MathText>
                      {term.gone ? <Struck on={picture.struck} still={still} slow={slow} /> : null}
                    </span>
                  ))}
                </span>
              ))}
              <span style={{ order: 2 }}><MathText>{mathsOf('=')}</MathText></span>
            </div>
            <div style={row}>
              {stage.sides.map((part, index) => (
                <span key={index} style={{ ...side, order: index ? 3 : 1, ...(stage.operation === 'divide' ? { borderTop: `2px solid ${picture.landed ? 'currentColor' : 'transparent'}`, paddingTop: 6 } : {}) }}>
                  <span
                    data-moving-tile={picture.landed ? 'landed' : 'waiting'}
                    style={{ position: 'relative', padding: '2px 10px', borderRadius: 10, border: '2px solid var(--mm-accent-text)', background: 'var(--mm-accent-soft)', color: 'var(--mm-accent-text)', ...arrives(picture.landed, 'translateY(-30px)') }}
                  >
                    <MathText>{mathsOf(stage.tile)}</MathText>
                    {part.tileGone ? <Struck on={picture.struck} still={still} slow={slow} /> : null}
                  </span>
                </span>
              ))}
              <span style={{ order: 2, visibility: 'hidden' }}><MathText>{mathsOf('=')}</MathText></span>
            </div>
          </>
        )}
        <div data-moving-line="after" style={{ ...(lines ? side : row), padding: '8px 4px', borderRadius: 10, border: '1px solid var(--mm-primary-border)', borderLeft: '4px solid var(--mm-primary)', background: 'var(--mm-primary-soft)', ...arrives(picture.result, 'translateY(-14px)') }}>
          {lines ? <MathText>{mathsOf(board.after)}</MathText> : (
            <>
              <span style={side}><MathText>{mathsOf(stage.after[0])}</MathText></span>
              <MathText>{mathsOf('=')}</MathText>
              <span style={side}><MathText>{mathsOf(stage.after[1])}</MathText></span>
            </>
          )}
        </div>
      </div>
      <p aria-hidden="true" data-moving-words="" style={{ margin: 0, fontWeight: 800, lineHeight: 1.55 }}><MathText>{board.label}</MathText></p>
      <p data-moving-spoken="" className="mm-visually-hidden"><MathText>{slide.show}</MathText></p>
    </div>
  );
}

const option = { display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44 };

/** Play, Pause, watch again, and what a student may turn off. It also keeps the time: one timer, and only while something plays. */
/** Play or Pause, in the bar with Back and Next so it is always in view; it keeps the one timer. */
export function MovingPlay({ moving, slides, onNext, onRestart, buttonStyle }) {
  const { at, beat, last, playing, asking, slow, noMotion, moving: stepMoving } = moving;
  const atEnd = slides[slides.length - 1]?.index === at;
  const running = stepMoving || playing;
  // The newest calls, so a redraw for any other reason does not start the wait over.
  const latest = useRef(null);
  useEffect(() => { latest.current = { moving, onNext }; });
  useEffect(() => {
    // "Why this step?" is the student's to answer, and the last step is the end: "Play" stops at both.
    if (playing && (asking || (atEnd && beat >= last))) latest.current.moving.setPlaying(false);
    if (asking) return undefined;
    if (stepMoving && beat < last) {
      const timer = setTimeout(() => latest.current.moving.setBeat(beat + 1), beatDelay(beat, slow));
      return () => clearTimeout(timer);
    }
    if (!playing || atEnd) return undefined;
    const timer = setTimeout(() => latest.current.onNext(), Math.round(HOLD_MS * (slow ? SLOW_TIMES : 1)));
    return () => clearTimeout(timer);
  }, [at, beat, last, playing, asking, slow, stepMoving, atEnd]);
  const press = () => {
    if (running) { moving.setPlaying(false); moving.setMoving(false); return; }
    if (atEnd && beat >= last) onRestart();
    else if (beat < last) moving.setMoving(true);
    moving.setPlaying(true);
  };
  return noMotion || asking ? null : (
    <button type="button" data-moving-play={running ? 'pause' : 'play'} onClick={press} style={{ ...buttonStyle, minWidth: 64, padding: '8px 12px' }}>{running ? PAUSE_LABEL : PLAY_LABEL}</button>
  );
}

/** Under the step: watch it again, and the other ways to see it. */
export function MovingControls({ MathText, moving, slides, hideWhys, buttonStyle }) {
  const { last, asking, slow, noMotion } = moving;
  return (
    <div data-moving-controls="" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-start', minWidth: 0 }}>
      {noMotion || asking || !last ? null : (
        <button type="button" data-moving-again="" onClick={() => { moving.setPlaying(false); moving.setBeat(0); }} style={buttonStyle}>{REPLAY_LABEL}</button>
      )}
      <details data-moving-words-list="" style={{ minWidth: 0, flex: '1 1 12rem' }}>
        <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', cursor: 'pointer', fontWeight: 700, color: 'var(--mm-primary-text)' }}>{MORE_LABEL}</summary>
        {moving.deviceStill ? null : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            <label style={option}><input type="checkbox" data-moving-slower="" checked={slow} onChange={(event) => moving.setSlow(event.target.checked)} />{SLOWER_LABEL}</label>
            <label style={option}><input type="checkbox" data-moving-still="" checked={moving.still} onChange={(event) => moving.setStill(event.target.checked)} />{STILL_LABEL}</label>
          </div>
        )}
        <p style={{ margin: '4px 0', fontWeight: 700 }}>{WORDS_LABEL}</p>
        <ol style={{ margin: 0, paddingLeft: 22, display: 'grid', gap: 6, overflowWrap: 'anywhere' }}>
          {slides.filter((slide) => slide.kind === 'step').map((slide) => (
            <li key={slide.index} style={{ lineHeight: 1.55 }}><MathText>{[slide.show, hideWhys ? '' : slide.why].filter(Boolean).join(' ')}</MathText></li>
          ))}
        </ol>
      </details>
    </div>
  );
}
