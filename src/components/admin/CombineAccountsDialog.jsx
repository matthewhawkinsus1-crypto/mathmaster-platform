import { useMemo, useState } from 'react';
import { describeAuthError } from '../../auth/authService';
import { compareStudentsByName, formatStudentLabel } from '../../platform/studentName';
import { combineStudentAccounts, previewStudentAccountMerge } from '../../platform/admin/studentAccountMergeStore.js';
import { lacksClassroom, lacksGradebook } from '../../platform/rewards/practicePassWords.js';
import Dialog from '../../ui/Dialog.jsx';

/*
 * "COMBINE WITH ANOTHER ACCOUNT…" — Sign-in Access, root administrator only.
 *
 * One student with two MathMaster accounts: the one they use every day is
 * kept, the other is retired. The server (combineStudentAccounts) does all of
 * it: this dialog asks which account to retire and the district ID, shows the
 * server's dry run (which account's work each assignment keeps, and why; what
 * stays with the retired account), and combines only after the administrator
 * confirms that plan. Nothing is graded or decided here.
 *
 * Loaded lazily by SignInAccess.jsx, so it never costs the app's first load.
 */

const field = { display: 'block', fontWeight: 800, color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))', marginTop: 12 };
const input = {
  display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, minHeight: 40, padding: '0 10px',
  border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-text)',
  fontSize: 'calc(15 * var(--mm-px))',
};
const button = {
  minHeight: 40, padding: '0 14px', border: '1px solid var(--mm-border)', borderRadius: 8,
  background: 'var(--mm-surface)', color: 'var(--mm-text)', fontWeight: 800, cursor: 'pointer',
};
const primary = { ...button, border: 0, background: 'var(--mm-primary)', color: 'var(--mm-on-primary)' };
const TONES = {
  error: { background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' },
  warning: { background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)' },
};
const notice = (tone) => ({ margin: '12px 0 0', padding: '10px 12px', borderRadius: 8, lineHeight: 1.5, ...TONES[tone] });

/**
 * The owner's condition on Q76: before anyone confirms, the screen says that the retired account's goal words are
 * deleted and do not come back. Shown only when the dry run counts some (retiredAccount.stays.goalWords, above 0).
 */
export const GoalWordsNotice = ({ retireLabel, count }) => (count > 0 ? (
  <p style={notice('warning')}>
    {retireLabel} has words the student typed on {count} goal{count === 1 ? '' : 's'}. Combining deletes those words, and they do not come back, even if the combine is undone later.
  </p>
) : null);
const cell = { padding: '7px 8px', textAlign: 'left', verticalAlign: 'top', borderBottom: '1px solid var(--mm-border-soft)' };

const gradeText = (grade) => (typeof grade === 'number' && Number.isFinite(grade) ? String(Math.round(grade)) : 'No grade');
const digitsOnly = (value) => /^\d{1,20}$/.test(String(value || ''));

export default function CombineAccountsDialog({ keepStudent, students = [], onClose, onCombined }) {
  const keepId = keepStudent.studentId;
  const keepLabel = formatStudentLabel(keepStudent, { includeId: true });
  const candidates = useMemo(
    () => students.filter((student) => student.studentId !== keepId && !student.mergedInto).slice().sort(compareStudentsByName),
    [students, keepId],
  );
  const [retireId, setRetireId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [plan, setPlan] = useState(null);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const retireStudent = candidates.find((student) => student.studentId === retireId) || null;
  const retireLabel = retireStudent ? formatStudentLabel(retireStudent, { includeId: true }) : retireId;

  const chooseRetire = (value) => {
    setRetireId(value);
    const chosen = candidates.find((student) => student.studentId === value);
    // Usually the retired account's own ID is the student's real district number.
    setDistrictId(chosen ? (digitsOnly(chosen.studentId) ? chosen.studentId : chosen.sisStudentId || '') : '');
    setPlan(null);
    setChecked(false);
    setError('');
  };

  const preview = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setPlan(null);
    setChecked(false);
    try {
      setPlan(await previewStudentAccountMerge({ keepStudentId: keepId, retireStudentId: retireId, districtId: districtId.trim() }));
    } catch (caught) {
      setError(describeAuthError(caught));
    } finally {
      setBusy(false);
    }
  };

  const combine = async () => {
    if (!plan?.ok || !checked) return;
    setBusy(true);
    setError('');
    try {
      const result = await combineStudentAccounts({
        keepStudentId: keepId, retireStudentId: retireId, districtId: plan.districtId.to, planDigest: plan.planDigest,
      });
      const copied = Number(result.copiedAssignmentCount) || 0;
      const failures = result.afterCommit?.failures || [];
      onCombined?.([
        `Combined ${retireLabel} into ${keepLabel}.`,
        `Its district ID is now ${plan.districtId.to}, and ${copied} assignment${copied === 1 ? '' : 's'} came from the retired account.`,
        result.nameCarried ? `It had no name on file, so it now has the retired account's name, ${result.nameCarried.displayName}.` : '',
        failures.length ? `Still to finish (run Combine again to retry): ${failures.join('; ')}.` : '',
      ].filter(Boolean).join(' '));
    } catch (caught) {
      setError(describeAuthError(caught));
      setBusy(false);
    }
  };

  const stays = plan?.retiredAccount?.stays || {};
  return (
    <div role="presentation" style={{ position: 'fixed', inset: 0, zIndex: 12000, display: 'grid', placeItems: 'center', padding: 16, background: 'var(--mm-scrim)' }}>
      <Dialog
        as="section"
        aria-label={`Combine ${keepLabel} with another account`}
        onClose={onClose}
        closeOnEscape={!busy}
        style={{ width: 'min(760px, 100%)', maxHeight: '92vh', overflowY: 'auto', boxSizing: 'border-box', padding: 22, borderRadius: 14, background: 'var(--mm-surface)', color: 'var(--mm-text)', boxShadow: 'var(--mm-shadow-lg)' }}
      >
        <h3 style={{ marginTop: 0 }}>Combine {keepLabel} with another account</h3>
        <p style={{ lineHeight: 1.55, color: 'var(--mm-text-muted)', margin: 0 }}>
          Use this when one student has two MathMaster accounts. <strong>{keepLabel}</strong>, the account the student uses, is kept.
          The other account is retired: it stops signing in and leaves its class, and it is kept with all of its records.
          Nothing changes until you review what would change and press Combine.
        </p>

        <form onSubmit={preview}>
          <label style={field}>Account to retire
            <select value={retireId} onChange={(event) => chooseRetire(event.target.value)} style={input} required>
              <option value="">Choose the account the student no longer uses</option>
              {candidates.map((student) => (
                <option key={student.studentId} value={student.studentId}>{formatStudentLabel(student, { includeId: true })}</option>
              ))}
            </select>
          </label>
          <label style={field}>The student&apos;s district ID, checked against the district record
            <input value={districtId} onChange={(event) => { setDistrictId(event.target.value); setPlan(null); setChecked(false); }} inputMode="numeric" autoComplete="off" maxLength={20} required style={input} />
          </label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
            <button type="submit" disabled={busy || !retireId || !districtId.trim()} style={{ ...primary, opacity: busy || !retireId || !districtId.trim() ? 0.6 : 1 }}>
              {busy && !plan ? 'Checking…' : 'Show what would change'}
            </button>
            <button type="button" onClick={onClose} disabled={busy} style={button}>Cancel</button>
          </div>
        </form>

        {error && <p role="alert" style={notice('error')}>{error}</p>}

        {plan && (
          <section aria-label="What would change" style={{ marginTop: 18 }}>
            {!plan.ok && (
              <div role="alert" style={notice('error')}>
                <strong>These accounts cannot be combined yet.</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>{plan.blocking.map((reason) => <li key={reason}>{reason}</li>)}</ul>
              </div>
            )}
            <p style={{ lineHeight: 1.55 }}>
              <strong>District ID:</strong> {plan.districtId?.from !== plan.districtId?.to && <>{keepLabel} changes from {plan.districtId?.from || 'none'} to </>}<strong>{plan.districtId?.to}</strong>{globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksGradebook() ? '. Grade exports use this number.' : '. Grade exports and TEAMS use this number.'}
            </p>
            {plan.nameCarried && (
              <p style={{ lineHeight: 1.55 }}>
                <strong>Name:</strong> {keepLabel} has no name on file, so it is given the retired account&apos;s name, <strong>{plan.nameCarried.displayName}</strong>.
                Check that it is this student&apos;s name.
              </p>
            )}

            <h4 style={{ marginBottom: 6 }}>Assignments with work on {retireLabel}</h4>
            {plan.assignments.length === 0 ? <p>The retired account has no assignment work.</p> : (
              <div role="region" aria-label="Assignment decisions" tabIndex={0} style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(13 * var(--mm-px))' }}>
                  <thead>
                    <tr style={{ background: 'var(--mm-surface-sunken)' }}>
                      <th style={cell}>Assignment</th>
                      <th style={cell}>Kept account</th>
                      <th style={cell}>Retired account</th>
                      <th style={cell}>What happens</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plan.assignments.map((row) => (
                      <tr key={row.assignmentId}>
                        <td style={cell}>{row.title || row.assignmentId}</td>
                        <td style={cell}>{row.holders === 'both' ? gradeText(row.keepGrade) : 'No work'}</td>
                        <td style={cell}>{gradeText(row.retireGrade)}</td>
                        <td style={cell}>
                          <strong>{row.copied ? 'Retired account’s work is copied' : 'Kept account’s work stays'}</strong>
                          <div style={{ color: 'var(--mm-text-muted)' }}>{row.reason}</div>
                          {row.note && <div style={{ color: 'var(--mm-warning-text)' }}>{row.note}</div>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p style={{ color: 'var(--mm-text-muted)' }}>
              {plan.keepOnlyAssignmentCount} other assignment{plan.keepOnlyAssignmentCount === 1 ? '' : 's'} only on {keepLabel} {plan.keepOnlyAssignmentCount === 1 ? 'is' : 'are'} not touched.
            </p>

            <h4 style={{ marginBottom: 6 }}>The retired account, {retireLabel}</h4>
            <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.55 }}>
              {(plan.retiredAccount?.changes || []).map((line) => <li key={line}>{line}</li>)}
              <li>
                Its sign-in stays with it, not with {keepLabel}: {stays.signInAliases || 0} sign-in ID{stays.signInAliases === 1 ? '' : 's'},
                {' '}{stays.pinSet ? 'a PIN' : 'no PIN'}, {stays.googleSignIn?.length ? `Google sign-in ${stays.googleSignIn.join(', ')}` : 'no Google sign-in'},
                {!(globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksClassroom()) && <> and {stays.classroomRosterLinks || 0} Google Classroom link{stays.classroomRosterLinks === 1 ? '' : 's'}</>}.
              </li>
            </ul>
            {stays.unfinishedAnswers > 0 && (
              <p style={notice('warning')}>The retired account has {stays.unfinishedAnswers} unfinished answer{stays.unfinishedAnswers === 1 ? '' : 's'} still waiting to be submitted. They will be recorded on the retired account, not copied.</p>
            )}
            <GoalWordsNotice retireLabel={retireLabel} count={stays.goalWords} />
            {(plan.warnings || []).map((warning) => <p key={warning} style={notice('warning')}>{warning}</p>)}
            <details style={{ marginTop: 10 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800 }}>Records that stay with the retired account</summary>
              <ul style={{ paddingLeft: 20, lineHeight: 1.5, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
                {(plan.collectionsThatStay || []).map((entry) => <li key={entry.collection}><strong>{entry.collection}</strong>: {entry.why}</li>)}
                {Object.entries(plan.subcollectionsThatStay || {}).map(([name, why]) => <li key={name}><strong>{name}</strong>: {why}</li>)}
              </ul>
            </details>

            {plan.ok && (
              <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--mm-border)' }}>
                <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', lineHeight: 1.5 }}>
                  <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} style={{ marginTop: 4 }} />
                  <span>I checked district ID {plan.districtId?.to} against the district record, and both accounts belong to this student.</span>
                </label>
                <button type="button" onClick={combine} disabled={busy || !checked} style={{ ...primary, marginTop: 10, opacity: busy || !checked ? 0.6 : 1 }}>
                  {busy ? 'Combining…' : 'Combine accounts'}
                </button>
              </div>
            )}
          </section>
        )}
      </Dialog>
    </div>
  );
}
