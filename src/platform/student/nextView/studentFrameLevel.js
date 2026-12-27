/*
 * WHERE THE STUDENT IS, FOR THE NEW STUDENT VIEW'S FRAME (the build's slice 1b).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 * Pure. App holds where the student is as screen state, not as a level:
 * `activeView` ('dashboard', 'assignmentResult', 'assignment'), the dashboard's
 * mode, the result's route and the Test Cycle card's origin. This turns that
 * state into today's navigation level and the origin the level was opened
 * from (navigationModel.js), so the frame's places, Up place and breadcrumb
 * read today's model and nothing new.
 *
 * `ownsItsExit`: the screen draws its own way out today, which also does its
 * own work on the way (the assignment saves and leaves its work view; a Test
 * Cycle card and Live Challenge have their own Exit). In slice 1b the frame's
 * Up place only names the place there, and today's control stays. The frame
 * takes those over in slices 5 and 6, which hide the screen's own control in
 * the frame (the design check, section 8).
 */
import { LEVEL, normalizeOrigin } from '../navigationModel.js';

const DASHBOARD_LEVEL = Object.freeze({
  assignments: LEVEL.HOME,
  assignmentsCenter: LEVEL.ASSIGNMENTS,
  grades: LEVEL.GRADES,
  rewards: LEVEL.REWARDS,
  mathPath: LEVEL.MATH_PATH,
  secureExams: LEVEL.SECURE_EXAMS,
  liveChallenge: LEVEL.LIVE_CHALLENGE,
  testCycle: LEVEL.TEST_CYCLE,
});

const OWNS_ITS_EXIT = new Set([LEVEL.ASSIGNMENT, LEVEL.TEST_CYCLE, LEVEL.LIVE_CHALLENGE]);

export const studentFrameLevelFor = ({ activeView = 'dashboard', dashboardMode = 'assignments', resultRoute = null, testCycleOrigin = null } = {}) => {
  let level = LEVEL.HOME;
  let origin = null;
  if (activeView === 'assignmentResult' && resultRoute) {
    level = LEVEL.ASSIGNMENT_RESULT;
    origin = normalizeOrigin(level, resultRoute.origin);
  } else if (activeView === 'assignment') {
    level = LEVEL.ASSIGNMENT;
  } else if (activeView === 'dashboard') {
    level = DASHBOARD_LEVEL[dashboardMode] || LEVEL.HOME;
    if (level === LEVEL.TEST_CYCLE) origin = normalizeOrigin(level, testCycleOrigin);
  }
  return Object.freeze({ level, origin, ownsItsExit: OWNS_ITS_EXIT.has(level) });
};
