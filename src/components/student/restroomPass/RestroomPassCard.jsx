import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { HISTORY_WORDS, studentPassCard } from '../../../platform/restroomPass/studentPassModel.js';

/*
 * THE STUDENT'S RESTROOM PASS CARD ON HOME (docs/plans/2026-12-16-restroom-pass-district-design.md, 2.2 to 2.4;
 * build step 3). Fetched only when the starter in WorkAtAGlance.jsx is told the pass is on for this student, and
 * never while RESTROOM_PASS_MAY_ASK is false (as shipped).
 *
 * It asks the server for the state once, then follows the student's own ticket and the class's line live (numbers
 * only), and works out the window's changes from the answer's times on the server's clock. Every change is a
 * callable; the server decides again each time. The large timer is its own chunk, fetched when the student goes.
 * The student's own list of passes this year is its own chunk too, fetched when the student asks for it.
 *
 * `client` is restroomPassClient's shape (src/platform/restroomPass/restroomPassClient.js); `answer`, when given,
 * is the starter's answer, so the card does not ask twice.
 */
const RestroomPassTimer = lazy(() => import('./RestroomPassTimer.jsx'));
// The student's own passes this year (item 4): its own chunk, fetched and asked for only when the student presses.
const RestroomPassHistory = lazy(() => import('./RestroomPassHistory.jsx'));

const TONES = {
  primary: { background: 'var(--mm-primary)', color: '#fff', border: '2px solid var(--mm-primary)' },
  danger: { background: 'var(--mm-surface)', color: 'var(--mm-danger-text, #a50e0e)', border: '2px solid var(--mm-danger-border, #d93025)' },
  plain: { background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', border: '2px solid var(--mm-primary-border)' },
};
const REFRESH_MS = 15_000;
const CLOSED_SHOWN_MS = 8_000;
const SOMETHING_WENT_WRONG = 'That did not go through. Try again, or ask your teacher in person.';

export default function RestroomPassCard({ client, answer: firstAnswer = null }) {
  const [answer, setAnswer] = useState(firstAnswer);
  const [skewMs, setSkewMs] = useState(firstAnswer?.at ? Date.parse(firstAnswer.at) - Date.now() : 0);
  const [ticket, setTicket] = useState(firstAnswer?.ticket ?? null);
  const [requestId, setRequestId] = useState(firstAnswer?.requestId ?? null);
  const [board, setBoard] = useState(null);
  const [ui, setUi] = useState({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [historyOpen, setHistoryOpen] = useState(false);
  const lastStatus = useRef(firstAnswer?.ticket?.status ?? null);

  const take = useCallback((next) => {
    setAnswer(next);
    if (next?.at) setSkewMs(Date.parse(next.at) - Date.now());
    setTicket(next?.ticket ?? null);
    setRequestId(next?.requestId ?? null);
    lastStatus.current = next?.ticket?.status ?? null;
  }, []);
  const refresh = useCallback(async () => {
    try { take(await client.state()); } catch { setProblem(SOMETHING_WENT_WRONG); }
  }, [client, take]);

  useEffect(() => { if (!firstAnswer) refresh(); }, [firstAnswer, refresh]);
  // The window's changes (passes open, close, class ends), on the server's clock.
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);
  // The class's line: random tokens and a count, never a name.
  useEffect(() => (answer?.on && answer.classId ? client.watchBoard(answer.classId, setBoard) : undefined), [client, answer?.on, answer?.classId]);
  // The student's own ticket. When it goes after the student was out, the teacher closed the pass (S26).
  useEffect(() => {
    if (!requestId) return undefined;
    return client.watchTicket(requestId, (live) => {
      if (live === null) {
        if (['out', 'backClaimed'].includes(lastStatus.current)) setUi((current) => ({ ...current, closed: true, emergency: false }));
        lastStatus.current = null;
        setTicket(null);
        setRequestId(null);
        return;
      }
      lastStatus.current = live.status;
      setTicket(live);
    });
  }, [client, requestId]);

  // "Your pass is closed." stays a moment, then the card shows the class's state again (no word of its own to press).
  useEffect(() => {
    if (!ui.closed) return undefined;
    const timer = setTimeout(() => { setUi({}); refresh(); }, CLOSED_SHOWN_MS);
    return () => clearTimeout(timer);
  }, [ui.closed, refresh]);

  const shown = studentPassCard({ answer, ticket, board, ui, nowMs: nowMs + skewMs });
  if (!shown) return null;

  const act = async (action) => {
    setProblem('');
    if (action.id === 'confirmEmergency') return setUi({ confirmingEmergency: true });
    if (action.id === 'chooseTier') return setUi({ choosingTier: true });
    if (action.id === 'cancel') return setUi({});
    setBusy(true);
    try {
      if (action.id === 'request' || action.id === 'emergency') {
        const emergency = action.id === 'emergency';
        const made = await client.request(emergency ? { kind: 'emergency' } : { kind: 'regular', tier: action.tier ?? null });
        setUi(emergency ? { emergency: true } : {});
        setTicket(made.ticket ?? null);
        lastStatus.current = made.ticket?.status ?? null;
        setRequestId(made.requestId ?? null);
      } else if (action.id === 'leave') {
        await client.leave(requestId);
        setUi({});
        await refresh();
      } else if (action.id === 'back') {
        await client.back(requestId);
      }
    } catch {
      setUi({});
      setProblem(SOMETHING_WENT_WRONG);
      await refresh();
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  if (shown.timer) {
    return (
      <Suspense fallback={null}>
        <RestroomPassTimer shown={shown} startedAtMs={Date.parse(shown.timer.startedAt)} skewMs={skewMs} busy={busy} onAct={act} />
      </Suspense>
    );
  }

  return (
    <section aria-labelledby="mm-restroom-pass-title" data-restroom-pass={shown.state} style={{
      margin: '0 0 18px', padding: 'clamp(16px, 3vw, 24px)', borderRadius: 14, background: 'var(--mm-surface)',
      border: '1px solid var(--mm-border, #dadce0)', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', textAlign: 'left',
    }}>
      <p style={{ margin: '0 0 6px', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 900, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--mm-text-muted)' }}>Restroom pass</p>
      <div aria-live="polite">
        <h2 id="mm-restroom-pass-title" style={{ margin: '0 0 6px', fontSize: 'calc(24 * var(--mm-px))', color: 'var(--mm-text, #202124)' }}>{shown.title}</h2>
        {shown.lines.slice(0, -1).map((line) => <p key={line} style={{ margin: '0 0 6px', fontSize: 'calc(16 * var(--mm-px))' }}>{line}</p>)}
      </div>
      {shown.line && shown.line.count > 0 && (
        <div aria-hidden="true" data-restroom-pass-line style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '10px 0 4px' }}>
          {Array.from({ length: Math.min(shown.line.count + (shown.line.yours === false ? 1 : 0), 12) }, (_, index) => {
            const mine = index + 1 === shown.line.place;
            return <span key={index} style={{ width: 30, height: 30, borderRadius: '50%', border: mine ? '2px dashed var(--mm-primary)' : '2px solid var(--mm-border, #dadce0)', background: mine ? 'var(--mm-primary-bg, #e8f0fe)' : 'var(--mm-surface-control, #f1f3f4)' }} />;
          })}
        </div>
      )}
      {problem && <p role="alert" style={{ margin: '8px 0', color: 'var(--mm-danger-text, #a50e0e)', fontWeight: 700 }}>{problem}</p>}
      {shown.actions.length > 0 && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '14px 0 4px' }}>
          {shown.actions.map((action) => (
            <button key={action.label} type="button" data-restroom-pass-action={action.id} disabled={busy} onClick={() => act(action)} style={{
              ...TONES[action.tone], flex: '1 1 160px', minHeight: 48, padding: '10px 18px', borderRadius: 10, fontWeight: 900,
              fontSize: 'calc(16 * var(--mm-px))', fontFamily: 'inherit', cursor: busy ? 'default' : 'pointer',
            }}>{action.label}</button>
          ))}
        </div>
      )}
      <button type="button" data-restroom-pass-action="history" aria-expanded={historyOpen} aria-controls={historyOpen ? 'mm-restroom-pass-history' : undefined}
        onClick={() => setHistoryOpen((open) => !open)} style={{
          ...TONES.plain, marginTop: 10, minHeight: 48, padding: '10px 18px', borderRadius: 10, fontWeight: 800,
          fontSize: 'calc(15 * var(--mm-px))', fontFamily: 'inherit', cursor: 'pointer',
        }}>{historyOpen ? HISTORY_WORDS.hide : HISTORY_WORDS.open}</button>
      {historyOpen && (
        <Suspense fallback={<p style={{ margin: '8px 0' }}>{HISTORY_WORDS.loading}</p>}>
          <RestroomPassHistory client={client} />
        </Suspense>
      )}
      <p style={{ margin: '14px 0 0', paddingTop: 12, borderTop: '1px solid var(--mm-border, #dadce0)', fontSize: 'calc(15 * var(--mm-px))' }}>{shown.lines[shown.lines.length - 1]}</p>
    </section>
  );
}
