import { Suspense, lazy, useRef, useState } from 'react';
import { saysLeftOut } from './platform/contract/leftOutOfTheLesson.js';
import {
  CONTRACT_SCHEMA_NAME,
  buildAuthoringContract,
  buildFixRequest,
} from './platform/contract/authoringContract';
import {
  buildAssignmentCreatorRequest,
  CREATOR_RIGOR_PRESETS,
  defaultAssignmentCreatorPlan,
} from './components/teacher/assignmentCreatorPlan.js';
import {
  assignmentAiDiagnostics,
  assignmentAiFailureMessage,
  assignmentAiFallbackRecommended,
  AI_BUILD_OFFERED,
  buildAssignmentWithAI,
} from './services/assignmentAiService.js';

const CreatorStartingValues = globalThis.__TEACHING_SETTINGS__ ? lazy(() => import('./components/teacher/startingValues/CreatorStartingValues.jsx')) : null;

const card = {
  border: '1px solid var(--mm-tint-border)',
  borderRadius: 14,
  background: 'var(--mm-surface)',
  padding: '20px 22px',
  textAlign: 'left',
};

const primaryButton = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
  minHeight: 46, padding: '0 20px', border: 0, borderRadius: 10,
  background: '#1a73e8', color: '#fff', fontWeight: 800, fontSize: 'calc(15 * var(--mm-px))', cursor: 'pointer',
};

const secondaryButton = {
  ...primaryButton,
  background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', border: '1px solid var(--mm-primary-border)',
};

const fieldLabel = {
  display: 'grid',
  gap: 6,
  color: 'var(--mm-text)',
  fontWeight: 800,
  fontSize: 'calc(13 * var(--mm-px))',
};

const inputStyle = {
  minHeight: 44,
  width: '100%',
  boxSizing: 'border-box',
  border: '1px solid var(--mm-primary-border)',
  borderRadius: 9,
  padding: '9px 11px',
  background: 'var(--mm-surface)',
  color: 'var(--mm-text-strong)',
  fontSize: 'calc(14 * var(--mm-px))',
};

const stepBadge = (number) => (
  <span style={{
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 28, height: 28, borderRadius: 999, background: '#1a73e8', color: '#fff',
    fontWeight: 900, fontSize: 'calc(13 * var(--mm-px))', flexShrink: 0,
  }}>{number}</span>
);

const SECTION_ORDER = ['warmup', 'classwork', 'practice', 'dol', 'quiz', 'test'];

const modeLabel = {
  shared: 'Same problem for everyone',
  personalized: 'Same task, different numbers',
  adaptive: 'Adaptive within the standard',
};

const CREATOR_STEPS = Object.freeze([
  { number: 1, label: 'Lesson', detail: 'Course, purpose, and what students learn' },
  { number: 2, label: 'Sections & rigor', detail: 'Warm-Up, Classwork, Practice, DOL, quiz/test' },
  { number: 3, label: 'Supports & outputs', detail: 'Student plans, Honors, PDFs' },
  { number: 4, label: 'Build & review', detail: 'AI result, MathMaster review, then assign' },
]);

const readClipboardText = async () => {
  if (!navigator.clipboard?.readText) {
    throw new Error('This browser does not let MathMaster see what you copied. Use Upload Assignment File, or drag the file in.');
  }
  const text = await navigator.clipboard.readText();
  if (!String(text || '').trim()) throw new Error('Nothing has been copied yet. Copy the AI\'s finished assignment first, then try again.');
  return text;
};

const writeClipboardText = async (text) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand?.('copy');
  document.body.removeChild(area);
  if (!ok) throw new Error('Copying is blocked in this browser.');
};

export default function AssignmentIntake({
  onJsonReady,
  toastSuccess,
  toastError,
  toastInfo,
}) {
  const [dropActive, setDropActive] = useState(false);
  const [creatorPlan, setCreatorPlan] = useState(() => defaultAssignmentCreatorPlan('algebra1'));
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [failure, setFailure] = useState(null);
  const fileInputRef = useRef(null);

  const clearFailure = () => setFailure(null);

  const setPlanField = (field, value) => {
    setCreatorPlan((current) => ({ ...current, [field]: value }));
  };

  const setSectionField = (role, field, value) => {
    setCreatorPlan((current) => ({
      ...current,
      sections: {
        ...current.sections,
        [role]: {
          ...current.sections[role],
          [field]: value,
        },
      },
    }));
  };

  const setOutputField = (field, value) => {
    setCreatorPlan((current) => ({
      ...current,
      outputs: { ...current.outputs, [field]: value },
    }));
  };

  const handleCopyBuildRequest = async () => {
    try {
      const request = buildAssignmentCreatorRequest(creatorPlan);
      await writeClipboardText(request);
      toastSuccess?.(
        'Assignment build request copied',
        'Paste it into ChatGPT, Claude, or Gemini. The request already includes your course, sections, delivery choices, PDF choices, Honors/CCMR rules, and MathMaster’s current authoring requirements.',
      );
    } catch (error) {
      toastError?.('Finish the assignment plan', error.message);
    }
  };

  const handleBuildInsideMathMaster = async () => {
    clearFailure();
    setAiBusy(true);
    try {
      const request = buildAssignmentCreatorRequest(creatorPlan);
      const built = await buildAssignmentWithAI(request);
      await acceptJson(built.assignmentJson, 'Built in MathMaster');
    } catch (error) {
      // The reason used to be discarded here in favour of one generic message,
      // which is why a billing problem, an unreachable model and a timeout all
      // looked identical. Always lead with what actually happened.
      const reason = assignmentAiFailureMessage(error);
      const diagnostics = assignmentAiDiagnostics(error);
      const detail = diagnostics ? `${reason} (${diagnostics})` : reason;
      if (assignmentAiFallbackRecommended(error)) {
        toastInfo?.(
          'Built-in AI could not finish',
          `${detail} Your assignment plan is safe — use “Copy Complete AI Build Request” and paste it into ChatGPT, Claude, or Gemini, then bring the finished assignment back here.`,
        );
      } else {
        toastError?.('Could not build the assignment', detail);
      }
    } finally {
      setAiBusy(false);
    }
  };

  const handleCopyContract = async () => {
    try {
      const contract = buildAuthoringContract({ courseId: creatorPlan.courseId });
      await writeClipboardText(contract);
      toastSuccess?.(
        'Technical authoring contract copied',
        `Copied ${CONTRACT_SCHEMA_NAME} authoring instructions (${Math.round(contract.length / 1000)} KB).`,
      );
    } catch (error) {
      toastError?.('Could not copy the authoring contract', error.message);
    }
  };

  const acceptJson = async (text, sourceName) => {
    clearFailure();
    // A lesson's own words, pasted where an AI's finished assignment goes. Only
    // text with neither a brace nor a named field ("title":) is called that. Any
    // other goes to the reader, an assignment a word processor gave curly quotes
    // or one that lost its beginning included.
    if (!/\{|"\s*:/.test(text)) {
      setFailure({ sourceName, rawJson: text, errors: [], warnings: [], sourceSchemaVersion: null, compilerDefect: false, plainText: true });
      return;
    }
    setBusy(true);
    try {
      const result = await onJsonReady({ text, sourceName });
      if (result?.salvaged) {
        // The assignment parsed, was saved as an Incomplete draft, and its
        // Repair Center is already open below. Showing the rejection panel here
        // would tell the teacher their work was thrown away; showing the success
        // toast would send them to a Preflight that is not open. This is its own
        // outcome: keep the blocking-error list, say where the work went.
        setFailure({
          sourceName,
          rawJson: text,
          errors: result?.errors?.length ? result.errors : ['This assignment has questions that still need repair.'],
          warnings: result?.warnings || [],
          sourceSchemaVersion: 5,
          compilerDefect: false,
          salvaged: true,
        });
      } else if (result?.ok) {
        const repairCount = Array.isArray(result.repairs) ? result.repairs.length : 0;
        const leftOut = (result.warnings || []).filter(saysLeftOut);
        if (leftOut.length) toastError?.('Assignment read, but something is missing', leftOut.join(' '));
        else toastSuccess?.(
          'Assignment read',
          repairCount
            ? `MathMaster repaired ${repairCount} authoring detail${repairCount === 1 ? '' : 's'} automatically. Review the assignment in Preflight.`
            : 'Review the details and publish from Preflight.',
        );
      } else {
        setFailure({
          sourceName,
          rawJson: text,
          errors: result?.errors?.length ? result.errors : ['MathMaster could not read this assignment.'],
          warnings: result?.warnings || [],
          sourceSchemaVersion: result?.sourceSchemaVersion || (/["“”]schemaVersion["“”]\s*:\s*5\b/.test(String(text || '')) ? 5 : null),
          compilerDefect: result?.compilerDefect === true,
        });
      }
    } catch (error) {
      setFailure({
        sourceName,
        rawJson: text,
        errors: [error.message],
        warnings: [],
        sourceSchemaVersion: /["“”]schemaVersion["“”]\s*:\s*5\b/.test(String(text || '')) ? 5 : null,
        compilerDefect: false,
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await readClipboardText();
      await acceptJson(text, 'Pasted from clipboard');
    } catch (error) {
      toastError?.('Could not paste the assignment', error.name === 'NotAllowedError'
        ? 'The browser did not let MathMaster see what you copied. Choose Allow when it asks, or use Upload Assignment File.'
        : error.message);
    }
  };

  const handleFile = async (file) => {
    if (!file) return;
    try {
      if (!/\.json$/i.test(file.name || '')) throw new Error('That is not an assignment file. Choose the file the AI or MathMaster made; its name ends in .json.');
      if (file.size > 5 * 1024 * 1024) throw new Error('That file is larger than 5 MB.');
      const text = await file.text();
      await acceptJson(text, file.name);
    } catch (error) {
      toastError?.('Could not read that file', error.message);
    }
  };

  const handleCopyFixRequest = async () => {
    if (!failure) return;
    try {
      if (failure.compilerDefect) {
        const report = [
          '# MathMaster assignment compiler defect',
          '',
          'The assignment uses the current MathMaster format, but MathMaster failed while selecting or building its internal renderer/runtime contract.',
          'Do not repair this by adding type/toolId/functionSpec/analysisRequests plumbing or by switching to an older assignment format.',
          '',
          '## Compiler errors',
          ...failure.errors.map((error, index) => `${index + 1}. ${error}`),
          '',
          '## Original assignment intent',
          failure.rawJson,
        ].join('\n');
        await writeClipboardText(report);
        toastInfo?.('Platform bug report copied', 'This report is for the MathMaster coding workflow, not the assignment-writing AI.');
        return;
      }
      await writeClipboardText(buildFixRequest(failure));
      toastInfo?.(
        'Fix request copied',
        'Paste it into the same AI conversation, then bring the corrected assignment back to MathMaster.',
      );
    } catch (error) {
      toastError?.('Could not copy the fix request', error.message);
    }
  };

  const creator = (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16, marginBottom: 34 }}>
      <nav
        aria-label="Assignment creator steps"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 170px),1fr))',
          gap: 8,
          padding: 10,
          border: '1px solid var(--mm-tint-border)',
          borderRadius: 14,
          background: 'var(--mm-surface-sunken)',
        }}
      >
        {CREATOR_STEPS.map((step) => (
          <div key={step.number} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', padding: '8px 9px' }}>
            <span style={{
              display: 'grid', placeItems: 'center', width: 26, height: 26, borderRadius: 999,
              background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontWeight: 900, fontSize: 'calc(12 * var(--mm-px))', flexShrink: 0,
            }}>{step.number}</span>
            <span style={{ minWidth: 0 }}>
              <strong style={{ display: 'block', color: 'var(--mm-text-strong)', fontSize: 'calc(13 * var(--mm-px))' }}>{step.label}</strong>
              <span style={{ display: 'block', color: 'var(--mm-text-subtle)', fontSize: 'calc(11.5 * var(--mm-px))', lineHeight: 1.35 }}>{step.detail}</span>
            </span>
          </div>
        ))}
      </nav>
      <div style={{ ...card, background: 'linear-gradient(135deg,var(--mm-surface-tint),var(--mm-primary-subtle))', borderColor: 'var(--mm-primary-border)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          {stepBadge(1)}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
              <h3 aria-level={2} style={{ margin: 0, fontSize: 'calc(19 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>Lesson and purpose</h3>
            </div>
            <p style={{ margin: '0 0 16px', color: 'var(--mm-text-muted)', lineHeight: 1.55, fontSize: 'calc(14 * var(--mm-px))' }}>
              Say what the lesson is and what it needs. MathMaster turns your choices into a request an AI can build from,
              with the standards and its own question rules already in it.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 210px),1fr))',
              gap: 12,
              marginBottom: 14,
            }}>
              <label style={fieldLabel}>
                Course
                <select
                  value={creatorPlan.courseId}
                  onChange={(event) => setPlanField('courseId', event.target.value)}
                  style={inputStyle}
                >
                  <option value="algebra1">Algebra I</option>
                  <option value="algebra2">Algebra II</option>
                </select>
              </label>

              <label style={fieldLabel}>
                Assignment title
                <input
                  value={creatorPlan.title}
                  onChange={(event) => setPlanField('title', event.target.value)}
                  placeholder="Example: Operations on Functions"
                  style={inputStyle}
                />
              </label>

              <label style={fieldLabel}>
                Instructional purpose
                <select
                  value={creatorPlan.instructionalPurpose}
                  onChange={(event) => setPlanField('instructionalPurpose', event.target.value)}
                  style={inputStyle}
                >
                  <option value="lesson">New lesson / instruction</option>
                  <option value="review">Review / spiral</option>
                  <option value="intervention">Intervention</option>
                  <option value="assessment">Assessment</option>
                </select>
              </label>

              <label style={fieldLabel}>
                Gradebook purpose
                <select
                  value={creatorPlan.gradingPurpose}
                  onChange={(event) => setPlanField('gradingPurpose', event.target.value)}
                  style={inputStyle}
                >
                  <option value="classwork">Classwork</option>
                  <option value="practice">Practice</option>
                  <option value="quiz">Quiz</option>
                  <option value="test">Test</option>
                  <option value="warmup">Warm-Up</option>
                </select>
              </label>
            </div>

            <label style={{ ...fieldLabel, marginBottom: 16 }}>
              What are students learning or practicing?
              <textarea
                value={creatorPlan.topic}
                onChange={(event) => setPlanField('topic', event.target.value)}
                placeholder="Describe the lesson, standards, source lesson, representations, or skills. Example: Students evaluate functions, perform operations on functions, and compose functions using equations and tables."
                rows={4}
                style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5, minHeight: 96 }}
              />
            </label>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 900, color: 'var(--mm-text-strong)', fontSize: 'calc(14 * var(--mm-px))', marginBottom: 8 }}>2. Sections, student versions, and rigor</div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 230px),1fr))',
                gap: 10,
                alignItems: 'end',
                marginBottom: 10,
              }}>
                <label style={fieldLabel}>
                  Rigor emphasis
                  <select
                    value={creatorPlan.rigorPreset}
                    onChange={(event) => setPlanField('rigorPreset', event.target.value)}
                    style={inputStyle}
                  >
                    {Object.entries(CREATOR_RIGOR_PRESETS).map(([value, preset]) => (
                      <option key={value} value={value}>{preset.label}</option>
                    ))}
                  </select>
                </label>
                <div style={{
                  minHeight: 44, boxSizing: 'border-box', padding: '9px 11px',
                  border: '1px solid var(--mm-tint-border)', borderRadius: 9, background: 'var(--mm-surface-sunken)',
                  color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.45,
                }}>
                  {CREATOR_RIGOR_PRESETS[creatorPlan.rigorPreset]?.summary}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 215px),1fr))', gap: 10 }}>
                {SECTION_ORDER.map((role) => {
                  const section = creatorPlan.sections[role];
                  return (
                    <div
                      key={role}
                      style={{
                        border: section.enabled ? '1px solid var(--mm-primary-border)' : '1px solid var(--mm-tint-border)',
                        borderRadius: 11,
                        padding: 12,
                        background: section.enabled ? 'var(--mm-surface)' : 'var(--mm-surface-sunken)',
                        opacity: section.enabled ? 1 : 0.72,
                      }}
                    >
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 24, fontWeight: 900, color: 'var(--mm-text-strong)', marginBottom: 10 }}>
                        <input
                          type="checkbox"
                          checked={section.enabled}
                          onChange={(event) => setSectionField(role, 'enabled', event.target.checked)}
                        />
                        {section.label}
                      </label>
                      <div style={{ display: 'grid', gridTemplateColumns: '82px 1fr', gap: 8 }}>
                        <label style={{ ...fieldLabel, fontSize: 'calc(11 * var(--mm-px))' }}>
                          Questions
                          <input
                            type="number"
                            min="1"
                            max="30"
                            value={section.count}
                            disabled={!section.enabled}
                            onChange={(event) => setSectionField(role, 'count', event.target.value)}
                            style={{ ...inputStyle, minHeight: 40 }}
                          />
                        </label>
                        <label style={{ ...fieldLabel, fontSize: 'calc(11 * var(--mm-px))' }}>
                          Student version
                          <select
                            value={section.mode}
                            disabled={!section.enabled}
                            onChange={(event) => setSectionField(role, 'mode', event.target.value)}
                            style={{ ...inputStyle, minHeight: 40 }}
                          >
                            {Object.entries(modeLabel).map(([value, label]) => (
                              <option key={value} value={value}>{label}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p style={{ margin: '8px 0 0', color: 'var(--mm-text-subtle)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5 }}>
                Same problem is best when the class needs one common example. Same task, different numbers discourages copying without changing rigor.
                Adaptive may adjust difficulty/reasoning only inside the assigned standard and role-based limits.
              </p>
            </div>

            <div style={{ fontWeight: 900, color: 'var(--mm-text-strong)', fontSize: 'calc(14 * var(--mm-px))', margin: '2px 0 8px' }}>
              3. Supports, Honors, and outputs
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 240px),1fr))',
              gap: 12,
              marginBottom: 14,
            }}>
              <div style={{ border: '1px solid var(--mm-tint-border)', borderRadius: 11, padding: 12 }}>
                <div style={{ fontWeight: 900, color: 'var(--mm-text-strong)', marginBottom: 5 }}>Assignment outputs</div>
                <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.45, marginBottom: 10 }}>
                  Optional — PDFs are off by default so a digital assignment can be saved to the Library immediately.
                  Turn on only the copies you want; any PDF can also be enabled later from Assignment Setup.
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))', marginBottom: 8 }}>
                  <input
                    type="checkbox"
                    checked={creatorPlan.outputs.studentWorksheetPdf}
                    onChange={(event) => setOutputField('studentWorksheetPdf', event.target.checked)}
                  />
                  Printable student worksheet PDF
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))', marginBottom: 8 }}>
                  <input
                    type="checkbox"
                    checked={creatorPlan.outputs.teacherWorksheetPdf}
                    onChange={(event) => setOutputField('teacherWorksheetPdf', event.target.checked)}
                  />
                  Teacher copy PDF with answers/available solutions
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))', marginBottom: 8 }}>
                  <input
                    type="checkbox"
                    checked={creatorPlan.outputs.answerKeyPdf}
                    onChange={(event) => setOutputField('answerKeyPdf', event.target.checked)}
                  />
                  Compact answer-key PDF
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))' }}>
                  <input
                    type="checkbox"
                    checked={creatorPlan.outputs.lessonNotesPdf}
                    onChange={(event) => setOutputField('lessonNotesPdf', event.target.checked)}
                  />
                  Separate 1–2 page lesson-notes PDF
                </label>
              </div>

              <div style={{ border: '1px solid var(--mm-tint-border)', borderRadius: 11, padding: 12, background: 'var(--mm-surface-tint)' }}>
                <div style={{ fontWeight: 900, color: 'var(--mm-primary-text)', marginBottom: 5 }}>Student support plans · automatic</div>
                <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5 }}>
                  MathMaster applies each student&apos;s authorized IEP/504/EB access supports at delivery.
                  Accommodations are not stored in this assignment and do not change the assessed standard.
                  Modified curriculum is handled through its separate reporting path.
                </div>
              </div>

              <div style={{ border: '1px solid var(--mm-border)', borderRadius: 11, padding: 12, background: 'var(--mm-surface-sunken)' }}>
                <div style={{ fontWeight: 900, color: 'var(--mm-success-text)', marginBottom: 5 }}>Honors + CCMR</div>
                <div style={{ color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5 }}>
                  Nothing to tick here: an Honors class gets Honors work when you assign the lesson to it.
                  Honors Practice keeps the course TEKS, goes deeper, and aims for about 15% real college-readiness (CCMR) questions.
                </div>
              </div>
            </div>

            <label style={{ ...fieldLabel, marginBottom: 14 }}>
              Additional directions <span style={{ color: 'var(--mm-text-subtle)', fontWeight: 600 }}>(optional)</span>
              <textarea
                value={creatorPlan.teacherNotes}
                onChange={(event) => setPlanField('teacherNotes', event.target.value)}
                placeholder="Example: Use the district Lesson 2 vocabulary; do not introduce logarithms yet; include at least two table-based questions."
                rows={3}
                style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }}
              />
            </label>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              {AI_BUILD_OFFERED && (
                <button
                  type="button"
                  onClick={handleBuildInsideMathMaster}
                  disabled={busy || aiBusy}
                  style={{ ...primaryButton, opacity: busy || aiBusy ? 0.6 : 1 }}
                >
                  {aiBusy ? '✨ Building assignment…' : '✨ Build Assignment in MathMaster'}
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyBuildRequest}
                disabled={busy || aiBusy}
                style={{ ...secondaryButton, opacity: busy || aiBusy ? 0.6 : 1 }}
              >
                📋 Copy Complete AI Build Request
              </button>
              <details>
                <summary style={{ cursor: 'pointer', minHeight: 24, color: 'var(--mm-primary-text)', fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))' }}>
                  Advanced
                </summary>
                <button type="button" onClick={handleCopyContract} style={{ ...secondaryButton, marginTop: 8, minHeight: 38, fontSize: 'calc(13 * var(--mm-px))' }}>
                  Copy technical authoring contract
                </button>
              </details>
            </div>
          </div>
        </div>
      </div>

      <div style={card}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          {stepBadge(4)}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 aria-level={2} style={{ margin: '0 0 4px', fontSize: 'calc(18 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>Review the AI result in MathMaster</h3>
            <p style={{ margin: '0 0 14px', color: 'var(--mm-text-muted)', lineHeight: 1.55, fontSize: 'calc(14 * var(--mm-px))' }}>
              {AI_BUILD_OFFERED && '“Build Assignment in MathMaster” brings the finished lesson here for you. '}
              If you used ChatGPT, Claude, or Gemini, paste or upload what it made.
              MathMaster checks the standards, grading, supports, and printing, then opens it for your review.
            </p>

            <div
              className="mathmaster-json-dropzone"
              onDragEnter={(event) => { event.preventDefault(); setDropActive(true); }}
              onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; setDropActive(true); }}
              onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDropActive(false); }}
              onDrop={(event) => { event.preventDefault(); setDropActive(false); handleFile(event.dataTransfer?.files?.[0]); }}
              style={{
                padding: '22px 18px',
                border: `2px dashed ${dropActive ? '#1a73e8' : 'var(--mm-tint-border)'}`,
                borderRadius: 12,
                background: dropActive ? 'var(--mm-primary-soft)' : 'var(--mm-surface-tint)',
                transition: 'background 120ms ease, border-color 120ms ease',
                display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center',
              }}
            >
              <button type="button" onClick={handlePaste} disabled={busy || aiBusy} style={{ ...primaryButton, opacity: busy || aiBusy ? 0.6 : 1 }}>
                📥 Paste AI Assignment
              </button>
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={busy || aiBusy} style={{ ...secondaryButton, opacity: busy || aiBusy ? 0.6 : 1 }}>
                ⬆ Upload Assignment File
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(event) => { handleFile(event.target.files?.[0]); event.target.value = ''; }}
                style={{ display: 'none' }}
              />
              <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>or drag the file here</span>
            </div>
          </div>
        </div>
      </div>

      {failure && (
        <div
          style={failure.salvaged
            ? { ...card, borderColor: '#f0c36d', background: 'var(--mm-warning-subtle)' }
            : { ...card, borderColor: 'var(--mm-error-border-soft)', background: 'var(--mm-error-subtle)' }}
          role="alert"
        >
          <h3 aria-level={2} style={{ margin: '0 0 6px', fontSize: 'calc(16 * var(--mm-px))', color: failure.salvaged ? 'var(--mm-warning-text)' : 'var(--mm-error-text)' }}>
            {failure.salvaged
              ? `Saved for repair${failure.sourceName ? ` — ${failure.sourceName}` : ''}`
              : `This assignment needs attention${failure.sourceName ? ` — ${failure.sourceName}` : ''}`}
          </h3>
          <p style={{ margin: '0 0 10px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.55 }}>
            {failure.salvaged
              ? 'Nothing was discarded. The assignment is saved under Incomplete Assignments, and its Repair Center is open below. Only the questions listed here still need fixing before you can assign it.'
              : failure.compilerDefect
                ? 'The assignment is fine. MathMaster itself could not draw one of its questions. Copy the report below for MathMaster support; there is nothing for you to rewrite.'
                : Number(failure.sourceSchemaVersion) === 5
                  ? 'Something in this assignment is missing or cannot be read. Copy the request below into the same AI conversation, then bring its corrected assignment back.'
                  : failure.plainText
                    ? 'This is ordinary writing, not an assignment an AI has built. To make a lesson from it, paste it under “What are students learning or practicing?” above, then build.'
                    : 'This file is in an older format that MathMaster no longer reads. Build the assignment again with the steps above.'}
          </p>
          {failure.errors.length > 0 && (
            <ul style={{ margin: '0 0 14px', paddingLeft: 20, color: 'var(--mm-text)', lineHeight: 1.6, fontSize: 'calc(13 * var(--mm-px))' }}>
              {failure.errors.map((error, index) => <li key={index}>{error}</li>)}
            </ul>
          )}
          {failure.warnings.length > 0 && (
            <details style={{ marginBottom: 14 }}>
              <summary style={{ cursor: 'pointer', minHeight: 24, fontWeight: 700, color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))' }}>
                {failure.warnings.length} warning{failure.warnings.length === 1 ? '' : 's'}
              </summary>
              <ul style={{ margin: '8px 0 0', paddingLeft: 20, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.6 }}>
                {failure.warnings.map((warning, index) => <li key={index}>{warning}</li>)}
              </ul>
            </details>
          )}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {Number(failure.sourceSchemaVersion) === 5 && (
              <button type="button" onClick={handleCopyFixRequest} style={primaryButton}>
                {failure.compilerDefect ? '📋 Copy Platform Bug Report' : '📋 Copy AI Fix Request'}
              </button>
            )}
            <button type="button" onClick={clearFailure} style={secondaryButton}>Dismiss</button>
          </div>
        </div>
      )}
    </section>
  );
  if (globalThis.__TEACHING_SETTINGS__) {
    // Read here, not in the list above: a name in that list stays in the built file even with the switch off.
    const { classes, activeClassId, assignments } = arguments[0];
    return <><Suspense fallback={null}><CreatorStartingValues classes={classes} activeClassId={activeClassId} assignments={assignments} setPlan={setCreatorPlan} /></Suspense>{creator}</>;
  }
  return creator;
}
