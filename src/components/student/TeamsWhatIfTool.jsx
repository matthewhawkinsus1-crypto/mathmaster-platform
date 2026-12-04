import React, { useId, useMemo, useState } from 'react';
import {
  buildStepsWhatIfRequest,
  describeStepsWhatIfAnswer,
  realisticBoxes,
  sandboxBoxes,
} from '../../platform/student/teamsNextStepsModel.js';
import { teamsButton, teamsButtonOff, teamsChip, teamsInput, teamsSmall } from './teamsGradeStyles.js';

/*
 * THE WHAT-IF TOOL: WHAT I CAN STILL EARN, AND "TRY ANY SCORE".
 *
 * Two ways to ask the server what some scores would give:
 *
 *   What I can still earn   a box for each piece of work the student can
 *                           still do. One make-up that raises two grades is
 *                           one box. The server holds every grade to its
 *                           limit, so nothing impossible is shown.
 *   Try any score           a box for every grade that counts, 0 to full
 *                           marks, graded work included. It opens only after
 *                           the student reads the server's warning and ticks
 *                           that they understand. Its answer is always called
 *                           pretend, with the realistic average beside it.
 *
 * It adds nothing up and changes no grade. The tick is kept for this visit
 * to the page only. This file loads when the student opens the what-if.
 */

const MODE = Object.freeze({ REAL: 'real', SANDBOX: 'sandbox' });

function Boxes({ id, boxes, entries, errors, onType }) {
  return boxes.map((box, index) => {
    // By position: a key is the server's and may hold any character.
    const inputId = `${id}-box-${index}`;
    const error = errors[box.id] || null;
    return (
      <div key={box.id} data-teams-what-if-box={box.id} style={{ display: 'grid', gap: 4 }}>
        <label htmlFor={inputId} style={{ fontSize: 'calc(14 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>{box.label}</label>
        <input
          id={inputId}
          type="number"
          inputMode="decimal"
          min={box.min}
          max={box.max}
          value={entries[box.id] ?? ''}
          onChange={(event) => onType(box.id, event.target.value)}
          aria-describedby={`${inputId}-hint${error ? ` ${inputId}-error` : ''}`}
          aria-invalid={error ? 'true' : undefined}
          style={teamsInput(error)}
        />
        <span id={`${inputId}-hint`} style={{ ...teamsSmall, color: 'var(--mm-text-muted)' }}>{[box.now, box.hint].filter(Boolean).join(' ')}</span>
        {error && <span id={`${inputId}-error`} role="alert" style={{ ...teamsSmall, fontWeight: 800, color: 'var(--mm-error-text)' }}>{error}</span>}
      </div>
    );
  });
}

export default function TeamsWhatIfTool({ classGrades, sandboxWarning = null, onWhatIf }) {
  const id = useId();
  const [mode, setMode] = useState(MODE.REAL);
  // The warning has been read and ticked, for this visit.
  const [agreed, setAgreed] = useState(false);
  const [ticked, setTicked] = useState(false);
  const [entries, setEntries] = useState({});
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, answer: null, failed: false });
  const real = useMemo(() => realisticBoxes(classGrades), [classGrades]);
  const pretend = useMemo(() => sandboxBoxes(classGrades), [classGrades]);
  const sandbox = mode === MODE.SANDBOX;
  const boxes = sandbox ? pretend : real;
  const canPretend = pretend.length > 0 && Boolean(sandboxWarning);

  const clear = () => { setEntries({}); setErrors({}); setState({ busy: false, answer: null, failed: false }); };
  const choose = (next) => { if (next !== mode) { setMode(next); clear(); } };
  const ask = async (event) => {
    event.preventDefault();
    const built = buildStepsWhatIfRequest(classGrades.classId, boxes, entries, { sandbox });
    setErrors(built.errors);
    if (!built.ready) { setState({ busy: false, answer: null, failed: false }); return; }
    setState({ busy: true, answer: null, failed: false });
    try {
      const answer = describeStepsWhatIfAnswer(await onWhatIf(built.request), classGrades.classId, { sandbox });
      setState({ busy: false, answer, failed: !answer });
    } catch {
      setState({ busy: false, answer: null, failed: true });
    }
  };
  const nothingTyped = !Object.values(entries).some((text) => String(text || '').trim());

  return (
    <div data-teams-what-if-tool={mode} style={{ display: 'grid', gap: 12, marginTop: 12 }}>
      {canPretend && (
        <div role="group" aria-label="What to try" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" data-teams-what-if-mode={MODE.REAL} aria-pressed={!sandbox} onClick={() => choose(MODE.REAL)} style={teamsChip(!sandbox)}>What I can still earn</button>
          <button type="button" data-teams-what-if-mode={MODE.SANDBOX} aria-pressed={sandbox} onClick={() => choose(MODE.SANDBOX)} style={teamsChip(sandbox)}>Try any score</button>
        </div>
      )}

      {sandbox && !agreed ? (
        <div data-teams-sandbox-warning role="group" aria-labelledby={`${id}-warning`} style={{ display: 'grid', gap: 10, padding: 12, borderRadius: 10, background: 'var(--mm-warning-bg)', border: '2px solid var(--mm-warning-border)' }}>
          <strong id={`${id}-warning`} style={{ fontSize: 'calc(15 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>Read this first</strong>
          <p style={{ ...teamsSmall, color: 'var(--mm-text-strong)' }}>{sandboxWarning}</p>
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontSize: 'calc(14 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-strong)', cursor: 'pointer' }}>
            <input type="checkbox" data-teams-sandbox-tick checked={ticked} onChange={(event) => setTicked(event.target.checked)} style={{ width: 22, height: 22, flex: '0 0 auto' }} />
            <span>I understand these scores may be impossible.</span>
          </label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" data-teams-sandbox-continue disabled={!ticked} onClick={() => setAgreed(true)} style={{ ...teamsButton(true), flex: '0 1 auto', ...(ticked ? null : teamsButtonOff) }}>Continue</button>
            <button type="button" onClick={() => choose(MODE.REAL)} style={{ ...teamsButton(false), flex: '0 1 auto' }}>Go back</button>
          </div>
        </div>
      ) : (
        <form onSubmit={ask} noValidate style={{ display: 'grid', gap: 12 }}>
          {sandbox ? (
            <p data-teams-sandbox-banner style={{ ...teamsSmall, padding: '8px 10px', borderRadius: 10, fontWeight: 800, background: 'var(--mm-warning-bg)', border: '1px solid var(--mm-warning-border)', color: 'var(--mm-text-strong)' }}>
              Pretend scores. This is not a grade you can get. It does not change any grade.
            </p>
          ) : (
            <p style={teamsSmall}>
              {boxes.length
                ? 'Type a score for work you can still do. You will see what your average could be. This does not change any grade.'
                : 'There is no open work that can change your average right now.'}
            </p>
          )}
          <Boxes id={id} boxes={boxes} entries={entries} errors={errors} onType={(boxId, text) => setEntries((current) => ({ ...current, [boxId]: text }))} />
          {boxes.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="submit" data-teams-what-if-ask disabled={state.busy || nothingTyped} style={{ ...teamsButton(true), ...(state.busy || nothingTyped ? teamsButtonOff : null) }}>
                {state.busy ? 'Checking…' : 'See my average'}
              </button>
              <button type="button" style={teamsButton(false)} onClick={clear}>Clear</button>
            </div>
          )}
          {/* Always mounted, so the answer is announced when it arrives. */}
          <div role="status" data-teams-what-if-answer data-teams-what-if-pretend={state.answer?.pretend ? 'true' : undefined} style={{ display: 'grid', gap: 4 }}>
            {state.answer && (
              <>
                <strong style={{ fontSize: 'calc(17 * var(--mm-px))', color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>{state.answer.line}</strong>
                {state.answer.second && <span data-teams-what-if-realistic style={{ ...teamsSmall, fontWeight: 800, color: 'var(--mm-text-strong)' }}>{state.answer.second}</span>}
                {state.answer.disclaimer && <span style={{ ...teamsSmall, color: 'var(--mm-text-muted)' }}>{state.answer.disclaimer}</span>}
              </>
            )}
            {state.failed && <span style={{ ...teamsSmall, fontWeight: 800, color: 'var(--mm-error-text)' }}>That did not work. Try again in a moment.</span>}
          </div>
        </form>
      )}
    </div>
  );
}
