import { useEffect, useState } from 'react';
import { getTeamsSyncState, setTeamsSyncPracticePass } from '../../platform/gradeTransfer/teamsSyncStore.js';
import {
  PRACTICE_PASS_LIMIT_CHOICES, practicePassLimitLabel, practicePassLimitSavedText, practicePassSetting,
} from '../../platform/gradeTransfer/teamsGradebookMirror.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';
import './rewards.css';

/*
 * HOW MANY PRACTICE PASSES A STUDENT MAY USE (decision C, owner 2026-12-04).
 * The limit applies in every class, linked to TEAMS or not, so its control
 * is here, beside the class's rewards, where every class can reach it
 * (review of #690 (2), finding 7). The same setting as the TEAMS mirror's
 * (setTeamsSyncPracticePass, `limit` only): the server enforces it on every
 * use. What a pass gives in TEAMS stays in the TEAMS mirror.
 *
 * Props: classId (required), className (optional).
 */
export default function PracticePassLimitSetting({ classId, className = '' }) {
  const name = className || 'this class';
  const [limit, setLimit] = useState(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let current = true;
    setLimit(null);
    setFailed(false);
    setNotice(null);
    getTeamsSyncState({ classId })
      .then((state) => { if (current) setLimit(practicePassSetting(state?.practicePass).limit); })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [classId]);

  const save = async (next) => {
    setSaving(true);
    setNotice(null);
    try {
      const result = await setTeamsSyncPracticePass({ classId, limit: next });
      const saved = practicePassSetting(result?.practicePass).limit;
      setLimit(saved);
      setNotice({ kind: 'ok', text: practicePassLimitSavedText(name, saved) });
    } catch (failure) {
      setNotice({ kind: 'bad', text: `Not saved: ${teacherErrorSentence(failure)} The limit in ${name} is what it was.` });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby={`practice-pass-limit-${classId}`} className="rw-card" data-qa="practice-pass-limit" data-practice-pass-limit={classId}>
      <h2 id={`practice-pass-limit-${classId}`}>Practice Passes{className ? ` — ${className}` : ''}</h2>
      <p className="rw-text">How many Practice Passes a student may use in one marking period. This applies whether or not the class sends grades to a gradebook.</p>
      {failed && <p className="rw-feedback rw-feedback--info" role="status">The setting could not load. Check again in a minute.</p>}
      {limit === null && !failed && <p className="rw-muted" role="status">Loading…</p>}
      {limit !== null && (
        <label className="rw-label" htmlFor={`practice-pass-limit-${classId}-select`}>
          Passes a student may use
          <select
            id={`practice-pass-limit-${classId}-select`}
            className="rw-input"
            style={{ maxWidth: '100%' }}
            value={String(limit)}
            disabled={saving}
            onChange={(event) => save(Number(event.target.value))}
          >
            {[...new Set([...PRACTICE_PASS_LIMIT_CHOICES, limit])].map((choice) => <option key={choice} value={String(choice)}>{practicePassLimitLabel(choice)}</option>)}
          </select>
        </label>
      )}
      {notice && <p className={`rw-feedback ${notice.kind === 'ok' ? 'rw-feedback--ok' : 'rw-feedback--bad'}`} role={notice.kind === 'ok' ? 'status' : 'alert'}>{notice.text}</p>}
    </section>
  );
}
