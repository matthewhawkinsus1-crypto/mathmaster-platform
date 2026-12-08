/*
 * THE EXTENSION'S EMAILS TO FAMILIES THROUGH TEAMS, FROM ANY TEACHER SCREEN.
 *
 * Installs `window.mathmasterTeamsNotices`
 * (platform/teacher/teamsNoticeBridge.js) while a teacher is signed in, the
 * way useTeamsSyncBridge installs window.mathmasterTeamsSync. The MathMaster
 * TEAMS Sync extension claims, starts and reports each email through it.
 *
 * It used to live inside Parent Contact → Failure notices only: a teacher who
 * left that view while TEAMS was sending took the bridge with them, and a
 * send TEAMS had confirmed ("Email was sent!") could not be reported, so it
 * lapsed to "Check TEAMS" with no Parent Contacts (review of #701). Each
 * change the extension makes fires TEAMS_NOTICE_CHANGED_EVENT, which the
 * Failure notices screen listens for while it is open.
 *
 * The bridge loads after the workspace has drawn, so a teacher's first load
 * carries none of it.
 */
import { useEffect } from 'react';
import { districtScreenOn } from '../../platform/district/districtProfile.js';

export default function useTeamsNoticeBridge() {
  useEffect(() => {
    // Only for a district that sends failing-grade notices.
    if (!districtScreenOn('bridge.failureNotices')) return undefined;
    let undo = () => {};
    let closed = false;
    import('../../platform/teacher/teamsNoticeBridge.js').then(({ createTeamsNoticeBridge, installTeamsNoticeBridge, TEAMS_NOTICE_CHANGED_EVENT }) => {
      if (closed) return;
      undo = installTeamsNoticeBridge(createTeamsNoticeBridge({
        onChange: () => window.dispatchEvent(new Event(TEAMS_NOTICE_CHANGED_EVENT)),
      }));
    }).catch(() => {});
    return () => { closed = true; undo(); };
  }, []);
}
