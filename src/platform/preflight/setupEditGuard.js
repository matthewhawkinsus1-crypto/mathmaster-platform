/*
 * REVIEW / EDIT SETUP, ON A LESSON STUDENTS HAVE WORKED IN.
 *
 * What a student was asked, with which calculator, graded how, must stay what
 * it was: with student work in a lesson, its setup editor may not change its
 * rules, its classes or its questions. Two things this module holds:
 *
 * WHO HAS WORK IS ASKED OF THE SERVER. The Assignments tab holds the short
 * roster, which carries no grades (screenScopes.js TEACHER_FULL_STUDENT_DATA_TABS),
 * so "no grades here" there means "not loaded". A grade the page does hold is
 * an answer; an empty list never is. A read that fails throws: the caller
 * refuses the change rather than guess.
 *
 * WHAT CHANGED IS JUDGED AGAINST THE SAME REVIEW, UNTOUCHED. Assignment Review
 * fills in what the stored lesson leaves out (each section's version mode), and
 * a stored map's keys come back in another order: compared with the stored
 * lesson itself, nearly every lesson reads as changed by a save that changed
 * nothing.
 */
import { buildPreflightReviewedAssignmentV5 } from '../../components/teacher/preflightV5Review.js';
import { flattenV5Sections } from '../contract/assignmentSchemaV5.js';
import { getStoredSectionVariantModes } from '../contract/storedAssignmentV5.js';

const worksIn = (record, assignmentId) => record?.gradesByAssignment?.[assignmentId] !== undefined;

/**
 * Whether any student has work in the lesson. `loaded` is what the page holds;
 * `ask` puts the question to the server (assessmentLifecycleService
 * askEveryStudentForWork), which looks by the lesson and not by the teacher, so
 * a student who has moved to another teacher still counts. An answer that does
 * not say it looked at every student (an older server's) is no answer.
 */
export const lessonHasStudentWork = async ({ assignmentId, loaded = [], ask }) => {
  if (loaded.some((student) => worksIn(student, assignmentId))) return true;
  const answer = await ask({ assignmentId });
  if (answer?.everyStudent !== true || typeof answer.hasStudentWork !== 'boolean') {
    throw new Error('The server did not say whether every student was checked.');
  }
  return answer.hasStudentWork;
};

/** Each rule a student's work was done under, in the words the review uses for it. */
const HELD_RULES = Object.freeze({
  variantPolicy: 'question versions',
  differentiationPolicy: 'Standard and Honors settings',
  supportPolicy: 'student supports',
  toolPolicy: 'calculator and tools',
  deliveryPolicy: 'delivery',
  gradingPolicy: 'grading',
  evidencePolicy: 'evidence rules',
});

const inOneOrder = (value) => {
  if (Array.isArray(value)) return value.map(inOneOrder);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().filter((key) => value[key] !== undefined).map((key) => [key, inOneOrder(value[key])]));
};
const same = (left, right) => JSON.stringify(inOneOrder(left ?? null)) === JSON.stringify(inOneOrder(right ?? null));

/**
 * What this save would change that student work holds in place, named for the
 * teacher; empty when it changes none of it. `buildModel` is
 * buildAssignmentV5PreflightModel, which the caller already has loaded.
 */
export const heldSetupChanges = ({ originalV5, reviewedV5, originalClassIds = [], reviewedClassIds = [], buildModel }) => {
  const untouched = buildModel(buildPreflightReviewedAssignmentV5(originalV5, {
    sectionVariantModes: getStoredSectionVariantModes(originalV5),
  })).assignmentV5;
  return [
    ...Object.keys(HELD_RULES).filter((rule) => !same(untouched[rule], reviewedV5[rule])).map((rule) => HELD_RULES[rule]),
    ...(same([...originalClassIds].sort(), [...reviewedClassIds].sort()) ? [] : ['classes']),
    ...(same(flattenV5Sections(untouched), flattenV5Sections(reviewedV5)) ? [] : ['questions']),
  ];
};

const listed = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

export const setupHeldMessage = (changes) => `Students already have work in this lesson, so its ${listed(changes)} cannot change. To use the new setup, duplicate the lesson and change the copy. To save anything else here, first put back what cannot change.`;
export const SETUP_UNCHECKED_MESSAGE = 'MathMaster could not check whether students have work in this lesson. Check your internet connection and save again.';
/** Why the check itself failed: not this teacher's lesson to ask about, or no answer. */
export const setupCheckFailedMessage = (error) => (String(error?.code || '').endsWith('permission-denied')
  ? 'Only a teacher of one of this lesson’s classes can change its rules, classes or questions.'
  : SETUP_UNCHECKED_MESSAGE);
