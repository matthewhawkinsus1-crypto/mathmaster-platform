/*
 * The waiting reads, as a screen of the new view holds them
 * (platform/teacher/nextView/waitingReads.js and waitingModel.js): asked of
 * the server when the screen opens and again on `reload`, with the
 * workspace's live lists laid over the answer.
 *
 * Returns { status, slow, events, contacts, eventsComplete, complete,
 * questions(reported), reload }. `slow`: still loading after
 * WAITING_SLOW_MS, which is said as "Still loading…", never as a failure.
 */
import { useEffect, useMemo, useState } from 'react';
import useWaitedTooLong from './useWaitedTooLong.js';
import { db } from '../../../firebase.js';
import { openTeacherQuestionsQuery } from '../../../platform/supports/askTeacherStore.js';
import { confirmWithServer, readWaiting } from '../../../platform/teacher/nextView/waitingReads.js';
import { confirmedQuestions, waitingSources } from '../../../platform/teacher/nextView/waitingModel.js';

/** One promise, held as { status: 'loading' | 'ready' | 'failed', ...answer }; asked again when `deps` change. */
export function useServerRead(ask, deps) {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    let current = true;
    setState({ status: 'loading' });
    Promise.resolve().then(ask).then(
      (answer) => { if (current) setState({ status: 'ready', ...answer }); },
      (error) => { if (current) setState({ status: 'failed', error }); },
    );
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

export default function useWaitingRead({ teacherEmail = '', liveEvents = [], liveContacts = [], withQuestions = false } = {}) {
  const [asked, setAsked] = useState(0);
  const read = useServerRead(() => readWaiting({ db, teacherEmail }), [teacherEmail, asked]);
  // The server's own count of the questions students left, asked once: the panel's live list may answer from the cache first.
  const confirmed = useServerRead(
    async () => {
      if (!withQuestions) return {};
      // No teacher e-mail: the panel never asks, so there is nothing to wait for. Said as unread, at once.
      if (!teacherEmail) throw new Error('Questions need a signed-in teacher.');
      return { count: await confirmWithServer(openTeacherQuestionsQuery(db, { teacherEmail })) };
    },
    [teacherEmail, asked, withQuestions],
  );
  const slow = useWaitedTooLong(read.status);
  const questionsSlow = useWaitedTooLong(confirmed.status);
  return useMemo(() => ({
    ...waitingSources({ read, liveEvents, liveContacts }),
    slow,
    questionsSlow,
    questions: (reported) => confirmedQuestions(reported, confirmed),
    reload: () => setAsked((value) => value + 1),
  }), [read, confirmed, liveEvents, liveContacts, slow, questionsSlow]);
}
