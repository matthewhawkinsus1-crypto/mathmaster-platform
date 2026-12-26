import { useEffect, useState } from 'react';

const NONE = Object.freeze({});
const watchWhenLoaded = (studentId, onCounts) => {
  let stop = null;
  let stopped = false;
  Promise.all([import('../../firebase.js'), import('./myLateAnswersStore.js')])
    .then(([{ db }, { watchMyLateAnswers }]) => { if (!stopped) stop = watchMyLateAnswers(db, studentId, onCounts); })
    .catch((error) => console.warn('The answers waiting for your teacher could not be loaded.', error?.message || error));
  return () => { stopped = true; stop?.(); };
};

/**
 * How many of the signed-in student's answers wait for their teacher, by
 * assignment id, while the screen is open. Until it answers, or if it cannot,
 * the screen reads as it always has.
 */
export default function useMyLateAnswers(studentId, watch = watchWhenLoaded) {
  const owner = String(studentId || '').trim();
  const [loaded, setLoaded] = useState(null);
  useEffect(() => (owner ? watch(owner, (counts) => setLoaded({ owner, counts })) : undefined), [owner, watch]);
  // By owner, so the next student on a shared Chromebook never sees the last one's.
  return loaded?.owner === owner ? loaded.counts : NONE;
}
