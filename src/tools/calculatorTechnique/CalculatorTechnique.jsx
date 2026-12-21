import React, { useEffect, useRef } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import ToolShell, { Panel, ResultPill, TaskCard } from '../shared/ToolShell';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import { SubmitText } from '../shared/ToolRuntimeContext';
import { calculatorTechniqueGrader } from '../../../functions/shared/serverGrading/tools/calculatorTechnique.mjs';
import { techniqueOf } from '../../../functions/shared/calculatorTechniques/catalog.mjs';
import {
  applyTechniqueEvent,
  buildCalculatorTechniqueWork,
  emptyTechniqueRecord,
  sanitizeTechniqueRecord,
} from '../../../functions/shared/calculatorTechniques/techniqueRecord.mjs';
import { readTechniqueSnapshot, setTechniqueListener } from '../../platform/calculatorTechnique/techniqueObserverBus.js';

/*
 * A CALCULATOR TECHNIQUE ITEM (docs/plans/2026-12-17-staar-calculator-
 * technique-trainings.md). The prompt, the routine's checklist, the answer
 * box and Check. The student does the routine on THE QUESTION'S OWN graphing
 * calculator (the work bar's Calculator button): this tool draws none of its
 * own, so the calculator policy decides, exactly as for any question, whether
 * there is one (the no-calculator rule for grades 6 and 7, an assignment set
 * to no calculator, an assessment context), and which gray points it shows.
 *
 * It listens to that calculator through techniqueObserverBus.js and keeps the
 * technique record (functions/shared/calculatorTechniques/techniqueRecord.mjs):
 * the calculator's state and the named actions, never keystrokes.
 *
 *   Learn  the checklist ticks as each stage is done, and a coach line names
 *          the next step or what is off (graded by the same grader the
 *          server runs, on the record as it is now).
 *   Show   the checklist names the routine and does not tick.
 *
 * Stages are shown after Check only where feedback is immediate: the
 * platform's ToolRuntimeContext decides that, as for every tool.
 */
/*
 * The record as a saved draft brings it back (toolDraftShape.js): bounded by
 * the same rule Check uses, so a damaged draft opens and a valid one comes
 * back as it was saved. A draft that is not a record at all starts the item
 * over with an empty record: nothing is invented.
 */
const restoreTechniqueRecord = (techniqueId) => (value) => {
  const clean = sanitizeTechniqueRecord(value);
  if (!clean) return { value: emptyTechniqueRecord(techniqueId), issues: ['unreadable-record'] };
  return JSON.stringify(clean) === JSON.stringify(value) ? { value, issues: [] } : { value: clean, issues: ['record-repaired'] };
};

const inputStyle = { width: '100%', padding: 9, border: '1px solid var(--mm-tint-border)', borderRadius: 8, boxSizing: 'border-box', background: 'var(--mm-input-bg)', color: 'var(--mm-input-text)' };
const actionStyle = { marginTop: 14, padding: '10px 16px', border: 0, borderRadius: 8, background: 'var(--mm-primary)', color: 'var(--mm-on-primary)', fontWeight: 800, cursor: 'pointer' };

export default function CalculatorTechnique({ questionData = {}, onAction }) {
  const { spec, entry, mode } = techniqueOf(questionData);
  const { feedback, submit } = useToolSubmission(onAction);
  const [answer, setAnswer] = usePersistentToolState('answer', '');
  const [techniqueRecord, setTechniqueRecord] = usePersistentToolState('techniqueRecord', emptyTechniqueRecord(spec.id), { normalize: restoreTechniqueRecord(spec.id) });
  // When this item opened, so an action's time is "seconds into the item", never a clock time.
  const openedAt = useRef(Date.now());

  // Whether this item's calculator has said anything: only then is the
  // calculator's state at Check this item's (techniqueObserverBus.js
  // readTechniqueSnapshot answers with the last calculator opened).
  const heardRef = useRef(false);
  useEffect(() => setTechniqueListener((event) => {
    heardRef.current = true;
    setTechniqueRecord((current) => applyTechniqueEvent(current, event, Date.now() - openedAt.current));
  }), [setTechniqueRecord]);

  const work = buildCalculatorTechniqueWork({ answer, techniqueRecord });
  useReportToolWork(work);

  if (!entry) {
    return <ToolShell title="Calculator technique" subtitle="This item names a technique MathMaster does not have."><p role="alert">This calculator technique item cannot be shown. Tell your teacher.</p></ToolShell>;
  }

  // Learn mode's live checklist: the shared grader, on the record as it is now.
  const live = mode === 'learn' ? gradeToolCheck(calculatorTechniqueGrader(), questionData, work) : null;
  const passedNow = new Set((live?.parts || []).filter((part) => part.isCorrect).map((part) => part.id));
  const nextStage = mode === 'learn' ? entry.stages.find((stage) => !passedNow.has(stage.id)) : null;
  const shownParts = feedback?.metadata?.parts || null;

  const check = () => {
    // The calculator's state at submit, read now (the student may not have left the last line).
    const snapshot = heardRef.current ? readTechniqueSnapshot() : null;
    const record = snapshot ? applyTechniqueEvent(techniqueRecord, { type: 'state', ...snapshot }, Date.now() - openedAt.current) : techniqueRecord;
    if (snapshot) setTechniqueRecord(record);
    const submitted = buildCalculatorTechniqueWork({ answer, techniqueRecord: record });
    const result = gradeToolCheck(calculatorTechniqueGrader(), questionData, submitted);
    submit({ isCorrect: result.isCorrect, score: result.score }, submitted, { mode, parts: result.parts });
  };

  return (
    <ToolShell title="Calculator technique" subtitle={entry.label} badge={mode === 'learn' ? 'Learn' : 'Show'}>
      <TaskCard question={questionData} task={`Use the graphing calculator (the Calculator button) to ${entry.label.toLowerCase()}, then type the answer.`} steps={[]} />
      <Panel title={mode === 'learn' ? 'The routine (it ticks as you go)' : 'The routine'}>
        {/* data-technique-actions: the named actions recorded so far, for the browser journey to read. */}
        <ol data-technique-checklist={mode} data-technique-actions={work.techniqueRecord ? work.techniqueRecord.actions.map((action) => action.type).join(',') : ''} style={{ margin: 0, paddingLeft: 22 }}>
          {entry.stages.map((stage) => {
            const done = mode === 'learn' && passedNow.has(stage.id);
            return (
              <li key={stage.id} data-technique-stage={stage.id} data-technique-stage-done={mode === 'learn' ? String(done) : undefined} style={{ margin: '4px 0', color: done ? 'var(--mm-success-text)' : 'var(--mm-text)' }}>
                {mode === 'learn' ? <span aria-hidden="true">{done ? '✓ ' : '○ '}</span> : null}
                {stage.label}
                {mode === 'learn' ? <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{done ? ', done' : ', not done yet'}</span> : null}
              </li>
            );
          })}
        </ol>
        {mode === 'learn' ? (
          <p data-technique-coach="" aria-live="polite" style={{ marginTop: 10, color: 'var(--mm-text-muted)' }}>
            {nextStage ? nextStage.coach : 'Every step of the routine is done. Check your answer.'}
          </p>
        ) : null}
      </Panel>
      <Panel title="Your answer">
        <label style={{ display: 'block' }}>
          {spec.units ? `Answer (${spec.units})` : 'Answer'}
          <input data-technique-answer="" value={answer} onChange={(event) => setAnswer(event.target.value)} style={inputStyle} inputMode="decimal" autoComplete="off" />
        </label>
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check</SubmitText></button>
        {feedback ? (
          <div style={{ marginTop: 12 }}>
            <ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'Every step of the routine, and the answer.' : 'Some steps of the routine are not shown yet.'}</ResultPill>
            {shownParts ? (
              <ul data-technique-result="" style={{ margin: '8px 0 0', paddingLeft: 22 }}>
                {shownParts.map((part) => <li key={part.id} data-technique-result-stage={part.id} data-passed={String(part.isCorrect)}>{part.isCorrect ? '✓' : '✗'} {part.label}</li>)}
              </ul>
            ) : null}
          </div>
        ) : null}
      </Panel>
    </ToolShell>
  );
}
