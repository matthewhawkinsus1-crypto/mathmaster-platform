import React, { useMemo, useState } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import ToolShell, { Panel, ResultPill, TaskCard } from '../shared/ToolShell';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import useMathUndoHistory, { questionUndoResetKey } from '../../platform/workView/useMathUndoHistory.js';
import { choiceBankFor, EXPRESSION_MEANING_DIMENSIONS, firstIncompleteExpressionId, nextIncompleteExpressionId } from './expressionMeaningMath.js';
import expressionMeaningGrader, {
  expressionMeaningDimensionChecks,
  expressionMeaningWork,
} from '../../../functions/shared/serverGrading/tools/expressionMeaning.mjs';
import { SubmitText, SubmitButton } from '../shared/ToolRuntimeContext';
import usePhoneWidth from '../../platform/layout/usePhoneWidth.js';

// A saved row of meanings is a map of the choices made for one expression
// (toolDraftShape.js): a choice that is not text is dropped, and a row that is
// not a map is dropped, so the row asks for its choices again.
const normalizeMeaningRows = draftNormalizer(s.map(s.map(s.text())));

const button = { minHeight: 42, padding: '9px 13px', borderRadius: 9, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', fontWeight: 800, cursor: 'pointer' };

const DIMENSION_LABEL = { unit: 'Unit', contextMeaning: 'Contextual meaning', mathRole: 'Mathematical role' };

export default function ExpressionMeaning({ questionData = {}, onAction }) {
  const expressions = useMemo(() => (Array.isArray(questionData.expressions) ? questionData.expressions : []), [questionData.expressions]);
  const [assignments, setAssignments] = usePersistentToolState('assignments', {}, { normalize: normalizeMeaningRows });
  // Which expression's meaning row is currently open for editing. Selection,
  // not an answer, so it stays out of the draft/undo history — but it opens
  // where the restored answers say the student was: the first row still
  // missing a choice, not row 1 (PQ-028).
  const [activeId, setActiveId] = useState(() => (
    firstIncompleteExpressionId(expressions, assignments) || expressions[0]?.id || null
  ));
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);

  const mathematicalState = useMemo(() => ({ assignments }), [assignments]);

  // The work bar's Undo walks this history; the tool has no Undo of its own.
  useMathUndoHistory({
    label: 'Undo the last expression-meaning assignment',
    state: mathematicalState,
    resetKey: questionUndoResetKey(questionData),
    onRestore: (restored) => {
      setAssignments(restored?.assignments || {});
      clearFeedback();
    },
  });

  const activeExpression = expressions.find((expr) => expr.id === activeId) || expressions[0] || null;

  const isRowComplete = (given = {}) => EXPRESSION_MEANING_DIMENSIONS.every((dimension) => String(given[dimension] || '').trim());

  const assign = (exprId, dimension, value) => {
    if (!exprId) return;
    clearFeedback();
    const next = { ...assignments, [exprId]: { ...assignments[exprId], [dimension]: value } };
    setAssignments(next);
    // Completing a row opens the next incomplete one in place, so the student
    // is not sent back up to the matrix for every expression. Editing a row
    // that was already complete stays on it.
    if (!isRowComplete(assignments[exprId]) && isRowComplete(next[exprId])) {
      const nextId = nextIncompleteExpressionId(expressions, next, exprId);
      if (nextId) setActiveId(nextId);
    }
  };

  const phone = usePhoneWidth();
  const completedCount = expressions.filter((expr) => {
    const given = assignments[expr.id] || {};
    return EXPRESSION_MEANING_DIMENSIONS.every((dimension) => String(given[dimension] || '').trim());
  }).length;
  const allComplete = expressions.length > 0 && completedCount === expressions.length;

  // The student's work: one selection per expression, in matrix order —
  // exactly what Submit sends and what a deadline checkpoints.
  const work = useMemo(() => expressionMeaningWork(questionData, assignments), [questionData, assignments]);
  useReportToolWork(work);

  const check = () => {
    // The verdict is the shared grader's — the one the server records. Which
    // dimension of each row to reconsider comes from the same scorer call the
    // grader makes, aligned with its parts.
    const result = gradeToolCheck(expressionMeaningGrader, questionData, work);
    submit(
      { isCorrect: result.isCorrect, score: result.score },
      work,
      { mode: 'default', parts: result.parts, dimensions: expressionMeaningDimensionChecks(questionData, work) },
    );
  };

  const feedbackParts = feedback?.metadata?.parts || [];
  const feedbackDimensions = feedback?.metadata?.dimensions || [];
  const wrongParts = feedbackParts
    .map((part, index) => ({ ...part, dimensions: feedbackDimensions[index] }))
    .filter((part) => !part.isCorrect);

  return (
    <ToolShell
      title="Expression Meaning"
      subtitle="Connect each piece of the expression to its unit, its contextual meaning, and its mathematical role."
      badge="Meaning matrix"
    >
      <TaskCard
        question={questionData}
        task="For every listed expression, decide what unit it is measured in, what it means in context, and what mathematical role it plays."
        stepsAreControls
        steps={[
          // The expressions are buttons, so Tab reaches them and Enter opens one
          // (AX32: a step that names a tap names the keyboard in the same line).
          'Select an expression in the matrix to open it (click or tap, or Tab to it and press Enter).',
          'Choose its Unit, its Contextual Meaning, and its Mathematical Role.',
          'Move through every expression in the matrix.',
          'Submit the completed meaning map when every row is filled in.',
        ]}
      />

      <Panel title={`${phone ? 'Expressions' : 'Meaning matrix'} (${completedCount}/${expressions.length} complete)`}>
        {phone ? (
          // A phone has no room for the four-column matrix (its last heading was
          // cut off): the expressions are a row of buttons, each saying how much
          // of it is chosen. What was chosen shows as the pressed choices below.
          <div role="group" aria-label="Expressions" data-expression-list="" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {expressions.map((expr) => {
              const given = assignments[expr.id] || {};
              const chosen = EXPRESSION_MEANING_DIMENSIONS.filter((dimension) => given[dimension]).length;
              const total = EXPRESSION_MEANING_DIMENSIONS.length;
              const isActive = activeExpression?.id === expr.id;
              return (
                <button
                  key={expr.id}
                  type="button"
                  onClick={() => setActiveId(expr.id)}
                  aria-pressed={isActive}
                  aria-label={`Edit the meaning of ${expr.expression}`}
                  aria-description={`${chosen} of ${total} chosen`}
                  style={{ ...button, border: isActive ? '3px solid #1a73e8' : '1px solid var(--mm-tint-border)', minHeight: 44, display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <span>{expr.expression}</span>
                  <span aria-hidden="true" style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text-muted)' }}>{chosen === total ? '✓' : `${chosen}/${total}`}</span>
                </button>
              );
            })}
          </div>
        ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: 8 }}>Expression</th>
                {EXPRESSION_MEANING_DIMENSIONS.map((dimension) => (
                  <th key={dimension} style={{ textAlign: 'left', padding: 8 }}>{DIMENSION_LABEL[dimension]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {expressions.map((expr) => {
                const given = assignments[expr.id] || {};
                const isActive = activeExpression?.id === expr.id;
                return (
                  <tr key={expr.id} style={{ background: isActive ? 'var(--mm-primary-subtle)' : 'transparent' }}>
                    <td style={{ padding: 8 }}>
                      <button
                        type="button"
                        onClick={() => setActiveId(expr.id)}
                        aria-pressed={isActive}
                        aria-label={`Edit the meaning of ${expr.expression}`}
                        style={{ ...button, border: isActive ? '3px solid #1a73e8' : '1px solid var(--mm-tint-border)', minHeight: 40 }}
                      >
                        {expr.expression}
                      </button>
                    </td>
                    {EXPRESSION_MEANING_DIMENSIONS.map((dimension) => (
                      <td key={dimension} style={{ padding: 8, color: given[dimension] ? 'var(--mm-text-strong)' : 'var(--mm-text-subtle)' }}>
                        {given[dimension] || '—'}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        )}
      </Panel>

      {activeExpression ? (
        <Panel title={`Assign the meaning of ${activeExpression.expression}`}>
          {EXPRESSION_MEANING_DIMENSIONS.map((dimension) => {
            const bank = choiceBankFor(questionData, dimension);
            const currentValue = assignments[activeExpression.id]?.[dimension] || '';
            return (
              <div key={dimension} style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))', marginBottom: 6 }}>{DIMENSION_LABEL[dimension]}</div>
                <div role="group" aria-label={DIMENSION_LABEL[dimension]} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {bank.map((option) => {
                    const selected = currentValue === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => assign(activeExpression.id, dimension, option)}
                        aria-pressed={selected}
                        style={{ ...button, minHeight: 44, background: selected ? '#1a73e8' : 'var(--mm-surface)', color: selected ? '#fff' : 'var(--mm-text-strong)' }}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </Panel>
      ) : null}

      <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <SubmitButton
          data-primary-answer-action="true"
          type="button"
          onClick={check}
          disabled={!allComplete}
          style={{ ...button, background: allComplete ? '#1a73e8' : '#dadce0', color: allComplete ? '#fff' : 'var(--mm-text-muted)', border: 0 }}
        >
          <SubmitText>Check meaning map</SubmitText>
        </SubmitButton>
        {feedback ? <ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'Every connection is correct' : 'Some connections need another look'}</ResultPill> : null}
      </div>
      {feedback && !feedback.isCorrect && wrongParts.length ? (
        <ul style={{ color: 'var(--mm-text-muted)', lineHeight: 1.55 }}>
          {wrongParts.map((part) => (
            <li key={part.id}>
              <strong>{part.label}</strong>: reconsider its {Object.entries(part.dimensions || {}).filter(([, ok]) => !ok).map(([dimension]) => DIMENSION_LABEL[dimension]).join(', ')}.
            </li>
          ))}
        </ul>
      ) : null}
    </ToolShell>
  );
}
