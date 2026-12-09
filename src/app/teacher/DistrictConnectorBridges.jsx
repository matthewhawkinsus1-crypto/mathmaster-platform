// THE DISTRICT GRADEBOOK CONNECTOR'S BRIDGES TO THE BROWSER EXTENSION.
//
// The MathMaster extension reports TEAMS attendance, runs the TEAMS sync and
// sends TEAMS emails through this tab on any teacher screen. Each bridge asks
// its own district switch before it installs anything (districtScreenOn), so
// a district with no such connector installs none.
//
// Its own chunk (src/app/lazyScreens.js), mounted by TeacherWorkspace on
// every screen: connector code is not core, and a teacher's first load has no
// room for it (scripts/check-first-load-budget.mjs). The bridges install a
// moment after the workspace first draws instead of with it; the extension
// waits for a bridge to appear, as it does while the teacher signs in.
//
// Draws nothing.

import useTeamsAttendanceBridge from './useTeamsAttendanceBridge.js';
import useTeamsNoticeBridge from './useTeamsNoticeBridge.js';
import useTeamsSyncBridge from './useTeamsSyncBridge.js';

export default function DistrictConnectorBridges({ user, classes, students, recordAttendance }) {
  // TEAMS attendance, mirrored by the MathMaster extension on any screen,
  // through the one attendance handler.
  useTeamsAttendanceBridge({ user, classes, students, recordAttendance });
  // The MathMaster extension's TEAMS sync, through this tab on any screen.
  useTeamsSyncBridge({ user, classes });
  // Emails to families through TEAMS (Parent Contact → Failure notices): the
  // extension reports through this tab on any screen, so a send TEAMS
  // confirmed is recorded even after the teacher leaves Parent Contact.
  useTeamsNoticeBridge();
  return null;
}
