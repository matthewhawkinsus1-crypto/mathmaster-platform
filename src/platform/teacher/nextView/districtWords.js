/*
 * WORDS THAT BELONG TO THE DISTRICT, IN ONE PLACE.
 *
 * MathMaster was built in one district; others will use it. Some words on the
 * new teacher view's screens are that district's, not MathMaster's: what its
 * gradebook is called, what a term is called, the pass mark. The new view's
 * own screens read them from here, so another district changes this object
 * (later: a setting stored per district) and not twenty screens.
 *
 * This is only the new view's own labels. The classic screens and the sync
 * itself still say "TEAMS" in their own text; the plan (section 13) lists
 * what else must become per-district.
 */
export const DISTRICT_WORDS = Object.freeze({
  // The district's gradebook, as teachers say it. The place in the navigation and Home's card.
  gradebookName: 'TEAMS',
  // A grading term.
  termName: 'marking period',
  // The grade a student must reach to pass.
  passingGrade: 70,
});
