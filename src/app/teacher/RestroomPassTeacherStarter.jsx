import React, { useEffect, useState } from 'react';

/*
 * THE RESTROOM PASS'S STARTER FOR A TEACHER (docs/plans/2026-12-16-restroom-pass-district-design.md, 6.4 and 11;
 * build step 4). Drawn by ./DistrictConnectorBridges.jsx, which is already its own chunk, mounted on every teacher
 * screen in both views a moment after the workspace first draws, so the pass starts here and adds nothing to the
 * first load. With RESTROOM_PASS_TEACHER_MAY_ASK false (as shipped) it asks nothing and fetches nothing: no call, no import(). With it true, it asks the server once
 * (restroomPassStart.js startRestroomPassForTeacher) and draws the strip only for classes the answer names as on.
 * The student's starter (src/components/student/WorkAtAGlance.jsx) holds RESTROOM_PASS_MAY_ASK; this is the teacher's
 * copy, under its own name (the switch ledger lists each constant once), and restroomPassStep4.test.mjs holds the two
 * equal: both turn true in the same release (design N14).
 */
const RESTROOM_PASS_TEACHER_MAY_ASK = false;

export default function RestroomPassTeacherStarter({ classes, students }) {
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

