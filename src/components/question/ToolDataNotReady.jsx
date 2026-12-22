import { useEffect, useState } from 'react';
import RecoveryPanel from '../common/RecoveryPanel.jsx';
import { refusesToolSamples } from '../../../functions/shared/toolQuestionData.mjs';

/*
 * A TOOL QUESTION WHOSE NUMBERS ARE MISSING, ON SCREEN (TOOL-SAMPLE-NEVER-GRADED).
 *
 * Left alone the tool opens on its built-in example. A student never works
 * that as the question: they read ToolDataNotReady, the tool is not mounted,
 * and so nothing can be drafted, submitted or counted. A teacher's preview
 * keeps the tool, under ToolExampleNotice.
 *
 * The student's half waits for settings/serverGrading.refuseToolSamples, off
 * as shipped, the same switch the server refuses by.
 */

// How long a student waits for the setting before the question opens as it
// always has. The server reads the setting for itself either way.
export const TOOL_SAMPLE_SETTING_TIMEOUT_MS = 4000;

const readSetting = async () => {
  const [{ db }, { readSharedSetting }] = await Promise.all([
    import('../../firebase'),
    import('../../platform/district/districtSettings.js'),
  ]);
  return refusesToolSamples((await readSharedSetting(db, 'serverGrading')).data());
};

/**
 * null while it is being read, then whether the student's screen refuses.
 * `asked` is true only for a question with a gap, so no other question reads
 * anything. A setting that cannot be read is off.
 */
export function useToolSampleRefusal(asked, read = readSetting) {
  const [refuses, setRefuses] = useState(null);
  useEffect(() => {
    if (!asked) return undefined;
    let live = true;
    const settle = (value) => { if (live) { live = false; setRefuses(value); } };
    const timer = setTimeout(() => settle(false), TOOL_SAMPLE_SETTING_TIMEOUT_MS);
    read().then(settle, () => settle(false));
    return () => { live = false; clearTimeout(timer); };
  }, [asked, read]);
  return asked ? refuses : false;
}

const fieldNames = (gaps) => gaps.map((gap) => `${gap.field}${gap.problem === 'unreadable' ? ' (cannot be read)' : ''}`).join(', ');

export function ToolDataNotReady({ onNextQuestion = null, nextQuestionLabel = '' }) {
  return (
    <div data-tool-data-not-ready="">
      <RecoveryPanel
        compact
        title="This question is not ready"
        offerReport={false}
        {...(typeof onNextQuestion === 'function' ? {
          secondaryLabel: nextQuestionLabel ? `Go to ${nextQuestionLabel}` : 'Go to the next question',
          onSecondary: () => onNextQuestion(),
        } : {})}
      >
        <p style={{ margin: 0 }}>Tell your teacher. Nothing you did caused this, and MathMaster is not recording an answer for it.</p>
      </RecoveryPanel>
    </div>
  );
}

// "Open Work View" lies over the area's top right corner above 600px; a
// phone keeps a row of its own for it (WorkViewShell.css).
const WORK_VIEW_BUTTON_ROOM = 'clamp(14px, calc((100vw - 600px) * 999), 170px)';

/** Above the tool in a teacher's preview: what is on screen is the tool's example. */
export function ToolExampleNotice({ gaps }) {
  return (
    <p
      role="note"
      data-tool-example-notice=""
      style={{ margin: '0 0 12px', padding: `12px ${WORK_VIEW_BUTTON_ROOM} 12px 14px`, borderRadius: 10, border: '1px solid var(--mm-warning-border, #f9ab00)', background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', textAlign: 'left', lineHeight: 1.5 }}
    >
      <strong>Example only.</strong> This question has no numbers for the tool to use, so the tool is showing its own example. Missing: {fieldNames(gaps)}. Fix the question before students open it.
    </p>
  );
}
