/*
 * THE ASSIGNMENT NAVIGATOR'S FOLD, AND THE ROOM A TOAST LEAVES THE ACTION BAR.
 *
 * Moved verbatim from App.jsx, which calls this where the code was and passes
 * what it reads by name. Its effects keep their place among App's effects
 * (scripts/app-hook-ledger.mjs).
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { followActionBarClearance } from '../../platform/layout/toastClearance.js';

export function useAssignmentNavigatorToggle({
  activeView, assignmentNavigationCollapsed, setAssignmentNavigationCollapsed, setAssignmentOverviewExpanded,
  assignmentQuestionStageRef,
}) {
  // THE NAVIGATOR STARTS COMPACT, ON EVERY SIZE (pass 3, RUN-7).
  // One row — back, where you are, Previous/Next — leaves the work the
  // screen; "Show progress" opens the section tabs and question numbers, and
  // "Focus view" folds them again. Every open path resets it to compact. (It
  // used to start full and compact only once the window scrolled, which a
  // phone's never does: 179px of navigator stayed above every phone question.)
  //
  // Folding or opening it keeps the work where it was on screen: the page is
  // scrolled by however far the toggle moved the work, so "Focus view" no
  // longer sends a graph further down the page.
  const navigationToggleAnchorRef = useRef(null);
  const assignmentWorkElement = () => assignmentQuestionStageRef.current?.querySelector('[data-work-view-focus="true"]')
    || assignmentQuestionStageRef.current?.querySelector('.math-tool-workspace')
    || assignmentQuestionStageRef.current;
  const toggleAssignmentNavigation = () => {
    const work = assignmentWorkElement();
    navigationToggleAnchorRef.current = work ? { element: work, top: work.getBoundingClientRect().top } : null;
    if (!assignmentNavigationCollapsed) setAssignmentOverviewExpanded(false);
    setAssignmentNavigationCollapsed((current) => !current);
  };
  // TOASTS NEVER COVER THE ACTION BAR. On the assignment screen a toast rises
  // above where the bar is, measured every frame while a toast is shown
  // (toastClearance.js), and App.css lifts it by that.
  useEffect(() => {
    if (activeView !== 'assignment' && activeView !== 'teacherPreview') return undefined;
    return followActionBarClearance();
  }, [activeView]);

  useLayoutEffect(() => {
    const anchor = navigationToggleAnchorRef.current;
    navigationToggleAnchorRef.current = null;
    // Folded (by "Focus view", or by any path that opens a question): the
    // room given below is not needed. Taken back before anything is measured.
    // (It is the question stage's own margin, so it also goes when the
    // student leaves the assignment.)
    const stage = assignmentQuestionStageRef.current;
    if (stage && assignmentNavigationCollapsed) stage.style.marginBottom = '';
    if (!anchor?.element?.isConnected) return;
    const offBy = () => anchor.element.getBoundingClientRect().top - anchor.top;
    const moved = offBy();
    if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, left: 0, behavior: 'instant' });
    /*
     * A PAGE ALREADY AT ITS END HAS NO ROOM TO SCROLL THAT FAR (2026-12-09).
     * "Show progress" makes the navigator taller and pushes the work down by
     * the same amount, but the page does not always get that much longer: the
     * screen is at least one window tall, so whatever spare height it had
     * under a short question soaks up part of the growth. A student at the
     * end of the page then saw the work move by the rest: 2 px on a question
     * that almost fills a Chromebook, the navigator's whole 63 px on one that
     * does not. So when the work is still lower than it was, the page is
     * given exactly that much room under it, and the scroll is finished.
     * (Folding needs none: the page scrolls back up, and at the very top the
     * work rises with the navigator, which is what "Focus view" is for.)
     */
    const short = offBy();
    if (stage && !assignmentNavigationCollapsed && short >= 1) {
      stage.style.marginBottom = `${Math.ceil(short)}px`;
      window.scrollBy(0, short);
    }
  }, [assignmentNavigationCollapsed]);
  return { toggleAssignmentNavigation };
}
