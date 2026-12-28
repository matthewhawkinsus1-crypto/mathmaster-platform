/*
 * The new teacher view's switch, as the workspace holds it
 * (docs/plans/2026-12-07-teacher-view-redesign.md, section 1).
 *
 * `on` starts from what this teacher chose on this device (off until they
 * choose). While it is on, <html data-teacher-view="new"> lets the new
 * frame's stylesheet (components/teacher/next/teacherNext.css) widen the page
 * around it; the classic view's own rules never see the attribute.
 *
 * `?classic=1` in the address starts it off and clears the saved choice
 * (teacherViewPreference.js: the way back when the new view is broken).
 */
import { useCallback, useEffect, useState } from 'react';
import { onLeaveNewTeacherView, saveNewTeacherView, startingNewTeacherView } from '../../platform/teacher/nextView/teacherViewPreference.js';
import { teacherTabOn } from '../../platform/district/districtProfile.js';

// The tabs only the new teacher view draws (src/app/routes/appUrl.js TEACHER_TABS lists them with the
// rest: the address parses in both views, and the workspace, which holds the switch, decides). Named
// here and not beside the routes: an import of the routes from this module split them into a file of
// their own in every student's first load.
export const NEW_VIEW_ONLY_TEACHER_TABS = Object.freeze(['rewards']);

// The page's own mark. Set in the switch itself, before the screens draw again, and not only in the effect
// after they have: a shared screen reads it while drawing (its title, the tool it opens on), and one left
// open through a switch kept the other view's words (audit nine).
const markPage = (on) => {
  const root = typeof document !== 'undefined' ? document.documentElement : null;
  if (!root) return;
  if (on) root.dataset.teacherView = 'new';
  else delete root.dataset.teacherView;
};

export default function useNewTeacherView(teacherUid, teacherTab = null, setTeacherTab = null) {
  const [on, setOnState] = useState(() => startingNewTeacherView(teacherUid));

  // Another teacher signed in on this device: their own choice.
  useEffect(() => {
    const starting = startingNewTeacherView(teacherUid);
    markPage(starting);
    setOnState(starting);
  }, [teacherUid]);

  useEffect(() => {
    markPage(on);
    return () => markPage(false);
  }, [on]);

  const setOn = useCallback((next) => {
    const value = next === true;
    saveNewTeacherView(teacherUid, value);
    markPage(value);
    setOnState(value);
  }, [teacherUid]);

  // The view open inside each tab (platform/teacher/nextView/teacherPlaces.js: a screen with no address
  // of its own, such as one of the TEAMS screens inside Grade Export's tab). Kept for the visit.
  const [views, setViews] = useState({});
  const setView = useCallback((tab, view = null) => {
    setViews((current) => ((current[tab] || null) === (view || null) ? current : { ...current, [tab]: view || null }));
  }, []);
  const viewOf = useCallback((tab) => views[tab] || null, [views]);

  // A screen only the new view has (Points & passes), reached with the switch off
  // (a typed address, a bookmark, or the switch turned off while on it): Home,
  // as for any address the classic view has no screen for (finding B).
  useEffect(() => {
    // The address of a tool this teacher's district does not have: Home too (SCREENS_FOLLOW_DISTRICT, off: folded away).
    if (globalThis.__SCREENS_FOLLOW_DISTRICT__ && setTeacherTab && !teacherTabOn(teacherTab)) setTeacherTab('home');
    if (!on && setTeacherTab && NEW_VIEW_ONLY_TEACHER_TABS.includes(teacherTab)) setTeacherTab('home');
  }, [on, teacherTab, setTeacherTab]);

  // The new view's error boundary turns it off through this (./NewViewBoundary.js).
  useEffect(() => onLeaveNewTeacherView(() => setOn(false)), [setOn]);

  return { on, setOn, viewOf, setView };
}

/*
 * HAND-OFFS LAND ON THE VIEW THEIR TARGET LIVES IN (review of the stack,
 * findings 9, 17, 21 and 27: one class of bug, fixed here once).
 *
 * A tab of the new view can hold several views (the gradebook's tab holds
 * the Class grid; `views` above remembers the one last chosen). A hand-off
 * into a tab ("Open work" from To review, Home, a student's drawer, an
 * assignment's details) is one of App's functions, which sets the tab and
 * its scope and knows nothing of views: after a visit to the Class grid, a
 * student's work opened on the grid.
 *
 * So the workspace calls App's hand-offs only through `handOffsInto`: each
 * first puts the tab on the view named here, then runs. A hand-off added
 * later is added to this table: the workspace's test fails on a hand-off
 * called bare, and on one this table does not name
 * (tests/platform/newTeacherViewGrading.test.mjs).
 *
 *   name: [tab, view]      view null is the tab's own first screen
 */
export const HAND_OFF_VIEWS = Object.freeze({
  // A student's work, or an assignment's results: the gradebook itself, not the Class grid.
  openGradebookFor: Object.freeze(['grades', null]),
  // Grade Export on a class and an assignment (an Action Center row, the gradebook's export button,
  // an assignment's menu): the file list, which is what the scope filters (finding 17: it landed on Sync).
  openGradeExport: Object.freeze(['gradeTransfer', 'files']),
  // A class's or a student's gradebook ("Open grades" on a student's page, "View gradebook" on the class
  // page): the gradebook itself too. Called bare it kept the view last open, so after a visit to the
  // Class grid the teacher landed on the read-only grid (re-review, finding 4).
  handleViewClassGradebook: Object.freeze(['grades', null]),
});

export const handOffsInto = (setView, opens = {}) => Object.fromEntries(Object.entries(opens).map(([name, open]) => (
  [name, (...args) => { setView(...HAND_OFF_VIEWS[name]); return open(...args); }]
)));

/**
 * A tab chosen in the new view's navigation: a move to another tab starts
 * that tab clean (what the classic sidebar does on a click), and so does
 * choosing the screen already shown. A change of VIEW inside the tab already
 * open keeps the tab's scope: "Gradebook" from the Class grid, or "Files
 * (CSV)" from Sync, must not drop the student, assignment or class the
 * teacher was handed (findings 9 and 17).
 */
export const keepsScope = ({ fromTab, fromView = null, toTab, toView = null } = {}) => fromTab === toTab && (fromView || null) !== (toView || null);
