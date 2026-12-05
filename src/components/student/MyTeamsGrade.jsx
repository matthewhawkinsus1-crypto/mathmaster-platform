import React, { Suspense, lazy, useEffect, useId, useRef, useState } from 'react';
import HiddenGradeMask from './HiddenGradeMask.jsx';
import TeamsNextSteps from './TeamsNextSteps.jsx';
import { MIN_TOUCH_TARGET_PX } from '../../platform/mobile/mobileInteractionFoundation.js';
import {
  TEAMS_FILTER,
  TEAMS_SEND_FAILED,
  buildWhatIfRequest,
  describeWhatIfAnswer,
  teamsItemsFor,
  whatIfRangeWords,
} from '../../platform/student/teamsGradebookModel.js';
import { teamsProgressShown } from '../../platform/student/teamsProgressMemory.js';

/*
 * "MY TEAMS GRADE": THE GRADE THAT COUNTS, AND WHAT IS LOWERING IT.
 *
 * TEAMS, the district gradebook, holds the grade on the report card. This is
 * the student's own row of it: the average TEAMS shows and when it was last
 * read, what is pulling that average down — costliest first, each with the
 * button that opens the work that fixes it — every grade by category, and a
 * what-if that asks the server what some scores would give.
 *
 * Presentational, and it computes no grade. Every number arrives in
 * `gradebook` (platform/student/teamsGradebookModel.js), which reads the
 * server's answer and reorders nothing but by the server's own `impact`. A
 * what-if is sent to the server (`onWhatIf`) and its answer is drawn as it
 * came back. The server's sentences (both disclaimers, why a grade cannot be
 * asked for, a refusal, why there is nothing to show) are drawn word for
 * word. Where the server withholds the projected average or the what-if,
 * neither is drawn.
 *
 * A phone is the common case: one column at 390px, nothing scrolls sideways,
 * every control at least 44px, and every colour a theme token.
 */

const TONE = Object.freeze({
  error: { background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)', border: 'var(--mm-error-border-soft)' },
  info: { background: 'var(--mm-info-bg)', color: 'var(--mm-info-text)', border: 'var(--mm-info-border)' },
  neutral: { background: 'var(--mm-surface-control)', color: 'var(--mm-text)', border: 'var(--mm-border)' },
});

const button = (primary) => ({
  appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
  minHeight: MIN_TOUCH_TARGET_PX, padding: '10px 16px', borderRadius: 10,
  fontWeight: 900, fontSize: 'calc(14 * var(--mm-px))', cursor: 'pointer', flex: '1 1 auto',
  border: `2px solid ${primary ? 'var(--mm-primary)' : 'var(--mm-border-strong)'}`,
  background: primary ? 'var(--mm-primary)' : 'var(--mm-surface)',
  color: primary ? 'var(--mm-on-primary)' : 'var(--mm-text-strong)',
});

const card = {
  background: 'var(--mm-surface)', borderRadius: 12, border: '1px solid var(--mm-border)',
  padding: 14, textAlign: 'left', minWidth: 0,
};

const small = { margin: 0, fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, color: 'var(--mm-text)', overflowWrap: 'anywhere' };

/*
 * "LOCK IT IN", under a grade: ask for it to go first in the teacher's next
 * TEAMS sync. What is drawn is the server's answer for this grade
 * (teamsGradebookModel.js sendRequestView): the button while there is
 * something to ask for, where a request stands, or the server's reason.
 *
 * A button that cannot be pressed (asked for already, or on its way) says so
 * with aria-disabled and ignores the press: it keeps the keyboard's place,
 * which a disabled button would drop. What the server answered is announced
 * in the status line; a refusal is the server's own sentence.
 */
function TeamsSendRequest({ item, onRequestSend = null }) {
  const [state, setState] = useState({ busy: false, problem: null });
  const send = item.send;
  const off = Boolean(send.button?.disabled) || state.busy;
  const press = async () => {
    if (off) return;
    setState({ busy: true, problem: null });
    let outcome = null;
    try { outcome = await onRequestSend(item); } catch { outcome = null; }
    setState({ busy: false, problem: outcome?.ok ? null : outcome?.refused || TEAMS_SEND_FAILED });
  };
  return (
    <div data-teams-send={send.status} style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--mm-border)', display: 'grid', gap: 6, justifyItems: 'start' }}>
      {/* Always here, so a screen reader hears it change. */}
      <p role="status" data-teams-send-status style={{ ...small, fontWeight: 800 }}>{send.statusLine || ''}</p>
      {send.button && onRequestSend && (
        <>
          <button
            type="button"
            data-teams-send-button
            aria-disabled={off ? 'true' : undefined}
            aria-label={`${send.button.label}: ${item.name}`}
            onClick={press}
            style={{ ...button(false), flex: '0 1 auto', ...(off ? { cursor: 'default', color: 'var(--mm-text-muted)', borderColor: 'var(--mm-border)', background: 'var(--mm-surface-control)' } : null) }}
          >
            {state.busy ? 'Sending…' : send.button.label}
          </button>
          <p style={{ ...small, color: 'var(--mm-text-muted)' }}>{send.explained}</p>
        </>
      )}
      {send.reason && <p data-teams-send-reason style={{ ...small, color: 'var(--mm-text-muted)' }}>{send.reason}</p>}
      <p role="alert" data-teams-send-problem style={{ ...small, fontWeight: 800, color: 'var(--mm-error-text)' }}>{state.problem || ''}</p>
    </div>
  );
}

/*
 * A grade's name, kind, due date, score and status. Drawn inside the row's
 * button (spans only) when the grade has something to open, and as plain
 * text when it has not.
 */
function GradeHead({ item, hidden, Box, Line, Title = null, link = false }) {
  const tone = TONE[item.statusTone] || null;
  const block = Box === 'span' ? { display: 'block' } : null;
  const nameStyle = { margin: 0, fontSize: 'calc(16 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' };
  return (
    <>
      <Box style={{ ...block, flex: '1 1 190px', minWidth: 0 }}>
        {Title
          ? <Title style={nameStyle}>{item.name}</Title>
          : (
            <span data-teams-open-name style={{ ...nameStyle, display: 'block', ...(link ? { color: 'var(--mm-primary-text)', textDecoration: 'underline', textUnderlineOffset: 3 } : null) }}>
              {item.name}
            </span>
          )}
        <Line style={{ ...small, ...block, fontWeight: 400, marginTop: 4, color: 'var(--mm-text-muted)' }}>
          {[item.categoryLabel, item.dueLabel ? `Due ${item.dueLabel}` : null].filter(Boolean).join(' · ')}
        </Line>
      </Box>
      <Box style={{ ...block, textAlign: 'right', minWidth: 0 }}>
        {item.scoreText !== null && (
          <Box data-teams-score style={{ ...block, fontSize: 'clamp(calc(18 * var(--mm-px)), calc(6vw * var(--mm-text-scale, 1)), calc(24 * var(--mm-px)))', fontWeight: 1000, color: 'var(--mm-text-strong)' }}>
            {hidden ? <HiddenGradeMask /> : item.scoreText}
            {!hidden && item.maxText && <span style={{ marginLeft: 6, fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-muted)' }}>{item.maxText}</span>}
          </Box>
        )}
        {item.statusLabel && (
          <span data-teams-status-chip style={{ display: 'inline-block', marginTop: 4, padding: '4px 9px', borderRadius: 999, fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, background: tone.background, color: tone.color, border: `1px solid ${tone.border}` }}>
            {item.statusLabel}
          </span>
        )}
      </Box>
    </>
  );
}

/** One grade: what it is, what it is doing to the average, and what fixes it. */
function TeamsGradeItem({ item, hidden = false, headingLevel = 4, onAction = null, onRequestSend = null }) {
  const Title = `h${headingLevel}`;
  // The row is a button only where there is something to open and a way to open it.
  const open = item.open && onAction ? item.open : null;
  return (
    <article
      data-teams-item={item.key}
      data-teams-status={item.status || ''}
      data-teams-extra-credit={item.extraCredit ? 'true' : undefined}
      data-teams-lowering={item.lowering ? 'true' : undefined}
      style={{ ...card, borderLeft: item.lowering ? '5px solid var(--mm-warning-border)' : card.border }}
    >
      {open ? (
        // Tap the grade to open it, as in TEAMS: one button over the name and
        // the score, doing the row's first action. Only phrasing content
        // inside, and nothing else to press inside it; the other buttons stay
        // below as they were.
        <Title style={{ margin: 0, fontSize: 'calc(16 * var(--mm-px))' }}>
          <button
            type="button"
            data-teams-open={open.action.id}
            aria-label={hidden ? open.hiddenLabel : open.label}
            onClick={() => onAction(open.action, item)}
            style={{
              appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit', fontSize: 'inherit', textAlign: 'left',
              display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap',
              width: 'calc(100% + 12px)', minHeight: MIN_TOUCH_TARGET_PX, margin: -6, padding: 6, borderRadius: 10,
              borderStyle: 'none', background: 'var(--mm-surface)', color: 'var(--mm-text-strong)', cursor: 'pointer',
            }}
          >
            <GradeHead item={item} hidden={hidden} Box="span" Line="span" link />
          </button>
        </Title>
      ) : (
        <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <GradeHead item={item} hidden={hidden} Box="div" Line="p" Title={Title} />
        </div>
      )}

      {/* The server's own measure of what this is costing, never worked out here. */}
      {item.impactLabel && !hidden && (
        <p data-teams-impact style={{ ...small, marginTop: 10, fontWeight: 900, color: 'var(--mm-warning-text)' }}>
          Lowering your grade by {item.impactLabel}.
        </p>
      )}
      {item.raiseLine && (
        <p data-teams-raise={item.reopened ? 'reopened' : 'makeup'} style={{ ...small, marginTop: 8, fontWeight: 800, color: 'var(--mm-text-strong)' }}>{item.raiseLine}</p>
      )}
      {item.notes.map((note) => <p key={note} style={{ ...small, marginTop: 8, color: 'var(--mm-text-muted)' }}>{note}</p>)}

      {item.actions.length > 0 && onAction && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {item.actions.map((action) => (
            <button key={action.id} type="button" data-teams-action={action.id} style={button(action.primary)} onClick={() => onAction(action, item)}>
              {action.label}
            </button>
          ))}
        </div>
      )}

      {item.send && <TeamsSendRequest item={item} onRequestSend={onRequestSend} />}
    </article>
  );
}

/*
 * WHERE THE WHAT-IF IS: right under the projected average, in the top card,
 * so a student finds it without scrolling past every grade. One button,
 * labelled for what it does; the what-if opens right there.
 */
const whatIfPlace = { marginTop: 10, minWidth: 0 };
const whatIfButton = {
  ...button(false), width: '100%', textAlign: 'left', display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center',
  borderColor: 'var(--mm-primary)', color: 'var(--mm-primary-text)',
};
function WhatIfWords({ open }) {
  return (
    <>
      <span style={{ display: 'grid', gap: 2 }}>
        <span>What if I earn…</span>
        <span style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)' }}>See what your average could be.</span>
      </span>
      <span aria-hidden="true">{open ? '▴' : '▾'}</span>
    </>
  );
}

/*
 * "2 GRADES CAN BE LOCKED IN", under the what-if: how many, what locking in
 * does, and a button that shows them in the list below and puts the keyboard
 * on the first one. The count is the model's (the server's canRequest).
 */
function TeamsLockInLine({ lockIn, onShow }) {
  return (
    <div data-teams-lock-in-line style={{ marginTop: 10, padding: '8px 10px', borderRadius: 10, background: 'var(--mm-surface-control)', border: '1px solid var(--mm-border)', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
      <p style={{ ...small, flex: '1 1 200px' }}>
        <strong style={{ color: 'var(--mm-text-strong)' }}>{lockIn.line}</strong> {lockIn.explained}
      </p>
      <button type="button" data-teams-lock-in-show onClick={onShow} style={{ ...button(false), flex: '0 1 auto' }}>{lockIn.button}</button>
    </div>
  );
}

// The what-if by piece of work and "Try any score": loaded when it is opened.
const TeamsWhatIfTool = lazy(() => import('./TeamsWhatIfTool.jsx'));

/*
 * THE DOOR TO THE WHAT-IF TOOL (TeamsWhatIfTool.jsx), where the server sends
 * the next steps: the same heading button as the what-if below, and the tool
 * itself only once it is opened.
 */
function TeamsWhatIfDoor({ classGrades, onWhatIf, headingLevel = 3 }) {
  const Heading = `h${headingLevel}`;
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <section data-teams-what-if aria-labelledby={`${id}-heading`} style={whatIfPlace}>
      <Heading id={`${id}-heading`} style={{ margin: 0, fontSize: 'calc(16 * var(--mm-px))' }}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-body`}
          onClick={() => setOpen((current) => !current)}
          data-teams-what-if-open
          style={whatIfButton}
        >
          <WhatIfWords open={open} />
        </button>
      </Heading>
      <div id={`${id}-body`}>
        {open && (
          <Suspense fallback={<p role="status" style={{ ...small, marginTop: 12 }}>Opening…</p>}>
            <TeamsWhatIfTool classGrades={classGrades} sandboxWarning={classGrades.next.sandboxWarning} onWhatIf={onWhatIf} />
          </Suspense>
        )}
      </div>
    </section>
  );
}

/*
 * THE WHAT-IF. The student types scores they could still earn; the server
 * answers the average those would give. Each box is held to the range the
 * server sent for that item, and nothing here adds anything up.
 */
function TeamsWhatIf({ gradebook, onWhatIf, headingLevel = 3 }) {
  const Heading = `h${headingLevel}`;
  const id = useId();
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState({});
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, answer: null, failed: false });
  if (!gradebook.whatIfItems.length || !onWhatIf) return null;

  const ask = async (event) => {
    event.preventDefault();
    const request = buildWhatIfRequest(gradebook, entries);
    setErrors(request.errors);
    if (!request.ready) {
      setState({ busy: false, answer: null, failed: false });
      return;
    }
    setState({ busy: true, answer: null, failed: false });
    try {
      const answer = describeWhatIfAnswer(await onWhatIf({ classId: gradebook.classId, scores: request.scores }), gradebook.classId);
      setState({ busy: false, answer, failed: !answer });
    } catch {
      setState({ busy: false, answer: null, failed: true });
    }
  };
  const nothingTyped = !Object.values(entries).some((text) => String(text || '').trim());

  return (
    <section data-teams-what-if aria-labelledby={`${id}-heading`} style={whatIfPlace}>
      <Heading id={`${id}-heading`} style={{ margin: 0, fontSize: 'calc(16 * var(--mm-px))' }}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-body`}
          onClick={() => setOpen((current) => !current)}
          data-teams-what-if-open
          style={whatIfButton}
        >
          <WhatIfWords open={open} />
        </button>
      </Heading>
      {open && (
        <form id={`${id}-body`} onSubmit={ask} noValidate style={{ display: 'grid', gap: 12, marginTop: 12 }}>
          <p style={small}>
            Type a score you could still earn. You will see what your average could be. This does not change any grade.
          </p>
          {gradebook.whatIfItems.map((item, index) => {
            // By position: a grade's key is the server's and may hold any character.
            const inputId = `${id}-score-${index}`;
            const error = errors[item.key] || null;
            return (
              <div key={item.key} data-teams-what-if-item={item.key} style={{ display: 'grid', gap: 4 }}>
                <label htmlFor={inputId} style={{ fontSize: 'calc(14 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>{item.name}</label>
                <input
                  id={inputId}
                  type="number"
                  inputMode="decimal"
                  min={item.whatIf.min}
                  max={item.whatIf.max}
                  value={entries[item.key] ?? ''}
                  onChange={(event) => setEntries((current) => ({ ...current, [item.key]: event.target.value }))}
                  aria-describedby={`${inputId}-range${error ? ` ${inputId}-error` : ''}`}
                  aria-invalid={error ? 'true' : undefined}
                  style={{
                    boxSizing: 'border-box', width: '100%', maxWidth: 180, minHeight: MIN_TOUCH_TARGET_PX, padding: '8px 12px', borderRadius: 10,
                    border: `2px solid ${error ? 'var(--mm-error-border)' : 'var(--mm-control-border)'}`,
                    background: 'var(--mm-input-bg)', color: 'var(--mm-input-text)', fontFamily: 'inherit', fontSize: 'calc(16 * var(--mm-px))',
                  }}
                />
                <span id={`${inputId}-range`} style={{ ...small, color: 'var(--mm-text-muted)' }}>
                  {whatIfRangeWords(item.whatIf)}
                </span>
                {error && <span id={`${inputId}-error`} role="alert" style={{ ...small, fontWeight: 800, color: 'var(--mm-error-text)' }}>{error}</span>}
              </div>
            );
          })}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="submit" disabled={state.busy || nothingTyped} style={{ ...button(true), ...(state.busy || nothingTyped ? { background: 'var(--mm-surface-control-strong)', borderColor: 'var(--mm-surface-control-strong)', color: 'var(--mm-disabled-text)', cursor: 'not-allowed' } : null) }}>
              {state.busy ? 'Checking…' : 'See my average'}
            </button>
            <button
              type="button"
              style={button(false)}
              onClick={() => { setEntries({}); setErrors({}); setState({ busy: false, answer: null, failed: false }); }}
            >
              Clear
            </button>
          </div>
          {/* Always mounted, so the answer is announced when it arrives. */}
          <div role="status" data-teams-what-if-answer style={{ display: 'grid', gap: 4 }}>
            {state.answer && (
              <>
                <strong style={{ fontSize: 'calc(17 * var(--mm-px))', color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>{state.answer.line}</strong>
                {state.answer.disclaimer && <span style={{ ...small, color: 'var(--mm-text-muted)' }}>{state.answer.disclaimer}</span>}
              </>
            )}
            {state.failed && <span style={{ ...small, fontWeight: 800, color: 'var(--mm-error-text)' }}>That did not work. Try again in a moment.</span>}
          </div>
        </form>
      )}
    </section>
  );
}

export default function MyTeamsGrade({
  // buildTeamsGradebook(...) for the class on screen; null draws nothing.
  gradebook = null,
  // The student's other TEAMS classes, when there is more than one:
  // [{ classId, className }], and the handler that shows another.
  classes = [],
  onChooseClass = null,
  // The Grade Center's "Hide grade": masks every number here too.
  hidden = false,
  // A button on an item: (action, item). The app opens the work.
  onAction = null,
  // "Lock it in": (item) => Promise<{ ok, refused }>. Asks the server; null draws no button.
  onRequestSend = null,
  // ({ classId, scores }) => Promise of the server's answer.
  onWhatIf = null,
  // Asks the server for the latest read of TEAMS.
  onReload = null,
  // buildTeamsNextSteps(...) for the class on screen: the best the student
  // can still reach and the work that gets there. null draws none.
  nextSteps = null,
  // The class as the server sent it, for the what-if tool. With the server's
  // sandbox warning in it the tool replaces the grade-by-grade what-if.
  classGrades = null,
  // What changed since the student last looked on this device
  // (useTeamsProgress): `{ up, done }`. null says nothing.
  progress = null,
  headingLevel = 2,
}) {
  const id = useId();
  const [filter, setFilter] = useState(null);
  // The grades "Ready to lock in" showed when it was opened, for this class.
  const [lockInShown, setLockInShown] = useState(null);
  const list = useRef(null);
  // Set by "Show them": once the list shows the grades that can be locked
  // in, the keyboard goes to the first one's "Lock it in".
  const [findLockIn, setFindLockIn] = useState(0);
  useEffect(() => {
    if (!findLockIn) return;
    const first = list.current?.querySelector('[data-teams-send-button]:not([aria-disabled="true"])');
    // (focusVisible: the ring shows after a tap too, so the student sees where it went.)
    first?.focus({ focusVisible: true });
    first?.scrollIntoView?.({ block: 'center' });
  }, [findLockIn]);
  if (!gradebook) return null;
  const Heading = `h${headingLevel}`;
  const SubHeading = `h${Math.min(6, headingLevel + 1)}`;
  // "Ready to lock in" only where a grade can be asked for from here.
  const offered = onRequestSend ? gradebook.filters : gradebook.filters.filter((entry) => entry.id !== TEAMS_FILTER.LOCK_IN);
  // While the student is on "Ready to lock in", it keeps the grades it showed
  // when they opened it: one they just locked in stays where it was, says
  // "Asked …" and keeps the keyboard, even after the server's answer says it
  // can no longer be asked for (and even when it was the last one).
  const heldKeys = onRequestSend && filter === TEAMS_FILTER.LOCK_IN && lockInShown?.classId === gradebook.classId && lockInShown.keys.length
    ? lockInShown.keys
    : null;
  const held = heldKeys ? { id: TEAMS_FILTER.LOCK_IN, label: offered.find((entry) => entry.id === TEAMS_FILTER.LOCK_IN)?.label || 'Ready to lock in', count: heldKeys.length } : null;
  const filters = held
    ? [...offered.filter((entry) => entry.id !== TEAMS_FILTER.LOCK_IN && entry.id !== TEAMS_FILTER.ALL), held, ...offered.filter((entry) => entry.id === TEAMS_FILTER.ALL)]
    : offered;
  const activeFilter = filters.some((entry) => entry.id === filter) ? filter : gradebook.defaultFilter;
  const lockIn = onRequestSend ? gradebook.lockIn : null;
  const chooseFilter = (id) => {
    setFilter(id);
    setLockInShown(id === TEAMS_FILTER.LOCK_IN ? { classId: gradebook.classId, keys: gradebook.items.filter((item) => item.canLockIn).map((item) => item.key) } : null);
  };
  const showLockIn = () => { chooseFilter(TEAMS_FILTER.LOCK_IN); setFindLockIn((count) => count + 1); };
  const groups = teamsItemsFor(gradebook, activeFilter, { lockInKeys: heldKeys });
  const ranked = activeFilter === TEAMS_FILTER.LOWERING;
  // "Up 4 since Monday" is a number about the grade: "Hide grade" hides it.
  const news = teamsProgressShown(progress, { hidden });

  return (
    <section data-teams-grade={gradebook.classId} aria-labelledby={`${id}-heading`} style={{ marginBottom: 22, textAlign: 'left' }}>
      <div style={{ ...card, padding: '18px 18px 16px', borderRadius: 14 }}>
        <div style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mm-text-muted)', overflowWrap: 'anywhere' }}>
          {[gradebook.className, gradebook.markingPeriodLabel].filter(Boolean).join(' — ')}
        </div>
        <Heading id={`${id}-heading`} style={{ margin: '4px 0 0', fontSize: 'calc(18 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>My TEAMS grade</Heading>
        <div data-teams-average style={{ marginTop: 6, fontSize: 'clamp(calc(30 * var(--mm-px)), calc(9vw * var(--mm-text-scale, 1)), calc(44 * var(--mm-px)))', fontWeight: 1000, lineHeight: 1.05, color: 'var(--mm-primary-text)', overflowWrap: 'anywhere' }}>
          {hidden ? <HiddenGradeMask dots="•••" /> : gradebook.average === null ? 'No average yet' : gradebook.average}
        </div>
        <p style={{ ...small, marginTop: 6 }}>
          {gradebook.average === null ? 'TEAMS has no average for you yet.' : 'This is your average in TEAMS. It is the grade on your report card.'}
          {gradebook.asOfLabel ? ` Last checked ${gradebook.asOfLabel}.` : ''}
        </p>
        {/* Good news only, and only what the device remembers (teamsProgressMemory.js). */}
        {(news.up || news.done) && (
          <div data-teams-progress style={{ marginTop: 10, display: 'grid', gap: 4 }}>
            {news.up && <p data-teams-up style={{ ...small, fontSize: 'calc(15 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-success-text)' }}>{news.up.line}</p>}
            {news.done && <p data-teams-done style={{ ...small, fontWeight: 800, color: 'var(--mm-text-strong)' }}>{news.done.line}</p>}
          </div>
        )}
        {/* A projection is drawn only when the server says to show one, and
            never without its disclaimer. */}
        {gradebook.projected && !hidden && (
          <p data-teams-projected style={{ ...small, marginTop: 10, padding: '8px 10px', borderRadius: 10, background: 'var(--mm-info-bg)', border: '1px solid var(--mm-info-border)', color: 'var(--mm-info-text)' }}>
            <strong>Projected average: {gradebook.projected.text}.</strong>{gradebook.projected.disclaimer ? ` ${gradebook.projected.disclaimer}` : ''}
          </p>
        )}
        {/* No estimate in a class with extra credit (decision 15): the
            server's sentence says why, in place of the projection. */}
        {!gradebook.projected && gradebook.projectedNote && (
          <p data-teams-projected-note style={{ ...small, marginTop: 10, padding: '8px 10px', borderRadius: 10, background: 'var(--mm-info-bg)', border: '1px solid var(--mm-info-border)', color: 'var(--mm-info-text)' }}>
            {gradebook.projectedNote}
          </p>
        )}
        {/* A server that sends the sandbox warning answers a what-if by piece
            of work: the tool. An older answer keeps the grade-by-grade one. */}
        {typeof classGrades?.next?.sandboxWarning === 'string' && classGrades.next.sandboxWarning
          // (Only where the server gives an estimate at all: it withholds every
          // range, the sandbox's too, when it withholds the projected average.)
          ? gradebook.projected && onWhatIf && <TeamsWhatIfDoor classGrades={classGrades} onWhatIf={onWhatIf} headingLevel={Math.min(6, headingLevel + 1)} />
          : <TeamsWhatIf gradebook={gradebook} onWhatIf={onWhatIf} headingLevel={Math.min(6, headingLevel + 1)} />}
        {lockIn && <TeamsLockInLine lockIn={lockIn} onShow={showLockIn} />}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {classes.length > 1 && onChooseClass && (
            <label style={{ display: 'grid', gap: 4, flex: '1 1 200px', minWidth: 0, fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text)' }}>
              Class
              <select
                value={gradebook.classId}
                onChange={(event) => onChooseClass(event.target.value)}
                style={{ minHeight: MIN_TOUCH_TARGET_PX, padding: '8px 10px', borderRadius: 10, border: '2px solid var(--mm-control-border)', background: 'var(--mm-input-bg)', color: 'var(--mm-input-text)', fontFamily: 'inherit', fontSize: 'calc(14 * var(--mm-px))' }}
              >
                {classes.map((entry) => <option key={entry.classId} value={entry.classId}>{entry.className || 'Class'}</option>)}
              </select>
            </label>
          )}
          {onReload && (
            <button type="button" data-teams-reload onClick={onReload} style={{ ...button(false), flex: '0 1 auto', alignSelf: 'flex-end' }}>Check again</button>
          )}
        </div>
      </div>

      <TeamsNextSteps steps={nextSteps} hidden={hidden} onAction={onAction} headingLevel={Math.min(6, headingLevel + 1)} />

      {gradebook.raiseRule.length > 0 && (
        <div data-teams-raise-rule style={{ ...card, marginTop: 12, background: 'var(--mm-success-subtle)', border: '1px solid var(--mm-success-border)' }}>
          <SubHeading style={{ margin: 0, fontSize: 'calc(15 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>How to raise a grade</SubHeading>
          <ul style={{ margin: '6px 0 0', paddingLeft: 20, display: 'grid', gap: 4 }}>
            {gradebook.raiseRule.map((line) => <li key={line} style={small}>{line}</li>)}
          </ul>
        </div>
      )}

      {/* What to look at: what is lowering the grade first, when anything is. */}
      <div role="group" aria-label="Show" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '14px 0 10px' }}>
        {filters.map((entry) => {
          const active = entry.id === activeFilter;
          return (
            <button
              key={entry.id}
              type="button"
              data-teams-filter={entry.id}
              aria-pressed={active}
              onClick={() => chooseFilter(entry.id)}
              style={{
                appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
                minHeight: MIN_TOUCH_TARGET_PX, padding: '9px 14px', borderRadius: 999,
                border: `2px solid ${active ? 'var(--mm-primary)' : 'var(--mm-border-strong)'}`,
                background: active ? 'var(--mm-primary)' : 'var(--mm-surface)',
                color: active ? 'var(--mm-on-primary)' : 'var(--mm-text-strong)',
                fontWeight: 900, fontSize: 'calc(13 * var(--mm-px))', cursor: 'pointer',
              }}
            >
              {entry.label} · {entry.count}
            </button>
          );
        })}
      </div>

      {ranked && (
        <SubHeading style={{ margin: '0 0 8px', fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>
          What is lowering your grade, biggest first
        </SubHeading>
      )}
      {!groups.length && (
        <p data-teams-empty style={{ ...small, ...card }}>
          {gradebook.items.length ? 'Nothing here right now.' : 'No grades in TEAMS for this class yet.'}
        </p>
      )}
      <div ref={list} data-teams-list>
      {groups.map((group) => (
        <div key={group.id} data-teams-group={group.id} style={{ marginBottom: 12 }}>
          {group.heading && (
            <SubHeading style={{ margin: '0 0 8px', fontSize: 'calc(15 * var(--mm-px))', color: 'var(--mm-text)' }}>{group.heading}</SubHeading>
          )}
          <div role="list" style={{ display: 'grid', gap: 10 }}>
            {group.items.map((item) => (
              <div role="listitem" key={item.key} style={{ minWidth: 0 }}>
                <TeamsGradeItem item={item} hidden={hidden} headingLevel={Math.min(6, headingLevel + 2)} onAction={onAction} onRequestSend={onRequestSend} />
              </div>
            ))}
          </div>
        </div>
      ))}
      </div>
    </section>
  );
}
