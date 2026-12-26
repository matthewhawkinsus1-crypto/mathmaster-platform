import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import ToolShell, { AttemptOutcome, HintPanel, ResultPill, TaskCard } from '../shared/ToolShell';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import { SubmitText, SubmitButton } from '../shared/ToolRuntimeContext';
import { spokenMathValue } from '../shared/spokenMathValue.js';
import MathText from '../../components/common/MathText.jsx';
import responseFormatsGrader from '../../../functions/shared/serverGrading/tools/responseFormats.mjs';
import {
  choicePairsLookup,
  countWord,
  readResponseFormatsQuestion,
  resolvePresentation,
  responseFormatsDisplayOrder,
  responseFormatsProgress,
  responseFormatsWork,
  withChoicePair,
} from '../../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';
import './ResponseFormats.css';

/*
 * ANSWER FORMATS — STAAR'S OWN NON-MULTIPLE-CHOICE ANSWER TYPES.
 * docs/platform/RESPONSE_FORMATS_TOOL.md; measured look and behaviour:
 * docs/plans/2026-12-04-staar-mode-and-dol5-review.md §3 "Answer types".
 *
 *   multiselect   option cards with square checkboxes ("Select TWO …")
 *   inlineChoice  drop-down menus inside sentences
 *   tileBoxes     a tile bank above answer boxes: drag a tile, or tap a tile
 *                 then tap a box (keyboard: Enter on a tile, Enter on a box)
 *   matchTable    one column chosen in each row
 *
 * TWO LOOKS, ONE BEHAVIOUR. The MathMaster look is the default. The STAAR look
 * (fonts, sizes and colours measured from the released test) is switched on by
 * `presentation="staar"` (a prop from a STAAR-mode host), by the question's
 * own `presentation: "staar"`, or by any ancestor carrying
 * `data-presentation="staar"` (pure CSS: ResponseFormats.css). Nothing else
 * changes between them: the same controls, keys, names and grading.
 *
 * Every verdict is the shared grader's (functions/shared/serverGrading/tools/
 * responseFormats.mjs), the same function the server records; this view only
 * shows it.
 */

const idText = (value) => (typeof value === 'string' ? value : '');
const normalizeSelected = draftNormalizer(s.list(s.text({ max: 40 })));
// [[id, choice], …]: ids are values, never keys (responseFormatsModel.mjs, withChoicePair).
const normalizePairs = draftNormalizer(s.list(s.tuple([s.text({ max: 40 }), s.text({ max: 40 })])));
/** The pairs as a Map to read from. */
const usePairMap = (pairs) => useMemo(() => choicePairsLookup(pairs), [pairs]);

/** Words a screen reader says for text that may hold $…$ mathematics. */
const spokenMathLabel = (text) => String(text ?? '').replace(/\$([^$]+)\$/g, (_, latex) => spokenMathValue(latex)).replace(/\s+/g, ' ').trim();

const SHELL = {
  multiselect: { title: 'Select the answers', subtitle: 'Choose every correct answer: exactly as many as the question asks for.', badge: 'Multiselect' },
  inlineChoice: { title: 'Complete the statement', subtitle: 'Choose the correct answer from each drop-down menu.', badge: 'Drop-down' },
  tileBoxes: { title: 'Move the answers', subtitle: 'Move a tile into each box: drag it, or tap the tile and then tap the box.', badge: 'Drag and drop' },
  matchTable: { title: 'Complete the table', subtitle: 'Select the correct answer in each row.', badge: 'Table' },
};

export default function ResponseFormats({ questionData = {}, onAction, presentation = null }) {
  // allowKeyless: the student's copy may have had its key split off
  // (assignmentKeySplit.mjs); it still draws, and the server grades it.
  const model = useMemo(() => readResponseFormatsQuestion(questionData, { allowKeyless: true }), [questionData]);
  const look = resolvePresentation(presentation, questionData?.presentation);
  const shell = SHELL[model.mode] || SHELL.multiselect;
  let body;
  if (model.errors.length) body = <p role="alert">This question could not be read. Tell your teacher.</p>;
  else if (model.mode === 'inlineChoice') body = <InlineChoice questionData={questionData} model={model} onAction={onAction} look={look} />;
  else if (model.mode === 'tileBoxes') body = <TileBoxes questionData={questionData} model={model} onAction={onAction} look={look} />;
  else if (model.mode === 'matchTable') body = <MatchTable questionData={questionData} model={model} onAction={onAction} look={look} />;
  else body = <Multiselect questionData={questionData} model={model} onAction={onAction} look={look} />;
  return (
    <ToolShell title={shell.title} subtitle={shell.subtitle} badge={shell.badge}>
      <div className={`mm-rf mm-rf--${look}`} data-response-format={model.mode} data-presentation-look={look}>
        {body}
      </div>
    </ToolShell>
  );
}

/* ------------------------------------------------------------ shared parts */

/*
 * The order the screen draws options in: shuffled where the author allows it
 * (multiselect by default; `shuffleOptions`), stable for the question so
 * nothing moves between tries. Ids, work and grading do not depend on it.
 */
function useDisplayOrder(model, questionData) {
  const seed = String(questionData?.questionInstanceId || questionData?.questionId || questionData?.id || questionData?.prompt || '');
  return useMemo(() => responseFormatsDisplayOrder(model, seed), [model, seed]);
}
const inOrder = (list, ids) => {
  const byId = new Map(list.map((entry) => [entry.id, entry]));
  const ordered = (Array.isArray(ids) ? ids : []).map((id) => byId.get(id)).filter(Boolean);
  return ordered.length === list.length ? ordered : list;
};

function useFormatCheck({ questionData, onAction, mode, model, state, fields }) {
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);
  useFieldUndoHistory({ questionData, fields, label: 'Undo your last answer change', onRestore: clearFeedback });
  const work = useMemo(() => responseFormatsWork(mode, state), [mode, state]);
  useReportToolWork(work);
  const progress = useMemo(() => responseFormatsProgress(model, work), [model, work]);
  const check = () => {
    const result = gradeToolCheck(responseFormatsGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode, parts: result.parts });
  };
  // Each part's mark, from the verdict the student was shown (null when none is shown).
  const marks = useMemo(() => {
    if (!feedback) return null;
    const parts = Array.isArray(feedback.metadata?.parts) ? feedback.metadata.parts : [];
    return Object.fromEntries(parts.map((part) => [part.id, part.isCorrect === true]));
  }, [feedback]);
  return { feedback, check, clearFeedback, progress, marks };
}

/** The ✓ / ✗ beside a part after a check. The words are for a screen reader too. */
function PartMark({ correct }) {
  if (correct === undefined || correct === null) return null;
  return (
    <span className={`mm-rf-mark ${correct ? 'is-right' : 'is-wrong'}`} data-rf-mark={correct ? 'right' : 'wrong'}>
      <span aria-hidden="true">{correct ? '✓' : '✗'}</span>
      <span className="mm-rf-sr">{correct ? 'correct' : 'not correct'}</span>
    </span>
  );
}

function CheckRow({ label, onCheck, progress, feedback, notice }) {
  const enabled = progress.ready;
  const verdict = feedback ? (feedback.isCorrect ? 'Correct' : 'Not yet') : null;
  const score = feedback && !feedback.isCorrect && feedback.score > 0 ? `Partial credit: ${Math.round(feedback.score * 100)}%.` : null;
  return (
    <div className="mm-rf-check">
      <div className="mm-rf-check-row">
        <SubmitButton data-primary-answer-action="true" data-mm-enter-action="submit" type="button" className="mm-rf-primary" onClick={onCheck} disabled={!enabled}>
          <SubmitText>{label}</SubmitText>
        </SubmitButton>
        {feedback ? <ResultPill ok={feedback.isCorrect} stageCheck>{verdict}</ResultPill> : null}
        <span className="mm-rf-progress" aria-live="polite" data-rf-progress="">{`${progress.done} of ${progress.total} answered`}</span>
      </div>
      {!enabled && notice ? <p className="mm-rf-notice" role="status">{notice}</p> : null}
      {/* The miss's own message (an authored misconception: "That answer
          multiplies only the x…") is kept. Only the "Focus on" line is left
          out: the ✓ / ✗ beside each part already says which to revisit. */}
      {feedback ? <AttemptOutcome showFocus={false} verdict={verdict} coaching={score} /> : null}
    </div>
  );
}

/*
 * The tool's own general hints. A question's authored hints reach the student
 * through the platform's hint ladder, never from here
 * (tests/platform/toolHintPolicy.test.mjs).
 */
function Hints({ onAction, fallback }) {
  return <HintPanel hints={fallback} onHintUsed={() => onAction?.('HINT_USED')} />;
}

/** Text with blanks, drawn as sentences: each text run as MathText, each blank by `renderBlank`. */
function BlankText({ lines, renderBlank, renderFraction = null, className = 'mm-rf-sentence' }) {
  return (
    <div className="mm-rf-sentences">
      {lines.map((segments, lineIndex) => (
        <p key={lineIndex} className={className}>
          {segments.map((segment, index) => {
            if (segment.kind === 'text') return <MathText key={index}>{segment.text}</MathText>;
            if (segment.kind === 'fraction' && renderFraction) return <React.Fragment key={index}>{renderFraction(segment)}</React.Fragment>;
            if (segment.kind === 'blank') return <React.Fragment key={index}>{renderBlank(segment.id)}</React.Fragment>;
            return null;
          })}
        </p>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- multiselect */

function Multiselect({ questionData, model, onAction }) {
  const [selected, setSelected] = usePersistentToolState('selected', [], { normalize: normalizeSelected });
  const state = useMemo(() => ({ selected }), [selected]);
  const { feedback, check, clearFeedback, progress, marks } = useFormatCheck({
    questionData, onAction, mode: 'multiselect', model, state, fields: { selected: [selected, setSelected] },
  });
  const chosen = new Set(Array.isArray(selected) ? selected : []);
  const toggle = (id) => {
    clearFeedback();
    setSelected((current) => {
      const list = Array.isArray(current) ? current : [];
      return list.includes(id) ? list.filter((entry) => entry !== id) : [...list, id];
    });
  };
  const order = useDisplayOrder(model, questionData);
  const word = countWord(model.selectCount);
  const over = chosen.size > model.selectCount;
  const notice = over
    ? `Select exactly ${word}. You have selected ${chosen.size}: uncheck ${chosen.size - model.selectCount}.`
    : `Select ${word} answers to check.`;
  // After a check, a selected option shows whether it was right (the part
  // credit says how many; this says which).
  const optionMark = (id) => (marks && !model.keyless && chosen.has(id) ? model.correct.includes(id) : null);
  return (
    <>
      <TaskCard question={questionData} task={`Select ${word} correct answers.`} steps={['Read every option.', `Select exactly ${word.toLowerCase()}.`, 'Check your answers.']} />
      <fieldset className="mm-rf-fieldset">
        <legend className="mm-rf-instruction">
          {'Select '}<strong>{word}</strong>{' correct answers.'}
        </legend>
        <div className="mm-rf-cards">
          {inOrder(model.options, order.options).map((option) => {
            const on = chosen.has(option.id);
            return (
              <label key={option.id} className={`mm-rf-card${on ? ' is-selected' : ''}`} data-rf-option={option.id}>
                <input type="checkbox" className="mm-rf-native" checked={on} onChange={() => toggle(option.id)} aria-label={spokenMathLabel(option.label)} />
                <span className="mm-rf-checkbox" aria-hidden="true" />
                <span className="mm-rf-card-label"><MathText>{option.label}</MathText></span>
                <PartMark correct={optionMark(option.id)} />
              </label>
            );
          })}
        </div>
      </fieldset>
      <CheckRow label="Check answers" onCheck={check} progress={{ ...progress, ready: progress.ready && !over }} feedback={feedback} notice={notice} />
      <Hints onAction={onAction} fallback={['Decide about each option on its own: is it true?', `Exactly ${word.toLowerCase()} options are true.`]} />
    </>
  );
}

/* ----------------------------------------------------------- inline choice */

/*
 * A select-only combobox (WAI-ARIA APG): a button that opens a listbox. Focus
 * stays on the button; the active option is aria-activedescendant. The first
 * row is empty ("No answer"), as on STAAR, and clears the choice. Options are
 * typeset (a native <select> cannot draw a fraction).
 */
function InlineDropdown({ dropdown, optionOrder, value, onChange, open, onOpen, onClose, mark, position }) {
  const baseId = useId();
  const buttonRef = useRef(null);
  const wrapRef = useRef(null);
  const rows = useMemo(() => [{ id: '', label: '' }, ...inOrder(dropdown.options, optionOrder)], [dropdown.options, optionOrder]);
  const selectedIndex = Math.max(0, rows.findIndex((row) => row.id === value));
  const [active, setActive] = useState(selectedIndex);
  useEffect(() => { if (open) setActive(selectedIndex); }, [open, selectedIndex]);
  useEffect(() => {
    if (!open) return undefined;
    const away = (event) => { if (!wrapRef.current?.contains(event.target)) onClose(); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open, onClose]);
  const choose = (index) => {
    onChange(rows[index].id);
    onClose();
    buttonRef.current?.focus();
  };
  const onKeyDown = (event) => {
    if (event.altKey && event.key === 'ArrowDown') { event.preventDefault(); onOpen(); return; }
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); onOpen(); }
      else if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); onOpen(); setActive(event.key === 'Home' ? 0 : rows.length - 1); }
      return;
    }
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive((index) => Math.min(rows.length - 1, index + 1)); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((index) => Math.max(0, index - 1)); }
    else if (event.key === 'Home') { event.preventDefault(); setActive(0); }
    else if (event.key === 'End') { event.preventDefault(); setActive(rows.length - 1); }
    else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(active); }
    else if (event.key === 'Escape') { event.preventDefault(); onClose(); }
    else if (event.key === 'Tab') onClose();
  };
  // The menu is placed against the viewport (position: fixed), not inside the
  // tool: the tool shell clips what overflows it (overflow: clip), which cut
  // the last options off a menu near its bottom edge. It opens under its
  // button, or above it when there is no room below, and is kept on screen
  // (a drop-down near the end of a sentence on a phone). A transformed
  // ancestor would move a fixed box, so the placement is measured and corrected.
  const menuRef = useRef(null);
  const [place, setPlace] = useState(null);
  useLayoutEffect(() => {
    if (!open) { setPlace(null); return undefined; }
    const position = () => {
      const button = buttonRef.current?.getBoundingClientRect();
      const menu = menuRef.current;
      if (!button || !menu) return;
      const width = window.innerWidth || document.documentElement.clientWidth;
      const height = window.innerHeight || document.documentElement.clientHeight;
      const box = menu.getBoundingClientRect();
      const below = button.bottom + 2;
      const top = below + box.height > height - 8 && button.top - box.height - 2 >= 8 ? button.top - box.height - 2 : below;
      const left = Math.max(8, Math.min(button.left, width - 8 - box.width));
      menu.style.top = `${top}px`;
      menu.style.left = `${left}px`;
      const placed = menu.getBoundingClientRect();
      const dx = placed.left - left;
      const dy = placed.top - top;
      setPlace({ top: top - dy, left: left - dx });
    };
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open]);
  const chosenLabel = rows[selectedIndex]?.label || '';
  // The button's name says the choice, its mathematics spoken.
  const spokenChoice = value ? spokenMathLabel(chosenLabel) : 'no answer chosen';
  const name = dropdown.label || `Drop-down ${position}`;
  return (
    <span ref={wrapRef} className="mm-rf-dropdown" data-rf-dropdown={dropdown.id}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        className={`mm-rf-dropdown-button${value ? ' is-chosen' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${baseId}-list`}
        aria-activedescendant={open ? `${baseId}-opt-${active}` : undefined}
        aria-label={`${name}: ${spokenChoice}`}
        onClick={() => (open ? onClose() : onOpen())}
        onKeyDown={onKeyDown}
      >
        <span className="mm-rf-dropdown-value">{value ? <MathText>{chosenLabel}</MathText> : <span className="mm-rf-dropdown-empty" aria-hidden="true">Choose</span>}</span>
        <span className="mm-rf-chevron" aria-hidden="true">
          <svg viewBox="0 0 10 14" width="10" height="14" focusable="false"><path d="M1 5 L5 1 L9 5 M1 9 L5 13 L9 9" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
        </span>
      </button>
      <PartMark correct={mark} />
      {open ? (
        <ul ref={menuRef} id={`${baseId}-list`} role="listbox" className="mm-rf-menu" aria-label={name} style={place ? { top: place.top, left: place.left } : { visibility: 'hidden' }}>
          {rows.map((row, index) => (
            <li
              key={row.id || 'none'}
              id={`${baseId}-opt-${index}`}
              role="option"
              aria-selected={index === selectedIndex}
              aria-label={row.id ? spokenMathLabel(row.label) : 'No answer'}
              className={`mm-rf-menu-row${index === active ? ' is-active' : ''}${index === selectedIndex ? ' is-selected' : ''}`}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
              onPointerEnter={() => setActive(index)}
            >
              <span className="mm-rf-menu-check" aria-hidden="true">{index === selectedIndex ? '✓' : ''}</span>
              <span className="mm-rf-menu-label">{row.id ? <MathText>{row.label}</MathText> : <span className="mm-rf-sr">No answer</span>}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </span>
  );
}

function InlineChoice({ questionData, model, onAction }) {
  const [choices, setChoices] = usePersistentToolState('choices', [], { normalize: normalizePairs });
  const chosen = usePairMap(choices);
  const [openMenu, setOpenMenu] = useState('');
  const state = useMemo(() => ({ choices }), [choices]);
  const { feedback, check, clearFeedback, progress, marks } = useFormatCheck({
    questionData, onAction, mode: 'inlineChoice', model, state, fields: { choices: [choices, setChoices] },
  });
  const order = useDisplayOrder(model, questionData);
  const byId = Object.fromEntries(model.dropdowns.map((dropdown, index) => [dropdown.id, { dropdown, position: index + 1 }]));
  const set = (id, value) => { clearFeedback(); setChoices((current) => withChoicePair(current, id, value)); };
  const plural = model.lines.length > 1 ? 'statements' : 'statement';
  return (
    <>
      <TaskCard question={questionData} task={`Choose the correct answer from each drop-down menu to complete the ${plural}.`} steps={['Work the problem first.', 'Open each drop-down menu and choose an answer.', 'Read the whole sentence again before you check.']} />
      <p className="mm-rf-instruction">{`Choose the correct answer from each drop-down menu to complete the ${plural}.`}</p>
      <BlankText
        lines={model.lines}
        renderBlank={(id) => {
          const entry = byId[id];
          if (!entry) return null;
          return (
            <InlineDropdown
              dropdown={entry.dropdown}
              optionOrder={order.dropdowns?.[id]}
              position={entry.position}
              value={idText(chosen.get(id))}
              onChange={(value) => set(id, value)}
              open={openMenu === id}
              onOpen={() => setOpenMenu(id)}
              onClose={() => setOpenMenu((current) => (current === id ? '' : current))}
              mark={marks ? marks[`dropdown-${id}`] : null}
            />
          );
        }}
      />
      <CheckRow label="Check answers" onCheck={check} progress={progress} feedback={feedback} notice="Choose an answer in every drop-down menu to check." />
      <Hints onAction={onAction} fallback={['Work the mathematics before you open a menu.', 'Read the sentence with your choice in it: is it true?']} />
    </>
  );
}

/* -------------------------------------------------------------- tile boxes */

function Tile({ tile, held, used, onPick, onDragStart }) {
  return (
    <button
      type="button"
      className={`mm-rf-tile${held ? ' is-held' : ''}${used ? ' is-used' : ''}`}
      aria-pressed={held}
      aria-label={`Tile ${spokenMathLabel(tile.label)}${used ? ', used' : ''}`}
      draggable
      onDragStart={onDragStart}
      onClick={onPick}
      data-rf-tile={tile.id}
    >
      <MathText>{tile.label}</MathText>
    </button>
  );
}

function TileBoxes({ questionData, model, onAction }) {
  const [placements, setPlacements] = usePersistentToolState('placements', [], { normalize: normalizePairs });
  const placedMap = usePairMap(placements);
  const [heldTile, setHeldTile] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const state = useMemo(() => ({ placements }), [placements]);
  const { feedback, check, clearFeedback, progress, marks } = useFormatCheck({
    questionData, onAction, mode: 'tileBoxes', model, state, fields: { placements: [placements, setPlacements] },
  });
  const order = useDisplayOrder(model, questionData);
  const placed = Object.fromEntries(placedMap);
  const tileById = Object.fromEntries(model.tiles.map((tile) => [tile.id, tile]));
  const boxById = Object.fromEntries(model.boxes.map((box, index) => [box.id, { box, position: index + 1 }]));
  const usedTiles = new Set(Object.values(placed).filter((id) => tileById[id]));
  const allFilled = progress.ready;
  const boxName = (id) => boxById[id]?.box.label || `Box ${boxById[id]?.position || ''}`.trim();

  const place = (boxId, tileId, from = null) => {
    if (!tileById[tileId]) return;
    clearFeedback();
    setPlacements((current) => {
      let next = Array.isArray(current) ? current : [];
      // A single-use tile leaves the box it was in; a reusable one is copied.
      if (!model.reuse) next = next.filter((entry) => !(Array.isArray(entry) && entry[1] === tileId));
      if (from && from !== boxId) next = withChoicePair(next, from, '');
      return withChoicePair(next, boxId, tileId);
    });
    setHeldTile('');
    setAnnouncement(`Placed ${spokenMathLabel(tileById[tileId].label)} in ${boxName(boxId)}.`);
  };
  const clearBox = (boxId) => {
    const tileId = placed[boxId];
    if (!tileId) return;
    clearFeedback();
    setPlacements((current) => withChoicePair(current, boxId, ''));
    setAnnouncement(`Removed ${spokenMathLabel(tileById[tileId]?.label || '')} from ${boxName(boxId)}.`);
  };
  const pick = (tileId) => {
    if (!model.reuse && usedTiles.has(tileId)) {
      // A used single-use tile picked again moves out of its box.
      const from = Object.keys(placed).find((key) => placed[key] === tileId);
      setHeldTile(tileId);
      setAnnouncement(`Picked up ${spokenMathLabel(tileById[tileId].label)} from ${boxName(from)}. Choose a box.`);
      return;
    }
    const next = heldTile === tileId ? '' : tileId;
    setHeldTile(next);
    setAnnouncement(next ? `Picked up ${spokenMathLabel(tileById[next].label)}. Choose a box.` : 'Put the tile back.');
  };
  const onBoxActivate = (boxId) => {
    if (heldTile) place(boxId, heldTile);
    else clearBox(boxId);
  };

  const dragData = (event, payload) => {
    try { event.dataTransfer.setData('text/plain', JSON.stringify(payload)); event.dataTransfer.effectAllowed = 'move'; } catch { /* a browser without drag data still taps */ }
  };
  const readDrag = (event) => {
    try { const parsed = JSON.parse(event.dataTransfer.getData('text/plain')); return parsed && typeof parsed === 'object' ? parsed : null; } catch { return null; }
  };

  const renderBox = (boxId, extraClass = '') => {
    const tileId = placed[boxId] || '';
    const tile = tileById[tileId];
    const mark = marks ? marks[`box-${boxId}`] : null;
    return (
      <span className="mm-rf-box-wrap">
        <button
          type="button"
          className={`mm-rf-box${tile ? ' is-filled' : ''}${heldTile && !tile ? ' is-target' : ''}${extraClass}`}
          data-rf-box={boxId}
          aria-label={`${boxName(boxId)}: ${tile ? `${spokenMathLabel(tile.label)}. ${heldTile ? 'Press to replace it.' : 'Press to remove it.'}` : `empty.${heldTile ? ' Press to place the tile.' : ''}`}`}
          onClick={() => onBoxActivate(boxId)}
          onKeyDown={(event) => { if ((event.key === 'Delete' || event.key === 'Backspace') && tile) { event.preventDefault(); clearBox(boxId); } }}
          onDragOver={(event) => { event.preventDefault(); }}
          onDrop={(event) => {
            event.preventDefault();
            const payload = readDrag(event);
            if (payload?.tileId) place(boxId, payload.tileId, payload.fromBox || null);
          }}
          draggable={Boolean(tile)}
          onDragStart={(event) => tile && dragData(event, { tileId, fromBox: boxId })}
        >
          {tile ? <MathText>{tile.label}</MathText> : <span className="mm-rf-sr">empty</span>}
        </button>
        <PartMark correct={mark} />
      </span>
    );
  };

  return (
    <>
      <TaskCard
        question={questionData}
        task="Move the correct answer to each box."
        steps={['Work the problem first.', 'Drag a tile into a box, or tap the tile and then tap the box.', 'Tap a filled box to empty it.']}
      />
      <p className="mm-rf-instruction">
        {'Move the correct answer to each box. '}
        {model.reuse ? 'Each answer may be used more than once.' : 'Not all answers will be used.'}
      </p>
      <div
        className={`mm-rf-bank${allFilled ? ' is-complete' : ''}`}
        role="group"
        aria-label="Answer tiles"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => { event.preventDefault(); const payload = readDrag(event); if (payload?.fromBox) clearBox(payload.fromBox); }}
      >
        {inOrder(model.tiles, order.tiles).map((tile) => (
          <Tile
            key={tile.id}
            tile={tile}
            held={heldTile === tile.id}
            used={!model.reuse && usedTiles.has(tile.id)}
            onPick={() => pick(tile.id)}
            onDragStart={(event) => {
              const from = !model.reuse ? Object.keys(placed).find((key) => placed[key] === tile.id) : null;
              dragData(event, { tileId: tile.id, fromBox: from || null });
            }}
          />
        ))}
      </div>
      <p className="mm-rf-sr" aria-live="polite" data-rf-announcement="">{announcement}</p>
      <div className={`mm-rf-boxes${heldTile ? ' is-placing' : ''}`}>
        <BlankText
          lines={model.lines}
          className="mm-rf-sentence mm-rf-math-line"
          renderBlank={(id) => (boxById[id] ? renderBox(id) : null)}
          renderFraction={(segment) => (
            <span className="mm-rf-fraction" role="group" aria-label="Fraction: numerator box over denominator box">
              {renderBox(segment.numerator, ' is-numerator')}
              <span className="mm-rf-fraction-bar" aria-hidden="true" />
              {renderBox(segment.denominator, ' is-denominator')}
            </span>
          )}
        />
      </div>
      {heldTile ? (
        <p className="mm-rf-notice" data-rf-held="">
          {'Holding '}<strong><MathText>{tileById[heldTile]?.label || ''}</MathText></strong>{'. Tap a box to place it, or tap the tile again to put it back.'}
        </p>
      ) : null}
      <CheckRow label="Check answers" onCheck={check} progress={progress} feedback={feedback} notice="Fill every box to check." />
      <Hints onAction={onAction} fallback={['Work the problem on paper first.', 'Then place each answer where it belongs.']} />
    </>
  );
}

/* ------------------------------------------------------------- match table */

function MatchTable({ questionData, model, onAction }) {
  const [tableRows, setTableRows] = usePersistentToolState('tableRows', [], { normalize: normalizePairs });
  const rowMap = usePairMap(tableRows);
  const state = useMemo(() => ({ rows: tableRows }), [tableRows]);
  const { feedback, check, clearFeedback, progress, marks } = useFormatCheck({
    questionData, onAction, mode: 'matchTable', model, state, fields: { tableRows: [tableRows, setTableRows] },
  });
  const groupPrefix = useId();
  const set = (rowId, columnId) => { clearFeedback(); setTableRows((current) => withChoicePair(current, rowId, columnId)); };
  return (
    <>
      <TaskCard question={questionData} task="Select the correct answer in each row." steps={['Decide each row on its own.', 'Choose exactly one box in every row.']} />
      <p className="mm-rf-instruction">Select the correct answer in each row.</p>
      <div className="mm-rf-table-scroll">
        <table className="mm-rf-table">
          <thead>
            <tr>
              <th scope="col">{model.rowHeader ? <MathText>{model.rowHeader}</MathText> : <span className="mm-rf-sr">Item</span>}</th>
              {model.columns.map((column) => <th key={column.id} scope="col"><MathText>{column.label}</MathText></th>)}
            </tr>
          </thead>
          <tbody>
            {model.rows.map((row) => (
              <tr key={row.id} data-rf-row={row.id}>
                <th scope="row">
                  <span className="mm-rf-row-label"><MathText>{row.label}</MathText><PartMark correct={marks ? marks[`row-${row.id}`] : null} /></span>
                </th>
                {model.columns.map((column) => (
                  <td key={column.id}>
                    <input
                      type="radio"
                      className="mm-rf-native"
                      name={`${groupPrefix}-${row.id}`}
                      checked={rowMap.get(row.id) === column.id}
                      onChange={() => set(row.id, column.id)}
                      aria-label={`${spokenMathLabel(row.label)}: ${spokenMathLabel(column.label)}`}
                      data-rf-cell={`${row.id}:${column.id}`}
                    />
                    <span className="mm-rf-cell-check" aria-hidden="true" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CheckRow label="Check answers" onCheck={check} progress={progress} feedback={feedback} notice="Choose an answer in every row to check. A table with an empty row is not complete." />
      <Hints onAction={onAction} fallback={['Test each row on its own.', 'Every row needs exactly one choice.']} />
    </>
  );
}
