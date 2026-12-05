import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ANGLE_MODES, DEFAULT_VIEWPORT, ENTRY_KINDS, GRAPHING_LIMITS, evaluateAt, findGraphFeatures, findIntersections, formatNumber,
  panViewport, parseGraphEntries, readNumberEntry, tableOfValues, tapTraceText, viewportFromWindow, zoomViewport,
} from '../../platform/assessment/graphingCalculatorModel.js';
import {
  describePoint, equationSidesRelation, graphsOf, labelNumber, nearestLine, pointLabel, pointsOfInterest, POINT_KIND_NAMES,
} from '../../platform/assessment/graphingCalculatorPoints.js';
import {
  CALCULATOR_CORNERS, calculatorCornerPosition, clampCalculatorPosition, nextCalculatorCorner, nudgeCalculatorPosition,
} from '../calculatorPanelGeometry.js';
import {
  EXAM_TOOL_CLOSE_EVENT, EXAM_TOOL_DRAWERS, EXAM_TOOL_IDS, EXAM_TOOL_LAYERS, EXAM_TOOL_OPEN_EVENT, examToolYieldsTo,
} from '../../platform/assessment/examToolLayout.js';
import { examToolTabEdge, useExamToolbarOffset, useNarrowScreen } from './examToolDrawerHooks.js';
import { readGraphingLines, writeGraphingLines } from '../calculator/graphingLineMemory.js';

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
 * in words which line on the graph is its own (colour AND dash pattern, so
 * colour is never the only cue); the graph has a text description; the table
 * and trace give every value as text; every control is a real button with a
 * name, reachable by keyboard, at least 44px on a phone.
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
 * `showLauncher={false}`, and `keyPoints` for the zeros, minimum and maximum
 * of a line in the view, and where two lines meet (TL18). The secure exam
 * passes none of the three, so its panel lists no key points.
 *
 * TRACE BY TAPPING (TL18), in every host. A tap on the graph (a press that
 * does not move the view) puts its x into the trace box, rounded to what a
 * tap can mean, and the traced points are marked on their lines. It tells a
 * student nothing the typed trace does not; the box stays the way to type an
 * exact x, and the way a keyboard reaches the trace.
 *
 * DESMOS-LIKE, PHASE 1 (docs/plans/2026-12-05-desmos-like-calculator.md).
 * The STAAR technique — graph it, tap the point, read the coordinates:
 *  - a line may be an equation: 2x + 3 = 7 draws both sides (and offers to
 *    split them into two lines), 2x + 3y = 6 is solved for y;
 *  - selecting a line (tapping it, or clicking into its box) shows its gray
 *    points on screen — intercepts, minimum, maximum, where it meets every
 *    other line, an equation's solution — and tapping one shows its
 *    coordinates (graphingCalculatorPoints.js). The points are real buttons
 *    over the graph, so a keyboard and a screen reader reach them too. Only
 *    where `keyPoints` is on: the same policy that lists zeros, minimum and
 *    maximum;
 *  - a Window: x and y from and to, typed;
 *  - `layout="floating"`: a 604×604 panel that moves (drag its title, or the
 *    Move button's arrow keys), with the lines beside the graph; full screen
 *    on a phone. For the STAAR-mode screen, whose Calculator is such a panel.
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

/*
 * One look per line: a colour for each theme and a dash pattern, so two lines
 * are told apart without relying on colour. `dash` is JSXGraph's dash index;
 * `dashArray` draws the same pattern in the line's swatch.
 */
const LINE_STYLES = Object.freeze([
  { light: '#1a73e8', dark: '#8ab4f8', dash: 0, dashArray: '', name: 'blue solid line' },
  { light: '#c5221f', dark: '#f28b82', dash: 2, dashArray: '6 4', name: 'red dashed line' },
  { light: '#137333', dark: '#81c995', dash: 1, dashArray: '2 3', name: 'green dotted line' },
  { light: '#8430ce', dark: '#c58af9', dash: 3, dashArray: '10 5', name: 'purple long-dashed line' },
  { light: '#a84d00', dark: '#fcad70', dash: 4, dashArray: '10 4 2 4', name: 'orange dash-dot line' },
  { light: '#00727a', dark: '#78d9ec', dash: 5, dashArray: '14 6', name: 'teal wide-dashed line' },
]);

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

const INPUT = {
  width: '100%',
  minHeight: 44,
  boxSizing: 'border-box',
  padding: '8px 10px',
  borderWidth: 2,
  borderStyle: 'solid',
  borderColor: 'var(--mm-control-border, var(--mm-border))',
  borderRadius: 8,
  fontSize: 'calc(17 * var(--mm-px))',
  fontFamily: 'inherit',
  background: 'var(--mm-surface)',
  color: 'var(--mm-text-strong)',
  minWidth: 0,
};

const SECTION_LABEL = { fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-text-muted)', textTransform: 'uppercase', letterSpacing: '.04em' };

// Keys a phone keyboard hides behind a symbol page.
const ENTRY_KEYS = Object.freeze([
  { label: 'x', text: 'x', name: 'Insert x' },
  { label: 'xʸ', text: '^', name: 'Insert power sign' },
  { label: '(', text: '(', name: 'Insert open bracket' },
  { label: ')', text: ')', name: 'Insert close bracket' },
  { label: '√', text: 'sqrt(', name: 'Insert square root' },
  { label: 'π', text: 'pi', name: 'Insert pi' },
  { label: '|x|', text: '|', name: 'Insert absolute value bar' },
  { label: '=', text: '=', name: 'Insert equals sign' },
]);

let nextLineId = 1;
const newLine = (text = '') => ({ id: nextLineId++, text });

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

// A line's key beside the board: drawn as the board draws the line (data-mm-plane-key, under a contrast theme).
const Swatch = ({ style, dark }) => (
  <svg width="30" height="12" viewBox="0 0 30 12" aria-hidden="true" style={{ flex: '0 0 auto' }} data-mm-plane-key="">
    <line x1="1" y1="6" x2="29" y2="6" stroke={dark ? style.dark : style.light} strokeWidth="3" strokeDasharray={style.dashArray || undefined} strokeLinecap="round" />
  </svg>
);

const describeEntry = (entry, style) => {
  if (!entry || entry.kind === ENTRY_KINDS.EMPTY) return '';
  if (entry.kind === ENTRY_KINDS.EQUATION) {
    // Never "they cross at the solution" for an equation with none, or with every x.
    const relation = equationSidesRelation(entry);
    if (relation === 'never-meet') return `Both sides graphed as the ${style.name}. They never meet: no solution.`;
    if (relation === 'same') return `Both sides graphed as the ${style.name}. They are the same line: every x is a solution.`;
    return `Both sides graphed as the ${style.name}. They cross at the solution.`;
  }
  if (entry.kind === ENTRY_KINDS.ERROR) return entry.error;
  if (entry.kind === ENTRY_KINDS.VALUE) return `= ${formatNumber(entry.value)}`;
  if (entry.kind === ENTRY_KINDS.VERTICAL) return `Vertical line at x = ${formatNumber(entry.x)}: the ${style.name}.`;
  return `Graphed as the ${style.name}.`;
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
  // Optional: list the zeros, minimum and maximum of a line in the view, and
  // where two lines meet.
  keyPoints = false,
  // Optional: keep the typed lines under this key for the rest of the
  // assignment (graphingLineMemory.js; an ordinary assignment's panel is
  // mounted per question).
  keepLinesKey = null,
  onTabOut = null,
  // 'docked' (beside the question, as before) or 'floating': a movable
  // 604×604 panel, full screen on a phone (the STAAR-mode screen's).
  layout = 'docked',
}) {
  const baseId = `mm-graphing-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const narrow = useNarrowScreen();
  const [open, setOpenState] = useState(Boolean(typeof openProp === 'boolean' ? openProp : defaultOpen));
  const [featureLine, setFeatureLine] = useState(null);
  const [meetLines, setMeetLines] = useState([null, null]);
  const [lines, setLines] = useState(() => {
    const kept = readGraphingLines(keepLinesKey);
    return kept.length ? kept.map((text) => newLine(text)) : [newLine('')];
  });
  useEffect(() => {
    writeGraphingLines(keepLinesKey, lines.map((line) => line.text));
  }, [keepLinesKey, lines]);
  const [angleMode, setAngleMode] = useState(ANGLE_MODES.RADIANS);
  const [view, setView] = useState(() => [...DEFAULT_VIEWPORT]);
  const [graphState, setGraphState] = useState('idle');
  const [retry, setRetry] = useState(0);
  const [tableLine, setTableLine] = useState(null);
  const [tableStart, setTableStart] = useState('-3');
  const [tableStep, setTableStep] = useState('1');
  const [traceX, setTraceX] = useState('');
  const [dark, setDark] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  // The selected line (its id) shows its gray points; one of them, tapped,
  // shows its coordinates (its key).
  const [selectedLine, setSelectedLine] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [boardSize, setBoardSize] = useState({ width: 0, height: 0 });
  const [windowDraft, setWindowDraft] = useState(null);
  const [windowError, setWindowError] = useState('');
  const floating = layout === 'floating';
  const [position, setPosition] = useState(null);
  const [viewportSize, setViewportSize] = useState(() => (typeof window === 'undefined' ? { width: 620, height: 620 } : { width: window.innerWidth, height: window.innerHeight }));
  const dragRef = useRef(null);
  const cornerRef = useRef(CALCULATOR_CORNERS[0]);

  const launcherRef = useRef(null);
  const addButtonRef = useRef(null);
  const panelRef = useRef(null);
  const boardBoxRef = useRef(null);
  const boardRef = useRef(null);
  const drawnRef = useRef([]);
  const tracedRef = useRef([]);
  const viewRef = useRef(view);
  viewRef.current = view;
  const inputRefs = useRef(new Map());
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

  // A host that owns the open state opens and closes the panel.
  useEffect(() => {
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
    () => parseGraphEntries(lines.map((line) => line.text), { angleMode }),
    [lines, angleMode],
  );
  // The board's tap handler reads the lines as they are now.
  const parsedRef = useRef(parsed);
  parsedRef.current = parsed;
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const graphable = useMemo(
    () => lines.map((line, index) => ({ line, index, entry: parsed[index] })).filter(({ entry }) => entry?.kind === ENTRY_KINDS.FUNCTION),
    [lines, parsed],
  );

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

  // Focus moves into the panel when it opens.
  useEffect(() => {
    if (!open) return;
    const first = inputRefs.current.get(lines[0]?.id);
    window.requestAnimationFrame?.(() => {
      try { (first || panelRef.current)?.focus({ preventScroll: true }); } catch { (first || panelRef.current)?.focus(); }
    });
  // Only on opening; typing must not pull focus back to the first line.
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
        resize: { enabled: true, throttle: 100 },
      });
      ['x', 'y'].forEach((key) => {
        markPlanePart(board.defaultAxes?.[key], 'axis');
        // Ticks the height of the board: its grid.
        markPlanePart(board.defaultAxes?.[key]?.defaultTicks, 'grid');
      });
      board.on('boundingbox', () => {
        const next = board.getBoundingBox();
        if (Array.isArray(next) && next.every(Number.isFinite)) setView([...next]);
      });
      // Trace by tapping (TL18): a press that lets go where it began, with the
      // view unmoved (not a pan or a pinch), puts its x into the trace box.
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
        setTraceX(tapTraceText(start.x, (right - left) / Math.max(1, box.clientWidth)));
        // A tap on a line selects it, and shows its gray points; a tap on
        // empty graph lets go of it.
        const hit = nearestLine(parsedRef.current, { x: start.x, y: start.y }, {
          unitsPerPixelX: (right - left) / Math.max(1, box.clientWidth),
          unitsPerPixelY: (top - bottom) / Math.max(1, box.clientHeight),
        });
        setSelectedLine(hit === null ? null : linesRef.current[hit]?.id ?? null);
        setSelectedPoint(null);
      });
      boardRef.current = board;
      setGraphState('ready');
    }).catch(() => {
      if (!cancelled) setGraphState('failed');
    });
    return () => {
      cancelled = true;
      drawnRef.current = [];
      tracedRef.current = [];
      boardRef.current = null;
      if (board && library) {
        try { library.JSXGraph.freeBoard(board); } catch { /* already gone */ }
      }
    };
  }, [open, available, retry]);

  // Draw every graphable line. JSXGraph is handed functions, never text.
  useEffect(() => {
    const board = boardRef.current;
    if (!board || graphState !== 'ready') return;
    board.suspendUpdate();
    drawnRef.current.forEach((element) => {
      try { board.removeObject(element); } catch { /* already removed */ }
    });
    drawnRef.current = [];
    parsed.forEach((entry, index) => {
      const style = LINE_STYLES[index % LINE_STYLES.length];
      const look = { strokeColor: dark ? style.dark : style.light, strokeWidth: 2.5, dash: style.dash, highlight: false, fixed: true, withLabel: false };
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
      } else if (entry.kind === ENTRY_KINDS.VERTICAL) {
        // c + a·x + b·y = 0 is the line x = entry.x.
        const graph = board.create('line', [-entry.x, 1, 0], { ...look, straightFirst: true, straightLast: true });
        markPlanePart(graph, 'line');
        graph.mmLineIndex = index;
        drawnRef.current.push(graph);
      }
    });
    board.unsuspendUpdate();
  }, [parsed, graphState, dark]);

  // The selected line is drawn bolder, as Desmos does.
  const selectedIndex = lines.findIndex((line) => line.id === selectedLine);
  useEffect(() => {
    const board = boardRef.current;
    if (!board || graphState !== 'ready') return;
    board.suspendUpdate();
    drawnRef.current.forEach((graph) => {
      try { graph.setAttribute({ strokeWidth: graph.mmLineIndex === selectedIndex ? 4 : 2.5 }); } catch { /* removed */ }
    });
    board.unsuspendUpdate();
  }, [selectedIndex, parsed, graphState, dark]);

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

  // The traced x, marked on each line it reaches, in that line's colour.
  useEffect(() => {
    const board = boardRef.current;
    if (!board || graphState !== 'ready') return;
    board.suspendUpdate();
    tracedRef.current.forEach((element) => {
      try { board.removeObject(element); } catch { /* already removed */ }
    });
    tracedRef.current = [];
    const x = String(traceX).trim() === '' ? null : readNumberEntry(traceX, { angleMode });
    if (x !== null) {
      graphable.forEach(({ index, entry }) => {
        const y = evaluateAt(entry, x);
        if (y === null) return;
        const style = LINE_STYLES[index % LINE_STYLES.length];
        const color = dark ? style.dark : style.light;
        const traced = board.create('point', [x, y], {
          name: '', withLabel: false, fixed: true, highlight: false, showInfobox: false, size: 4, strokeColor: color, fillColor: color,
        });
        markPlanePart(traced, 'closed');
        tracedRef.current.push(traced);
      });
    }
    board.unsuspendUpdate();
  }, [traceX, angleMode, graphable, graphState, dark]);

  const applyView = (next) => {
    setView(next);
    boardRef.current?.setBoundingBox(next, false);
  };

  // Say the line being typed in, once the student pauses.
  const activeIndex = lines.findIndex((line) => line.id === activeLineRef.current);
  const activeStatus = activeIndex >= 0 ? describeEntry(parsed[activeIndex], LINE_STYLES[activeIndex % LINE_STYLES.length]) : '';
  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => setAnnouncement(activeStatus ? `Line ${activeIndex + 1}: ${activeStatus}` : ''), 900);
    return () => window.clearTimeout(timer);
  }, [open, activeStatus, activeIndex]);

  const updateLine = (id, text) => setLines((current) => current.map((line) => (line.id === id ? { ...line, text } : line)));

  const focusLine = (id) => window.requestAnimationFrame?.(() => inputRefs.current.get(id)?.focus());

  const addLine = () => {
    if (lines.length >= GRAPHING_LIMITS.maxEntries) return;
    const line = newLine('');
    setLines((current) => [...current, line]);
    focusLine(line.id);
  };

  // The button pressed goes with its line, so focus moves to the line before
  // (or the one after, or a fresh empty line) instead of dropping to the page
  // — where Escape would no longer reach the panel.
  const removeLine = (id) => {
    const index = lines.findIndex((line) => line.id === id);
    const remaining = lines.filter((line) => line.id !== id);
    const next = remaining.length ? remaining : [newLine('')];
    setLines(next);
    const target = next[Math.min(Math.max(0, index - 1), next.length - 1)];
    activeLineRef.current = target.id;
    window.requestAnimationFrame?.(() => (inputRefs.current.get(target.id) || addButtonRef.current || panelRef.current)?.focus());
  };

  const insertKey = (text) => {
    const id = activeLineRef.current ?? lines[lines.length - 1]?.id;
    const input = inputRefs.current.get(id);
    const line = lines.find((entry) => entry.id === id);
    if (!input || !line) return;
    const startAt = input.selectionStart ?? line.text.length;
    const endAt = input.selectionEnd ?? startAt;
    const next = `${line.text.slice(0, startAt)}${text}${line.text.slice(endAt)}`;
    if (next.length > GRAPHING_LIMITS.maxInputLength) return;
    updateLine(id, next);
    window.requestAnimationFrame?.(() => {
      input.focus();
      const caret = startAt + text.length;
      try { input.setSelectionRange(caret, caret); } catch { /* not a text input */ }
    });
  };

  // Graph each side as its own line: 2x + 3 = 7 becomes y = 2x + 3 and y = 7,
  // the two lines a student intersects on STAAR.
  const splitEquation = (id) => {
    const index = lines.findIndex((line) => line.id === id);
    const entry = parsed[index];
    if (entry?.kind !== ENTRY_KINDS.EQUATION || lines.length >= GRAPHING_LIMITS.maxEntries) return;
    const first = { id: lines[index].id, text: `y = ${entry.sides[0].text}` };
    const second = newLine(`y = ${entry.sides[1].text}`);
    setLines((current) => [...current.slice(0, index), first, second, ...current.slice(index + 1)]);
    setSelectedLine(first.id);
    setSelectedPoint(null);
    setAnnouncement(`Line ${index + 1} is now y = ${entry.sides[0].text}, and line ${index + 2} is y = ${entry.sides[1].text}.`);
    focusLine(first.id);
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
  };

  // The floating panel: where it is, and how it moves.
  const panelWidth = Math.min(604, viewportSize.width - 16);
  const panelHeight = Math.min(604, viewportSize.height - 16);
  const panelDimensions = () => ({ panelWidth, panelHeight, viewportWidth: viewportSize.width, viewportHeight: viewportSize.height });
  const placed = position
    ? clampCalculatorPosition({ ...position, ...panelDimensions() })
    : calculatorCornerPosition('top-right', { ...panelDimensions(), margin: 16 });
  const startDrag = (event) => {
    if (!floating || narrow || event.button > 0 || event.target.closest?.('button')) return;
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

  // The small boxes read numbers the way a line does (1/2, −3, 2pi); an empty
  // box is no number, never 0.
  const tableEntry = graphable.find(({ line }) => line.id === tableLine) || graphable[0] || null;
  const tableRows = tableEntry
    ? tableOfValues(tableEntry.entry, { start: readNumberEntry(tableStart, { angleMode }), step: readNumberEntry(tableStep, { angleMode }), rows: 7 })
    : [];
  const featureEntry = graphable.find(({ line }) => line.id === featureLine) || graphable[0] || null;
  const features = keyPoints && featureEntry ? findGraphFeatures(featureEntry.entry, { xMin: view[0], xMax: view[2] }) : null;
  const point = ({ x, y }) => `(${formatNumber(x)}, ${formatNumber(y)})`;
  // Where two lines meet: any two lines, vertical ones too.
  const meetable = parsed
    .map((entry, index) => ({ line: lines[index], index, entry }))
    .filter(({ line, entry }) => line && (entry.kind === ENTRY_KINDS.FUNCTION || entry.kind === ENTRY_KINDS.VERTICAL));
  const meetFirst = meetable.find(({ line }) => line.id === meetLines[0]) || meetable[0] || null;
  const meetSecond = meetable.find(({ line }) => line.id === meetLines[1]) || meetable.find((candidate) => candidate !== meetFirst) || null;
  const meetText = (() => {
    if (!keyPoints || !meetFirst || !meetSecond) return '';
    if (meetFirst === meetSecond) return 'Choose two different lines.';
    const meeting = findIntersections(meetFirst.entry, meetSecond.entry, { xMin: view[0], xMax: view[2], yMin: view[3], yMax: view[1] });
    if (!meeting) return '';
    const names = `Lines ${meetFirst.index + 1} and ${meetSecond.index + 1}`;
    if (meeting.together === 'all') return `${names} are the same line on screen.`;
    const crossings = meeting.points.length ? `${meeting.points.map(point).join('; ')}${meeting.more ? '; and more' : ''}` : '';
    const overlap = meeting.together === 'part' ? `${names} lie on top of each other on part of the screen.` : '';
    if (!crossings) return overlap || `${names} don't meet on screen.`;
    return overlap ? `${crossings}. ${overlap}` : crossings;
  })();
  const traceTyped = String(traceX).trim() !== '';
  const traceNumber = traceTyped ? readNumberEntry(traceX, { angleMode }) : null;
  const traceValue = traceTyped ? (traceNumber ?? NaN) : null;

  const graphDescription = (() => {
    const drawn = parsed
      .map((entry, index) => ({ entry, index, style: LINE_STYLES[index % LINE_STYLES.length] }))
      .filter(({ entry }) => entry.kind === ENTRY_KINDS.FUNCTION || entry.kind === ENTRY_KINDS.VERTICAL)
      .map(({ entry, index, style }) => `line ${index + 1}, ${entry.text.trim()}, as the ${style.name}`);
    const [left, top, right, bottom] = view;
    const extent = `x from ${formatNumber(left)} to ${formatNumber(right)}, y from ${formatNumber(bottom)} to ${formatNumber(top)}`;
    return drawn.length ? `Graph showing ${drawn.join('; ')}. ${extent}.` : `Empty graph, ${extent}.`;
  })();

  // The gray points of the selected line, on screen (keyPoints only).
  const points = keyPoints && selectedIndex >= 0 ? pointsOfInterest(parsed, selectedIndex, view) : [];
  const pointKey = (point) => `${point.x},${point.y}`;
  const shownPoint = points.find((point) => pointKey(point) === selectedPoint) || null;
  const toScreen = ({ x, y }) => {
    const [left, top, right, bottom] = view;
    return { left: ((x - left) / (right - left)) * boardSize.width, top: ((top - y) / (top - bottom)) * boardSize.height };
  };
  // The theme's muted text colour: a mid gray in light and dark (audit:theme-colors).
  const pointColor = 'var(--mm-text-muted)';
  // An equation's sides are traced and tabled once they are lines of their own.
  const noLineText = parsed.some((entry) => entry.kind === ENTRY_KINDS.EQUATION)
    ? 'Press "Make each side its own line" to trace an equation or see its table.'
    : 'Graph a line first.';
  const selectedDraws = selectedIndex >= 0 && graphsOf(parsed[selectedIndex]).length > 0;
  const anyDrawn = parsed.some((entry) => graphsOf(entry).length > 0);

  // Below whatever toolbar the exam sets --mm-exam-toolbar-offset to (0 by
  // default): docked left on a wide screen, as the test-day calculator is; on
  // a phone a sheet that rises no higher than the toolbar's bottom edge.
  const dockedPlacement = narrow
    ? { left: 0, right: 0, bottom: 0, maxHeight: 'min(92dvh, calc(100dvh - var(--mm-exam-toolbar-offset, 0px)))', borderRadius: '16px 16px 0 0', borderTop: '1px solid var(--mm-border)' }
    : { top: 'var(--mm-exam-toolbar-offset, 0px)', left: 0, bottom: 0, width: `min(${EXAM_TOOL_DRAWERS[TOOL]}px, 100vw)`, borderRight: '1px solid var(--mm-border)' };
  // Floating: a 604×604 panel where it was put; on a phone, the whole screen.
  // Its lines scroll beside (on a phone, below) a graph that stays in view.
  const floatingPlacement = narrow
    ? { inset: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
    : { left: placed.x, top: placed.y, width: panelWidth, height: panelHeight, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 12, border: '1px solid var(--mm-border)' };
  const placement = floating ? floatingPlacement : dockedPlacement;
  const boardHeight = floating
    ? (narrow ? Math.round(Math.min(360, Math.max(220, viewportSize.height * 0.42))) : Math.max(220, panelHeight - 300))
    : (narrow ? 250 : 300);
  const bodyLayout = floating && !narrow
    ? { gridTemplateColumns: '248px minmax(0, 1fr)', gridTemplateAreas: '"lines graph" "tools graph"', alignItems: 'start', flex: '1 1 auto', overflowY: 'auto', overscrollBehavior: 'contain' }
    : floating
      // scrollPaddingTop: what scrolls into view lands below the graph that stays on top.
      ? { gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateAreas: '"graph" "lines" "tools"', flex: '1 1 auto', overflowY: 'auto', overscrollBehavior: 'contain', paddingTop: 0, scrollPaddingTop: boardHeight + 200 }
      : { gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateAreas: '"lines" "graph" "tools"' };
  // A floating panel's graph stays in view while its lines scroll.
  const graphCell = floating
    ? { gridArea: 'graph', position: 'sticky', top: 0, zIndex: 1, alignSelf: 'start', background: 'var(--mm-surface-raised, var(--mm-surface))', paddingTop: narrow ? 10 : 0, gridRow: narrow ? undefined : 'span 2' }
    : { gridArea: 'graph' };
  const keyColumns = narrow || floating ? 4 : ENTRY_KEYS.length;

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
          data-graphing-calculator={floating ? (narrow ? 'fullscreen' : 'floating') : (narrow ? 'sheet' : 'drawer')}
          // A stop in the host's Tab round (the secure exam's), between the
          // two stops around it.
          data-exam-tool-panel={onTabOut ? TOOL : undefined}
          // Opened from a question's own control, it is a floating tool above
          // Work View, whose dialog then lets focus into it (src/ui/Dialog.jsx),
          // as it does the keypad drawer. Not in the secure exam: there no
          // dialog of the exam's lets focus out to the calculator.
          data-work-view-floating-tool={showLauncher ? undefined : 'graphing-calculator'}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            event.stopPropagation();
            close();
          }}
          style={{
            position: 'fixed',
            zIndex: EXAM_TOOL_LAYERS[TOOL],
            '--mm-exam-toolbar-offset': toolbarOffset,
            boxSizing: 'border-box',
            overflowY: floating ? undefined : 'auto',
            overscrollBehavior: 'contain',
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
            style={{ position: 'sticky', top: 0, zIndex: 2, flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: floating ? '6px 10px' : '10px 14px', background: 'var(--mm-surface-raised, var(--mm-surface))', borderBottom: '1px solid var(--mm-border)', ...(floating && !narrow ? { cursor: 'grab', touchAction: 'none', userSelect: 'none' } : null) }}
          >
            {floating && !narrow && (
              <button
                type="button"
                data-graphing-move=""
                aria-label="Move calculator"
                aria-describedby={`${baseId}-move-help`}
                title="Move calculator: drag here, use the arrow keys, or press Enter for the next corner"
                onClick={moveToNextCorner}
                onKeyDown={moveByKey}
                style={{ ...BUTTON, padding: 0, color: 'var(--mm-text-muted)' }}
              >
                <span aria-hidden="true">✥</span>
              </button>
            )}
            {floating && !narrow && <span id={`${baseId}-move-help`} hidden>Arrow keys move the calculator. Enter moves it to the next corner.</span>}
            <h2 id={`${baseId}-title`} style={{ margin: 0, marginRight: 'auto', fontSize: 'calc(18 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>Graphing calculator</h2>
            <button type="button" onClick={close} aria-label="Close graphing calculator" style={BUTTON}>
              <span aria-hidden="true">✕</span><span style={{ marginLeft: 6 }}>Close</span>
            </button>
          </header>

          <div data-graphing-body="" style={{ padding: '12px 14px 22px', display: 'grid', gap: 14, ...bodyLayout }}>
            <div style={{ gridArea: 'lines', minWidth: 0 }}>
              <div id={`${baseId}-lines-label`} style={SECTION_LABEL}>Lines</div>
              <p style={{ margin: '2px 0 8px', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.45 }}>
                Type y = … to graph, x = … for a vertical line, an equation like 2x + 3 = 7 to graph both sides, or a calculation to get its value.
              </p>
              <ol aria-labelledby={`${baseId}-lines-label`} style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
                {lines.map((line, index) => {
                  const style = LINE_STYLES[index % LINE_STYLES.length];
                  const entry = parsed[index];
                  const status = describeEntry(entry, style);
                  const inputId = `${baseId}-line-${line.id}`;
                  return (
                    <li key={line.id} data-graphing-line={index + 1} style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', gap: 8, alignItems: 'center' }}>
                      <Swatch style={style} dark={dark} />
                      <input
                        id={inputId}
                        ref={(element) => {
                          if (element) inputRefs.current.set(line.id, element);
                          else inputRefs.current.delete(line.id);
                        }}
                        type="text"
                        inputMode="text"
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        maxLength={GRAPHING_LIMITS.maxInputLength}
                        aria-label={`Line ${index + 1}`}
                        aria-describedby={status ? `${inputId}-status` : undefined}
                        aria-invalid={entry?.kind === ENTRY_KINDS.ERROR ? 'true' : undefined}
                        placeholder={index === 0 ? 'y = x^2' : ''}
                        value={line.text}
                        onFocus={() => {
                          activeLineRef.current = line.id;
                          if (selectedLine !== line.id) {
                            setSelectedLine(line.id);
                            setSelectedPoint(null);
                          }
                        }}
                        onChange={(event) => updateLine(line.id, event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key !== 'Enter') return;
                          event.preventDefault();
                          const next = lines[index + 1];
                          if (next) focusLine(next.id);
                          else addLine();
                        }}
                        style={{ ...INPUT, borderColor: entry?.kind === ENTRY_KINDS.ERROR ? 'var(--mm-warning-border, #f9ab00)' : INPUT.borderColor }}
                      />
                      <button type="button" onClick={() => removeLine(line.id)} aria-label={`Remove line ${index + 1}`} style={{ ...BUTTON, padding: 0, color: 'var(--mm-text-muted)' }}>
                        <span aria-hidden="true">✕</span>
                      </button>
                      {status && (
                        <div
                          id={`${inputId}-status`}
                          data-graphing-status={entry.kind}
                          style={{ gridColumn: '2 / 4', fontSize: 'calc(13.5 * var(--mm-px))', lineHeight: 1.4, fontWeight: entry.kind === ENTRY_KINDS.VALUE ? 900 : 600, color: entry.kind === ENTRY_KINDS.ERROR ? 'var(--mm-warning-text)' : entry.kind === ENTRY_KINDS.VALUE ? 'var(--mm-text-strong)' : 'var(--mm-text-muted)' }}
                        >
                          {status}
                          {entry.kind === ENTRY_KINDS.EQUATION && (
                            <button
                              type="button"
                              data-graphing-split=""
                              onClick={() => splitEquation(line.id)}
                              disabled={lines.length >= GRAPHING_LIMITS.maxEntries}
                              style={{ ...BUTTON, display: 'flex', marginTop: 6, fontSize: 'calc(13.5 * var(--mm-px))', opacity: lines.length >= GRAPHING_LIMITS.maxEntries ? 0.55 : 1 }}
                            >
                              Make each side its own line
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
              <div role="group" aria-label="Math keys" style={{ display: 'grid', gridTemplateColumns: `repeat(${keyColumns}, minmax(0, 1fr))`, gap: 6, marginTop: 10 }}>
                {ENTRY_KEYS.map((key) => (
                  <button
                    key={key.label}
                    type="button"
                    aria-label={key.name}
                    // Keep the caret (and a phone's keyboard) in the line.
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => insertKey(key.text)}
                    style={{ ...BUTTON, padding: 0, fontFamily: 'serif', fontSize: 'calc(17 * var(--mm-px))' }}
                  >
                    {key.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10, alignItems: 'center' }}>
                <button ref={addButtonRef} type="button" onClick={addLine} disabled={lines.length >= GRAPHING_LIMITS.maxEntries} style={{ ...BUTTON, opacity: lines.length >= GRAPHING_LIMITS.maxEntries ? 0.55 : 1 }}>
                  + Add line
                </button>
                <div role="group" aria-label="Angles" style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
                  {[ANGLE_MODES.RADIANS, ANGLE_MODES.DEGREES].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={angleMode === mode}
                      onClick={() => setAngleMode(mode)}
                      style={{ ...BUTTON, fontSize: 'calc(13.5 * var(--mm-px))', background: angleMode === mode ? 'var(--mm-primary-soft)' : BUTTON.background, color: angleMode === mode ? 'var(--mm-primary-text)' : BUTTON.color }}
                    >
                      {mode === ANGLE_MODES.RADIANS ? 'Radians' : 'Degrees'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={graphCell}>
              <div style={SECTION_LABEL}>Graph</div>
              <div style={{ position: 'relative', marginTop: 6 }}>
                <div
                  id={`${baseId}-board`}
                  ref={boardBoxRef}
                  role="img"
                  aria-label={graphDescription}
                  data-graphing-board={graphState}
                  style={{ width: '100%', height: boardHeight, position: 'relative', overflow: 'hidden', touchAction: 'none', borderRadius: 10, border: '1px solid var(--mm-border)', background: 'var(--mm-surface)', boxSizing: 'border-box' }}
                  data-mm-plane=""
                />
                {graphState !== 'ready' && (
                  <div role="status" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 16, textAlign: 'center', color: 'var(--mm-text-muted)', fontSize: 'calc(14 * var(--mm-px))' }}>
                    {graphState === 'failed' ? (
                      <div>
                        <p style={{ margin: '0 0 8px' }}>The graph could not load. Your lines, the table and the trace still work.</p>
                        <button type="button" onClick={() => setRetry((count) => count + 1)} style={BUTTON}>Try again</button>
                      </div>
                    ) : 'Loading the graph…'}
                  </div>
                )}
                {graphState === 'ready' && points.length > 0 && boardSize.width > 0 && (
                  <div role="group" aria-label={`Points on line ${selectedIndex + 1}`} data-graphing-points="" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', borderRadius: 10 }}>
                    {points.map((point) => {
                      const at = toScreen(point);
                      const chosen = shownPoint === point;
                      return (
                        <button
                          key={pointKey(point)}
                          type="button"
                          data-graphing-point={point.kinds.join(' ')}
                          aria-label={describePoint(point)}
                          aria-pressed={chosen}
                          onClick={() => {
                            setSelectedPoint(chosen ? null : pointKey(point));
                            if (!chosen) setAnnouncement(describePoint(point));
                          }}
                          style={{ position: 'absolute', left: at.left - 16, top: at.top - 16, width: 32, height: 32, padding: 0, border: 'none', borderRadius: '50%', background: 'transparent', cursor: 'pointer', pointerEvents: 'auto', display: 'grid', placeItems: 'center' }}
                        >
                          <span aria-hidden="true" style={{ width: chosen ? 14 : 11, height: chosen ? 14 : 11, borderRadius: '50%', background: pointColor, boxShadow: '0 0 0 2px var(--mm-surface)' }} />
                        </button>
                      );
                    })}
                    {shownPoint && (() => {
                      const at = toScreen(shownPoint);
                      const right = at.left > boardSize.width * 0.6;
                      const below = at.top < 64; // the label is about 50px tall
                      return (
                        <div
                          data-graphing-point-label=""
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            ...(right ? { right: boardSize.width - at.left + 12 } : { left: at.left + 12 }),
                            ...(below ? { top: at.top + 12 } : { bottom: boardSize.height - at.top + 8 }),
                            padding: '3px 7px',
                            borderRadius: 6,
                            background: 'var(--mm-surface)',
                            border: `1px solid ${pointColor}`,
                            color: 'var(--mm-text-strong)',
                            fontSize: 'calc(14 * var(--mm-px))',
                            fontWeight: 800,
                            whiteSpace: 'nowrap',
                            fontVariantNumeric: 'tabular-nums',
                            pointerEvents: 'none',
                          }}
                        >
                          {pointLabel(shownPoint)}
                          <span style={{ display: 'block', fontSize: 'calc(11.5 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text-muted)' }}>
                            {shownPoint.kinds.map((kind) => POINT_KIND_NAMES[kind]).join(', ')}
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
              {keyPoints && graphState === 'ready' && anyDrawn && (
                <p data-graphing-point-hint="" style={{ margin: '6px 0 0', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.4 }}>
                  {!selectedDraws
                    ? 'Tap a line to see its points.'
                    // No solution / every x (A.5A): true wherever the student looks.
                    : equationSidesRelation(parsed[selectedIndex]) === 'never-meet'
                      ? `The two sides of line ${selectedIndex + 1} never meet, wherever you look: the equation has no solution.`
                    : equationSidesRelation(parsed[selectedIndex]) === 'same'
                      ? `The two sides of line ${selectedIndex + 1} are the same line: every x is a solution (infinitely many solutions).`
                    : points.length
                      ? `Tap a gray point on line ${selectedIndex + 1} to see its coordinates.`
                      : `Line ${selectedIndex + 1} has no intercepts, turns or crossings on screen. Move or zoom to look somewhere else.`}
                </p>
              )}
              {/* Seven across on a Chromebook; on a phone the zoom row and
                  the arrow row, so "Reset" keeps room for its word. */}
              <div role="group" aria-label="Move and zoom the graph" style={{ display: 'grid', gridTemplateColumns: `repeat(${narrow || floating ? 4 : 7}, minmax(0, 1fr))`, gap: 6, marginTop: 8 }}>
                <button type="button" aria-label="Zoom in" onClick={() => applyView(zoomViewport(view, 0.5))} style={BUTTON}>+</button>
                <button type="button" aria-label="Zoom out" onClick={() => applyView(zoomViewport(view, 2))} style={BUTTON}>−</button>
                <button type="button" aria-label="Reset the view" onClick={() => applyView([...DEFAULT_VIEWPORT])} style={{ ...BUTTON, padding: '0 6px', fontSize: 'calc(13.5 * var(--mm-px))', gridColumn: narrow || floating ? 'span 2' : undefined }}>Reset</button>
                <button type="button" aria-label="Move left" onClick={() => applyView(panViewport(view, -0.25, 0))} style={BUTTON}>←</button>
                <button type="button" aria-label="Move right" onClick={() => applyView(panViewport(view, 0.25, 0))} style={BUTTON}>→</button>
                <button type="button" aria-label="Move up" onClick={() => applyView(panViewport(view, 0, 0.25))} style={BUTTON}>↑</button>
                <button type="button" aria-label="Move down" onClick={() => applyView(panViewport(view, 0, -0.25))} style={BUTTON}>↓</button>
              </div>
            </div>

            <div style={{ gridArea: 'tools', display: 'grid', gap: 14, minWidth: 0 }}>
            <div>
              <div style={SECTION_LABEL}>Trace</div>
              <label htmlFor={`${baseId}-trace`} style={{ display: 'block', marginTop: 4, fontSize: 'calc(14 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)' }}>Find y when x =</label>
              <input
                id={`${baseId}-trace`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={traceX}
                onChange={(event) => setTraceX(event.target.value.slice(0, 24))}
                style={{ ...INPUT, marginTop: 6, maxWidth: 200 }}
              />
              {traceValue !== null && (
                <ul aria-live="polite" style={{ margin: '8px 0 0', paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 4, fontSize: 'calc(14.5 * var(--mm-px))' }}>
                  {!Number.isFinite(traceValue) && <li style={{ color: 'var(--mm-warning-text)' }}>Type a number for x.</li>}
                  {Number.isFinite(traceValue) && !graphable.length && <li style={{ color: 'var(--mm-text-muted)' }}>{noLineText}</li>}
                  {Number.isFinite(traceValue) && graphable.map(({ line, index, entry }) => (
                    <li key={line.id} data-graphing-trace={index + 1} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <Swatch style={LINE_STYLES[index % LINE_STYLES.length]} dark={dark} />
                      <span>Line {index + 1}: y = <strong>{formatNumber(evaluateAt(entry, traceValue))}</strong></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {keyPoints && (
              <div data-graphing-key-points="">
                <div id={`${baseId}-key-points-label`} style={SECTION_LABEL}>Zeros, minimum and maximum</div>
                {featureEntry ? (
                  <div style={{ marginTop: 4, display: 'grid', gap: 6 }}>
                    <p style={{ margin: 0, fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.45 }}>
                      For the part of the graph on screen. Minimum and maximum are the line&apos;s turning points, not the ends of what is on screen. Move or zoom the graph to look somewhere else.
                    </p>
                    {graphable.length > 1 && (
                      <label style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, maxWidth: 200 }}>
                        Line
                        <select
                          value={featureEntry.line.id}
                          onChange={(event) => setFeatureLine(Number(event.target.value))}
                          style={{ ...INPUT, marginTop: 4 }}
                        >
                          {graphable.map(({ line, index }) => <option key={line.id} value={line.id}>Line {index + 1}</option>)}
                        </select>
                      </label>
                    )}
                    {features && (
                      <dl aria-labelledby={`${baseId}-key-points-label`} style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: '4px 10px', fontSize: 'calc(14.5 * var(--mm-px))' }}>
                        <dt style={{ fontWeight: 800 }}>Zeros</dt>
                        <dd data-graphing-zeros="" style={{ margin: 0 }}>
                          {features.zeros.length ? features.zeros.map((x) => `x = ${formatNumber(x)}`).join('; ') : 'None on screen'}{features.more.zeros ? '; and more' : ''}
                        </dd>
                        <dt style={{ fontWeight: 800 }}>Minimum</dt>
                        <dd data-graphing-minima="" style={{ margin: 0 }}>
                          {features.minima.length ? features.minima.map(point).join('; ') : 'No turn on screen'}{features.more.minima ? '; and more' : ''}
                        </dd>
                        <dt style={{ fontWeight: 800 }}>Maximum</dt>
                        <dd data-graphing-maxima="" style={{ margin: 0 }}>
                          {features.maxima.length ? features.maxima.map(point).join('; ') : 'No turn on screen'}{features.more.maxima ? '; and more' : ''}
                        </dd>
                      </dl>
                    )}
                  </div>
                ) : <p style={{ margin: '4px 0 0', fontSize: 'calc(13.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{noLineText}</p>}
              </div>
            )}

            {meetText && (
              <div data-graphing-intersections="">
                <div style={SECTION_LABEL}>Where two lines meet</div>
                <div style={{ marginTop: 4, display: 'grid', gap: 6 }}>
                  {meetable.length > 2 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {[meetFirst, meetSecond].map((chosen, slot) => (
                        <label key={slot === 0 ? 'first' : 'second'} style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700, maxWidth: 200 }}>
                          {slot === 0 ? 'First line' : 'Second line'}
                          <select
                            value={chosen.line.id}
                            onChange={(event) => {
                              const id = Number(event.target.value);
                              setMeetLines(slot === 0 ? [id, meetSecond.line.id] : [meetFirst.line.id, id]);
                            }}
                            style={{ ...INPUT, marginTop: 4 }}
                          >
                            {meetable.map(({ line, index }) => <option key={line.id} value={line.id}>Line {index + 1}</option>)}
                          </select>
                        </label>
                      ))}
                    </div>
                  )}
                  <p data-graphing-meet="" style={{ margin: 0, fontSize: 'calc(14.5 * var(--mm-px))' }}>{meetText}</p>
                </div>
              </div>
            )}

            <details>
              <summary style={{ ...SECTION_LABEL, cursor: 'pointer', padding: '8px 0' }}>Table of values</summary>
              {graphable.length ? (
                <div style={{ marginTop: 8, display: 'grid', gap: 8 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8 }}>
                    <label style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700 }}>
                      Line
                      <select
                        value={tableEntry?.line.id ?? ''}
                        onChange={(event) => setTableLine(Number(event.target.value))}
                        style={{ ...INPUT, marginTop: 4 }}
                      >
                        {graphable.map(({ line, index }) => <option key={line.id} value={line.id}>Line {index + 1}</option>)}
                      </select>
                    </label>
                    <label style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700 }}>
                      Start at x =
                      <input type="text" inputMode="decimal" autoComplete="off" value={tableStart} onChange={(event) => setTableStart(event.target.value.slice(0, 24))} style={{ ...INPUT, marginTop: 4 }} />
                    </label>
                    <label style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700 }}>
                      Step
                      <input type="text" inputMode="decimal" autoComplete="off" value={tableStep} onChange={(event) => setTableStep(event.target.value.slice(0, 24))} style={{ ...INPUT, marginTop: 4 }} />
                    </label>
                  </div>
                  {tableRows.length ? (
                    <table data-graphing-table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 360, fontSize: 'calc(15 * var(--mm-px))', fontVariantNumeric: 'tabular-nums' }}>
                      <caption style={{ textAlign: 'left', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)', paddingBottom: 4 }}>Values for line {tableEntry.index + 1}</caption>
                      <thead>
                        <tr>
                          <th scope="col" style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '2px solid var(--mm-border)' }}>x</th>
                          <th scope="col" style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '2px solid var(--mm-border)' }}>y</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tableRows.map((row) => (
                          <tr key={row.x}>
                            <td style={{ padding: '5px 8px', borderBottom: '1px solid var(--mm-border)' }}>{formatNumber(row.x)}</td>
                            <td style={{ padding: '5px 8px', borderBottom: '1px solid var(--mm-border)' }}>{formatNumber(row.y)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : <p role="status" style={{ margin: 0, fontSize: 'calc(13.5 * var(--mm-px))', color: 'var(--mm-warning-text)' }}>Type a number to start at and a step that is not 0.</p>}
                </div>
              ) : <p style={{ margin: '8px 0 0', fontSize: 'calc(13.5 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{noLineText}</p>}
            </details>

            <details data-graphing-window="">
              <summary style={{ ...SECTION_LABEL, cursor: 'pointer', padding: '8px 0' }}>Window</summary>
              <form onSubmit={applyWindow} style={{ marginTop: 8, display: 'grid', gap: 8 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                  {[['xMin', 'Smallest x'], ['xMax', 'Largest x'], ['yMin', 'Smallest y'], ['yMax', 'Largest y']].map(([key, name]) => (
                    <label key={key} style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700 }}>
                      {name}
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        data-graphing-window-field={key}
                        value={windowDraft?.[key] ?? ''}
                        onChange={(event) => setWindowDraft((current) => ({ ...current, [key]: event.target.value.slice(0, 24) }))}
                        style={{ ...INPUT, marginTop: 4 }}
                      />
                    </label>
                  ))}
                </div>
                {windowError && <p role="status" style={{ margin: 0, fontSize: 'calc(13.5 * var(--mm-px))', color: 'var(--mm-warning-text)' }}>{windowError}</p>}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button type="submit" style={BUTTON}>Set window</button>
                  <button type="button" onClick={() => { setWindowError(''); applyView([...DEFAULT_VIEWPORT]); }} style={BUTTON}>Default view</button>
                </div>
              </form>
            </details>
            </div>
          </div>
          <div aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>{announcement}</div>
        </section>
        {onTabOut && <span {...examToolTabEdge('end', panelRef, onTabOut)} />}
        </>,
        document.body,
      )}
    </>
  );
}
