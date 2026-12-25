import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import StudentGlobalNav, { STUDENT_DESTINATION } from '../StudentGlobalNav.jsx';
import ClassPointsWallet from '../ClassPointsWallet.jsx';
import ClassPointsCelebrations from '../ClassPointsCelebrations.jsx';
import UsePracticePassDialog from './UsePracticePassDialog.jsx';
import RewardHistory from './RewardHistory.jsx';
import ClassRewardsShelf from './ClassRewardsShelf.jsx';
import { STUDENT_SELF_NEUTRAL_LABEL, formatStudentName } from '../../../platform/studentName.js';
import { SR_ONLY_STYLE } from '../../../ui/srOnly.js';
import { studentPeriodLabel } from '../../../platform/student/studentWords.js';
import {
  LATE_PASS,
  PRACTICE_PASS,
  badgeView,
  describeExpiry,
  describeGrantSource,
  formatRewardDate,
  grantReason,
} from '../../../platform/rewards/rewardWallet.js';
import { useStudentClassRewards } from '../../../platform/rewards/useClassRewards.js';
import { finishLatePassErrorMessage, latePassCandidates, openLatePassWindows } from '../../../platform/rewards/latePassCandidates.js';
import { LATE_PASS_FINISH, LATE_PASS_FINISH_CONFIRM } from '../../../../functions/shared/latePass.mjs';
import '../../rewards/rewards.css';

// The Late Pass dialog is fetched only when a student opens it.
const UseLatePassDialog = lazy(() => import('./UseLatePassDialog.jsx'));

/*
 * MY REWARDS — ONE PLACE A STUDENT CAN ANSWER:
 *
 *   What do I have?           Practice Passes (×n), badges, Class Points
 *   What does each one do?    one plain sentence, from the shared catalog
 *   What else can I spend on? my teacher's class rewards (non-academic)
 *   Can I use it now?         the button says so, or says why not
 *   What happened when I did? Practice excused for … (and History)
 *   What did I earn before?   History, loaded only when opened
 *
 * Presentational: the wallet arrives already built (rewardWallet.js), and the
 * one action — using a pass — goes through `onUsePracticePass`, which calls
 * the server. Nothing here counts down optimistically: every number comes from
 * the live listener, so a pass used in another tab disappears here too.
 */

// `waiting`: why the number of passes is not known ('loading', 'failed', 'noClass'); null when it is.
const PASSES_WAITING = Object.freeze({
  loading: 'Reading your passes…',
  failed: 'Your passes could not be read right now. Nothing is lost.',
  noClass: 'Passes belong to a class. You are not in a class yet.',
});

function PracticePassCard({ wallet, newGrantIds, onOpen, unavailable, nowMs, waiting = null, pointsKnown = true }) {
  const passes = wallet.practicePasses;
  const points = wallet.classPoints;
  const canUse = !unavailable && !waiting && (passes.count > 0 || points.canBuyPass);
  const isNew = passes.grants.some((grant) => newGrantIds.has(grant.grantId));
  return (
    <section aria-labelledby="practice-pass-heading" className={`rw-card rw-card--pass${isNew ? ' rw-celebrate' : ''}`}>
      <div className="rw-reward-head">
        <span className="rw-reward-icon" aria-hidden="true">{PRACTICE_PASS.icon}</span>
        <div style={{ minWidth: 0 }}>
          <h2 id="practice-pass-heading">
            Practice Pass {isNew && <span className="rw-chip rw-chip--new">New</span>}
          </h2>
          <div className="rw-count">
            {/* "3available" run together as text; the words are a hidden
                span's, since a label on a bare div is not read (AX18). */}
            <span aria-hidden="true">{waiting ? '—' : passes.count}<small>available</small></span>
            <span style={SR_ONLY_STYLE}>{waiting ? 'Number not known' : `${passes.count} available`}</span>
          </div>
        </div>
      </div>
      {waiting && <p className="rw-muted" role="status" style={{ marginTop: 8 }}>{PASSES_WAITING[waiting]}</p>}
      <p className="rw-text">{PRACTICE_PASS.studentDescription}</p>
      {passes.count > 0 && passes.nextExpiry && (
        <p className={passes.expiringSoonCount ? 'rw-chip rw-chip--warn' : 'rw-muted'} style={{ marginTop: 8 }}>
          {passes.expiringSoonCount
            ? `⏳ ${passes.expiringSoonCount} expire${passes.expiringSoonCount === 1 ? 's' : ''} ${describeExpiry(passes.nextExpiry, nowMs)} — use it or lose it`
            : `Next one expires ${describeExpiry(passes.nextExpiry, nowMs)}`}
        </p>
      )}
      {!waiting && passes.count === 0 && (
        <p className="rw-muted" style={{ marginTop: 8 }}>
          {points.canBuyPass
            ? 'You have no passes, but you can trade 100 Class Points for one.'
            : `Earn one in a Live Challenge or from your teacher — or save up 100 Class Points${pointsKnown ? ` (${points.pointsNeeded} more to go)` : ''}.`}
        </p>
      )}
      <div className="rw-actions">
        <button type="button" className="rw-button" disabled={!canUse} onClick={onOpen}>
          {passes.count > 0 ? 'Use a Practice Pass' : 'Trade 100 points for a pass'}
        </button>
      </div>
      {passes.count > 0 && (
        <details className="rw-disclosure">
          <summary>Where my passes came from</summary>
          <ul className="rw-list">
            {passes.grants.map((grant) => (
              <li key={grant.grantId} className="rw-row">
                <span className="rw-row__main">
                  <span className="rw-row__title">{describeGrantSource(grant)}</span>
                  {grantReason(grant) && <span className="rw-muted"> — {grantReason(grant)}</span>}
                  <span className="rw-muted" style={{ display: 'block' }}>
                    {formatRewardDate(grant.awardedAt, nowMs)}
                    {grant.expiresAt ? ` · expires ${describeExpiry(grant.expiresAt, nowMs)}` : ' · never expires'}
                  </span>
                </span>
                {newGrantIds.has(grant.grantId) && <span className="rw-chip rw-chip--new">New</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="rw-muted" style={{ marginTop: 10 }}>{PRACTICE_PASS.studentHowToUse}</p>
    </section>
  );
}

/*
 * THE LATE PASS CARD (docs/plans/2026-12-04-late-pass.md). Shown only to a
 * student who holds a Late Pass or has a window open: a card for a reward
 * nobody gave them would be a promise. The open window comes first, because
 * that is the work to do now.
 */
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

function LatePassCard({ wallet, windows, candidateCount, onOpen, unavailable, nowMs, onFinish = null, onFinished = null }) {
  const canFinish = LATE_PASS_FINISH === true && typeof onFinish === 'function';
  const passes = wallet.latePasses || { count: 0, nextExpiry: null };
  return (
    <section aria-labelledby="late-pass-heading" className="rw-card rw-card--pass" data-qa="late-pass-card">
      <div className="rw-reward-head">
        <span className="rw-reward-icon" aria-hidden="true">{LATE_PASS.icon}</span>
        <div style={{ minWidth: 0 }}>
          <h2 id="late-pass-heading">Late Pass</h2>
          <div className="rw-count">
            <span aria-hidden="true">{passes.count}<small>available</small></span>
            <span style={SR_ONLY_STYLE}>{`${passes.count} available`}</span>
          </div>
        </div>
      </div>
      {windows.map((entry) => (
        <React.Fragment key={entry.assignmentId}>
          <p className="rw-feedback rw-feedback--info" role="status" data-qa="late-pass-open">
            <strong>Open: {entry.title}.</strong> {entry.hoursLeft <= 1 ? 'Less than 1 hour left.' : `${entry.hoursLeft} hours left.`} Finish by {entry.endsWords}.
          </p>
          {canFinish && <FinishLatePass entry={entry} onFinish={onFinish} onFinished={onFinished} />}
        </React.Fragment>
      ))}
      <p className="rw-text">{LATE_PASS.studentDescription}</p>
      {passes.count > 0 && passes.nextExpiry && (
        <p className="rw-muted" style={{ marginTop: 8 }}>{`They end ${describeExpiry(passes.nextExpiry, nowMs)}. Save them for when something gets in the way.`}</p>
      )}
      <div className="rw-actions">
        <button type="button" className="rw-button" disabled={unavailable || passes.count === 0 || windows.length > 0} onClick={onOpen}>
          Use a Late Pass
        </button>
      </div>
      {windows.length > 0 && passes.count > 0 && <p className="rw-muted">Finish your open one first.</p>}
      {windows.length === 0 && passes.count > 0 && candidateCount === 0 && <p className="rw-muted">None of your closed work can be reopened right now.</p>}
    </section>
  );
}

export default function StudentRewardsCenter({
  student = {},
  wallet,
  classPoints = null,
  inventoryUnavailable = false,
  redemptions = [],
  eligibleAssignments = [],
  onUsePracticePass,
  // ({ assignmentId, payWith }) => the server's answer before a use, or null.
  onCheckPracticePass = null,
  loadHistory,
  newGrantIds = new Set(),
  supportPresentation = {},
  onNavigate = null,
  onLogout = null,
  nowMs = Date.now(),
  // The teacher's class rewards: { catalog, requests, unavailable, redeem }.
  // When the caller does not pass them, this screen opens its own listeners
  // for the signed-in student's class — only for a real student (role,
  // id and class of record), never in a teacher's preview.
  classRewards = undefined,
  // The Late Pass: { assignments, onCheck, onUse, loadUses, loadPolicy, onFinish }. Absent: no card.
  latePass = null,
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [latePassOpen, setLatePassOpen] = useState(false);
  const [latePassUses, setLatePassUses] = useState([]);
  // The class's saved Late Pass settings: whether a second use on one
  // assignment is allowed decides which closed work is offered. null: none saved.
  const [latePassPolicy, setLatePassPolicy] = useState(null);
  // The caller may build `latePass` afresh each render: the loader is held in
  // a ref so the student's uses are read once when the screen opens, and again
  // only after a use or when the dialog closes, never on every render.
  const loadLatePassUsesRef = useRef(latePass?.loadUses);
  loadLatePassUsesRef.current = latePass?.loadUses;
  const loadLatePassPolicyRef = useRef(latePass?.loadPolicy);
  loadLatePassPolicyRef.current = latePass?.loadPolicy;
  const refreshLatePassUses = useCallback(() => {
    const load = loadLatePassUsesRef.current;
    if (typeof load !== 'function') return;
    load().then((uses) => setLatePassUses(Array.isArray(uses) ? uses : []), () => {});
    const loadPolicy = loadLatePassPolicyRef.current;
    if (typeof loadPolicy === 'function') loadPolicy().then((policy) => setLatePassPolicy(policy || null), () => {});
  }, []);
  const hasLatePass = Boolean(latePass);
  useEffect(() => { if (hasLatePass) refreshLatePassUses(); }, [hasLatePass, refreshLatePassUses]);
  const latePassWindows = useMemo(() => openLatePassWindows({ uses: latePassUses, assignments: latePass?.assignments || [], nowValue: nowMs }), [latePassUses, latePass?.assignments, nowMs]);
  const latePassAssignments = latePass?.assignments;
  const latePassChoices = useMemo(() => (hasLatePass ? latePassCandidates({
    assignments: latePassAssignments || [], classId: student?.classId, classPeriod: student?.classPeriod, nowValue: nowMs, studentId: student?.id, uses: latePassUses, policy: latePassPolicy,
  }) : []), [hasLatePass, latePassAssignments, student?.classId, student?.classPeriod, student?.id, nowMs, latePassUses, latePassPolicy]);
  const showLatePass = Boolean(latePass) && ((wallet.latePasses?.count || 0) > 0 || latePassWindows.length > 0);
  const newIds = useMemo(() => (newGrantIds instanceof Set ? newGrantIds : new Set(newGrantIds || [])), [newGrantIds]);
  const ownClassRewards = useStudentClassRewards({
    studentId: student?.role === 'student' ? student.id : null,
    classId: student?.role === 'student' ? student.classId : null,
    enabled: classRewards === undefined,
  });
  const shelfData = classRewards === undefined ? ownClassRewards : (classRewards || {});
  const pointsKnown = Boolean(classPoints) && !classPoints.unavailable;
  // `grants` is null until the first answer: "0 available" is said only once there is one (useStudentClassPoints.js).
  const noClass = student?.role === 'student' && !student.classId;
  const passesWaiting = noClass ? 'noClass' : inventoryUnavailable ? 'failed' : classPoints?.grants === null ? 'loading' : null;
  const pointsWaiting = noClass ? 'noClass' : classPoints?.failed === false ? 'loading' : null;

  return (
    <div
      className={`rw-page ${supportPresentation.highContrast ? 'mathmaster-support-high-contrast' : ''} ${supportPresentation.largeText ? 'mathmaster-support-large-text' : ''}`}
      style={{ fontSize: supportPresentation.largeText ? '120%' : undefined }}
    >
      <div className="rw-page__inner">
        <header className="rw-header">
          <div style={{ textAlign: 'left' }}>
            <h1>My Rewards</h1>
            <p>{formatStudentName(student, { lastFirst: false, neutralLabel: STUDENT_SELF_NEUTRAL_LABEL })}{studentPeriodLabel(student.classPeriod) ? ` · ${studentPeriodLabel(student.classPeriod)}` : ''}</p>
          </div>
          <StudentGlobalNav current={STUDENT_DESTINATION.REWARDS} onNavigate={onNavigate} onLogout={onLogout} dense />
        </header>

        {inventoryUnavailable && (
          <p className="rw-feedback rw-feedback--info" role="status">
            Your rewards could not load right now. Nothing is lost — check again in a minute.
          </p>
        )}

        <div className="rw-grid rw-grid--two">
          <PracticePassCard
            wallet={wallet}
            newGrantIds={newIds}
            onOpen={() => setDialogOpen(true)}
            unavailable={inventoryUnavailable}
            nowMs={nowMs}
            waiting={passesWaiting}
            pointsKnown={pointsKnown}
          />
          <ClassPointsWallet
            account={classPoints?.account}
            transactions={classPoints?.transactions || []}
            unavailable={Boolean(classPoints?.unavailable)}
            waiting={pointsWaiting}
          />
        </div>

        {showLatePass && (
          <LatePassCard
            wallet={wallet}
            windows={latePassWindows}
            candidateCount={latePassChoices.length}
            onOpen={() => setLatePassOpen(true)}
            unavailable={inventoryUnavailable}
            nowMs={nowMs}
            onFinish={latePass?.onFinish || null}
            onFinished={refreshLatePassUses}
          />
        )}

        {/* Practice Pass stays first; the teacher's own rewards come next. */}
        <ClassRewardsShelf
          catalog={shelfData.catalog || null}
          requests={shelfData.requests || []}
          balance={pointsKnown ? Number(classPoints?.account?.balance) || 0 : 0}
          balanceKnown={pointsKnown}
          unavailable={Boolean(shelfData.unavailable)}
          onRedeem={shelfData.redeem}
          nowMs={nowMs}
        />

        {wallet.badges.length > 0 && (
          <section aria-labelledby="badges-heading" className="rw-card">
            <h2 id="badges-heading">🏅 Badges</h2>
            {/* Grouped by what they recognize, so growth, effort and mastery
                read as achievements in their own right, not only wins. */}
            {(wallet.badgeGroups || [{ group: 'all', heading: null, badges: wallet.badges }]).map((group) => (
              <div key={group.group} data-qa={`badge-group-${group.group}`}>
                {group.heading && <h3 style={{ marginTop: 12 }}>{group.heading}</h3>}
                <ul className="rw-list">
                  {group.badges.map((grant) => {
                    const view = badgeView(grant);
                    return (
                      <li key={grant.grantId} className={`rw-row${newIds.has(grant.grantId) ? ' rw-celebrate' : ''}`}>
                        <span className="rw-reward-icon" aria-hidden="true" style={{ fontSize: 'calc(24 * var(--mm-px))' }}>{view.icon}</span>
                        <span className="rw-row__main">
                          <span className="rw-row__title">{view.label}</span>
                          {view.description && <span className="rw-muted" style={{ display: 'block' }}>{view.description}</span>}
                          <span className="rw-muted" style={{ display: 'block' }}>
                            {[describeGrantSource(grant), grantReason(grant) !== view.label ? grantReason(grant) : null, formatRewardDate(grant.awardedAt, nowMs)].filter(Boolean).join(' · ')}
                          </span>
                        </span>
                        {newIds.has(grant.grantId) ? <span className="rw-chip rw-chip--new">New</span> : <span className="rw-chip rw-chip--ok">Earned</span>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        )}

        {wallet.excusedAssignments.length > 0 && (
          <section aria-labelledby="excused-heading" className="rw-card">
            <h2 id="excused-heading">Practice excused</h2>
            <p className="rw-muted">You used a Practice Pass on these. In MathMaster their Practice is marked Excused. In TEAMS it counts as 100 where your class sends that Practice.</p>
            <ul className="rw-list">
              {wallet.excusedAssignments.map((redemption) => (
                <li key={redemption.redemptionId} className="rw-row">
                  <span className="rw-row__main">
                    <span className="rw-row__title">{redemption.assignmentTitle || 'Assignment'}</span>
                    <span className="rw-muted" style={{ display: 'block' }}>
                      Used {formatRewardDate(redemption.redeemedAt, nowMs)} · {redemption.paidWith === 'pass' ? 'with a Practice Pass' : 'with 100 Class Points'}
                    </span>
                  </span>
                  <span className="rw-chip rw-chip--pass">✓ Excused</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <RewardHistory loadHistory={loadHistory} redemptions={redemptions} nowMs={nowMs} />

        {classPoints && <ClassPointsCelebrations announcements={classPoints.announcements} />}
      </div>

      {latePassOpen && (
        <Suspense fallback={null}>
          <UseLatePassDialog
            candidates={latePassChoices}
            passesHeld={wallet.latePasses?.count || 0}
            onCheck={latePass.onCheck}
            onUse={async (input) => { const result = await latePass.onUse(input); refreshLatePassUses(); return result; }}
            onClose={() => { setLatePassOpen(false); refreshLatePassUses(); }}
            nowMs={nowMs}
          />
        </Suspense>
      )}

      {dialogOpen && (
        <UsePracticePassDialog
          wallet={wallet}
          eligibleAssignments={eligibleAssignments}
          onUse={onUsePracticePass}
          onCheck={onCheckPracticePass}
          onClose={() => setDialogOpen(false)}
          nowMs={nowMs}
        />
      )}
    </div>
  );
}
