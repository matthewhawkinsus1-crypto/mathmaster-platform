import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLiftAboveStudentBar } from './clearOfStudentBar.js';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase.js';
import { teacherAdmin } from '../../auth/authService.js';
import QuestionEngine from '../../QuestionEngine.jsx';
import { getStoredAssignmentQuestions, storedAssignmentToV5 } from '../../platform/contract/storedAssignmentV5.js';
import { buildQuestionRepairRequest } from '../../platform/contract/questionRepairRequest.js';
import {
  addTeacherReviewFlag,
  markTeacherFlagPotentiallyAddressed,
  resolveTeacherReviewFlag,
} from '../../platform/preflight/teacherReviewContext.js';
import { teacherFlagNeedsReview } from '../../platform/preflight/assignmentAuthoringState.js';
import {
  loadAssignmentTeacherReviewContext,
  saveAssignmentTeacherReviewContext,
} from '../../platform/preflight/assignmentQuestionReviewStore.js';
import {
  buildAllOpenTeacherFlagRepairRequest,
  getOpenFlaggedQuestionIds,
  parseUnifiedRepairUpload,
} from '../../platform/preflight/libraryAssignmentRepairWorkspace.js';
import { loadRepairAnswerForms, stageBatchQuestionRepairImport } from '../../platform/preflight/questionRepairImport.js';
import {
  attachScreenshotToFlag,
  detachScreenshotFromFlag,
} from '../../platform/preflight/teacherReviewScreenshot.js';
import {
  deleteTeacherReviewScreenshot,
  saveTeacherReviewScreenshot,
} from '../../platform/preflight/teacherReviewScreenshotStore.js';
import {
  prepareScreenshotDataUrl,
  screenshotFileFromPaste,
} from '../../platform/preflight/teacherReviewScreenshotCapture.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

const panelStyle = {
  boxSizing: 'border-box',
  width: 'min(1040px, calc(100vw - 24px))',
  maxHeight: 'min(88vh, 900px)',
  overflow: 'auto',
  padding: '12px 14px',
  border: '2px solid #1a73e8',
  borderRadius: 12,
  background: 'var(--mm-surface-tint)',
  textAlign: 'left',
  color: 'var(--mm-text-strong)',
  boxShadow: '0 12px 34px rgba(0,0,0,.24)',
};

const buttonStyle = {
  minHeight: 38,
  padding: '8px 12px',
  border: '1px solid var(--mm-primary-border)',
  borderRadius: 8,
  background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  fontWeight: 900,
  cursor: 'pointer',
};

const clean = (value) => String(value ?? '').trim();

const issueIdentity = (issue = {}) => [
  clean(issue.questionId),
  clean(issue.classification),
  clean(issue.reason || issue.message),
  clean(issue.suspectedComponent),
  clean(issue.repairKey),
].join('|');

const mergeIssueReports = (existing = [], incoming = []) => {
  const merged = [];
  const seen = new Set();
  [...(Array.isArray(existing) ? existing : []), ...(Array.isArray(incoming) ? incoming : [])].forEach((issue) => {
    if (!issue || typeof issue !== 'object' || Array.isArray(issue)) return;
    const key = issueIdentity(issue);
    if (seen.has(key)) return;
    seen.add(key);
    merged.push(issue);
  });
  return merged;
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
  if (!ok) throw new Error('Clipboard copy is unavailable in this browser.');
};

/**
 * The correction is exercised by the same canonical renderer as View as
 * Student, but with every persistence seam disconnected. A null draftKey also
 * keeps registry-tool state inside this mounted preview rather than local or
 * remote student storage.
 */
export function TeacherRepairCandidateSandbox({ question, assignmentId, resetKey }) {
  const testGrade = async (isCorrect, questionDetails, parts) => ({
    isCorrect,
    status: isCorrect ? 'correct' : 'attempted',
    attemptCount: 1,
    remainingAttempts: 99,
    expired: false,
    incorrectParts: (parts || []).filter((part) => part?.graded !== false && !part?.isCorrect).map((part) => part?.label),
    questionDetails,
  });
  return (
    <div data-teacher-repair-sandbox="true" style={{ border: '1px solid #81c995', borderRadius: 10, background: 'var(--mm-surface)', padding: 8 }}>
      <QuestionEngine
        key={resetKey}
        question={question}
        generationKey={`teacher-repair-preview|${assignmentId}|${resetKey}`}
        questionRecord={null}
        draftKey={null}
        studentProfile={null}
        executionScope="teacherRepairPreview"
        attemptsDoNotExpire
        onGrade={testGrade}
        onStepGrade={testGrade}
        onRequestNewQuestion={() => {}}
        onLoadScratchpad={async () => null}
        onSaveScratchpad={async () => null}
        onResponseCheckpoint={null}
        onSpotlightFrame={null}
      />
    </div>
  );
}

export default function TeacherQuestionReviewPanel({
  assignmentId,
  questionId: questionIdProp = '',
  question: questionProp = null,
  questionIndex = null,
  onAssignmentRefresh = null,
}) {
  const repairUploadInputRef = useRef(null);
  const [context, setContext] = useState({ flags: [] });
  const [assignmentRecord, setAssignmentRecord] = useState(null);
  const [category, setCategory] = useState('content');
  const [severity, setSeverity] = useState('needsEditing');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, showMessage] = useState('');
  const [saidByStaging, setSaidByStaging] = useState(false);
  const setMessage = (text) => { showMessage(text); setSaidByStaging(false); };
  const [expanded, setExpanded] = useState(false);
  const [pendingShot, setPendingShot] = useState(null);
  const [repairJson, setRepairJson] = useState('');
  const [stagedRepair, setStagedRepair] = useState(null);
  const [serverPreview, setServerPreview] = useState(null);
  const [activeRepairQuestionId, setActiveRepairQuestionId] = useState('');
  const [reviewedRepairQuestionIds, setReviewedRepairQuestionIds] = useState([]);
  const [savedReplacementPreviews, setSavedReplacementPreviews] = useState([]);

  useEffect(() => {
    let cancelled = false;
    if (!assignmentId) return undefined;

    // Assignment review context belongs to the assignment, not to whichever
    // question happens to be on screen. Reloading both documents on every Next
    // click made the panel's identity lag behind the student view and could
    // leave a note attached to the previous question until Firestore returned.
    setAssignmentRecord(null);
    setContext({ flags: [] });
    Promise.all([
      loadAssignmentTeacherReviewContext(assignmentId),
      getDoc(doc(db, 'assignments', assignmentId)),
    ])
      .then(([nextContext, assignmentSnapshot]) => {
        if (cancelled) return;
        setContext(nextContext || { flags: [] });
        setAssignmentRecord(
          assignmentSnapshot?.exists?.()
            ? { id: assignmentSnapshot.id, ...assignmentSnapshot.data() }
            : null,
        );
        setMessage('');
      })
      .catch((error) => {
        if (!cancelled) setMessage(teacherErrorSentence(error, 'Could not load teacher review notes.'));
      });
    return () => { cancelled = true; };
  }, [assignmentId]);

  const assignmentV5 = useMemo(() => {
    if (!assignmentRecord) return null;
    try {
      const rebuilt = storedAssignmentToV5(assignmentRecord);
      return {
        ...rebuilt,
        assignment: {
          ...rebuilt.assignment,
          assignmentId: clean(assignmentId) || rebuilt.assignment?.assignmentId || null,
        },
      };
    } catch {
      return null;
    }
  }, [assignmentRecord, assignmentId]);

  const baseRevision = useMemo(() => {
    const candidates = [
      Number(assignmentRecord?.assignmentRevision),
      Number(context?.repairRevision),
    ].filter((value) => Number.isFinite(value) && value >= 1);
    return candidates.length ? Math.max(...candidates) : 1;
  }, [assignmentRecord, context]);

  const storedQuestions = useMemo(
    () => (assignmentRecord ? getStoredAssignmentQuestions(assignmentRecord) : []),
    [assignmentRecord],
  );
  const resolvedQuestion = useMemo(() => {
    // The live question prop is authoritative while the teacher navigates.
    // Falling back to the saved assignment is only for callers that do not
    // already have the rendered question. This keeps Teacher Review on the
    // exact same question as View as Student with no async identity gap.
    if (questionProp) return questionProp;
    const wantedId = clean(questionIdProp);
    if (wantedId) {
      const byId = storedQuestions.find((item) => clean(item?.questionId) === wantedId);
      if (byId) return byId;
    }
    const index = Number(questionIndex);
    return Number.isInteger(index) ? storedQuestions[index] || null : null;
  }, [questionProp, questionIdProp, questionIndex, storedQuestions]);

  const questionId = clean(questionIdProp || questionProp?.questionId || resolvedQuestion?.questionId);

  useEffect(() => {
    // A note/screenshot is question-specific. Never carry an unfinished note
    // across navigation where it could be saved against a different question.
    setNote('');
    setPendingShot(null);
    setMessage('');
  }, [assignmentId, questionId]);

  const questionFlags = useMemo(() => (
    (Array.isArray(context?.flags) ? context.flags : []).filter((flag) => (
      flag?.scope === 'question' && clean(flag?.targetId) === questionId
    ))
  ), [context, questionId]);
  const openFlags = questionFlags.filter(teacherFlagNeedsReview);
  const allFlaggedQuestionIds = useMemo(() => (
    assignmentV5 ? getOpenFlaggedQuestionIds({ assignmentV5, teacherReviewContext: context }) : []
  ), [assignmentV5, context]);

  const replacements = useMemo(() => (
    stagedRepair?.questionResults?.map((result) => ({
      questionId: result.questionId,
      question: result.replacementQuestion,
    })) || []
  ), [stagedRepair]);
  const effectiveRepairQuestionId = clean(
    activeRepairQuestionId
    || (replacements.some((entry) => clean(entry.questionId) === questionId) ? questionId : replacements[0]?.questionId),
  );
  const activeReplacement = replacements.find((entry) => clean(entry.questionId) === effectiveRepairQuestionId) || null;
  const proposedQuestion = activeReplacement?.question || null;
  const activeOriginalQuestion = storedQuestions.find((item) => clean(item?.questionId) === effectiveRepairQuestionId) || null;
  const reviewedRepairQuestionIdSet = useMemo(
    () => new Set(reviewedRepairQuestionIds.map(clean).filter(Boolean)),
    [reviewedRepairQuestionIds],
  );
  const allReplacementsReviewed = replacements.length > 0
    && replacements.every((entry) => reviewedRepairQuestionIdSet.has(clean(entry.questionId)));

  const activateRepairQuestion = (nextQuestionId) => {
    const id = clean(nextQuestionId);
    if (!id) return;
    setActiveRepairQuestionId(id);
    setReviewedRepairQuestionIds((current) => (
      current.includes(id) ? current : [...current, id]
    ));
  };

  const reloadAssignment = async () => {
    let refreshedRecord = null;
    const snapshot = await getDoc(doc(db, 'assignments', assignmentId));
    if (snapshot?.exists?.()) {
      const record = { id: snapshot.id, ...snapshot.data() };
      refreshedRecord = record;
      setAssignmentRecord(record);
    }
    await onAssignmentRefresh?.();
    return refreshedRecord;
  };

  const persist = async (nextContext, successMessage) => {
    setBusy(true);
    setMessage('Saving…');
    try {
      const saved = await saveAssignmentTeacherReviewContext(assignmentId, nextContext);
      setContext(saved);
      setMessage(successMessage);
    } catch (error) {
      setMessage(teacherErrorSentence(error, 'Could not save teacher review notes.'));
    } finally {
      setBusy(false);
    }
  };

  const saveFlag = async () => {
    const trimmed = clean(note);
    if (!questionId) {
      setMessage('This saved question is missing its stable questionId, so MathMaster will not attach a repair note to the wrong question.');
      return;
    }
    if (!trimmed) {
      setMessage('Write the repair note before saving the flag.');
      return;
    }
    setBusy(true);
    setMessage('Saving…');
    try {
      let screenshotId = null;
      if (pendingShot) {
        const stored = await saveTeacherReviewScreenshot({
          dataUrl: pendingShot,
          assignmentId,
          questionId,
        });
        screenshotId = stored.id;
      }

      const next = addTeacherReviewFlag(context, {
        scope: 'question',
        targetId: questionId,
        category,
        severity,
        note: trimmed,
        screenshotId,
      }, { assignmentRevision: baseRevision });
      const saved = await saveAssignmentTeacherReviewContext(assignmentId, next);
      setContext(saved);
      setNote('');
      setPendingShot(null);
      setMessage(screenshotId
        ? 'Teacher flag saved with a screenshot. Both are visible in Repair Center and stay open until you verify the fix.'
        : 'Teacher flag saved. It will remain open until you verify the fix.');
    } catch (error) {
      setMessage(teacherErrorSentence(error, 'Could not save the teacher flag.'));
    } finally {
      setBusy(false);
    }
  };

  const handleScreenshotPaste = (event) => {
    const file = screenshotFileFromPaste(event);
    if (!file) return;
    event.preventDefault();
    attachScreenshot(file);
  };

  const attachScreenshot = async (source) => {
    if (!source) return;
    setMessage('Preparing screenshot…');
    try {
      setPendingShot(await prepareScreenshotDataUrl(source));
      setMessage('Screenshot ready. Write the note that says what is wrong, then save the flag.');
    } catch (error) {
      setMessage(error.message || 'Could not read that screenshot.');
    }
  };

  const removeSavedScreenshot = async (flag) => {
    setBusy(true);
    try {
      const next = detachScreenshotFromFlag(context, flag.id);
      const saved = await saveAssignmentTeacherReviewContext(assignmentId, next);
      setContext(saved);
      await deleteTeacherReviewScreenshot(flag.screenshotId);
      setMessage('Screenshot removed. Your written note is unchanged.');
    } catch (error) {
      setMessage(error.message || 'Could not remove that screenshot.');
    } finally {
      setBusy(false);
    }
  };

  const replaceSavedScreenshot = async (flag, source) => {
    if (!source) return;
    setBusy(true);
    setMessage('Preparing screenshot…');
    try {
      const dataUrl = await prepareScreenshotDataUrl(source);
      const stored = await saveTeacherReviewScreenshot({ dataUrl, assignmentId, questionId, flagId: flag.id });
      const next = attachScreenshotToFlag(context, flag.id, stored.id);
      const saved = await saveAssignmentTeacherReviewContext(assignmentId, next);
      setContext(saved);
      if (flag.screenshotId) await deleteTeacherReviewScreenshot(flag.screenshotId);
      setMessage('Screenshot replaced. Your written note is unchanged.');
    } catch (error) {
      setMessage(error.message || 'Could not replace that screenshot.');
    } finally {
      setBusy(false);
    }
  };

  const verifyFixed = async (flagId) => {
    const next = resolveTeacherReviewFlag(context, flagId, { status: 'resolved' });
    await persist(next, 'Verified fixed. The teacher flag is resolved.');
  };

  const copyRepairRequest = async () => {
    const instructions = openFlags
      .map((flag) => clean(flag?.note))
      .filter(Boolean);
    if (!instructions.length || !resolvedQuestion) {
      setMessage('Save a teacher flag/note first so the repair request contains the exact issue and question to fix.');
      return;
    }
    try {
      const request = buildQuestionRepairRequest({
        assignment: { title: assignmentRecord?.title || `Assignment ${assignmentId}` },
        question: resolvedQuestion,
        instruction: instructions.map((value, index) => `${index + 1}. ${value}`).join('\n'),
        questionNumber: Number.isInteger(Number(questionIndex)) ? Number(questionIndex) + 1 : null,
      });
      await writeClipboardText(request);
      setMessage('This-question repair request copied. It includes this question and its open teacher notes, not the whole assignment.');
    } catch (error) {
      setMessage(error.message || 'Could not copy the repair request.');
    }
  };

  const copyAllFlaggedRepairRequest = async () => {
    if (!assignmentV5) {
      setMessage('MathMaster could not reconstruct the saved assignment yet, so it will not build a batch repair package from partial data.');
      return;
    }
    setBusy(true);
    try {
      const built = buildAllOpenTeacherFlagRepairRequest({
        assignmentV5,
        teacherReviewContext: context,
        assignmentId,
        baseRevision,
      });
      await writeClipboardText(built.request);
      setMessage(`All-flag AI Fix Package copied for ${built.questionIds.length} question${built.questionIds.length === 1 ? '' : 's'}. It contains only the flagged questions plus the teacher constraints that apply to them.`);
    } catch (error) {
      setMessage(error.message || 'Could not copy the all-flag AI Fix Package.');
    } finally {
      setBusy(false);
    }
  };

  const stageRepairText = async (rawText) => {
    // Said under the button that was pressed, not at the foot of a long panel.
    const setMessage = (text) => { showMessage(text); setSaidByStaging(true); };
    if (!assignmentV5 || !allFlaggedQuestionIds.length) {
      setMessage('Save at least one teacher flag before staging a repair response.');
      return;
    }

    setBusy(true);
    setMessage('Validating and running Assignment V5 Preflight…');
    setStagedRepair(null);
    setServerPreview(null);
    setActiveRepairQuestionId('');
    setReviewedRepairQuestionIds([]);
    setSavedReplacementPreviews([]);
    try {
      const parsed = parseUnifiedRepairUpload(rawText, {
        assignmentId,
        baseRevision,
        allowedQuestionIds: allFlaggedQuestionIds,
      });
      // Pre-Flight below reads a key against its box's form only once the rule
      // is in: a repair with such a box loads it first, or is refused.
      await loadRepairAnswerForms({ assignmentV5, parsed });
      const staged = stageBatchQuestionRepairImport({
        assignmentV5,
        parsedResponse: parsed,
        baseRevision,
        currentRevision: baseRevision,
        teacherReviewContext: context,
      });
      setStagedRepair(staged);

      const hasReportedIssues = (staged.platformIssues || []).length > 0 || (staged.unclearIssues || []).length > 0;
      let stagedContext = context;
      if (hasReportedIssues) {
        stagedContext = {
          ...context,
          platformIssues: mergeIssueReports(context.platformIssues, staged.platformIssues),
          unclearIssues: mergeIssueReports(context.unclearIssues, staged.unclearIssues),
        };
        const saved = await saveAssignmentTeacherReviewContext(assignmentId, stagedContext);
        setContext(saved);
        stagedContext = saved;
      }

      if (staged.responseKind === 'reportOnly') {
        setMessage('The AI reported a platform issue or an unclear request. It was preserved for review; no question was rewritten.');
        return;
      }
      if (!staged.canCommit) {
        setMessage('The proposed correction introduces a new Assignment V5 Preflight blocker. Review the findings below; Apply is disabled.');
        return;
      }
      const nextReplacements = staged.questionResults.map((result) => ({ questionId: result.questionId, question: result.replacementQuestion }));
      const initialRepairQuestionId = clean(
        nextReplacements.find((entry) => clean(entry.questionId) === questionId)?.questionId
        || nextReplacements[0]?.questionId,
      );
      setActiveRepairQuestionId(initialRepairQuestionId);
      setReviewedRepairQuestionIds(initialRepairQuestionId ? [initialRepairQuestionId] : []);
      const preview = await teacherAdmin.previewTeacherQuestionRepair({ assignmentId, baseRevision, replacements: nextReplacements });
      setServerPreview(preview);
      setMessage('Correction staged. Test the actual student question below, review the server classification, then apply it here.');
    } catch (error) {
      setMessage(error.message || 'MathMaster refused this repair JSON. Nothing was changed.');
    } finally {
      setBusy(false);
    }
  };

  const uploadRepairFromTeacherReview = async (event) => {
    const file = event.target.files?.[0] || null;
    event.target.value = '';
    if (!file) return;
    const rawText = await file.text();
    setRepairJson(rawText);
    await stageRepairText(rawText);
  };

  const applyCorrectedQuestion = async () => {
    if (!stagedRepair?.canCommit || !serverPreview?.planHash || !replacements.length || !allReplacementsReviewed) return;
    setBusy(true);
    setMessage('Applying corrected question…');
    try {
      const result = await teacherAdmin.commitTeacherQuestionRepair({
        assignmentId,
        baseRevision,
        expectedPlanHash: serverPreview.planHash,
        replacements,
      });
      const refreshedRecord = await reloadAssignment();
      const refreshedQuestions = refreshedRecord ? getStoredAssignmentQuestions(refreshedRecord) : [];
      const savedReplacements = Object.entries(result?.replacementQuestionIds || {}).map(([sourceQuestionId, replacementQuestionId]) => {
        const question = refreshedQuestions.find((item) => clean(item?.questionId) === clean(replacementQuestionId)) || null;
        return question ? { sourceQuestionId, replacementQuestionId, question } : null;
      }).filter(Boolean);
      setSavedReplacementPreviews(savedReplacements);

      let nextContext = context;
      for (const flagId of stagedRepair.pendingTeacherFlagIds || []) {
        nextContext = markTeacherFlagPotentiallyAddressed(nextContext, flagId, {
          assignmentRevision: result?.assignmentRevision,
        });
      }
      if ((stagedRepair.pendingTeacherFlagIds || []).length > 0) {
        const savedContext = await saveAssignmentTeacherReviewContext(assignmentId, nextContext);
        setContext(savedContext);
      }

      setRepairJson('');
      setStagedRepair(null);
      setServerPreview(null);
      setActiveRepairQuestionId('');
      setReviewedRepairQuestionIds([]);
      setMessage(savedReplacements.length
        ? 'Corrected question saved. Existing student work was preserved. The saved replacement is rendered below so you can verify it before resolving the teacher flag.'
        : 'Corrected question saved. Existing student work was preserved.');
    } catch (error) {
      setMessage(teacherErrorSentence(error, 'MathMaster could not save this correction. Nothing was changed.'));
    } finally {
      setBusy(false);
    }
  };

  const cornerRef = useRef(null);
  const lift = useLiftAboveStudentBar(cornerRef);
  const messageLine = message && <div role="status" style={{ marginTop: 8, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.45 }}>{message}</div>;

  if (!assignmentId || typeof document === 'undefined') return null;

  return createPortal(
    // `data-teacher-question-review`: the STAAR screen (StaarShell.css) lifts
    // this above itself in a teacher's preview of a STAAR-mode section.
    <div data-teacher-question-review="" style={{ position: 'fixed', right: 12, bottom: lift, zIndex: 15000, display: 'grid', justifyItems: 'end', gap: 8 }}>
      {expanded && (
        <aside aria-label="Teacher question review" style={{ ...panelStyle, maxHeight: `min(88vh, 900px, calc(100vh - ${lift + 64}px))` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              <strong style={{ color: 'var(--mm-primary-text)' }}>Teacher review · student preview</strong>
              <div style={{ marginTop: 2, color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>
                Private teacher notes{questionId ? <> · Question ID <code>{questionId}</code></> : ' · loading question identity…'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button type="button" onClick={copyRepairRequest} disabled={busy || !openFlags.length || !resolvedQuestion} style={{ ...buttonStyle, opacity: busy || !openFlags.length || !resolvedQuestion ? 0.55 : 1 }}>
                Copy AI Repair Prompt
              </button>
              <button type="button" onClick={copyAllFlaggedRepairRequest} disabled={busy || !assignmentV5 || !allFlaggedQuestionIds.length} style={{ ...buttonStyle, background: '#174ea6', borderColor: '#174ea6', color: '#fff', opacity: busy || !assignmentV5 || !allFlaggedQuestionIds.length ? 0.55 : 1 }}>
                Copy All Flagged AI Fix Package ({allFlaggedQuestionIds.length})
              </button>
              <input
                ref={repairUploadInputRef}
                type="file"
                accept=".json,application/json"
                onChange={uploadRepairFromTeacherReview}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                onClick={() => repairUploadInputRef.current?.click()}
                disabled={busy || !assignmentV5 || !allFlaggedQuestionIds.length}
                style={{ ...buttonStyle, background: '#188038', borderColor: '#188038', color: '#fff', opacity: busy || !assignmentV5 || !allFlaggedQuestionIds.length ? 0.55 : 1 }}
              >
                Upload Repair JSON
              </button>
            </div>
          </div>

          <div style={{ marginTop: 8, padding: 8, borderRadius: 8, background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontSize: 'calc(11.5 * var(--mm-px))', lineHeight: 1.4 }}>
            Batch copy includes every question covered by an open teacher flag. Paste and upload share one guarded parser, staging, and Preflight path. Nothing changes until the server classifies the correction and you choose Apply Corrected Question.
          </div>

          <section aria-label="Stage AI repair JSON" style={{ marginTop: 10, padding: 10, border: '1px solid var(--mm-primary-border)', borderRadius: 9, background: 'var(--mm-surface)' }}>
            <label style={{ display: 'block', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900 }}>
              Paste Repair JSON
              <textarea
                value={repairJson}
                onChange={(event) => setRepairJson(event.target.value)}
                placeholder="Paste the AI repair response here, then stage it."
                style={{ display: 'block', width: '100%', minHeight: 92, boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid var(--mm-border)', borderRadius: 7, fontFamily: 'monospace', fontSize: 'calc(11.5 * var(--mm-px))' }}
              />
            </label>
            <button type="button" onClick={() => stageRepairText(repairJson)} disabled={busy || !clean(repairJson) || !allFlaggedQuestionIds.length} style={{ ...buttonStyle, marginTop: 7, background: '#174ea6', color: '#fff', opacity: busy || !clean(repairJson) || !allFlaggedQuestionIds.length ? 0.55 : 1 }}>
              Stage Pasted Repair
            </button>
            {saidByStaging && messageLine}
          </section>

          {stagedRepair && (
            <section aria-label="Staged teacher correction" style={{ marginTop: 12, display: 'grid', gap: 10 }}>
              {(stagedRepair.platformIssues || []).map((issue, index) => (
                <div key={`platform-${index}`} role="status" style={{ padding: 10, borderRadius: 8, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' }}>
                  <strong>Platform issue — question unchanged</strong><div>{issue.reason || issue.message || JSON.stringify(issue)}</div>
                </div>
              ))}
              {(stagedRepair.unclearIssues || []).map((issue, index) => (
                <div key={`unclear-${index}`} role="status" style={{ padding: 10, borderRadius: 8, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)' }}>
                  <strong>Needs clarification — question unchanged</strong><div>{issue.reason || issue.message || JSON.stringify(issue)}</div>
                </div>
              ))}
              {stagedRepair.validation?.newBlockingDiagnostics?.length > 0 && (
                <div role="alert" style={{ padding: 10, borderRadius: 8, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' }}>
                  <strong>Assignment V5 Preflight blocker</strong>
                  {stagedRepair.validation.newBlockingDiagnostics.map((finding, index) => <div key={index}>{finding.message || finding.code || 'Blocking validation issue'}</div>)}
                </div>
              )}
              {replacements.length > 1 && (
                <section aria-label="Repair question selector" style={{ padding: 10, border: '1px solid var(--mm-border)', borderRadius: 9, background: 'var(--mm-surface)' }}>
                  <strong>Review every corrected question before applying the batch</strong>
                  <div style={{ marginTop: 5, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>
                    Reviewed {reviewedRepairQuestionIdSet.size} of {replacements.length}. Apply stays disabled until every replacement has been opened here.
                  </div>
                  <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginTop: 8 }}>
                    {replacements.map((entry) => {
                      const id = clean(entry.questionId);
                      const reviewed = reviewedRepairQuestionIdSet.has(id);
                      const active = id === effectiveRepairQuestionId;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => activateRepairQuestion(id)}
                          style={{
                            ...buttonStyle,
                            minHeight: 34,
                            padding: '6px 9px',
                            background: active ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
                            borderColor: reviewed ? '#81c995' : 'var(--mm-primary-border)',
                            color: active ? 'var(--mm-primary-text)' : 'var(--mm-text)',
                          }}
                        >
                          {reviewed ? '✓ ' : ''}{id}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
              {proposedQuestion && activeOriginalQuestion && (
                <div style={{ display: 'grid', gap: 10 }}>
                  <section aria-label="Current Question" style={{ padding: 10, border: '1px solid var(--mm-border)', borderRadius: 9, background: 'var(--mm-surface-sunken)' }}>
                    <strong>Current Question · <code>{effectiveRepairQuestionId}</code></strong>
                    <TeacherRepairCandidateSandbox question={activeOriginalQuestion} assignmentId={assignmentId} resetKey={`${baseRevision}:${effectiveRepairQuestionId}:current`} />
                  </section>
                  <section aria-label="Proposed Correction">
                    <strong style={{ color: 'var(--mm-success-text)' }}>Proposed Correction · interactive student renderer</strong>
                    <TeacherRepairCandidateSandbox question={proposedQuestion} assignmentId={assignmentId} resetKey={`${baseRevision}:${effectiveRepairQuestionId}:${serverPreview?.planHash || 'staged'}`} />
                  </section>
                </div>
              )}
              {serverPreview && (
                <section aria-label="Authoritative repair classification" style={{ padding: 10, border: '1px solid #81c995', borderRadius: 9, background: 'var(--mm-success-bg)' }}>
                  <strong>Server change classification</strong>
                  <div style={{ marginTop: 4, fontSize: 'calc(12 * var(--mm-px))' }}>Affected students: {Number(serverPreview.affectedStudentCount) || 0}</div>
                  {(serverPreview.changes || []).map((change) => (
                    <div key={change.questionId} style={{ marginTop: 7 }}>
                      <code>{change.questionId}</code> · <strong>{change.classification}</strong> · {change.commitBehavior}
                      {change.reason && <div>{change.reason}</div>}
                      {change.commitBehavior === 'retireAndReplace' && (
                        <div style={{ marginTop: 5, fontWeight: 800 }}>This correction changes the mathematical task. MathMaster will preserve the historical question and student work, retire that flawed version, and introduce the corrected question as fresh work.</div>
                      )}
                    </div>
                  ))}
                </section>
              )}
              {!allReplacementsReviewed && replacements.length > 1 && (
                <div role="status" style={{ padding: 9, borderRadius: 8, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', fontSize: 'calc(12 * var(--mm-px))' }}>
                  Open each proposed correction above before applying this batch.
                </div>
              )}
              <button type="button" onClick={applyCorrectedQuestion} disabled={busy || !stagedRepair.canCommit || !serverPreview?.planHash || !replacements.length || !allReplacementsReviewed} style={{ ...buttonStyle, background: '#188038', borderColor: '#188038', color: '#fff', fontSize: 'calc(14 * var(--mm-px))', opacity: busy || !stagedRepair.canCommit || !serverPreview?.planHash || !replacements.length || !allReplacementsReviewed ? 0.55 : 1 }}>
                Apply Corrected Question
              </button>
            </section>
          )}

          {savedReplacementPreviews.length > 0 && (
            <section aria-label="Saved corrected replacement" style={{ marginTop: 12, padding: 10, border: '2px solid #81c995', borderRadius: 10, background: 'var(--mm-success-subtle)' }}>
              <strong style={{ color: 'var(--mm-success-text)' }}>Saved corrected replacement · verify before resolving the flag</strong>
              {savedReplacementPreviews.map((entry) => (
                <div key={entry.replacementQuestionId} style={{ marginTop: 10 }}>
                  <div style={{ marginBottom: 5, fontSize: 'calc(12 * var(--mm-px))' }}>
                    Historical <code>{entry.sourceQuestionId}</code> → corrected <code>{entry.replacementQuestionId}</code>
                  </div>
                  <TeacherRepairCandidateSandbox
                    question={entry.question}
                    assignmentId={assignmentId}
                    resetKey={`saved:${entry.replacementQuestionId}`}
                  />
                </div>
              ))}
            </section>
          )}

          {questionFlags.length > 0 && (
            <div style={{ display: 'grid', gap: 7, marginTop: 10 }}>
              {questionFlags.map((flag) => (
                <div key={flag.id} style={{ padding: 9, border: '1px solid var(--mm-tint-border)', borderRadius: 8, background: flag.status === 'resolved' ? 'var(--mm-surface-control)' : 'var(--mm-warning-bg)' }}>
                  <div style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900 }}>{flag.status === 'resolved' ? 'Resolved' : 'Needs editing'} · {flag.category || 'review'}</div>
                  <div style={{ marginTop: 3, fontSize: 'calc(12.5 * var(--mm-px))' }}>{flag.note || 'Teacher review requested'}</div>
                  {flag.screenshotId && (
                    <div style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>📎 Screenshot attached · visible in Repair Center</span>
                      <label style={{ ...buttonStyle, padding: '5px 9px', minHeight: 0, fontSize: 'calc(11.5 * var(--mm-px))', cursor: busy ? 'default' : 'pointer' }}>
                        Replace
                        <input
                          type="file"
                          accept="image/*"
                          disabled={busy}
                          onChange={(event) => replaceSavedScreenshot(flag, event.target.files?.[0])}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <button type="button" onClick={() => removeSavedScreenshot(flag)} disabled={busy} style={{ ...buttonStyle, padding: '5px 9px', minHeight: 0, fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-error-text)', borderColor: 'var(--mm-error-border-soft)' }}>
                        Remove
                      </button>
                    </div>
                  )}
                  {teacherFlagNeedsReview(flag) && (
                    <button type="button" onClick={() => verifyFixed(flag.id)} disabled={busy} style={{ ...buttonStyle, marginTop: 7, color: 'var(--mm-success-text)', borderColor: '#81c995' }}>
                      Verify fixed
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 8, marginTop: 10 }}>
            <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>
              Category
              <select value={category} onChange={(event) => setCategory(event.target.value)} style={{ display: 'block', width: '100%', minHeight: 40, marginTop: 4, border: '1px solid var(--mm-border)', borderRadius: 7, background: 'var(--mm-surface)' }}>
                <option value="content">Content/math</option>
                <option value="directions">Directions</option>
                <option value="answerKey">Answer/grading</option>
                <option value="toolBehavior">Tool behavior</option>
                <option value="accessibility">Accessibility</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>
              Severity
              <select value={severity} onChange={(event) => setSeverity(event.target.value)} style={{ display: 'block', width: '100%', minHeight: 40, marginTop: 4, border: '1px solid var(--mm-border)', borderRadius: 7, background: 'var(--mm-surface)' }}>
                <option value="needsEditing">Needs editing</option>
                <option value="blocksStudentUse">Blocks student use</option>
              </select>
            </label>
          </div>
          <label style={{ display: 'block', marginTop: 8, fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>
            Repair note
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              onPaste={handleScreenshotPaste}
              placeholder="Describe exactly what needs to change on this question. Paste a screenshot here (Ctrl-V) to attach it."
              style={{ display: 'block', width: '100%', minHeight: 72, boxSizing: 'border-box', marginTop: 4, padding: 8, border: '1px solid var(--mm-border)', borderRadius: 7, fontFamily: 'inherit' }}
            />
          </label>
          <div
            onPaste={handleScreenshotPaste}
            style={{ marginTop: 8, padding: 8, border: '1px dashed var(--mm-primary-border)', borderRadius: 8, background: 'var(--mm-surface)' }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ ...buttonStyle, minHeight: 0, padding: '6px 10px', fontSize: 'calc(12 * var(--mm-px))', cursor: 'pointer' }}>
                📷 Attach screenshot
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => attachScreenshot(event.target.files?.[0])}
                  style={{ display: 'none' }}
                />
              </label>
              <span style={{ fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
                {pendingShot ? 'Screenshot ready — save the flag to attach it.' : 'Or paste one straight into the note above. Optional; the note is what the AI receives.'}
              </span>
              {pendingShot && (
                <button type="button" onClick={() => setPendingShot(null)} style={{ ...buttonStyle, minHeight: 0, padding: '5px 9px', fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-error-text)', borderColor: 'var(--mm-error-border-soft)' }}>
                  Discard
                </button>
              )}
            </div>
            {pendingShot && (
              <img src={pendingShot} alt="Screenshot to attach to this teacher note" style={{ marginTop: 8, maxWidth: '100%', maxHeight: 180, borderRadius: 6, border: '1px solid var(--mm-tint-border)' }} />
            )}
          </div>
          <button type="button" onClick={saveFlag} disabled={busy || !clean(note) || !questionId} style={{ ...buttonStyle, marginTop: 8, background: '#1a73e8', borderColor: '#1a73e8', color: '#fff', opacity: busy || !clean(note) || !questionId ? 0.55 : 1 }}>
            Save teacher flag
          </button>
          {!saidByStaging && messageLine}
        </aside>
      )}
      <button ref={cornerRef} type="button" onClick={() => setExpanded((current) => !current)} aria-expanded={expanded} style={{ ...buttonStyle, minHeight: 44, background: '#174ea6', borderColor: '#174ea6', color: '#fff', boxShadow: '0 6px 18px rgba(0,0,0,.22)' }}>
        {expanded ? 'Close teacher review' : `Teacher review${openFlags.length ? ` · ${openFlags.length} open` : ''}`}
      </button>
    </div>,
    document.body,
  );
}