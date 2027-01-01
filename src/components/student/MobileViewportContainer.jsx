import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import QuestionPrompt from '../../QuestionPrompt';
import './MathToolMobileLayout.css';
import '../../platform/mobile/MobileInteractionFoundation.css';
import {
  focusAfterKeypadDone,
  focusLeavesQuestion,
  keypadRevealTarget,
  keypadTargetOnFocus,
  pressReopensKeypad,
  workBarControlAfterKeypad,
  boxUnderKeypad,
  noRoomAboveKeypad,
  revealFocusedControlAfterResize,
  scheduleHorizontalViewportStabilization,
  scrollFocusedControlVertically,
  stabilizeHorizontalViewport,
} from '../../platform/mobile/mobileFocusViewport.js';
import { isBrowserPinchZoomed, readStableViewportBox } from '../../platform/mobile/mobileInteractionFoundation.js';
import { useQuestionLifecycle } from '../../platform/question/QuestionLifecycleContext.jsx';
import { LANGUAGE_TOOLS } from '../../platform/student/studentWords.js';
import { acceptsFractionEntry, applyNumberKey, keypadBoxes } from '../../platform/interaction/numberEntry.js';
import { ACTION_BAR_HEIGHT_VAR, STICKY_TASK_HEIGHT_VAR, stickyHeightRef } from '../../platform/layout/stickyHeightRef.js';

const NUMERIC_SELECTOR = 'input[type="number"], input[inputmode="numeric"], input[inputmode="decimal"], input[data-mathmaster-mobile-keypad="true"]';
const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '±', '0', '.'];
const viewportSize = () => {
  const viewport = readStableViewportBox(typeof window !== 'undefined' ? window : null);
  return { width: viewport.width, height: viewport.height };
};

// Layout mode is based on available screen space, not whether the Chromebook
// happens to have a touchscreen. Using pointer:coarse here made two students on
// the same size Chromebook receive different question layouts: one kept the
// sticky desktop task anchor while the touchscreen device silently switched to
// the phone viewport.
const detectMobile = () => {
  const { width, height } = viewportSize();
  return width > 0 && (width <= 768 || (height <= 500 && width <= 1024));
};

// The question's own task area sits above this box's work: a phone held upright, not Work View or a solver over it.
const taskAboveWork = (root, box) => Boolean(
  root?.classList?.contains('mode-portrait') && root.querySelector(':scope > .question-prompt-panel')
    && !box.closest?.('[role="dialog"], [aria-modal="true"], .question-prompt-panel'),
);

// Exported so QuestionEngine asks the SAME question this container asks. Two
// definitions of "is this a phone" drifting apart would mean a layout that
// opens the on-screen keypad and a runtime that does not know it did.
export const isMobileQuestionViewport = detectMobile;
const detectLandscape = () => {
  const { width, height } = viewportSize();
  return detectMobile() && width > height && height <= 500;
};

const setReactInputValue = (element, value) => {
  if (!element) return;
  const prototype = element.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement?.prototype : window.HTMLInputElement?.prototype;
  const setter = prototype ? Object.getOwnPropertyDescriptor(prototype, 'value')?.set : null;
  if (setter) setter.call(element, value);
  else element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
};

export const MobileViewportContainer = ({
  originalTaskPrompt,
  currentStagePrompt = '',
  taskMeta = null,
  taskContextPanel = null,
  contextPanel = null,
  // The student's Language tools for this item (StudentSupportTray):
  // inline under the task, never over the answer fields or the tool.
  supportTray = null,
  // Universal-design tools only (no plan support): on a laptop the tray goes
  // AFTER the work. Above it, a row every student now has pushed the first
  // step off a Chromebook screen and, loading a moment late, moved the work
  // under the student's first tap (PR #454). On a phone it stays in the task
  // panel, which is beside the work in landscape (a row after the work broke
  // that grid). Plan supports keep their place everywhere.
  supportTrayAfterWork = false,
  toolWorkspace,
  actionButtons = null,
  workBar = null,
  responseFields = null,
  workspaceMode = 'normal',
}) => {
  const rootRef = useRef(null);
  const keypadRef = useRef(null);
  // Where focus goes once the keypad has closed: the work bar's first control, from Tab off the keypad's last key
  // or Done pressed from the keyboard, or with no bar under the keys the box Done served (focusAfterKeypadDone).
  const closeFocusRef = useRef(null);
  // The box Done closed from the keyboard with no bar under the keys: it keeps its keypad closed until it is touched.
  const keptClosedRef = useRef(null);
  const focusedScrollerLockRef = useRef({ element: null, left: 0 });
  // ONE MAIN LANDMARK (AX45). The work area was a <main> inside the
  // assignment screen's own <main>, and the same inside a secure test or Live
  // Challenge: two main landmarks, one nested. It is the page's main only
  // where no host gave one (a harness, a host without a landmark); read
  // before paint, so nothing announces two.
  const workspaceRef = useRef(null);
  const [hostHasMain, setHostHasMain] = useState(false);
  useLayoutEffect(() => {
    setHostHasMain(Boolean(workspaceRef.current?.parentElement?.closest('main, [role="main"]')));
  }, []);
  // What the last pointer press landed on; cleared by the next key press.
  const pointerPressRef = useRef(null);
  const [isPromptCollapsed, setIsPromptCollapsed] = useState(false);
  const workspaceActive = workspaceMode !== 'normal';
  const [isMobile, setIsMobile] = useState(detectMobile);
  // The task's area is folded while the keypad is up and leaves no room for a box (noRoomAboveKeypad).
  const [taskGivesRoom, setTaskGivesRoom] = useState(false);
  // The phone's fold over the language tools every student has (below): shut until pressed.
  const [languageToolsOpen, setLanguageToolsOpen] = useState(false);
  const [isLandscape, setIsLandscape] = useState(detectLandscape);
  const [numericTarget, setNumericTarget] = useState(null);
  const { terminal: questionTerminal } = useQuestionLifecycle();
  const [visualViewport, setVisualViewport] = useState(() => readStableViewportBox(typeof window !== 'undefined' ? window : null));

  // Terminal question state owns every input surface, not only Work View.
  // Blurring the active field closes native/MathLive keyboards, while clearing
  // numericTarget removes MathMaster's fixed numeric keypad so it cannot cover
  // the Next Question / Continue control after grading locks the question.
  useEffect(() => {
    if (!questionTerminal) return;
    setNumericTarget((current) => {
      current?.blur?.();
      return null;
    });
    keptClosedRef.current = null;
    window.mathVirtualKeyboard?.hide?.();
    focusedScrollerLockRef.current = { element: null, left: 0 };
  }, [questionTerminal]);

  useEffect(() => {
    let lastVisibleHeight = readStableViewportBox(window).height;
    const updateViewportMode = () => {
      const mobile = detectMobile();
      setIsMobile(mobile);
      setIsLandscape(detectLandscape());
      const nextViewport = readStableViewportBox(window);
      setVisualViewport((current) => (
        current.width === nextViewport.width
        && current.height === nextViewport.height
        && current.offsetTop === nextViewport.offsetTop
        && current.offsetLeft === nextViewport.offsetLeft
        && current.pinchZoomed === nextViewport.pinchZoomed
          ? current
          : nextViewport
      ));
      // THE SCREEN KEYBOARD OPENS AFTER THE FIELD HAS FOCUS (PH05). Focus
      // revealed the field while the screen was whole; when the keyboard takes
      // its half the visible height changes and the field it was typing into is
      // left under it (11 of 70px showing at 390x480). Reveal it again, two
      // frames on so the container has its new height; only when the height
      // changed, so panning or zooming the view never scrolls the work.
      if (mobile && Math.abs(nextViewport.height - lastVisibleHeight) > 1 && !nextViewport.pinchZoomed) {
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => revealFocusedControlAfterResize({ root: rootRef.current })));
      }
      lastVisibleHeight = nextViewport.height;
    };
    updateViewportMode();
    window.addEventListener('resize', updateViewportMode);
    window.addEventListener('orientationchange', updateViewportMode);
    window.visualViewport?.addEventListener('resize', updateViewportMode);
    window.visualViewport?.addEventListener('scroll', updateViewportMode);
    return () => {
      window.removeEventListener('resize', updateViewportMode);
      window.removeEventListener('orientationchange', updateViewportMode);
      window.visualViewport?.removeEventListener('resize', updateViewportMode);
      window.visualViewport?.removeEventListener('scroll', updateViewportMode);
    };
  }, []);

  // html[data-mm-pinch-zoomed] is page-wide and owned by installPinchZoomRootFlag
  // (main.jsx). Setting it here and clearing it on unmount left the next
  // question reading "not zoomed" while the person was still zoomed in.

  // A layout effect, so the scroll positions it reads as a question mounts are
  // read with the commit's other measurements (the task card's, the action
  // bar's) and before the page is written to again: read after the passive
  // effects' writes, they laid the page out once more on every Next.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const promptPanel = root.querySelector('.question-prompt-panel');
    const toolWorkspace = root.querySelector('.mathmaster-question-tool-workspace');
    const workflowWorkspace = root.querySelector('.workflow-focus__workspace');
    const assignmentStage = root.closest('.mathmaster-question-stage');
    const assignmentShell = root.closest('.mathmaster-assignment-shell');
    const assignmentScreen = root.closest('.mathmaster-assignment-screen');
    // Horizontal focus panning is not a phone-only defect. Chrome on a
    // Chromebook/desktop can pan an overflow:clip/hidden element to expose the
    // MathLive caret, producing the dramatic whole-question jump teachers were
    // seeing in domain/range fields. Lock every page-level question wrapper on
    // every device; intentional horizontal scrollers live inside dedicated
    // local-scroll elements and are not included here.
    const locked = [
      root,
      promptPanel,
      toolWorkspace,
      workflowWorkspace,
      assignmentStage,
      assignmentShell,
      assignmentScreen,
    ].filter(Boolean);

    const forceZero = () => stabilizeHorizontalViewport({ root });
    const onLockedScroll = (event) => {
      if (Math.abs(Number(event.currentTarget?.scrollLeft || 0)) > 0.5) {
        event.currentTarget.scrollLeft = 0;
      }
    };
    const onWindowScroll = () => {
      // A non-zero visualViewport.offsetLeft while zoomed is intentional: the
      // student is panning the magnified page. The horizontal stability guard
      // exists for caret bugs at scale 1, not to drag a zoomed student back.
      if (isBrowserPinchZoomed(window)) return;
      if (Math.abs(Number(window.scrollX || 0)) > 0.5 || Math.abs(Number(window.visualViewport?.offsetLeft || 0)) > 0.5) {
        forceZero();
      }
    };

    locked.forEach((element) => element.addEventListener('scroll', onLockedScroll, { passive: true }));
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.visualViewport?.addEventListener('scroll', onWindowScroll, { passive: true });

    forceZero();

    return () => {
      locked.forEach((element) => element.removeEventListener('scroll', onLockedScroll));
      window.removeEventListener('scroll', onWindowScroll);
      window.visualViewport?.removeEventListener('scroll', onWindowScroll);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !isMobile) return undefined;
    // Each input as it came, to restore on cleanup. A Path session
    // keeps this container mounted across questions, so inputs of questions
    // already left are dropped as new ones arrive rather than held (with their
    // detached question trees) for the whole session.
    const boxes = keypadBoxes(NUMERIC_SELECTOR);
    boxes.take(root);
    const observer = new MutationObserver((mutations) => mutations.forEach((mutation) => (
      [...mutation.addedNodes].forEach((node) => node.nodeType === 1 && boxes.take(node))
    )));
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      boxes.giveBack();
    };
  }, [isMobile]);

  const handleFocusCapture = (event) => {
    const target = event.target;
    if (isMobile) {
      if (target?.matches?.(NUMERIC_SELECTOR)) {
        // A box Done closed from the keyboard opens no keypad until it is touched again (keypadTargetOnFocus).
        setNumericTarget(keypadTargetOnFocus(target, keptClosedRef.current));
      } else if (
        !target?.closest?.('.mathmaster-mobile-numeric-keypad')
        && !target?.closest?.('button')
      ) {
        // The MathMaster keypad belongs only to the numeric field that owns
        // focus. Moving into another editable control (for example a select)
        // dismisses it just like a native software keyboard would.
        //
        // Do NOT clear it merely because an action button receives focus.
        // Step Algebra commits a balanced operation by moving directly from its
        // numeric operand to "Apply to both sides". Clearing the keypad during
        // that focus transition re-renders the editor before the click commits,
        // leaving an edited operand but no Undo history. Work View already
        // reserves keypad space around action buttons; standalone flows such as
        // Regression Calculator dismiss the keypad when the following select
        // receives focus.
        setNumericTarget(null);
      }
    }

    // Remember the local horizontal position at focus time. Some MathLive and
    // browser caret routines scroll the nearest overflow:auto ancestor after
    // EVERY keystroke. If that ancestor is the tool workspace, page-level
    // scroll locks alone cannot stop the visible sideways jump.
    const localScroller = target?.closest?.('.question-prompt-panel, .math-tool-workspace, .mathmaster-mobile-local-scroll');
    focusedScrollerLockRef.current = {
      element: localScroller || null,
      left: Number(localScroller?.scrollLeft || 0),
    };

    // NEVER use scrollIntoView() for mobile answer controls. Even with
    // inline:'nearest', Safari/Chrome may programmatically change scrollLeft on
    // overflow:hidden ancestors. The result looks like the entire question
    // jumps sideways while the student types. Move only the nearest local
    // scroll container vertically and then restore page-level x position.
    // A drawing surface the student just pressed (a coordinate plane) is
    // under their finger already and opens no keypad: scrolling it here moved
    // it between press and lift, so the point landed a row off (pass 3,
    // TOOL-11). Keyboard focus on it still reveals it.
    const pressedDrawing = target?.matches?.('.mathmaster-touch-surface')
      && pointerPressRef.current && target.contains?.(pointerPressRef.current);
    window.requestAnimationFrame(() => {
      if (isMobile && !pressedDrawing) scrollFocusedControlVertically(target, { root: rootRef.current });
      scheduleHorizontalViewportStabilization({ root: rootRef.current });
    });
  };

  const restoreFocusedHorizontalPosition = () => {
    const lock = focusedScrollerLockRef.current;
    const restore = () => {
      if (lock.element?.isConnected && Math.abs(Number(lock.element.scrollLeft || 0) - Number(lock.left || 0)) > 0.5) {
        lock.element.scrollLeft = Number(lock.left || 0);
      }
      stabilizeHorizontalViewport({ root: rootRef.current });
    };
    if (typeof queueMicrotask === 'function') queueMicrotask(restore);
    window.requestAnimationFrame(restore);
  };

  const handleInputCapture = () => {
    restoreFocusedHorizontalPosition();
  };

  const handlePointerDownCapture = (event) => {
    pointerPressRef.current = event.target;
    // Touched again, the box Done closed from the keyboard opens its keypad as any box does. One that already has
    // focus gets no focus event to open it, so it opens here (pressReopensKeypad).
    const keptClosed = keptClosedRef.current;
    if (!pressReopensKeypad(keptClosed, event.target)) return;
    keptClosedRef.current = null;
    if (isMobile && document.activeElement === keptClosed) setNumericTarget(keptClosed);
  };

  const handleKeyDownCapture = (event) => {
    pointerPressRef.current = null;
    if (event.key?.length === 1 || ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      restoreFocusedHorizontalPosition();
    }
  };

  const handleBlurCapture = (event) => {
    if (rootRef.current?.contains?.(event.relatedTarget)) return;
    // Out of the question to a control it does not hold (the session's "Next
    // question"): the keypad closes as a software keyboard does (student-a11y-3).
    if (focusLeavesQuestion(rootRef.current, event.relatedTarget)) setNumericTarget(null);
    focusedScrollerLockRef.current = { element: null, left: 0 };
    scheduleHorizontalViewportStabilization({ root: rootRef.current });
  };

  /*
   * THIS KEYPAD IS A SOFTWARE KEYBOARD, AND IT HAS TO BEHAVE LIKE ONE.
   *
   * It is `position: fixed` at the bottom of the window with a z-index above
   * everything, which is correct while a student is typing into the ordinary
   * question column — it floats over content they are not using.
   *
   * Inside Work View it landed on the action region and buried Undo, Fit View
   * and Check: four registered controls present, correctly sized, on screen and
   * untappable. A real keyboard does not cover the controls, it takes room from
   * the window; so the keypad publishes its height and the Work View shell
   * shortens by it, which puts the action row directly above the keys.
   *
   * Published on the document element rather than passed down because the shell
   * is not an ancestor of this component — the keypad is a sibling of the whole
   * question.
   */
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    if (!(isMobile && numericTarget)) {
      root.style.removeProperty('--mm-mobile-keypad');
      root.style.removeProperty('--mm-mobile-keypad-width');
      delete root.dataset.mobileKeypadOpen;
      setTaskGivesRoom(false);
      return undefined;
    }
    // A flag as well as a height, because a landscape keypad docks to the RIGHT
    // and reserving height under it helps nobody — the Work View rail has to
    // move to the other side, and CSS cannot branch on a variable's value.
    root.dataset.mobileKeypadOpen = 'true';
    // Focus was scrolled before the keypad existed. Once its measured space
    // changes the Work View geometry, move only the local vertical scroller
    // again so the active answer control is not left behind the keys.
    // Focus can have moved on while the keys stay up (a button keeps them):
    // what has focus is what is brought into view (keypadRevealTarget).
    const reveal = () => {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (!numericTarget?.isConnected) return;
          const target = keypadRevealTarget({
            numericTarget,
            active: document.activeElement,
            root: rootRef.current,
            keypad: keypadRef.current,
          });
          if (target?.isConnected) scrollFocusedControlVertically(target, { root: rootRef.current });
          if (target === numericTarget && taskAboveWork(rootRef.current, target) && noRoomAboveKeypad(target, keypadRef.current)) setTaskGivesRoom(true);
        });
      });
    };
    const apply = () => {
      const rect = keypadRef.current?.getBoundingClientRect?.();
      const height = rect?.height || 0;
      const width = rect?.width || 0;
      root.style.setProperty('--mm-mobile-keypad', `${Math.round(height)}px`);
      root.style.setProperty('--mm-mobile-keypad-width', `${Math.round(width)}px`);
      reveal();
    };
    apply();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(apply) : null;
    if (observer && keypadRef.current) observer.observe(keypadRef.current);
    // The step's own room is settled after the chrome has folded, and laying the
    // step out at its full height moves its boxes (useStepRoom.js). A slow phone
    // does that after the reveal above, and the box stayed under the keys.
    const step = numericTarget.closest?.('.workflow-focus');
    const roomObserver = step && typeof MutationObserver === 'function' ? new MutationObserver(reveal) : null;
    roomObserver?.observe(step, { attributes: true, attributeFilter: ['data-step-room'] });
    return () => {
      observer?.disconnect();
      roomObserver?.disconnect();
      root.style.removeProperty('--mm-mobile-keypad');
      root.style.removeProperty('--mm-mobile-keypad-width');
      delete root.dataset.mobileKeypadOpen;
    };
  }, [isMobile, numericTarget, taskGivesRoom]);

  // The edit itself is applyNumberKey (numberEntry.js): one fraction bar, one
  // decimal point per number, and ± on an empty box starting a negative ("−")
  // instead of the old "0" — which made "−3" come out as "03".
  const fractionEntry = acceptsFractionEntry(numericTarget);
  const applyKey = (key) => {
    if (!numericTarget?.isConnected) {
      setNumericTarget(null);
      return;
    }
    const current = String(numericTarget.value ?? '');
    const next = applyNumberKey(current, key, {
      fraction: acceptsFractionEntry(numericTarget),
      bareMinus: String(numericTarget.type || '').toLowerCase() !== 'number',
    });
    if (next !== current) setReactInputValue(numericTarget, next);
    numericTarget.focus({ preventScroll: true });
    // Once the page has drawn the new value (boxUnderKeypad).
    window.requestAnimationFrame(() => {
      if (numericTarget.isConnected && boxUnderKeypad(numericTarget, keypadRef.current)) scrollFocusedControlVertically(numericTarget, { root: rootRef.current });
    });
  };

  // The work bar the open keypad hides: the question's own, under the keys, on a phone held upright. None on its
  // side (its bar is in the task panel, before the work), in a solver workspace, or from inside Work View, whose
  // action row sits above the keys.
  const barUnderKeys = () => (isLandscape || workspaceActive || numericTarget?.closest?.('[role="dialog"], [aria-modal="true"]')
    ? null
    : rootRef.current?.querySelector(':scope > .portrait-action-bar'));
  // TAB OFF THE KEYPAD GOES ON TO THE WORK BAR (mobileFocusViewport.js workBarControlAfterKeypad): the bar is hidden
  // under the open keypad, so Tab off its last key closes the keypad, as Done does, and focus goes on to the bar's
  // first control once the bar is back. Only where the bar is the question's own, under the keys.
  const handleKeypadKeyDown = (event) => {
    const next = workBarControlAfterKeypad(event, keypadRef.current, barUnderKeys());
    if (!next) return;
    event.preventDefault();
    closeFocusRef.current = next;
    setNumericTarget(null);
  };
  // DONE PRESSED FROM THE KEYBOARD GOES ON (mobileFocusViewport.js focusAfterKeypadDone). Done closes the keypad by
  // taking it off the page, Done included. A finger's press leaves focus on the page, as before: no ring, no keypad,
  // no screen keyboard. Enter or Space on it left a keyboard student nowhere; now focus goes where Tab off it goes,
  // the bar's first control, or with no bar under the keys back to the box, which keeps its keypad closed until touched.
  const handleKeypadDone = (event) => {
    const next = focusAfterKeypadDone(event, { bar: barUnderKeys(), box: numericTarget });
    if (next) {
      closeFocusRef.current = next.focus;
      if (next.keepClosed) keptClosedRef.current = next.keepClosed;
    } else {
      numericTarget?.blur?.();
    }
    setNumericTarget(null);
  };
  useLayoutEffect(() => {
    const next = closeFocusRef.current;
    if (numericTarget || !next) return;
    closeFocusRef.current = null;
    if (next.isConnected) next.focus();
  }, [numericTarget]);

  const numericKeypad = isMobile && numericTarget ? (
    <div ref={keypadRef} className="mathmaster-mobile-numeric-keypad" role="group" aria-label="Number keypad" onKeyDown={handleKeypadKeyDown}>
      <div className="mathmaster-mobile-keypad-grid">
        {KEYS.map((key) => <button key={key} type="button" aria-label={key === '±' ? 'Make negative or positive' : undefined} onPointerDown={(event) => event.preventDefault()} onClick={() => applyKey(key)}>{key}</button>)}
      </div>
      {/* A box that takes fractions (FRACTION_ENTRY_PROPS) gets a fraction
          bar: a slope of −2/3 cannot be typed as a decimal. */}
      <div className={`mathmaster-mobile-keypad-actions${fractionEntry ? ' has-fraction-key' : ''}`}>
        <button type="button" aria-label="Delete" onPointerDown={(event) => event.preventDefault()} onClick={() => applyKey('backspace')}>⌫</button>
        {fractionEntry ? <button type="button" className="mathmaster-keypad-fraction" aria-label="Fraction bar" onPointerDown={(event) => event.preventDefault()} onClick={() => applyKey('/')}>/</button> : null}
        <button type="button" onPointerDown={(event) => event.preventDefault()} onClick={() => applyKey('clear')}>Clear</button>
        <button type="button" className="mathmaster-keypad-done" onClick={handleKeypadDone}>Done</button>
      </div>
    </div>
  ) : null;

  /*
   * ONE STABLE OWNER FOR THE MATHEMATICAL WORKSPACE.
   *
   * Desktop and phone used to be two different return trees. Crossing the
   * 768px breakpoint (for example rotating a tablet) therefore unmounted
   * `toolWorkspace`, recreated the tool, closed Work View and reset any
   * student state held inside it. The surrounding prompt/action chrome may
   * change with the viewport; the mathematical child must not.
   *
   * Keep one root and one keyed Fragment for `toolWorkspace` on every layout.
   * React can replace the responsive chrome around that keyed child without
   * replacing the child itself.
   */
  // THE NEW STUDENT VIEW: the upright phone's tools go in the question frame's dock (next/studentQuestionSlot.js).
  if (globalThis.__NEW_STUDENT_VIEW__ && globalThis.mathmasterQuestionWorkBar && isMobile && !isLandscape && (actionButtons || workBar)) {
    workBar = React.createElement(globalThis.mathmasterQuestionWorkBar, null, workBar);
  }
  return (
    <div
      ref={rootRef}
      onFocusCapture={handleFocusCapture}
      onPointerDownCapture={handlePointerDownCapture}
      onInputCapture={handleInputCapture}
      onKeyDownCapture={handleKeyDownCapture}
      onBlurCapture={handleBlurCapture}
      className={isMobile
        ? `mathmaster-question-container mathmaster-mobile-interaction-root ${isLandscape ? 'mode-landscape' : 'mode-portrait'} ${numericTarget ? 'numeric-keypad-open' : ''} ${numericTarget && taskGivesRoom ? 'task-gives-room' : ''} ${workspaceActive ? 'solver-workspace-active' : ''}`
        : `mathmaster-desktop-question-content mathmaster-mobile-interaction-root ${workspaceActive ? 'solver-workspace-active' : ''}`}
      style={isMobile ? {
        '--mm-visual-viewport-width': `${visualViewport.width}px`,
        '--mm-visual-viewport-height': `${visualViewport.height}px`,
        '--mm-visual-viewport-offset-top': `${visualViewport.offsetTop}px`,
        '--mm-visual-viewport-offset-left': `${visualViewport.offsetLeft}px`,
      } : undefined}
    >
      {isMobile ? (
        <>
          {!workspaceActive && (
            <section className="question-prompt-panel" aria-label="Question prompt and response controls">
              <div className="question-prompt-heading">
                <span>YOUR TASK</span>
                {/* "Learning goal" shares the heading's row on a phone held upright:
                    on its own row under the task it was 44px of a screen the
                    work is already short of (PH03). Whole width on its side,
                    where the panel is a narrow column and the row has no room. */}
                {!isLandscape && !isPromptCollapsed && taskMeta && <div className="mathmaster-question-task-meta mathmaster-heading-meta">{taskMeta}</div>}
                {!isLandscape && (
                  <button className="mm-button-neutral" type="button" onClick={() => setIsPromptCollapsed((current) => !current)}>
                    {isPromptCollapsed ? 'Show Prompt ▼' : 'Minimize ▲'}
                  </button>
                )}
              </div>
              {!isPromptCollapsed && (
                <div className="prompt-body">
                  <QuestionPrompt variant="plain" style={{ color: 'var(--mm-text-strong)', fontWeight: 800, fontSize: 'calc(18 * var(--mm-px))', margin: 0 }}>
                    {originalTaskPrompt || 'Complete the math task.'}
                  </QuestionPrompt>
                  {currentStagePrompt && (
                    <div className="mathmaster-current-question">
                      <span>Current question</span>
                      <QuestionPrompt variant="plain">{currentStagePrompt}</QuestionPrompt>
                    </div>
                  )}
                  {taskMeta && isLandscape && <div className="mathmaster-question-task-meta">{taskMeta}</div>}
                  {taskContextPanel && <div className="mathmaster-question-task-context">{taskContextPanel}</div>}
                </div>
              )}
              {/* LANGUAGE TOOLS EVERY STUDENT HAS FOLD TO ONE BUTTON ON A PHONE
                  (2026-12-02): the row took a line of the first screen on every
                  question. A student whose own plan gives them a language tool
                  keeps the row open, a tap nearer (`supportTrayAfterWork` is
                  false for them): the same split a laptop makes when it moves
                  the universal tools under the work. */}
              {supportTray && (supportTrayAfterWork ? (
                // A button and, once pressed, the tray: the tray is not in the page while folded. (A closed
                // <details> keeps its buttons in the page, hidden; a maths field's own Shift+Tab then looked for
                // the control before it, found one of those, could not focus it, and stayed where it was: a
                // keyboard trap.)
                <div className="mathmaster-question-support-tray mathmaster-question-support-fold" data-language-tools-fold="" data-open={languageToolsOpen ? 'true' : 'false'}>
                  <button type="button" className="mathmaster-question-support-fold-toggle" aria-expanded={languageToolsOpen} onClick={() => setLanguageToolsOpen((open) => !open)}>
                    {LANGUAGE_TOOLS} <span aria-hidden="true">{languageToolsOpen ? '▴' : '▾'}</span>
                  </button>
                  {languageToolsOpen ? supportTray : null}
                </div>
              ) : <div className="mathmaster-question-support-tray">{supportTray}</div>)}
              {responseFields && <div className="response-inputs-section">{responseFields}</div>}
              {isLandscape && (actionButtons || workBar) && (
                <div className="landscape-action-bar">{workBar}{actionButtons}</div>
              )}
            </section>
          )}
          {!workspaceActive && contextPanel}
        </>
      ) : (
        <>
          {!workspaceActive && (
            <div ref={stickyHeightRef(STICKY_TASK_HEIGHT_VAR)} className={`mathmaster-desktop-question-anchor${isPromptCollapsed ? ' is-collapsed' : ''}`}>
              <div className="mathmaster-desktop-task-toggle-row">
                {!isPromptCollapsed && <span>Your task</span>}
                <button
                  className="mm-button-neutral"
                  type="button"
                  onClick={() => setIsPromptCollapsed((current) => !current)}
                  aria-expanded={!isPromptCollapsed}
                >
                  {isPromptCollapsed ? 'Show task' : 'Hide task'}
                </button>
              </div>
              {!isPromptCollapsed && (
                <>
                  <QuestionPrompt
                    variant="task"
                    footer={taskContextPanel ? <div className="mathmaster-question-task-context">{taskContextPanel}</div> : null}
                  >
                    {originalTaskPrompt || 'Complete the math task.'}
                  </QuestionPrompt>
                  {currentStagePrompt && (
                    <div className="mathmaster-current-question">
                      <span>Current question</span>
                      <QuestionPrompt variant="plain">{currentStagePrompt}</QuestionPrompt>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
          {/* Standards and CCMR links are reference, not the task: they scroll
              with the page instead of riding in the sticky anchor, where they
              floated over the tool's own buttons (live QA). */}
          {/* "Learning goal" and the Support tools are two short rows of chips;
              side by side they are one (PH03: at 1366x768 the work started 432
              to 481px down a 768px screen). One wrapper that stays while
              either shows, so the tray is never remounted — and its open panel
              lost — when the task is hidden and shown. */}
          {!workspaceActive && ((!isPromptCollapsed && taskMeta) || (supportTray && !supportTrayAfterWork)) && (
            <div className="mathmaster-desktop-task-extras">
              {!isPromptCollapsed && taskMeta ? <div className="mathmaster-question-task-meta mathmaster-desktop-task-meta">{taskMeta}</div> : null}
              {supportTray && !supportTrayAfterWork ? <div className="mathmaster-question-support-tray">{supportTray}</div> : null}
            </div>
          )}
          {!workspaceActive && contextPanel}
          {responseFields}
        </>
      )}

      {/* A focused solver workspace hides the task panel; the Language tools
          stay reachable above the work. */}
      {workspaceActive && supportTray && !(supportTrayAfterWork && !isMobile) && <div className="mathmaster-question-support-tray">{supportTray}</div>}
      <div ref={workspaceRef} className="math-tool-workspace" role={hostHasMain ? undefined : 'main'}>
        <React.Fragment key="math-tool-workspace">
          {toolWorkspace}
        </React.Fragment>
      </div>
      {supportTray && supportTrayAfterWork && !isMobile && <div className="mathmaster-question-support-tray mathmaster-question-support-tray--after">{supportTray}</div>}

      {/* THE BAR PUBLISHES ITS HEIGHT. It is sticky over the bottom of the
          question, so the page's scroll padding (App.css) is computed from the
          measured bar — 65px on one row, more when it wraps — and a field
          focused by keyboard or by a tool lands above it, not under it. */}
      {!workspaceActive && !isMobile && (workBar || actionButtons) && (
        <div ref={stickyHeightRef(ACTION_BAR_HEIGHT_VAR)} className="mathmaster-desktop-action-bar">
          {workBar && <div className="mathmaster-desktop-action-bar-tools">{workBar}</div>}
          {actionButtons && <div className="mathmaster-desktop-action-bar-primary">{actionButtons}</div>}
        </div>
      )}

      {/* One row on a phone. With Submit / Next in the bar the four tools
          collapse to icons (their names stay in the accessible label), so the
          bar is 61px instead of a 111px two-row block over the work — see
          MathToolMobileLayout.css. */}
      {!workspaceActive && isMobile && !isLandscape && (actionButtons || workBar) && (
        <div className="portrait-action-bar" data-has-primary={actionButtons ? 'true' : undefined}>{workBar}{actionButtons}</div>
      )}

      {numericKeypad}
    </div>
  );
};

export default MobileViewportContainer;
