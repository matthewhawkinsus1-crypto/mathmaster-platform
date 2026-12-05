import React, { useEffect, useRef, useState } from 'react';
import RewardDialog from '../../rewards/RewardDialog.jsx';
import { LATE_PASS, formatRewardDate } from '../../../platform/rewards/rewardWallet.js';
import { latePassErrorMessage, latePassFinishByWords } from '../../../platform/rewards/latePassCandidates.js';

/*
 * USING A LATE PASS: PICK → CHECK → CONFIRM → DONE.
 *
 * The check is the server's own decision (checkLatePassUse, which writes
 * nothing): the confirm step shows its words, so the student reads exactly
 * what reopens, what stays closed and until when, before anything is spent.
 * A refusal is the server's sentence plus "Nothing was used." A double click
 * spends one pass: a ref holds the press, and the server replays a retry.
 *
 * Loaded on demand, only when the student opens it (StudentRewardsCenter).
 */
export default function UseLatePassDialog({
  candidates = [],
  passesHeld = 0,
  onCheck,
  onUse,
  onClose,
  nowMs = Date.now(),
}) {
  const [step, setStep] = useState('choose');
  const [assignmentId, setAssignmentId] = useState('');
  const [chosen, setChosen] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);
  const inFlight = useRef(false);
  const headingRef = useRef(null);
  const firstStep = useRef(true);

  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    headingRef.current?.focus();
  }, [step]);

  const selected = candidates.find((entry) => entry.assignmentId === assignmentId) || null;

  const check = async () => {
    if (inFlight.current || !selected) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    setChosen(selected);
    try {
      const result = await onCheck({ assignmentId: selected.assignmentId });
      setAnswer(result);
      setStep('confirm');
    } catch (checkError) {
      setError(latePassErrorMessage(checkError));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const use = async () => {
    if (inFlight.current || !chosen || !answer?.allowed) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await onUse({ assignmentId: chosen.assignmentId });
      setDone({ title: chosen.title, until: latePassFinishByWords(result, answer), replay: result?.outcome === 'alreadyUsed' });
      setStep('done');
    } catch (useError) {
      setError(latePassErrorMessage(useError));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <RewardDialog titleId="use-late-pass-title" describedById="use-late-pass-description" onClose={onClose} busy={busy}>
      {step === 'choose' && (
        <>
          <h2 id="use-late-pass-title" ref={headingRef} tabIndex={-1}>{LATE_PASS.icon} Use a Late Pass</h2>
          <p id="use-late-pass-description" className="rw-text">{LATE_PASS.studentDescription}</p>
          {candidates.length === 0 ? (
            <p className="rw-feedback rw-feedback--info" role="status">You have no closed work a Late Pass can reopen right now.</p>
          ) : (
            <fieldset style={{ border: 0, padding: 0, margin: '14px 0 0' }}>
              <legend className="rw-row__title" style={{ marginBottom: 8 }}>Closed work you can reopen</legend>
              <div style={{ display: 'grid', gap: 8 }}>
                {candidates.map((entry) => {
                  const checked = entry.assignmentId === assignmentId;
                  return (
                    <label key={entry.assignmentId} className={`rw-choice${checked ? ' rw-choice--selected' : ''}`}>
                      <input type="radio" name="late-pass-assignment" value={entry.assignmentId} checked={checked} onChange={() => setAssignmentId(entry.assignmentId)} />
                      <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                        <span className="rw-row__title">{entry.title}</span>
                        {entry.dueAt && <span className="rw-muted" style={{ display: 'block' }}>Was due {formatRewardDate(entry.dueAt, nowMs)}</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
          <details className="rw-disclosure">
            <summary>Why isn&apos;t my assignment here?</summary>
            <ul className="rw-steps rw-muted">
              <li>It is still open. Finish it by its due date.</li>
              <li>It is a quiz or a test. Use the retest instead.</li>
              <li>You already used a Late Pass on it, or your teacher turned Late Passes off for it.</li>
            </ul>
          </details>
          {error && <p className="rw-feedback rw-feedback--bad" role="alert">{error}</p>}
          <div className="rw-actions">
            <button type="button" className="rw-button" disabled={!selected || busy} onClick={check}>{busy ? 'Checking…' : 'Next'}</button>
            <button type="button" className="rw-button rw-button--quiet" disabled={busy} onClick={onClose}>Cancel</button>
          </div>
        </>
      )}

      {step === 'confirm' && chosen && answer && (
        <>
          <h2 id="use-late-pass-title" ref={headingRef} tabIndex={-1}>
            {answer.allowed ? `Reopen ${chosen.title} until ${answer.windowEndsWords}?` : `${chosen.title} can't take a Late Pass`}
          </h2>
          <div id="use-late-pass-description">
            {answer.allowed ? (
              <>
                <p className="rw-text"><strong>Uses 1 Late Pass.</strong> {passesHeld - 1 === 1 ? 'You will have 1 left.' : `You will have ${Math.max(0, passesHeld - 1)} left.`}</p>
                <ul className="rw-steps">
                  <li>{answer.sentence}</li>
                  {answer.recoveryMayOpen && <li>Doing the Practice can unlock their Recovery.</li>}
                  <li>
                    Finish by {answer.windowEndsWords} and it counts as on time.
                    {answer.windowCutShort ? ' That is less than 24 hours: your Late Passes end with the marking period.' : ''}
                  </li>
                  <li>What you already did is kept. Your grade can only go up.</li>
                </ul>
              </>
            ) : (
              <p className="rw-feedback rw-feedback--info" role="alert">{answer.message} Nothing was used.</p>
            )}
          </div>
          {error && <p className="rw-feedback rw-feedback--bad" role="alert">{error}</p>}
          <div className="rw-actions">
            {answer.allowed && (
              <button type="button" className="rw-button" disabled={busy} aria-disabled={busy} onClick={use}>
                {busy ? 'Using…' : error ? 'Try again' : 'Use my Late Pass'}
              </button>
            )}
            <button type="button" className="rw-button rw-button--quiet" disabled={busy} onClick={() => { setError(''); setStep('choose'); }}>
              {answer.allowed ? 'Not now' : 'Back'}
            </button>
          </div>
          <p className="rw-sr-only" aria-live="polite">{busy ? 'Using your Late Pass…' : ''}</p>
        </>
      )}

      {step === 'done' && done && (
        <>
          <h2 id="use-late-pass-title" ref={headingRef} tabIndex={-1}>✓ {done.title} is open</h2>
          <p id="use-late-pass-description" className="rw-feedback rw-feedback--ok" role="status">
            {done.replay ? 'Your Late Pass was already used here. Nothing more was spent. ' : ''}
            Finish by {done.until} and it counts as on time.
          </p>
          <div className="rw-actions">
            <button type="button" className="rw-button" onClick={onClose}>Done</button>
          </div>
        </>
      )}
    </RewardDialog>
  );
}
