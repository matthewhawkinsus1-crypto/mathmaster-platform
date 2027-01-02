// The new student view's Grades (slice 2b) on one student's week, built by the REAL Grade Center and "ways to raise"
// models over studentTodayScreens.mjs's lessons, plus two whose grade the teacher holds, and the TEAMS contract's
// synthetic answer. Shared by newStudentViewGrades.test.mjs and the browser check (tests/browser/newStudentViewGrades.mjs).
import { buildStudentGradeCenter } from '../../../src/platform/student/studentGradeCenterModel.js';
import { normalizeMyTeamsGrades } from '../../../src/platform/student/myTeamsGrades.js';
import { buildWaysToRaise } from '../../../src/platform/student/waysToRaiseModel.js';
import { buildMyTeamsGradesFixture } from './myTeamsGrades.mjs';
import { ASSIGNMENTS, CLASS_ID, NOW, STUDENT_ID, TRACKER, inHours } from './studentTodayScreens.mjs';

export { NOW, STUDENT_ID };
const correct = { status: 'correct', attemptCount: 1, totalAttempts: 1 };
const partly = { status: 'expired', attemptCount: 3, totalAttempts: 3, bestPartialCredit: 73 };
const question = (prompt, role) => ({ type: 'algebra', prompt, equationLatex: 'x=1', activityRole: role });
// Its Warm-Up marked itself; the teacher holds the feedback, so none of it is shown.
const HELD = {
  schemaVersion: 5, id: 'held', title: 'Function Notation Quiz', assignedClassIds: [CLASS_ID], dueAt: inHours(-30), lateDueAt: inHours(24 * 5),
  sections: [
    { id: 'warmup', role: 'warmup', questions: [question('W1', 'warmup')] },
    { id: 'classwork', role: 'classwork', questions: [question('C1', 'classwork')] },
  ],
};

const CLOSED_TOO = {
  schemaVersion: 5, id: 'closed-too', title: 'Scatter Plots', assignedClassIds: [CLASS_ID], dueAt: inHours(-24 * 18), lateDueAt: inHours(-24 * 12),
  sections: [{ id: 'classwork', role: 'classwork', questions: [question('C1', 'classwork')] }],
};
// One closed lesson reopened by a pass and more that one could reopen; the student holds two.
export const latePassSource = ({ count = 2, open = true, policy = null, onFinish = null } = {}) => ({
  assignments: [...ASSIGNMENTS, HELD, CLOSED_TOO],
  loadUses: async () => (open ? [{ assignmentId: open === true ? 'closed-too' : open, status: 'redeemed', windowEndsAt: new Date(Date.now() + 17.5 * 3600e3).toISOString() }] : []),
  loadPolicy: async () => policy,
  onFinish,
  passes: { count, nextExpiry: count ? new Date(Date.now() + 8 * 24 * 3600e3).toISOString() : null },
  student: { id: STUDENT_ID, classId: CLASS_ID, classPeriod: 'Period 1' },
});

/** `missed`: with one more lesson, closed and never answered ("Scatter Plots", closed-too). */
export const buildNewStudentGrades = ({ hidden = null, missed = false } = {}) => {
  const assignments = [...ASSIGNMENTS, HELD, ...(missed ? [CLOSED_TOO] : [])];
  const gradeCenter = buildStudentGradeCenter({
    assignments, classId: CLASS_ID, classPeriod: 'Period 1', studentId: STUDENT_ID, nowValue: NOW, courseLabel: 'Algebra I',
    tracker: { ...TRACKER, held: { 0: correct, 1: partly } },
    providers: { assignmentHasHeldTeacherFeedback: (assignment) => assignment.id === 'held' },
  });
  const recoveryOpportunities = [{
    key: 'recovery|dol', assignmentId: 'recovery', assignmentTitle: 'Graphing Lines', section: 'dol', label: 'Exit ticket Recovery', phase: 'unlocked', state: 'unlocked',
    headline: 'Exit ticket Recovery unlocked', detail: 'You unlocked a second try at the exit ticket. Start it when you are ready — it can only raise your score.',
    endsAtLabel: 'Tue, Nov 3, 10:00 AM', showMastery: false, actionLabel: 'Start Exit ticket Recovery',
  }];
  const waysToRaise = buildWaysToRaise({
    gradeCenter, nowValue: NOW, practicePassEligibleAssignmentIds: ['actionable'],
    recoverySummariesByAssignment: { recovery: [{ section: 'dol', state: 'unlocked', label: 'Exit ticket Recovery', endsAtMs: null }] },
  });
  return { gradeCenter, recoveryOpportunities, waysToRaise, studentId: STUDENT_ID, teamsGrades: { status: 'ready', grades: normalizeMyTeamsGrades(buildMyTeamsGradesFixture()), reason: null }, hidden };
};
