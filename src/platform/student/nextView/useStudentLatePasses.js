/*
 * THE STUDENT'S LATE PASSES, FOR THE NEW VIEW'S GRADES (docs/plans/
 * 2026-12-14-student-view-design.md, screen 09; the build's 2c).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 * What My Rewards reads (StudentRewardsCenter.jsx), read the same way: the
 * student's own uses once when Grades opens and again after one is used or
 * ended, and the class's saved settings with them. What is open and what a
 * pass could reopen are latePassCandidates.js's answers, the class's own
 * number of uses per assignment included. Nothing is decided here: the server
 * checks each use (checkLatePassUse), and only "Use my Late Pass" spends one.
 *
 * `source` is App's: { assignments, loadUses, loadPolicy, onFinish, passes,
 * student }. null (a teacher's preview, or App did not hand it): no Late
 * Passes tab and no chip.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { latePassCandidates, openLatePassWindows } from '../../rewards/latePassCandidates.js';
import { rosterMembershipOf } from '../rosterMembership.js';

const MINUTE = 60_000;

export const latePassView = ({ source, uses = [], policy = null, nowValue }) => {
  if (!source) return null;
  const held = Math.max(0, Number(source.passes?.count) || 0);
  const windows = openLatePassWindows({ uses, assignments: source.assignments || [], nowValue });
  // As My Rewards: nothing about a pass to a student who has none and has nothing open on one.
  if (held === 0 && windows.length === 0) return null;
  return {
    held,
    nextExpiry: source.passes?.nextExpiry || null,
    windows,
    candidates: held > 0 ? latePassCandidates({
      assignments: source.assignments || [], ...rosterMembershipOf(source.student), studentId: source.student?.id, nowValue, uses, policy,
    }) : [],
    onFinish: source.onFinish || null,
  };
};

export default function useStudentLatePasses(source) {
  const studentId = source?.student?.id || null;
  const classId = source?.student?.classId || null;
  const [read, setRead] = useState({ uses: [], policy: null, of: null });
  // App builds `source` afresh each render: its loaders are held, so a render never asks again.
  const latest = useRef(source);
  latest.current = source;
  const of = studentId ? `${studentId} ${classId}` : null;
  const reload = useCallback(() => {
    if (!of) return;
    const mine = (next) => setRead((was) => ({ ...(was.of === of ? was : { uses: [], policy: null }), ...next, of }));
    // A read that fails leaves what is known: the confirm step asks the server whatever this list says.
    latest.current?.loadUses?.().then((uses) => mine({ uses: Array.isArray(uses) ? uses : [] }), () => {});
    latest.current?.loadPolicy?.().then((policy) => mine({ policy: policy || null }), () => {});
  }, [of]);
  useEffect(() => { reload(); }, [reload]);
  const minute = Math.floor(Date.now() / MINUTE) * MINUTE;
  const uses = read.of === of ? read.uses : null;
  const policy = read.of === of ? read.policy : null;
  const view = useMemo(
    () => latePassView({ source: latest.current, uses: uses || [], policy, nowValue: minute }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [of, source?.assignments, source?.passes?.count, source?.passes?.nextExpiry, uses, policy, minute],
  );
  return [view, reload];
}
