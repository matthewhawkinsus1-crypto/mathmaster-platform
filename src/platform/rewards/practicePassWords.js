/*
 * WHAT A PASS DOES, WHERE THE DISTRICT HAS NO GRADEBOOK SYNC (SCREENS_FOLLOW_DISTRICT, off as shipped:
 * every use is folded away; gap 16 of docs/plans/2026-12-26-demo-district-rehearsal.md).
 *
 * A pass itself is the same in every district. Its own words (functions/shared/rewardGrants.mjs)
 * also say what it does in TEAMS and Google Classroom, which such a district does not have.
 *
 * App.jsx is fetched while somebody is still signing in, so these are asked when a screen is drawn, never kept as a
 * module starts.
 */
export const lacksGradebook = () => globalThis.mathmasterDistrict?.features.gradebookSync === false;
export const lacksClassroom = () => globalThis.mathmasterDistrict?.features.lmsSync === false;
/** The Discipline Tracker, and the AI lesson build: asked the same way, by the screens that name them. */
export const lacksTracker = () => globalThis.mathmasterDistrict?.features.disciplineTracker === false;
export const lacksAiBuild = () => globalThis.mathmasterDistrict?.features.aiAssist === false;

const PLAIN = { practicePass: {
  studentDescription: 'Use it on the Practice (homework) of one assignment, open or closed.',
  studentHowToUse: 'Pick an assignment. Its Practice is marked Excused. Warm-Up, Classwork, and DOL still count.',
  teacherDescription: 'Excuses the Practice section of one eligible assignment for one student.',
  gradeEffect: 'Practice is excused, not scored: it is removed from the assignment grade and from completion. '
    + 'Grade files show it as Excused (Practice Pass). '
    + 'Warm-Up, Classwork and DOL are unchanged. It is never counted as a correct answer or as mastery, and it does not unlock a Recovery.',
}, latePass: {
  gradeEffect: 'Work finished in the 24 hours counts as on time, at full credit. A grade only goes up. '
    + 'Never on a quiz, a test or a Test Cycle; Warm-Ups and exit tickets do not reopen.',
} };

/** A reward's definition in the words of the signed-in person's district. */
export const inDistrictWords = (definition) => (lacksGradebook() ? { ...definition, ...PLAIN[definition.rewardCode] } : definition);
