import React, { useMemo } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import ToolShell, { AttemptOutcome, HintPanel, Panel, ResultPill, TaskCard } from '../shared/ToolShell';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import { SubmitText, SubmitButton } from '../shared/ToolRuntimeContext';
import { spokenMathValue } from '../shared/spokenMathValue.js';
import MathText from '../../components/common/MathText.jsx';
import radicalWorkshopGrader, {
  radicalWorkshopFixList,
  radicalWorkshopWork,
} from '../../../functions/shared/serverGrading/tools/radicalWorkshop.mjs';
import { readRadicalWorkshopQuestion } from '../../../functions/shared/toolMath/radicalWorkshop/radicalWorkshopModel.mjs';
import {
  hasWholeExponents,
  monomialLatex,
  readMonomial,
  readWholeNumber,
  rootLatex,
  rootWord,
} from '../../../functions/shared/toolMath/radicalWorkshop/radicalMath.mjs';

/*
 * RADICAL WORKSHOP — Algebra II, radicals and rational exponents (A2.7G).
 * docs/platform/RADICAL_EXPRESSIONS_TOOL.md.
 *
 *   simplify    factor the radicand into a perfect nth power × a leftover,
 *               then write outside ⁿ√inside
 *   toExponent  rewrite a radical with a rational exponent: the power and the
 *               index in their own slots
 *   toRadical   rewrite a rational exponent as a radical, choosing where the
 *               power goes
 *
 * Every slot is a labelled text box (keyboard, screen reader and phone alike:
 * nothing to drag). Every verdict and every message is the shared grader's
 * (functions/shared/serverGrading/tools/radicalWorkshop.mjs), the same function
 * the server records; this view only shows it.
 */

// Every slot is the text the student typed (toolDraftShape.js): a value that
// is not text comes back as an empty slot.
const normalizeSlot = draftNormalizer(s.cell({ or: '' }));
// '' is a value too: no layout chosen yet, which a repaired value comes back as.
const normalizePlacement = draftNormalizer(s.oneOf(['', 'inside', 'outside'], { or: '' }));

const SHELL = {
  simplify: { title: 'Radical Workshop', subtitle: 'Simplify a radical: take out every perfect power.', badge: 'Radicals' },
  toExponent: { title: 'Radical Workshop', subtitle: 'Rewrite a radical with a rational exponent.', badge: 'Algebra II · Rational exponents' },
  toRadical: { title: 'Radical Workshop', subtitle: 'Rewrite a rational exponent as a radical.', badge: 'Algebra II · Rational exponents' },
};

const slotStyle = {
  minWidth: 0,
  width: '7.5em',
  minHeight: 44,
  padding: '8px 10px',
  border: '1px solid var(--mm-tint-border)',
  borderRadius: 8,
  boxSizing: 'border-box',
  fontSize: 'calc(17 * var(--mm-px))',
  background: 'var(--mm-surface)',
  color: 'var(--mm-text)',
};
const smallSlotStyle = { ...slotStyle, width: '3.2em', padding: '8px 4px', textAlign: 'center' };
const rowStyle = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, rowGap: 10 };
const symbolStyle = { fontSize: 'calc(24 * var(--mm-px))', fontWeight: 700, lineHeight: 1 };
const noteStyle = { margin: '8px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.45 };
const primaryStyle = (enabled) => ({
  minHeight: 44,
  padding: '10px 16px',
  border: 0,
  borderRadius: 8,
  background: enabled ? 'var(--mm-primary)' : 'var(--mm-surface-control)',
  color: enabled ? 'var(--mm-on-primary)' : 'var(--mm-text-muted)',
  fontWeight: 800,
  cursor: enabled ? 'pointer' : 'not-allowed',
});
const layoutStyle = (chosen) => ({
  minHeight: 44,
  padding: '8px 12px',
  borderRadius: 8,
  border: chosen ? '2px solid var(--mm-primary)' : '1px solid var(--mm-tint-border)',
  background: chosen ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)',
  color: 'var(--mm-text)',
  fontWeight: 700,
  cursor: 'pointer',
});

/** One labelled slot. Its name is what a screen reader and a voice-control student use. */
function Slot({ label, value, onChange, small = false, hint = null }) {
  return (
    <input
      type="text"
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      aria-label={label}
      title={hint || label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      style={small ? smallSlotStyle : slotStyle}
    />
  );
}

/**
 * A radical sign drawn around its slot: a hook that stretches to the slot's
 * height, a bar over the radicand, and the index (if any) in the notch. Drawn,
 * not typed: a √ glyph does not grow with a 44-px box.
 */
function RootSign({ index, children, indexSlot = null }) {
  const shownIndex = indexSlot || (Number(index) === 2 ? null : (
    <span aria-hidden="true" style={{ fontSize: 'calc(14 * var(--mm-px))', fontWeight: 800, alignSelf: 'flex-start', marginRight: -6 }}>{index}</span>
  ));
  return (
    <span style={{ display: 'inline-flex', alignItems: 'stretch' }}>
      {shownIndex ? <span style={{ display: 'inline-flex', alignItems: 'flex-start', marginRight: 2 }}>{shownIndex}</span> : null}
      {/* The hook takes the radicand's height: positioned in a box the row stretches, so its own viewBox never sizes the row. */}
      <span aria-hidden="true" style={{ position: 'relative', width: 18, flex: '0 0 18px' }}>
        <svg focusable="false" viewBox="0 0 20 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', color: 'var(--mm-text)', overflow: 'visible' }}>
          <path d="M1 62 L6 56 L12 98 L20 0" fill="none" stroke="currentColor" strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, borderTop: '2.2px solid var(--mm-text)', padding: '6px 4px 2px' }}>{children}</span>
    </span>
  );
}

/*
 * NOTHING THAT IS NOT AN ANSWER COSTS A TRY. A slot the workshop cannot read
 * keeps Check off and says why before anything is counted. It describes only
 * what was typed, so it is shown on an exit ticket too.
 */
const slotProblem = (fields) => {
  for (const field of fields) {
    const raw = String(field.value ?? '').trim();
    if (!raw) continue;
    const read = field.whole ? readWholeNumber(raw) : readMonomial(raw);
    if (read.ok && (field.whole || hasWholeExponents(read.value))) continue;
    if (field.whole) return `${field.label}: write a whole number. No try has been used.`;
    if (read.reason === 'decimal') return `${field.label}: write an exact value, not a decimal. No try has been used.`;
    return `${field.label}: the workshop cannot read this yet. Write it like 6x^2 or 3|y|, with whole-number exponents. No try has been used.`;
  }
  return null;
};

/** What the student's two slots say, drawn as mathematics, once both read. */
const readLatex = (text) => {
  const read = readMonomial(text);
  return read.ok && hasWholeExponents(read.value) ? monomialLatex(read.value) : null;
};
const simplifiedPreview = (index, outsideText, insideText) => {
  const outside = readLatex(outsideText);
  const inside = readLatex(insideText);
  if (outside === null || inside === null) return null;
  if (inside === '1') return outside;
  const lead = { 1: '', '-1': '-' }[outside] ?? outside;
  return `${lead}${rootLatex(index, inside)}`;
};

function CheckRow({ label, onCheck, enabled, feedback, fixList, blocker }) {
  const lines = feedback && !feedback.isCorrect ? fixList : [];
  const verdict = feedback ? (feedback.isCorrect ? 'Correct' : 'Not yet — see what to fix') : null;
  return (
    <div style={{ marginTop: 16 }}>
      <div style={rowStyle}>
        <SubmitButton data-primary-answer-action="true" data-mm-enter-action="submit" type="button" onClick={onCheck} disabled={!enabled} style={primaryStyle(enabled)}>
          <SubmitText>{label}</SubmitText>
        </SubmitButton>
        {feedback ? <ResultPill ok={feedback.isCorrect} stageCheck>{verdict}</ResultPill> : null}
      </div>
      {blocker ? <p role="status" data-radical-format-message="" style={{ margin: '10px 0 0', color: 'var(--mm-text)', lineHeight: 1.5 }}>{blocker}</p> : null}
      {lines.length ? (
        <ul data-radical-fix-list="" style={{ margin: '10px 0 0', paddingLeft: 20, color: 'var(--mm-text)', lineHeight: 1.55 }}>
          {lines.map((line) => <li key={line.partId} data-radical-fix={line.key}><MathText>{line.text}</MathText></li>)}
        </ul>
      ) : null}
      {feedback ? <AttemptOutcome showDetail={false} verdict={verdict} coaching={lines.map((line) => line.text).join(' ') || null} /> : null}
    </div>
  );
}

function useWorkshopCheck({ questionData, onAction, mode, state, fields }) {
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);
  useFieldUndoHistory({ questionData, fields, label: 'Undo your last change to the radical', onRestore: clearFeedback });
  const work = useMemo(() => radicalWorkshopWork(mode, state), [mode, state]);
  useReportToolWork(work);
  const check = () => {
    const result = gradeToolCheck(radicalWorkshopGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode, parts: result.parts });
  };
  // Read from the work that was checked; `feedback` is null wherever outcomes
  // are withheld, so an exit ticket shows no list.
  const fixList = useMemo(() => (feedback && !feedback.isCorrect ? radicalWorkshopFixList(questionData, feedback.response || {}) : []), [feedback, questionData]);
  return { feedback, check, clearFeedback, fixList };
}

const useSlot = (name) => usePersistentToolState(name, '', { normalize: normalizeSlot });

export default function RadicalWorkshop({ questionData = {}, onAction }) {
  const model = useMemo(() => readRadicalWorkshopQuestion(questionData), [questionData]);
  const shell = SHELL[model.mode] || SHELL.simplify;
  let body;
  if (model.errors.length) body = <p>This question's radical could not be read.</p>;
  else if (model.mode === 'toExponent') body = <ToExponent questionData={questionData} model={model} onAction={onAction} />;
  else if (model.mode === 'toRadical') body = <ToRadical questionData={questionData} model={model} onAction={onAction} />;
  else body = <Simplify questionData={questionData} model={model} onAction={onAction} />;
  return <ToolShell title={shell.title} subtitle={shell.subtitle} badge={shell.badge}>{body}</ToolShell>;
}

function Given({ title, latex }) {
  return (
    <Panel title={title}>
      <div data-radical-given="" aria-label={spokenMathValue(latex)} role="img" style={{ display: 'flex', justifyContent: 'center', fontSize: 'calc(24 * var(--mm-px))', padding: '4px 0' }}>
        <MathText>{`$${latex}$`}</MathText>
      </div>
    </Panel>
  );
}

/* --------------------------------------------------------------- simplify */

function Simplify({ questionData, model, onAction }) {
  const word = rootWord(model.index);
  const [perfect, setPerfect] = useSlot('perfect');
  const [leftover, setLeftover] = useSlot('leftover');
  const [outside, setOutside] = useSlot('outside');
  const [inside, setInside] = useSlot('inside');
  const state = useMemo(() => ({ perfect, leftover, outside, inside }), [perfect, leftover, outside, inside]);
  const { feedback, check, clearFeedback, fixList } = useWorkshopCheck({
    questionData, onAction, mode: 'simplify', state,
    fields: { perfect: [perfect, setPerfect], leftover: [leftover, setLeftover], outside: [outside, setOutside], inside: [inside, setInside] },
  });
  const edit = (setter) => (value) => { clearFeedback(); setter(value); };
  const labels = {
    perfect: `Largest perfect ${word} factor`,
    leftover: 'What is left over',
    outside: 'Outside the root',
    inside: 'Inside the root',
  };
  const blocker = slotProblem([
    ...(model.factorStep ? [{ value: perfect, label: labels.perfect }, { value: leftover, label: labels.leftover }] : []),
    { value: outside, label: labels.outside },
    { value: inside, label: labels.inside },
  ]);
  const filled = [outside, inside, ...(model.factorStep ? [perfect, leftover] : [])].every((value) => String(value).trim());
  const preview = simplifiedPreview(model.index, outside, inside);
  const radicandLatex = monomialLatex(model.radicand);
  // A whole-number radicand (Algebra I's √50) needs no word about variables,
  // exponents or absolute value.
  const hasVariable = /[a-z]/i.test(radicandLatex.replace(/\\[a-z]+/gi, ''));
  return (
    <>
      <TaskCard
        question={questionData}
        task={`Simplify the ${word} root.`}
        steps={[
          `Factor the radicand into the largest perfect ${word} and what is left over.`,
          `The ${word} root of the perfect ${word} comes out and multiplies anything already outside.`,
          `What is left over stays inside. Nothing inside may still hold a perfect ${word}.`,
          ...(hasVariable && model.index % 2 === 0 && !model.assumePositive ? ['An even root is never negative: write an odd power of a variable that comes out in absolute value bars, like |x|.'] : []),
        ]}
      />
      <Given title="The radical" latex={model.givenLatex} />
      {model.factorStep ? (
        <Panel title={`Step 1 · Factor the radicand`}>
          <div style={rowStyle} role="group" aria-label={`Factor ${spokenMathValue(radicandLatex)}`}>
            <MathText>{`$${radicandLatex} =$`}</MathText>
            <Slot label={labels.perfect} value={perfect} onChange={edit(setPerfect)} />
            <span aria-hidden="true" style={symbolStyle}>·</span>
            <Slot label={labels.leftover} value={leftover} onChange={edit(setLeftover)} />
          </div>
          <p style={noteStyle}>{`First box: the largest perfect ${word} that divides the radicand. Second box: the rest.`}</p>
        </Panel>
      ) : null}
      <Panel title={model.factorStep ? 'Step 2 · Take the root' : 'Simplify'}>
        <div style={rowStyle} role="group" aria-label={`The simplified ${word} root`}>
          <MathText>{`$${model.givenLatex} =$`}</MathText>
          <Slot label={labels.outside} value={outside} onChange={edit(setOutside)} />
          <RootSign index={model.index}>
            <Slot label={labels.inside} value={inside} onChange={edit(setInside)} />
          </RootSign>
        </div>
        <p style={noteStyle}>{`Type 1 inside if nothing is left under the root.${hasVariable ? ' Write an exponent with ^ (x^3) and absolute value with bars (|y|).' : ''}`}</p>
        {preview ? <p aria-live="off" style={{ ...noteStyle, color: 'var(--mm-text)' }}>Your answer reads: <MathText>{`$${preview}$`}</MathText></p> : null}
      </Panel>
      <CheckRow label="Check the radical" onCheck={check} enabled={filled && !blocker} feedback={feedback} fixList={fixList} blocker={blocker} />
      <HintPanel
        hints={[
          `List the perfect ${word}s: ${model.index === 3 ? '8, 27, 64, 125' : '4, 9, 16, 25, 36, 49'}, … Which is the largest that divides the number?`,
          ...(hasVariable ? [`For a variable, the largest perfect ${word} has the largest exponent that is a multiple of ${model.index}.`] : []),
          'Check by multiplying back: what is outside, raised to the index, times what is inside, gives the radicand.',
        ]}
        onHintUsed={() => onAction?.('HINT_USED')}
      />
    </>
  );
}

/* ------------------------------------------------------------- toExponent */

function ExponentSlots({ numerator, denominator, onNumerator, onDenominator }) {
  return (
    <span role="group" aria-label="Rational exponent" style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 2, alignSelf: 'flex-start' }}>
      <Slot small label="Exponent numerator" value={numerator} onChange={onNumerator} />
      <span aria-hidden="true" style={{ width: '100%', borderTop: '2px solid var(--mm-text)' }} />
      <Slot small label="Exponent denominator" value={denominator} onChange={onDenominator} />
    </span>
  );
}

function ToExponent({ questionData, model, onAction }) {
  const [coefficient, setCoefficient] = useSlot('coefficient');
  const [base, setBase] = useSlot('base');
  const [numerator, setNumerator] = useSlot('numerator');
  const [denominator, setDenominator] = useSlot('denominator');
  const state = useMemo(() => ({ coefficient, base, numerator, denominator }), [coefficient, base, numerator, denominator]);
  const { feedback, check, clearFeedback, fixList } = useWorkshopCheck({
    questionData, onAction, mode: 'toExponent', state,
    fields: { coefficient: [coefficient, setCoefficient], base: [base, setBase], numerator: [numerator, setNumerator], denominator: [denominator, setDenominator] },
  });
  const edit = (setter) => (value) => { clearFeedback(); setter(value); };
  const askCoefficient = model.coefficient !== 1;
  const blocker = slotProblem([
    ...(askCoefficient ? [{ value: coefficient, label: 'Coefficient' }] : []),
    { value: base, label: 'Base' },
    { value: numerator, label: 'Exponent numerator', whole: true },
    { value: denominator, label: 'Exponent denominator', whole: true },
  ]);
  const filled = [base, numerator, denominator, ...(askCoefficient ? [coefficient] : [])].every((value) => String(value).trim());
  return (
    <>
      <TaskCard
        question={questionData}
        task="Write the radical with a rational exponent."
        steps={['Find the base: what is under the root.', 'The exponent is a fraction: the power over the index.', 'Write the fraction in lowest terms.']}
      />
      <Given title="The radical" latex={model.givenLatex} />
      <Panel title="Rational exponent form">
        <div style={rowStyle} role="group" aria-label="The rational exponent form">
          <MathText>{`$${model.givenLatex} =$`}</MathText>
          {askCoefficient ? <Slot small label="Coefficient" value={coefficient} onChange={edit(setCoefficient)} /> : null}
          <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 4 }}>
            <Slot small label="Base" value={base} onChange={edit(setBase)} />
            <ExponentSlots numerator={numerator} denominator={denominator} onNumerator={edit(setNumerator)} onDenominator={edit(setDenominator)} />
          </span>
        </div>
        <p style={noteStyle}>The exponent is written as a fraction: one whole number on top, one below.</p>
      </Panel>
      <CheckRow label="Check the exponent form" onCheck={check} enabled={filled && !blocker} feedback={feedback} fixList={fixList} blocker={blocker} />
      <HintPanel
        hints={[
          'A square root is the same as the exponent one half: the root undoes squaring.',
          'Raising to a power and taking a root can be done in either order; both go into one fraction.',
          'Which number tells you which root it is? That number goes on the bottom.',
        ]}
        onHintUsed={() => onAction?.('HINT_USED')}
      />
    </>
  );
}

/* -------------------------------------------------------------- toRadical */

function ToRadical({ questionData, model, onAction }) {
  const [coefficient, setCoefficient] = useSlot('coefficient');
  const [index, setIndex] = useSlot('index');
  const [base, setBase] = useSlot('base');
  const [power, setPower] = useSlot('power');
  const [placement, setPlacement] = usePersistentToolState('placement', '', { normalize: normalizePlacement });
  const state = useMemo(() => ({ coefficient, index, base, power, placement }), [coefficient, index, base, power, placement]);
  const { feedback, check, clearFeedback, fixList } = useWorkshopCheck({
    questionData, onAction, mode: 'toRadical', state,
    fields: { coefficient: [coefficient, setCoefficient], index: [index, setIndex], base: [base, setBase], power: [power, setPower], placement: [placement, setPlacement] },
  });
  const edit = (setter) => (value) => { clearFeedback(); setter(value); };
  const askCoefficient = model.coefficient !== 1;
  const blocker = slotProblem([
    ...(askCoefficient ? [{ value: coefficient, label: 'Coefficient' }] : []),
    { value: index, label: 'Index of the root', whole: true },
    { value: base, label: 'Base' },
    { value: power, label: 'Power', whole: true },
  ]);
  const filled = Boolean(placement) && [index, base, ...(askCoefficient ? [coefficient] : [])].every((value) => String(value).trim());
  const indexSlot = <Slot small label="Index of the root" value={index} onChange={edit(setIndex)} />;
  const powerSlot = <Slot small label="Power" value={power} onChange={edit(setPower)} />;
  const baseSlot = <Slot small label="Base" value={base} onChange={edit(setBase)} />;
  // A power and an index sit raised, as they are written; the row keeps room for them (paddingTop).
  const sup = (child) => <span style={{ alignSelf: 'flex-start', position: 'relative', top: -18 }}>{child}</span>;
  return (
    <>
      <TaskCard
        question={questionData}
        task="Write the power as a radical."
        steps={['Choose where the power goes: under the root, or on the root.', 'The denominator of the exponent is the index of the root.', 'The numerator is the power.']}
      />
      <Given title="The power" latex={model.givenLatex} />
      <Panel title="Radical form">
        <div role="group" aria-label="Where the power goes" style={{ ...rowStyle, marginBottom: 12 }}>
          {[['inside', 'Power under the root'], ['outside', 'Power on the root']].map(([value, text]) => (
            <button key={value} type="button" aria-pressed={placement === value} onClick={() => { clearFeedback(); setPlacement(value); }} style={layoutStyle(placement === value)}>
              {text}
            </button>
          ))}
        </div>
        {placement ? (
          <div style={{ ...rowStyle, paddingTop: 18 }} role="group" aria-label="The radical form">
            <MathText>{`$${model.givenLatex} =$`}</MathText>
            {askCoefficient ? <Slot small label="Coefficient" value={coefficient} onChange={edit(setCoefficient)} /> : null}
            {placement === 'inside' ? (
              <RootSign indexSlot={sup(indexSlot)}>
                <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 4 }}>{baseSlot}{sup(powerSlot)}</span>
              </RootSign>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 4 }}>
                <span aria-hidden="true" style={symbolStyle}>(</span>
                <RootSign indexSlot={sup(indexSlot)}>{baseSlot}</RootSign>
                <span aria-hidden="true" style={symbolStyle}>)</span>
                {sup(powerSlot)}
              </span>
            )}
          </div>
        ) : <p style={noteStyle}>Choose a layout to write the radical.</p>}
        <p style={noteStyle}>The small box at the root is its index: 2 for a square root, 3 for a cube root. Leave the power empty for the first power.</p>
      </Panel>
      <CheckRow label="Check the radical form" onCheck={check} enabled={filled && !blocker} feedback={feedback} fixList={fixList} blocker={blocker} />
      <HintPanel
        hints={[
          'The exponent one half means a square root; one third means a cube root.',
          'In a fraction exponent, one number says which root and the other says which power.',
          'A number in front of the base is not part of the base unless parentheses say so.',
        ]}
        onHintUsed={() => onAction?.('HINT_USED')}
      />
    </>
  );
}
