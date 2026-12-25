import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import MathText from './MathText.jsx';
import {
  WorkViewCapabilityPortProvider,
  combinePublishedCapabilities,
  instructionShown,
  taskShown,
  toggleWorkViewDrawer,
  useHasParentWorkView,
  usePublishWorkViewCapabilities,
  useWorkViewCapabilities,
  workViewCapabilitySummary,
} from '../../platform/workView/workViewCapabilities.js';
import { readWorkViewViewport } from '../../platform/workView/workViewViewport.js';
import { OPENER_GAP, observeOpenerRoom, openerSharesRow } from '../../platform/workView/openerPlacement.js';
import { cancelLayoutWrite, deferLayoutWrite, writeStyleVariable } from '../../platform/layout/layoutWrites.js';
import { WorkViewPresentationContext } from '../../platform/workView/workViewPresentation.js';
import { captureWorkViewScrollHold, restoreWorkViewScrollHold } from '../../platform/workView/workViewScrollHold.js';
import { revealWorkViewTarget } from '../../platform/workView/workViewReveal.js';
import { useQuestionLifecycle } from '../../platform/question/QuestionLifecycleContext.jsx';
import { useModalDialog } from '../../ui/Dialog.jsx';
import { relabelToolPrimaryActions, useMethodWithheld, useToolRuntimeContext } from '../../tools/shared/ToolRuntimeContext.jsx';
import { LANGUAGE_TOOLS, OPEN_WORK_VIEW, workViewCapabilityWord } from '../../platform/student/studentWords.js';
import { useFocusSafeDisabled } from './useFocusSafeDisabled.js';
import { overflowsDownward, overflowsSideways } from './matrixScrollRegion.js';
import './WorkViewShell.css';

// A graph a student can actually see.
//
// THE PROBLEM. A coordinate plane inside a Path question was measured at 587
// pixels wide in a 1366-pixel Chromebook window, and there was no way to make
// it bigger. The width is squeezed by a chain of caps — the session card, the
// tool shell, then a fixed sidebar of point tasks — each of them individually
// reasonable. A student plotting (4, −1) on a plane that small is aiming at a
// target a few pixels across.
//
// So the plane gets a way out of the chain: full window, one press. Every graph
// in MathMaster is an SVG with a `viewBox`, so it scales to whatever box it is
// given without any redrawing — enlarging is a layout change, not a render
// mode, and the workspace inside keeps working because it reads its geometry
// from `getBoundingClientRect` on every interaction rather than from a constant.
//
// Keyboard: Escape closes, and focus returns to the button that opened it.

const CONTROL = {
  position: 'absolute',
  top: 8,
  right: 8,
  // The tool body can contain positioned split panes and headings. Keep the
  // opener above those local stacking contexts so the visible button is also
  // the element that receives a student's click.
  zIndex: 50,
  // 44px, not the 34 this used to be. The button floats over the figure's
  // corner, so every pixel of it covers graph — but a control under 44px is
  // one a fingertip misses, and a student who misses the enlarge button on a
  // 360px phone has no other way to see the graph properly.
  minHeight: 44,
  padding: '0 12px',
  border: '1px solid var(--mm-tint-border)',
  borderRadius: 8,
  background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  fontWeight: 800,
  fontSize: 'calc(13 * var(--mm-px))',
  cursor: 'pointer',
};

// Whether the student has already said they would rather work embedded. Read
// defensively: a private window or blocked site data makes this throw, and the
// safe answer to "has this been dismissed" when we cannot tell is no, because
// the student can always close the panel again.
const readDismissed = (key) => {
  if (!key || typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(key) === 'dismissed';
  } catch {
    return false;
  }
};

const writeDismissed = (key) => {
  if (!key || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, 'dismissed');
  } catch {
    // A browser refusing storage simply asks again next time.
  }
};

// One control in the Work View rail. An action that runs out of things to do
// on its own press (Start over, Fit View) keeps keyboard focus instead of
// dropping it to the top of the page (pass 3, A11Y-2; useFocusSafeDisabled),
// and a press while it is unavailable does nothing.
function WorkViewActionButton({ action, primary, onInvoke }) {
  const availability = useFocusSafeDisabled(!action.disabled);
  return (
    <button
      type="button"
      // Named so the browser gate can find the registered controls and
      // measure them. A capability that registered but rendered off the
      // bottom of a phone is not a control the student has.
      data-work-view-action={action.id || action.label}
      className={`mm-button-neutral${/undo/i.test(String(action.id || action.label || '')) ? ' mathmaster-universal-undo' : ''}`}
      data-undo-owner={/undo/i.test(String(action.id || action.label || '')) ? 'current-tool' : undefined}
      // Fit, pan and zoom move the camera and nothing else. Marked in
      // the DOM so the state-integrity gate can press them and assert
      // that the mathematics and the Undo depth are unchanged.
      data-camera-only={action.cameraOnly ? 'true' : undefined}
      data-action-emphasis={primary ? 'primary' : undefined}
      {...availability}
      onClick={() => { if (!action.disabled) onInvoke(action); }}
      title={action.title}
      // A phone row fits four controls only with short labels ("Start over"
      // for "Start question over"); the full label stays the accessible name.
      aria-label={action.shortLabel && typeof action.label === 'string' ? action.label : undefined}
      >
      {action.icon ? <>{action.icon}{' '}</> : null}
      {action.shortLabel ? (
        <>
          <span className="mathmaster-work-view-action-full">{action.label}</span>
          <span className="mathmaster-work-view-action-short" aria-hidden="true">{action.shortLabel}</span>
        </>
      ) : action.label}
    </button>
  );
}

// A tool's capabilities without its rail actions (a closed question in review).
export const withoutRailActions = (capabilities) => {
  if (!capabilities || typeof capabilities !== 'object') return capabilities;
  if (!('primaryActions' in capabilities) && !('secondaryActions' in capabilities)) return capabilities;
  const rest = { ...capabilities };
  delete rest.primaryActions;
  delete rest.secondaryActions;
  return rest;
};

// The dialog's name says "Work View" once (TOOL-13): "Question Work View,
// Work View" was the label with the suffix added again.
export const workViewDialogName = (label) => {
  const text = String(label || '').trim();
  if (!text) return 'Work View';
  return /\bwork view\b/i.test(text) ? text : `${text}, Work View`;
};

// Phone width, as the stylesheets mean it (WorkViewShell.css, max-width 600px), kept current as the screen turns.
const PHONE_WIDTH_QUERY = '(max-width: 600px)';
const usePhoneWidth = () => {
  const read = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(PHONE_WIDTH_QUERY).matches;
  const [phone, setPhone] = useState(read);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const query = window.matchMedia(PHONE_WIDTH_QUERY);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);
  return phone;
};

export default function EnlargeableFigure({
  children,
  label = 'graph',
  style = {},
  openEnlarged = false,
  dismissKey = null,
  presentationKey = null,
  forceClosed = false,
  // A CLOSED QUESTION CAN STILL BE ENLARGED TO LOOK AT (TOOL-13). Closing still
  // closes an open Work View (the grading transition below), but the opener
  // stays: a student can enlarge their own graded graph to review it. The work
  // area inside stays exactly as closed as it is inline (read-only, no Submit,
  // Reset or Undo), so Work View shows nothing the page does not.
  reviewWhenClosed = false,
  // THE ENLARGED PANEL COVERS THE QUESTION THAT SENT THE STUDENT TO IT.
  //
  // It is a full-window modal over the page holding the task, so a student who
  // opens a plane to plot on loses sight of what they were asked to plot. On a
  // question they opened themselves that is merely annoying; on one that opens
  // itself it is the platform hiding the prompt on the student's behalf.
  //
  // So the task comes with the figure. Passed as text rather than rendered by
  // the caller because it is shown ONLY in the enlarged view - repeating it
  // inline would put the same sentence on screen twice.
  taskText = '',
  capabilities = null,
  // NO OPENER ON A PHONE (owner decision, 2026-12-02). A question on a phone
  // already has the whole screen for its work, and Work View opened there
  // showed the same work in the same room. A host that asks for this
  // (QuestionEngine) draws no "Open Work View" at phone width; a Work View
  // already open stays open, and wider screens are unchanged.
  hideOpenerOnPhone = false,
  // What the tool inside wrote as its directions ("How to do this"), handed to
  // the host so it can show them where it keeps its notes (QuestionEngine).
  onToolDirections = null,
}) {
  const nestedWorkView = useHasParentWorkView();
  const nestedPublisherId = useId();
  // A QuestionEngine shell owns the whole interaction. Legacy fixture shells
  // inside it become capability publishers instead of creating a second modal.
  // Their children stay at the exact same React position, so graph cameras,
  // plotted points, staged answers, and undo history remain single instances.
  usePublishWorkViewCapabilities(
    nestedWorkView ? `nested-work-view-${nestedPublisherId}` : null,
    nestedWorkView ? capabilities : null,
  );
  const { terminal: questionTerminal } = useQuestionLifecycle();
  // `forceClosed` remains a supported escape hatch for non-QuestionEngine
  // hosts, while the shared lifecycle closes every direct or nested figure in
  // the current question without relying on a tool to forward that prop.
  const shouldForceClose = forceClosed || questionTerminal || nestedWorkView;
  // Whether the opener works: never in a nested figure (the question's own
  // shell is the one host), and on a closed question only for review.
  const openerBlocked = nestedWorkView || (shouldForceClose && !reviewWhenClosed);
  const reviewingClosed = shouldForceClose && !openerBlocked;
  const [enlarged, setEnlarged] = useState(() => !shouldForceClose && openEnlarged && !readDismissed(dismissKey));
  const [drawer, setDrawer] = useState(null);
  const [viewport, setViewport] = useState(() => readWorkViewViewport());
  const openerRef = useRef(null);
  const surfaceRef = useRef(null);
  const phoneWidth = usePhoneWidth();
  const openerHidden = hideOpenerOnPhone && phoneWidth;
  const closeRef = useRef(null);
  // Where the page was, and how much room the tool took, when the student
  // opened Work View. See workViewScrollHold.js.
  const scrollHoldRef = useRef(null);
  const [placeholderHeight, setPlaceholderHeight] = useState(0);
  const presentationKeyRef = useRef(presentationKey);
  const actionsRef = useRef(null);
  const hostRef = useRef(null);
  // What descendants have told this shell they can do. Held per publisher id so
  // a plane that unmounts withdraws only its own controls.
  const [publishedByChild, setPublishedByChild] = useState({});
  const publish = useCallback((id, childCapabilities) => {
    setPublishedByChild((current) => {
      if (!childCapabilities) {
        if (!(id in current)) return current;
        const next = { ...current };
        delete next[id];
        return next;
      }
      if (current[id] === childCapabilities) return current;
      return { ...current, [id]: childCapabilities };
    });
  }, []);
  const publishedCapabilities = useMemo(
    () => combinePublishedCapabilities(publishedByChild),
    [publishedByChild],
  );
  // Inside a registry tool, its final action in the rail carries the same
  // words as its button: Submit and its cost, or the host's (RUN-4, D9).
  const { submitLabel: hostSubmitLabel, submitCost, blankSubmit } = useToolRuntimeContext();
  const methodWithheld = useMethodWithheld();
  const toolCapabilities = useMemo(
    () => relabelToolPrimaryActions(capabilities, { submitLabel: hostSubmitLabel, submitCost, blankSubmit }),
    [capabilities, hostSubmitLabel, submitCost, blankSubmit],
  );
  // Reviewing a closed question (TOOL-13 review R2): no tool's own actions in
  // the rail — nothing there can be checked or changed, and a tool's live-looking
  // "Check" pressed nothing. The question's own (platform) actions stay as they
  // are: Submit already gone, Undo and Reset disabled.
  const railToolCapabilities = useMemo(() => (reviewingClosed ? withoutRailActions(toolCapabilities) : toolCapabilities), [reviewingClosed, toolCapabilities]);
  const railPublishedCapabilities = useMemo(() => (reviewingClosed ? withoutRailActions(publishedCapabilities) : publishedCapabilities), [reviewingClosed, publishedCapabilities]);
  const registeredCapabilities = useWorkViewCapabilities(railToolCapabilities, railPublishedCapabilities);
  const toolDirectionsContent = registeredCapabilities.directions?.content || null;
  useEffect(() => {
    if (!onToolDirections) return undefined;
    onToolDirections(toolDirectionsContent);
    return () => onToolDirections(null);
  }, [onToolDirections, toolDirectionsContent]);

  // CLOSING AN AUTO-OPENED PANEL MEANS IT.
  //
  // Without this, a student who prefers the embedded layout dismisses the same
  // panel on every question of a thirteen-question assignment, and a default
  // meant to help becomes something to fight. Only a close of a panel the
  // student did not open is recorded; closing one they opened themselves says
  // nothing about the default.
  const close = useCallback(() => {
    setEnlarged((current) => {
      if (current && openEnlarged) writeDismissed(dismissKey);
      return false;
    });
  }, [openEnlarged, dismissKey]);

  // A grading transition owns this close. It is deliberately separate from
  // `close`: completing a question is not the student's choice to dismiss the
  // compact-phone default for future questions. Blurring also dismisses the
  // MathMaster/mobile keyboard before the continuation controls appear.
  useEffect(() => {
    if (!shouldForceClose) return;
    // A NESTED figure is closed by design from its first render: it never held
    // focus, and blurring here dropped whatever the student had just Tabbed to
    // (keyboard sweep S2 — focus fell to <body> 200–400ms after the first Tab).
    if (!nestedWorkView && typeof document !== 'undefined') document.activeElement?.blur?.();
    setDrawer(null);
    setEnlarged(false);
  }, [shouldForceClose, nestedWorkView]);

  // THE OPEN PANEL IS A MODAL DIALOG (src/ui/Dialog.jsx): Escape closes it,
  // Tab stays inside it (keyboard sweep S4 — it walked out in 31 of 31 scenes),
  // it opens on Close. preventScroll throughout: focusing into the pinned
  // panel scrolled the page behind it to the top (scrollY 400 → 5). Focus
  // return stays this component's own (only after a real close, below); the
  // floating calculator lifted above it is an allowed focus layer.
  useModalDialog(hostRef, { onClose: close, initialFocusRef: closeRef, returnFocus: false, active: enlarged });

  /*
   * OPEN ON THE STUDENT'S CURRENT WORK.
   *
   * The surface opened at its top, so on a Chromebook a systems question showed
   * the tool header, the givens and the workflow cards while the balance board
   * the student was working on started 620px down (live QA, 1536×900). A tool
   * marks its live region with data-work-view-focus; the task stays in the
   * header, so bringing that region up shows task and work together. Only
   * scrolls when the region is not already fully visible; tools that mark
   * nothing open exactly as before.
   *
   * A plane marked data-work-view-reveal is brought fully into view the same
   * way, and the scroll goes to whichever element actually scrolls — for a
   * staged question that is the workflow body, not the surface. See
   * workViewReveal.js for the 0%-on-screen phone measurement this fixes.
   *
   * And again when the phone turns with the view open: the whole layout
   * reflows (a short screen folds the chrome, PQ-020), and a student who filled
   * a table upright and turned sideways to plot found 81-88% of the plane on
   * screen, the axis under the fold. A stage that marks nothing is not moved.
   */
  useEffect(() => {
    if (!enlarged || typeof window === 'undefined') return undefined;
    const frame = window.requestAnimationFrame(() => {
      revealWorkViewTarget(hostRef.current?.querySelector?.('.mathmaster-work-view-surface'));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [enlarged, viewport.orientation]);

  // Back in the flow: put the page where the student left it. Once before
  // paint, and once more on the next frame, because scroll anchoring moves the
  // page again by the tool's height when it re-enters the flow (measured
  // 400 → 940 at 1536×900 with the first restore alone).
  useLayoutEffect(() => {
    const hold = scrollHoldRef.current;
    if (enlarged || !hold || typeof window === 'undefined') return undefined;
    scrollHoldRef.current = null;
    restoreWorkViewScrollHold(hold);
    const frame = window.requestAnimationFrame(() => restoreWorkViewScrollHold(hold));
    return () => window.cancelAnimationFrame(frame);
  }, [enlarged]);

  // Set while a closed question is open for review, so closing it gives focus
  // back to the opener (a grading transition's close never does).
  const reviewOpenRef = useRef(false);
  const openWorkView = () => {
    if (openerBlocked) return;
    reviewOpenRef.current = reviewingClosed;
    // The host is `display: contents` while closed; the surface has the box.
    const hold = captureWorkViewScrollHold(hostRef.current?.querySelector?.('.mathmaster-work-view-surface'));
    scrollHoldRef.current = hold;
    setPlaceholderHeight(hold?.height || 0);
    setEnlarged(true);
  };

  // Focus goes back where it came from, so a keyboard user is not dropped at
  // the top of the page after closing.
  //
  // Only on the transition back, never on first mount — which the comment
  // always said and the effect never did: `enlarged` starts false, so every
  // question opened with focus on "Enlarge question" (a ring on the button
  // nobody pressed, and a screen reader starting mid-page). The ref records
  // that the view was actually open.
  const wasEnlargedRef = useRef(false);
  useEffect(() => {
    if (enlarged) {
      wasEnlargedRef.current = true;
      return;
    }
    if (!wasEnlargedRef.current) return;
    wasEnlargedRef.current = false;
    const reviewed = reviewOpenRef.current;
    reviewOpenRef.current = false;
    if (!shouldForceClose || reviewed) openerRef.current?.focus?.({ preventScroll: true });
  }, [enlarged, shouldForceClose]);

  // A new question decides its initial presentation, but a responsive resize
  // must not override the student's current Work View state. In particular, an
  // aiming tool can move from a wide viewport (auto-open policy true) to a
  // narrow one (policy false) during orientation; that is presentation only and
  // must not close the workspace underneath the student's work.
  useEffect(() => {
    const questionChanged = presentationKeyRef.current !== presentationKey;
    presentationKeyRef.current = presentationKey;
    const allowedToAutoOpen = !shouldForceClose && openEnlarged && !readDismissed(dismissKey);

    if (questionChanged) {
      setEnlarged(allowedToAutoOpen);
      return;
    }
    if (allowedToAutoOpen) setEnlarged((current) => current || true);
  }, [openEnlarged, dismissKey, presentationKey, shouldForceClose]);

  // visualViewport follows the actually usable height when mobile browser
  // chrome or the virtual keyboard changes. This is presentation-only state.
  useEffect(() => {
    if (!enlarged || typeof window === 'undefined') return undefined;
    const update = () => {
      const next = readWorkViewViewport(window);
      setViewport((current) => (
        current.mode === next.mode
        && current.orientation === next.orientation
        && current.usableHeight === next.usableHeight
        && current.offsetTop === next.offsetTop
        && current.keyboardOpen === next.keyboardOpen
        && current.controlsPlacement === next.controlsPlacement
        && current.shortHeight === next.shortHeight
          ? current
          : next
      ));
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    window.visualViewport?.addEventListener?.('resize', update);
    // iOS opens the software keyboard by SCROLLING the visual viewport rather
    // than resizing the layout one, so a panel pinned to `inset: 0` slides off
    // the top of the screen and only a scroll event says so. Without this, a
    // student typing a coordinate in Work View loses the header and the close
    // control above the fold.
    window.visualViewport?.addEventListener?.('scroll', update);
    // MathMaster's number keypad changes no window size: it says it is up on
    // the document element, and the chrome folds to the height above it
    // (workViewViewport.js).
    const keypad = typeof MutationObserver === 'function' ? new MutationObserver(update) : null;
    keypad?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mobile-keypad-open'] });
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.visualViewport?.removeEventListener?.('resize', update);
      window.visualViewport?.removeEventListener?.('scroll', update);
      keypad?.disconnect();
    };
  }, [enlarged]);

  /*
   * HOW TALL THE BOTTOM ACTION REGION IS, PUBLISHED TO THE REST OF THE PAGE.
   *
   * The calculator launcher is `position: fixed` at the bottom-right corner with
   * a z-index far above this panel — it is a platform affordance, and on an
   * accommodation plan it is the student's by right — so on a phone it landed
   * squarely on top of the Clear button. Hiding it would take a support tool
   * away; leaving it covers a registered control.
   *
   * So the shell says how much room its controls need and anything pinned to the
   * bottom of the window clears them. Measured rather than assumed, because the
   * row wraps to two lines when a tool registers more actions than fit across a
   * 390px phone. Zero while the controls are a side rail, where nothing at the
   * bottom of the window is in their way.
   */
  useEffect(() => {
    if (!enlarged || typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const apply = (rect = actionsRef.current?.getBoundingClientRect?.()) => {
      const height = viewport.controlsPlacement === 'bottom' ? (rect?.height || 0) : 0;
      const width = viewport.controlsPlacement === 'side' ? (rect?.width || 0) : 0;
      root.style.setProperty('--mm-work-view-actions', `${Math.round(height)}px`);
      root.style.setProperty('--mm-work-view-actions-width', `${Math.round(width)}px`);
      // Floating platform tools such as the calculator live outside the Work
      // View React subtree so their state survives opening/closing the modal.
      // Publish the usable insets here so they dock INSIDE the visible workspace
      // rather than underneath the bottom action row or right-hand action rail.
      root.style.setProperty('--mm-work-view-calculator-bottom', `${Math.round(height) + 12}px`);
      root.style.setProperty('--mm-work-view-calculator-right', `${Math.round(width) + 12}px`);
    };
    // Measured as Work View opens, before the page behind it is locked (the
    // effect below writes the document element, and a measurement after it
    // laid the page out again), and from then on from what the observer
    // reports: the row's border box, the rectangle measured here, so its
    // callback reads nothing after the other observers have written.
    apply();
    const observer = typeof ResizeObserver === 'function'
      ? new ResizeObserver((entries) => {
        const box = entries[entries.length - 1]?.borderBoxSize?.[0];
        apply(box ? { width: box.inlineSize, height: box.blockSize } : undefined);
      })
      : null;
    if (observer && actionsRef.current) observer.observe(actionsRef.current);
    return () => {
      observer?.disconnect();
      root.style.removeProperty('--mm-work-view-actions');
      root.style.removeProperty('--mm-work-view-actions-width');
      root.style.removeProperty('--mm-work-view-calculator-bottom');
      root.style.removeProperty('--mm-work-view-calculator-right');
    };
  }, [enlarged, viewport.controlsPlacement]);

  // The page behind Work View is locked while it is open. Declared after the
  // measuring above (passive effects run in the order they are declared), so
  // that runs first and does not lay out the restyle the lock causes.
  useEffect(() => {
    if (!enlarged || typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    root.dataset.workViewOpen = 'true';
    return () => {
      root.style.overflow = previousOverflow;
      delete root.dataset.workViewOpen;
    };
  }, [enlarged]);

  // With no opener there is no room to keep clear for it: the stylesheet's
  // fallbacks (176px beside it, 52px under it) must not stand in for one.
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!openerHidden || enlarged || !surface) return undefined;
    surface.style.setProperty('--mm-work-view-opener-space', '0px');
    surface.style.setProperty('--mm-work-view-opener-bottom', '0px');
    return () => {
      surface.style.removeProperty('--mm-work-view-opener-space');
      surface.style.removeProperty('--mm-work-view-opener-bottom');
    };
  }, [openerHidden, enlarged]);

  /*
   * THE OPENER FLOATS OVER THE TOP-RIGHT CORNER, SO IT SAYS HOW WIDE IT IS.
   *
   * "⤢ Enlarge question" is absolutely positioned over whatever the question
   * starts with. A staged question's step chips (3 and 4 under the button at
   * 390px), the multi-answer heading ("Complete Each Pa|rt") and Step Algebra's
   * toolbar ("Reset work" under it at 1366x768) all started there (PQ-025).
   * Measured, because the label, the font and the zoom all change its size;
   * WorkViewShell.css reserves its width at the end of those first rows, or on
   * a phone starts a wrapping row below its bottom edge.
   *
   * WHERE THERE IS NO ROOM BESIDE IT, IT GETS A ROW OF ITS OWN (PH01). At 200%
   * text on a 390px phone the button is 257px wide and no heading, tool title or
   * chip row can share its row: nine of the 22 question types still had their
   * heading under it, and a tool's title ("Syst|ems Workspace") ended at its
   * fourth letter. When the row has too little room beside the button
   * (openerPlacement.js), the surface says `data-opener-stacked`, the button
   * drops into the flow above the work (WorkViewShell.css), and the reserved
   * space and height are 0: the rows that keep clear of it have nothing to keep
   * clear of.
   */
  useLayoutEffect(() => {
    const opener = openerRef.current;
    const surface = opener?.parentElement;
    if (enlarged || !opener || !surface) return undefined;
    // Everything is read before anything is written, and written with what the
    // rest of the commit measured (platform/layout/layoutWrites.js): read after
    // these writes, the button's bottom edge laid the page out a second time,
    // and the sticky bars' measurements after them a third.
    const publishSpace = () => {
      const width = Math.ceil(opener.offsetWidth);
      const stacked = !openerSharesRow({
        surfaceWidth: surface.clientWidth,
        openerWidth: width,
        fontSize: Number.parseFloat(window.getComputedStyle(opener).fontSize),
      });
      // The button's bottom edge is read with the rest: the writes move it only
      // when it leaves a row of its own for the corner, and then it is read
      // there, once the row has gone.
      const bottomEdge = () => Math.ceil(opener.offsetTop + opener.offsetHeight);
      const leavesItsRow = !stacked && surface.hasAttribute('data-opener-stacked');
      const bottom = stacked || leavesItsRow ? 0 : bottomEdge();
      deferLayoutWrite(surface, () => {
        if (stacked) surface.setAttribute('data-opener-stacked', 'true');
        else surface.removeAttribute('data-opener-stacked');
        writeStyleVariable(surface.style, '--mm-work-view-opener-space', stacked ? '0px' : `${width + OPENER_GAP}px`);
        writeStyleVariable(surface.style, '--mm-work-view-opener-bottom', stacked ? '0px' : `${leavesItsRow ? bottomEdge() : bottom}px`);
      });
    };
    // Measured now, and again when the button or the room beside it changes:
    // in the frame after the observer reports it, never inside its callback,
    // where these writes resized the work area it watches (P-5,
    // openerPlacement.js observeOpenerRoom).
    const stopObserving = observeOpenerRoom({ opener, surface, publish: publishSpace });
    return () => {
      stopObserving();
      cancelLayoutWrite(surface);
      surface.removeAttribute('data-opener-stacked');
      surface.style.removeProperty('--mm-work-view-opener-space');
      surface.style.removeProperty('--mm-work-view-opener-bottom');
    };
    // Again when the opener comes or goes with the screen's width (a phone turned on its side draws one):
    // the button drawn then is a new one, and must be measured and watched like the first.
  }, [enlarged, openerHidden]);

  // Where the shell's own chrome goes, for descendants that place theirs
  // around it (workViewPresentation.js). Presentation only.
  const shortHeight = enlarged && viewport.shortHeight;
  const presentation = useMemo(() => ({ enlarged, shortHeight }), [enlarged, shortHeight]);

  // A tool's own task on an exit ticket, quiz or test: only one marked
  // `authoritative` or `controlsOnly` (TS11; taskShown). Under QuestionEngine
  // its authored task is authoritative and replaces the tool's; this covers a
  // tool shell with no question around it, whose `taskText` is the tool's
  // own words too.
  const shownTask = taskShown(registeredCapabilities.task, methodWithheld);
  const task = shownTask?.content || shownTask?.text || (methodWithheld ? '' : taskText);
  // THE TASK IN THE HEADER, BY KEYBOARD (keypad-done). The header shows four whole lines of the task and scrolls the
  // rest (WorkViewShell.css), and a longer one (Function Investigation's on a phone) was a box only a finger could
  // scroll (axe: a scrollable region with no keyboard access, found by the Math Tools Lab's Work View scenes). While it
  // is taller than its lines and scrolls, and only then, it is a Tab stop the arrow keys scroll, as a matrix wider than
  // its box is (matrixScrollRegion.js); a task that fits adds no stop. The Task button still opens all of it. Measured
  // again when the box or the header around it changes size (text size, width, turning the phone) and the task changes.
  const taskRef = useRef(null);
  const [taskScrolls, setTaskScrolls] = useState(false);
  const taskWords = typeof task === 'string' ? task : Boolean(task);
  useLayoutEffect(() => {
    const box = taskRef.current;
    if (!enlarged || !box) {
      setTaskScrolls(false);
      return undefined;
    }
    // Either way: a box that scrolls up and down scrolls sideways too (CSS makes its other axis auto), and a word
    // longer than its line did so, a tool's id where an item has no prompt ("Complete the inverseCompositionLab
    // activity.") in CI's wider font on a phone, a box only a finger could scroll. The task now wraps such a word
    // (WorkViewShell.css), and a box that still scrolls either way is a Tab stop. Measured again when its
    // words change after mounting (mathematics drawn late, a reading's language) and once the fonts have loaded, since
    // neither changes the clamped box's own size, which is all a ResizeObserver sees.
    // What it decides is a Tab stop, which is not drawn, so it is measured in the animation frame after an observer
    // reports the box laid out or its words changed. Measured here as well, and inside the observers' delivery (after
    // the sticky bars' observers had written: the bars under Work View hide as it opens), each read laid the page out
    // again on every open. The fonts are waited for only while some are still loading (ready had always resolved).
    const measure = () => setTaskScrolls(/^(auto|scroll)$/.test(window.getComputedStyle(box).overflowY) && (overflowsDownward(box) || overflowsSideways(box)));
    let gone = false;
    let frame = null;
    const measureNextFrame = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        if (!gone) measure();
      });
    };
    const observers = [];
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(measureNextFrame);
      observer.observe(box);
      if (box.parentElement) observer.observe(box.parentElement);
      observers.push(observer);
    } else {
      measure();
    }
    if (typeof MutationObserver === 'function') {
      const words = new MutationObserver(measureNextFrame);
      words.observe(box, { subtree: true, childList: true, characterData: true });
      observers.push(words);
    }
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready?.then(() => { if (!gone) measureNextFrame(); });
    return () => {
      gone = true;
      if (frame !== null) window.cancelAnimationFrame(frame);
      observers.forEach((observer) => observer.disconnect());
    };
  }, [enlarged, taskWords]);
  // THE HELP DRAWER, IN THREE PARTS (student pass 3, TOOL-3): the tool's
  // description and steps (its TaskCard, which Work View hides), then the
  // platform's Help — the hint ladder and "Ask my teacher", never replaced —
  // then the tool's own. On a phone this drawer is the only way to them.
  const helpPart = (capability) => capability?.content || capability?.text || null;
  const directionsHelp = helpPart(registeredCapabilities.directions);
  const platformHelp = helpPart(registeredCapabilities.help);
  const toolHelp = helpPart(registeredCapabilities.toolHelp);
  // Each part is a labelled group, so a screen reader can tell them apart.
  // The directions arrive folded (TaskCardDirections), which keeps "Show a
  // hint" and "Ask my teacher" on a phone's first screen of the drawer.
  const help = directionsHelp || platformHelp || toolHelp ? (
    <>
      {directionsHelp ? <div role="group" aria-label="How to do this" data-work-view-directions="">{typeof directionsHelp === 'string' ? <MathText>{directionsHelp}</MathText> : directionsHelp}</div> : null}
      {platformHelp ? <div role="group" aria-label="Hints and help" data-work-view-platform-help="">{platformHelp}</div> : null}
      {toolHelp ? <div role="group" aria-label="This tool's help" data-work-view-tool-help="">{toolHelp}</div> : null}
    </>
  ) : null;
  // "INFORMATION YOU NEED" IS PART OF THE QUESTION (student pass 3, TOOL-12).
  // Work View hid it with the task card around it, so a student who enlarged
  // the work lost the numbers the question gives. It is the question's own
  // content, not help: it stays on a DOL, quiz or test. It gets its own header
  // button and drawer; on a phone, where a fourth header button squeezes the
  // task (see Language tools below), it opens inside the Task drawer instead,
  // as its own labelled group.
  const reference = helpPart(registeredCapabilities.reference);
  const referenceInTask = Boolean(reference && task && viewport.mode === 'mobile');
  // Only while enlarged: the page under Work View already shows the card.
  const referenceNode = reference && enlarged
    ? <div role="group" aria-label="Information you need" data-work-view-reference="">{typeof reference === 'string' ? <MathText>{reference}</MathText> : reference}</div>
    : null;
  // A tool's own banner on an exit ticket, quiz or test: only one marked
  // `controlsOnly` (W6-4; instructionShown). Under QuestionEngine the merge
  // has already decided; this covers a tool shell with no question around it.
  const shownInstruction = instructionShown(registeredCapabilities.instruction, methodWithheld);
  const instruction = shownInstruction?.content || shownInstruction?.text;
  // Task, Help and the current instruction have their own places in the shell,
  // and anything with an `onAction` becomes a button below. What is left is the
  // set of things this workspace can do that have no control of their own —
  // pan/zoom, point editing, numeric fields, a data table — and those read as
  // labels so a student can tell at a glance what the enlarged view carries.
  const shellActionNames = ['undo', 'redo', 'fitView'].filter(
    (name) => registeredCapabilities[name]?.onAction || registeredCapabilities[name]?.onClick,
  );
  const supports = registeredCapabilities.supports?.render ? registeredCapabilities.supports : null;
  // ONE DRAWER FOR HELP AND LANGUAGE TOOLS ON A PHONE. Every student now has
  // Language tools outside assessments (universal design), and a fourth 44px
  // header button squeezed a phone's task from four lines to six — cut off in
  // the header (studentUxPlatform "staged", PR #454). With Help present, the
  // tools open inside Help there; elsewhere they keep their own button. The
  // button is still named "Help" and the drawer "Help and instructions": the
  // tray inside is its own group, "Language tools".
  const supportsInHelp = Boolean(help && supports && viewport.mode === 'mobile');
  // What the caption says for a capability, in a student's words: the tool's
  // own label where it has one, else the word list's (studentWords.js). One
  // the list does not know is left out of the caption rather than printed as
  // its key (VH-32).
  const captionWord = (name) => registeredCapabilities[name]?.label || workViewCapabilityWord(name);
  const capabilityNames = workViewCapabilitySummary(registeredCapabilities)
    .filter((name) => !['task', 'help', 'directions', 'toolHelp', 'instruction', 'primaryActions', 'secondaryActions', 'supports'].includes(name))
    .filter((name) => name !== 'reference')
    .filter((name) => !shellActionNames.includes(name))
    .filter((name) => captionWord(name));
  const shellActions = [
    registeredCapabilities.undo,
    registeredCapabilities.redo,
    registeredCapabilities.fitView,
    ...(registeredCapabilities.primaryActions || []),
    ...(registeredCapabilities.secondaryActions || []),
  ].filter((action) => action && (action.onAction || action.onClick));
  // Submit / Check is the one action that finishes the work, so the rail must
  // not render it exactly like Scratchpad and Calculator.
  const primaryShellActions = new Set(registeredCapabilities.primaryActions || []);

  const invokeAction = (action) => (action.onAction || action.onClick)?.();

  // The current instruction is the one sentence telling the student what this
  // step asks for, so it keeps a class of its own. It used to share the chip
  // class with the capability labels, and the mobile rule that drops those
  // chips to save room was taking the instruction with them — on the narrow
  // screen that needs it most. On a short screen it sits in the header, under
  // the task, instead of taking a row above the work (PQ-020).
  const instructionNode = enlarged && instruction ? (
    <div className="mathmaster-work-view-instruction">
      {typeof instruction === 'string' ? <MathText>{instruction}</MathText> : instruction}
    </div>
  ) : null;

  // This figure occupies the same keyed position for embedded and Work View.
  // Only CSS presentation changes around it, so children are never cloned or
  // remounted and their mathematical React state remains the single owner.
  const figure = (
    <figure
      ref={surfaceRef}
      className="mathmaster-work-view-surface"
      data-enlarged={enlarged ? 'true' : 'false'}
      data-opener-hidden={openerHidden && !enlarged ? 'true' : undefined}
      style={enlarged
        ? {
          position: 'relative',
          margin: 0,
          width: 'min(100%, 1400px)',
          maxHeight: '100%',
          overflow: 'auto',
          padding: 14,
          border: '1px solid var(--mm-border)',
          borderRadius: 14,
          background: 'var(--mm-surface)',
          boxSizing: 'border-box',
          boxShadow: '0 20px 60px rgba(15,23,42,.35)',
        }
        : { position: 'relative', margin: 0, boxSizing: 'border-box', ...style }}
    >
      {shortHeight ? null : instructionNode}
      {/* One name for one feature (TL35): the opener always says "Open Work
          View". It used to take a label per tool ("Enlarge graph", "Enlarge to
          plot", "Enlarge algebra workspace"…); a caller that still passes one
          is ignored, so no tool can name it another way. */}
      {!enlarged && !openerHidden ? (
        <button ref={openerRef} className="mm-button-neutral mathmaster-work-view-opener" type="button" onClick={openWorkView} disabled={openerBlocked} data-work-view-review={reviewingClosed ? 'true' : undefined} style={CONTROL}>
          ⤢ {OPEN_WORK_VIEW}
        </button>
      ) : null}
      <WorkViewCapabilityPortProvider publish={publish}>
        <WorkViewPresentationContext.Provider value={presentation}>{children}</WorkViewPresentationContext.Provider>
      </WorkViewCapabilityPortProvider>
    </figure>
  );

  // Standalone figures still use this component as their Work View boundary.
  // Inside a question, however, the nearest parent boundary must be the only
  // host and opener: enlarging a picture without its response controls is the
  // legacy failure this guard permanently prevents.
  if (nestedWorkView) {
    return (
      <figure
        className="mathmaster-work-view-nested-surface"
        data-work-view-nested="true"
        style={{ position: 'relative', margin: 0, boxSizing: 'border-box', ...style }}
      >
        {children}
      </figure>
    );
  }

  /*
   * RENDERED IN PLACE, AND THAT PLACE HAS TO STAY UNTRANSFORMED.
   *
   * `position: fixed` covers the viewport only while no ancestor has a
   * transform, filter or containment — any one of those makes that ancestor the
   * containing block instead. A stage-entry animation holding an identity
   * transform (fill-mode `both` over keyframes ending at `transform: none`) was
   * enough to shrink this panel to 344x395 inside a 390x664 phone and push the
   * graph out of the bottom of it, turning the one control that makes a small
   * embedded plane workable into a no-op. That animation is fixed in
   * WorkflowFocusMode.css.
   *
   * Portalling to the body would make the panel immune to that, but it would
   * also take the panel out of `.mathmaster-question-container` and
   * `.mathmaster-mobile-interaction-root` — and with them the phone layout that
   * stacks this workspace into one column and holds its controls at 44px. The
   * cure was worse: a full-width modal with a 220px sidebar, a 120px graph and
   * 32px buttons. So it stays here, and tests/browser/assignmentMobile.mjs
   * measures the enlarged plane against the embedded one on every run, which is
   * what catches the next ancestor that grows a transform.
   */
  return (
    <>
    <div
      ref={hostRef}
      className={`mathmaster-work-view-host${enlarged ? ' mathmaster-enlarged-figure' : ''}`}
      data-open={enlarged ? 'true' : 'false'}
      data-layout={viewport.mode}
      data-orientation={viewport.orientation}
      data-controls={viewport.controlsPlacement}
      data-height={viewport.shortHeight ? 'short' : 'regular'}
      data-keyboard={viewport.keyboardOpen ? 'open' : undefined}
      style={enlarged ? {
        '--mm-work-view-height': `${viewport.usableHeight}px`,
        // Follows the visual viewport rather than the layout one, so the panel
        // stays on the part of the screen the student can actually see when the
        // keyboard or a collapsing browser bar moves it.
        top: viewport.offsetTop ? `${viewport.offsetTop}px` : undefined,
      } : undefined}
      // Named so the app-wide "no graph taller than 70dvh" cap can stand down
      // here. Enlarging exists to make the figure big; applying the same cap
      // inside the modal would make the button do almost nothing.
      role={enlarged ? 'dialog' : undefined}
      aria-modal={enlarged ? 'true' : undefined}
      aria-label={enlarged ? workViewDialogName(label) : undefined}
      // Clicking the backdrop closes; clicking the figure must not. Plotting a
      // point is a click on the plane, and it would be maddening for the panel
      // to vanish underneath it.
      onClick={(event) => { if (enlarged && event.target === event.currentTarget) close(); }}
    >
      <header className="mathmaster-work-view-header">
        <div className="mathmaster-work-view-heading" style={{ minWidth: 0, flex: '1 1 auto', display: 'grid', gap: 2 }}>
          {/* THE TASK IS THE HEADING. "Question Work View" is product
              vocabulary — the button the student pressed said "Enlarge
              question" — and its line was taken from the task, which was cut
              off mid-word underneath it on a phone (PQ-026). The title stays
              for a figure that has no task to show; the dialog keeps its name
              either way. The task's height is whole lines (WorkViewShell.css). */}
          {task ? null : <strong className="mathmaster-work-view-title">{label}</strong>}
          {task ? (
            <div
              ref={taskRef}
              className="mathmaster-work-view-persistent-task"
              // A group, so its name is read (a label on a bare div is not,
              // AX18); the group says "Your task", so the words are not said twice.
              role="group"
              aria-label="Your task"
              // A Tab stop only while it scrolls (taskScrolls, above).
              tabIndex={taskScrolls ? 0 : undefined}
              style={{
                minWidth: 0,
                paddingRight: 4,
                color: 'var(--mm-text)',
                fontSize: 'calc(12.5 * var(--mm-px))',
                fontWeight: 700,
                lineHeight: 1.35,
              }}
            >
              <span aria-hidden="true" style={{ color: 'var(--mm-primary-text)', fontWeight: 900 }}>Your task: </span>
              {typeof task === 'string' ? <MathText>{task}</MathText> : task}
            </div>
          ) : null}
          {shortHeight ? instructionNode : null}
        </div>
        {task ? <button type="button" data-work-view-reference={referenceInTask ? '' : undefined} aria-expanded={drawer === 'task'} onClick={() => setDrawer((value) => toggleWorkViewDrawer(value, 'task'))}>Task</button> : null}
        {reference && !referenceInTask ? <button type="button" data-work-view-reference="" aria-expanded={drawer === 'reference'} onClick={() => setDrawer((value) => toggleWorkViewDrawer(value, 'reference'))}>Reference</button> : null}
        {help ? (
          <button
            type="button"
            data-work-view-supports={supportsInHelp ? '' : undefined}
            aria-expanded={drawer === 'help'}
            onClick={() => setDrawer((value) => toggleWorkViewDrawer(value, 'help'))}
          >
            Help
          </button>
        ) : null}
        {supports && !supportsInHelp ? <button type="button" data-work-view-supports aria-expanded={drawer === 'supports'} onClick={() => setDrawer((value) => toggleWorkViewDrawer(value, 'supports'))}>{supports.label || LANGUAGE_TOOLS}</button> : null}
        <button ref={closeRef} type="button" onClick={close}>{openEnlarged ? 'Close full screen ✕' : 'Close ✕'}</button>
      </header>
      <section className="mathmaster-work-view-drawer" data-open={enlarged && drawer === 'task' ? 'true' : 'false'} aria-label="Original task">
        {task ? (typeof task === 'string' ? <MathText>{task}</MathText> : task) : null}
        {referenceInTask ? referenceNode : null}
      </section>
      {reference && !referenceInTask ? (
        <section className="mathmaster-work-view-drawer" data-open={enlarged && drawer === 'reference' ? 'true' : 'false'} aria-label="Reference">
          {referenceNode}
        </section>
      ) : null}
      <section className="mathmaster-work-view-drawer" data-open={enlarged && drawer === 'help' ? 'true' : 'false'} aria-label="Help and instructions">
        {help || null}
        {supportsInHelp && enlarged && drawer === 'help' ? supports.render() : null}
      </section>
      {supports && !supportsInHelp ? (
        <section className="mathmaster-work-view-drawer" data-open={enlarged && drawer === 'supports' ? 'true' : 'false'} aria-label={supports.label || LANGUAGE_TOOLS}>
          {enlarged && drawer === 'supports' ? supports.render() : null}
        </section>
      ) : null}
      <div className="mathmaster-work-view-body">
        {figure}
        <aside ref={actionsRef} className="mathmaster-work-view-actions" aria-label="Work View controls">
          {shellActions.map((action, index) => (
            <WorkViewActionButton
              key={action.id || `${action.label}-${index}`}
              action={action}
              primary={primaryShellActions.has(action)}
              onInvoke={invokeAction}
            />
          ))}
          {/* A CAPTION, NOT MORE BUTTONS. Each of these used to be its own grey
              chip under the real actions, and "Pan and zoom" or "Plot and edit
              points" read as disabled buttons (PQ-027). It says what the view
              carries; the labels mix actions and things ("Sequence table",
              "Your line: y = 2x + 3"), hence "In this view", not "You can". */}
          {capabilityNames.length ? (
            <p className="mathmaster-work-view-capabilities">
              <span className="mathmaster-work-view-capabilities-lead">In this view: </span>
              {capabilityNames.map((name, index) => (
                <React.Fragment key={name}>
                  {index ? ' · ' : null}
                  <span className="mathmaster-work-view-capability" data-work-view-capability={name}>{captionWord(name)}</span>
                </React.Fragment>
              ))}
            </p>
          ) : null}
        </aside>
      </div>
    </div>
    {/* Holds the tool's place in the page while it is pinned to the viewport,
        so the browser does not clamp the scroll position (workViewScrollHold.js).
        Always inside the same fragment, so the host above never remounts. */}
    {enlarged && placeholderHeight ? (
      <div className="mathmaster-work-view-placeholder" aria-hidden="true" style={{ height: placeholderHeight }} />
    ) : null}
    </>
  );
}
