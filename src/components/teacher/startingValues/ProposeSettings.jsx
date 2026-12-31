import { useId, useRef, useState } from 'react';
import { refusedInWords } from '../../../app/teacher/refusedInWords.js';
import { AI_BUILD_OFFERED } from '../../../services/assignmentAiService.js';
import { PROPOSAL_LIMITS, proposalAnswerWords, proposalOnScreen } from '../../../../functions/shared/teachingSettingsProposal.mjs';
import { className, proposeTeachingSettings, saveProposedTeachingSettings } from '../../../platform/teacher/teachingSettings/teachingSettingsClient.js';

/*
 * TELL MATHMASTER WHAT TO CHANGE (docs/plans/teacher-settings-design.md, part
 * 5; behind TEACHING_SETTINGS_AI, and only in a district that has AI help).
 *
 * The AI answers with a list. "Now" and "New" are worked out here from what is
 * stored and from the settings list, so they are true whatever the AI said, and
 * nothing is saved until "Make these changes" is pressed.
 */
const listed = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

export default function ProposeSettings({ settings, classes, editing, onChanged }) {
  const id = useId();
  const [words, setWords] = useState('');
  const [proposal, setProposal] = useState(null);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(null);
  const wordsRef = useRef(null);
  const resultRef = useRef(null);
  if (!AI_BUILD_OFFERED) return null;

  const named = classes.map((entry) => ({ classId: entry.classId, name: className(entry) }));
  const shown = proposal?.outcome === 'changes' ? proposalOnScreen(proposal, { settings, classes: named }) : null;
  const forWhom = !shown || proposal.level === 'teacher' ? 'all your classes' : listed(proposal.classIds.map((classId) => named.find((entry) => entry.classId === classId)?.name || 'one of your classes'));
  const back = () => { setProposal(null); wordsRef.current?.focus(); };

  const ask = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy('ask');
    setMessage(null);
    setProposal(null);
    try {
      setProposal(await proposeTeachingSettings(words));
      // The heading takes the focus, so a screen reader starts at the answer.
      setTimeout(() => resultRef.current?.focus(), 0);
    } catch (error) {
      setMessage({ ok: false, text: refusedInWords(error) });
    } finally {
      setBusy('');
    }
  };
  const make = async () => {
    if (busy) return;
    setBusy('save');
    setMessage(null);
    try {
      await saveProposedTeachingSettings({ targets: shown.targets, teacherRevision: shown.teacherRevision, values: shown.values });
      const one = proposal.level === 'teacher' ? '' : `choose ${proposal.classIds.length > 1 ? 'each class' : 'the class'} under “These are for”, then `;
      setMessage({ ok: true, text: `Saved for ${forWhom}. New lessons start this way. Lessons already made do not change. To put it back, ${one}open “What changed, and undo”.` });
      setWords('');
      back();
      await onChanged();
    } catch (error) {
      // Changed somewhere else since: "Now" is read again, and the teacher decides again.
      if (String(error?.code || '').endsWith('aborted')) await onChanged();
      setMessage({ ok: false, text: refusedInWords(error) });
    } finally {
      setBusy('');
    }
  };

  return (
    <section className="nls-ask" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>Tell MathMaster what to change</h3>
      <form onSubmit={ask}>
        <label htmlFor={`${id}-words`}>What do you want to change?</label>
        <p id={`${id}-help`} className="nls-text">
          Use your own words, such as “Give my Algebra 1 classes a week for late work.” MathMaster’s AI shows you what would change. Nothing changes until you press the button. Do not type a student’s name.
        </p>
        <textarea
          id={`${id}-words`} ref={wordsRef} className="nls-input" rows={2} maxLength={PROPOSAL_LIMITS.wordsMax} value={words} readOnly={Boolean(busy)} disabled={editing}
          aria-describedby={`${id}-help`} onChange={(event) => { setWords(event.target.value); setProposal(null); setMessage(null); }}
        />
        <button type="submit" className="tw-btn" disabled={Boolean(busy) || editing || !words.trim()}>{busy === 'ask' ? 'Working it out…' : 'Show me the change'}</button>
        {editing && <p className="nls-text">Save or cancel the changes you made below first.</p>}
      </form>
      {proposal && !shown && <p className="nls-text nls-ask__answer" ref={resultRef} tabIndex={-1}>{proposalAnswerWords(proposal)}</p>}
      {shown && !shown.rows.length && <p className="nls-text nls-ask__answer" ref={resultRef} tabIndex={-1}>Nothing would change for {forWhom}. It is already that way.</p>}
      {shown && shown.rows.length > 0 && (
        <div className="nls-ask__answer">
          <h4 ref={resultRef} tabIndex={-1}>What would change for {forWhom}</h4>
          <table className="nls-ask__table">
            <thead><tr><th scope="col">Setting</th><th scope="col">Now</th><th scope="col">New</th></tr></thead>
            <tbody>
              {shown.rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.name}{row.touchesGrade && <span className="nls-text">This can change grades on new lessons.</span>}</th>
                  <td>{row.now}</td>
                  <td><strong>{row.next}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.same.length > 0 && <p className="nls-text">Already that way: {listed(shown.same)}.</p>}
          {shown.keeps.map((sentence) => <p key={sentence} className="nls-text">{sentence}</p>)}
          <p className="nls-text">New lessons start this way. Lessons already made do not change.</p>
          {shown.problem && <p role="alert" className="nls-bad">{shown.problem}</p>}
          <div className="nls-ask__buttons">
            <button type="button" className="tw-btn tw-btn--primary" onClick={make} disabled={Boolean(busy) || editing || Boolean(shown.problem)}>{busy === 'save' ? 'Saving…' : 'Make these changes'}</button>
            <button type="button" className="tw-btn" onClick={back} disabled={Boolean(busy)}>Change my words</button>
            <button type="button" className="tw-btn" onClick={() => { setWords(''); back(); }} disabled={Boolean(busy)}>Cancel</button>
          </div>
        </div>
      )}
      {message && <p role={message.ok ? 'status' : 'alert'} className={message.ok ? 'nls-text' : 'nls-bad'}>{message.text}</p>}
    </section>
  );
}
