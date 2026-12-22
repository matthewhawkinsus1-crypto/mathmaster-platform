import React from 'react';
import ToolShell, { TaskCard } from '../shared/ToolShell';
import useReportToolWork from '../shared/useReportToolWork.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import { planeSpaceGrader } from '../../../functions/shared/serverGrading/tools/planeSpace.mjs';

/*
 * PLANE SPACE (docs/plans/2026-12-22-tools-reimagined.md, concept 1).
 *
 * Mounted only in a build with the PLANE_SPACE switch on. This first piece is
 * the tool's place in the platform: it reports no work yet and asks its shared
 * grader, which answers "not built" for both modes, so nothing can be marked
 * until "Build it" and "Turn the planes" land.
 */
export default function PlaneSpace({ questionData = {} }) {
  useReportToolWork(null, { enabled: false });
  const answer = gradeToolCheck(planeSpaceGrader(), questionData, {});
  return (
    <ToolShell title="Plane Space" subtitle="Three planes, and how they meet." badge="Algebra II · Systems in three variables">
      <TaskCard question={questionData} task="Plane Space is being built." steps={[]} />
      <p role="status" data-plane-space-state={answer.reason || 'ready'}>This activity is not ready yet. Nothing here is marked.</p>
    </ToolShell>
  );
}
