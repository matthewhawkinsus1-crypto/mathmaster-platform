/*
 * The Retest and Recovery follow-ups, for Home's Grading card: read when Home
 * opens (platform/teacher/nextView/retestRead.js) and counted by the rule To
 * review lists them with (toReviewModel.js retestFollowUps).
 * Returns { status: 'loading' | 'ready' | 'failed', count, slow, reload }.
 */
import { useMemo, useState } from 'react';
import { readRetestRecoveryActions } from '../../../platform/teacher/nextView/retestRead.js';
import { retestFollowUps } from '../../../platform/teacher/nextView/toReviewModel.js';
import { useServerRead } from './useWaitingRead.js';
import useWaitedTooLong from './useWaitedTooLong.js';

export default function useRetestFollowUps({ assignments = [], students = [], classes = [], teacherEmail = '' } = {}) {
  // Asked again only when the set of Test Cycles changes, not on every change to an assignment.
  const cycleKey = useMemo(() => assignments.filter((assignment) => assignment?.id).map((assignment) => assignment.id).sort().join('|'), [assignments]);
  const [asked, setAsked] = useState(0);
  const read = useServerRead(async () => ({ actions: await readRetestRecoveryActions({ assignments }) }), [cycleKey, teacherEmail, asked]);
  const slow = useWaitedTooLong(read.status);
  return useMemo(() => ({
    status: read.status,
    slow,
    reload: () => setAsked((value) => value + 1),
    count: read.status === 'ready' ? retestFollowUps({ retestRecoveryActions: read.actions, students, classes }).length : null,
  }), [read, slow, students, classes]);
}
