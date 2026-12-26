import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ANGLE_MODES, DEFAULT_VIEWPORT, ENTRY_KINDS, GRAPHING_LIMITS, evaluateAt, fitViewport, formatNumber, homeViewport, isFreeLetter,
  letterDefinedBy,
  panViewport, parseCalculatorRows, readNumberEntry, resizeViewport, sameViewport, tapTraceText, traceStepX,
  viewportFromWindow, zoomViewport,
} from '../../platform/assessment/graphingCalculatorModel.js';
import {
  describePoint, equationCaption, graphsOf, labelNumber, lineTagPosition, nearestLine, nearestPlottedPoint, pointHint, pointLabel, pointsOfInterest,
  POINT_KIND_NAMES,
} from '../../platform/assessment/graphingCalculatorPoints.js';
import {
  ROW_COLORS, calculatorReducer, canAddRow, canRedo, canUndo, createCalculatorState, isTable, rowColor, rowsToKeep, sliderReach,
} from '../../platform/assessment/graphingCalculatorState.js';
import { inequalityRegions, regionWords } from '../../platform/assessment/graphingCalculatorRegions.js';
import { lettersIn, spokenMathText } from '../../platform/assessment/graphingMathText.js';
import {
  CALCULATOR_CORNERS, GRAPHING_PANEL_SIZE, calculatorCornerPosition, clampCalculatorPosition, clampCalculatorSize, nextCalculatorCorner,
  calculatorScrollToUncover, nudgeCalculatorPosition, resizeCalculatorByKey, uncoveringCalculatorPosition,
} from '../calculatorPanelGeometry.js';
import {
  EXAM_TOOL_CLOSE_EVENT, EXAM_TOOL_DRAWERS, EXAM_TOOL_IDS, EXAM_TOOL_LAYERS, EXAM_TOOL_OPEN_EVENT, examToolYieldsTo,
} from '../../platform/assessment/examToolLayout.js';
import { examToolTabEdge, useExamToolbarOffset, useNarrowScreen } from './examToolDrawerHooks.js';
import { readGraphingRows, writeGraphingRows } from '../calculator/graphingLineMemory.js';
// Calculator technique items (functions/shared/learningDesignSwitches.mjs): every use is inside
// `if (globalThis.__CALCULATOR_TECHNIQUES__)`, so with the switch off this import and those
// branches are not in the build (techniqueObserverBus.js).
import { emitTechniqueEvent, readTechniqueSnapshot, setTechniqueSnapshotSource, techniqueSnapshot } from '../../platform/calculatorTechnique/techniqueObserverBus.js';
import MathLine from '../calculator/graphing/MathLine.jsx';
import GraphingKeypad from '../calculator/graphing/GraphingKeypad.jsx';
import TableRow from '../calculator/graphing/TableRow.jsx';
import {
  CloseIcon, ExpandIcon, FitIcon, GearIcon, HideListIcon, HomeIcon, KeyboardShowIcon, MinusIcon, MoveIcon, PlusIcon, RedoIcon, ResizeIcon, ShowListIcon,
  ShrinkIcon, SwitchIcon, TableIcon, UndoIcon, WarningIcon, WrenchIcon,
} from '../calculator/graphing/calcIcons.jsx';
import '../calculator/graphing/graphingCalculator.css';

/*
 * A GRAPHING CALCULATOR FOR SECURE PRACTICE TESTS — OFFLINE, AND THE STUDENT'S
 * OWN.
 *
 * The Digital SAT puts a graphing calculator beside every math question. The
 * platform's CalculatorPanel computes but cannot graph, and a secure practice
 * test cannot load Desmos from the internet, so this panel draws its own:
 * several lines (y = …, f(x) = …, x = …, or a plain calculation), a graph that
 * pans and zooms, a table of values, and a trace at any x.
 *
 * WHAT IT COMPUTES is entirely src/platform/assessment/graphingCalculatorModel.js:
 * a parsed, allowlisted tree compiled to plain functions — never eval, never
 * the Function constructor, never mathjs's evaluator. JSXGraph only DRAWS: it
 * is handed those functions, not text, so its own expression parser never
 * sees what a student typed.
 *
 * JSXGRAPH IS LAZY. It is a large library, so only a student offered this
 * calculator downloads it, and that download starts quietly in the background
 * as soon as the button is on screen — so a connection that drops mid-test
 * does not take the graph with it. If it still cannot load, the lines, values,
 * table and trace keep working; only the picture is missing, and a button
 * tries again.
 *
 * ACCESSIBLE WITHOUT THE PICTURE. Every line is a labelled text box; each says
 * in words which line on the graph is its own (its colour and its number);
 * the graph has a text description; the table and trace give every value as
 * text; every control is a real button with a name, reachable by keyboard, at
 * least 44px on a touch screen.
 *
 * BESIDE THE QUESTION. On a wide screen it docks at the left edge and the
 * container moves the question clear of it (onOpenChange +
 * examToolDrawerHooks.js useExamToolRoom); on a phone it rises from the
 * bottom and stops below the exam toolbar. Where it and the reference sheet
 * cannot both sit beside the question, opening one closes the other.
 *
 * Which items offer it is the exam policy's decision
 * (src/platform/assessment/secureExamTools.js `graphingCalculator`); pass that
 * as `available`. The calculator knows nothing about the question.
 *
 * ON ORDINARY ASSIGNMENTS TOO (pass 3, PR-26). Where an assignment's or a
 * question's calculator is "graphing", QuestionEngine opens this panel from
 * its own Calculator control, loaded lazily (src/components/calculator/
 * AssignmentGraphingCalculator.jsx). That host passes `open` and
 * `showLauncher={false}`, `keyPoints` for the zeros, minimum and maximum
 * of a line in the view (TL18), and `solutionHints` for where two lines meet
 * and an equation's solution — practice and classwork only, never assessment
 * work (calculatorPolicy.js solutionHintsAllowed). The secure exam passes its
 * own `keyPoints` and never `solutionHints`.
 *
 * TRACE BY TAPPING (TL18), in every host. A tap on a line (a press that does
 * not move the view) selects it and marks the point there, with its
 * coordinates, x rounded to what a tap can mean. With the graph focused, the
 * left and right arrow keys move that point along the line a round step at a
 * time (Shift: a finer step), which is how a keyboard reaches the trace. It
 * tells a student nothing a table of the line does not.
 *
 * DESMOS-LIKE (docs/plans/2026-12-05-desmos-like-calculator.md). The STAAR
 * technique — graph it, tap the point, read the coordinates — on a calculator
 * laid out the way the test-day one is:
 *  - THE LIST on the left: numbered rows, each typed as math (a stacked
 *    fraction, a raised power: MathLine.jsx), with a bar of Add, Undo, Redo,
 *    Edit list and Hide list. A row's coloured dot hides and shows its graph;
 *    Edit list shows each row's colours, its table and Clear all. Every
 *    change to the list is one undoable step (graphingCalculatorState.js);
 *  - THE GRAPH on the right, opening on x from −10 to 10 with square units,
 *    with Graph settings (the window, degrees or radians), zoom in and out,
 *    and Default view once the view has moved;
 *  - THE KEYS along the bottom when the student opens them (123, f(x), ABC:
 *    GraphingKeypad.jsx); on a touch screen they are the keyboard;
 *  - a row may be POINTS, (2, 3) or (1, 2), (3, 4), or a TABLE (phase 3): an
 *    x column to type in and a y column that is typed (points to plot) or
 *    worked out from a line's rule (Edit list, Table). Zoom to fit shows
 *    every plotted point; a tapped point shows its coordinates;
 *  - a line may be an INEQUALITY (phase 4): y < 2x + 1 shades below a dashed
 *    line, y ≥ … above a solid one, x > 3 right of a vertical one; where two
 *    shadings overlap is the region a system's solutions are in
 *    (graphingCalculatorRegions.js). And any line may end in a RESTRICTION,
 *    y = 2x + 1 {0 ≤ x ≤ 16}: it is drawn only there, which is how a domain
 *    is shown and how a piecewise function is typed, a line for each piece;
 *  - a LETTER may stand for a number (phase 5): y = mx + b offers "Add
 *    slider: m, b", which adds the lines m = 1 and b = 1, each with a slider
 *    that changes its number and every graph that uses it. And a line that
 *    names a function, f(x) = x^2 − 4, can be used on another: f(3), or
 *    y = f(x) + 2;
 *  - a FIT TO A TABLE (phase 6): y1 ~ mx1 + b finds the line closest to
 *    table 1's points, draws it, and shows m, b and r² under the row
 *    (graphingCalculatorRegression.js). Only where `keyPoints` is on: a
 *    fitted line is the answer to a question that asks for one;
 *  - a line may be an equation: 2x + 3 = 7 draws both sides (and offers to
 *    split them into two lines), 2x + 3y = 6 is solved for y;
 *  - selecting a line (tapping it, or clicking into its row) shows its gray
 *    points on screen — intercepts, minimum, maximum, where it meets every
 *    other line, an equation's solution — and tapping one shows its
 *    coordinates (graphingCalculatorPoints.js). The points are real buttons
 *    over the graph, so a keyboard and a screen reader reach them too. Only
 *    where `keyPoints` is on. Where two lines meet, an equation's solution
 *    and "no solution" / "every x is a solution" need `solutionHints` too
 *    (calculatorPolicy.js solutionHintsAllowed): never on assessment work
 *    (PR #705 review);
 *  - `layout="floating"` (phase 7), AS THE STAAR TEST OPENS ITS CALCULATOR: a
 *    604×604 panel at the lower-left, over the question, with the question
 *    still in view beside it. Its header has Choose a calculator (where the
 *    host has more than one), the title, Full size and Close; it moves by its
 *    header (or the Move button's arrow keys) and is resized from the round
 *    handle at its lower-right corner (or that handle's arrow keys). Where it
 *    was put and how big it was made are remembered for the next question.
 *    Full screen on a phone. Ordinary assignments and the STAAR screen use
 *    it; a secure practice test keeps `docked`, the layout of the test it
 *    copies.
 *
 * COLOUR IS NEVER THE ONLY CUE. Every line on the graph carries its row's
 * number, the selected line is drawn bolder, and each row says its colour in
 * words to a screen reader.
 */

const TOOL = EXAM_TOOL_IDS.GRAPHING_CALCULATOR;

let jsxGraphLoad = null;
/** JSXGraph, loaded once, on demand. A failed load can be tried again. */
export const loadJsxGraph = () => {
  if (!jsxGraphLoad) {
    jsxGraphLoad = import('jsxgraph')
      .then((module) => module.default || module)
      .catch((error) => {
        jsxGraphLoad = null;
        throw error;
      });
  }
  return jsxGraphLoad;
};

const BUTTON = {
  minHeight: 44,
  minWidth: 44,
  padding: '0 12px',
  borderRadius: 9,
  border: '1px solid var(--mm-border-strong, var(--mm-border))',
  background: 'var(--mm-surface)',
  color: 'var(--mm-text-strong)',
  fontWeight: 800,
  fontSize: 'calc(15 * var(--mm-px))',
  cursor: 'pointer',
};

const LAUNCHER = {
  minHeight: 44,
  padding: '9px 14px',
  borderRadius: 999,
  border: '1px solid var(--mm-tint-border)',
  background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  fontWeight: 800,
  cursor: 'pointer',
};

// Where the floating panel was put and how big it was made, for the next
// question's panel (an ordinary assignment mounts one per question). This tab
// only, never stored.
const floatingMemory = { position: null, size: null };

// Whether the graph has any size at all. On a small phone held sideways, a Test's toolbar and the keypad leave it none,
// and JSXGraph throws when it draws a curve on a board without height, which took the whole page with it.
const hasRoom = (box) => Boolean(box && box.clientWidth > 0 && box.clientHeight > 0);

// Narrower than this the graph sits above the list (a phone, the secure test's drawer).
const SIDE_BY_SIDE_FROM = 520;

const readToken = (element, name, fallback) => {
  try {
    const value = window.getComputedStyle(element).getPropertyValue(name).trim();
    return value || fallback;
  } catch {
    return fallback;
  }
};

/*
 * The board's parts, named for a contrast theme (src/theme/forcedColors.css
 * draws a plane's parts in the theme's colours): JSXGraph draws them, so each
 * is named on the node it draws, once drawn. Its words are drawn as text.
 */
const markPlanePart = (element, part) => {
  try { element?.rendNode?.setAttribute('data-mm-plane-part', part); } catch { /* not drawn */ }
};

/** Is the surface behind the graph dark? Decides the line palette. */
const isDarkSurface = (element) => {
  try {
    const match = window.getComputedStyle(element).backgroundColor.match(/\d+(\.\d+)?/g);
    if (!match) return false;
    const [r, g, b] = match.map(Number);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.45;
  } catch {
    return false;
  }
};

const coarsePointer = () => {
  try { return window.matchMedia?.('(pointer: coarse)')?.matches === true; } catch { return false; }
};

// A slider runs from −10 to 10 in tenths (sliderReach, graphingCalculatorState.js); wider when its number was typed past that.
const sliderRange = (value, held) => {
  const reach = sliderReach(value, held);
  return { min: -reach, max: reach, step: 0.1 };
};

// Where a student types or picks an answer: a text box, a list, an editable area, or a role that is one.
const NOT_ENTRY_INPUTS = new Set(['button', 'submit', 'reset', 'image', 'hidden', 'range', 'color', 'file']);
const isAnswerEntry = (element) => {
  const tag = String(element?.tagName || '').toLowerCase();
  if (tag === 'textarea' || tag === 'select') return true;
  if (tag === 'input') return !NOT_ENTRY_INPUTS.has(String(element.type || 'text').toLowerCase());
  if (element?.isContentEditable) return true;
  return ['textbox', 'combobox', 'spinbutton', 'radio', 'checkbox'].includes(element?.getAttribute?.('role'));
};

// A hidden row draws nothing and has no points: to the graph it is an empty row.
const HIDDEN_ENTRY = Object.freeze({ kind: ENTRY_KINDS.EMPTY, text: '' });

// The rule a table made from a line follows: the line's right side (y = 2x + 3 gives 2x + 3). None for a line
// that was solved for y (2x + 3y = 6), which has no right side to copy.
const ruleOf = (text, entry) => {
  if (entry?.kind !== ENTRY_KINDS.FUNCTION || entry.solvedForY) return '';
  const at = String(text).indexOf('=');
  return at >= 0 ? String(text).slice(at + 1) : String(text);
};

/** What a row says about itself: read aloud for every row, shown for a value, an error or an equation. */
const describeEntry = (entry, row, number, keyPoints, solutions) => {
  if (!entry || entry.kind === ENTRY_KINDS.EMPTY) return '';
  const color = rowColor(row.color).name;
  // How many solutions only where keyPoints and solutions are on; otherwise one caption for every equation.
  if (entry.kind === ENTRY_KINDS.EQUATION) return equationCaption(entry, `${color} line`, { keyPoints, solutions });
  if (entry.kind === ENTRY_KINDS.ERROR) return entry.error;
  if (entry.kind === ENTRY_KINDS.VALUE) return `= ${formatNumber(entry.value)}`;
  // A letter given other letters' numbers (c = 5h + 20) or a sum (a = 2 + 3) shows its value: no slider, so a drag
  // never overwrites what was typed.
  if (entry.kind === ENTRY_KINDS.SLIDER && !entry.adjustable) return `= ${formatNumber(entry.value)}`;
  if (entry.kind === ENTRY_KINDS.SLIDER) return `${entry.name} is ${formatNumber(entry.value)}. Move the slider or type a number.`;
  if (row.hidden) return 'Hidden: not on the graph.';
  if (entry.kind === ENTRY_KINDS.POINTS) {
    const count = entry.points.length;
    return count ? `${count} ${count === 1 ? 'point' : 'points'} plotted in ${color}, numbered ${number} on the graph.` : '';
  }
  if (entry.kind === ENTRY_KINDS.INEQUALITY) return `${regionWords(entry)}, in ${color}, numbered ${number} on the graph.`;
  if (entry.fit) {
    const found = entry.fit.names.map((name, index) => `${name} is ${formatNumber(entry.fit.values[index])}`).join(', ');
    return `Fitted to table ${entry.fit.table}: ${found}. Drawn in ${color}, numbered ${number} on the graph.`;
  }
  if (entry.kind === ENTRY_KINDS.VERTICAL) return `Vertical line at x = ${formatNumber(entry.x)}, drawn in ${color} and numbered ${number} on the graph.`;
  return `Graphed in ${color}, numbered ${number} on the graph.`;
};

/**
 * @param available     whether this item offers the graphing calculator
 *                      (secureExamTools.js). False hides it and keeps the lines.
 * @param onOpened      optional: () => void each time the student opens it
 * @param onOpenChange  optional: (open) => void on every open and close — the
 *                      container pads the question column (useExamToolRoom)
 * @param prefetch      start loading JSXGraph in the background (default on)
 * @param onTabOut      optional: (panel, forward) => void, for a host that
 *                      keeps Tab inside itself (the secure exam): Tab past the
 *                      panel's last control, or Shift+Tab before its first,
 *                      hands focus to the host (examToolDrawerHooks.js)
 */
export default function GraphingCalculatorPanel({
  available = true,
  onOpened = null,
  onOpenChange = null,
  label = 'Graphing calculator',
  launcherStyle = null,
  defaultOpen = false,
  prefetch = true,
  // Optional, for a host with its own control (QuestionEngine's work bar):
  // a boolean makes the open state the host's; false hides the launcher.
  open: openProp = undefined,
  showLauncher = true,
  // Optional: the gray points of the selected line (its intercepts, minimum
  // and maximum), and where two lines meet.
  keyPoints = false,
  // Optional, and only with keyPoints: where two lines meet, an equation's
  // solution point, and how many solutions it has. Never on assessment work
  // (calculatorPolicy.js calculatorSolutionHintsShown).
  solutionHints = false,
  // Optional: keep the list under this key for the rest of the assignment
  // (graphingLineMemory.js; an ordinary assignment's panel is mounted per
  // question).
  keepLinesKey = null,
  onTabOut = null,
  // 'docked' (beside the question: a secure practice test's) or 'floating':
  // a movable, resizable 604×604 panel at the lower-left, full screen on a
  // phone (the STAAR screen's and an ordinary assignment's).
  layout = 'docked',
  // Optional: () => void. The host has more than one calculator (the STAAR
  // screen's chooser): the header offers the way back to choose again.
  onSwitchCalculator = null,
  // Where a floating panel first opens: 'bottom-left' on the STAAR screen (as the test's does), 'bottom-right' on an
  // ordinary assignment, so it does not open over the answer box. Same size and behaviour either way.
  openCorner = 'bottom-left',
}) {
  const baseId = `mm-graphing-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const solutions = keyPoints === true && solutionHints === true;
  const narrow = useNarrowScreen();
  const [open, setOpenState] = useState(Boolean(typeof openProp === 'boolean' ? openProp : defaultOpen));
  // The list: its rows, and every change to it as a step that can be undone.
  const [calculator, dispatch] = useReducer(calculatorReducer, keepLinesKey, (key) => createCalculatorState(readGraphingRows(key)));
  const lines = calculator.rows;
  useEffect(() => {
    writeGraphingRows(keepLinesKey, rowsToKeep(calculator));
    // A technique item hears the calculator's state when a step closes (the student left the line, or
    // added, split, hid or removed one), never while a line is being typed in: no key press reaches it.
    if (globalThis.__CALCULATOR_TECHNIQUES__ && calculator.lastEdit === null) emitTechniqueEvent({ type: 'state', ...readTechniqueSnapshot() });
  }, [keepLinesKey, calculator]);
  const [angleMode, setAngleMode] = useState(ANGLE_MODES.RADIANS);
  const [view, setView] = useState(() => [...DEFAULT_VIEWPORT]);
  const [boardState, setGraphState] = useState('idle');
  const [retry, setRetry] = useState(0);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  // A plotted point the student tapped: its coordinates show beside it.
  const [tappedPoint, setTappedPoint] = useState(null);
  // The traced point: an x on the selected line (tapped, or moved by arrow keys).
  const [traceX, setTraceX] = useState(null);
  const [dark, setDark] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  // The selected line (its id) shows its gray points; one of them, tapped,
  // shows its coordinates (its key).
  const [selectedLine, setSelectedLine] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [boardSize, setBoardSize] = useState({ width: 0, height: 0 });
  // Ready to be drawn on: not while the graph has no size, and again when it has one, so the lines are drawn then.
  const graphState = boardState === 'ready' && !(boardSize.width > 0 && boardSize.height > 0) ? 'no-room' : boardState;
  const [windowDraft, setWindowDraft] = useState(null);
  const [windowError, setWindowError] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editList, setEditList] = useState(false);
  const [listHidden, setListHidden] = useState(false);
  const [keysOpen, setKeysOpen] = useState(() => typeof window !== 'undefined' && coarsePointer());
  const [touch] = useState(() => typeof window !== 'undefined' && coarsePointer());
  const [sideBySide, setSideBySide] = useState(true);
  const floating = layout === 'floating';
  const [position, setPositionState] = useState(() => floatingMemory.position);
  const [panelSize, setPanelSizeState] = useState(() => floatingMemory.size);
  const [expanded, setExpanded] = useState(false);
  const setPosition = (next) => { floatingMemory.position = next; setPositionState(next); };
  const setPanelSize = (next) => { floatingMemory.size = next; setPanelSizeState(next); };
  const resizeRef = useRef(null);
  const [viewportSize, setViewportSize] = useState(() => (typeof window === 'undefined' ? { width: 620, height: 620 } : { width: window.innerWidth, height: window.innerHeight }));
  const dragRef = useRef(null);
  const cornerRef = useRef(CALCULATOR_CORNERS.includes(openCorner) ? openCorner : CALCULATOR_CORNERS[1]);

  const launcherRef = useRef(null);
  const addButtonRef = useRef(null);
  const panelRef = useRef(null);
  const workRef = useRef(null);
  const boardBoxRef = useRef(null);
  const boardRef = useRef(null);
  const drawnRef = useRef([]);
  const tracedRef = useRef([]);
  const regionsRef = useRef([]);
  const viewRef = useRef(view);
  viewRef.current = view;
  // What a technique item reads at submit: the lines, the window and the angle mode, now. Set on
  // every render, so once the panel closes the last one still answers with what it last showed,
  // until another calculator opens (techniqueObserverBus.js).
  if (globalThis.__CALCULATOR_TECHNIQUES__) setTechniqueSnapshotSource(() => techniqueSnapshot(calculator.rows, viewRef.current, angleMode));
  // The view is the default one until the student moves it.
  const atHomeRef = useRef(true);
  const sizeRef = useRef(boardSize);
  const descriptionRef = useRef('');
  const lineHandles = useRef(new Map());
  const activeLineRef = useRef(null);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const openRef = useRef(open);
  openRef.current = open;
  // Without a launcher, closing hands focus back to whatever opened the panel —
  // also when the panel first arrives already open (its lazy chunk loaded after
  // the student pressed the control), when focus is still on that control.
  const returnFocusRef = useRef(open && typeof document !== 'undefined' ? document.activeElement : null);
  const toolbarOffset = useExamToolbarOffset(launcherRef, open);

  const setOpen = useCallback((next) => {
    if (next === openRef.current) return;
    if (next && typeof document !== 'undefined') returnFocusRef.current = document.activeElement;
    openRef.current = next;
    setOpenState(next);
    onOpenChangeRef.current?.(next);
    // The reference sheet steps aside where the two cannot share the screen.
    if (next && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EXAM_TOOL_OPEN_EVENT, { detail: { tool: TOOL } }));
  }, []);

  // A host that owns the open state opens and closes the panel, in the same
  // drawing as the press that asked: a key pressed next finds it open.
  useLayoutEffect(() => {
    if (typeof openProp === 'boolean') setOpen(openProp);
  }, [openProp, setOpen]);

  // The reference sheet opened where there is no room for both: close,
  // leaving focus with the sheet the student just opened.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const yieldTo = (event) => {
      if (openRef.current && examToolYieldsTo(TOOL, event?.detail?.tool, window.innerWidth)) setOpen(false);
    };
    window.addEventListener(EXAM_TOOL_OPEN_EVENT, yieldTo);
    return () => window.removeEventListener(EXAM_TOOL_OPEN_EVENT, yieldTo);
  }, [setOpen]);

  const parsed = useMemo(
    // A fit to a table (y1 ~ mx1 + b) is worked out only where the calculator policy's solution hints are on
    // (`solutions`: key points AND solutionHints): a fitted line is the answer to a question that asks for one, so
    // never on an exit ticket, a quiz, a test or a secure exam (whose panel gets key points but never solutionHints).
    () => parseCalculatorRows(lines, { angleMode, regression: solutions === true }),
    [lines, angleMode, solutions],
  );
  // What is on the graph: every row that is not hidden. Points, crossings and
  // the tap on a line read this, so a hidden row has none.
  const shown = useMemo(
    () => parsed.map((entry, index) => (lines[index]?.hidden ? HIDDEN_ENTRY : entry)),
    [parsed, lines],
  );
  // The letters that have a number or name a function somewhere on the list: no slider is offered for those.
  // (A line that starts "c =" defines c even while it has no number yet: c = 5h + 20 before h has one.)
  const definedLetters = useMemo(() => new Set(parsed.flatMap((entry, index) => [
    entry.kind === ENTRY_KINDS.SLIDER ? entry.name : null, entry.defines || null, isTable(lines[index]) ? null : letterDefinedBy(lines[index]?.text),
  ]).filter(Boolean)), [parsed, lines]);
  // The slider being held or stepped, and the reach its range had when that began (sliderReach).
  const [heldSlider, setHeldSlider] = useState(null);
  // The board's tap handler reads the lines as they are now.
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const linesRef = useRef(lines);
  linesRef.current = lines;

  // Not offered on this item: close, keep the lines for the next item that is.
  useEffect(() => {
    if (!available && open) setOpen(false);
  }, [available, open, setOpen]);

  // Load the graph library while the student is still reading the question.
  useEffect(() => {
    if (!available || !prefetch) return undefined;
    const start = () => { loadJsxGraph().catch(() => {}); };
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(start, { timeout: 4000 });
      return () => window.cancelIdleCallback?.(handle);
    }
    const timer = window.setTimeout(start, 1500);
    return () => window.clearTimeout(timer);
  }, [available, prefetch]);

  // The line colours follow the theme the panel is drawn in.
  useEffect(() => {
    if (open && panelRef.current) setDark(isDarkSurface(panelRef.current));
  }, [open]);
  const tone = useCallback((line) => (dark ? rowColor(line?.color).dark : rowColor(line?.color).light), [dark]);

  // WHERE THE FOCUS GOES NEXT, once the row it is for is on the page. A row added by Enter, by the Add menu
  // or by a table, a row left after a removal, are not in the page until React has drawn the change. The
  // focus used to wait for the next animation frame, and a frame that comes late (a loaded Chromebook
  // redrawing a graph) let a quick typist's first key land in the row they had just left. So the request is
  // kept and carried out as soon as the change is drawn, before the browser takes the next key; the frame is
  // only the backstop for a row that was there already (nothing is drawn for it) and for a row that never
  // comes, where `orElse` says where the focus goes.
  const pendingFocusRef = useRef(null);
  const carryOutFocus = useCallback((final) => {
    const want = pendingFocusRef.current;
    if (!want) return;
    const target = want.cell
      ? panelRef.current?.querySelector(`[data-graphing-row-id="${want.id}"] [data-cell="${want.cell}"]`)
      : lineHandles.current.get(want.id);
    if (target) {
      pendingFocusRef.current = null;
      target.focus();
    } else if (final) {
      pendingFocusRef.current = null;
      if (want.orElse) (addButtonRef.current || panelRef.current)?.focus();
    }
  }, []);
  // After every drawing of the panel; it does nothing when nothing is waiting.
  useLayoutEffect(() => { carryOutFocus(false); });
  const requestFocus = useCallback((want) => {
    pendingFocusRef.current = want;
    window.requestAnimationFrame?.(() => { if (pendingFocusRef.current === want) carryOutFocus(true); });
  }, [carryOutFocus]);
  const focusLine = useCallback((id) => requestFocus({ id }), [requestFocus]);

  // Focus moves into the panel when it opens.
  useEffect(() => {
    if (!open) return;
    const first = lineHandles.current.get(lines[0]?.id);
    window.requestAnimationFrame?.(() => {
      if (first) first.focus();
      else {
        try { panelRef.current?.focus({ preventScroll: true }); } catch { panelRef.current?.focus(); }
      }
    });
  // Only on opening; typing must not pull focus back to the first line.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Wide enough for the list beside the graph?
  useEffect(() => {
    const work = workRef.current;
    if (!open || !work) return undefined;
    const measure = () => setSideBySide(work.clientWidth >= SIDE_BY_SIDE_FROM);
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(work);
    return () => observer.disconnect();
  }, [open]);

  // The board: created when the panel opens, freed when it closes.
  useEffect(() => {
    if (!open || !available) return undefined;
    let cancelled = false;
    let board = null;
    let library = null;
    setGraphState('loading');
    loadJsxGraph().then((JXG) => {
      const box = boardBoxRef.current;
      if (cancelled || !box) return;
      library = JXG;
      const darkSurface = isDarkSurface(box);
      const axisColor = readToken(box, '--mm-text-muted', darkSurface ? '#b4bdca' : '#5f6368');
      const gridColor = readToken(box, '--mm-border', darkSurface ? '#3c4250' : '#dadce0');
      const textColor = readToken(box, '--mm-text', darkSurface ? '#d7dce5' : '#3c4043');
      const axis = {
        strokeColor: axisColor,
        highlight: false,
        ticks: {
          strokeColor: gridColor,
          strokeOpacity: 1,
          majorHeight: -1,
          minorTicks: 0,
          insertTicks: true,
          ticksDistance: 2,
          // JSXGraph appends its own px unit to fontSize; tick labels scale with the graph.
          label: { strokeColor: textColor, fontSize: 11, highlight: false }, // px-to-rem-ignore
        },
      };
      board = JXG.JSXGraph.initBoard(box, {
        boundingBox: [...viewRef.current],
        keepAspectRatio: false,
        axis: true,
        defaultAxes: { x: axis, y: axis },
        showCopyright: false,
        showNavigation: false,
        showInfobox: false,
        pan: { enabled: true, needShift: false, needTwoFingers: false },
        zoom: { enabled: true, wheel: true, needShift: false, pinch: true, min: 0.0005, max: 5000 },
        keyboard: { enabled: false },
        // The panel tells the board its size (boardToDraw): JSXGraph's own watch drops the second of two quick changes.
        resize: { enabled: false },
      });
      ['x', 'y'].forEach((key) => {
        markPlanePart(board.defaultAxes?.[key], 'axis');
        // Ticks the height of the board: its grid.
        markPlanePart(board.defaultAxes?.[key]?.defaultTicks, 'grid');
      });
      board.on('boundingbox', () => {
        const next = board.getBoundingBox();
        if (!Array.isArray(next) || !next.every(Number.isFinite)) return;
        setView((current) => (current.every((value, index) => value === next[index]) ? current : [...next]));
      });
      // A press that lets go where it began, with the view unmoved (not a pan
      // or a pinch): on a line it selects the line and traces it there
      // (TL18); on empty graph it lets go of the line.
      let press = null;
      board.on('down', (event) => {
        const [x, y] = board.getUsrCoordsOfMouse(event);
        press = { x, y, clientX: event?.clientX, clientY: event?.clientY, view: board.getBoundingBox().join() };
      });
      board.on('up', (event) => {
        const start = press;
        press = null;
        if (!start || !Number.isFinite(start.x) || !Number.isFinite(start.clientX)) return;
        const moved = Math.hypot((event?.clientX ?? start.clientX) - start.clientX, (event?.clientY ?? start.clientY) - start.clientY);
        if (moved > 6 || board.getBoundingBox().join() !== start.view) return;
        const [left, top, right, bottom] = board.getBoundingBox();
        const scale = {
          unitsPerPixelX: (right - left) / Math.max(1, box.clientWidth),
          unitsPerPixelY: (top - bottom) / Math.max(1, box.clientHeight),
        };
        // A plotted point first (it sits on top of any line through it): its row is selected and it shows its coordinates.
        const plotted = nearestPlottedPoint(shownRef.current, { x: start.x, y: start.y }, scale);
        if (plotted) {
          setSelectedLine(linesRef.current[plotted.index]?.id ?? null);
          setSelectedPoint(null);
          setTraceX(null);
          setTappedPoint(plotted.point);
          setAnnouncement(`Point ${pointLabel(plotted.point)} on line ${plotted.index + 1}.`);
          return;
        }
        setTappedPoint(null);
        const hit = nearestLine(shownRef.current, { x: start.x, y: start.y }, scale);
        setSelectedLine(hit === null ? null : linesRef.current[hit]?.id ?? null);
        setSelectedPoint(null);
        const traced = hit === null ? '' : tapTraceText(start.x, (right - left) / Math.max(1, box.clientWidth));
        setTraceX(traced === '' ? null : Number(traced));
      });
      // JSXGraph names its box a "region" with an empty label: it stays the picture this panel describes.
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', descriptionRef.current);
      boardRef.current = board;
      setGraphState('ready');
    }).catch(() => {
      if (!cancelled) setGraphState('failed');
    });
    return () => {
      cancelled = true;
      drawnRef.current = [];
      tracedRef.current = [];
      regionsRef.current = [];
      boardRef.current = null;
      // Not ready any more: the lines are drawn when this turns 'ready'. Left
      // so, a reopened panel's 'loading' and 'ready' came together (its code
      // is loaded by then), nothing changed, and its graph had no lines.
      setGraphState('idle');
      if (board && library) {
        try { library.JSXGraph.freeBoard(board); } catch { /* already gone */ }
      }
    };
  }, [open, available, retry]);

  const boardToDraw = () => {
    const board = boardRef.current;
    const box = boardBoxRef.current;
    if (!board || graphState !== 'ready' || !hasRoom(box)) return null;
    // The board follows the box: another size, or none until now, is taken up before anything is drawn on it.
    if (board.canvasWidth !== box.clientWidth || board.canvasHeight !== box.clientHeight) {
      board.resizeContainer(box.clientWidth, box.clientHeight, true, true);
      board.setBoundingBox(viewRef.current, false);
    }
    return board;
  };

  // Draw every graphable line. JSXGraph is handed functions, never text.
  useEffect(() => {
    const board = boardToDraw();
    if (!board) return;
    board.suspendUpdate();
    drawnRef.current.forEach((element) => {
      try { board.removeObject(element); } catch { /* already removed */ }
    });
    drawnRef.current = [];
    shown.forEach((entry, index) => {
      const look = { strokeColor: tone(lines[index]), strokeWidth: 2.5, highlight: false, fixed: true, withLabel: false };
      if (entry.kind === ENTRY_KINDS.FUNCTION) {
        const y = (x) => {
          const value = entry.evaluate(x);
          return value === null ? NaN : value;
        };
        const graph = board.create('functiongraph', [y], look);
        markPlanePart(graph, 'line');
        graph.mmLineIndex = index;
        drawnRef.current.push(graph);
      } else if (entry.kind === ENTRY_KINDS.EQUATION) {
        // Both sides of an equation, each a graph of its own, in its colour.
        entry.sides.forEach((side) => {
          const y = (x) => {
            const value = side.evaluate(x);
            return value === null ? NaN : value;
          };
          const graph = board.create('functiongraph', [y], look);
          markPlanePart(graph, 'line');
          graph.mmLineIndex = index;
          drawnRef.current.push(graph);
        });
      } else if (entry.kind === ENTRY_KINDS.VERTICAL && entry.includes) {
        // A piece of a vertical line (x = 3 {0 ≤ y ≤ 5}): up the screen, drawn only where the restriction holds.
        const graph = board.create('curve', [
          () => entry.x,
          (t) => (entry.includes(t) ? t : NaN),
          () => board.getBoundingBox()[3],
          () => board.getBoundingBox()[1],
        ], look);
        markPlanePart(graph, 'line');
        graph.mmLineIndex = index;
        drawnRef.current.push(graph);
      } else if (entry.kind === ENTRY_KINDS.VERTICAL) {
        // c + a·x + b·y = 0 is the line x = entry.x.
        const graph = board.create('line', [-entry.x, 1, 0], { ...look, straightFirst: true, straightLast: true });
        markPlanePart(graph, 'line');
        graph.mmLineIndex = index;
        drawnRef.current.push(graph);
      } else if (entry.kind === ENTRY_KINDS.INEQUALITY) {
        // The boundary: dashed where the line is not part of the region (< and >), solid for ≤ and ≥.
        const edge = { ...look, dash: entry.strict ? 2 : 0 };
        const { boundary } = entry;
        const graph = boundary.kind === ENTRY_KINDS.VERTICAL
          ? board.create('line', [-boundary.x, 1, 0], { ...edge, straightFirst: true, straightLast: true })
          : board.create('functiongraph', [(x) => {
            const value = boundary.evaluate(x);
            return value === null ? NaN : value;
          }], edge);
        markPlanePart(graph, 'line');
        graph.mmLineIndex = index;
        drawnRef.current.push(graph);
      } else if (entry.kind === ENTRY_KINDS.POINTS) {
        // Plotted points (a typed point, a table): numbers the model read, never the typed text.
        entry.points.forEach(({ x, y }) => {
          const dot = board.create('point', [x, y], {
            name: '', withLabel: false, fixed: true, highlight: false, showInfobox: false, size: 4, strokeColor: look.strokeColor, fillColor: look.strokeColor,
          });
          markPlanePart(dot, 'closed');
          drawnRef.current.push(dot);
        });
      }
    });
    board.unsuspendUpdate();
  }, [shown, lines, graphState, tone]);

  // The shaded side of each inequality, for the part of the plane on screen:
  // drawn again as the view moves, under the lines.
  useEffect(() => {
    const board = boardToDraw();
    if (!board) return;
    board.suspendUpdate();
    regionsRef.current.forEach((element) => {
      try { board.removeObject(element); } catch { /* already removed */ }
    });
    regionsRef.current = [];
    shown.forEach((entry, index) => {
      inequalityRegions(entry, view).forEach(({ xs, ys }) => {
        const color = tone(lines[index]);
        const region = board.create('curve', [xs, ys], {
          strokeWidth: 0, strokeOpacity: 0, fillColor: color, fillOpacity: 0.2, highlight: false, fixed: true, withLabel: false, layer: 2,
        });
        markPlanePart(region, 'shade');
        regionsRef.current.push(region);
      });
    });
    board.unsuspendUpdate();
  }, [shown, lines, view, graphState, tone]);

  // The selected line is drawn bolder, as on the test-day calculator.
  const selectedIndex = lines.findIndex((line) => line.id === selectedLine);
  useEffect(() => {
    const board = boardToDraw();
    if (!board) return;
    board.suspendUpdate();
    drawnRef.current.forEach((graph) => {
      if (graph.mmLineIndex === undefined) return; // a plotted point
      try { graph.setAttribute({ strokeWidth: graph.mmLineIndex === selectedIndex ? 4 : 2.5 }); } catch { /* removed */ }
    });
    board.unsuspendUpdate();
  }, [selectedIndex, shown, lines, graphState, tone]);

  // The board's size, for placing the gray points over it.
  useEffect(() => {
    const box = boardBoxRef.current;
    if (!open || !box) return undefined;
    const measure = () => setBoardSize((current) => (
      current.width === box.clientWidth && current.height === box.clientHeight ? current : { width: box.clientWidth, height: box.clientHeight }
    ));
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [open, graphState]);

  const applyView = useCallback((next) => {
    setView(next);
    if (hasRoom(boardBoxRef.current)) boardRef.current?.setBoundingBox(next, false);
  }, []);

  // The view for the graph's shape: the default one (x from −10 to 10, square
  // units) until the student moves it; after that x keeps its range and y its
  // scale when the graph changes size (the list hidden, the keys opened).
  useEffect(() => {
    const before = sizeRef.current;
    if (!(boardSize.width > 0) || !(boardSize.height > 0)) return;
    // The last size with room: a graph that had none for a while comes back to the same scale.
    sizeRef.current = boardSize;
    boardToDraw();
    if (atHomeRef.current) applyView(homeViewport(boardSize));
    else if (before.width > 0 && before.height > 0) applyView(resizeViewport(viewRef.current, before, boardSize));
  // Only when the size changes: moving the view is not a reason to reset it.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardSize, graphState]);
  const home = homeViewport(boardSize);
  const atHome = sameViewport(view, home);
  useEffect(() => { atHomeRef.current = atHome; }, [atHome]);

  // The Window boxes show the view as it is, whenever it moves.
  useEffect(() => {
    const [left, top, right, bottom] = view;
    setWindowDraft({ xMin: labelNumber(left), xMax: labelNumber(right), yMin: labelNumber(bottom), yMax: labelNumber(top) });
  }, [view]);

  // A floating panel keeps inside the window as the window changes.
  useEffect(() => {
    if (!floating || typeof window === 'undefined') return undefined;
    const resize = () => setViewportSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [floating]);

  // Focus that lands outside the open floating panel, on something it covers, is uncovered (uncoverRef, below).
  useEffect(() => {
    if (!open || !floating || typeof document === 'undefined') return undefined;
    const onFocusIn = (event) => uncoverRef.current?.(event.target);
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, [open, floating]);

  // The traced point, on the selected line, in that line's colour.
  const tracedEntry = selectedIndex >= 0 && shown[selectedIndex]?.kind === ENTRY_KINDS.FUNCTION ? shown[selectedIndex] : null;
  const tracedY = tracedEntry && traceX !== null ? evaluateAt(tracedEntry, traceX) : null;
  const tracedColor = selectedIndex >= 0 ? tone(lines[selectedIndex]) : null;
  useEffect(() => {
    const board = boardToDraw();
    if (!board) return;
    board.suspendUpdate();
    tracedRef.current.forEach((element) => {
      try { board.removeObject(element); } catch { /* already removed */ }
    });
    tracedRef.current = [];
    if (tracedY !== null) {
      const traced = board.create('point', [traceX, tracedY], {
        name: '', withLabel: false, fixed: true, highlight: false, showInfobox: false, size: 4, strokeColor: tracedColor, fillColor: tracedColor,
      });
      markPlanePart(traced, 'closed');
      tracedRef.current.push(traced);
      // A traced point (the arrow keys, or a tap on a line): the keyboard's way to a point.
      if (globalThis.__CALCULATOR_TECHNIQUES__) emitTechniqueEvent({ type: 'point-tapped', kind: 'traced', lineIds: [linesRef.current[selectedIndex]?.id], x: traceX, y: tracedY, via: 'trace', window: techniqueSnapshot([], viewRef.current).window });
    }
    board.unsuspendUpdate();
  }, [traceX, tracedY, tracedColor, graphState]);

  // Say the line being typed in, once the student pauses.
  const activeIndex = lines.findIndex((line) => line.id === activeLineRef.current);
  const activeStatus = activeIndex >= 0 ? describeEntry(parsed[activeIndex], lines[activeIndex], activeIndex + 1, keyPoints, solutions) : '';
  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => setAnnouncement(activeStatus ? `Line ${activeIndex + 1}: ${activeStatus}` : ''), 900);
    return () => window.clearTimeout(timer);
  }, [open, activeStatus, activeIndex]);

  const updateLine = (id, text) => dispatch({ type: 'setText', id, text });

  const addTable = (afterId = null, formula = '') => {
    if (!canAddRow(calculator)) return;
    const id = calculator.nextId;
    dispatch({ type: 'addTable', afterId, formula });
    if (globalThis.__CALCULATOR_TECHNIQUES__) emitTechniqueEvent({ type: 'table-opened', tableId: id });
    activeLineRef.current = id;
    setSelectedLine(id);
    setAnnouncement(formula ? 'Table added under the line. Type your own x values.' : 'Table added. Type x and y values to plot points.');
    requestFocus({ id, cell: 'x-0' });
  };
  // Zoom to fit: every plotted point on screen.
  const plottedPoints = shown.flatMap((entry) => (entry.kind === ENTRY_KINDS.POINTS ? entry.points : []));
  const fitted = fitViewport(plottedPoints);
  // The tapped point's label goes when the point does (a cell retyped, its row hidden or deleted).
  const labelledPoint = tappedPoint && plottedPoints.some((point) => point.x === tappedPoint.x && point.y === tappedPoint.y) ? tappedPoint : null;

  const addLine = (afterId = null) => {
    if (!canAddRow(calculator)) return;
    const id = calculator.nextId;
    dispatch({ type: 'add', afterId });
    activeLineRef.current = id;
    focusLine(id);
  };

  // The button pressed goes with its line, so focus moves to the line before
  // (or the one after, or a fresh empty line) instead of dropping to the page
  // — where Escape would no longer reach the panel.
  const removeLine = (id) => {
    const index = lines.findIndex((line) => line.id === id);
    const remaining = lines.filter((line) => line.id !== id);
    // The last line is emptied, not removed: its place is taken by a new one.
    const targetId = remaining.length ? remaining[Math.min(Math.max(0, index - 1), remaining.length - 1)].id : calculator.nextId;
    dispatch({ type: 'remove', id });
    activeLineRef.current = targetId;
    requestFocus({ id: targetId, orElse: true });
  };

  const undo = () => {
    if (!canUndo(calculator)) return;
    dispatch({ type: 'undo' });
    setAnnouncement('Undone.');
  };
  const redo = () => {
    if (!canRedo(calculator)) return;
    dispatch({ type: 'redo' });
    setAnnouncement('Done again.');
  };
  const clearAll = () => {
    dispatch({ type: 'clear' });
    setSelectedLine(null);
    setSelectedPoint(null);
    setTraceX(null);
    setEditList(false);
    setAnnouncement('All lines cleared. Undo brings them back.');
    activeLineRef.current = calculator.nextId;
    focusLine(calculator.nextId);
  };

  // A key on the calculator's own keypad types into the line the student is on.
  const pressKey = (key) => {
    const id = lines.some((line) => line.id === activeLineRef.current) ? activeLineRef.current : lines[lines.length - 1]?.id;
    const handle = lineHandles.current.get(id);
    if (!handle) return;
    handle.focus();
    handle.press(key);
  };

  // Graph each side as its own line: 2x + 3 = 7 becomes y = 2x + 3 and y = 7,
  // the two lines a student intersects on STAAR.
  const splitEquation = (id) => {
    const index = lines.findIndex((line) => line.id === id);
    const entry = parsed[index];
    if (entry?.kind !== ENTRY_KINDS.EQUATION || lines.length >= GRAPHING_LIMITS.maxEntries) return;
    const texts = entry.sides.map((side) => `y=${side.text}`);
    dispatch({ type: 'split', id, texts });
    if (globalThis.__CALCULATOR_TECHNIQUES__) emitTechniqueEvent({ type: 'line-split', lineIds: [id, calculator.nextId] });
    setSelectedLine(id);
    setSelectedPoint(null);
    setAnnouncement(`Line ${index + 1} is now y = ${entry.sides[0].text}, and line ${index + 2} is y = ${entry.sides[1].text}.`);
    focusLine(id);
  };

  const applyWindow = (event) => {
    event?.preventDefault?.();
    const read = (key) => readNumberEntry(windowDraft?.[key] ?? '', { angleMode });
    const result = viewportFromWindow({ xMin: read('xMin'), xMax: read('xMax'), yMin: read('yMin'), yMax: read('yMax') });
    if (result.error) {
      setWindowError(result.error);
      return;
    }
    setWindowError('');
    applyView(result.box);
    if (globalThis.__CALCULATOR_TECHNIQUES__) emitTechniqueEvent({ type: 'window-set', window: techniqueSnapshot([], result.box).window });
  };
  const goHome = () => {
    setWindowError('');
    applyView(home);
  };

  // The graph by keyboard: left and right move the traced point along the
  // selected line (or the view, with no line to trace), up and down move the
  // view, + and − zoom, Home is the default view.
  const boardKeys = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target !== event.currentTarget) return;
    const horizontal = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const vertical = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0;
    if (horizontal && tracedEntry) {
      event.preventDefault();
      const x = traceStepX(traceX, horizontal, view, { fine: event.shiftKey });
      setTraceX(x);
      setSelectedPoint(null);
      const y = evaluateAt(tracedEntry, x);
      setAnnouncement(`Line ${selectedIndex + 1}: (${formatNumber(x)}, ${formatNumber(y)})`);
    } else if (horizontal || vertical) {
      event.preventDefault();
      applyView(panViewport(view, horizontal * 0.1, vertical * 0.1));
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      applyView(zoomViewport(view, 0.5));
    } else if (event.key === '-') {
      event.preventDefault();
      applyView(zoomViewport(view, 2));
    } else if (event.key === 'Home') {
      event.preventDefault();
      goHome();
    }
  };

  // The floating panel: how big it is, where it is, and how it moves. Full
  // size fills the window; back to small it is where and as big as it was.
  const window_ = { viewportWidth: viewportSize.width, viewportHeight: viewportSize.height };
  const sized = expanded
    ? { width: Math.max(0, viewportSize.width - 2 * GRAPHING_PANEL_SIZE.margin), height: Math.max(0, viewportSize.height - 2 * GRAPHING_PANEL_SIZE.margin) }
    : clampCalculatorSize({ ...(panelSize || GRAPHING_PANEL_SIZE), ...window_ });
  // The new student view's question frame opens it beside the work, in a size that fits there, until the student moves
  // or resizes it (next/questionCalculatorPlace.js). None on a phone, at full size, or with that view off.
  const room = globalThis.__NEW_STUDENT_VIEW__ && floating && !narrow && !expanded ? globalThis.mathmasterCalculatorPlace?.dock() ?? null : null;
  const docked = globalThis.__NEW_STUDENT_VIEW__ && room && !position;
  const panelWidth = globalThis.__NEW_STUDENT_VIEW__ && room && !panelSize ? room.width : sized.width;
  const panelHeight = globalThis.__NEW_STUDENT_VIEW__ && room && !panelSize ? room.height : sized.height;
  const panelDimensions = () => ({ panelWidth, panelHeight, ...window_ });
  // It opens at the lower-left on the STAAR screen, over the question, as the test's does; at the lower-right on an
  // ordinary assignment (`openCorner`). Full size always fills the window from its top-left.
  const firstCorner = CALCULATOR_CORNERS.includes(openCorner) ? openCorner : 'bottom-left';
  const placed = globalThis.__NEW_STUDENT_VIEW__ && docked ? { x: room.x, y: room.y } : position && !expanded
    ? clampCalculatorPosition({ ...position, ...panelDimensions() })
    : calculatorCornerPosition(expanded ? 'bottom-left' : firstCorner, { ...panelDimensions(), margin: expanded ? GRAPHING_PANEL_SIZE.margin : 16 });
  // A focused answer box (or anything else focused outside the panel) is never left behind it (WCAG 2.4.11): the
  // panel moves to a corner that leaves it clear, or, where none does, the box is scrolled into view. Not while the
  // student has made it full size or on a phone, where the panel is the whole screen by their choice.
  const placedRef = useRef(placed);
  placedRef.current = placed;
  const uncoverRef = useRef(null);
  uncoverRef.current = (target) => {
    if (!floating || narrow || expanded || !target || panelRef.current?.contains(target)) return;
    if (typeof target.getBoundingClientRect !== 'function' || target === document.body) return;
    // An answer box: somewhere the student types or picks an answer. Not a button: the STAAR chooser's "Graphing
    // Calculator" still holds focus for a moment as this panel opens over it, and must not send the panel away.
    if (!isAnswerEntry(target)) return;
    const box = target.getBoundingClientRect();
    if (!(box.width > 0 || box.height > 0)) return;
    const dims = { ...panelDimensions(), margin: 16 };
    const next = uncoveringCalculatorPosition(box, placedRef.current, dims);
    if (next) {
      if (next.corner) cornerRef.current = next.corner;
      setPosition({ x: next.x, y: next.y });
    }
    // Nowhere clear (a wide box on a short window): scroll the box into the strip above or below the panel.
    if (!next?.clear) {
      const by = calculatorScrollToUncover(box, next || placedRef.current, dims);
      if (by) window.scrollBy?.({ top: by, behavior: 'auto' });
    }
  };
  const startDrag = (event) => {
    if (!floating || narrow || expanded || event.button > 0 || event.target.closest?.('button')) return;
    dragRef.current = { pointerId: event.pointerId, offsetX: event.clientX - placed.x, offsetY: event.clientY - placed.y };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };
  const moveDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setPosition(clampCalculatorPosition({ x: event.clientX - drag.offsetX, y: event.clientY - drag.offsetY, ...panelDimensions() }));
  };
  const endDrag = (event) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };
  // The corner handle: drag it, or use its arrow keys.
  const startResize = (event) => {
    if (event.button > 0) return;
    resizeRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, width: panelWidth, height: panelHeight };
    // Resizing keeps the corner it started from: the panel's place is fixed first.
    setPosition(placed);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };
  const moveResize = (event) => {
    const start = resizeRef.current;
    if (!start || start.pointerId !== event.pointerId) return;
    setPanelSize(clampCalculatorSize({
      width: start.width + event.clientX - start.startX,
      height: start.height + event.clientY - start.startY,
      // No further than the window's edge from where the panel sits.
      viewportWidth: viewportSize.width - placed.x + GRAPHING_PANEL_SIZE.margin,
      viewportHeight: viewportSize.height - placed.y + GRAPHING_PANEL_SIZE.margin,
    }));
  };
  const endResize = (event) => {
    if (resizeRef.current?.pointerId !== event.pointerId) return;
    resizeRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };
  const resizeByKey = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = resizeCalculatorByKey({ width: panelWidth, height: panelHeight }, event, window_);
    if (!next) return;
    event.preventDefault();
    setPanelSize(next);
    setAnnouncement(`Calculator is ${next.width} by ${next.height}.`);
  };
  const moveByKey = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = nudgeCalculatorPosition(placed, event, panelDimensions());
    if (!next) return;
    event.preventDefault();
    setPosition(next);
  };
  const moveToNextCorner = () => {
    cornerRef.current = nextCalculatorCorner(cornerRef.current);
    setPosition(calculatorCornerPosition(cornerRef.current, panelDimensions()));
    setAnnouncement(`Calculator moved to the ${cornerRef.current.replace('-', ' ')} corner.`);
  };

  const close = () => {
    const returnTo = showLauncher ? launcherRef.current : returnFocusRef.current;
    setOpen(false);
    window.requestAnimationFrame?.(() => returnTo?.focus?.({ preventScroll: true }));
  };

  const closeOnEscape = (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    // Escape closes what is open on top first: the graph's settings.
    if (settingsOpen) setSettingsOpen(false);
    else close();
  };
  // On a question, focus goes in a frame after opening, later on a slow
  // device: until then Escape lands on the button that opened the panel, and
  // closes it as well. In the secure exam (showLauncher) the toolbar's button
  // keeps the exam's own Escape (SecureExamContainer.jsx closeToolSheetOnEscape).
  const closeOnEscapeRef = useRef(closeOnEscape);
  closeOnEscapeRef.current = closeOnEscape;
  useLayoutEffect(() => {
    const opener = returnFocusRef.current;
    if (!open || showLauncher || !opener?.matches?.('button')) return undefined;
    const onKeyDown = (event) => closeOnEscapeRef.current(event);
    opener.addEventListener('keydown', onKeyDown);
    return () => opener.removeEventListener('keydown', onKeyDown);
  }, [open, showLauncher]);

  // The exam asks its open tools to close, as Close does: Escape pressed
  // anywhere in the test while a phone's sheet is open (EXAM_TOOL_CLOSE_EVENT).
  // When the question list takes a phone's screen it asks without the way
  // back to this tool's button: focus stays with the list's own toggle.
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open || typeof window === 'undefined') return undefined;
    const closeAsked = (event) => (event?.detail?.returnFocus === false ? setOpen(false) : closeRef.current());
    window.addEventListener(EXAM_TOOL_CLOSE_EVENT, closeAsked);
    return () => window.removeEventListener(EXAM_TOOL_CLOSE_EVENT, closeAsked);
  }, [open, setOpen]);

  // Taken away while open (the exam drops its tools on an item that offers
  // none), it tells its host it closed. A host that still thought it open kept
  // the question padded for it, and on a phone out of reach, with nothing on
  // the screen to close. Development mounts every effect twice: an unmount
  // that is followed at once by a mount is not one.
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      queueMicrotask(() => {
        if (!mountedRef.current && openRef.current) onOpenChangeRef.current?.(false);
      });
    };
  }, []);

  if (!available) return null;

  const graphDescription = (() => {
    const drawn = shown
      .map((entry, index) => ({ entry, index }))
      .filter(({ entry }) => graphsOf(entry).length > 0 || (entry.kind === ENTRY_KINDS.POINTS && entry.points.length > 0))
      .map(({ entry, index }) => {
        const what = entry.kind === ENTRY_KINDS.POINTS ? `the points ${entry.points.slice(0, 8).map(pointLabel).join(', ')}${entry.points.length > 8 ? ' and more' : ''}` : spokenMathText(entry.text);
        return `line ${index + 1}, ${what}, in ${rowColor(lines[index].color).name}`;
      });
    const [left, top, right, bottom] = view;
    const extent = `x from ${formatNumber(left)} to ${formatNumber(right)}, y from ${formatNumber(bottom)} to ${formatNumber(top)}`;
    return drawn.length ? `Graph showing ${drawn.join('; ')}. ${extent}.` : `Empty graph, ${extent}.`;
  })();

  descriptionRef.current = graphDescription;

  // The gray points of the selected line, on screen (keyPoints only); its
  // crossings and an equation's solution with solutions only.
  const points = keyPoints && selectedIndex >= 0 ? pointsOfInterest(shown, selectedIndex, view, { solutions }) : [];
  const pointKey = (point) => `${point.x},${point.y}`;
  const shownPoint = points.find((point) => pointKey(point) === selectedPoint) || null;
  const toScreen = ({ x, y }) => {
    const [left, top, right, bottom] = view;
    return { left: ((x - left) / (right - left)) * boardSize.width, top: ((top - y) / (top - bottom)) * boardSize.height };
  };
  // A label beside a point, kept on the graph: left of a point near the right
  // edge, under a point near the top.
  const labelPlace = (at) => ({
    ...(at.left > boardSize.width * 0.55 ? { right: boardSize.width - at.left + 12 } : { left: at.left + 12 }),
    ...(at.top < 64 ? { top: at.top + 12 } : { bottom: boardSize.height - at.top + 8 }),
  });
  const selectedDraws = selectedIndex >= 0 && graphsOf(shown[selectedIndex]).length > 0;
  const anyDrawn = shown.some((entry) => graphsOf(entry).length > 0);
  const tags = graphState === 'ready' && boardSize.width > 0
    ? shown.map((entry, index) => ({ index, at: lineTagPosition(entry, view, index) })).filter(({ at }) => at)
    : [];

  // Below whatever toolbar the exam sets --mm-exam-toolbar-offset to (0 by
  // default): docked left on a wide screen, as the test-day calculator is; on
  // a phone a sheet that rises no higher than the toolbar's bottom edge.
  const dockedPlacement = narrow
    ? { left: 0, right: 0, bottom: 0, height: 'min(92dvh, calc(100dvh - var(--mm-exam-toolbar-offset, 0px)))', borderRadius: '16px 16px 0 0', borderTop: '1px solid var(--mm-border)' }
    : { top: 'var(--mm-exam-toolbar-offset, 0px)', left: 0, bottom: 0, width: `min(${EXAM_TOOL_DRAWERS[TOOL]}px, 100vw)`, borderRight: '1px solid var(--mm-border)' };
  // Floating: a 604×604 panel where it was put; on a phone, the whole screen.
  const floatingPlacement = narrow
    ? { inset: 0 }
    : { left: placed.x, top: placed.y, width: panelWidth, height: panelHeight, borderRadius: 12, border: '1px solid var(--mm-border-strong, var(--mm-border))' };
  const placement = floating ? floatingPlacement : dockedPlacement;

  return (
    <>
      {showLauncher && <button
        ref={launcherRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${baseId}-panel` : undefined}
        data-graphing-calculator-launcher
        onClick={() => {
          if (!open) onOpened?.();
          setOpen(!open);
        }}
        style={{ ...LAUNCHER, ...(open ? { background: 'var(--mm-primary-soft)' } : null), ...launcherStyle }}
      >
        <span aria-hidden="true">📈</span> {label}
      </button>}
      {/* Portalled to the body: inside a sticky toolbar the panel would be held
          in the toolbar's stacking context, under Work View whatever its own
          layer says. */}
      {open && typeof document !== 'undefined' && createPortal(
        <>
        {onTabOut && <span {...examToolTabEdge('start', panelRef, onTabOut)} />}
        <section
          ref={panelRef}
          id={`${baseId}-panel`}
          role="dialog"
          aria-labelledby={`${baseId}-title`}
          tabIndex={-1}
          data-graphing-calculator={floating ? (narrow ? 'fullscreen' : globalThis.__NEW_STUDENT_VIEW__ && docked ? 'docked' : 'floating') : (narrow ? 'sheet' : 'drawer')}
          // A stop in the host's Tab round (the secure exam's), between the
          // two stops around it.
          data-exam-tool-panel={onTabOut ? TOOL : undefined}
          // Opened from a question's own control, it is a floating tool above
          // Work View, whose dialog then lets focus into it (src/ui/Dialog.jsx),
          // as it does the keypad drawer. Not in the secure exam: there no
          // dialog of the exam's lets focus out to the calculator.
          data-work-view-floating-tool={showLauncher ? undefined : 'graphing-calculator'}
          onKeyDown={closeOnEscape}
          style={{
            position: 'fixed',
            zIndex: EXAM_TOOL_LAYERS[TOOL],
            '--mm-exam-toolbar-offset': toolbarOffset,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            // A floating panel's resize handle sits on its corner, a little outside it; the list and graph clip themselves.
            overflow: floating && !narrow ? 'visible' : 'hidden',
            background: 'var(--mm-surface-raised, var(--mm-surface))',
            color: 'var(--mm-text)',
            boxShadow: 'var(--mm-shadow-lg, 0 8px 28px rgba(0,0,0,.22))',
            outline: 'none',
            textAlign: 'left',
            ...placement,
          }}
        >
          <header
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            data-graphing-drag-handle={floating && !narrow ? '' : undefined}
            style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '4px 8px', background: 'var(--mm-surface-raised, var(--mm-surface))', borderBottom: '1px solid var(--mm-border)', ...(floating && !narrow ? { cursor: 'grab', touchAction: 'none', userSelect: 'none' } : null) }}
          >
            {onSwitchCalculator && (
              <button type="button" data-graphing-switch="" aria-label="Choose a different calculator" title="Choose a different calculator" onClick={onSwitchCalculator} style={{ ...BUTTON, padding: 0, borderRadius: '50%', display: 'grid', placeItems: 'center' }}>
                <SwitchIcon />
              </button>
            )}
            {floating && !narrow && !expanded && (
              <button
                type="button"
                data-graphing-move=""
                aria-label="Move calculator"
                aria-describedby={`${baseId}-move-help`}
                title="Move calculator: drag here, use the arrow keys, or press Enter for the next corner"
                onClick={moveToNextCorner}
                onKeyDown={moveByKey}
                style={{ ...BUTTON, padding: 0, color: 'var(--mm-text-muted)', display: 'grid', placeItems: 'center' }}
              >
                <MoveIcon />
              </button>
            )}
            {floating && !narrow && <span id={`${baseId}-move-help`} hidden>Arrow keys move the calculator. Enter moves it to the next corner.</span>}
            <h2 id={`${baseId}-title`} style={{ margin: 0, marginRight: 'auto', fontSize: 'calc(17 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-strong)' }}>Graphing Calculator</h2>
            {floating && !narrow && (
              <button type="button" data-graphing-expand="" aria-label="Full size" aria-pressed={expanded} title={expanded ? 'Back to small size' : 'Full size'} onClick={() => { setExpanded((value) => !value); setAnnouncement(expanded ? 'Calculator is back to its small size.' : 'Calculator is full size.'); }} style={{ ...BUTTON, padding: 0, display: 'grid', placeItems: 'center' }}>
                {expanded ? <ShrinkIcon /> : <ExpandIcon />}
              </button>
            )}
            <button type="button" onClick={close} aria-label="Close graphing calculator" title="Close" style={{ ...BUTTON, padding: 0, display: 'grid', placeItems: 'center' }}>
              <CloseIcon />
            </button>
          </header>

          <div ref={workRef} className="gc-work" data-graphing-body="" data-stacked={sideBySide ? undefined : 'true'} data-list={listHidden ? 'hidden' : undefined}>
            {!listHidden && (
              <div className="gc-list">
                <div className="gc-listbar" role="toolbar" aria-label="List">
                  <button ref={addButtonRef} type="button" className="gc-icon-button" aria-label="Add" title="Add a line or a table" aria-haspopup="menu" aria-expanded={addMenuOpen} data-graphing-add="" onClick={() => setAddMenuOpen((value) => !value)} disabled={!canAddRow(calculator)}>
                    <PlusIcon />
                  </button>
                  <button type="button" className="gc-icon-button" aria-label="Undo" title="Undo" data-graphing-undo="" onClick={undo} disabled={!canUndo(calculator)}>
                    <UndoIcon />
                  </button>
                  <button type="button" className="gc-icon-button" aria-label="Redo" title="Redo" data-graphing-redo="" onClick={redo} disabled={!canRedo(calculator)}>
                    <RedoIcon />
                  </button>
                  <span className="gc-listbar-space" />
                  <button type="button" className="gc-icon-button" aria-label="Edit list" title="Edit list: colors, table, clear all" aria-pressed={editList} data-graphing-edit-list="" onClick={() => setEditList((value) => !value)}>
                    <GearIcon />
                  </button>
                  <button type="button" className="gc-icon-button" aria-label="Hide list" title="Hide list" data-graphing-hide-list="" onClick={() => { setListHidden(true); setAnnouncement('List hidden. The graph fills the calculator.'); }}>
                    <HideListIcon />
                  </button>
                </div>
                {addMenuOpen && (
                  <div
                    className="gc-menu"
                    role="menu"
                    aria-label="Add"
                    data-graphing-add-menu=""
                    ref={(menu) => menu?.querySelector('button')?.focus()}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        event.stopPropagation();
                        setAddMenuOpen(false);
                        addButtonRef.current?.focus();
                      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        event.preventDefault();
                        const items = [...event.currentTarget.querySelectorAll('button')];
                        items[(items.indexOf(document.activeElement) + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
                      }
                    }}
                  >
                    <button type="button" role="menuitem" data-graphing-add-line="" onClick={() => { setAddMenuOpen(false); addLine(); }}><PlusIcon /> Line</button>
                    <button type="button" role="menuitem" data-graphing-add-table="" onClick={() => { setAddMenuOpen(false); addTable(); }}><TableIcon /> Table</button>
                  </div>
                )}
                {editList && (
                  <div className="gc-editbar" data-graphing-editbar="">
                    <button type="button" className="gc-text-button" data-graphing-clear="" onClick={clearAll}>Clear all</button>
                    <span>Pick a color.</span>
                    <button type="button" className="gc-text-button" style={{ marginLeft: 'auto' }} onClick={() => setEditList(false)}>Done</button>
                  </div>
                )}
                <ol className="gc-rows" aria-label="Lines">
                  {lines.map((line, index) => {
                    const entry = parsed[index];
                    const status = describeEntry(entry, line, index + 1, keyPoints, solutions);
                    const inputId = `${baseId}-line-${line.id}`;
                    const draws = graphsOf(entry).length > 0 || (entry?.kind === ENTRY_KINDS.POINTS && entry.points.length > 0);
                    const table = isTable(line);
                    const isError = entry?.kind === ENTRY_KINDS.ERROR;
                    // Shown under the row: a value, what went wrong, an equation's caption. A graph's is read aloud only.
                    const statusShown = isError || entry?.kind === ENTRY_KINDS.EQUATION || (entry?.kind === ENTRY_KINDS.SLIDER && !entry.adjustable);
                    const spoken = !table && line.text ? `Reads: ${spokenMathText(line.text)}.` : '';
                    // Letters with no number yet (y = mx + b): a slider is offered for each.
                    // Never the letter the line itself defines: C = 5h + 20 offers h, not c.
                    const ownName = table ? null : (/^([a-df-wz])\(x\)=/i.exec(line.text || '')?.[1]?.toLowerCase() || letterDefinedBy(line.text));
                    const wanted = entry?.code === 'unknown-symbol' && !line.text.includes('~')
                      ? lettersIn(line.text).filter((name) => isFreeLetter(name) && name !== ownName && !definedLetters.has(name))
                      : [];
                    return (
                      <li
                        key={line.id}
                        className="gc-row"
                        data-graphing-line={index + 1}
                        data-graphing-row-id={line.id}
                        data-active={selectedLine === line.id ? 'true' : undefined}
                        style={{ '--gc-row': tone(line) }}
                      >
                        <div className="gc-gutter">
                          <span className="gc-rownum" aria-hidden="true">{index + 1}</span>
                          {isError ? (
                            <span className="gc-rowicon gc-rowicon-warning" aria-hidden="true"><WarningIcon /></span>
                          ) : draws ? (
                            <button
                              type="button"
                              className="gc-rowicon"
                              data-graphing-toggle=""
                              aria-pressed={!line.hidden}
                              aria-label={`Show line ${index + 1} on the graph`}
                              title={line.hidden ? 'Show on the graph' : 'Hide from the graph'}
                              onClick={() => {
                                dispatch({ type: 'toggleHidden', id: line.id });
                                setAnnouncement(line.hidden ? `Line ${index + 1} is on the graph.` : `Line ${index + 1} is hidden.`);
                              }}
                            >
                              <span className="gc-rowicon-dot" />
                            </button>
                          ) : null}
                        </div>
                        <div className="gc-rowmain">
                          {table ? (
                            <TableRow
                              row={line}
                              number={lines.slice(0, index + 1).filter(isTable).length}
                              readout={entry}
                              baseId={inputId}
                              onCell={(column, at, text) => dispatch({ type: 'setCell', id: line.id, column, index: at, text })}
                              handleRef={(handle) => {
                                if (handle) lineHandles.current.set(line.id, handle);
                                else lineHandles.current.delete(line.id);
                              }}
                              onFocus={() => {
                                activeLineRef.current = line.id;
                                if (selectedLine !== line.id) {
                                  setSelectedLine(line.id);
                                  setSelectedPoint(null);
                                  setTraceX(null);
                                }
                              }}
                              onBlur={() => dispatch({ type: 'endEdit' })}
                            />
                          ) : (
                          <MathLine
                            inputId={inputId}
                            handleRef={(handle) => {
                              if (handle) lineHandles.current.set(line.id, handle);
                              else lineHandles.current.delete(line.id);
                            }}
                            value={line.text}
                            label={`Line ${index + 1}`}
                            describedBy={[status ? `${inputId}-status` : '', spoken ? `${inputId}-reads` : ''].filter(Boolean).join(' ') || undefined}
                            invalid={isError}
                            placeholder={index === 0 && lines.length === 1 ? 'y = 2x + 1' : ''}
                            maxLength={GRAPHING_LIMITS.maxInputLength}
                            ownKeysOnly={touch && keysOpen}
                            onChange={(text) => updateLine(line.id, text)}
                            onFocus={() => {
                              activeLineRef.current = line.id;
                              if (selectedLine !== line.id) {
                                setSelectedLine(line.id);
                                setSelectedPoint(null);
                                setTraceX(null);
                              }
                            }}
                            onBlur={() => dispatch({ type: 'endEdit' })}
                            onEnter={() => {
                              const next = lines[index + 1];
                              if (next && !next.text) focusLine(next.id);
                              else addLine(line.id);
                            }}
                            onMoveRow={(step) => {
                              const next = lines[index + step];
                              if (!next) return false;
                              focusLine(next.id);
                              return true;
                            }}
                            onDeleteEmpty={lines.length > 1 ? () => removeLine(line.id) : null}
                            onUndo={undo}
                            onRedo={redo}
                          />
                          )}
                          {/* The value, shown; said by the line's status below. */}
                          {entry?.kind === ENTRY_KINDS.VALUE && <div className="gc-rowvalue" data-graphing-value="" aria-hidden="true">= {formatNumber(entry.value)}</div>}
                          {status && (
                            <div id={`${inputId}-status`} data-graphing-status={entry.kind} data-kind={isError ? 'error' : undefined} className={statusShown ? 'gc-rownote' : 'gc-sr'}>
                              {status}
                            </div>
                          )}
                          {spoken && <span id={`${inputId}-reads`} className="gc-sr">{spoken}</span>}
                          {entry?.fit && (
                            <div className="gc-fit" data-graphing-fit-result="">
                              {entry.fit.names.map((name, at) => (
                                <span key={name}><span className="gc-letter">{name}</span> = {labelNumber(entry.fit.values[at])}</span>
                              ))}
                              {entry.fit.r2 !== null && <span data-graphing-fit-r2="">r² = {labelNumber(entry.fit.r2)}</span>}
                              {entry.fit.r !== null && <span data-graphing-fit-r="">r = {labelNumber(entry.fit.r)}</span>}
                            </div>
                          )}
                          {wanted.length > 0 && (
                            <div className="gc-rowtools">
                              <button
                                type="button"
                                className="gc-text-button"
                                data-graphing-add-sliders=""
                                disabled={lines.length + wanted.length > GRAPHING_LIMITS.maxEntries}
                                onClick={() => {
                                  dispatch({ type: 'addSliders', afterId: line.id, names: wanted });
                                  setAnnouncement(`${wanted.length === 1 ? 'Slider' : 'Sliders'} added for ${wanted.join(' and ')}.`);
                                }}
                              >
                                Add {wanted.length === 1 ? 'slider' : 'sliders'}: {wanted.join(', ')}
                              </button>
                            </div>
                          )}
                          {entry?.kind === ENTRY_KINDS.SLIDER && entry.adjustable && (
                            <input
                              type="range"
                              className="gc-slider"
                              data-graphing-slider={entry.name}
                              aria-label={`${entry.name}`}
                              aria-valuetext={`${entry.name} is ${formatNumber(entry.value)}`}
                              {...sliderRange(entry.value, heldSlider?.id === line.id ? heldSlider.reach : 0)}
                              value={entry.value}
                              data-graphing-slider-reach={sliderReach(entry.value, heldSlider?.id === line.id ? heldSlider.reach : 0)}
                              // Held from the first touch or key until it is let go of: the range does not jump.
                              onPointerDown={() => setHeldSlider({ id: line.id, reach: sliderReach(entry.value) })}
                              onFocus={() => setHeldSlider((held) => (held?.id === line.id ? held : { id: line.id, reach: sliderReach(entry.value) }))}
                              // The slider writes the line's own text: one undo step for one drag.
                              // (A range input always holds a number: valueAsNumber, in tenths.)
                              onChange={(event) => updateLine(line.id, `${entry.name}=${Number(event.target.valueAsNumber.toFixed(1))}`)}
                              onPointerUp={() => dispatch({ type: 'endEdit' })}
                              onBlur={() => {
                                setHeldSlider(null);
                                dispatch({ type: 'endEdit' });
                              }}
                            />
                          )}
                          {entry?.kind === ENTRY_KINDS.EQUATION && (
                            <div className="gc-rowtools">
                              <button type="button" className="gc-text-button" data-graphing-split="" onClick={() => splitEquation(line.id)} disabled={lines.length >= GRAPHING_LIMITS.maxEntries}>
                                Make each side its own line
                              </button>
                            </div>
                          )}
                          {editList && (
                            <div className="gc-rowtools">
                              <fieldset className="gc-swatches" data-graphing-colors="">
                                <legend className="gc-sr">Color of line {index + 1}</legend>
                                {ROW_COLORS.map((color) => (
                                  <label key={color.id} className="gc-swatch" title={color.name}>
                                    <input
                                      type="radio"
                                      name={`${inputId}-color`}
                                      value={color.id}
                                      checked={line.color === color.id}
                                      aria-label={color.name}
                                      onChange={() => dispatch({ type: 'setColor', id: line.id, color: color.id })}
                                    />
                                    <span style={{ '--gc-swatch': dark ? color.dark : color.light }} />
                                  </label>
                                ))}
                              </fieldset>
                              {ruleOf(line.text, entry) && (
                                <button type="button" className="gc-text-button" data-graphing-table-toggle="" title="Make a table of this line" disabled={!canAddRow(calculator)} onClick={() => addTable(line.id, ruleOf(line.text, entry))} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                  <TableIcon /> Table
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        <button type="button" className="gc-rowdelete" onClick={() => removeLine(line.id)} aria-label={`Remove line ${index + 1}`} title="Delete">
                          <CloseIcon />
                        </button>
                      </li>
                    );
                  })}
                </ol>
                {!keysOpen && (
                  <div className="gc-listfoot">
                    <button type="button" className="gc-icon-button" data-graphing-keys-toggle="" aria-label="Show the keys" aria-expanded="false" title="Show the keys" onClick={() => setKeysOpen(true)}>
                      <KeyboardShowIcon />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* data-graphing-key-points: this host shows a selected line's zeros, minimum and maximum (its gray points). */}
            <div className="gc-graph" data-graphing-key-points={keyPoints ? '' : undefined}>
              <div
                className="gc-board-frame"
                tabIndex={0}
                role="application"
                aria-roledescription="graph"
                aria-label="Graph"
                aria-describedby={`${baseId}-board ${baseId}-board-keys`}
                data-graphing-board-frame=""
                onKeyDown={boardKeys}
              >
                <div
                  id={`${baseId}-board`}
                  ref={boardBoxRef}
                  role="img"
                  aria-label={graphDescription}
                  data-graphing-board={boardState}
                  className="gc-board"
                  // Inline, so JSXGraph (which makes a box with no position of its own "relative") leaves it filling the frame.
                  style={{ position: 'absolute', inset: 0 }}
                  data-mm-plane=""
                />
                <span id={`${baseId}-board-keys`} hidden>Left and right arrow keys move a point along the selected line. Up and down arrow keys move the graph. Plus and minus zoom. Home is the default view.</span>
                {boardState !== 'ready' && (
                  <div role="status" className="gc-board-note">
                    {boardState === 'failed' ? (
                      <div>
                        <p style={{ margin: '0 0 8px' }}>The graph could not load. Your lines and their tables still work.</p>
                        <button type="button" onClick={() => setRetry((count) => count + 1)} style={BUTTON}>Try again</button>
                      </div>
                    ) : 'Loading the graph…'}
                  </div>
                )}
                {tags.length > 0 && (
                  <div className="gc-overlay" aria-hidden="true" data-graphing-tags="">
                    {tags.map(({ index, at }) => {
                      const spot = toScreen(at);
                      return <span key={lines[index].id} className="gc-tag" data-graphing-tag={index + 1} style={{ left: spot.left, top: spot.top, '--gc-row': tone(lines[index]) }}>{index + 1}</span>;
                    })}
                  </div>
                )}
                {graphState === 'ready' && labelledPoint && boardSize.width > 0 && !shownPoint && (
                  <div className="gc-overlay" aria-hidden="true">
                    <div className="gc-point-label" data-graphing-plotted-label="" style={labelPlace(toScreen(labelledPoint))}>
                      {pointLabel(labelledPoint)}
                    </div>
                  </div>
                )}
                {graphState === 'ready' && tracedY !== null && boardSize.width > 0 && !shownPoint && (
                  <div className="gc-overlay" aria-hidden="true">
                    <div className="gc-point-label" data-graphing-trace-label="" style={labelPlace(toScreen({ x: traceX, y: tracedY }))}>
                      {pointLabel({ x: traceX, y: tracedY })}
                    </div>
                  </div>
                )}
                {graphState === 'ready' && points.length > 0 && boardSize.width > 0 && (
                  <div role="group" aria-label={`Points on line ${selectedIndex + 1}`} data-graphing-points="" className="gc-overlay">
                    {points.map((point) => {
                      const at = toScreen(point);
                      const chosen = shownPoint === point;
                      return (
                        <button
                          key={pointKey(point)}
                          type="button"
                          className="gc-point"
                          data-graphing-point={point.kinds.join(' ')}
                          aria-label={describePoint(point)}
                          aria-pressed={chosen}
                          onClick={() => {
                            setSelectedPoint(chosen ? null : pointKey(point));
                            if (!chosen) setAnnouncement(describePoint(point));
                            // A gray point read (by pointer, or by its button from the keyboard).
                            if (globalThis.__CALCULATOR_TECHNIQUES__ && !chosen) emitTechniqueEvent({ type: 'point-tapped', kind: ['intersection', 'solution'].find((kind) => point.kinds.includes(kind)) || point.kinds[0], lineIds: point.lines.map((index) => lines[index]?.id), x: point.x, y: point.y, via: 'tap', window: techniqueSnapshot([], view).window });
                          }}
                          style={{ left: at.left - 22, top: at.top - 22 }}
                        >
                          <span aria-hidden="true" />
                        </button>
                      );
                    })}
                    {shownPoint && (
                      <div className="gc-point-label" data-graphing-point-label="" aria-hidden="true" style={labelPlace(toScreen(shownPoint))}>
                        {pointLabel(shownPoint)}
                        <small>{shownPoint.kinds.map((kind) => POINT_KIND_NAMES[kind]).join(', ')}</small>
                      </div>
                    )}
                  </div>
                )}
              </div>
              {keyPoints && boardState === 'ready' && anyDrawn && (
                <p className="gc-hint" data-graphing-point-hint="">
                  {pointHint(shown, selectedDraws ? selectedIndex : -1, points, { solutions })}
                </p>
              )}
              {listHidden && (
                <button type="button" className="gc-icon-button gc-showlist" aria-label="Show list" title="Show list" data-graphing-show-list="" onClick={() => { setListHidden(false); setAnnouncement('List shown.'); }}>
                  <ShowListIcon />
                </button>
              )}
              <div className="gc-graphtools" role="toolbar" aria-label="Graph" aria-orientation="vertical">
                <button type="button" className="gc-icon-button" aria-label="Graph settings" title="Graph settings" aria-expanded={settingsOpen} aria-controls={settingsOpen ? `${baseId}-settings` : undefined} data-graphing-settings-toggle="" onClick={() => setSettingsOpen((value) => !value)}>
                  <WrenchIcon />
                </button>
                {fitted && (
                  <button type="button" className="gc-icon-button" aria-label="Zoom to fit" title="Zoom to fit the points" data-graphing-fit="" onClick={() => (globalThis.__CALCULATOR_TECHNIQUES__
                  ? (applyView(fitted), emitTechniqueEvent({ type: 'zoom-fit', window: techniqueSnapshot([], fitted).window }))
                  : applyView(fitted))}>
                    <FitIcon />
                  </button>
                )}
                <div className="gc-zoom">
                  <button type="button" className="gc-icon-button" aria-label="Zoom in" title="Zoom in" onClick={() => applyView(zoomViewport(view, 0.5))}><PlusIcon /></button>
                  <button type="button" className="gc-icon-button" aria-label="Zoom out" title="Zoom out" onClick={() => applyView(zoomViewport(view, 2))}><MinusIcon /></button>
                </div>
                {!atHome && (
                  <button type="button" className="gc-icon-button" aria-label="Default view" title="Default view" data-graphing-home="" onClick={goHome}>
                    <HomeIcon />
                  </button>
                )}
              </div>
              {settingsOpen && (
                <div id={`${baseId}-settings`} className="gc-popover" role="group" aria-label="Graph settings" data-graphing-window="">
                  <h3>Window</h3>
                  <form onSubmit={applyWindow} style={{ display: 'grid', gap: 8 }}>
                    <div className="gc-window">
                      {[['xMin', 'Smallest x'], ['xMax', 'Largest x'], ['yMin', 'Smallest y'], ['yMax', 'Largest y']].map(([key, name]) => (
                        <label key={key}>
                          {name}
                          <input
                            className="gc-field"
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            data-graphing-window-field={key}
                            value={windowDraft?.[key] ?? ''}
                            onChange={(event) => setWindowDraft((current) => ({ ...current, [key]: event.target.value.slice(0, 24) }))}
                          />
                        </label>
                      ))}
                    </div>
                    {windowError && <p role="status" className="gc-rownote" data-kind="error" style={{ margin: 0 }}>{windowError}</p>}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      <button type="submit" className="gc-text-button">Set window</button>
                      <button type="button" className="gc-text-button" onClick={goHome}>Default view</button>
                    </div>
                  </form>
                  <h3 id={`${baseId}-angles`}>Angles</h3>
                  <div role="group" aria-labelledby={`${baseId}-angles`} className="gc-segments">
                    {[ANGLE_MODES.RADIANS, ANGLE_MODES.DEGREES].map((mode) => (
                      <button key={mode} type="button" className="gc-text-button" aria-pressed={angleMode === mode} onClick={() => setAngleMode(mode)}>
                        {mode === ANGLE_MODES.RADIANS ? 'Radians' : 'Degrees'}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="gc-text-button" onClick={() => setSettingsOpen(false)}>Done</button>
                </div>
              )}
            </div>

            {keysOpen && <GraphingKeypad baseId={baseId} narrow={!sideBySide} onKey={pressKey} onHide={() => setKeysOpen(false)} />}
          </div>
          {floating && !narrow && !expanded && (
            <button
              type="button"
              data-graphing-resize=""
              aria-label="Resize calculator"
              aria-describedby={`${baseId}-resize-help`}
              title="Resize calculator: drag, or use the arrow keys"
              onPointerDown={startResize}
              onPointerMove={moveResize}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              onKeyDown={resizeByKey}
              style={{ position: 'absolute', right: -10, bottom: -10, width: 44, height: 44, padding: 0, border: 'none', background: 'transparent', cursor: 'nwse-resize', touchAction: 'none', display: 'grid', placeItems: 'center', zIndex: 5 }}
            >
              <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--mm-primary, #1a73e8)', color: 'var(--mm-on-primary, #fff)', display: 'grid', placeItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,.35)' }}><ResizeIcon /></span>
            </button>
          )}
          {floating && !narrow && <span id={`${baseId}-resize-help`} hidden>Arrow keys make the calculator wider, narrower, taller or shorter.</span>}
          <div aria-live="polite" data-graphing-announcement="" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>{announcement}</div>
        </section>
        {onTabOut && <span {...examToolTabEdge('end', panelRef, onTabOut)} />}
        </>,
        document.body,
      )}
    </>
  );
}
