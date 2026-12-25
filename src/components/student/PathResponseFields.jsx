import React, { Suspense, lazy, useCallback, useEffect, useId, useRef, useState } from 'react';
import MathText from '../common/MathText.jsx';
import MathInput from '../../MathInput.jsx';
import TypedEntryNotice from '../common/TypedEntryNotice.jsx';
import { pathEntryProblem, pathResponseComplete } from '../../platform/path/pathResponseEntry.js';
import { ChoiceMark, useChoiceGroup } from '../../platform/interaction/choiceGroup.js';
import { normalizeInteractionInputProfile, toolProfileForInputProfile } from '../../platform/interaction/interactionContract.js';
import { withFollowThroughLabels } from '../../../functions/shared/followThroughNames.mjs';
import { useFollowThroughRules } from '../../platform/interaction/useFollowThroughRules.js';
import { useAnswerFormRules } from '../../platform/interaction/useAnswerFormRules.js';
import { checkpointOf, checkpointWorkKey } from '../../platform/supports/showTheStep/checkpointShape.js';

// SHOW THE STEP (SP-4b; docs/platform/SHOWING_THE_PROCESS.md section 5). A
// field with a `checkpoint` asks for one step in a tool before its box opens,
// as on the assignment's own runner: the same step and engine, and the same
// line beside the answer (`<id>::step` among the values), so the response the
// server stores carries it. No grader reads it. The Path says right or wrong,
// so "Check my step" says what is off, and after two refusals "Answer without
// this step" opens the box. See every part at once (`stepsOptional`) opens it
// at once. Loaded only for a field that has a step, from the engine's module
// (the step and the Step Algebra workspace it hands in).
const StepForPart = lazy(() => import('../../QuestionEngine.jsx').then((module) => ({ default: module.ShowTheStepForField })));
const NO_STEPS = Object.freeze({});

// The generic secure Path response.
//
// A Path question that does not need a full MathMaster tool still has to be a
// mathematical interaction rather than a database form. What was here before
// was one `<input type="text">` per response field, which is why 425 of the 515
// starter questions ended with the sentence "Type A, B, C, or D." — the bank
// was writing multiple choice into the prompt because the renderer had no way
// to show choices.
//
// So this file renders by INPUT PROFILE, and the profile is part of the
// question's public payload:
//
//   choice        real selectable cards, one per option, with the option text
//                 rendered as mathematics
//   text          short words, where words are genuinely the answer, in a
//                 plain box where Enter checks the answer
//   everything    the platform's own math editor, with the keypad the question
//     else        needs — ∞ ∪ [ ] for an interval, < ≤ > ≥ for an inequality
//
// EVERY MATHEMATICAL ANSWER IS TYPED IN A MATH EDITOR. It used to be a plain
// text box with a strip of characters to paste in, which meant a student
// writing three quarters saw `3/4` — a side slash, on a mathematics platform —
// and `x^2` stayed `x^2`. Every MathMaster tool already used MathInput; the
// Path's generic answers were the one place that did not, and so the one place
// mathematics did not look like mathematics.
//
// That changes what is submitted, from plain text to LaTeX. See
// tests/browser/answerRoundTrip.mjs, which types every seed answer key into a
// real editor and grades what comes back with the real server grader — the
// evidence the graders accept it rather than the assumption.
//
// Nothing here decides correctness. Every profile collects a value and hands it
// up; the verdict comes back from the server. And nothing here simplifies,
// rearranges or completes what a student typed: the keypad inserts a symbol the
// student chose, which is a keyboard, not a solver.

const FIELD_BASE = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '11px 13px',
  border: '2px solid var(--mm-border)',
  borderRadius: 9,
  fontSize: 'calc(18 * var(--mm-px))',
  lineHeight: 1.35,
  background: 'var(--mm-surface)',
  color: 'var(--mm-text-strong)',
};

const LABEL = {
  display: 'block',
  fontSize: 'calc(13 * var(--mm-px))',
  fontWeight: 800,
  color: 'var(--mm-text)',
  marginBottom: 5,
};

const HINT = {
  display: 'block',
  fontSize: 'calc(12 * var(--mm-px))',
  color: 'var(--mm-text-muted)',
  marginTop: 5,
  lineHeight: 1.5,
};

const normalizeProfile = (profile) => normalizeInteractionInputProfile(profile) || 'text';

const DEFAULT_HINT = {
  interval: 'Write your answer in interval notation, for example [-3, 5).',
  inequality: 'Write your answer as an inequality, for example x ≥ 4.',
  orderedPair: 'Write your answer as an ordered pair, for example (2, -5).',
  expression: 'Write an expression. You do not need to simplify further than the question asks.',
  equation: 'Write a full equation.',
};

// A radio group (choiceGroup.js, the one every tool uses): one tab stop, the
// arrow keys move AND choose, Home and End go to the ends, and the chosen card
// carries a ✓ besides its colour. Each card used to be a tab stop with no arrow
// keys. Choosing is never answering: no key here checks the answer.
// A choice marked wrong carries a ✗: the ✓ of a chosen card stayed beside the
// words "Not quite", and read as "right" (polish walk, row 498).
function ChoiceGroup({ field, choices, value, onChange, disabled, wasRight = null }) {
  const legendId = useId();
  const optionProps = useChoiceGroup({
    ids: choices.map((choice) => String(choice.id)),
    value,
    // Back to the choice as it was given (an id may be a number).
    onSelect: (id, index) => onChange(choices[index].id),
    disabled,
  });
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      <legend id={legendId} style={{ ...LABEL, padding: 0 }}><MathText>{field.label || 'Choose one'}</MathText></legend>
      {/* Named by the legend, which is read as mathematics: the raw label of a
          question with a formula in it is `$…$`. */}
      <div role="radiogroup" aria-labelledby={legendId} aria-invalid={wasRight === false || undefined} style={{ display: 'grid', gap: 9 }}>
        {choices.map((choice, index) => {
          const selected = String(value ?? '') === String(choice.id);
          const wrong = selected && wasRight === false;
          return (
            <button
              key={choice.id}
              type="button"
              {...optionProps(index)}
              disabled={disabled}
              onClick={() => onChange(choice.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                width: '100%',
                minHeight: 52,
                padding: '11px 14px',
                textAlign: 'left',
                border: `2px solid ${wrong ? 'var(--mm-error-text)' : selected ? '#1a73e8' : 'var(--mm-border)'}`,
                borderRadius: 11,
                background: selected ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
                color: 'var(--mm-text-strong)',
                font: 'inherit',
                fontSize: 'calc(16 * var(--mm-px))',
                cursor: disabled ? 'not-allowed' : 'pointer',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  flex: '0 0 auto',
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  border: `2px solid ${selected ? '#1a73e8' : 'var(--mm-border)'}`,
                  background: selected ? '#1a73e8' : 'var(--mm-surface)',
                  // White only on the blue of a chosen one: on a choice not chosen
                  // yet it was white on white, and the letter was lost (WCAG 1.4.3).
                  color: selected ? '#fff' : 'var(--mm-text-strong)',
                  fontWeight: 900,
                  fontSize: 'calc(13 * var(--mm-px))',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {String.fromCharCode(65 + index)}
              </span>
              {wrong
                ? <span aria-hidden="true" data-choice-mark="wrong" style={{ flex: '0 0 auto', marginRight: 6, fontWeight: 900, color: 'var(--mm-error-text)' }}>✗</span>
                : <ChoiceMark selected={selected} />}
              <MathText style={{ flex: 1, minWidth: 0 }}>{choice.label}</MathText>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Words are genuinely the answer: a plain box, and Enter checks it. */
function WordField({ field, value, onChange, onSubmit, disabled, autoFocus }) {
  const inputRef = useRef(null);
  const hint = field.responseHint || null;

  useEffect(() => {
    if (!autoFocus || !inputRef.current) return;
    try {
      inputRef.current.focus({ preventScroll: true });
    } catch {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  return (
    <div>
      <label style={LABEL} htmlFor={`path-field-${field.id}`}>
        <MathText>{field.label || 'Answer'}</MathText>{field.unit ? ` (${field.unit})` : ''}
      </label>
      <input
        id={`path-field-${field.id}`}
        ref={inputRef}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        disabled={disabled}
        placeholder={field.placeholder || ''}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            onSubmit?.();
          }
        }}
        style={FIELD_BASE}
      />
      {hint && <MathText style={HINT}>{hint}</MathText>}
      <TypedEntryNotice message={disabled ? '' : pathEntryProblem(field, value)} entry={value ?? ''} />
    </div>
  );
}

/**
 * A mathematical answer, in the platform's own math editor.
 *
 * WHAT THIS REPLACED. A plain `<input type="text">` with a strip of characters
 * to paste into it. A student writing three quarters saw `3/4` — a side slash,
 * in a sentence, on a mathematics platform — and `x^2` stayed `x^2`. Every
 * MathMaster tool already uses MathInput; only the Path's generic answers did
 * not, so the Path was the one place where mathematics did not look like
 * mathematics.
 *
 * IT CHANGES WHAT IS SUBMITTED, from plain text to LaTeX, and that is the risk.
 * tests/browser/answerRoundTrip.mjs types all 351 seed answer keys into a real
 * editor and grades what comes back with the real server grader — the evidence
 * that the graders accept it, rather than the assumption.
 *
 * Enter checks here because this renderer has one unambiguous primary action.
 * Multi-step algebra editors do not pass an onSubmit prop to MathInput.
 */
function MathField({ field, profile, value, onChange, onSubmit, disabled, autoFocus }) {
  const hint = field.responseHint || DEFAULT_HINT[profile] || null;
  return (
    <div>
      <label style={LABEL}>
        <MathText>{field.label || 'Answer'}</MathText>{field.unit ? ` (${field.unit})` : ''}
      </label>
      <MathInput
        value={value ?? ''}
        onChange={onChange}
        toolProfile={toolProfileForInputProfile(profile)}
        answerFormat={field.answerFormat || field.inputContract?.format || field.notation || field.inputMode || (profile === 'orderedPair' ? 'orderedPair' : profile)}
        requiredSymbols={field.requiredSymbols || field.inputContract?.requiredSymbols || []}
        placeholder={field.placeholder || ''}
        ariaLabel={field.label || 'Answer'}
        focusSignal={autoFocus ? 1 : 0}
        onSubmit={disabled ? null : onSubmit}
        showToolsInitially
        maxWidth={640}
        inputStatus={disabled ? 'neutral' : 'neutral'}
      />
      {hint && <MathText style={HINT}>{hint}</MathText>}
      <TypedEntryNotice message={disabled ? '' : pathEntryProblem(field, value)} entry={value ?? ''} />
    </div>
  );
}

/**
 * @param fields          sanitized responseFields from the server
 * @param questionChoices question-level choices (a single-choice question)
 * @param values          { [fieldId]: string }
 * @param onChangeField   (fieldId, value) => void
 * @param onSubmit        the primary Check action, for Enter
 */
export const PathResponseFields = ({
  fields = [],
  questionChoices = [],
  values = {},
  onChangeField,
  onSubmit,
  disabled = false,
  // A finished question draws no step: there is nothing left to answer.
  stepsClosed = false,
  stepsOptional = false,
  draftKey = null,
  // The verdict on what stands in a field now: true, false, or null when it has not been checked.
  wasRight = () => null,
  // Told whether every field's step lets its box open (true with no step).
  onStepsOpenChange = null,
}) => {
  // SP-3: a field that builds on an earlier one shows the student's own value
  // in its label, read by the follow-through rules, loaded only for such an
  // item; the server grades it, keyed as the label says.
  const followThrough = useFollowThroughRules(fields);
  // The form a box asks for (answerForm, Q51/Q52), loaded only when such a box
  // is on screen; until it is in, those boxes hold their entry (useAnswerFormRules.js).
  useAnswerFormRules(fields);
  const resolved = withFollowThroughLabels(fields.length ? fields : [{ id: 'answer', label: 'Answer', inputProfile: 'text' }], values || {}, {
    value: followThrough.rules?.followThroughValue,
  });
  const [stepStatus, setStepStatus] = useState(NO_STEPS);
  const stepOf = (field) => (stepsClosed ? null : checkpointOf(field));
  const stepIsOpen = (field) => stepsOptional || !stepOf(field) || stepStatus[field.id]?.open === true;
  const reportStep = useCallback((id, status) => setStepStatus((current) => (
    current[id]?.open === status.open && current[id]?.done === status.done ? current
      // Settled as the box opens: an open box never asks for the cursor later.
      : { ...current, [id]: current[id]?.open && status.open ? { ...status, takesCursor: current[id].takesCursor } : status }
  )), []);
  const allOpen = resolved.every(stepIsOpen);
  const onStepsOpenChangeRef = useRef(onStepsOpenChange);
  onStepsOpenChangeRef.current = onStepsOpenChange;
  useEffect(() => { onStepsOpenChangeRef.current?.(allOpen); }, [allOpen]);
  // One field's box, drawn by its input profile.
  const fieldBox = (field, index) => {
    const profile = normalizeProfile(field.inputProfile);
    const choices = field.choices?.length ? field.choices : questionChoices;
    if (profile === 'choice' && choices.length) {
      return (
        <ChoiceGroup
          key={field.id}
          field={field}
          choices={choices}
          value={values[field.id]}
          onChange={(next) => onChangeField(field.id, next)}
          disabled={disabled}
          wasRight={wasRight(field.id)}
        />
      );
    }
    if (profile === 'text') {
      return (
        <WordField
          key={field.id}
          field={field}
          value={values[field.id]}
          onChange={(next) => onChangeField(field.id, next)}
          onSubmit={onSubmit}
          disabled={disabled}
          autoFocus={index === 0 && stepStatus[field.id]?.takesCursor !== false}
        />
      );
    }
    return (
      <MathField
        key={field.id}
        field={field}
        profile={profile}
        value={values[field.id]}
        onChange={(next) => onChangeField(field.id, next)}
        onSubmit={onSubmit}
        disabled={disabled}
        autoFocus={index === 0 && stepStatus[field.id]?.takesCursor !== false}
      />
    );
  };
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {resolved.map((field, index) => {
        const step = stepOf(field);
        const box = stepIsOpen(field) ? fieldBox(field, index) : null;
        if (!step) return box;
        const stepKey = checkpointWorkKey(field.id);
        return (
          <div key={field.id} style={{ display: 'grid', gap: 12, minWidth: 0 }}>
            <Suspense fallback={<p role="status" style={{ margin: 0, color: 'var(--mm-text-muted)' }}>Loading the step…</p>}>
              <StepForPart
                checkpoint={field.checkpoint}
                value={String(values?.[stepKey] ?? '')}
                onChange={(line) => onChangeField(stepKey, line)}
                onStatus={(status) => reportStep(field.id, status)}
                optional={stepsOptional}
                disabled={disabled}
                draftKey={draftKey ? `${draftKey}:step-${field.id}` : null}
                partLabel={field.label || 'Answer'}
              />
            </Suspense>
            {box}
          </div>
        );
      })}
    </div>
  );
};

/** Does any field ask for a step? (The Path waits for it before Check.) */
export const pathFieldsHaveSteps = (fields = []) => (Array.isArray(fields) ? fields : []).some((field) => checkpointOf(field) !== null);

export { pathEntryProblem, pathResponseComplete };

export { normalizeProfile as normalizePathInputProfile };

export default PathResponseFields;
