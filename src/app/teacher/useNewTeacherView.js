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
import { NEW_VIEW_ONLY_TEACHER_TABS } from '../routes/appUrl.js';
import { registerLeaveNewView } from './NewViewBoundary.js';
import { saveNewTeacherView, startingNewTeacherView } from '../../platform/teacher/nextView/teacherViewPreference.js';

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
    if (!on && setTeacherTab && NEW_VIEW_ONLY_TEACHER_TABS.includes(teacherTab)) setTeacherTab('home');
  }, [on, teacherTab, setTeacherTab]);

  // The new view's error boundary turns it off through this (./NewViewBoundary.js).
  useEffect(() => registerLeaveNewView(() => setOn(false)), [setOn]);

  return { on, setOn, viewOf, setView };
}

// A class is a test class when its name says so (platform/teacher/nextView/
// teacherPlaces.js isTestClass holds the same words; that module is the new
// view's own and is not loaded while the switch is off).
const TEST_CLASS_NAME = /\b(qa|test|demo|sandbox)\b/i;
const periodNumber = (entry) => {
  const match = /(\d+)/.exec(String(entry?.period || ''));
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
};
/** The class a one-class screen opens on when none is chosen: the first real class by period; a test class only when there is no other. */
export const firstRealClassContext = (classes = []) => {
  const active = (Array.isArray(classes) ? classes : []).filter((entry) => entry?.classId && entry.status !== 'archived');
  const byPeriod = (a, b) => periodNumber(a) - periodNumber(b) || String(a.name || '').localeCompare(String(b.name || ''), undefined, { numeric: true });
  const first = active.filter((entry) => !TEST_CLASS_NAME.test(String(entry.name || ''))).sort(byPeriod)[0] || active.slice().sort(byPeriod)[0] || null;
  return first ? { classId: first.classId, classPeriod: first.period || null } : null;
};
