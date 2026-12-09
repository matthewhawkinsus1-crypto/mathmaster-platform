/*
 * THE EXTENSION'S TEAMS SYNC, FROM ANY TEACHER SCREEN.
 *
 * Installs `window.mathmasterTeamsSync`
 * (platform/gradeTransfer/teamsSyncBridge.js) while a teacher is signed in.
 * The MathMaster extension's 30-minute timer lists the linked classes and
 * runs sync steps through this tab, whichever screen it shows. The grades
 * come from the server's 30-minute publish, and Grade Export adds its own
 * "Send now" while it is open (registerGradeTransferTeamsContext).
 *
 * The bridge loads after the workspace has drawn, so a teacher's first load
 * carries none of it.
 */
import { useEffect, useRef } from 'react';
import { districtScreenOn } from '../../platform/district/districtProfile.js';

export default function useTeamsSyncBridge({ user, classes }) {
  const workspace = useRef(null);
  useEffect(() => {
    workspace.current = { classes, teacherEmail: user?.email || '', isRootAdmin: user?.isRootAdmin === true };
  });
  useEffect(() => {
    // Only for a district that sends grades to its gradebook.
    if (!districtScreenOn('bridge.gradebookSync')) return undefined;
    let undo = () => {};
    let closed = false;
    import('../../platform/gradeTransfer/teamsSyncBridge.js').then(({ createTeamsSyncBridge, installTeamsSyncBridge, layeredTeamsSyncContext, workspaceTeamsSyncContext }) => {
      if (closed) return;
      undo = installTeamsSyncBridge(createTeamsSyncBridge({
        getContext: layeredTeamsSyncContext(() => workspaceTeamsSyncContext(workspace.current || {})),
      }));
    }).catch(() => {});
    return () => { closed = true; undo(); };
  }, []);
}
