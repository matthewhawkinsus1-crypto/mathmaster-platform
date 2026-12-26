/*
 * THE NEW STUDENT VIEW'S CHROME: a later file, fetched only on a device opted
 * in while the build's switch is on (studentFrameSlot.js).
 *
 * While it is mounted the page carries <html data-student-view="new">, which
 * the frame's stylesheet needs, and <html data-student-layout="…">, the one
 * layout studentFrameLayout.js chose. Before it arrives, and after a failure,
 * the page is today's.
 *
 * Slice 1b draws the frame's first part around today's screen: the rail (a
 * laptop or tablet) or the bottom bar (a phone), and a top bar with what
 * today's identity bar lacks: the one Up place, the breadcrumb and the save
 * status. Today's identity bar stays the one pinned bar (the integrator
 * lead's ruling A): the top bar is not sticky and draws no second points chip
 * or account, so a scrolled page is today's. It also leaves one empty slot
 * above the top bar, for a pass that must stay on screen on every page (the
 * design check, section 4). Full screen, the More sheet, the notice row and
 * the live chip are slice 1c
 * (docs/plans/2026-12-19-student-view-build-design-check.md, section 8).
 *
 * `frame` is what the shell's folded return hands the slot: App's routes
 * (navigateStudent, openStudentOriginLevel and where the student is) and what
 * the shell already knows (the accommodations, the save status, the
 * late-or-missing count, a secure exam in progress). The chrome decides
 * nothing of its own: where to go is App's navigateStudent, with the names
 * today's StudentGlobalNav hands it, and the places and the Up place are
 * today's navigationModel.js.
 *
 * With no frame, or during a secure exam, it draws nothing: a rail is a way
 * out of a locked test. The stylesheet lays the page out as a frame only
 * where the top bar is drawn.
 *
 * Plain JS (createElement, no JSX), as the slot is.
 */
import { Fragment, createElement as h, useEffect } from 'react';
import { StudentFrameBreadcrumb, StudentFramePlaces, StudentUpPlace } from './StudentFrameParts.jsx';
import { LEVEL } from '../../../platform/student/navigationModel.js';
import { STUDENT_LAYOUT, useStudentFrameLayout } from '../../../platform/student/nextView/studentFrameLayout.js';
import { studentFrameLevelFor } from '../../../platform/student/nextView/studentFrameLevel.js';
import { isStudentFramePlace, studentFrameCrumbs, studentFramePlaceFor, studentUpPlace } from '../../../platform/student/nextView/studentFramePlaces.js';
import { studentFrameSupport } from '../../../platform/student/nextView/studentFrameSupport.js';
import { useQuestionFrame } from './questionFrameStore.js';
import '../../../components/student/next/studentNext.css';

/** The bottom bar's real height on the page, written by the chrome while it draws the bar (studentNext.css reads it). */
export const STUDENT_BAR_HEIGHT = '--sv-bar-height';

/** What the frame draws for what the shell handed it, or null when it draws nothing. */
export const studentFrameView = (frame, layout) => {
  // `secureExam` is the exam session's id while one is in progress (useSecureExamActive), not `true`: any value stops the frame.
  if (!frame || frame.secureExam || !frame.routes) return null;
  const { routes } = frame;
  const where = studentFrameLevelFor({
    activeView: frame.activeView,
    dashboardMode: routes.studentDashboardMode,
    resultRoute: routes.assignmentResultRoute,
    testCycleOrigin: routes.activeTestCycleOrigin,
  });
  const place = studentFramePlaceFor(where.level, { origin: where.origin });
  const support = studentFrameSupport(frame.support);
  const phone = layout === STUDENT_LAYOUT.PHONE;
  const save = frame.saveStatus && frame.saveStatus.text ? frame.saveStatus : null;
  return {
    where,
    place,
    support,
    phone,
    // A screen that owns its own exit keeps it in slice 1b: the Up place names the place there.
    up: where.ownsItsExit ? { kind: 'place', label: place.label } : studentUpPlace(where.level, { origin: where.origin }),
    crumbs: support.breadcrumb && layout === STUDENT_LAYOUT.WIDE && !where.ownsItsExit ? studentFrameCrumbs(where.level, { origin: where.origin }) : [],
    counts: { [LEVEL.ASSIGNMENTS]: Math.max(0, Number(frame.lateOrMissing) || 0) },
    // On a phone the top bar says only what is wrong; "All work saved" is in More (slice 1c).
    save: save && (!phone || save.tone !== 'saved') ? save : null,
  };
};

export default function StudentFrameChrome({ frame = null }) {
  const layout = useStudentFrameLayout();
  useEffect(() => {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    if (!root) return undefined;
    root.dataset.studentView = 'new';
    return () => { delete root.dataset.studentView; };
  }, []);
  useEffect(() => {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    if (!root) return undefined;
    root.dataset.studentLayout = layout;
    return () => { delete root.dataset.studentLayout; };
  }, [layout]);

  // An open question's own way out, while its frame is drawn (slice 5, StudentQuestionFrame.jsx).
  const question = useQuestionFrame();
  const view = studentFrameView(frame, layout);
  const drawsBar = Boolean(view && view.phone);
  // The phone's bottom bar grows with the student's text size (it wraps onto a second row when its places do not
  // fit), so the page's bottom padding follows the bar's real height, measured here, never a fixed number.
  useEffect(() => {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    const bar = drawsBar && root ? document.querySelector('[data-student-frame-places="bar"]') : null;
    if (!bar) return undefined;
    const write = () => root.style.setProperty(STUDENT_BAR_HEIGHT, `${Math.ceil(bar.getBoundingClientRect().height)}px`);
    write();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(write) : null;
    observer?.observe(bar);
    return () => { observer?.disconnect(); root.style.removeProperty(STUDENT_BAR_HEIGHT); };
  }, [drawsBar]);

  if (!view) return null;
  const { routes } = frame;
  const go = (level) => {
    if (isStudentFramePlace(level)) routes.navigateStudent?.(level);
    else routes.openStudentOriginLevel?.(level);
  };
  const supportClass = view.support.classNames.join(' ');
  const places = (variant) => h(StudentFramePlaces, {
    variant, current: view.place.id, counts: view.counts, countBadges: view.support.countBadges, onOpen: go, className: supportClass, pathFor: frame.pathFor,
  });

  return h(
    Fragment,
    null,
    // A pass that must stay on screen on every page has its place here (the design check, section 4). Empty in 1b.
    h('div', { className: 'sv-pinned', 'data-student-frame-pinned': '' }),
    !view.phone && places('rail'),
    h(
      'header',
      { className: supportClass ? `sv-top ${supportClass}` : 'sv-top', 'data-student-frame-top': layout },
      h(StudentUpPlace, question?.up ? { up: question.up, onUp: question.leave } : { up: view.up, onUp: go }),
      view.crumbs.length > 1 && h(StudentFrameBreadcrumb, { crumbs: view.crumbs, onOpen: go }),
      h('div', { className: 'sv-top__grow' }),
      view.save && h('span', { className: 'sv-saved', role: 'status', 'data-save-tone': view.save.tone }, view.save.text),
    ),
    view.phone && places('bar'),
  );
}
