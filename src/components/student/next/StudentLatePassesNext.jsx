/*
 * LATE PASSES IN THE NEW GRADES (screen 09, and p08 on a phone; the build's
 * 2c): how many are left and when they end, what is open on one now, and the
 * closed work one could reopen. A tab on a laptop or tablet; on a phone, a
 * section of Raise my grade.
 *
 * Its own file, fetched when it is first shown. It spends nothing: "Use a Late
 * Pass" opens today's confirm step (UseLatePassDialog.jsx), which asks the
 * server. The open windows, and "End my Late Pass" while LATE_PASS_FINISH is
 * on, read and work as My Rewards' do (LatePassOpenWindows.jsx).
 */
import { useId } from 'react';
import LatePassOpenWindows from './LatePassOpenWindows.jsx';
import { LATE_PASS_OFFER } from '../../../platform/rewards/latePassCandidates.js';
import { LATE_PASS, describeExpiry, formatRewardDate } from '../../../platform/rewards/rewardWallet.js';
import '../../rewards/rewards.css';

// UseLatePassDialog.jsx's own list, word for word (newStudentViewLatePasses.test.mjs holds the two equal).
const WHY_NOT = Object.freeze([
  'It is still open. Finish it by its due date.',
  'It is a quiz or a test. Use the retest instead.',
  'You already used a Late Pass on it, or your teacher turned Late Passes off for it.',
  `You saw its solutions, or practiced on it after it closed. ${LATE_PASS_OFFER.askTeacher}`,
]);

/** `gradeNow(assignmentId)`: the grade as Grades draws it (held and hidden included), handed over: importing its model here
 * split a file of the first load in two. `gains`: assignment id → the TEAMS answer's own words ("Up to +5 on your average"), where the server sent them. */
export default function StudentLatePassesNext({ passes, gradeNow, gains = {}, hidden, hideCountdowns = false, onContinue, onUse, onFinished }) {
  const id = useId();
  const nowMs = Date.now();
  const { held, nextExpiry, windows, candidates, onFinish } = passes;
  return (
    <div className="sv-g-passes" data-late-passes="">
      <div className="sv-g-body">
        <section className="sv-g-card sv-g-passes__held" aria-labelledby={`${id}-held`}>
          <h2 id={`${id}-held`} data-late-passes-left={held}><strong>{held}</strong> Late {held === 1 ? 'Pass' : 'Passes'} left</h2>
          <p>{LATE_PASS.studentDescription}{held > 0 && nextExpiry && <> <strong>They end {hideCountdowns ? formatRewardDate(nextExpiry, nowMs) : describeExpiry(nextExpiry, nowMs)}.</strong></>}</p>
        </section>
        {windows.length > 0 && (
          <section className="sv-g-card" aria-labelledby={`${id}-open`}>
            <h2 id={`${id}-open`}>Open on a Late Pass now</h2>
            {windows.map((entry) => (
              <div key={entry.assignmentId} className="sv-g-pass" data-late-pass-window={entry.assignmentId}>
                <div><LatePassOpenWindows windows={[entry]} showTimeLeft={!hideCountdowns} onFinish={onFinish} onFinished={onFinished} /></div>
                <button type="button" className="sv-g-button sv-g-button--main" onClick={() => onContinue(entry.assignmentId)}>Continue<span className="mm-visually-hidden">: {entry.title}</span></button>
              </div>
            ))}
          </section>
        )}
        {held > 0 && (
          <section className="sv-g-card" aria-labelledby={`${id}-closed`}>
            <h2 id={`${id}-closed`}>Closed work a pass can reopen</h2>
            {windows.length > 0 && <p className="sv-g-quiet">Finish your open one first.</p>}
            {candidates.length === 0 && <p className="sv-g-quiet">None of your closed work can be reopened right now.</p>}
            {candidates.length > 0 && (
              <ul className="sv-g-ways">
                {candidates.map((entry) => {
                  const now = gradeNow(entry.assignmentId);
                  return (
                    <li key={entry.assignmentId} data-late-pass-candidate={entry.assignmentId}>
                      <span>
                        <strong>{entry.title}</strong>
                        <span className="sv-g-way">
                          {entry.dueAt && `Was due ${formatRewardDate(entry.dueAt, nowMs)}`}{now && <> · {now}</>}{!hidden && gains[entry.assignmentId] && ` · ${gains[entry.assignmentId]}`}
                        </span>
                      </span>
                      <button type="button" className="sv-g-button sv-g-button--pass" disabled={windows.length > 0} onClick={() => onUse(entry)}>{LATE_PASS_OFFER.useLabel}<span className="mm-visually-hidden">: {entry.title}</span></button>
                    </li>
                  );
                })}
              </ul>
            )}
            <details className="sv-g-why">
              <summary>Why isn&apos;t my assignment here?</summary>
              <ul>{WHY_NOT.map((line) => <li key={line}>{line}</li>)}</ul>
            </details>
          </section>
        )}
      </div>
      <section className="sv-g-card sv-g-passes__from" aria-labelledby={`${id}-from`}>
        <h2 id={`${id}-from`}>Where Late Passes come from</h2>
        <p>From your teacher. Each one can be used once. If you look at the solutions for closed work, or practice on it, a pass can no longer reopen it.</p>
      </section>
    </div>
  );
}
