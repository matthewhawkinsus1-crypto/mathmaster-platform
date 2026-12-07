/*
 * The new teacher view's switch, as the workspace holds it
 * (docs/plans/2026-12-07-teacher-view-redesign.md, section 1).
 *
 * `on` starts from what this teacher chose on this device (off until they
 * choose). While it is on, <html data-teacher-view="new"> lets the new
 * frame's stylesheet (components/teacher/next/teacherNext.css) widen the page
 * around it; the classic view's own rules never see the attribute.
 */
import { useCallback, useEffect, useState } from 'react';
import { readNewTeacherView, saveNewTeacherView } from '../../platform/teacher/nextView/teacherViewPreference.js';

export default function useNewTeacherView(teacherUid) {
  const [on, setOnState] = useState(() => readNewTeacherView(teacherUid));

  // Another teacher signed in on this device: their own choice.
  useEffect(() => { setOnState(readNewTeacherView(teacherUid)); }, [teacherUid]);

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

  return { on, setOn };
}
