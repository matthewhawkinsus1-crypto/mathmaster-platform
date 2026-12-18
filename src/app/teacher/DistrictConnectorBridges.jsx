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
// Draws nothing but the restroom pass's strip, and that only once the pass may ask and is on (below).

import React, { useEffect, useState } from 'react';
import useTeamsAttendanceBridge from './useTeamsAttendanceBridge.js';
import useTeamsNoticeBridge from './useTeamsNoticeBridge.js';
import useTeamsSyncBridge from './useTeamsSyncBridge.js';

/*
 * THE RESTROOM PASS'S STARTER FOR A TEACHER (docs/plans/2026-12-16-restroom-pass-district-design.md, 6.4 and 11;
 * build step 4). This file is already its own chunk, mounted on every teacher screen in both views a moment after the
 * workspace first draws, so the pass starts here and adds nothing to the first load. With RESTROOM_PASS_TEACHER_MAY_ASK false
 * (as shipped) it asks nothing and fetches nothing: no call, no import(). With it true, it asks the server once
 * (restroomPassStart.js startRestroomPassForTeacher) and draws the strip only for classes the answer names as on.
 * The student's starter (src/components/student/WorkAtAGlance.jsx) holds RESTROOM_PASS_MAY_ASK; this is the teacher's
 * copy, under its own name (the switch ledger lists each constant once), and restroomPassStep4.test.mjs holds the two
 * equal: both turn true in the same release (design N14).
 */
const RESTROOM_PASS_TEACHER_MAY_ASK = false;

function RestroomPassTeacherStarter({ classes, students }) {
  const [started, setStarted] = useState(null);
  // The teacher's own classes, for R-CLOSE's one read each (a student still out where the server answers nothing).
  const classIds = (classes || []).map((classRecord) => classRecord?.classId || classRecord?.id).filter(Boolean).sort().join(',');
  useEffect(() => {
    let live = true;
    if (RESTROOM_PASS_TEACHER_MAY_ASK) {
      import('../../platform/restroomPass/restroomPassStart.js')
        .then(({ startRestroomPassForTeacher }) => startRestroomPassForTeacher({ classIds: classIds ? classIds.split(',') : [] }))
        .then((found) => { if (live && found) setStarted(found); })
        .catch(() => {});
    }
    return () => { live = false; };
  }, [classIds]);
  if (!started) return null;
  const { Strip, client, answer, closingClasses, district } = started;
  return <Strip client={client} answer={answer} district={district} closingClasses={closingClasses || []} classes={classes || []} students={students || []} />;
}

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
  return <RestroomPassTeacherStarter classes={classes} students={students} />;
}
