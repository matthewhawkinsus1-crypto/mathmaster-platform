/*
 * THE NEW STUDENT VIEW'S CHROME: a later file, fetched only on a device opted
 * in while the build's switch is on (studentFrameSlot.js).
 *
 * While it is mounted the page carries <html data-student-view="new">, which
 * the frame's stylesheet needs, and <html data-student-layout="…">, the one
 * layout studentFrameLayout.js chose. Before it arrives, and after a failure,
 * the page is today's.
 *
 * Slice 1b drew the rail (a laptop or tablet) or the bottom bar (a phone),
 * and a top bar with the one Up place, the breadcrumb and the save status.
 * Slice 1c makes that top bar the one pinned bar of the page: it gains the
 * live chip, the points, full screen and the account; the phone's bar gains
 * More; and today's identity bar, navigation and Warm-Up banner are hidden by
 * the stylesheet, not deleted, so they are back at once if the frame cannot
 * draw. Every sticky thing on today's screens sits under the identity bar by
 * two published heights: while the frame is drawn the stylesheet answers
 * those with the top bar's own, measured here (STUDENT_TOP_HEIGHT and
 * STUDENT_STACK_HEIGHT).
 *
 * The notice row under the top bar is today's own notices (the pack-up line,
 * the Spotlight request, the Live Challenge invite), drawn once, where they
 * already are: straight under the top bar. The stylesheet lays them out as
 * full-width rows, and one at a time for a student who declutters.
 *
 * It also leaves one empty slot above the top bar, for a pass that must stay
 * on screen on every page (the design check, section 4).
 *
 * `frame` is what the shell's folded return hands the slot: App's routes
 * (navigateStudent, openStudentOriginLevel and where the student is) and what
 * the shell already knows (the accommodations, the save status, the
 * late-or-missing count, a secure exam in progress, the account and the
 * lessons the live chip reads). The chrome decides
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
import { Fragment, createElement as h, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  StudentFrameAccount, StudentFrameBreadcrumb, StudentFramePlaces, StudentFramePoints, StudentFullScreenButton, StudentLiveChip, StudentMoreSheet, StudentUpPlace,
} from './StudentFrameParts.jsx';
import { COURSES } from '../../../../functions/shared/classModel.mjs';
import { deferLayoutWrite, writeStyleVariable } from '../../../platform/layout/layoutWrites.js';
import { buildRewardWallet } from '../../../platform/rewards/rewardWallet.js';
import { STUDENT_SELF_NEUTRAL_LABEL, formatStudentName } from '../../../platform/studentName.js';
import { studentPeriodLabel } from '../../../platform/student/studentWords.js';
import { LEVEL } from '../../../platform/student/navigationModel.js';
import { useStudentFrameInside } from '../../../platform/student/nextView/studentFrameInside.js';
import { NO_CONNECTION_WORDS, useConnectionLost } from '../../../platform/student/nextView/connectionLost.js';
import { useStudentFullScreen } from '../../../platform/student/nextView/studentFullScreen.js';
import { openExitTicket, studentLiveSection } from '../../../platform/student/nextView/studentLiveSection.js';
import { STUDENT_LAYOUT, useStudentFrameLayout } from '../../../platform/student/nextView/studentFrameLayout.js';
import { studentFrameLevelFor } from '../../../platform/student/nextView/studentFrameLevel.js';
import { isStudentFramePlace, studentFrameCrumbs, studentFramePlaceFor, studentUpPlace } from '../../../platform/student/nextView/studentFramePlaces.js';
import { studentFrameSupport } from '../../../platform/student/nextView/studentFrameSupport.js';
import { useQuestionFrame } from './questionFrameStore.js';
import { useTellFrameAccount } from './studentFrameAccount.js';
import '../../../components/student/next/studentNext.css';

/** The bottom bar's real height on the page, written by the chrome while it draws the bar (studentNext.css reads it). */
export const STUDENT_BAR_HEIGHT = '--sv-bar-height';

/** The top bar's real height, and that with the pack-up line under it: what today's sticky things sit below. */
export const STUDENT_TOP_HEIGHT = '--sv-top-height';
export const STUDENT_STACK_HEIGHT = '--sv-stack-height';
const STUDENT_TOP_PIN = '--sv-top-pin';

/** What the frame draws for what the shell handed it, or null when it draws nothing. */
export const studentFrameView = (frame, layout, { inside = null, waysToRaise = 0, offline = false } = {}) => {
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
  const told = frame.saveStatus && frame.saveStatus.text ? frame.saveStatus : null;
  // Offline with nothing waiting, the save status is still "Saved": the lost connection is said in its place. What it
  // says of work that is waiting or needs the student says more, and stays.
  const save = offline && !SAVE_PROBLEM.has(told?.tone) ? NO_CONNECTION : told;
  // What the screen itself has open below its place (one assignment's grade): the Up place closes that first.
  const below = inside && inside.level === where.level ? inside : null;
  const crumbs = support.breadcrumb && layout === STUDENT_LAYOUT.WIDE && !where.ownsItsExit ? studentFrameCrumbs(where.level, { origin: where.origin }) : [];
  return {
    where,
    place,
    support,
    phone,
    below,
    // A screen that owns its own exit keeps it in slice 1b: the Up place names the place there.
    // One that hands its way out to the frame (a Test Cycle card, Corrections) gets a real Up place.
    up: below ? { kind: 'up', level: where.level, label: below.upLabel || place.label, name: `Up to ${below.upLabel || place.label}` }
      : where.ownsItsExit ? { kind: 'place', label: place.label }
        : studentUpPlace(where.level, { origin: where.origin }),
    crumbs: below && crumbs.length ? [...crumbs, { level: 'inside', label: below.title }] : crumbs,
    counts: { [LEVEL.ASSIGNMENTS]: Math.max(0, Number(frame.lateOrMissing) || 0), [LEVEL.GRADES]: Math.max(0, Number(waysToRaise) || 0) },
    // On a phone the top bar says only what is wrong; "All work saved" is in More.
    save: save && (!phone || SAVE_PROBLEM.has(save.tone)) ? save : null,
  };
};

const SAVE_PROBLEM = new Set(['offline', 'attention']);
const NO_CONNECTION = Object.freeze({ tone: 'offline', text: NO_CONNECTION_WORDS });
const count = (value, one, many) => `${value} ${value === 1 ? one : many}`;

/** Who is signed in, as the account button and the More sheet say it. */
export const studentFrameAccountFor = (account) => {
  if (!account) return null;
  const { classPoints } = account;
  return {
    name: formatStudentName(account.student || {}, { lastFirst: false, neutralLabel: STUDENT_SELF_NEUTRAL_LABEL }),
    // The course only when it is on record: none is guessed.
    context: [COURSES.find((course) => course.id === account.course)?.label, studentPeriodLabel(account.period)].filter(Boolean).join(' · '),
    points: classPoints && !classPoints.unavailable && Number.isFinite(classPoints.account?.balance) ? classPoints.account.balance : null,
  };
};

/** The More sheet's line under Rewards: "240 Class Points · 1 Practice Pass". Nothing it does not know. */
export const studentRewardsNote = (classPoints, points, nowMs) => {
  const passes = classPoints?.inventoryUnavailable ? 0 : buildRewardWallet({ grants: classPoints?.grants, nowMs }).practicePasses.count;
  return [points === null ? '' : count(points, 'Class Point', 'Class Points'), passes ? count(passes, 'Practice Pass', 'Practice Passes') : ''].filter(Boolean).join(' · ');
};

export default function StudentFrameChrome({ frame = null }) {
  const layout = useStudentFrameLayout();
  // Before the page is painted: the screen drawn with the chrome looks for this mark (studentNextScreen.js).
  useLayoutEffect(() => {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    if (!root) return undefined;
    root.dataset.studentView = 'new';
    return () => { delete root.dataset.studentView; };
  }, []);
  useLayoutEffect(() => {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    if (!root) return undefined;
    root.dataset.studentLayout = layout;
    return () => { delete root.dataset.studentLayout; };
  }, [layout]);

  // An open question's own way out, while its frame is drawn (slice 5, StudentQuestionFrame.jsx).
  const question = useQuestionFrame();
  const inside = useStudentFrameInside();
  // The ways to raise the grade that are open now: the list Grades draws. App builds it from these, so it is asked again
  // only when one of them changes, not on every keystroke of an answer.
  const waysToRaiseNow = frame?.routes?.studentWaysToRaiseNow;
  const waysToRaise = useMemo(
    () => (waysToRaiseNow && !frame.secureExam ? waysToRaiseNow().filter((way) => way.action !== 'none').length : 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [frame?.live?.assignments, frame?.live?.tracker, frame?.live?.now, frame?.activeView, frame?.routes?.studentDashboardMode, frame?.secureExam],
  );
  const view = studentFrameView(frame, layout, { inside, waysToRaise, offline: useConnectionLost() });
  // A page opens at its top: they share one page, so one opened from a scrolled page would start part-way down. The
  // shell puts focus on its heading (screenChange.js), and a question comes into view its own way (useQuestionReveal.js).
  const page = view && view.where.level !== LEVEL.ASSIGNMENT ? `${view.where.level} ${frame.routes.assignmentResultRoute?.assignmentId || ''}` : null;
  const lastPage = useRef(null);
  useLayoutEffect(() => {
    if (page && lastPage.current && page !== lastPage.current) window.scrollTo(0, 0);
    lastPage.current = page;
  }, [page]);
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

  // Today's sticky things (the question list, the task, a phone's toasts) sit below the pinned stack: the top bar, with
  // the pack-up line under it while there is one. Measured before paint and whenever either changes size.
  const drawsTop = Boolean(view);
  // publishAfterResize.js's, handed over by the shell: imported here, the build split it out of App's own file.
  const observeThenPublish = frame?.observeThenPublish;
  const [packUpNow, setPackUpNow] = useState(null);
  // After every draw: App draws the line and the frame in one commit, and the same element changes nothing.
  useLayoutEffect(() => { setPackUpNow(drawsTop ? document.querySelector('[data-identity-notice]') : null); });
  useLayoutEffect(() => {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    const top = drawsTop && root ? document.querySelector('[data-student-frame-top]') : null;
    if (!top || !observeThenPublish) return undefined;
    const write = (name, value) => deferLayoutWrite(name, () => writeStyleVariable(root.style, name, value));
    const stop = observeThenPublish({
      targets: [top, packUpNow],
      publish: () => {
        // A phone's save problem at large text can fill the window: a bar over half of it scrolls away with the page.
        const scrolls = top.dataset.studentFrameTop === 'phone' && top.offsetHeight > window.innerHeight / 2;
        write(STUDENT_TOP_PIN, scrolls ? 'static' : null);
        // The frame is a grid: unpinned, the bar would still lie over the buttons at the foot.
        deferLayoutWrite('sv-top-layer', () => { top.style.zIndex = scrolls ? 'auto' : ''; });
        const height = scrolls ? 0 : top.offsetHeight;
        const line = packUpNow?.offsetHeight || 0;
        write(STUDENT_TOP_HEIGHT, `${height}px`);
        write(STUDENT_STACK_HEIGHT, `${height + line}px`);
      },
    });
    root.dataset.studentFrame = 'drawn';
    return () => {
      stop();
      delete root.dataset.studentFrame;
      write(STUDENT_TOP_HEIGHT, null);
      write(STUDENT_STACK_HEIGHT, null);
      write(STUDENT_TOP_PIN, null);
    };
  }, [drawsTop, packUpNow, observeThenPublish]);

  const oneNotice = drawsTop && view.support.noticeLimit === 1;
  useLayoutEffect(() => {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    if (!root || !oneNotice) return undefined;
    root.dataset.studentNotices = 'one';
    return () => { delete root.dataset.studentNotices; };
  }, [oneNotice]);

  const account = frame?.account || null;
  const live = frame?.live || null;
  const fullScreen = useStudentFullScreen({ studentId: account?.studentId, blocked: !drawsTop });
  const exitTicket = useMemo(
    () => (live && drawsTop ? openExitTicket({ ...live, studentId: account?.studentId }) : null),
    // `requiredFor` and `classContext` are new on every render; what they read (the lessons, the answers) is listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drawsTop, live?.assignments, live?.schedule, live?.tracker, live?.now, live?.classContext?.classId, account?.studentId],
  );

  const [more, setMore] = useState(false);
  const moreOpen = more && Boolean(view?.phone);
  // A sheet left open when the window widens, or when a secure exam starts, does not come back by itself.
  useEffect(() => { if (more && !moreOpen) setMore(false); }, [more, moreOpen]);

  const who = studentFrameAccountFor(account);
  const logOut = drawsTop && account?.onLogout ? () => { fullScreen.leave({ keep: true }); account.onLogout(); } : null;
  useTellFrameAccount({ name: who?.name, onLogout: logOut, logoutRisk: account?.logoutRisk });

  if (!view) return null;
  const { routes } = frame;
  const go = (level) => {
    setMore(false);
    if (view.below && level === view.where.level) { view.below.onUp(); return; }
    if (isStudentFramePlace(level)) routes.navigateStudent?.(level);
    else routes.openStudentOriginLevel?.(level);
  };
  // "Pressing it leaves full screen and goes up" (the design, "Full screen"). The saved choice stays.
  const goUp = (level) => { fullScreen.leave({ keep: true }); go(level); };
  const supportClass = view.support.classNames.join(' ');
  const openLive = live?.open ? (section) => { setMore(false); live.open(section.assignmentId, section.questionIndex); } : null;
  const onPlaceItself = view.where.level === view.place.id && !view.below;
  const places = (variant) => h(StudentFramePlaces, {
    variant, current: view.place.id, counts: view.counts, countBadges: view.support.countBadges, onOpen: go, className: supportClass, pathFor: frame.pathFor,
    onMore: () => setMore((open) => !open), moreOpen, onPlaceItself,
  });
  const section = live ? studentLiveSection({ warmup: live.warmup, exitTicket, activeView: frame.activeView, activeAssignmentId: live.activeAssignmentId, currentQuestionIndex: live.currentQuestionIndex }) : null;

  // The keyboard's order is the design's: the skip link, Up, the breadcrumb, the rest of the top bar, the rail, the screen.
  return h(
    Fragment,
    null,
    frame.skipLink,
    // A pass that must stay on screen on every page has its place here (the design check, section 4). Empty.
    h('div', { className: 'sv-pinned', 'data-student-frame-pinned': '' }),
    h(
      'header',
      { className: supportClass ? `sv-top ${supportClass}` : 'sv-top', 'data-student-frame-top': layout },
      h(StudentUpPlace, question?.up ? { up: question.up, onUp: () => { fullScreen.leave({ keep: true }); question.leave(); } } : { up: view.up, onUp: goUp }),
      view.crumbs.length > 1 && h(StudentFrameBreadcrumb, { crumbs: view.crumbs, onOpen: go }),
      h('div', { className: 'sv-top__grow' }),
      h(StudentLiveChip, { live: section, showTime: view.support.countdownTime, compact: view.phone, onOpen: openLive }),
      view.save && h('span', { className: 'sv-saved', role: 'status', 'data-save-tone': view.save.tone }, view.save.tone === 'saved' ? '✓ Saved' : view.save.text),
      !view.phone && view.support.pointsChip && who && h(StudentFramePoints, { points: who.points }),
      // On a phone full screen is in the question's Tools sheet (slice 5).
      !view.phone && fullScreen.offered && h(StudentFullScreenButton, { on: fullScreen.on, onToggle: fullScreen.toggle }),
      // On a phone the account is in More; its button is on Home, as the pictures draw it.
      who && (!view.phone || view.where.level === LEVEL.HOME) && h(StudentFrameAccount, {
        name: who.name, context: who.context, onLogout: logOut, logoutRisk: account.logoutRisk,
        onOpenSheet: view.phone ? () => setMore(true) : null, sheetOpen: moreOpen,
      }),
    ),
    !view.phone && places('rail'),
    view.phone && places('bar'),
    moreOpen && h(StudentMoreSheet, {
      current: view.place.id, name: who?.name, context: who?.context, save: frame.saveStatus?.text ? frame.saveStatus : null, className: supportClass, pathFor: frame.pathFor, onPlaceItself,
      notes: { [LEVEL.REWARDS]: studentRewardsNote(account?.classPoints, who?.points ?? null, live?.now), [LEVEL.SECURE_EXAMS]: 'Course tests · college & career practice' },
      onOpen: go, onClose: () => setMore(false), onLogout: logOut, logoutRisk: account?.logoutRisk,
    }),
  );
}
