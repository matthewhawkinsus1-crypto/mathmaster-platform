/*
 * THE TIMED SECTION THAT IS OPEN NOW, FOR THE NEW STUDENT VIEW'S LIVE CHIP
 * (docs/plans/2026-12-14-student-view-design.md: "Top bar live chip"; the
 * build's slice 1c).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 * Pure. The Warm-Up is the one today's banner shows (studentActiveWarmup,
 * studentShellViews.jsx), handed over as it is. The exit ticket is found by
 * the same rules: for this student, not excused, open to them, inside its
 * window (getDOLState, the student's own extra time included), and with a
 * question of theirs left to finish. When both are open, the one that closes first.
 */
import { assignmentIsForStudent, getAssignmentLifecycle, getDOLState } from '../../../assignmentLifecycle.js';
import { EXIT_TICKET } from '../studentWords.js';

const endOf = (value) => {
  const at = value instanceof Date ? value.getTime() : new Date(value ?? NaN).getTime();
  return Number.isFinite(at) ? at : Infinity;
};

const FINISHED = ['correct', 'expired'];

/**
 * The open exit ticket with work left in it, the first to close; or null.
 *
 * `recordView` (questionRecordView.js) and `isExcused` (studentGradeCenterModel.js's
 * assignmentIsExcusedForStudent) are handed over by the shell (frame.live):
 * imported here, the build split files every student's first load already has,
 * and the first load grew.
 */
export const openExitTicket = ({ assignments = [], classContext = {}, studentId = null, schedule = null, tracker = null, now = Date.now(), requiredFor = null, recordView, isExcused } = {}) => (
  (assignments || [])
    .filter((assignment) => assignmentIsForStudent(assignment, classContext))
    .map((assignment) => ({ assignment, state: getDOLState({ assignment, schedule, ...classContext, nowValue: now }) }))
    .filter(({ assignment, state }) => state.status === 'active'
      && !isExcused(assignment, studentId)
      && getAssignmentLifecycle(assignment, now, { studentId }).isOpen)
    .map(({ assignment, state }) => {
      const omitted = new Set(requiredFor?.(assignment)?.omitted || []);
      return { assignment, state, questionIndices: state.questionIndices.filter((index) => !omitted.has(index)) };
    })
    .filter(({ assignment, questionIndices }) => questionIndices.some((index) => !FINISHED.includes(recordView(tracker?.[assignment.id]?.[index]).status)))
    .sort((a, b) => endOf(a.state.endsAt) - endOf(b.state.endsAt))[0] || null
);

/**
 * What the chip says and where a press goes:
 * { kind, label, endsAt, assignmentId, questionIndex, here }, or null.
 * `here`: the student is on that section's questions, so there is nowhere to go.
 */
export const studentLiveSection = ({ warmup = null, exitTicket = null, activeView = null, activeAssignmentId = null, currentQuestionIndex = null } = {}) => {
  const [open] = [warmup && { kind: 'warmup', label: 'Warm-Up', ...warmup }, exitTicket && { kind: 'dol', label: EXIT_TICKET, ...exitTicket }]
    .filter(Boolean)
    .sort((a, b) => endOf(a.state.endsAt) - endOf(b.state.endsAt));
  if (!open) return null;
  return {
    kind: open.kind,
    label: open.label,
    endsAt: open.state.endsAt || null,
    assignmentId: open.assignment.id,
    questionIndex: open.questionIndices[0],
    here: activeView === 'assignment' && activeAssignmentId === open.assignment.id && open.questionIndices.includes(currentQuestionIndex),
  };
};
