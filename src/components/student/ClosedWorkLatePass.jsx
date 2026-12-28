import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';
import { checkLatePassUse, spendLatePass } from '../../platform/rewards/rewardsClient.js';
import {
  LATE_PASS_OFFER,
  latePassHeldWords,
  latePassOfferFrom,
} from '../../platform/rewards/latePassCandidates.js';
import { forOnePerson } from '../../platform/runtime/personMemory.js';
import { LATE_ANSWER_PRACTICE } from '../../platform/student/lateAnswerReviewWords.js';

// "Practice anyway": the server records it, as it does when Review My Work
// shows the solutions, and the pass is refused on that work from then on
// (functions/lib/reviewMyWork.js recordClosedPracticeHandler). Here, not in
// rewardsClient.js, so it joins no first load.
const recordClosedPractice = async ({ assignmentId }) => {
  // This device's own answers go in first.
  const { sendMyAnswersFirst } = await import('../../services/answersBeforeSolutionsService.js');
  await sendMyAnswersFirst(assignmentId);
  return (await httpsCallable(functions, 'recordClosedPractice')({ assignmentId: String(assignmentId || '') })).data || {};
};

// The confirm step (#694), loaded only when "Use a Late Pass" is pressed.
const UseLatePassDialog = lazy(() => import('./rewards/UseLatePassDialog.jsx'));

/*
 * A CLOSED ASSIGNMENT'S OWN SCREEN OFFERS THE LATE PASS, AND WARNS BEFORE THE
 * NO-CREDIT COPY SHOWS ANSWERS (owner, 2026-12-09).
 *
 * The closed workspace is a no-credit copy of the same questions a Late Pass
 * would reopen: it marks each try and shows the worked solution. A student
 * who came here to use a pass saw only "practice here earns no credit", and
 * one who practiced could then still reopen the work for credit.
 *
 * So this asks the server once for the assignment (`onCheck`:
 * checkLatePassUse, which writes nothing) before any question is drawn:
 *
 *   a pass can reopen it   the questions are NOT drawn. The student chooses:
 *                          "Use a Late Pass" (the confirm step; the pass is
 *                          spent only there) or "Practice anyway (no
 *                          credit)", which first has the server record it
 *                          (`onRecordPractice`), so the pass is refused on
 *                          this work from then on, as it says.
 *   it cannot, but a late  the same choice, without the pass: "Practice anyway
 *   answer waits for the   (no credit)" or "Not now" (owner, 2026-12-24). An
 *   teacher                answer that has not arrived yet will not count once
 *                          the student has seen the answers here.
 *   it cannot, and the     one line above the questions
 *   reason helps           (latePassCandidates.js REASONS_SHOWN)
 *   anything else          the questions, exactly as before
 *
 * A check that cannot be made (offline) draws the questions as before: a
 * student is never kept from practice by a failed request.
 *
 * The workspace draws a new engine for each question, so the answer is kept
 * for the tab, by assignment: one check, and no "Checking" line between
 * questions. (A student with no pass gets "no" once and never sees any of
 * this.)
 */
const answers = forOnePerson(new Map());
// An answer is good for a minute: a pass earned, or a lock a teacher lifted,
// shows on the next question after that.
const ANSWER_KEPT_MS = 60_000;
// "Practice anyway" was pressed and recorded, in this tab. It only keeps the
// "you opened the solutions" line from repeating above every question: it
// never lets the questions through. Whether they wait is the server's answer
// alone, so after a teacher allows the pass again the choice comes back, and
// practising again is recorded again (review of #771).
const practiced = forOnePerson(new Set());
const askOnce = (assignmentId, onCheck) => {
  const kept = answers.get(assignmentId);
  if (!kept || Date.now() - kept.at > ANSWER_KEPT_MS) {
    const entry = { settled: false, answer: null, at: Date.now() };
    entry.promise = Promise.resolve().then(() => onCheck({ assignmentId })).then(
      (answer) => { entry.settled = true; entry.answer = answer; return answer; },
      // Not kept: the next question asks again.
      () => { answers.delete(assignmentId); return null; },
    );
    answers.set(assignmentId, entry);
  }
  return answers.get(assignmentId);
};
/** For tests: forget every answer. */
export const forgetClosedWorkLatePassAnswers = () => { answers.clear(); practiced.clear(); };

const panel = {
  margin: '8px', padding: '16px 18px', borderRadius: 12, textAlign: 'left',
  background: 'var(--mm-primary-soft)', border: '2px solid var(--mm-primary-text)', color: 'var(--mm-text)',
};
const button = (primary) => ({
  appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit', cursor: 'pointer',
  minHeight: 44, padding: '10px 16px', borderRadius: 10, fontWeight: 900, fontSize: 'calc(15 * var(--mm-px))',
  border: primary ? 0 : '2px solid var(--mm-border-strong)',
  background: primary ? 'var(--mm-primary)' : 'var(--mm-surface)',
  color: primary ? 'var(--mm-on-primary)' : 'var(--mm-text)',
});

export default function ClosedWorkLatePass({
  assignmentId = '',
  title = 'this assignment',
  // The server's callables; a test or a story passes its own.
  onCheck = ({ assignmentId: id }) => checkLatePassUse({ assignmentId: id }),
  onUse = ({ assignmentId: id }) => spendLatePass({ assignmentId: id }),
  onRecordPractice = recordClosedPractice,
  children = null,
}) {
  const held = answers.get(assignmentId);
  const [state, setState] = useState(() => (held?.settled ? { id: assignmentId, status: 'ready', answer: held.answer } : { id: assignmentId, status: 'checking', answer: null }));
  // Recorded by the server in THIS mount: the questions may be drawn.
  const [acknowledged, setAcknowledged] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reopened, setReopened] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notNow, setNotNow] = useState(false);
  // "Not now" and back: the pressed button is gone, so the focus goes to what replaced it.
  const asked = useRef(null);
  const pressed = useRef(false);
  const answerNotNow = (value) => { pressed.current = true; setNotNow(value); };
  useEffect(() => { if (pressed.current) asked.current?.focus(); }, [notNow]);
  const used = useRef(false);
  const inFlight = useRef(false);

  useEffect(() => {
    if (!assignmentId) return undefined;
    const entry = askOnce(assignmentId, onCheck);
    if (entry.settled) { setState({ id: assignmentId, status: 'ready', answer: entry.answer }); return undefined; }
    let current = true;
    setState({ id: assignmentId, status: 'checking', answer: null });
    entry.promise.then((answer) => {
      if (current) setState({ id: assignmentId, status: answer ? 'ready' : 'skip', answer });
    });
    return () => { current = false; };
  // The callables are stable in the app; the assignment decides.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId]);

  if (!assignmentId) return children;
  // A pass was used from here: the work is open, and this no-credit copy is
  // not the place to do it.
  if (reopened) return <p role="status" data-late-pass-gate="reopened" style={{ padding: 24, margin: 0, fontWeight: 800 }}>{LATE_PASS_OFFER.reopened}</p>;
  // The check has not answered for THIS assignment yet: no question is drawn.
  if (state.id !== assignmentId || state.status === 'checking') {
    return <p role="status" data-late-pass-gate="checking" style={{ padding: 24, margin: 0 }}>{LATE_PASS_OFFER.checking}</p>;
  }
  const offer = state.status === 'ready' ? latePassOfferFrom(state.answer) : null;

  // Late answers wait for the teacher, and the answers here were not seen yet.
  const lateAnswersWait = state.status === 'ready' && Number(state.answer?.lateAnswersWaiting) > 0;
  const passOffered = offer?.kind === 'offer';

  if ((passOffered || lateAnswersWait) && !acknowledged) {
    const practiceAnyway = async () => {
      if (inFlight.current) return;
      inFlight.current = true;
      setBusy(true);
      setError('');
      try {
        // The server records it BEFORE any answer is shown here.
        await onRecordPractice({ assignmentId });
        practiced.add(assignmentId);
        // The answer held said "a pass can reopen it": no longer true. The
        // next question asks the server again.
        answers.delete(assignmentId);
        setAcknowledged(true);
      } catch (failure) {
        setError(failure?.answersStillSending === true ? failure.message : LATE_PASS_OFFER.lockFailed);
      } finally {
        inFlight.current = false;
        setBusy(false);
      }
    };
    // "Not now": nothing is shown or recorded, and the way back asks again.
    if (notNow && !passOffered) {
      return (
        <div data-late-pass-gate="not-now" style={{ padding: 16 }}>
          <button ref={asked} type="button" style={button(false)} onClick={() => answerNotNow(false)}>{LATE_PASS_OFFER.practiceAnywayLabel}</button>
        </div>
      );
    }
    return (
      <section data-late-pass-gate="choice" aria-labelledby="closed-work-late-pass-title" style={panel}>
        <h2 id="closed-work-late-pass-title" ref={asked} tabIndex={-1} style={{ margin: 0, fontSize: 'calc(19 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>
          {passOffered ? <><span aria-hidden="true">⏰ </span>{LATE_PASS_OFFER.practiceTitle}</> : LATE_ANSWER_PRACTICE.title}
        </h2>
        {passOffered && (
          <p style={{ margin: '8px 0 0', lineHeight: 1.5 }}>
            {offer.windowEndsWords ? `Use a Late Pass and you can finish it for full credit until ${offer.windowEndsWords}. ` : ''}
            {offer.sentence} {latePassHeldWords(offer.passesHeld)}
          </p>
        )}
        <p data-late-pass-warning="" style={{ margin: '8px 0 0', lineHeight: 1.5, fontWeight: 800 }}>{lateAnswersWait ? LATE_ANSWER_PRACTICE.sentence : LATE_PASS_OFFER.practiceWarning}</p>
        {error && <p role="alert" style={{ margin: '8px 0 0', color: 'var(--mm-error-text)', fontWeight: 800 }}>{error}</p>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          {passOffered && <button type="button" data-late-pass-use="" style={button(true)} disabled={busy} onClick={() => setDialogOpen(true)}>{LATE_PASS_OFFER.useLabel}</button>}
          <button type="button" data-late-pass-practice-anyway="" style={button(false)} disabled={busy} onClick={practiceAnyway}>
            {busy ? 'One moment…' : LATE_PASS_OFFER.practiceAnywayLabel}
          </button>
          {!passOffered && <button type="button" style={button(false)} disabled={busy} onClick={() => answerNotNow(true)}>{LATE_ANSWER_PRACTICE.notNowLabel}</button>}
        </div>
        {dialogOpen && (
          <Suspense fallback={null}>
            <UseLatePassDialog
              start={{ assignmentId, title }}
              onCheck={onCheck}
              onUse={async (input) => { const result = await onUse(input); used.current = true; return result; }}
              onClose={() => {
                setDialogOpen(false);
                if (used.current) { used.current = false; answers.delete(assignmentId); setReopened(true); }
              }}
            />
          </Suspense>
        )}
      </section>
    );
  }

  return (
    <>
      {offer?.kind === 'reason' && !practiced.has(assignmentId) && (
        <p data-late-pass-reason="" role="note" style={{ margin: '6px 8px', padding: '8px 12px', borderRadius: 10, background: 'var(--mm-surface-control)', border: '1px solid var(--mm-border-soft)', color: 'var(--mm-text)', fontSize: 'calc(14 * var(--mm-px))', textAlign: 'left' }}>
          <strong>Late Pass:</strong> {offer.text}
        </p>
      )}
      {children}
    </>
  );
}
