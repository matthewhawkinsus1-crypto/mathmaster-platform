/*
 * THE STAAR TEST SCREEN, AROUND AN ORDINARY MATHMASTER SECTION (STAAR mode, run B;
 * docs/plans/2026-12-04-staar-mode-and-dol5-review.md, section 3 is the spec).
 *
 * A PRESENTATION, NOT A TEST LOCK (owner decision 3). The question inside is the
 * student's ordinary question, rendered by QuestionEngine with the section's own
 * feedback, hints and tries: a practice review still says right or wrong at
 * once and offers hints and tries, an exit ticket still holds its feedback until
 * it is submitted. This screen only changes how the section looks and how the
 * student moves through it:
 *
 *   - the top bar (Items, progress, title and name, Help, Pause);
 *   - the toolbar (Back, Next, Save; References, Calculator, Notepad,
 *     Graph/Draw, Line Reader, Zoom Out, Zoom In, System Settings), which on a
 *     phone folds its tools into one Tools menu;
 *   - the question header (number badge, student name / Last Saved, ≡▾ menu
 *     with Mark for Review and Strikethrough), pinned while the question scrolls;
 *   - one question per page, the "You have not answered…" warning, the Items
 *     strip with ▲ and flag marks, and the end-of-test review page whose Submit
 *     finishes the section the way the ordinary screen does.
 *
 * Its own lazy chunk (app/lazyScreens.js): nothing here is on any student's
 * first load. Pure rules are in platform/staar/staarTestModel.js.
 *
 * ANSWER TYPES STILL TO COME (run C: multiselect, inline drop-down, tiles into
 * boxes, match table) plug in without changes here: an answer card that carries
 * `data-staar-option="<id>"` can be struck through from the question menu, and
 * the question body carries `data-staar-question-type` for STAAR-mode styling
 * in StaarShell.css.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ReferenceSheetContent } from '../assessment/AssignmentReferenceSheet.jsx';
import { STAAR_ALGEBRA1_REFERENCE_SHEET } from '../../platform/assessment/staarAlgebra1ReferenceSheet.js';
import {
  NOTEPAD_LIMIT, NOT_ANSWERED_WARNING, REVIEW_HEADING, STAAR_COLOR_SCHEMES, STAAR_MOVE, STAAR_ZOOM_MAX_LEVEL,
  buildStaarItems, clampNote, clampZoomLevel, describeStaarItem, lastSavedLabel, readMarks, readNotes,
  readStaarSettings, readUnchecked, setUnchecked, staarBack, staarNext, staarProgressPercent, staarReviewSummary,
  toggleMark, toggleStrike, writeMarks, writeNote, writeStaarSettings, writeUnchecked, zoomFactor, zoomFontPx, zoomLabel,
} from '../../platform/staar/staarTestModel.js';
import {
  BackGlyph, BellGlyph, CalculatorGlyph, FlagGlyph, GraphDrawGlyph, LineReaderGlyph, NextGlyph, NotepadGlyph,
  ReferencesGlyph, SaveGlyph, SettingsGlyph, ToolsGlyph, UnansweredGlyph, UncheckedGlyph, UpDownChevron, ZoomInGlyph, ZoomOutGlyph,
} from './staarIcons.jsx';
import Dialog from '../../ui/Dialog.jsx';
import { SR_ONLY_STYLE } from '../../ui/srOnly.js';
import { scrollMotion } from '../../motionPreference.js';
import { StaarHostContext } from '../../platform/staar/staarHostContext.js';
import { makeInertBehind } from '../../platform/staar/staarInert.js';
import './StaarShell.css';

const PHONE_QUERY = '(max-width: 700px)';
const usePhone = () => {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(PHONE_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia?.(PHONE_QUERY);
    if (!query) return undefined;
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);
  return Boolean(phone);
};

/* ------------------------------------------------------------------ dialog */

// A modal of the test's, on MathMaster's one accessible dialog (src/ui/Dialog.jsx):
// focus goes in and stays in, Escape closes it, focus returns to its opener.
function StaarDialog({ title, kind = 'dialog', onClose = null, children, actions, className = '' }) {
  const titleId = `staar-dialog-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <div className="staar-modal-backdrop" role="presentation">
      <Dialog role={kind} aria-labelledby={titleId} onClose={onClose} closeOnEscape={Boolean(onClose)} className={`staar-modal ${className}`}>
        {kind === 'alertdialog' ? <div className="staar-modal-side" aria-hidden="true"><BellGlyph /></div> : null}
        <div className="staar-modal-main">
          <h2 id={titleId} className="staar-modal-title">{title}</h2>
          <div className="staar-modal-body">{children}</div>
          {actions ? <div className="staar-modal-actions">{actions}</div> : null}
        </div>
      </Dialog>
    </div>
  );
}

const DialogButton = ({ children, onClick, primary = false, ...rest }) => (
  <button type="button" data-staar-dialog-action="" className={`staar-pill-button${primary ? ' is-primary' : ''}`} onClick={onClick} {...rest}>{children}</button>
);

/* ---------------------------------------------------------- floating panel */

/*
 * ONE WINDOW AT A TIME WHERE TWO COVER THE QUESTION. References and the
 * calculator together leave nothing of the question on a screen under 1200px
 * wide (at 1024 it could not be read at all): opening one closes the other.
 * What was typed in the calculator is there when it opens again.
 */
export const TWO_WINDOWS_MIN_WIDTH = 1200;
export const roomForOneWindow = (width = window.innerWidth) => width < TWO_WINDOWS_MIN_WIDTH;

// A movable panel the size of the test's (604×604): drag it by its title bar,
// resize it from its corner. On a phone it is a sheet from the bottom.
function FloatingPanel({ title, onClose, children, phone, label }) {
  const panelRef = useRef(null);
  const [place, setPlace] = useState(null);
  const titleId = `staar-panel-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  useEffect(() => { panelRef.current?.focus({ preventScroll: true }); }, []);
  const startDrag = (event) => {
    if (phone || event.button !== 0 || event.target.closest('button')) return;
    const box = panelRef.current.getBoundingClientRect();
    const dx = event.clientX - box.left;
    const dy = event.clientY - box.top;
    const move = (moveEvent) => setPlace({
      left: Math.max(0, Math.min(window.innerWidth - 80, moveEvent.clientX - dx)),
      top: Math.max(0, Math.min(window.innerHeight - 40, moveEvent.clientY - dy)),
    });
    const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    event.preventDefault();
  };
  return (
    <section
      ref={panelRef}
      role="dialog"
      aria-labelledby={titleId}
      aria-label={label}
      tabIndex={-1}
      className={`staar-floating${phone ? ' is-sheet' : ''}`}
      data-staar-floating=""
      style={place && !phone ? { left: place.left, top: place.top, right: 'auto' } : undefined}
      onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); onClose(); } }}
    >
      <header className="staar-floating-title" onPointerDown={startDrag}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="staar-floating-close" onClick={onClose} aria-label={`Close ${title}`}>✕</button>
      </header>
      <div className="staar-floating-body">{children}</div>
    </section>
  );
}

/* --------------------------------------------- the question's calculator */

/*
 * CHOOSE A CALCULATOR, AS THE TEST DOES (Desmos-like calculator, phase 7). On
 * the STAAR test the toolbar's Calculator button first opens a small panel
 * over the lower-left of the question with two large buttons, one for each
 * calculator, and a student who has never met that step loses time on test
 * day. Ours offers MathMaster's two: the graphing calculator and the keypad
 * calculator. Shown only where the question offers the graphing calculator
 * (QuestionEngine's `calculator.choice`); where it offers the keypad alone,
 * the button opens that, as before. Which calculators a question may have is
 * still the calculator policy's decision, made in QuestionEngine.
 */
function CalculatorChooser({ onChoose, onClose }) {
  const panelRef = useRef(null);
  const titleId = `staar-chooser-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  useEffect(() => { panelRef.current?.querySelector('[data-staar-calculator-choice]')?.focus({ preventScroll: true }); }, []);
  return (
    <section
      ref={panelRef}
      role="dialog"
      aria-labelledby={titleId}
      className="staar-chooser"
      data-staar-calculator-chooser=""
      onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); onClose(); } }}
    >
      <header className="staar-floating-title">
        <h2 id={titleId}>Choose a Calculator</h2>
        <button type="button" className="staar-floating-close" onClick={onClose} aria-label="Close Choose a Calculator">✕</button>
      </header>
      <div className="staar-chooser-body">
        <button type="button" className="staar-chooser-pill" data-staar-calculator-choice="graphing" onClick={() => onChoose('graphing')}>Graphing Calculator</button>
        <button type="button" className="staar-chooser-pill" data-staar-calculator-choice="keypad" onClick={() => onChoose('keypad')}>Keypad Calculator</button>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- shell */

/**
 * @param title         the assignment's title
 * @param sectionLabel  the section's name ("Practice")
 * @param studentName   shown in the top bar and under the question number
 * @param entries       [{ index, status, available }] this section's questions, in order
 * @param currentIndex  the storage index on screen
 * @param onGoTo        (index) => void
 * @param onPause       () => void — leaves the test (work is saved as always)
 * @param onFinish      () => void — Submit on the review page: finishes the section
 * @param finishWhere   words for where Submit leads ("your results")
 * @param children      the student's ordinary question stage (QuestionEngine and its
 *                      save lines), unchanged: it learns it is on this screen from
 *                      StaarHostContext
 * @param questionType  the question's tool type, for STAAR-mode styling
 * @param storageKey    staarSessionKey(...) for marks, notes and settings
 * @param onSave        () => Promise — the toolbar's Save (null in a preview)
 * @param persistenceStatus the workspace's save status (saveStatusModel.js): "Last
 *                      Saved" only once MathMaster has the work ('durable' / 'submitted')
 * @param notices       [{ key, title, text, action? }] the assignment's status lines
 * @param saveProblem   a sentence when work is not being saved
 */
export default function StaarShell({
  title = '',
  sectionLabel = '',
  studentName = '',
  entries = [],
  currentIndex = null,
  onGoTo,
  onPause,
  onFinish = null,
  finishWhere = '',
  children = null,
  questionType = '',
  storageKey = 'mm-staar',
  onSave = null,
  persistenceStatus = 'idle',
  notices = [],
  saveProblem = '',
  preview = false,
}) {
  const phone = usePhone();
  const [marks, setMarks] = useState(() => readMarks(storageKey));
  // Questions holding an answer the student has not checked (the question says, onDraftState).
  const [unchecked, setUncheckedSet] = useState(() => readUnchecked(storageKey));
  const [notes, setNotes] = useState(() => readNotes(storageKey));
  const [settings, setSettings] = useState(() => readStaarSettings(storageKey));
  const [struck, setStruck] = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [itemsOpen, setItemsOpen] = useState(false);
  const [dialog, setDialog] = useState(null); // 'warning' | 'pause' | 'help' | 'notepad' | 'settings' | 'submit'
  const [panel, setPanel] = useState(null); // 'references' | 'calculatorChooser'
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [questionMenuOpen, setQuestionMenuOpen] = useState(false);
  const [strikeMode, setStrikeMode] = useState(false);
  const [lineReader, setLineReader] = useState(null); // top (px) while on
  const [hostTools, setHostTools] = useState(null);
  const [savedAt, setSavedAt] = useState({});
  const [saveNote, setSaveNote] = useState('');
  const [optionCount, setOptionCount] = useState(0);
  const [scroll, setScroll] = useState({ more: false, end: true });
  const scrollRef = useRef(null);
  const bodyRef = useRef(null);
  const noteDraftRef = useRef('');

  useEffect(() => { writeMarks(storageKey, marks); }, [storageKey, marks]);
  useEffect(() => { writeUnchecked(storageKey, unchecked); }, [storageKey, unchecked]);
  useEffect(() => { writeStaarSettings(storageKey, settings); }, [storageKey, settings]);
  // The page behind the test does not scroll; the question does.
  useEffect(() => {
    document.body.classList.add('mm-staar-active');
    return () => document.body.classList.remove('mm-staar-active');
  }, []);
  // The ordinary screen is still drawn behind this one (the question itself is
  // this screen's child): nothing behind can be reached with Tab or a screen
  // reader while the test is up. Portals at the page's top (the question's
  // tools, dialogs and toasts) are not behind it and stay reachable, and so do
  // the live regions beside it: "question 2 of 5" after Next is said by the
  // workspace's announcer (staarInert.js).
  const shellRef = useRef(null);
  useEffect(() => makeInertBehind(shellRef.current, document.getElementById('root') || document.body), []);
  // The question's graphing calculator is drawn at the page's top, outside
  // this screen: a fixed colour scheme's two colours go on the body for it
  // (StaarShell.css), and come off with the scheme or the screen.
  useEffect(() => {
    const { body } = document;
    const shell = shellRef.current;
    if (!shell || !settings.colorScheme || settings.colorScheme === 'default') return undefined;
    const look = window.getComputedStyle(shell);
    body.setAttribute('data-staar-scheme', settings.colorScheme);
    body.style.setProperty('--staar-bg', look.getPropertyValue('--staar-bg').trim());
    body.style.setProperty('--staar-fg', look.getPropertyValue('--staar-fg').trim());
    return () => {
      body.removeAttribute('data-staar-scheme');
      body.style.removeProperty('--staar-bg');
      body.style.removeProperty('--staar-fg');
    };
  }, [settings.colorScheme]);

  const items = useMemo(() => buildStaarItems({ entries, marked: marks, current: currentIndex, unchecked }), [entries, marks, currentIndex, unchecked]);
  const current = items.find((item) => item.current) || null;
  const progress = staarProgressPercent(items);
  const summary = staarReviewSummary(items);
  const backMove = staarBack({ items, current: currentIndex });

  // LAST SAVED: only once MathMaster has the work (the workspace's own save
  // status, saveStatusModel.js: 'durable' or 'submitted'), never while it is
  // only on this device or on its way. A STUDENT IS NEVER TOLD "SAVED" EARLY.
  const savedByServer = ['durable', 'submitted'].includes(String(persistenceStatus));
  const savedByServerRef = useRef(savedByServer);
  const latestStatusRef = useRef(persistenceStatus);
  latestStatusRef.current = persistenceStatus;
  useEffect(() => {
    if (savedByServer && !savedByServerRef.current) setSavedAt((value) => ({ ...value, [currentIndex]: Date.now() }));
    savedByServerRef.current = savedByServer;
  }, [savedByServer, currentIndex]);

  // A new question starts at its top, with its own menus closed.
  useEffect(() => {
    scrollRef.current?.scrollTo?.({ top: 0 });
    setQuestionMenuOpen(false);
    setStrikeMode(false);
    setSaveNote('');
  }, [currentIndex, reviewOpen]);

  // Scroll cues: "⌄" while there is more below, a green bar at the end.
  const measureScroll = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;
    const more = element.scrollTop + element.clientHeight < element.scrollHeight - 4;
    setScroll((previous) => (previous.more === more && previous.end === !more ? previous : { more, end: !more }));
  }, []);
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return undefined;
    measureScroll();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureScroll) : null;
    observer?.observe(element);
    if (element.firstElementChild) observer?.observe(element.firstElementChild);
    return () => observer?.disconnect();
  }, [measureScroll, currentIndex, reviewOpen]);

  // Strikethrough: answer options a question offers (data-staar-option).
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return undefined;
    const apply = () => {
      const options = body.querySelectorAll('[data-staar-option]');
      setOptionCount(options.length);
      const list = new Set(struck[currentIndex] || []);
      options.forEach((option) => {
        if (list.has(option.getAttribute('data-staar-option'))) option.setAttribute('data-staar-struck', '');
        else option.removeAttribute('data-staar-struck');
      });
    };
    apply();
    const observer = typeof MutationObserver !== 'undefined' ? new MutationObserver(apply) : null;
    observer?.observe(body, { childList: true, subtree: true });
    return () => observer?.disconnect();
  }, [struck, currentIndex, reviewOpen]);
  const onBodyClickCapture = (event) => {
    if (!strikeMode) return;
    const option = event.target.closest?.('[data-staar-option]');
    if (!option) return;
    event.preventDefault();
    event.stopPropagation();
    setStruck((value) => toggleStrike(value, currentIndex, option.getAttribute('data-staar-option')));
  };

  /* moving */
  const goTo = (index) => {
    setReviewOpen(false);
    setItemsOpen(false);
    setDialog(null);
    if (index !== currentIndex) onGoTo?.(index);
  };
  const next = ({ confirmed = false } = {}) => {
    if (reviewOpen) return;
    const move = staarNext({ items, current: currentIndex, confirmed });
    if (move.kind === STAAR_MOVE.WARN) { setDialog('warning'); return; }
    setDialog(null);
    if (move.kind === STAAR_MOVE.REVIEW) { setReviewOpen(true); setItemsOpen(false); return; }
    goTo(move.index);
  };
  const back = () => {
    if (reviewOpen) { setReviewOpen(false); return; }
    if (backMove.kind === STAAR_MOVE.GO) goTo(backMove.index);
  };
  // The question's own "Next" (after an answer) goes the same way.
  const nextRef = useRef(next);
  nextRef.current = next;
  const onNextFromQuestion = useCallback(() => nextRef.current(), []);
  // The question on screen says whether its answer is checked; it is this
  // index's question (the workspace remounts the question for each index).
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const onDraftState = useCallback((value) => {
    setUncheckedSet((set) => setUnchecked(set, currentIndexRef.current, value));
  }, []);
  const onChooseCalculator = useCallback(() => setPanel('calculatorChooser'), []);
  const hostContext = useMemo(() => ({ onHostTools: setHostTools, onNext: onNextFromQuestion, onDraftState, onChooseCalculator }), [onNextFromQuestion, onDraftState, onChooseCalculator]);

  // CHECK IT: Submit Test's warning takes the student to a question whose
  // answer is not checked and puts focus on that question's own Submit (its
  // check), which the student presses. The screen never presses it: a check
  // spends one of the question's limited tries. If the button cannot take
  // focus (the answer is incomplete), focus goes to the answer itself.
  const checkFocusRef = useRef(null);
  const checkItem = (index) => {
    checkFocusRef.current = index;
    if (index === currentIndex) { setReviewOpen(false); setDialog(null); setItemsOpen(false); } else goTo(index);
  };
  useEffect(() => {
    if (checkFocusRef.current === null || checkFocusRef.current !== currentIndex || reviewOpen) return undefined;
    let frame = 0;
    const until = Date.now() + 15_000;
    const tryFocus = () => {
      const body = bodyRef.current;
      const button = body?.querySelector('.mathmaster-bar-submit');
      const target = button && !button.disabled
        ? button
        : body?.querySelector('math-field, input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)');
      if (target && (button || Date.now() > until - 12_000)) {
        checkFocusRef.current = null;
        target.scrollIntoView?.({ block: 'center', behavior: scrollMotion() });
        target.focus({ preventScroll: true });
        return;
      }
      if (Date.now() < until) frame = window.requestAnimationFrame(tryFocus);
      else checkFocusRef.current = null;
    };
    frame = window.requestAnimationFrame(tryFocus);
    return () => window.cancelAnimationFrame(frame);
  }, [currentIndex, reviewOpen, dialog]);

  const save = async () => {
    if (!onSave) { setSaveNote('Preview: nothing is saved.'); return; }
    setSaveNote('Saving…');
    try {
      await onSave();
      // Everything owed was sent: saved now. Still on its way (offline, a
      // refusal under review): the save line under the question says where.
      if (['durable', 'submitted', 'idle'].includes(String(latestStatusRef.current))) {
        setSavedAt((value) => ({ ...value, [currentIndex]: Date.now() }));
        setSaveNote('');
      } else {
        setSaveNote('Saved on this device. MathMaster is still sending it.');
      }
    } catch {
      setSaveNote('Not saved yet. MathMaster keeps trying; keep this tab open.');
    }
  };

  /* tools */
  const zoom = clampZoomLevel(settings.zoom);
  const setZoom = (level) => setSettings((value) => ({ ...value, zoom: clampZoomLevel(level) }));
  const toggleLineReader = () => setLineReader((value) => (value === null ? Math.round((scrollRef.current?.getBoundingClientRect().top || 160) + 90) : null));
  const moveLineReader = (event) => {
    if (lineReader === null || event.pointerType === 'touch') return;
    setLineReader(Math.round(event.clientY - (zoomFontPx(zoom) * 1.4) / 2 - 4));
  };
  const lineStep = Math.round(zoomFontPx(zoom) * 1.4);
  const calculator = hostTools?.calculator || null;
  const tools = [
    { id: 'references', label: 'References', glyph: <ReferencesGlyph />, pressed: panel === 'references', onClick: () => {
      if (panel !== 'references' && calculator?.open && roomForOneWindow()) hostTools?.toggleCalculator();
      setPanel((value) => (value === 'references' ? null : 'references'));
    } },
    {
      id: 'calculator',
      label: 'Calculator',
      glyph: <CalculatorGlyph />,
      pressed: Boolean(calculator?.open) || panel === 'calculatorChooser',
      disabled: !reviewOpen && calculator ? !calculator.available : true,
      title: calculator && !calculator.available ? calculator.reason : undefined,
      // Open: it closes. Closed, with two calculators to offer: the chooser, as on the test. Otherwise the one it has.
      onClick: () => {
        if (panel === 'references' && !calculator?.open && roomForOneWindow()) setPanel(null);
        if (panel === 'calculatorChooser') setPanel(null);
        else if (!calculator?.open && calculator?.choice) setPanel('calculatorChooser');
        else hostTools?.toggleCalculator();
      },
    },
    { id: 'notepad', label: 'Notepad', glyph: <NotepadGlyph />, disabled: reviewOpen || !current, onClick: () => { noteDraftRef.current = notes[currentIndex] || ''; setDialog('notepad'); } },
    { id: 'graphDraw', label: 'Graph/Draw', glyph: <GraphDrawGlyph />, disabled: reviewOpen || !hostTools?.scratchpad?.available || hostTools?.scratchpad?.loading, onClick: () => hostTools?.openScratchpad() },
    { id: 'lineReader', label: 'Line Reader', glyph: <LineReaderGlyph />, pressed: lineReader !== null, onClick: toggleLineReader },
    { id: 'zoomOut', label: 'Zoom Out', glyph: <ZoomOutGlyph />, disabled: zoom <= 0, onClick: () => setZoom(zoom - 1) },
    { id: 'zoomIn', label: 'Zoom In', glyph: <ZoomInGlyph />, disabled: zoom >= STAAR_ZOOM_MAX_LEVEL, onClick: () => setZoom(zoom + 1) },
    { id: 'settings', label: 'System Settings', glyph: <SettingsGlyph />, onClick: () => setDialog('settings') },
  ];
  // The chooser goes away when it is answered. Focus is put back on the button that opened it first (Calculator, or
  // Tools where the toolbar is folded), so it is never left on nothing, and so the calculator that opens next hands
  // focus back to that button when it closes.
  const focusCalculatorButton = () => {
    const shell = shellRef.current;
    const button = shell?.querySelector('.staar-tool[data-staar-tool="calculator"]:not([disabled])') || shell?.querySelector('[data-staar-tool="toolsMenu"]');
    button?.focus({ preventScroll: true });
  };
  // The reference sheet closes the same way.
  const focusReferencesButton = () => {
    const shell = shellRef.current;
    (shell?.querySelector('.staar-tool[data-staar-tool="references"]') || shell?.querySelector('[data-staar-tool="toolsMenu"]'))?.focus({ preventScroll: true });
  };
  const toolButton = (tool) => (
    <button
      key={tool.id}
      type="button"
      className="staar-tool"
      data-staar-tool={tool.id}
      onClick={tool.onClick}
      disabled={tool.disabled}
      aria-pressed={tool.pressed === undefined ? undefined : tool.pressed}
      title={tool.title || tool.label}
    >
      <span className="staar-tool-ring">{tool.glyph}</span>
      <span className="staar-tool-label">{tool.label}</span>
    </button>
  );
  const questionNumber = current?.number || 1;
  const markedNow = Boolean(current?.marked);
  const savedLine = lastSavedLabel(savedAt[currentIndex]);
  const finishLine = finishWhere ? `Submit Test finishes this section and takes you to ${finishWhere}.` : 'Submit Test finishes this section.';
  const submit = () => {
    if (summary.confirmation) { setDialog('submit'); return; }
    onFinish?.();
  };

  const legend = (
    <ul className="staar-legend" aria-label="What the marks mean">
      <li><FlagGlyph /> Marked for review</li>
      <li><UnansweredGlyph /> Not answered</li>
      <li><UncheckedGlyph /> Not checked yet</li>
    </ul>
  );
  const pill = (item, extra = '') => (
    <button
      key={item.index}
      type="button"
      className={`staar-item-pill${item.current && !reviewOpen ? ' is-current' : ''}${extra}`}
      onClick={() => goTo(item.index)}
      disabled={!item.available}
      aria-label={describeStaarItem({ ...item, current: item.current && !reviewOpen })}
      data-staar-item={item.number}
      data-answered={item.answered ? 'true' : 'false'}
      data-unchecked={item.unchecked ? 'true' : undefined}
      data-marked={item.marked ? 'true' : undefined}
    >
      {item.marked ? <FlagGlyph size={13} /> : null}
      <span>{item.number}</span>
      {item.unchecked ? <UncheckedGlyph size={12} /> : !item.answered ? <UnansweredGlyph size={12} /> : null}
    </button>
  );

  return (
    <div
      ref={shellRef}
      className="staar-shell"
      data-staar-shell=""
      data-staar-scheme={settings.colorScheme}
      data-staar-phone={phone ? '' : undefined}
      style={{ '--staar-zoom': zoomFactor(zoom) }}
    >
      {/* TOP BAR: one 20px line. */}
      <header className="staar-topbar">
        <button type="button" className="staar-items-button" aria-expanded={itemsOpen} aria-controls="staar-items-strip" onClick={() => setItemsOpen((value) => !value)}>
          Items <UpDownChevron />
        </button>
        <div className="staar-progress" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <span className="staar-progress-track"><span className="staar-progress-fill" style={{ width: `${progress}%` }} /></span>
          <span className="staar-progress-text">{progress}%</span>
        </div>
        <div className="staar-topbar-names">
          <span className="staar-test-name">{title}</span>
          {studentName ? <span className="staar-student-name">{studentName}</span> : null}
          {sectionLabel ? <span className="staar-section-name">{sectionLabel}</span> : null}
        </div>
        <button type="button" className="staar-help-button" aria-label="Help" onClick={() => setDialog('help')}>?</button>
        <button type="button" className="staar-pause-button" aria-label={preview ? 'Pause: back to the instructor dashboard' : 'Pause: save and go back'} onClick={() => setDialog('pause')}>
          <span aria-hidden="true">II</span>
        </button>
      </header>

      {itemsOpen ? (
        <nav id="staar-items-strip" className="staar-items-strip" aria-label="Questions">
          {items.map((item) => pill(item))}
          {legend}
        </nav>
      ) : null}

      {/* TOOLBAR */}
      <div className="staar-toolbar" role="toolbar" aria-label="Test tools">
        <div className="staar-toolbar-nav">
          {toolButton({ id: 'back', label: 'Back', glyph: <BackGlyph />, disabled: !reviewOpen && backMove.kind !== STAAR_MOVE.GO, onClick: back })}
          {toolButton({ id: 'next', label: 'Next', glyph: <NextGlyph />, disabled: reviewOpen, onClick: () => next() })}
          {toolButton({ id: 'save', label: 'Save', glyph: <SaveGlyph />, disabled: reviewOpen, onClick: save })}
        </div>
        {phone ? (
          <div className="staar-toolbar-tools">
            {toolButton({ id: 'toolsMenu', label: 'Tools', glyph: <ToolsGlyph />, pressed: toolsMenuOpen, onClick: () => setToolsMenuOpen((value) => !value) })}
            {toolsMenuOpen ? (
              <div className="staar-tools-menu" role="group" aria-label="Tools">
                {tools.map((tool) => (
                  <button key={tool.id} type="button" className="staar-tools-menu-item" data-staar-tool={tool.id} disabled={tool.disabled} aria-pressed={tool.pressed === undefined ? undefined : tool.pressed} onClick={() => { setToolsMenuOpen(false); tool.onClick(); }}>
                    <span className="staar-tool-ring is-small">{tool.glyph}</span>{tool.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="staar-toolbar-tools">
            {tools.map((tool) => toolButton(tool))}
          </div>
        )}
      </div>
      <div className="staar-divider" aria-hidden="true" />

      {notices.length || saveProblem ? (
        <div className="staar-notices">
          {saveProblem ? <p role="alert" className="staar-notice is-problem">{saveProblem}</p> : null}
          {notices.map((notice) => (
            <p key={notice.key} className="staar-notice">
              <strong>{notice.title}.</strong> {notice.text}
              {notice.action ? <button type="button" className="staar-pill-button" onClick={notice.action.onClick}>{notice.action.label}</button> : null}
            </p>
          ))}
        </div>
      ) : null}

      {/* Not a <main>: the question stage inside is the page's main landmark. */}
      <div ref={scrollRef} className="staar-scroll" onScroll={measureScroll} onPointerMove={moveLineReader}>
        <div className="staar-column">
          {reviewOpen ? (
            <main className="staar-review" aria-labelledby="staar-review-heading">
              <h1 id="staar-review-heading">{REVIEW_HEADING}</h1>
              <p>You may review your answers before you submit. Select a question number to go back to it.</p>
              {legend}
              <div className="staar-review-pills">{items.map((item) => pill(item, ' is-review'))}</div>
              {summary.unchecked.length ? (
                <p className="staar-review-unchecked" data-staar-review-unchecked="">
                  <UncheckedGlyph /> <strong>Not checked yet:</strong> {summary.unchecked.length === 1 ? 'question' : 'questions'} {summary.unchecked.map((entry) => entry.number).join(', ')}. An answer counts only after you check it with its question&apos;s Submit button.
                </p>
              ) : null}
              <p className="staar-review-where">{finishLine}</p>
              <button type="button" className="staar-submit-button" onClick={submit} data-staar-submit="">Submit Test</button>
            </main>
          ) : (
            <>
              {/* THE QUESTION HEADER, pinned while the question scrolls. */}
              <div className="staar-qheader">
                <span className="staar-badge"><span style={SR_ONLY_STYLE}>Question </span>{questionNumber}</span>
                {markedNow ? <span className="staar-qflag" title="Marked for review"><FlagGlyph size={18} /><span className="mm-sr-only">Marked for review</span></span> : null}
                <span className="staar-qheader-space" />
                <span className="staar-name-tab" data-staar-saved={savedLine ? '' : undefined}>{saveNote || savedLine || studentName}</span>
                <div className="staar-qmenu">
                  <button type="button" className="staar-qmenu-button" aria-label="Question menu" aria-expanded={questionMenuOpen} onClick={() => setQuestionMenuOpen((value) => !value)}>
                    <span aria-hidden="true">≡▾</span>
                  </button>
                  {questionMenuOpen ? (
                    <div className="staar-qmenu-list" role="menu" aria-label="Question menu">
                      <button type="button" role="menuitemcheckbox" aria-checked={markedNow} data-staar-menu="mark" onClick={() => { setMarks((value) => toggleMark(value, currentIndex)); setQuestionMenuOpen(false); }}>
                        <FlagGlyph /> {markedNow ? 'Unmark for Review' : 'Mark for Review'}
                      </button>
                      <button type="button" role="menuitemcheckbox" aria-checked={strikeMode} data-staar-menu="strike" disabled={!optionCount} title={optionCount ? undefined : 'This question has no answer choices to strike through.'} onClick={() => { setStrikeMode((value) => !value); setQuestionMenuOpen(false); }}>
                        <span aria-hidden="true" style={{ textDecoration: 'line-through' }}>abc</span> Strikethrough{optionCount ? '' : ' (no answer choices here)'}
                      </button>
                      <button type="button" role="menuitem" data-staar-menu="notepad" onClick={() => { setQuestionMenuOpen(false); noteDraftRef.current = notes[currentIndex] || ''; setDialog('notepad'); }}>
                        <NotepadGlyph /> Notepad
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
              {strikeMode ? <p className="staar-strike-note" role="status">Strikethrough is on: select an answer choice to cross it out. Select it again to bring it back.</p> : null}
              <div
                ref={bodyRef}
                className="staar-question"
                data-staar-question-type={questionType || undefined}
                data-staar-strike-mode={strikeMode ? '' : undefined}
                onClickCapture={onBodyClickCapture}
              >
                <StaarHostContext.Provider value={hostContext}>{children}</StaarHostContext.Provider>
              </div>
            </>
          )}
          <div className={`staar-end-bar${scroll.end ? ' is-shown' : ''}`} aria-hidden="true" />
        </div>
      </div>
      {scroll.more ? (
        <button type="button" className="staar-scroll-cue" aria-label="Scroll down" onClick={() => scrollRef.current?.scrollBy?.({ top: Math.round((scrollRef.current?.clientHeight || 400) * 0.8), behavior: scrollMotion() })}>
          <span aria-hidden="true">⌄</span>
        </button>
      ) : null}

      {lineReader !== null ? (
        <div className="staar-line-reader" style={{ top: lineReader, height: lineStep + 8 }} data-staar-line-reader="">
          <span className="staar-line-reader-controls">
            <button type="button" aria-label="Move the line reader up" onClick={() => setLineReader((value) => Math.max(0, value - lineStep))}>▲</button>
            <button type="button" aria-label="Move the line reader down" onClick={() => setLineReader((value) => Math.min(window.innerHeight - lineStep, value + lineStep))}>▼</button>
          </span>
        </div>
      ) : null}

      {panel === 'calculatorChooser' && calculator?.available && !reviewOpen ? (
        <CalculatorChooser
          onClose={() => { focusCalculatorButton(); setPanel(null); }}
          onChoose={(kind) => { focusCalculatorButton(); setPanel(null); hostTools?.openCalculator?.(kind); }}
        />
      ) : null}
      {panel === 'references' ? (
        <FloatingPanel title="References" label={STAAR_ALGEBRA1_REFERENCE_SHEET.title} phone={phone} onClose={() => { focusReferencesButton(); setPanel(null); }}>
          <h3 className="staar-sheet-title">{STAAR_ALGEBRA1_REFERENCE_SHEET.title}</h3>
          <ReferenceSheetContent sheet={STAAR_ALGEBRA1_REFERENCE_SHEET} />
        </FloatingPanel>
      ) : null}

      {dialog === 'warning' ? (
        <StaarDialog
          kind="alertdialog"
          title="Warning"
          className="is-warning"
          onClose={() => setDialog(null)}
          actions={<>
            <DialogButton onClick={() => next({ confirmed: true })} data-staar-warning="yes">Yes</DialogButton>
            <DialogButton onClick={() => setDialog(null)} data-staar-warning="no">No</DialogButton>
          </>}
        >
          <p>{NOT_ANSWERED_WARNING}</p>
        </StaarDialog>
      ) : null}
      {dialog === 'pause' ? (
        <StaarDialog
          title="Pause"
          onClose={() => setDialog(null)}
          actions={<>
            <DialogButton onClick={() => { setDialog(null); onPause?.(); }} data-staar-pause="yes">Yes</DialogButton>
            <DialogButton onClick={() => setDialog(null)}>No</DialogButton>
          </>}
        >
          <p>{preview ? 'Leave this preview and go back to the instructor dashboard?' : 'Pause and leave the test? Your answers are kept, and you come back to this question when you open the assignment again.'}</p>
        </StaarDialog>
      ) : null}
      {dialog === 'help' ? (
        <StaarDialog title="Help" onClose={() => setDialog(null)} actions={<DialogButton primary onClick={() => setDialog(null)}>Close</DialogButton>}>
          <ul className="staar-help-list">
            <li><strong>Back</strong> and <strong>Next</strong> move between questions. <strong>Items</strong> lists every question: <UnansweredGlyph /> means not answered, <UncheckedGlyph /> means an answer is not checked yet, and <FlagGlyph /> means marked for review.</li>
            <li>An answer counts only after you check it with its question&apos;s <strong>Submit</strong> button. Submit Test does not check answers for you.</li>
            <li>Answer each question in the question itself. Your teacher&apos;s rules for this {sectionLabel || 'section'} still apply: the same feedback, hints and tries as always.</li>
            <li><strong>Save</strong> saves your work now. MathMaster also saves as you go.</li>
            <li>The <strong>≡▾</strong> menu beside the question marks it for review.</li>
            <li>Tools: References (formula sheet), Calculator, Notepad, Graph/Draw (graph paper), Line Reader, Zoom and System Settings (colors).</li>
            <li><strong>Pause</strong> leaves the test. After the last question, Next opens the review page, where <strong>Submit Test</strong> finishes.</li>
          </ul>
        </StaarDialog>
      ) : null}
      {dialog === 'notepad' ? (
        <NotepadDialog
          questionNumber={questionNumber}
          initial={noteDraftRef.current}
          onCancel={() => setDialog(null)}
          onSave={(text) => { setNotes((value) => writeNote(storageKey, value, currentIndex, text)); setDialog(null); }}
        />
      ) : null}
      {dialog === 'settings' ? (
        <StaarDialog title="System Settings" onClose={() => setDialog(null)} actions={<DialogButton primary onClick={() => setDialog(null)}>Close</DialogButton>}>
          <fieldset className="staar-settings-group">
            <legend>Color Choices</legend>
            {STAAR_COLOR_SCHEMES.map((scheme) => (
              <label key={scheme.id} className="staar-scheme-option">
                <input type="radio" name="staar-color-scheme" value={scheme.id} checked={settings.colorScheme === scheme.id} onChange={() => setSettings((value) => ({ ...value, colorScheme: scheme.id }))} />
                <span className="staar-scheme-swatch" style={scheme.bg ? { background: scheme.bg, color: scheme.fg } : undefined} aria-hidden="true">Aa</span>
                {scheme.label}
              </label>
            ))}
          </fieldset>
          <label className="staar-settings-zoom">
            Zoom
            <select value={zoom} onChange={(event) => setZoom(Number(event.target.value))}>
              {Array.from({ length: STAAR_ZOOM_MAX_LEVEL + 1 }, (_, level) => <option key={level} value={level}>{zoomLabel(level)}</option>)}
            </select>
          </label>
        </StaarDialog>
      ) : null}
      {dialog === 'submit' ? (
        <StaarDialog
          title="Submit Test"
          onClose={() => setDialog(null)}
          actions={<>
            <DialogButton onClick={() => { setDialog(null); onFinish?.(); }} data-staar-submit-confirm="yes">Yes, submit</DialogButton>
            <DialogButton onClick={() => setDialog(null)}>No</DialogButton>
          </>}
        >
          {summary.unchecked.length ? (
            <ul className="staar-unchecked-list" aria-label="Answers not checked yet">
              {summary.unchecked.map((entry) => (
                <li key={entry.index} data-staar-unchecked-item={entry.number}>
                  <span>
                    <UncheckedGlyph /> Question {entry.number}: not checked yet{entry.answeredBefore ? ' (your last checked answer counts instead)' : ' (it gets no credit)'}
                  </span>
                  <DialogButton onClick={() => checkItem(entry.index)} data-staar-check-item={entry.number} aria-label={`Check it: go to question ${entry.number} and its Submit button`}>Check it</DialogButton>
                </li>
              ))}
            </ul>
          ) : null}
          <p>{summary.confirmation}</p>
        </StaarDialog>
      ) : null}
    </div>
  );
}

function NotepadDialog({ questionNumber, initial, onCancel, onSave }) {
  const [text, setText] = useState(initial || '');
  const areaRef = useRef(null);
  const selection = () => {
    const area = areaRef.current;
    return area ? text.slice(area.selectionStart, area.selectionEnd) : '';
  };
  const copy = async (cut = false) => {
    const area = areaRef.current;
    const chosen = selection();
    if (!chosen) return;
    try { await navigator.clipboard?.writeText(chosen); } catch { /* the clipboard may be closed to this page */ }
    if (cut && area) setText(clampNote(text.slice(0, area.selectionStart) + text.slice(area.selectionEnd)));
  };
  const paste = async () => {
    const area = areaRef.current;
    try {
      const clip = await navigator.clipboard?.readText();
      if (clip && area) setText(clampNote(text.slice(0, area.selectionStart) + clip + text.slice(area.selectionEnd)));
    } catch { /* not allowed: the student can still paste with the keyboard */ }
  };
  return (
    <StaarDialog
      title={`Notepad: Question ${questionNumber}`}
      onClose={onCancel}
     
      className="is-notepad"
      actions={<>
        <DialogButton onClick={() => copy(true)}>Cut</DialogButton>
        <DialogButton onClick={() => copy(false)}>Copy</DialogButton>
        <DialogButton onClick={paste}>Paste</DialogButton>
        <DialogButton primary onClick={() => onSave(text)} data-staar-notepad="save">Save and Close</DialogButton>
      </>}
    >
      <p className="staar-notepad-warning">Notes are not scored. They are kept for this question while this test is open on this device.</p>
      <textarea
        ref={areaRef}
        className="staar-notepad-area"
        aria-label={`Notes for question ${questionNumber}`}
        value={text}
        maxLength={NOTEPAD_LIMIT}
        onChange={(event) => setText(clampNote(event.target.value))}
        rows={10}
      />
      <p className="staar-notepad-count" aria-live="polite">{text.length.toLocaleString()} of {NOTEPAD_LIMIT.toLocaleString()} characters</p>
    </StaarDialog>
  );
}
