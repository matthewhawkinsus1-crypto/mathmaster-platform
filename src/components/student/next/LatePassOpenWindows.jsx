/*
 * A STUDENT'S OPEN LATE PASSES IN THE NEW VIEW: WHAT IS OPEN, THE TIME LEFT, AND "END MY LATE PASS" (slice 2a).
 *
 * A copy, on purpose, of what My Rewards draws in its Late Pass card (StudentRewardsCenter.jsx): sharing the one there
 * would change the build today's students have, and the new view must not. The two are held alike by a test that draws
 * both and presses them side by side (tests/platform/newStudentViewLatePassWindows.test.mjs): change one, change the
 * other. When today's view goes, the copy there goes with it. It is drawn inside an element with the rewards
 * stylesheet (rewards.css), which its caller loads.
 */
import React, { useRef, useState } from 'react';
import { finishLatePassErrorMessage } from '../../../platform/rewards/latePassCandidates.js';
import { LATE_PASS_FINISH, LATE_PASS_FINISH_CONFIRM } from '../../../../functions/shared/latePass.mjs';

/*
 * "I'M DONE" (LP2, owner 2026-12-18): end this open Late Pass now, after a
 * confirm step in the owner's words. Drawn only with LATE_PASS_FINISH on
 * (latePass.mjs, off as shipped) and a way to ask the server (`onFinish`).
 */
function FinishLatePass({ entry, onFinish, onFinished }) {
  const [step, setStep] = useState('idle');
  const [error, setError] = useState(null);
  const inFlight = useRef(false);
  const finish = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setStep('busy');
    setError(null);
    try {
      await onFinish({ assignmentId: entry.assignmentId });
      setStep('idle');
      if (onFinished) onFinished();
    } catch (failure) {
      setError(finishLatePassErrorMessage(failure));
      setStep('confirm');
    } finally {
      inFlight.current = false;
    }
  };
  if (step === 'idle') {
    return (
      <div className="rw-actions" style={{ marginTop: 6 }}>
        <button type="button" className="rw-button rw-button--quiet rw-button--small" data-late-pass-finish={entry.assignmentId} onClick={() => setStep('confirm')}>
          {LATE_PASS_FINISH_CONFIRM.confirm}
        </button>
      </div>
    );
  }
  return (
    <div role="group" aria-label={`End your Late Pass on ${entry.title}`} data-late-pass-finish-confirm={entry.assignmentId} style={{ marginTop: 6 }}>
      <p className="rw-text" style={{ margin: 0 }}>{LATE_PASS_FINISH_CONFIRM.question}</p>
      {error && <p className="rw-feedback rw-feedback--bad" role="alert">{error}</p>}
      <div className="rw-actions">
        <button type="button" className="rw-button rw-button--small" disabled={step === 'busy'} onClick={finish}>
          {step === 'busy' ? 'Ending…' : LATE_PASS_FINISH_CONFIRM.confirm}
        </button>
        <button type="button" className="rw-button rw-button--quiet rw-button--small" disabled={step === 'busy'} onClick={() => { setStep('idle'); setError(null); }}>
          {LATE_PASS_FINISH_CONFIRM.cancel}
        </button>
      </div>
    </div>
  );
}

/** `windows`: openLatePassWindows' answer. `onFinish`, `onFinished`: as FinishLatePass's; with no way to ask, no button. `showTimeLeft` is false for a
 * student who sees no countdowns, who gets the end alone; My Rewards has no such rule. */
export default function LatePassOpenWindows({ windows = [], onFinish = null, onFinished = null, showTimeLeft = true }) {
  const canFinish = LATE_PASS_FINISH === true && typeof onFinish === 'function';
  return (
    <>
      {windows.map((entry) => (
        <React.Fragment key={entry.assignmentId}>
          <p className="rw-feedback rw-feedback--info" role="status" data-qa="late-pass-open">
            <strong>Open: {entry.title}.</strong>{showTimeLeft && <> {entry.hoursLeft <= 1 ? 'Less than 1 hour left.' : `${entry.hoursLeft} hours left.`}</>} Finish by {entry.endsWords}.
          </p>
          {canFinish && <FinishLatePass entry={entry} onFinish={onFinish} onFinished={onFinished} />}
        </React.Fragment>
      ))}
    </>
  );
}
