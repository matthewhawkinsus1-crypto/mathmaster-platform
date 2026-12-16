/*
 * THE TEKS & MASTERY SCREEN'S OWN COPY OF THE ASSIGNMENTS (decision 69).
 *
 * The screen's Student Matrix, Item Analysis and their exports are built by
 * masteryEngine.js, which reads an assignment's questions from the flat
 * `questions` list. A v5 assignment, which every lesson published today is,
 * keeps its questions in its sections and carries no flat list, so the screen
 * read "0 question records" however much TEKS-tagged work was graded.
 *
 * This hands the screen, and only the screen, a copy of each v5 assignment
 * with its questions read from its sections (getStoredAssignmentQuestions,
 * in the order the grades are stored). An assignment that is not v5 keeps
 * its own flat list, untouched. The engine itself and every other caller
 * (the student's mastery profile, the adaptive profile, the teacher's
 * learning paths, My Path's skill choice) are unchanged: what feeds those is
 * decision 69's (B), not yet the owner's.
 */
import { getStoredAssignmentQuestions } from '../contract/storedAssignmentV5.js';

export const teksDashboardAssignments = (assignments) => (Array.isArray(assignments) ? assignments : []).map((assignment) => (
  Number(assignment?.schemaVersion) === 5
    ? { ...assignment, questions: getStoredAssignmentQuestions(assignment) }
    : assignment
));
