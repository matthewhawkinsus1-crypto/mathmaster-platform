/*
 * THE NEW STUDENT VIEW'S QUESTION FRAME (the build's slice 5; mock-ups 04 and
 * 05, and p04, p04b and p05 for a phone).
 *
 * It is drawn beside today's question, never around it (studentQuestionSlot.js),
 * and it decides layout only: which columns the page is laid out in, where the
 * way out is, the phone's dock and Tools sheet, and full screen. It never sees
 * an answer. Today's parts stay the parts:
 * - the strip is today's assignment navigator, opened where there is room;
 * - the task, the work and the tools are today's, placed by studentQuestion.css;
 * - every button in the tools column and in the Tools sheet is one the question
 *   drew for itself, so a calculator the rules leave out is not here either.
 *
 * `host` is what the workspace knows (assignmentWorkspaceView.jsx): the words
 * and the handler of its own Back, Previous and Next, where the student is, and
 * the navigator's fold.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { useModalDialog } from '../../../ui/Dialog.jsx';
import { DUE_WORDS } from '../../../platform/student/studentWords.js';
import { revealBelowSticky } from '../../../platform/layout/stickyReveal.js';
import { NO_CONNECTION_WORDS, useConnectionLost } from '../../../platform/student/nextView/connectionLost.js';
import { useStudentFullScreen } from '../../../platform/student/nextView/studentFullScreen.js';
import { StudentLogOut } from './StudentFrameParts.jsx';
import { useStudentFrameAccount } from './studentFrameAccount.js';
import { calculatorPlace, placeOpenCalculator, setCalculatorRoom } from './questionCalculatorPlace.js';
import { setQuestionFrame, useQuestionFrame } from './questionFrameStore.js';
import { COLUMNS_QUERY, PHONE_QUERY, QUESTION_LAYOUT, SHORT_QUERY, questionLayout, questionUp, toolPressClosesSheet } from './questionFrameModel.js';
import '../../../components/student/next/studentQuestion.css';

const useMedia = (query) => {
  const subscribe = useCallback((listener) => {
    const media = window.matchMedia(query);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
};

const ICONS = {
  tools: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
  back: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  full: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
};
const Icon = ({ name }) => (
  <svg className="sv-q-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" focusable="false">{ICONS[name]}</svg>
);

/*
 * FULL SCREEN (mock-ups 05 and p05). Asked for on the whole page, never on a
 * part of it: the scratchpad, the calculator and every dialog are drawn
 * outside the question, and a part shown full screen would hide them. A
 * browser that has no full screen for a page (an iPhone), or that refuses it,
 * still gives the question the whole window, and the same button leaves it: a
 * button that went away when pressed would drop the student's focus. Escape
 * leaves the browser's own, as the browser says on screen. The browser's own
 * full screen and the saved choice are the whole view's, shared with the top
 * bar (studentFullScreen.js); only the window filled without it is ours.
 */
function useFullScreen(studentId) {
  const { offered, on, toggle: ask, leave } = useStudentFullScreen({ studentId });
  const [filled, setFilled] = useState(false);
  // Closing the question is not the student ending full screen: their choice stays for the next one.
  useEffect(() => () => leave({ keep: true }), [leave]);
  const toggle = useCallback(async () => {
    if (on || filled) {
      setFilled(false);
      if (on) await ask();
      return;
    }
    if (offered) await ask();
    if (!document.fullscreenElement) setFilled(true);
  }, [offered, on, filled, ask]);
  return { on: on || filled, toggle };
}

function FullScreenButton({ full, className = '', onPressed = null }) {
  if (!full) return null;
  return (
    <button type="button" className={`sv-q-full ${className}`.trim()} data-student-full-screen="" data-question-full-screen={full.on ? 'on' : 'off'} onClick={() => { onPressed?.(); full.toggle(); }}>
      <Icon name="full" /> <span>{full.on ? 'Exit full screen' : 'Full screen'}</span>
    </button>
  );
}

/*
 * THE PHONE'S DOCK (p04) AND ITS TOOLS SHEET (p04b). The question's own bar
 * still holds Submit; its tools move into the sheet behind "Tools", as the
 * same buttons with the same handlers. The sheet stays mounted while closed
 * (hidden), so nothing about a tool restarts when it opens.
 */
export function QuestionDock({ children }) {
  const frame = useQuestionFrame();
  const [open, setOpen] = useState(false);
  const sheetRef = useRef(null);
  const toolsRef = useRef(null);
  const titleId = useId();
  const close = useCallback(() => setOpen(false), []);
  // Focus goes in on opening, stays in, and comes back to Tools on closing. A tool's press closes this first, before the
  // tool hears it, so focus is on Tools when the tool opens: what it opens hands focus back there. The calculator notes
  // where focus is as it is drawn (GraphingCalculatorPanel.jsx), too early for a sheet that closes in the same draw.
  useModalDialog(sheetRef, { onClose: close, active: open });
  useEffect(() => {
    if (!open) return undefined;
    document.documentElement.dataset.questionTools = 'open';
    return () => { delete document.documentElement.dataset.questionTools; };
  }, [open]);
  // The worked example gives focus to Hint when the work takes no cursor (yourTurnFocus.js). Hint is in the closed sheet
  // here and cannot take it, so a dialog that has gone and left focus nowhere gives it to Tools.
  useEffect(() => {
    let timer;
    const afterDialog = () => {
      const dialog = document.activeElement?.closest?.('[aria-modal="true"]');
      if (!dialog) return;
      clearTimeout(timer);
      timer = setTimeout(() => { if (!dialog.isConnected && document.activeElement === document.body) toolsRef.current?.focus({ preventScroll: true }); }, 150);
    };
    const events = ['keydown', 'click'];
    events.forEach((type) => document.addEventListener(type, afterDialog, true));
    return () => { clearTimeout(timer); events.forEach((type) => document.removeEventListener(type, afterDialog, true)); };
  }, []);
  const hasTools = Array.isArray(children) ? children.some(Boolean) : Boolean(children);
  return (
    <>
      {hasTools && (
        <button ref={toolsRef} type="button" className="sv-q-dock sv-q-dock--tools" data-question-tools="" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
          <Icon name="tools" /> Tools
          <span className="sv-q-note" data-note="hand">, your hand is raised</span>
          <span className="sv-q-note" data-note="notes">, your notes can help</span>
        </button>
      )}
      <button type="button" className="sv-q-dock" aria-label="Previous question" disabled={!frame?.previous} onClick={() => frame?.previous?.()}><Icon name="back" /></button>
      <button type="button" className="sv-q-dock" aria-label="Next question" disabled={!frame?.next} onClick={() => frame?.next?.()}><Icon name="next" /></button>
      <div className="sv-q-scrim" hidden={!open} onClick={close} aria-hidden="true" />
      {/* A dialog only while it is open: the question puts no cursor in an answer box while the page holds a modal
          (answerEntryUx.js answerControlAcceptsFocus), and this one is always in the page. */}
      <div ref={sheetRef} className="sv-q-sheet" role={open ? 'dialog' : undefined} aria-modal={open || undefined} aria-labelledby={titleId} data-question-tools-sheet="" hidden={!open}>
        <h2 id={titleId} className="sv-q-sheet__title">Tools</h2>
        {/* The handler only watches for a tool's own press; every control in here is a button of its own. */}
        <div className="sv-q-sheet__tools" onClickCapture={(event) => { if (toolPressClosesSheet(event.target)) flushSync(close); }}>
          {children}
        </div>
        <div className="sv-q-sheet__foot">
          <FullScreenButton full={frame?.full} onPressed={close} />
          <button type="button" className="sv-q-full" data-question-tools-close="" onClick={close}>Close</button>
        </div>
      </div>
    </>
  );
}

/*
 * WHAT ONLY THE LESSON'S HEADER SAYS: its dates, the grade Google Classroom
 * shows, and the daily classwork grade. The header is not drawn in these
 * layouts, so they join the grade in the strip's status panel, while that is
 * open. The words are the header's own (assignmentWorkspaceView.jsx).
 */
function HeaderLines({ host }) {
  const { dates, classroomGrade, dailyClasswork } = host;
  return (
    <div className="mathmaster-assignment-status-line" data-question-header-lines="">
      {dates?.dueLine && <span>{dates.dueLine}</span>}
      {dates?.finalLine && <span>{dates.finalLine}</span>}
      {classroomGrade && <span>Google Classroom shows {classroomGrade.grade}%{classroomGrade.final ? ' (final)' : ' (not final yet)'}{!classroomGrade.final && !classroomGrade.current ? '. Classroom will catch up with your newer grade.' : ''}</span>}
      {dailyClasswork && <span>Daily classwork: {dailyClasswork.score === 100 ? 'Done — 100%' : 'In progress'}</span>}
    </div>
  );
}

/** Who is signed in, and the frame's own Log Out (it asks first while work is unsent), where its bars are not drawn. */
function AccountLine() {
  const account = useStudentFrameAccount();
  if (!account) return null;
  return (
    <div className="mathmaster-assignment-status-line sv-q-account" data-question-account="">
      <strong>{account.name}</strong>
      <StudentLogOut onLogout={account.onLogout} logoutRisk={account.logoutRisk} />
    </div>
  );
}

/** What the page opens at (useQuestionReveal.js): the live work of a question already started, or the question. */
const pageParts = () => {
  const stage = document.querySelector('.mathmaster-question-stage');
  return {
    live: [...(stage?.querySelectorAll('[data-work-view-focus="true"]') || [])].pop(), stage, work: stage?.querySelector('.math-tool-workspace'),
    strip: document.querySelector('.mathmaster-assignment-unified-nav'), task: stage?.querySelector('.mathmaster-desktop-question-anchor'),
  };
};
/** Before this layout: does the work start below the strip and the task, which are both pinned above it there? */
const opensInView = () => {
  const { live, work, strip, task } = pageParts();
  const first = live || work;
  return Boolean(first && strip) && first.getBoundingClientRect().top >= Math.max(...[strip, task].filter(Boolean).map((part) => part.getBoundingClientRect().bottom)) - 1;
};

export default function StudentQuestionFrame({ host, touched }) {
  globalThis.mathmasterCalculatorPlace = calculatorPlace;
  const columns = useMedia(COLUMNS_QUERY);
  const phone = useMedia(PHONE_QUERY);
  const short = useMedia(SHORT_QUERY);
  const layout = questionLayout({ columns, phone });
  const full = useFullScreen(host.studentId);
  const { on, toggle } = full;
  const latest = useRef(host);
  useLayoutEffect(() => { latest.current = host; });

  // The page is laid out as a question while this is mounted (studentQuestion.css), and is today's again after.
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.questionLayout = layout;
    return () => { delete dataset.questionLayout; };
  }, [layout]);
  // The page opens at its question, and aims again for 1.5 seconds only (useQuestionReveal.js). When this file comes
  // after that, on a slow connection, the layout changes under it and the first row is left behind the strip: aim once
  // more, unless the student had read on.
  const [aimAgain] = useState(() => !touched.current || opensInView());
  useLayoutEffect(() => {
    if (!aimAgain || document.documentElement.dataset.questionLayout === QUESTION_LAYOUT.PHONE) return undefined;
    const aim = () => {
      const { live, stage, strip } = pageParts();
      const target = live || stage;
      if (target && strip && target.getBoundingClientRect().top < strip.getBoundingClientRect().bottom - 1) revealBelowSticky({ target, sticky: strip });
    };
    aim();
    const frame = requestAnimationFrame(aim);
    return () => cancelAnimationFrame(frame);
  }, [aimAgain]);
  useLayoutEffect(() => {
    if (!full.on) return undefined;
    const { dataset } = document.documentElement;
    dataset.questionFull = '';
    return () => { delete dataset.questionFull; };
  }, [full.on]);

  // WHERE A CALCULATOR OPENS: beside the work, told to both calculators and to the stylesheet. Before the calculator is
  // drawn, and again when the window or the strip above the question changes.
  useLayoutEffect(() => {
    if (layout !== QUESTION_LAYOUT.COLUMNS) return undefined;
    const { style } = document.documentElement;
    const names = ['x', 'width', 'height', 'top'];
    // The keypad one follows the strip, which rises as the page scrolls: a short window needs all the room there is.
    // A screen that hosts the frame with no such strip has the question's own top.
    const questionNow = () => document.querySelector('.mathmaster-desktop-question-content') || document.querySelector('.mathmaster-question-stage');
    const follow = () => {
      const strip = document.querySelector('.mathmaster-assignment-unified-nav');
      const top = strip ? strip.getBoundingClientRect().bottom + 8 : questionNow()?.getBoundingClientRect().top ?? 0;
      style.setProperty('--sv-q-calculator-top', `${Math.max(8, Math.round(top))}px`);
    };
    const tell = () => {
      const question = questionNow();
      if (!question) return;
      const { left, top, width } = question.getBoundingClientRect();
      const box = setCalculatorRoom({ left, top: top + window.scrollY, width, windowHeight: window.innerHeight });
      style.setProperty('--sv-q-calculator-x', `${box.x}px`);
      style.setProperty('--sv-q-calculator-width', `${box.width}px`);
      style.setProperty('--sv-q-calculator-height', `${box.height}px`);
      follow();
    };
    tell();
    const observer = new ResizeObserver(tell);
    document.querySelectorAll('.mathmaster-question-stage, .mathmaster-assignment-unified-nav').forEach((part) => observer.observe(part));
    window.addEventListener('resize', tell);
    window.addEventListener('scroll', follow, { passive: true });
    placeOpenCalculator();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', tell);
      window.removeEventListener('scroll', follow);
      setCalculatorRoom(null);
      names.forEach((name) => style.removeProperty(`--sv-q-calculator-${name}`));
    };
  }, [layout, on]);

  // The handlers stay the same functions while the question is open, so telling the parts elsewhere is one draw of
  // theirs per change of what they show, not one per draw of the workspace.
  const { backLabel, hasPrevious, hasNext, collapsed } = host;
  useLayoutEffect(() => {
    setQuestionFrame({
      Dock: layout === QUESTION_LAYOUT.PHONE ? QuestionDock : null,
      up: questionUp(backLabel),
      leave: () => latest.current.leave(),
      previous: hasPrevious ? () => latest.current.previous() : null,
      next: hasNext ? () => latest.current.next() : null,
      full: { on, toggle },
    });
  }, [layout, backLabel, hasPrevious, hasNext, on, toggle]);
  useLayoutEffect(() => () => setQuestionFrame(null), []);

  // THE STRIP. In columns the navigator is open, with every section and question number in it, and in full screen it is
  // its one row. Asked once per change of layout: after that the student's own choice stands.
  const wantsCollapsed = full.on ? true : layout === QUESTION_LAYOUT.COLUMNS ? false : null;
  const asked = useRef(null);
  useEffect(() => {
    if (asked.current === wantsCollapsed) return;
    asked.current = wantsCollapsed;
    if (wantsCollapsed !== null && wantsCollapsed !== collapsed) latest.current.toggleNavigator();
  }, [wantsCollapsed, collapsed]);

  // The strip's More: what the lesson's header and the frame's bars say, where they are not drawn.
  const [panel, setPanel] = useState(null);
  useLayoutEffect(() => { setPanel(host.statusOpen ? document.getElementById('mathmaster-assignment-status-panel') : null); }, [host.statusOpen]);
  // The full-screen button ends the strip. The strip is the workspace's own <nav>, so the button is put in its row.
  const [strip, setStrip] = useState(null);
  useLayoutEffect(() => { setStrip(document.querySelector('.mathmaster-assignment-unified-top')); }, []);

  // Due times are always kept on the screen (the owner's Q191); the rest of the header's lines are in More.
  const due = (host.late && host.dates?.finalLine) || (host.dates?.dueLine !== DUE_WORDS.noDue && host.dates?.dueLine) || null;
  // Where the top bar is not drawn, the strip says a lost connection, with the due time.
  const connectionLost = useConnectionLost();
  const lost = connectionLost && (layout === QUESTION_LAYOUT.PHONE || short || full.on)
    ? <span className="sv-q-lost" role="status" data-question-connection-lost="">{NO_CONNECTION_WORDS}</span> : null;

  return (
    <>
      {/* The page's heading, for a screen reader: the lesson's header, which held it, is not drawn in this layout. */}
      {layout !== QUESTION_LAYOUT.STACK && (
        <h1 className="mm-visually-hidden" data-question-heading="">{`${host.title}: ${host.sectionLabel}, question ${host.number} of ${host.count}`}</h1>
      )}
      {panel && createPortal(
        <>
          {(layout !== QUESTION_LAYOUT.STACK || short || full.on) && <HeaderLines host={host} />}
          {(layout === QUESTION_LAYOUT.PHONE || short || full.on) && <AccountLine />}
        </>,
        panel,
      )}
      {strip && (due || lost) && createPortal(<span className="sv-q-due" data-question-due={due ? '' : undefined}>{due}{lost}</span>, strip)}
      {strip && (layout !== QUESTION_LAYOUT.PHONE || full.on) && createPortal(
        <>
          {full.on && host.saveText && <span className="sv-q-saved">{host.saveText}</span>}
          <FullScreenButton full={full} className="sv-q-full--strip" />
        </>,
        strip,
      )}
    </>
  );
}
