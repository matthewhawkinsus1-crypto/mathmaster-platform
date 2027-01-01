import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';

/*
 * HOME'S LATER PARTS (studentNextHomeLater.js), and what Home reads through
 * them. Kept once fetched, so coming back to Home draws them at once. When
 * they cannot be fetched Home is whole without them: it shows what it shows
 * when TEAMS does not answer and no Late Pass is open.
 */
const NONE = Object.freeze([]);
const nothing = () => {};
let here = null;

/** `run` once the browser has painted and is idle. Returns how to call it off. */
const afterPaint = (run) => {
  if (typeof window.requestAnimationFrame !== 'function' || typeof window.requestIdleCallback !== 'function') {
    const timer = setTimeout(run, 200);
    return () => clearTimeout(timer);
  }
  let idle = null;
  // The frame first: an idle callback asked for before it could run before Home is on the screen.
  const frame = window.requestAnimationFrame(() => { idle = window.requestIdleCallback(run, { timeout: 2000 }); });
  return () => { window.cancelAnimationFrame(frame); if (idle !== null) window.cancelIdleCallback(idle); };
};

const useLater = () => {
  const [later, setLater] = useState(here);
  useEffect(() => {
    if (later) return undefined;
    let live = true;
    import('./studentNextHomeLater.js').then((module) => { here = module; if (live) setLater(module); }, nothing);
    return () => { live = false; };
  }, [later]);
  return later;
};

/** TEAMS's grades for this student: asked for once per page, and shared with Grades (useMyTeamsGrades.js). */
const useTeams = (later, studentId) => {
  // Named and returned plainly, so listenerLifecycleGuard.test.mjs can follow the release to React.
  const subscribeTeams = (listener) => {
    if (!later) return nothing;
    return later.subscribeMyTeamsGrades(listener);
  };
  const subscribe = useCallback(subscribeTeams, [later]);
  const read = () => (studentId && later?.myTeamsGradesState(studentId).grades) || null;
  useEffect(() => { if (later && studentId) later.requestMyTeamsGrades(studentId); }, [later, studentId]);
  return useSyncExternalStore(subscribe, read, read);
};

/**
 * The Late Passes this student has open now. Home offers no pass, so it reads
 * their own uses alone (the read My Rewards makes), once, after it has
 * painted. A read that fails leaves none.
 */
const useLatePassWindows = (later, next, nowValue) => {
  const student = next?.student || null;
  const latePass = next?.latePass || null;
  const owner = latePass && student?.id ? `${student.id}|${student.classId || ''}` : null;
  const [read, setRead] = useState({ owner: null, uses: NONE });
  useEffect(() => {
    if (!owner) return undefined;
    let live = true;
    const callOff = afterPaint(() => {
      latePass.loadUses?.().then((uses) => { if (live) setRead({ owner, uses: Array.isArray(uses) ? uses : NONE }); }, nothing);
    });
    return () => { live = false; callOff(); };
    // App builds `latePass` afresh on each render: only another student is a reason to read again.
  }, [owner]);
  // The next student on a shared Chromebook never sees the last one's.
  const uses = read.owner === owner ? read.uses : NONE;
  const assignments = latePass?.assignments || NONE;
  return useMemo(() => (later && uses.length ? later.openLatePassWindows({ uses, assignments, nowValue }) : NONE), [later, uses, assignments, nowValue]);
};

export default function useStudentNextHomeLater({ next = null, studentId = null, nowValue }) {
  const later = useLater();
  return { later, teams: useTeams(later, studentId), windows: useLatePassWindows(later, next, nowValue) };
}
