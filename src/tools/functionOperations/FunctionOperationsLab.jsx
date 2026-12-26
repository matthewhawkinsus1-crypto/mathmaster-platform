import React, { useMemo } from 'react';
import ToolShell, { HintPanel, Panel, ResultPill, TaskCard, ToolGrid } from '../shared/ToolShell';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import functionOperationsGrader from '../../../functions/shared/serverGrading/tools/functionOperationsLab.mjs';
import MathInput from '../../MathInput.jsx';
import MathDisplay from '../../MathDisplay.jsx';
import {
  deriveFunctionOperations,
  normalizeComposeOrder,
  normalizeFunctionOperations,
} from './functionOperationsMath';
import { SubmitText } from '../shared/ToolRuntimeContext';
import { functionOperationsFeedbackText } from './functionOperationsFeedback.js';

// Each operation's box holds what was typed into it (toolDraftShape.js); one
// that holds anything else comes back empty.
const normalizeOperationResponses = draftNormalizer(s.map(s.text({ or: '' })));

const inputStyle = {
  width: '100%',
  padding: 10,
  border: '1px solid var(--mm-tint-border)',
  borderRadius: 8,
  boxSizing: 'border-box',
  fontSize: 'calc(17 * var(--mm-px))',
};

const actionStyle = {
  marginTop: 14,
  padding: '10px 16px',
  border: 0,
  borderRadius: 8,
  background: '#1a73e8',
  color: '#fff',
  fontWeight: 800,
  cursor: 'pointer',
};

const OPERATION_META = Object.freeze({
  sum: { title: '(f + g)(x)', prompt: 'Add f(x) and g(x), then simplify.' },
  difference: { title: '(f − g)(x)', prompt: 'Subtract g(x) from f(x), then simplify.' },
  product: { title: '(fg)(x)', prompt: 'Multiply f(x) and g(x), then simplify.' },
  quotient: { title: '(f / g)(x)', prompt: 'Divide f(x) by g(x), simplify, and preserve denominator restrictions.' },
  composition: { title: 'Composition', prompt: 'Substitute the inner function into the outer function and simplify.' },
});

export default function FunctionOperationsLab({ questionData = {}, onAction }) {
  // The same operation list and composition order the shared grader marks.
  const operations = useMemo(() => normalizeFunctionOperations(questionData.operations), [questionData.operations]);
  const composeOrder = normalizeComposeOrder(questionData.composeOrder);
  const answers = useMemo(() => deriveFunctionOperations({
    f: questionData.f,
    g: questionData.g,
    operations,
    composeOrder,
    restrictions: questionData.restrictions,
  }), [questionData.f, questionData.g, questionData.restrictions, operations, composeOrder]);
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);
  // The student's answers, and the reason this file changed: they used to be
  // plain component state, so walking to the next question and back handed the
  // student four empty boxes they had already filled in.
  const [responses, setResponses] = usePersistentToolState('responses', () => Object.fromEntries(operations.map((operation) => [operation, ''])), { normalize: normalizeOperationResponses });
  const [restrictionResponse, setRestrictionResponse] = usePersistentToolState('restrictionResponse', '');

  // Universal Undo over every answer box (TOOL-2, useFieldUndoHistory.js); an
  // Undo clears the verdict as an edit does.
  useFieldUndoHistory({
    questionData,
    fields: { responses: [responses, setResponses], restrictionResponse: [restrictionResponse, setRestrictionResponse] },
    onRestore: () => clearFeedback?.(),
  });

  const setResponse = (operation, value) => {
    clearFeedback?.();
    setResponses((current) => ({ ...current, [operation]: value }));
  };

  // The verdict comes from the shared grader the server runs; this view only
  // shows it. The same work is reported live so a deadline can finalize it.
  const work = { responses, restrictions: restrictionResponse };
  useReportToolWork(work);

  const check = () => {
    const result = gradeToolCheck(functionOperationsGrader, questionData, work);
    submit(
      { isCorrect: result.isCorrect, score: result.score },
      work,
      { mode: 'functionOperations', composeOrder, parts: result.parts },
    );
  };

  const compositionLabel = composeOrder === 'gOfF' ? '(g ∘ f)(x)' : '(f ∘ g)(x)';

  return (
    <ToolShell
      title="Function Operations Workbench"
      subtitle="Combine functions while keeping each operation and domain restriction visible."
      badge="Algebra II · Function Operations"
    >
      <TaskCard
        question={questionData}
        task="Complete each requested operation. Simplify the result without losing restrictions from an original denominator."
        steps={[
          'Keep f(x) and g(x) separate until the operation is clear.',
          'For a quotient, simplify the expression but keep values excluded by the original denominator.',
          'For composition, substitute the entire inner function before simplifying.',
        ]}
      />

      <Panel title="Functions">
        <div style={{ display: 'grid', gap: 8, fontSize: 'calc(20 * var(--mm-px))', fontWeight: 800 }}>
          <MathDisplay value={`f(x)=${answers.f.expression}`} />
          <MathDisplay value={`g(x)=${answers.g.expression}`} />
        </div>
      </Panel>

      {/* Four cards sit two by two: three in a row left the fourth alone beside a blank. */}
      <ToolGrid min={operations.length === 4 ? 400 : 300}>
        {operations.map((operation) => {
          const meta = OPERATION_META[operation];
          const title = operation === 'composition' ? compositionLabel : meta.title;
          return (
            <Panel key={operation} title={title}>
              <p style={{ marginTop: 0 }}>{meta.prompt}</p>
              <label style={{ display: 'block', fontWeight: 700 }}>
                Simplified expression
                <MathInput
                  value={responses[operation] || ''}
                  onChange={(value) => setResponse(operation, value)}
                  toolProfile="expression"
                  maxWidth={540}
                  placeholder="In terms of x"
                  ariaLabel={`${title} simplified expression`}
                />
              </label>
              {operation === 'quotient' ? (
                <label style={{ display: 'block', fontWeight: 700, marginTop: 12 }}>
                  Excluded x-value(s)
                  <input
                    value={restrictionResponse}
                    onChange={(event) => {
                      clearFeedback?.();
                      setRestrictionResponse(event.target.value);
                    }}
                    style={{ ...inputStyle, marginTop: 6 }}
                    placeholder="Example: 2, -5"
                    aria-label="Excluded denominator values"
                  />
                  <span style={{ display: 'block', marginTop: 5, color: 'var(--mm-text-muted)', fontWeight: 500, fontSize: 'calc(13 * var(--mm-px))' }}>
                    Enter all values excluded by the original denominator, separated by commas. Leave blank only when there are none.
                  </span>
                </label>
              ) : null}
            </Panel>
          );
        })}
      </ToolGrid>

      <Panel title="Check your work">
        <button data-mm-enter-action="submit" type="button" onClick={check} style={actionStyle}><SubmitText>Check all operations</SubmitText></button>
        {feedback ? (
          <div style={{ marginTop: 12 }}>
            <ResultPill ok={feedback.isCorrect}>
              {functionOperationsFeedbackText({ isCorrect: feedback.isCorrect, parts: feedback.metadata?.parts })}
            </ResultPill>
          </div>
        ) : null}
        <HintPanel
          hints={[
            'For addition and subtraction, combine like terms only after distributing any subtraction sign.',
            'For a quotient, a factor may cancel from the expression but its zero is still excluded from the original function domain.',
            `For ${compositionLabel}, replace every x in the outer function with the complete inner function.`,
          ]}
          onHintUsed={() => onAction?.('HINT_USED')}
        />
      </Panel>
    </ToolShell>
  );
}
