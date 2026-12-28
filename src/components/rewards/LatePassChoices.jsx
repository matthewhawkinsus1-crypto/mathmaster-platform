import React, { useEffect, useId, useRef, useState } from 'react';
import { db } from '../../firebase.js';
import {
  LATE_PASS_DOES, LATE_PASS_HOURS, LATE_PASS_OPENS, LATE_PASS_TODAY, latePassChoicesFor,
} from '../../../functions/shared/latePassChoices.mjs';
import { normalizeLatePassPolicy } from '../../../functions/shared/latePass.mjs';
import { loadLatePassClassPolicy, setLatePassClassPolicy } from '../../platform/rewards/rewardsClient.js';
import { teacherRewardErrorMessage } from '../../platform/rewards/teacherRewardsModel.js';

/*
 * WHAT A LATE PASS DOES IN ONE CLASS (functions/shared/latePassChoices.mjs;
 * teacher settings, step 5), under the class's other Late Pass settings. The
 * server checks who may save and what. Loaded only while LATE_PASS_CHOICES is on.
 */
const FIELDS = [
  {
    key: 'does',
    label: 'What a Late Pass does',
    options: [
      [LATE_PASS_DOES.REOPEN, 'Reopens closed work'],
      [LATE_PASS_DOES.FULL_CREDIT, 'Gives full credit on late work that is still open'],
      [LATE_PASS_DOES.BOTH, 'Both'],
    ],
    note: 'Full credit on late work matters in lessons where late days cost points. In other lessons a pass then does nothing.',
  },
  { key: 'hours', label: 'How long it lasts', options: LATE_PASS_HOURS.map((hours) => [hours, `${hours} hours`]), note: 'It ends sooner if the marking period does.' },
  {
    key: 'opens',
    label: 'Sections it is for',
    options: [[LATE_PASS_OPENS.BOTH, 'Classwork and Practice'], [LATE_PASS_OPENS.CLASSWORK, 'Classwork only'], [LATE_PASS_OPENS.PRACTICE, 'Practice only']],
    note: 'Never a Warm-Up, an exit ticket or a Test. Recovery and the retest are their second chance.',
  },
];

export default function LatePassChoices({ classId }) {
  const id = useId();
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const inFlight = useRef(false);

  useEffect(() => {
    let live = true;
    loadLatePassClassPolicy({ db, classId })
      .then((stored) => {
        if (!live) return;
        setSaved(latePassChoicesFor(stored));
        setDraft(latePassChoicesFor(stored));
      })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [classId]);

  if (failed) return <p className="rw-feedback rw-feedback--info" role="status">What a Late Pass does could not load. Check again in a minute.</p>;
  if (!draft) return null;
  const changed = FIELDS.some(({ key }) => draft[key] !== saved[key]);

  const save = async () => {
    if (inFlight.current || !changed) return;
    inFlight.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      // The other settings as they stand now: they may have been saved since this opened.
      const { enabled, openAtOnce, perWeek } = normalizeLatePassPolicy(await loadLatePassClassPolicy({ db, classId }));
      const result = await setLatePassClassPolicy({ classId, enabled, openAtOnce, perWeek: perWeek || 7, ...draft });
      const next = latePassChoicesFor(result?.policy || draft);
      setSaved(next);
      setDraft(next);
      setFeedback({ tone: 'ok', text: 'Saved. It applies to the next Late Pass a student uses. Passes already used do not change.' });
    } catch (error) {
      setFeedback({ tone: 'bad', text: teacherRewardErrorMessage(error) });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby={`${id}-heading`} className="rw-card" data-qa="late-pass-choices">
      <h2 id={`${id}-heading`}>How Late Passes work in this class</h2>
      <div className="rw-grid rw-grid--two" style={{ marginTop: 12 }}>
        {FIELDS.map(({ key, label, options, note }) => (
          <div key={key} className="rw-label" style={{ alignContent: 'start' }}>
            <label htmlFor={`${id}-${key}`}>{label}</label>
            <select
              id={`${id}-${key}`}
              className="rw-input"
              value={draft[key]}
              disabled={busy}
              aria-describedby={`${id}-${key}-note`}
              onChange={(event) => {
                const value = key === 'hours' ? Number(event.target.value) : event.target.value;
                setDraft((current) => ({ ...current, [key]: value }));
                setFeedback(null);
              }}
            >
              {options.map(([value, text]) => <option key={value} value={value}>{text}{value === LATE_PASS_TODAY[key] ? ' (default)' : ''}</option>)}
            </select>
            <span id={`${id}-${key}-note`} className="rw-muted" style={{ fontWeight: 400 }}>{note}</span>
          </div>
        ))}
      </div>
      <div className="rw-actions">
        <button type="button" className="rw-button rw-button--small" disabled={busy || !changed} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
        {changed && !busy && <span className="rw-muted">Not saved yet.</span>}
      </div>
      {feedback && <p className={`rw-feedback rw-feedback--${feedback.tone}`} role={feedback.tone === 'bad' ? 'alert' : 'status'} style={{ margin: 0 }}>{feedback.text}</p>}
    </section>
  );
}
