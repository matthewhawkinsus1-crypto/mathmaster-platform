/*
 * What releasing an assignment's feedback asks first: who is still working, and
 * which classes could not be checked. It is loaded when a teacher presses
 * Release (teacherKit.js loadFeedbackRelease), so it costs a teacher's Home
 * first load nothing. (The reader of the extensions stays in the kit: loaded
 * apart, it split a file of every student's first load in two.)
 */
export { describeFeedbackRelease, releaseHoldReport } from './feedbackReleaseHold.js';
