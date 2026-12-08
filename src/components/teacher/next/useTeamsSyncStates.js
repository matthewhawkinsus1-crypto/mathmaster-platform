/*
 * EACH CLASS'S TEAMS SYNC STATE, FOR HOME'S CARD (review of the stack,
 * findings 14 and 15).
 *
 * Every mount of Home asked the server for all the teacher's classes at
 * once, once, and never again: a card read at 8 am still said "in sync" at
 * 3 pm. Now:
 *
 *   - the answers are the visit's kept ones (platform/gradeTransfer/
 *     teamsVisitReads.js: a minute, shared with the TEAMS place, dropped by
 *     any write), so coming back to Home inside the minute asks nothing;
 *   - they are asked again when the teacher comes back to the page (the
 *     window's focus, the tab made visible) and every REFRESH_MS while the
 *     page is visible. Nothing is asked while the page is hidden;
 *   - while a refresh is on its way the card keeps what it said: it does not
 *     go back to "Checking…".
 *
 * Returns `{ status, results }` for teamsHomeModel.js teamsHomeSummary:
 * 'none' with no class to ask about, 'loading' until the first answers.
 */
import { useEffect, useState } from 'react';
import { getTeamsSyncStateForVisit } from '../../../platform/gradeTransfer/teamsVisitReads.js';

export const TEAMS_HOME_REFRESH_MS = 5 * 60_000;

export const readTeamsSyncStates = (classIds, read = getTeamsSyncStateForVisit) => Promise.all(
  // Each answer names its class: Home's card opens TEAMS on the class that needs the teacher (re-review, finding 14).
  classIds.map((classId) => read({ classId }).then((state) => ({ ok: true, state, classId }), () => ({ ok: false, classId }))),
);

export default function useTeamsSyncStates(classIds = []) {
  const key = classIds.join('|');
  const [answer, setAnswer] = useState({ key: null, results: [] });
  useEffect(() => {
    if (!key) return undefined;
    let live = true;
    const ids = key.split('|');
    const ask = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      readTeamsSyncStates(ids).then((results) => { if (live) setAnswer({ key, results }); });
    };
    ask();
    const timer = setInterval(ask, TEAMS_HOME_REFRESH_MS);
    window.addEventListener('focus', ask);
    document.addEventListener('visibilitychange', ask);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener('focus', ask);
      document.removeEventListener('visibilitychange', ask);
    };
  }, [key]);
  if (!key) return { status: 'none', results: [] };
  return answer.key === key ? { status: 'ready', results: answer.results } : { status: 'loading', results: [] };
}
