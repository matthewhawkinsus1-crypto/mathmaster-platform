import { useMemo } from 'react';
import useLocalDraftState from './useLocalDraftState';
import { resolveGuidedNotes } from './guidedNotes';
import { SupportedTextActions } from './platform/supports/SupportedText.jsx';

/*
 * TIPS, IN THE NOTES POP-UP (owner decision 2026-12-02).
 *
 * On the screens these are "Tips"; the code, the saved settings and the lesson
 * files keep the name guidedNotes, so nothing stored changes.
 *
 * This used to be a bar in the page above the work ("Need help? Guided
 * Notes"), folded until pressed. It is now drawn only where the student has
 * asked for their notes (QuestionEngine's Notes button, SupportSheet), so the
 * note is shown whole: there is nothing left to fold.
 */
export default function GuidedClassworkCoach({
  question,
  draftKey,
  enabled = false,
  mode = 'automatic',
  activeStageId = null,
  workflowProgress = null,
  disabled = false,
  // Read aloud / Translate for the note on screen (pass 3, HELP-6 / HELP-21):
  // the same actions, and the same entitlement, as hints and feedback.
  readAloud = null,
  translation = null,
  onSupportEvidence = null,
}) {
  const steps = useMemo(() => resolveGuidedNotes(question, { mode }), [question, mode]);
  const [manualStepIndex, setManualStepIndex] = useLocalDraftState(draftKey ? `${draftKey}:guided-step` : null, 0);

  const synchronizedIndex = activeStageId
    ? steps.findIndex((step) => step.stageId === activeStageId)
    : -1;
  const safeManualIndex = Math.max(0, Math.min(steps.length - 1, Number(manualStepIndex) || 0));
  const safeIndex = synchronizedIndex >= 0 ? synchronizedIndex : safeManualIndex;
  const currentStep = steps[safeIndex] || null;
  const workflowComplete = Boolean(workflowProgress?.complete);

  if (!enabled || !steps.length || !currentStep) return null;

  const synchronized = synchronizedIndex >= 0;
  const headerLabel = workflowComplete
    ? '✓ Tips complete'
    : `Tips · Step ${safeIndex + 1} of ${steps.length}`;

  return (
    <aside
      className="mathmaster-guided-notes"
      data-guided-notes=""
      style={{ margin: 0, borderRadius: '11px', border: '1px solid var(--mm-primary-border)', background: 'var(--mm-surface-tint)', textAlign: 'left', overflow: 'hidden' }}
    >
      <div
        style={{ boxSizing: 'border-box', width: '100%', minHeight: '46px', padding: '10px 13px', border: 0, background: workflowComplete ? 'var(--mm-success-bg)' : 'var(--mm-surface-tint)', color: workflowComplete ? 'var(--mm-success-text)' : 'var(--mm-primary-text)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', textAlign: 'left', fontWeight: 900 }}
      >
        <span>
          <span style={{ display: 'block', fontSize: 'calc(11 * var(--mm-px))', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{headerLabel}</span>
          <span style={{ display: 'block', marginTop: '2px', color: 'var(--mm-text-strong)', fontSize: 'calc(14 * var(--mm-px))' }}>{currentStep.title}</span>
        </span>
      </div>

      <div style={{ padding: '12px 14px 13px' }}>
          <p style={{ margin: 0, color: 'var(--mm-text)', lineHeight: 1.55, fontSize: 'calc(14 * var(--mm-px))' }}>{currentStep.instruction}</p>
          <SupportedTextActions text={[currentStep.title && `${currentStep.title}${/[.?!:]$/.test(currentStep.title) ? '' : '.'}`, currentStep.instruction].filter(Boolean).join(' ')} readAloud={readAloud} translation={translation} label="the tip" onEvidence={onSupportEvidence} />
          {synchronized ? (
            <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ padding: '4px 8px', borderRadius: 999, background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900 }}>Follows your current math step</span>
              {workflowProgress && <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>{workflowProgress.answered || 0} of {workflowProgress.total || steps.length} workflow steps complete</span>}
            </div>
          ) : steps.length > 1 ? (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '11px' }}>
              <button type="button" disabled={disabled || safeIndex === 0} onClick={() => setManualStepIndex(Math.max(0, safeIndex - 1))} style={{ padding: '7px 11px', border: '1px solid var(--mm-primary-border)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold' }}>Previous tip</button>
              <button type="button" disabled={disabled || safeIndex >= steps.length - 1} onClick={() => setManualStepIndex(Math.min(steps.length - 1, safeIndex + 1))} style={{ padding: '7px 11px', border: 'none', borderRadius: '8px', background: safeIndex >= steps.length - 1 ? '#dadce0' : '#1a73e8', color: '#fff', fontWeight: 'bold' }}>{safeIndex >= steps.length - 1 ? 'All tips viewed' : 'Next tip'}</button>
            </div>
          ) : null}
      </div>
    </aside>
  );
}
