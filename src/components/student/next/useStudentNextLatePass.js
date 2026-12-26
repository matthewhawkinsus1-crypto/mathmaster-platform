import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { latePassCandidates, openLatePassWindows } from '../../../platform/rewards/latePassCandidates.js';
import { rosterMembershipOf } from '../../../platform/student/rosterMembership.js';

/*
 * THE LATE PASS, FOR THE NEW VIEW'S ASSIGNMENTS AND ASSIGNMENT PAGE (the
 * student view build, slice 3).
 *
 * The same two reads My Rewards makes when it opens (StudentRewardsCenter.jsx):
 * the student's own uses in their class, and whether the class allows a second
 * use. Read once when the screen opens and again after a use, never on a
 * render. A read that fails leaves the list as it is with none: the confirm
 * step asks the server before anything is spent.
 *
 * `next` is what App hands the new screens: { latePass, rewardWallet, student }.
 */
const NONE = Object.freeze([]);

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

// `home`: Home shows an open window and offers no pass, so it reads the uses alone, and only after it has painted.
export default function useStudentNextLatePass(next, nowValue, { home = false } = {}) {
  const latePass = next?.latePass || null;
  const student = next?.student || null;
  const [read, setRead] = useState({ owner: null, uses: NONE, policy: null });
  // App builds `latePass` afresh on each render, so the loaders are held in a ref.
  const latest = useRef(latePass);
  latest.current = latePass;
  const owner = latePass && student?.id ? `${student.id}|${student.classId || ''}` : null;
  const live = useRef(owner);
  live.current = owner;

  const refresh = useCallback(() => {
    if (!owner) return;
    const keep = (change) => { if (live.current === owner) setRead((held) => ({ ...(held.owner === owner ? held : { uses: NONE, policy: null }), owner, ...change })); };
    latest.current?.loadUses?.().then((uses) => keep({ uses: Array.isArray(uses) ? uses : NONE }), () => {});
    if (!home) latest.current?.loadPolicy?.().then((policy) => keep({ policy: policy || null }), () => {});
  }, [owner, home]);
  useEffect(() => {
    live.current = owner;
    const callOff = home ? afterPaint(refresh) : (refresh(), null);
    return () => { live.current = null; callOff?.(); };
  }, [owner, home, refresh]);

  // The next student on a shared Chromebook never sees the last one's.
  const mine = read.owner === owner ? read : null;
  const uses = mine?.uses || NONE;
  const policy = mine?.policy || null;
  const assignments = latePass?.assignments || NONE;
  const candidates = useMemo(() => (owner ? latePassCandidates({
    assignments, ...rosterMembershipOf(student), nowValue, studentId: student.id, uses, policy,
  }) : NONE), [owner, assignments, student, nowValue, uses, policy]);
  const windows = useMemo(() => (owner ? openLatePassWindows({ uses, assignments, nowValue }) : NONE), [owner, uses, assignments, nowValue]);
  return { candidates, windows, passesHeld: Number(next?.rewardWallet?.latePasses?.count) || 0, refresh, onCheck: latePass?.onCheck || null, onUse: latePass?.onUse || null };
}
