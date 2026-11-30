// The sentences a student's screens show for their extensions. Pure.
import { describeExtensionReason } from '../../../functions/shared/extensionReasons.mjs';
import { getAssignmentDate } from '../../assignmentLifecycle.js';

/**
 * { [assignmentId]: { why, when, text } }, for the extensions the student
 * HOLDS now: a reason whose control is gone (taken back, excused) says nothing.
 * The date is the student's effective last day, from the resolver every other
 * screen uses (an accommodation's later deadline included), so the sentence
 * can never name a different last day than the card beside it.
 */
export const extensionWordsFor = ({ studentId = null, reasons = {}, assignments = [], byAssignmentId = {} } = {}) => {
  const words = {};
  (Array.isArray(assignments) ? assignments : []).forEach((assignment) => {
    const reason = reasons?.[assignment?.id];
    const control = byAssignmentId?.[assignment?.id];
    if (!reason || !(control?.extension || control?.lateDueAt) || control.excused === true) return;
    const shared = { ...assignment, studentOverrides: undefined };
    const said = describeExtensionReason(
      { ...reason, finalAtMs: getAssignmentDate(assignment, 'late', studentId, { privateOverride: control })?.getTime() ?? reason.finalAtMs },
      { classFinalAtMs: (getAssignmentDate(shared, 'late') || getAssignmentDate(shared, 'due'))?.getTime() ?? null },
    );
    if (said) words[assignment.id] = { ...said, title: assignment.title || 'MathMaster assignment' };
  });
  return words;
};
