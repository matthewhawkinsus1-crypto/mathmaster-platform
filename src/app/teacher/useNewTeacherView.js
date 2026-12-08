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

// The tabs only the new teacher view draws (src/app/routes/appUrl.js TEACHER_TABS lists them with the
// rest: the address parses in both views, and the workspace, which holds the switch, decides). Named
// here and not beside the routes: an import of the routes from this module split them into a file of
// their own in every student's first load.
export const NEW_VIEW_ONLY_TEACHER_TABS = Object.freeze(['rewards']);

export default function useNewTeacherView(teacherUid, teacherTab = null, setTeacherTab = null) {
  const [on, setOnState] = useState(() => startingNewTeacherView(teacherUid));

  // Another teacher signed in on this device: their own choice.
  useEffect(() => { setOnState(startingNewTeacherView(teacherUid)); }, [teacherUid]);

  useEffect(() => {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    if (!root) return undefined;
    if (on) root.dataset.teacherView = 'new';
    else delete root.dataset.teacherView;
    return () => { delete root.dataset.teacherView; };
  }, [on]);

  const setOn = useCallback((next) => {
    const value = next === true;
    saveNewTeacherView(teacherUid, value);
    setOnState(value);
  }, [teacherUid]);

  // A screen only the new view has (Points & passes), reached with the switch off
  // (a typed address, a bookmark, or the switch turned off while on it): Home,
  // as for any address the classic view has no screen for (finding B).
  useEffect(() => {
    if (!on && setTeacherTab && NEW_VIEW_ONLY_TEACHER_TABS.includes(teacherTab)) setTeacherTab('home');
  }, [on, teacherTab, setTeacherTab]);

  // The new view's error boundary turns it off through this (./NewViewBoundary.js).
  useEffect(() => onLeaveNewTeacherView(() => setOn(false)), [setOn]);

  return { on, setOn };
}
