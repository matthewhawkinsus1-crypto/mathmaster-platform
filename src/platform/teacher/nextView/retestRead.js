/*
 * THE RETEST AND RECOVERY FOLLOW-UPS, READ FOR HOME (re-review, finding 2).
 *
 * To review lists them (the Action Center's own rows); Home's Grading card
 * did not know of them and said "Nothing waiting". The workspace reads them
 * only on the Action Center's address (useTeacherActionCenterData.js), so
 * Home asks the same question itself: for each Test Cycle assignment, the
 * teacher's records (the callable the Action Center calls), projected by the
 * Action Center's own function. What counts as a follow-up is then
 * toReviewModel.js retestFollowUps, the rule To review lists them with.
 *
 * `list` and `project` are the callable and the projection (a test passes its
 * own); left out, they are fetched here, with Home, in no first load.
 */
import { isTestCycleAssignment } from '../../assessment/testCycle.js';

export const readRetestRecoveryActions = async ({ assignments = [], list = null, project = null } = {}) => {
  const cycles = (Array.isArray(assignments) ? assignments : []).filter(isTestCycleAssignment);
  if (!cycles.length) return [];
  const listRecords = list || (await import('../../../services/testCycleService.js')).listTeacherTestCycleRecords;
  const projectActions = project || (await import('../testCycleActionProjection.js')).projectTestCycleTeacherActions;
  const groups = await Promise.all(cycles.map(async (assignment) => {
    const response = await listRecords({ assignmentId: assignment.id });
    return projectActions({ records: response?.rows || [], assignment });
  }));
  return groups.flat();
};
