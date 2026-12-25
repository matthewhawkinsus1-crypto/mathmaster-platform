import React, { useMemo, useState } from 'react';
import { buildQuestionBatchRepairRequest, parseQuestionBatchRepairResponse } from '../../platform/contract/questionBatchRepairPacket.js';
import { buildAssignmentRepairCenterModel } from '../../platform/preflight/assignmentRepairCenterModel.js';
import { buildAssignmentV5PreflightModel } from '../../platform/preflight/assignmentV5PreflightModel.js';
import { teacherFlagNeedsReview } from '../../platform/preflight/assignmentAuthoringState.js';
import {
  commitStagedQuestionRepairImport,
  parseSingleQuestionRepairJson,
  stageBatchQuestionRepairImport,
  stageSingleQuestionRepairImport,
} from '../../platform/preflight/questionRepairImport.js';
import {
  addTeacherReviewFlag,
  resolveTeacherReviewFlag,
} from '../../platform/preflight/teacherReviewContext.js';
import { prepareQuestionRevisionRestore } from '../../platform/preflight/assignmentRepairHistory.js';
import {
  buildAssignmentRepairTriage,
  buildPlatformBugReproductionFixture,
  isDiagnosticOverridden,
  recordTeacherDiagnosticOverride,
  repairAllSafeTechnicalIssues,
  triageDiagnostic,
} from '../../platform/preflight/assignmentRepairTriage.js';
import {
  commitIncompleteAssignmentDraftRepair,
  restoreIncompleteAssignmentV5,
  saveIncompleteAssignmentTeacherReviewContext,
} from '../../platform/preflight/incompleteAssignmentDraftStore.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

const button = {
  minHeight: 40,
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid var(--mm-primary-border)',
  background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  fontWeight: 900,
  cursor: 'pointer',
};

const textarea = {
  display: 'block',
  width: '100%',
  minHeight: 120,
  boxSizing: 'border-box',
  padding: 10,
  border: '1px solid var(--mm-border)',
  borderRadius: 8,
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  fontSize: 'calc(12 * var(--mm-px))',
  lineHeight: 1.45,
};

const clean = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value : []);
const revisionOf = (draft) => {
  const revision = Number(draft?.assignmentRevision);
  return Number.isFinite(revision) && revision >= 1 ? revision : 1;
};

const brief = (value) => {
  if (value === undefined) return 'undefined';
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return String(text ?? 'null').length > 220 ? `${String(text).slice(0, 217)}…` : String(text ?? 'null');
};

const allQuestionIds = (model) => [...new Set(list(model?.questions).map((row) => clean(row?.questionId)).filter(Boolean))];

export default function IncompleteAssignmentRepairCenter({
  draft,
  onSaved,
  onClose,
  toastSuccess,
  toastError,
}) {
  const [currentDraft, setCurrentDraft] = useState(() => draft);
  const [assignmentV5, setAssignmentV5] = useState(() => restoreIncompleteAssignmentV5(draft));
  const [teacherReviewContext, setTeacherReviewContext] = useState(() => draft?.teacherReviewContext || { flags: [] });
  const [focusedQuestionId, setFocusedQuestionId] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);
  const [teacherNote, setTeacherNote] = useState('');
  const [reviewScope, setReviewScope] = useState('question');
  const [singleJson, setSingleJson] = useState('');
  const [batchJson, setBatchJson] = useState('');
  const [stagedImport, setStagedImport] = useState(null);
  const [verificationFlagIds, setVerificationFlagIds] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [overrideReason, setOverrideReason] = useState('');

  const revision = revisionOf(currentDraft);
  // The review context carries the teacher's diagnostic overrides, so readiness
  // has to be computed with it. Without this the Repair Center tells a teacher
  // an overridden finding is not blocking publication while the assignment
  // stays Incomplete forever.
  const preflightModel = useMemo(
    () => buildAssignmentV5PreflightModel(assignmentV5, { teacherReviewContext, modelNamesRequired: true }),
    [assignmentV5, teacherReviewContext],
  );
  const repairCenterModel = useMemo(
    () => buildAssignmentRepairCenterModel({
      assignmentV5: preflightModel.assignmentV5,
      diagnostics: preflightModel.diagnostics,
      teacherReviewContext,
    }),
    [preflightModel, teacherReviewContext],
  );
  // Step 6: the same diagnostics, separated by what a teacher can actually do
  // about each one. A single blocker list invites exactly one response — ask an
  // AI to rewrite the question — which is wrong for a storage fault and
  // actively harmful for a defect in MathMaster.
  const triage = useMemo(
    () => buildAssignmentRepairTriage(preflightModel.diagnostics),
    [preflightModel],
  );
  const questionIds = useMemo(() => allQuestionIds(repairCenterModel), [repairCenterModel]);
  const focusedRow = repairCenterModel.questions.find((row) => row.questionId === focusedQuestionId)
    || repairCenterModel.questions.find((row) => row.status !== 'passed')
    || repairCenterModel.questions[0]
    || null;
  const actualFocusedQuestionId = focusedRow?.questionId || '';
  const validSelectedQuestionIds = useMemo(() => {
    const available = new Set(questionIds);
    return [...new Set(selectedQuestionIds.map(clean).filter((id) => available.has(id)))];
  }, [selectedQuestionIds, questionIds]);
  const validSelectedQuestionIdSet = useMemo(() => new Set(validSelectedQuestionIds), [validSelectedQuestionIds]);
  const needsRepairQuestionIds = useMemo(() => allQuestionIds({
    questions: repairCenterModel.questions.filter((row) => row.status === 'needsRepair'),
  }), [repairCenterModel]);
  const teacherFlaggedQuestionIds = useMemo(() => allQuestionIds({
    questions: repairCenterModel.questions.filter((row) => row.isTeacherFlagged),
  }), [repairCenterModel]);
  const focusedSectionQuestionIds = useMemo(() => allQuestionIds({
    questions: repairCenterModel.questions.filter((row) => row.sectionId === focusedRow?.sectionId),
  }), [repairCenterModel, focusedRow?.sectionId]);
  const draftAssignmentId = clean(assignmentV5?.assignment?.assignmentId) || clean(currentDraft?.id) || null;

  const pendingVerificationFlags = useMemo(() => {
    const explicit = new Set(verificationFlagIds);
    return list(teacherReviewContext?.flags).filter((flag) => (
      teacherFlagNeedsReview(flag)
      && (
        explicit.has(clean(flag?.id))
        || Number(flag?.potentiallyAddressedByRevision) === revision
      )
    ));
  }, [teacherReviewContext, verificationFlagIds, revision]);

  const updateSavedDraft = (nextDraft) => {
    setCurrentDraft(nextDraft);
    onSaved?.(nextDraft);
  };

  const persistTeacherContext = async (nextContext) => {
    const saved = await saveIncompleteAssignmentTeacherReviewContext(currentDraft, nextContext);
    setTeacherReviewContext(saved.teacherReviewContext || nextContext);
    updateSavedDraft(saved);
    return saved;
  };

  const toggleSelected = (questionId) => {
    const normalizedQuestionId = clean(questionId);
    if (!normalizedQuestionId || !questionIds.includes(normalizedQuestionId)) return;
    setSelectedQuestionIds((current) => (
      current.includes(normalizedQuestionId)
        ? current.filter((id) => id !== normalizedQuestionId)
        : [...current, normalizedQuestionId]
    ));
  };

  // The review context has always inherited assignment -> section -> question,
  // but the only flag this screen could create was a question flag, so the two
  // wider scopes were unreachable. A concern that covers a whole section ("every
  // graph in the DOL uses the wrong axis labels") had to be retyped onto each
  // question, and then closed one at a time.
  const flagTargetId = reviewScope === 'assignment'
    ? null
    : reviewScope === 'section'
      ? (focusedRow?.sectionId || null)
      : actualFocusedQuestionId;

  const addQuestionFlag = async () => {
    // An assignment flag has no target by design; the other two scopes are
    // meaningless without one, and addTeacherReviewFlag rejects them.
    if (reviewScope !== 'assignment' && !flagTargetId) {
      setMessage(`This assignment does not give MathMaster a ${reviewScope} to attach the flag to.`);
      return;
    }
    if (!clean(teacherNote)) {
      setMessage('Write the teacher note first. That note becomes a hard repair constraint for the work it covers.');
      return;
    }
    setBusy(true);
    try {
      const nextContext = addTeacherReviewFlag(teacherReviewContext, {
        scope: reviewScope,
        targetId: flagTargetId,
        category: 'teacherReview',
        severity: 'needsEditing',
        note: clean(teacherNote),
      }, { assignmentRevision: revision });
      await persistTeacherContext(nextContext);
      setTeacherNote('');
      setMessage(reviewScope === 'question'
        ? 'Teacher flag saved. Any AI repair packet for this question now carries that note as a hard constraint.'
        : `Teacher flag saved for the whole ${reviewScope}. Every question it covers inherits the note as a repair constraint.`);
    } catch (error) {
      setMessage(teacherErrorSentence(error));
      toastError?.('Could not save teacher flag', teacherErrorSentence(error));
    } finally {
      setBusy(false);
    }
  };

  const copyQuestionJson = async () => {
    if (!focusedRow?.question) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard copy is unavailable in this browser.');
      await navigator.clipboard.writeText(JSON.stringify(focusedRow.question, null, 2));
      setMessage(`Question ${focusedRow.questionNumber} JSON copied. Its questionId must stay exactly "${focusedRow.questionId}" in the repair.`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const copySelectedRepairRequest = async () => {
    if (!validSelectedQuestionIds.length) {
      setMessage('Select at least one question before building a batch repair request.');
      return;
    }
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard copy is unavailable in this browser.');
      const request = buildQuestionBatchRepairRequest({
        assignmentV5,
        repairCenterModel,
        selectedQuestionIds: validSelectedQuestionIds,
        assignmentId: draftAssignmentId,
        baseRevision: revision,
      });
      await navigator.clipboard.writeText(request);
      setMessage(`${validSelectedQuestionIds.length} selected question${validSelectedQuestionIds.length === 1 ? '' : 's'} copied as a compact repair request. The rest of the assignment was not included.`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const stageSingle = () => {
    if (!actualFocusedQuestionId) return;
    try {
      const replacementQuestion = parseSingleQuestionRepairJson(singleJson, {
        expectedQuestionId: actualFocusedQuestionId,
      });
      const staged = stageSingleQuestionRepairImport({
        assignmentV5,
        questionId: actualFocusedQuestionId,
        replacementQuestion,
        baseRevision: revision,
        currentRevision: revision,
        teacherReviewContext,
      });
      setStagedImport(staged);
      setMessage(staged.canCommit
        ? 'Single-question repair staged. Review the exact diff and revalidation below before applying it.'
        : 'Single-question repair staged, but MathMaster found a new blocking issue. Nothing can be applied until that is corrected.');
    } catch (error) {
      setStagedImport(null);
      setMessage(error.message);
    }
  };

  const stageBatch = () => {
    if (!validSelectedQuestionIds.length) {
      setMessage('Select the questions this batch reply is allowed to replace before pasting it.');
      return;
    }
    try {
      const parsedResponse = parseQuestionBatchRepairResponse(batchJson, {
        expectedAssignmentId: draftAssignmentId,
        expectedBaseRevision: revision,
        allowedQuestionIds: validSelectedQuestionIds,
      });
      const staged = stageBatchQuestionRepairImport({
        assignmentV5,
        parsedResponse,
        baseRevision: revision,
        currentRevision: revision,
        teacherReviewContext,
      });
      setStagedImport(staged);
      if (staged.responseKind === 'reportOnly') {
        const platformCount = list(staged.platformIssues).length;
        const unclearCount = list(staged.unclearIssues).length;
        const reported = [
          platformCount ? `${platformCount} platform issue${platformCount === 1 ? '' : 's'}` : '',
          unclearCount ? `${unclearCount} issue${unclearCount === 1 ? '' : 's'} needing clarification` : '',
        ].filter(Boolean).join(' and ');
        setMessage(`No question replacements were supplied. The AI reported ${reported || 'issues for review'}. Review the reported issues below; MathMaster did not change the assignment.`);
      } else {
        setMessage(staged.canCommit
          ? `Batch repair staged for ${staged.questionResults.length} question${staged.questionResults.length === 1 ? '' : 's'}. Review the diff before applying the atomic batch.`
          : 'Batch repair is not safe to apply. At least one replacement introduced a new blocker, so MathMaster will apply none of them.');
      }
    } catch (error) {
      setStagedImport(null);
      setMessage(error.message);
    }
  };

  // A quality judgement can be wrong and the teacher is the subject expert, so
  // this is the only class they may overrule — with a reason, because it
  // removes a blocker from a live assignment. It saves through the review
  // context, so nothing about the question is rewritten and the revision does
  // not move.
  const overrideFalsePositive = async (finding) => {
    setBusy(true);
    try {
      const next = recordTeacherDiagnosticOverride(teacherReviewContext, finding, {
        reason: overrideReason,
        assignmentRevision: revision,
      });
      await persistTeacherContext(next);
      setOverrideReason('');
      setMessage(`Override saved for ${finding.code}. The question was not changed and the revision did not move.`);
    } catch (overrideError) {
      setMessage(overrideError?.message || 'That diagnostic could not be overridden.');
    } finally {
      setBusy(false);
    }
  };

  // Deterministic, mathematically neutral fixes only. Whatever the whitelist
  // does not recognise is reported as still unsafe rather than guessed at.
  const repairAllSafe = async () => {
    setBusy(true);
    try {
      const result = repairAllSafeTechnicalIssues(assignmentV5);
      if (!result.changed) {
        setMessage('There are no safe technical repairs to apply. Every remaining blocker needs a decision.');
        return;
      }
      const saved = await commitIncompleteAssignmentDraftRepair(currentDraft, {
        assignmentV5: result.assignmentV5,
        teacherReviewContext,
        committedRevision: revision + 1,
      });
      setAssignmentV5(result.assignmentV5);
      updateSavedDraft(saved);
      setMessage(`Repaired ${result.repairs.length} storage structure${result.repairs.length === 1 ? '' : 's'}; the mathematics is unchanged.${result.remainingUnsafePaths.length ? ` ${result.remainingUnsafePaths.length} unknown nested structure(s) were left for review rather than guessed at.` : ''}`);
    } catch (repairError) {
      setMessage(repairError?.message || 'The safe repairs could not be applied.');
    } finally {
      setBusy(false);
    }
  };

  // A platform defect is reported, never repaired. Rewriting a correct question
  // to dodge a MathMaster bug hides the bug and lowers the rigor of the lesson.
  const copyPlatformBugHandoff = async (finding, platformIssue = null) => {
    try {
      const fixture = buildPlatformBugReproductionFixture({
        assignmentV5,
        questionId: finding.questionId || actualFocusedQuestionId,
        diagnostic: finding,
        platformIssue,
      });
      await navigator.clipboard.writeText(JSON.stringify(fixture, null, 2));
      setMessage(`Platform bug handoff copied for ${fixture.issue.componentId || 'the affected tool'}. Do not rewrite the question: the authored content is correct and the defect is in MathMaster.`);
    } catch (copyError) {
      setMessage(copyError?.message || 'That platform bug handoff could not be copied.');
    }
  };

  // Restoring goes through staging like any other repair, deliberately.
  //
  // An old version is not automatically a good version: the assignment has
  // moved since, and the question that was fine at revision 4 may now conflict
  // with something. Committing it directly would be the one edit in this whole
  // workspace that skips revalidation and the before/after review — and it
  // would do so on the path a teacher reaches for when something has already
  // gone wrong.
  const stageHistoryRestore = (historyEntry) => {
    setMessage('');
    try {
      const restore = prepareQuestionRevisionRestore({
        assignmentV5,
        historyEntry,
        questionId: actualFocusedQuestionId,
        currentRevision: revision,
      });
      setStagedImport(stageSingleQuestionRepairImport({
        assignmentV5,
        questionId: restore.questionId,
        replacementQuestion: restore.restoredQuestion,
        baseRevision: revision,
        currentRevision: revision,
        teacherReviewContext,
      }));
      setMessage(`Staged the version recorded at revision ${restore.restoredFromRevision}. Review the before/after and revalidation, then apply it as revision ${restore.nextRevision}.`);
    } catch (restoreError) {
      setMessage(restoreError?.message || 'That recorded version could not be staged.');
    }
  };

  const applyStaged = async () => {
    if (!stagedImport) return;
    setBusy(true);
    try {
      const committed = commitStagedQuestionRepairImport({
        stagedImport,
        teacherReviewContext,
        currentRevision: revision,
        nextRevision: revision + 1,
      });
      const saved = await commitIncompleteAssignmentDraftRepair(currentDraft, committed);
      setAssignmentV5(committed.assignmentV5);
      setTeacherReviewContext(committed.teacherReviewContext);
      setVerificationFlagIds(committed.pendingTeacherFlagIds || []);
      setStagedImport(null);
      setSingleJson('');
      setBatchJson('');
      updateSavedDraft(saved);
      setMessage(committed.requiresTeacherVerification
        ? `Repair applied as revision ${committed.committedRevision}. Teacher verification required before the flagged concerns are closed.`
        : `Repair applied as revision ${committed.committedRevision}. MathMaster revalidated the changed question${stagedImport.kind === 'batchQuestionRepairImport' ? 's' : ''}.`);
      toastSuccess?.('Repair applied', `Saved draft revision ${committed.committedRevision}.`);
    } catch (error) {
      setMessage(teacherErrorSentence(error));
      toastError?.('Could not apply repair', teacherErrorSentence(error));
    } finally {
      setBusy(false);
    }
  };

  const verifyFlagFixed = async (flagId) => {
    setBusy(true);
    try {
      const nextContext = resolveTeacherReviewFlag(teacherReviewContext, flagId, { status: 'resolved' });
      await persistTeacherContext(nextContext);
      setVerificationFlagIds((current) => current.filter((id) => id !== flagId));
      setMessage('Teacher verification saved. That flag is now resolved by the teacher, not by the AI import.');
    } catch (error) {
      setMessage(teacherErrorSentence(error));
      toastError?.('Could not verify repair', teacherErrorSentence(error));
    } finally {
      setBusy(false);
    }
  };

  const stagedDiff = stagedImport?.kind === 'batchQuestionRepairImport'
    ? stagedImport.questionResults.flatMap((result) => list(result.diff).map((change) => ({ ...change, questionId: result.questionId })))
    : list(stagedImport?.diff).map((change) => ({ ...change, questionId: stagedImport?.questionId }));
  const stagedValidation = stagedImport?.validation || null;

  return (
    <section aria-label="Incomplete Assignment Repair Center" style={{ marginTop: 12, padding: 14, border: '1px solid var(--mm-primary-border)', borderRadius: 10, background: 'var(--mm-surface-tint)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div>
          <h4 style={{ margin: 0, color: 'var(--mm-primary-text)', fontSize: 'calc(17 * var(--mm-px))' }}>Repair Center</h4>
          <div style={{ marginTop: 4, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>
            Revision {revision} · {repairCenterModel.summary.totalQuestions} questions · {repairCenterModel.summary.needsRepair} need repair · {repairCenterModel.summary.teacherFlagged} teacher flagged
          </div>
        </div>
        <button type="button" onClick={onClose} disabled={busy} style={button}>Close Repair Center</button>
      </div>

      <p style={{ margin: '10px 0', color: 'var(--mm-text)', fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.5 }}>
        Fix one question or a selected batch without replacing the assignment. Pasted AI output is staged first; MathMaster verifies the immutable questionId, shows the before/after changes, reruns Preflight, and only then enables Apply.
      </p>

      <div style={{ marginTop: 10, padding: 10, borderRadius: 9, background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.45 }}>
        <strong>Student preview available.</strong> The blocking issues below prevent Library publication, but a parseable V5 draft can still be opened in Student Preview / Review so you can inspect exactly what students would see while you repair it.
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12, padding: 10, borderRadius: 9, background: 'var(--mm-surface)', border: '1px solid var(--mm-tint-border)' }}>
        <span style={{ fontWeight: 900, fontSize: 'calc(12.5 * var(--mm-px))' }}>Blockers by what you can do about them:</span>
        <span style={{ fontSize: 'calc(12.5 * var(--mm-px))' }}><strong>{triage.summary.technicalBlockers}</strong> technical</span>
        <span style={{ fontSize: 'calc(12.5 * var(--mm-px))' }}><strong>{triage.summary.qualityBlockers}</strong> quality</span>
        <span style={{ fontSize: 'calc(12.5 * var(--mm-px))' }}><strong>{triage.summary.platformIssues}</strong> platform</span>
        <span style={{ fontSize: 'calc(12.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{triage.summary.warnings} warning{triage.summary.warnings === 1 ? '' : 's'}</span>
        <button type="button" disabled={busy} onClick={repairAllSafe} style={{ ...button, marginLeft: 'auto' }}>
          Repair All Safe Technical Issues
        </button>
      </div>

      <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
        {repairCenterModel.questions.map((row) => {
          const focused = row.questionId === actualFocusedQuestionId;
          const selected = validSelectedQuestionIdSet.has(clean(row.questionId));
          return (
            <article key={row.questionId || row.questionIndex} style={{ padding: 10, border: focused ? '2px solid #1a73e8' : '1px solid var(--mm-tint-border)', borderRadius: 8, background: 'var(--mm-surface)' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <input type="checkbox" checked={selected} disabled={!clean(row.questionId)} onChange={() => toggleSelected(row.questionId)} aria-label={`Select question ${row.questionNumber} for batch repair`} />
                <button type="button" onClick={() => setFocusedQuestionId(row.questionId)} style={{ flex: 1, textAlign: 'left', border: 0, background: 'transparent', padding: 0, cursor: 'pointer' }}>
                  <strong>Question {row.questionNumber} · {row.sectionTitle || row.sectionRole || row.sectionId}</strong>
                  <div style={{ marginTop: 2, color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>Stable ID: <code>{row.questionId}</code> · status: {row.status}</div>
                  <div style={{ marginTop: 5, color: 'var(--mm-text)', fontSize: 'calc(12.5 * var(--mm-px))' }}>{clean(row.question?.prompt || row.question?.scenario || row.question?.title).replace(/\s+/g, ' ').slice(0, 220) || 'Question content'}</div>
                </button>
              </div>
              {row.automatedFindings.length > 0 && (
                <div style={{ marginTop: 8, display: 'grid', gap: 6 }}>
                  {row.automatedFindings.map((finding, index) => {
                    const triaged = triageDiagnostic(finding);
                    const overridden = isDiagnosticOverridden(teacherReviewContext, finding);
                    const platform = triaged.issueKind === 'platformIssue';
                    const triageLabel = platform
                      ? 'Platform issue'
                      : triaged.triageClass === 'technicalBlocker'
                        ? 'Technical blocker'
                        : triaged.triageClass === 'qualityBlocker'
                          ? 'Quality blocker'
                          : 'Warning';
                    return (
                      <div key={`${finding.code || 'finding'}-${index}`} style={{ padding: 7, borderRadius: 7, background: overridden ? 'var(--mm-surface-control)' : platform ? 'var(--mm-primary-subtle)' : 'var(--mm-error-subtle)', color: overridden ? 'var(--mm-text-muted)' : platform ? 'var(--mm-primary-text)' : 'var(--mm-error-text)', fontSize: 'calc(11.5 * var(--mm-px))', lineHeight: 1.45 }}>
                        <strong>{triageLabel} · {finding.code || 'diagnostic'}</strong>
                        {finding.source ? ` · ${finding.source}` : ''}
                        {finding.fieldPath ? ` · ${finding.fieldPath}` : ''}
                        <div>{finding.requirement || finding.message}</div>

                        {overridden && <div style={{ marginTop: 4, fontStyle: 'italic' }}>Override saved by the teacher; this is not blocking publication.</div>}

                        {platform && (
                          <div style={{ marginTop: 6 }}>
                            <div style={{ fontWeight: 800 }}>Do not rewrite the question — the authored content is correct and the defect is in MathMaster.</div>
                            <button type="button" disabled={busy} onClick={() => copyPlatformBugHandoff(finding)} style={{ ...button, marginTop: 5 }}>
                              Copy platform bug handoff
                            </button>
                          </div>
                        )}

                        {!platform && triaged.teacherOverrideEligible && !overridden && (
                          <div style={{ marginTop: 6, display: 'grid', gap: 5 }}>
                            <label style={{ fontWeight: 800 }} htmlFor={`override-${finding.code}-${index}`}>
                              Why is this a false positive?
                            </label>
                            <input
                              id={`override-${finding.code}-${index}`}
                              value={overrideReason}
                              onChange={(event) => setOverrideReason(event.target.value)}
                              placeholder="The validator is applying the wrong rule to this representation."
                              style={{ padding: 7, border: '1px solid var(--mm-border)', borderRadius: 7 }}
                            />
                            <button type="button" disabled={busy || !clean(overrideReason)} onClick={() => overrideFalsePositive(finding)} style={{ ...button, justifySelf: 'start' }}>
                              Override false positive
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {row.teacherFlags.filter(teacherFlagNeedsReview).map((flag) => (
                <div key={flag.id} style={{ marginTop: 7, padding: 7, borderRadius: 7, background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)', fontSize: 'calc(11.5 * var(--mm-px))' }}>
                  <strong>Teacher note:</strong> {flag.note || 'Review requested'}
                </div>
              ))}
            </article>
          );
        })}
      </div>

      {focusedRow && (
        <fieldset style={{ marginTop: 14, padding: 12, border: '1px solid var(--mm-border)', borderRadius: 9 }}>
          <legend style={{ fontWeight: 900 }}>Teacher review · Question {focusedRow.questionNumber}</legend>
          <label style={{ display: 'block', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 800, marginBottom: 8 }}>
            Review scope
            <select
              value={reviewScope}
              onChange={(event) => setReviewScope(event.target.value)}
              style={{ display: 'block', marginTop: 6, padding: '6px 8px', borderRadius: 7, border: '1px solid var(--mm-border)', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 600 }}
            >
              <option value="question">This question only</option>
              <option value="section">Every question in this section</option>
              <option value="assignment">The whole assignment</option>
            </select>
          </label>
          <p style={{ margin: '0 0 8px', fontSize: 'calc(11.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
            {reviewScope === 'question'
              ? 'The note becomes a repair constraint on this question.'
              : reviewScope === 'section'
                ? 'Every question in this section inherits the note, and the flag is closed once for all of them.'
                : 'Every question in the assignment inherits the note.'}
          </p>
          <label style={{ display: 'block', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 800 }}>
            Flag this question and save a repair note
            <textarea value={teacherNote} onChange={(event) => setTeacherNote(event.target.value)} placeholder="Example: Keep the graph, but remove the text that gives away the answer." style={{ ...textarea, minHeight: 72, marginTop: 6, fontFamily: 'inherit', fontSize: 'calc(13 * var(--mm-px))' }} />
          </label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            <button type="button" onClick={addQuestionFlag} disabled={busy} style={button}>Save teacher flag</button>
            <button type="button" onClick={copyQuestionJson} disabled={busy} style={button}>Copy Question JSON</button>
          </div>
        </fieldset>
      )}

      {focusedRow && (
        <fieldset style={{ marginTop: 14, padding: 12, border: '1px solid var(--mm-border)', borderRadius: 9 }}>
          <legend style={{ fontWeight: 900 }}>Revision history · Question {focusedRow.questionNumber}</legend>
          {(() => {
            // Only this question's recorded versions. History is question-scoped,
            // and showing every entry would bury the one the teacher is looking at.
            const entries = list(currentDraft?.repairHistory)
              .map((entry, index) => ({ entry, index }))
              .filter(({ entry }) => list(entry?.questions).some((q) => clean(q?.questionId) === actualFocusedQuestionId))
              .reverse();

            if (!entries.length) {
              return <p style={{ margin: 0, color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))' }}>No recorded versions of this question yet. A version is recorded each time a repair changes it.</p>;
            }

            return (
              <div style={{ display: 'grid', gap: 8 }}>
                {entries.map(({ entry, index }) => {
                  const recorded = list(entry.questions).find((q) => clean(q?.questionId) === actualFocusedQuestionId);
                  return (
                    <article key={`${entry.committedAt || 'entry'}-${index}`} style={{ padding: 9, borderRadius: 8, border: '1px solid var(--mm-border-soft)', background: 'var(--mm-surface)' }}>
                      <div style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
                        Revision {entry.fromRevision} → {entry.toRevision}
                        {entry.committedAt ? ` · ${String(entry.committedAt).replace('T', ' ').replace('Z', '')}` : ''}
                      </div>
                      <div style={{ marginTop: 4, fontSize: 'calc(12.5 * var(--mm-px))', color: 'var(--mm-text)' }}>
                        {brief(recorded?.beforeQuestion?.prompt || recorded?.beforeQuestion?.scenario || 'Recorded version')}
                      </div>
                      <button type="button" disabled={busy} onClick={() => stageHistoryRestore(entry)} style={{ ...button, marginTop: 7 }}>
                        Stage restore
                      </button>
                    </article>
                  );
                })}
              </div>
            );
          })()}
        </fieldset>
      )}

      <fieldset style={{ marginTop: 14, padding: 12, border: '1px solid var(--mm-border)', borderRadius: 9 }}>
        <legend style={{ fontWeight: 900 }}>Outside-AI repair handoff</legend>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 9 }}>
          <button type="button" onClick={() => setSelectedQuestionIds(needsRepairQuestionIds)} disabled={busy || !needsRepairQuestionIds.length} style={button}>Select questions needing repair</button>
          <button type="button" onClick={() => setSelectedQuestionIds(teacherFlaggedQuestionIds)} disabled={busy || !teacherFlaggedQuestionIds.length} style={button}>Select teacher-flagged</button>
          <button type="button" onClick={() => setSelectedQuestionIds(focusedSectionQuestionIds)} disabled={busy || !focusedSectionQuestionIds.length} style={button}>Select this section</button>
          <button type="button" onClick={() => setSelectedQuestionIds(questionIds)} disabled={busy || !questionIds.length} style={button}>Select all questions</button>
          <button type="button" onClick={() => setSelectedQuestionIds([])} disabled={busy} style={button}>Clear selection</button>
          <button type="button" onClick={copySelectedRepairRequest} disabled={busy || !validSelectedQuestionIds.length} style={button}>Copy selected AI repair request</button>
        </div>
        <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', marginBottom: 10 }}>
          {validSelectedQuestionIds.length} selected. The request includes only those questions, their diagnostics, and teacher constraints—not the full assignment.
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 12 }}>
          <label style={{ display: 'block', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 900 }}>
            Paste repaired question JSON
            <textarea value={singleJson} onChange={(event) => setSingleJson(event.target.value)} placeholder="Paste one repaired question object here. Keep questionId unchanged." style={{ ...textarea, marginTop: 6 }} />
            <button type="button" onClick={stageSingle} disabled={busy || !actualFocusedQuestionId || !clean(singleJson)} style={{ ...button, marginTop: 8 }}>Stage single-question repair</button>
          </label>

          <label style={{ display: 'block', fontSize: 'calc(12.5 * var(--mm-px))', fontWeight: 900 }}>
            Paste batch repair JSON
            <textarea value={batchJson} onChange={(event) => setBatchJson(event.target.value)} placeholder="Paste the batch response for the selected questions here." style={{ ...textarea, marginTop: 6 }} />
            <button type="button" onClick={stageBatch} disabled={busy || !validSelectedQuestionIds.length || !clean(batchJson)} style={{ ...button, marginTop: 8 }}>Stage batch repair</button>
          </label>
        </div>
      </fieldset>

      {stagedImport && (
        <section style={{ marginTop: 14, padding: 12, border: `2px solid ${stagedImport.canCommit ? '#81c995' : 'var(--mm-error-border-soft)'}`, borderRadius: 9, background: stagedImport.canCommit ? 'var(--mm-success-subtle)' : 'var(--mm-error-subtle)' }}>
          <h5 style={{ margin: 0, fontSize: 'calc(15 * var(--mm-px))' }}>Before / after changes</h5>
          {stagedDiff.length === 0 ? (
            <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>The staged replacement is identical to the saved question.</p>
          ) : (
            <div style={{ display: 'grid', gap: 7, marginTop: 9 }}>
              {stagedDiff.slice(0, 80).map((change, index) => (
                <div key={`${change.questionId}-${change.path}-${index}`} style={{ padding: 8, border: '1px solid var(--mm-tint-border)', borderRadius: 7, background: 'var(--mm-surface)', fontSize: 'calc(11.5 * var(--mm-px))' }}>
                  <strong>{change.questionId} · {change.path || '(question)'}</strong>
                  <div style={{ marginTop: 4 }}><span style={{ color: 'var(--mm-error-text)', fontWeight: 800 }}>Before:</span> {brief(change.before)}</div>
                  <div style={{ marginTop: 2 }}><span style={{ color: 'var(--mm-success-text)', fontWeight: 800 }}>After:</span> {brief(change.after)}</div>
                </div>
              ))}
            </div>
          )}

          <h5 style={{ margin: '14px 0 0', fontSize: 'calc(15 * var(--mm-px))' }}>Revalidation</h5>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 7, fontSize: 'calc(12 * var(--mm-px))' }}>
            <span>Blocking before: <strong>{stagedValidation?.before?.blocking ?? 0}</strong></span>
            <span>Blocking after: <strong>{stagedValidation?.after?.blocking ?? 0}</strong></span>
            <span>Resolved: <strong>{stagedValidation?.resolvedBlockingDiagnostics?.length ?? 0}</strong></span>
            <span>New blockers: <strong>{stagedValidation?.newBlockingDiagnostics?.length ?? 0}</strong></span>
          </div>
          {list(stagedValidation?.newBlockingDiagnostics).length > 0 && (
            <ul style={{ color: 'var(--mm-error-text)', fontSize: 'calc(12 * var(--mm-px))' }}>
              {stagedValidation.newBlockingDiagnostics.map((finding, index) => <li key={`${finding.code}-${index}`}>{finding.message}</li>)}
            </ul>
          )}
          {stagedImport.kind === 'batchQuestionRepairImport' && (
            <div style={{ marginTop: 8, fontSize: 'calc(12 * var(--mm-px))' }}>
              {stagedImport.questionResults.map((result) => (
                <div key={result.questionId}>{result.canCommit ? '✓' : '✕'} {result.questionId} · {result.canCommit ? 'safe to apply' : 'blocked'}</div>
              ))}
            </div>
          )}
          {list(stagedImport.platformIssues).length > 0 && (
            <div style={{ marginTop: 9, padding: 8, borderRadius: 7, background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontSize: 'calc(12 * var(--mm-px))' }}>
              <strong>Platform issues reported — questions were not rewritten.</strong>
              {/*
                Each report gets its own action. Joining them into a sentence
                tells a teacher something is wrong with MathMaster and then
                leaves them nowhere to go — and the only route out of a dead end
                like that is to "repair" a question that was never broken.
              */}
              <div style={{ display: 'grid', gap: 7, marginTop: 7 }}>
                {stagedImport.platformIssues.map((issue, index) => (
                  <div key={`${issue.questionId || 'platform'}-${index}`} style={{ padding: 7, borderRadius: 6, background: 'var(--mm-surface)' }}>
                    <div>
                      <strong>{issue.suspectedComponent || 'MathMaster tool'}</strong>
                      {issue.questionId ? ` · question ${issue.questionId}` : ''}
                    </div>
                    <div style={{ marginTop: 3 }}>{issue.reason || 'The reporting AI classified this as a platform defect rather than an authoring defect.'}</div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => copyPlatformBugHandoff({
                        questionId: issue.questionId,
                        code: `platform.${issue.suspectedComponent || 'unknown'}`,
                        message: issue.reason || null,
                        issueKind: 'platformIssue',
                        componentId: issue.suspectedComponent || null,
                        severity: 'blocking',
                        source: 'interaction',
                      }, issue)}
                      style={{ ...button, marginTop: 6 }}
                    >
                      Copy platform bug handoff
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 11 }}>
            <button type="button" onClick={applyStaged} disabled={busy || !stagedImport.canCommit} style={{ ...button, background: stagedImport.canCommit ? '#188038' : '#dadce0', borderColor: stagedImport.canCommit ? '#188038' : 'var(--mm-border)', color: '#fff', cursor: stagedImport.canCommit ? 'pointer' : 'not-allowed' }}>Apply staged repair</button>
            <button type="button" onClick={() => setStagedImport(null)} disabled={busy} style={button}>Discard staged repair</button>
          </div>
        </section>
      )}

      {pendingVerificationFlags.length > 0 && (
        <section style={{ marginTop: 14, padding: 12, border: '2px solid #f0c36d', borderRadius: 9, background: 'var(--mm-warning-bg)' }}>
          <h5 style={{ margin: 0, color: 'var(--mm-warning-text)', fontSize: 'calc(15 * var(--mm-px))' }}>Teacher verification required</h5>
          <p style={{ margin: '5px 0 9px', color: 'var(--mm-warning-text)', fontSize: 'calc(12.5 * var(--mm-px))' }}>The repair may have addressed these teacher-raised concerns, but MathMaster will not close them for you.</p>
          {pendingVerificationFlags.map((flag) => (
            <div key={flag.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', padding: 8, marginTop: 7, borderRadius: 7, background: 'var(--mm-surface)' }}>
              <div style={{ fontSize: 'calc(12.5 * var(--mm-px))' }}><strong>{flag.note || 'Teacher review flag'}</strong><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>Flag {flag.id} · potentially addressed by revision {flag.potentiallyAddressedByRevision || revision}</div></div>
              <button type="button" onClick={() => verifyFlagFixed(flag.id)} disabled={busy} style={{ ...button, color: 'var(--mm-success-text)', borderColor: '#81c995' }}>Verify fixed</button>
            </div>
          ))}
        </section>
      )}

      {message && (
        <div role="status" style={{ marginTop: 12, padding: 9, borderRadius: 7, background: 'var(--mm-surface)', border: '1px solid var(--mm-tint-border)', color: 'var(--mm-text)', fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.45 }}>{message}</div>
      )}
    </section>
  );
}
