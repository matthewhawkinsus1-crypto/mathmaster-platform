import React, { useMemo, useState } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import './RepresentationMatch.css';
import ToolShell, { Panel, ResultPill, ToolGrid, TaskCard, HintPanel, controlStep } from '../shared/ToolShell';
import { useMethodWithheld } from '../shared/ToolRuntimeContext';
import { ChoiceMark, useChoiceGroup } from '../../platform/interaction/choiceGroup.js';

// The row chosen in a table audit is a row index, or none yet
// (toolDraftShape.js).
const normalizeChosenRow = draftNormalizer(s.nullable(s.number({ integer: true, min: 0 })));

const CardSetStack = ({ children }) => (
  <div className="mathmaster-tool-card-set-stack" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 18 }}>{children}</div>
);
import CoordinatePlane from '../shared/CoordinatePlane';
import MathDisplay from '../../MathDisplay';
import { evaluateFunctionSpec } from '../shared/toolMath';
import useToolSubmission from '../shared/useToolSubmission';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import useReportToolWork from '../shared/useReportToolWork.js';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import representationMatchGrader from '../../../functions/shared/serverGrading/tools/representationMatch.mjs';
import {
  buildLinearConnectionCards,
  linearConnectionsCardKinds,
  linearConnectionsTask,
  linearGroupLabels,
  linearGroupNoun,
  LINEAR_EQUATION_KINDS,
  linearMismatchSetFor,
  linearPlacementsFromAssignments,
  mixedRepresentationCards,
  normalizeLinearAssignmentsDraft,
  REPRESENTATION_MATCH_MODES,
  representationById,
  representationMatchMode,
  representationMixedSet,
  representationSetsFor,
  representationTargetId,
  shuffleLinearConnectionCards,
  tableAuditFunction,
  tableAuditRows,
} from './representationMath';
import { DEFAULT_LINEAR_GRAPH_BOUNDS, LINEAR_KIND_LABELS, spokenLinearCard } from './linearCardLabels.js';
import { SubmitButton, SubmitText } from '../shared/ToolRuntimeContext';
import { linearMismatchFeedbackText } from './linearMismatchFeedback.js';

const inputStyle = { display: 'block', width: '100%', padding: 10, marginTop: 5, border: '1px solid var(--mm-tint-border)', borderRadius: 8 };
const buttonStyle = { padding: '11px 18px', background: '#1a73e8', color: '#fff', border: 0, borderRadius: 9, fontWeight: 800, cursor: 'pointer', minHeight: 44 };

// Internal set ids ("linear", "quadratic") were rendered straight into the
// prompt. Students get the family name in ordinary words instead.
const FAMILY_LABELS = { linear: 'linear', quadratic: 'quadratic', exponential: 'exponential' };
const familyLabel = (id) => FAMILY_LABELS[id] || String(id || '').replace(/[_-]+/g, ' ');

const finiteOr = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;

const graphMatchBoundsFor = (sets = [], authored = null) => {
  if (authored && Number.isFinite(Number(authored.xMin)) && Number.isFinite(Number(authored.xMax))
      && Number.isFinite(Number(authored.yMin)) && Number.isFinite(Number(authored.yMax))
      && Number(authored.xMax) > Number(authored.xMin) && Number(authored.yMax) > Number(authored.yMin)) {
    return {
      xMin: Number(authored.xMin), xMax: Number(authored.xMax),
      yMin: Number(authored.yMin), yMax: Number(authored.yMax),
    };
  }

  const centers = sets.map((item) => finiteOr(item?.graphSpec?.h, 0));
  const centerMin = centers.length ? Math.min(...centers) : 0;
  const centerMax = centers.length ? Math.max(...centers) : 0;
  const xMin = Math.floor(centerMin - 3);
  const xMax = Math.ceil(centerMax + 3);
  const values = [];
  sets.forEach((item) => {
    for (let step = 0; step <= 48; step += 1) {
      const x = xMin + ((xMax - xMin) * step) / 48;
      const y = evaluateFunctionSpec(item?.graphSpec || {}, x);
      if (Number.isFinite(y)) values.push(y);
    }
  });
  if (!values.length) return { xMin, xMax, yMin: -5, yMax: 9 };
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const span = Math.max(4, high - low);
  const margin = Math.max(1, span * 0.08);
  return { xMin, xMax, yMin: Math.floor(low - margin), yMax: Math.ceil(high + margin) };
};

const MODE_TASKS = {
  completeSet: 'Pick the equation, the table and the context that all describe the same relationship.',
  findMismatch: 'Two of these three cards describe the same relationship. Find the one that does not.',
  tableAudit: 'Exactly one row of this table breaks the rule. Find it.',
  graphMatch: 'Choose the graph that matches the given equation.',
  linearConnections: 'Group the cards that describe the same relationship together.',
};

const MODE_STEPS = {
  completeSet: ['Read the equation options and decide what rule each one states.', 'Check which table produces those same input-output pairs.', 'Pick the context that describes the same behaviour, then check.'],
  findMismatch: ['Pick a couple of input values.', 'Work out what each card predicts for those inputs.', 'The card that disagrees with the other two is the mismatch.'],
  tableAudit: ['Substitute each row’s x into the rule.', 'Compare the result with the y in that row.', 'Select the one row where they disagree.'],
  graphMatch: ['Find the key features of the equation: where it crosses the axes and how fast it grows.', 'Look for those same features in each graph.', 'Select the graph that has all of them.'],
  // The first two say how the board works (a group button, then card taps),
  // so an exit ticket, quiz or test keeps them; the third is how to decide
  // which cards belong together, the method (student pass 3, W6-4).
  linearConnections: [controlStep('Choose a group at the top, then select every card that belongs to it (click or tap, or Tab to a card and press Enter) — a slope, an intercept, an equation in any form, a table or the graph.'), controlStep('Choose the next group and repeat.'), 'Compare the numbers each card gives you rather than how the card looks.'],
};

const MODE_HINTS = {
  completeSet: [
    'All four representations are different views of one rule — they must agree on every input.',
    'Pick an input like x = 1 and check what the equation, the table and the context each say the output should be.',
    'If two representations disagree on even one input, they are not describing the same relationship.',
  ],
  findMismatch: [
    'Do not compare the cards by how they look — compare what they predict.',
    'Choose one input value and get an output from each card.',
    'Two cards will agree with each other. The third is the odd one out.',
  ],
  tableAudit: [
    'Work down the table one row at a time rather than looking for something that seems wrong.',
    'Substitute the row’s x into the rule and compute the y it should have.',
    'The bad row is the one where your computed y and the printed y differ.',
  ],
  graphMatch: [
    'Start with the y-intercept — it is usually the fastest way to eliminate a graph.',
    'Then check the shape: a straight line, a U-shape and a curve that doubles all look different.',
    'Finally check a single specific point on the remaining candidates.',
  ],
  linearConnections: [
    'Turn every card into slope-intercept form in your head, or on scratch paper, before comparing it to another card.',
    'A slope card and a point card together determine a whole line — check whether that line matches an equation card.',
    'Two equations that look different can still be the same line; substitute a value for x and compare the y each one gives.',
  ],
};

/*
 * The board's three choice groups, each one radio group (choiceGroup.js): one
 * tab stop, arrows move and select, and the chosen option carries a ✓ — it was
 * shown by its border colour alone (pass 3, TOOL-6). Choosing never checks.
 */
function EquationChoices({ choices, value, onSelect }) {
  const optionProps = useChoiceGroup({ ids: choices.map((item) => item.id), value, onSelect });
  return (
    <div role="radiogroup" aria-label="Equation choices" style={{ display: 'grid', gap: 8 }}>
      {choices.map((item, index) => {
        const selected = value === item.id;
        return (
          <button
            type="button"
            {...optionProps(index)}
            key={item.id}
            onClick={() => onSelect(item.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              minHeight: 46,
              padding: '10px 12px',
              textAlign: 'left',
              borderRadius: 9,
              border: selected ? '2px solid #1a73e8' : '1px solid var(--mm-tint-border)',
              background: selected ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)',
              color: 'var(--mm-text-strong)',
              cursor: 'pointer',
            }}
          >
            <ChoiceMark selected={selected} />
            <MathDisplay value={item.equation || ''} format="ascii-math" inline style={{ fontSize: 'calc(18 * var(--mm-px))' }} ariaLabel={`Equation choice ${item.equation || ''}`} />
          </button>
        );
      })}
    </div>
  );
}

function GraphChoices({ sets, value, onSelect, bounds }) {
  const optionProps = useChoiceGroup({ ids: sets.map((item) => item.id), value, onSelect });
  return (
    <div role="radiogroup" aria-label="Graph choices" style={{ display: 'grid', gap: 12 }}>
      {sets.map((item, index) => {
        const selected = value === item.id;
        return (
          <button
            type="button"
            key={item.id}
            {...optionProps(index)}
            onClick={() => onSelect(item.id)}
            style={{ textAlign: 'left', padding: 10, borderRadius: 12, border: selected ? '2px solid #1a73e8' : '1px solid var(--mm-tint-border)', background: selected ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)', cursor: 'pointer' }}
          >
            <strong><ChoiceMark selected={selected} />Graph {String.fromCharCode(65 + index)}</strong>
            <div style={{ marginTop: 8 }}><CoordinatePlane enlargeable={false} width={420} height={230} {...bounds} functions={[x => evaluateFunctionSpec(item.graphSpec || {}, x)]} /></div>
          </button>
        );
      })}
    </div>
  );
}

/*
 * "Pick the one that does not belong / does not fit": the three places this
 * tool asks for one card or one row, each a radio group too (choiceGroup.js).
 * The chosen one was shown by its border and fill alone, and Find the Mismatch
 * and Check the Table were plain buttons that told a screen reader nothing
 * about which was chosen (VH-12). Picking never checks.
 */
function PickOneCards({ label, items, idOf, value, onSelect, renderItem, padding = 12, radius = 10, weight = 400, gap = 10 }) {
  const ids = items.map(idOf);
  const optionProps = useChoiceGroup({ ids, value, onSelect: (id) => onSelect(id) });
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'grid', gap }}>
      {items.map((item, index) => {
        const selected = value === ids[index];
        return (
          <button
            type="button"
            key={ids[index]}
            {...optionProps(index)}
            onClick={() => onSelect(ids[index])}
            style={{
              textAlign: 'left', padding, borderRadius: radius, fontWeight: weight, cursor: 'pointer', color: 'var(--mm-text-strong)',
              border: selected ? '2px solid #1a73e8' : '1px solid var(--mm-tint-border)',
              background: selected ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)',
            }}
          >
            <ChoiceMark selected={selected} />
            {renderItem(item, index)}
          </button>
        );
      })}
    </div>
  );
}

function SortSlotChoices({ label, labels, value, onSelect, colorFor, countFor }) {
  const optionProps = useChoiceGroup({ ids: labels.map((_, index) => index), value, onSelect: (_, index) => onSelect(index) });
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {labels.map((slotLabel, index) => {
        const selected = value === index;
        return (
          <button
            type="button"
            {...optionProps(index)}
            key={`${index}:${slotLabel}`}
            onClick={() => onSelect(index)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '9px 16px', minHeight: 44, borderRadius: 999, cursor: 'pointer', fontWeight: 800,
              border: selected ? `2px solid ${colorFor(index)}` : '1px solid var(--mm-tint-border)',
              background: selected ? 'var(--mm-surface-tint)' : 'var(--mm-surface)', color: 'var(--mm-text-strong)',
            }}
          >
            <ChoiceMark selected={selected} style={{ marginRight: 0 }} />
            <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: 999, background: colorFor(index), flex: '0 0 auto' }} />
            {slotLabel}
            <span style={{ fontWeight: 700, fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
              · {countFor(index)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function RepresentationMatch({ questionData = {}, onAction }) {
  /*
   * Everything this screen shows is resolved from the question by the same
   * helpers the shared grader reads (representationMath.mjs), so the board the
   * student sees is the board the server grades — including the demo sets,
   * targetId, mixedSet, table function and default-row fallbacks.
   * linearConnections never falls back to the demo relationships: an authoring
   * mistake there surfaces as an empty board, not a silently wrong linear
   * question.
   */
  const mode = representationMatchMode(questionData);
  // An exit ticket, quiz or test before release withholds the method (R-10).
  const methodWithheld = useMethodWithheld();
  const sets = useMemo(() => representationSetsFor({ mode, sets: questionData.sets }), [questionData.sets, mode]);
  const targetId = representationTargetId(questionData, sets);
  const graphMatchBounds = useMemo(() => graphMatchBoundsFor(sets, questionData.graphBounds), [sets, questionData.graphBounds]);
  const choices = useMemo(() => [...sets].reverse(), [sets]);
  const mixed = representationMixedSet(questionData, sets, targetId);
  const tableSpec = tableAuditFunction(questionData);
  // Stored Path rows are Firestore-safe `{ cells: [...] }` maps; authored and
  // preview content still uses plain arrays. tableAuditRows reads both.
  const tableRows = useMemo(
    () => tableAuditRows({ rows: questionData.rows }, tableSpec),
    [questionData.rows, tableSpec.type, tableSpec.a, tableSpec.h, tableSpec.k, tableSpec.base],
  );
  const [equation, setEquation] = usePersistentToolState('equation', '');
  const [table, setTable] = usePersistentToolState('table', '');
  const [context, setContext] = usePersistentToolState('context', '');
  const [mismatchKind, setMismatchKind] = usePersistentToolState('mismatchKind', '');
  const [badRow, setBadRow] = usePersistentToolState('badRow', null, { normalize: normalizeChosenRow });
  const [graphId, setGraphId] = usePersistentToolState('graphId', '');
  const { feedback, submit } = useToolSubmission(onAction);

  // --- linearConnections ------------------------------------------------
  const linearTask = linearConnectionsTask(questionData);
  const linearCardKinds = linearConnectionsCardKinds(questionData);
  const linearGroupCards = useMemo(
    () => (mode === 'linearConnections' && linearTask === 'group' ? shuffleLinearConnectionCards(buildLinearConnectionCards(sets, linearCardKinds)) : []),
    [mode, linearTask, sets, linearCardKinds],
  );
  const mismatchSet = useMemo(() => linearMismatchSetFor({ mismatchSetId: questionData.mismatchSetId }, sets), [sets, questionData.mismatchSetId]);
  const linearMismatchCards = useMemo(
    () => (mode === 'linearConnections' && linearTask === 'findMismatch' && mismatchSet
      ? buildLinearConnectionCards([mismatchSet], LINEAR_EQUATION_KINDS)
      : []),
    [mode, linearTask, mismatchSet],
  );
  // What the groups are called follows the task: "Situation A" when every
  // set is a context, the author's own `label` or `groupNoun` when given, and
  // "Line A" otherwise (linearGroupLabels).
  const groupNoun = useMemo(() => linearGroupNoun(questionData, sets), [questionData, sets]);
  const lineLabels = useMemo(() => linearGroupLabels(questionData, sets), [questionData, sets]);
  // The saved sort is checked against THIS board before it renders: a card it
  // no longer deals, a slot with no group button, or a map that is not a map
  // (a persisted `null` crashed lmr-wu-1 for everyone who had one) is dropped,
  // and the rest of the student's sort comes back (normalizeLinearAssignmentsDraft).
  const [linearAssignments, setLinearAssignments] = usePersistentToolState('linearAssignments', {}, {
    normalize: (saved) => normalizeLinearAssignmentsDraft(saved, {
      cardIds: linearGroupCards.map((card) => card.id),
      slotCount: sets.length,
    }),
  });
  const [activeLineSlot, setActiveLineSlot] = useState(0);
  const [mismatchSelection, setMismatchSelection] = usePersistentToolState('linearMismatchSelection', '');
  const [correctionChoice, setCorrectionChoice] = usePersistentToolState('linearCorrectionChoice', '');

  // Universal Undo over every answer in every mode (TOOL-2,
  // useFieldUndoHistory.js): a card sorted or taken out, a choice, a row.
  // Which group is being sorted into is a selection, not an answer.
  useFieldUndoHistory({
    questionData,
    fields: {
      equation: [equation, setEquation],
      table: [table, setTable],
      context: [context, setContext],
      mismatchKind: [mismatchKind, setMismatchKind],
      badRow: [badRow, setBadRow],
      graphId: [graphId, setGraphId],
      linearAssignments: [linearAssignments, setLinearAssignments],
      mismatchSelection: [mismatchSelection, setMismatchSelection],
      correctionChoice: [correctionChoice, setCorrectionChoice],
    },
  });

  const toggleCardAssignment = (cardId) => {
    setLinearAssignments((current) => {
      const next = { ...current };
      if (next[cardId] === activeLineSlot) delete next[cardId];
      else next[cardId] = activeLineSlot;
      return next;
    });
  };

  /*
   * THE STUDENT'S WORK FOR THE VIEW ON SCREEN — exactly what its inputs hold,
   * and nothing of the key (no targetId, mixedSet, expected row or card).
   * Reported live so a deadline can finalize it; Check submits the same object.
   * An unrecognised mode renders no answer controls, so it has no work.
   */
  const work = !REPRESENTATION_MATCH_MODES.includes(mode) ? null
    : mode === 'completeSet' ? { equation, table, context }
      : mode === 'findMismatch' ? { mismatchKind }
        : mode === 'tableAudit' ? { rowIndex: badRow }
          : mode === 'graphMatch' ? { graphId }
            : linearTask === 'findMismatch' ? { selectedId: mismatchSelection, correctionChoice }
              : { assignments: linearPlacementsFromAssignments(linearAssignments) };
  useReportToolWork(work, { enabled: work !== null });

  /*
   * THE VERDICT IS THE SHARED GRADER'S (functions/shared/serverGrading/tools/
   * representationMatch.mjs), through the same bounded bytes the server
   * re-grades. Every Check button below calls this; only the mode, the linear
   * task and the grader's per-part results ride along as metadata.
   */
  const check = () => {
    const result = gradeToolCheck(representationMatchGrader, questionData, work);
    submit(
      { isCorrect: result.isCorrect, score: result.score },
      work,
      { mode, ...(mode === 'linearConnections' ? { task: linearTask } : {}), parts: result.parts },
    );
  };

  const selectRepresentation = (label, value, setter) => {
    const kind = label.toLowerCase();
    if (kind === 'equation') {
      return (
        <fieldset style={{ border: 0, padding: 0, margin: '0 0 14px' }}>
          <legend style={{ fontWeight: 700, marginBottom: 7 }}>Equation</legend>
          <EquationChoices choices={choices} value={value} onSelect={setter} />
        </fieldset>
      );
    }

    return (
      <label style={{ display: 'block', marginBottom: 12 }}>
        {label}
        <select value={value} onChange={(event) => setter(event.target.value)} style={inputStyle}>
          <option value="">Choose…</option>
          {choices.map((item) => <option value={item.id} key={item.id}>{item[kind]}</option>)}
        </select>
      </label>
    );
  };
  const targetSet = representationById(sets, targetId);
  const cards = mixedRepresentationCards(sets, mixed);

  const linearGraphBounds = questionData.graphBounds || DEFAULT_LINEAR_GRAPH_BOUNDS;
  const renderLinearCardBody = (card) => {
    if (card.kind === 'graph') {
      // The plane scales to the card's width; this sets its proportions. At
      // 220x140 a -8..8 y-axis stacked its labels on top of each other.
      return <CoordinatePlane enlargeable={false} width={320} height={240} {...linearGraphBounds} functions={[(x) => evaluateFunctionSpec(card.value || {}, x)]} />;
    }
    if (card.kind === 'table') {
      // A compact read-only x/y table. Spans in a grid, not a <table>: it
      // sits inside the card's button, and the button's accessible name
      // already reads every row (describeLinearCard).
      return (
        <div className="mathmaster-line-card-table" aria-hidden="true">
          <span className="mathmaster-line-card-table-head">x</span>
          <span className="mathmaster-line-card-table-head">y</span>
          {(card.value || []).map(([x, y]) => (
            <React.Fragment key={`${x}:${y}`}>
              <MathDisplay value={String(x)} format="ascii-math" inline />
              <MathDisplay value={String(y)} format="ascii-math" inline />
            </React.Fragment>
          ))}
        </div>
      );
    }
    if (['slopeIntercept', 'factoredLinear', 'pointSlope', 'standard'].includes(card.kind)) {
      return <MathDisplay value={String(card.value)} format="ascii-math" ariaLabel={`${LINEAR_KIND_LABELS[card.kind]}: ${card.value}`} style={{ fontSize: 'calc(20 * var(--mm-px))' }} />;
    }
    if (card.kind === 'slope') return <MathDisplay value={`m = ${card.value}`} format="ascii-math" inline style={{ fontSize: 'calc(20 * var(--mm-px))' }} />;
    if (['point', 'xIntercept', 'yIntercept'].includes(card.kind)) return <MathDisplay value={Array.isArray(card.value) ? `(${card.value[0]}, ${card.value[1]})` : String(card.value)} format="ascii-math" inline style={{ fontSize: 'calc(20 * var(--mm-px))' }} />;
    return <span style={{ fontSize: 'calc(15 * var(--mm-px))', lineHeight: 1.45, color: 'var(--mm-text-strong)' }}>{String(card.value)}</span>;
  };

  // Cards grouped by SIZE, not by answer: the shuffled deck is split into
  // situations (sentences), compact facts (equations, slopes, points), tables
  // and graphs. One grid of all of them made each row as tall as
  // its graph, so the short cards beside a graph sat above 250px of empty
  // space and the deck needed three screens (student UX pass, R-9). Order
  // within each band is the deck's own shuffle, so nothing about the grouping
  // is revealed.
  const LINEAR_CARD_BANDS = [
    { id: 'context', kinds: ['context'] },
    { id: 'facts', kinds: ['slopeIntercept', 'factoredLinear', 'pointSlope', 'standard', 'slope', 'point', 'xIntercept', 'yIntercept'] },
    { id: 'tables', kinds: ['table'] },
    { id: 'graphs', kinds: ['graph'] },
  ];
  // One colour per group, so a student sees at a glance which cards are in
  // which group instead of reading every card's caption.
  const GROUP_COLORS = ['#1a73e8', '#c26401', '#8430ce', '#0b8043', '#b3261e', '#00838f'];
  const groupColor = (slot) => GROUP_COLORS[slot % GROUP_COLORS.length];

  const shellTitle = mode === 'graphMatch' ? 'Match the Graph'
    : mode === 'findMismatch' ? 'Find the Mismatch'
      : mode === 'tableAudit' ? 'Check the Table'
        : mode === 'linearConnections' ? (linearTask === 'findMismatch' ? 'Find the Mismatched Line' : 'Connect the Line')
          : 'Connect the Representations';

  // A set of line cards is the workspace, and it needs width: in an even
  // two-column grid twelve cards were squeezed into three narrow columns with
  // unreadable graph thumbnails, and "Check groups" fell below the fold, while
  // the other half of the screen held reference text that is identical on
  // every question (live QA, 1536×900, Work View). Card sets take the full
  // width and the reference panel follows underneath.
  const cardSetLayout = mode === 'linearConnections';
  const Layout = cardSetLayout ? CardSetStack : ToolGrid;

  // A card sort uses a wide screen for more cards per row (widthProfile).
  return <ToolShell title={shellTitle} widthProfile={cardSetLayout ? 'wide' : 'standard'} subtitle="Equations, tables, graphs and contexts are four ways of saying the same thing — make sure they agree." badge="Multiple representations">
    <TaskCard question={questionData} task={MODE_TASKS[mode] || MODE_TASKS.completeSet} steps={MODE_STEPS[mode] || MODE_STEPS.completeSet} />
    <Layout min={330}>
      <Panel title={
        mode === 'completeSet' ? 'Build a consistent representation set'
          : mode === 'findMismatch' ? 'Find the broken link'
            : mode === 'tableAudit' ? 'Audit the table'
              : mode === 'linearConnections' ? (linearTask === 'findMismatch' ? 'Find the broken link' : `Sort the cards by ${groupNoun.toLowerCase()}`)
                : 'Match the graph'
      }>
        {mode === 'completeSet' ? <>
          <p style={{ color: 'var(--mm-text-muted)' }}>All three of your choices must describe the same <strong>{familyLabel(targetId)}</strong> relationship.</p>
          {selectRepresentation('Equation', equation, setEquation)}
          {selectRepresentation('Table', table, setTable)}
          {selectRepresentation('Context', context, setContext)}
          <button type="button" data-work-view-check="true" onClick={check} style={buttonStyle}><SubmitText>Check set</SubmitText></button>
        </> : null}

        {mode === 'findMismatch' ? <>
          <p>Two of these cards describe the same relationship. Select the one that does not belong.</p>
          <PickOneCards
            label="Which card does not belong?"
            items={cards}
            idOf={(card) => card.kind}
            value={mismatchKind}
            onSelect={setMismatchKind}
            renderItem={(card) => <><strong style={{ textTransform: 'capitalize' }}>{card.kind}</strong><div style={{ marginTop: 5, color: 'var(--mm-text-muted)' }}>{card.kind === 'equation' ? <MathDisplay value={card.value} format="ascii-math" inline /> : card.value}</div></>}
          />
          <SubmitButton type="button" data-work-view-check="true" onClick={check} disabled={!mismatchKind} style={{ ...buttonStyle, marginTop: 12, opacity: mismatchKind ? 1 : .55 }}><SubmitText>Check mismatch</SubmitText></SubmitButton>
        </> : null}

        {mode === 'tableAudit' ? <>
          <p>Exactly one row does not satisfy the relationship. Select it.</p>
          <PickOneCards
            label="Which row does not fit the rule?"
            items={tableRows}
            idOf={(row, index) => index}
            value={badRow}
            onSelect={setBadRow}
            padding={10}
            radius={9}
            weight={700}
            gap={8}
            renderItem={(row, index) => <>Row {index + 1}: ({row[0]}, {row[1]})</>}
          />
          <SubmitButton type="button" data-work-view-check="true" onClick={check} disabled={badRow == null} style={{ ...buttonStyle, marginTop: 12, opacity: badRow == null ? .55 : 1 }}><SubmitText>Check row</SubmitText></SubmitButton>
        </> : null}

        {mode === 'graphMatch' ? <>
          <p><strong>Target equation:</strong> {targetSet?.equation ? <MathDisplay value={targetSet.equation} format="ascii-math" inline /> : 'Match the target relationship.'}</p>
          <GraphChoices sets={sets} value={graphId} onSelect={setGraphId} bounds={graphMatchBounds} />
          <SubmitButton type="button" data-work-view-check="true" onClick={check} disabled={!graphId} style={{ ...buttonStyle, marginTop: 12, opacity: graphId ? 1 : .55 }}><SubmitText>Check graph</SubmitText></SubmitButton>
        </> : null}

        {mode === 'linearConnections' && linearTask === 'group' ? <div className="mathmaster-line-sort" style={{ textAlign: 'left' }}>
          <p style={{ margin: '0 0 10px', color: 'var(--mm-text-muted)', lineHeight: 1.5 }}>Choose a {groupNoun.toLowerCase()}, then select every card that belongs to it (click or tap, or Tab to a card and press Enter or Space). Select a card again to take it back out.</p>
          <fieldset style={{ border: 0, padding: 0, margin: '0 0 12px' }}>
            <legend style={{ fontWeight: 800, marginBottom: 7, color: 'var(--mm-text)' }}>Sorting cards into:</legend>
            <SortSlotChoices
              label={`${groupNoun} to sort cards into`}
              labels={lineLabels}
              value={activeLineSlot}
              onSelect={setActiveLineSlot}
              colorFor={groupColor}
              countFor={(index) => linearGroupCards.filter((card) => linearAssignments[card.id] === index).length}
            />
          </fieldset>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {LINEAR_CARD_BANDS.map((band) => {
              const bandCards = linearGroupCards.filter((card) => band.kinds.includes(card.kind));
              if (!bandCards.length) return null;
              return (
                <div key={band.id} className={`mathmaster-line-card-grid mathmaster-line-card-grid-${band.id}`}>
                  {bandCards.map((card) => {
                    const assignedSlot = linearAssignments[card.id];
                    const assigned = assignedSlot != null;
                    const assignedLabel = assigned ? lineLabels[assignedSlot] : 'not sorted yet';
                    return (
                      <button
                        type="button"
                        key={card.id}
                        className="mathmaster-line-card"
                        data-card-kind={card.kind}
                        onClick={() => toggleCardAssignment(card.id)}
                        aria-pressed={assignedSlot === activeLineSlot}
                        // Spoken, not program text (A11Y-3): "y equals negative 2 over 3 x
                        // plus 4", which is also what a voice-control student says.
                        aria-label={`${spokenLinearCard(card, { bounds: linearGraphBounds })}. In ${assignedLabel}. Select to ${assignedSlot === activeLineSlot ? 'take it out of' : 'put it in'} ${lineLabels[activeLineSlot]}.`}
                        style={{
                          textAlign: 'left', padding: 10, borderRadius: 10, cursor: 'pointer', minHeight: 64,
                          border: assigned ? `2px solid ${groupColor(assignedSlot)}` : '1px solid var(--mm-tint-border)',
                          boxShadow: assigned ? `inset 5px 0 0 ${groupColor(assignedSlot)}` : 'none',
                          background: assigned ? 'var(--mm-surface)' : 'var(--mm-surface)',
                        }}
                      >
                        <div style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>{LINEAR_KIND_LABELS[card.kind]}</div>
                        {renderLinearCardBody(card)}
                        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6, fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, color: assigned ? groupColor(assignedSlot) : 'var(--mm-text-subtle)' }}>
                          {assigned ? <span aria-hidden="true" style={{ width: 9, height: 9, borderRadius: 999, background: groupColor(assignedSlot) }} /> : null}
                          {assigned ? lineLabels[assignedSlot] : 'Not sorted yet'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <button type="button" data-work-view-check="true" onClick={check} style={{ ...buttonStyle, marginTop: 12 }}><SubmitText>Check groups</SubmitText></button>
        </div> : null}

        {mode === 'linearConnections' && linearTask === 'findMismatch' ? <>
          <p>These cards claim to describe the same line, but one of them does not. Select the card that does not belong.</p>
          <PickOneCards
            label="Which card does not describe the same line?"
            items={linearMismatchCards}
            idOf={(card) => card.id}
            value={mismatchSelection}
            onSelect={setMismatchSelection}
            renderItem={(card) => <><strong>{LINEAR_KIND_LABELS[card.kind]}</strong><div style={{ marginTop: 5, color: 'var(--mm-text-muted)' }}>{renderLinearCardBody(card)}</div></>}
          />
          {questionData.correctionOptions?.length ? (
            <label style={{ display: 'block', marginTop: 12 }}>
              What should that card say instead?
              <select value={correctionChoice} onChange={(event) => setCorrectionChoice(event.target.value)} style={inputStyle}>
                <option value="">Choose…</option>
                {questionData.correctionOptions.map((option) => <option value={option.id} key={option.id}>{option.label}</option>)}
              </select>
            </label>
          ) : null}
          <SubmitButton type="button" data-work-view-check="true" onClick={check} disabled={!mismatchSelection} style={{ ...buttonStyle, marginTop: 12, opacity: mismatchSelection ? 1 : .55 }}><SubmitText>Check answer</SubmitText></SubmitButton>
        </> : null}

        {feedback ? (() => {
          const message = feedback.isCorrect
            ? (mode === 'linearConnections' ? `Correct — every card is with the ${groupNoun.toLowerCase()} it actually describes.` : 'Correct — these really are views of the same relationship.')
            : mode === 'completeSet'
              ? 'At least one of your three choices belongs to a different relationship. Test a single input value against each one.'
              : mode === 'findMismatch'
                ? 'That is not the odd one out. Pick one input, get an output from each card, and find the card that disagrees with the other two.'
                : mode === 'tableAudit'
                  ? 'That row actually fits the rule. Substitute each x back into the rule and compare with the printed y.'
                  : mode === 'graphMatch'
                    ? 'That graph does not match. Check the y-intercept first, then the overall shape.'
                    : mode === 'linearConnections' && linearTask === 'group'
                      ? `${(feedback.metadata?.parts || []).find((part) => part.id === 'pairings')?.response || '0 of 0'} card pairings are correct so far. Convert each card to slope-intercept form and compare.`
                      : linearMismatchFeedbackText(feedback.metadata?.parts);
          return <div style={{ marginTop: 14 }}><ResultPill ok={feedback.isCorrect} message={message}>{feedback.isCorrect ? 'Correct' : 'Not yet'}</ResultPill></div>;
        })() : null}
        <HintPanel hints={MODE_HINTS[mode] || MODE_HINTS.completeSet} onHintUsed={() => onAction?.('HINT_USED')} />
      </Panel>

      {/* Left-aligned text: the question runtime centres text, which put the
          bullets at the left edge and each sentence in the middle.
          THE FOLD IS METHOD (student pass 3, W6-4; W4-1's round-2 note): what
          each representation shows and "check them against each other" is
          how these items are solved, so an exit ticket, quiz or test before
          release does not show it, the same as the card's method steps. */}
      {methodWithheld ? null : (
        <Panel title="Representation reasoning" collapsible>
          <ul style={{ lineHeight: 1.8, paddingLeft: 20, marginTop: 0, textAlign: 'left' }}><li>An equation encodes the rule.</li><li>A table samples input-output pairs.</li><li>A graph shows shape, rate, and defining features.</li><li>A context gives quantities meaning and units.</li></ul>
          <p style={{ color: 'var(--mm-text-muted)', marginBottom: 0, textAlign: 'left' }}>None of these is the “real” version of the relationship. Each one shows something the others hide, which is why you check them against each other.</p>
        </Panel>
      )}
    </Layout>
  </ToolShell>;
}
