import React, { Suspense, lazy, useEffect, useId, useRef, useState } from 'react';
import { db } from '../../firebase.js';
import {
  LATE_PASS_DEFAULT_POLICY,
  LATE_PASS_PER_ASSIGNMENT_DEFAULT,
  LATE_PASS_PER_ASSIGNMENT_MAX,
  latePassPerAssignment,
  normalizeLatePassPolicy,
} from '../../../functions/shared/latePass.mjs';
import { loadLatePassClassPolicy, setLatePassClassPolicy } from '../../platform/rewards/rewardsClient.js';
import { teacherRewardErrorMessage } from '../../platform/rewards/teacherRewardsModel.js';
import './rewards.css';

/*
 * ONE CLASS'S LATE PASS SETTINGS (docs/plans/2026-12-04-late-pass.md, phase 4,
 * Q8), beside the class's rewards: on or off, how many open at once, how many
 * a week, and how many uses one assignment may take (1 or 2: LP1, owner
 * 2026-12-18). Not sold for Class Points (the owner's decision, 2026-12-04).
 *
 * Uses on one assignment is sent only when the teacher changes it, so a save
 * that leaves it alone sends, stores and answers what it did before the
 * setting existed (the server keeps a stored value when none is sent).
 *
 * One read when it opens (latePassClassPolicies/{classId}; firestore.rules let
 * the class's teacher read it) and one callable to save. The callable checks
 * the class's teacher of record on the server; this screen is a convenience,
 * not the protection. A change applies to the next pass a student uses: a
 * window already open is not touched.
 */

const LatePassChoices = globalThis.__LATE_PASS_CHOICES__ ? lazy(() => import('./LatePassChoices.jsx')) : null;

const OPEN_CHOICES = [1, 2, 3, 4];
const WEEK_CHOICES = [1, 2, 3, 4, 5, 6, 7];
const PER_ASSIGNMENT_CHOICES = Array.from({ length: LATE_PASS_PER_ASSIGNMENT_MAX }, (_, index) => index + 1);

// `onSaved(policy)`: told what the server saved, for a list on the same page that depends on it.
export default function LatePassClassSettings({ classId, className = '', onSaved = null }) {
  if (globalThis.__LATE_PASS_CHOICES__) {
    return (
      <>
        <SettingsBody key={classId || 'no-class'} classId={classId} className={className} onSaved={onSaved} />
        {classId && <Suspense fallback={null}><LatePassChoices key={classId} classId={classId} /></Suspense>}
      </>
    );
  }
  return <SettingsBody key={classId || 'no-class'} classId={classId} className={className} onSaved={onSaved} />;
}

function SettingsBody({ classId, className, onSaved }) {
  const [status, setStatus] = useState('loading');
  const [saved, setSaved] = useState(() => normalizeLatePassPolicy(null));
  const [draft, setDraft] = useState(() => normalizeLatePassPolicy(null));
  // Kept apart from the policy: onSaved and the list beside it read the policy as before.
  const [savedPerAssignment, setSavedPerAssignment] = useState(LATE_PASS_PER_ASSIGNMENT_DEFAULT);
  const [draftPerAssignment, setDraftPerAssignment] = useState(LATE_PASS_PER_ASSIGNMENT_DEFAULT);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const inFlight = useRef(false);
  const formId = useId();

  useEffect(() => {
    let live = true;
    if (!classId) return undefined;
    loadLatePassClassPolicy({ db, classId })
      .then((stored) => {
        if (!live) return;
        const policy = normalizeLatePassPolicy(stored);
        // A week limit of 0 (no limit) can be stored but is not offered here: show the default.
        const shown = { ...policy, perWeek: policy.perWeek || LATE_PASS_DEFAULT_POLICY.perWeek };
        setSaved(shown);
        setDraft(shown);
        setSavedPerAssignment(latePassPerAssignment(stored));
        setDraftPerAssignment(latePassPerAssignment(stored));
        setStatus('ready');
      })
      .catch(() => { if (live) setStatus('error'); });
    return () => { live = false; };
  }, [classId]);

  const perAssignmentChanged = draftPerAssignment !== savedPerAssignment;
  const changed = draft.enabled !== saved.enabled || draft.openAtOnce !== saved.openAtOnce || draft.perWeek !== saved.perWeek || perAssignmentChanged;
  const set = (patch) => { setDraft((current) => ({ ...current, ...patch })); setFeedback(null); };

  const save = async () => {
    if (inFlight.current || !changed) return;
    inFlight.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      // Left alone, the call is exactly the one before the setting existed.
      const result = perAssignmentChanged
        ? await setLatePassClassPolicy({ classId, enabled: draft.enabled, openAtOnce: draft.openAtOnce, perWeek: draft.perWeek, perAssignment: draftPerAssignment })
        : await setLatePassClassPolicy({ classId, enabled: draft.enabled, openAtOnce: draft.openAtOnce, perWeek: draft.perWeek });
      const next = normalizeLatePassPolicy(result?.policy || draft);
      setSaved(next);
      setDraft(next);
      if (onSaved) onSaved(next);
      const nextPerAssignment = latePassPerAssignment(result?.policy || { perAssignment: draftPerAssignment });
      setSavedPerAssignment(nextPerAssignment);
      setDraftPerAssignment(nextPerAssignment);
      setFeedback({ tone: 'ok', text: next.enabled ? 'Saved. It applies to the next Late Pass a student uses.' : 'Saved. Students in this class cannot use a Late Pass now. Windows already open stay open.' });
    } catch (error) {
      setFeedback({ tone: 'bad', text: teacherRewardErrorMessage(error) });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby={`${formId}-heading`} className="rw-card" data-qa="late-pass-class-settings">
      <h2 id={`${formId}-heading`}><span className="mm-classic-only">⏰ </span>Late Passes{className ? ` — ${className}` : ''}</h2>
      <p className="rw-text">{globalThis.__LATE_PASS_CHOICES__ ? 'A Late Pass is one more chance on one assignment. Never a quiz or test. Not sold for Class Points: passes come from you.' : 'A Late Pass reopens one closed assignment for 24 hours. Never a quiz or test. Not sold for Class Points: passes come from you.'}</p>
      {status === 'loading' && <p className="rw-muted" role="status">Loading…</p>}
      {status === 'error' && <p className="rw-feedback rw-feedback--info" role="status">The Late Pass settings could not load. Check again in a minute.</p>}
      {status === 'ready' && (
        <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
          <label className={`rw-choice ${draft.enabled ? 'rw-choice--selected' : ''}`}>
            <input type="checkbox" checked={draft.enabled} disabled={busy} onChange={(event) => set({ enabled: event.target.checked })} />
            <span>
              <span className="rw-row__title" style={{ display: 'block' }}>Students can use Late Passes in this class</span>
              <span className="rw-muted">Off: nobody can start one. Passes they hold are kept.</span>
            </span>
          </label>
          <div className="rw-grid rw-grid--two">
            <div className="rw-label">
              <label htmlFor={`${formId}-open`}>Open at one time</label>
              <select id={`${formId}-open`} className="rw-input" value={draft.openAtOnce} disabled={busy || !draft.enabled} onChange={(event) => set({ openAtOnce: Number(event.target.value) })}>
                {OPEN_CHOICES.map((value) => <option key={value} value={value}>{value}{value === LATE_PASS_DEFAULT_POLICY.openAtOnce ? ' (default)' : ''}</option>)}
              </select>
              <span className="rw-muted" style={{ fontWeight: 400 }}>A student finishes one before starting another.</span>
            </div>
            <div className="rw-label">
              <label htmlFor={`${formId}-week`}>Uses a week</label>
              <select id={`${formId}-week`} className="rw-input" value={draft.perWeek} disabled={busy || !draft.enabled} onChange={(event) => set({ perWeek: Number(event.target.value) })}>
                {WEEK_CHOICES.map((value) => <option key={value} value={value}>{value}{value === LATE_PASS_DEFAULT_POLICY.perWeek ? ' (default)' : ''}</option>)}
              </select>
              <span className="rw-muted" style={{ fontWeight: 400 }}>Monday to Sunday.</span>
            </div>
            <div className="rw-label">
              <label htmlFor={`${formId}-per-assignment`}>Uses on one assignment</label>
              <select id={`${formId}-per-assignment`} className="rw-input" data-late-pass-per-assignment="" value={draftPerAssignment} disabled={busy || !draft.enabled} onChange={(event) => { setDraftPerAssignment(Number(event.target.value)); setFeedback(null); }}>
                {PER_ASSIGNMENT_CHOICES.map((value) => <option key={value} value={value}>{value}{value === LATE_PASS_PER_ASSIGNMENT_DEFAULT ? ' (default)' : ''}</option>)}
              </select>
              <span className="rw-muted" style={{ fontWeight: 400 }}>{globalThis.__LATE_PASS_CHOICES__ ? 'With 2, a student can use a second pass on the same work after the first one ends. Each use counts toward the week.' : 'With 2, a student can reopen the same work once more after its 24 hours end. Each use counts toward the week.'}</span>
            </div>
          </div>
          <div className="rw-actions" style={{ marginTop: 0 }}>
            <button type="button" className="rw-button rw-button--small" disabled={busy || !changed} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
            {changed && !busy && <span className="rw-muted">Not saved yet.</span>}
          </div>
          {feedback && <p className={`rw-feedback rw-feedback--${feedback.tone}`} role={feedback.tone === 'bad' ? 'alert' : 'status'} style={{ margin: 0 }}>{feedback.text}</p>}
        </div>
      )}
    </section>
  );
}
