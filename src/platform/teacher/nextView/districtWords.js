/*
 * WORDS THAT BELONG TO THE DISTRICT, IN ONE PLACE.
 *
 * Some words on the new teacher view's screens are the district's, not
 * MathMaster's: what its gradebook is called, what a term is called, the pass
 * mark. They are read from the district's profile
 * (functions/shared/districtProfile.mjs), so another district changes its
 * profile and not twenty screens.
 *
 * This module is fetched with the new view, never in a first load: the
 * profile is too large for that (scripts/check-first-load-budget.mjs).
 *
 * This is only the new view's own labels. The classic screens and the sync
 * itself still say "TEAMS" in their own text.
 */
import { resolveDistrictProfile } from '../../../../functions/shared/districtProfile.mjs';

/** A district's words; left out, the current district's, or the signed-in teacher's own when it is another (SCREENS_FOLLOW_DISTRICT). */
export const districtWords = (profile = (globalThis.__SCREENS_FOLLOW_DISTRICT__ && globalThis.mathmasterDistrict) || resolveDistrictProfile()) => Object.freeze({
  // The district's gradebook, as teachers say it. A district with no gradebook system has a plain word.
  gradebookName: profile.gradebook.name || 'Gradebook',
  // A grading term.
  termName: profile.settings.termName,
  // The grade a student must reach to pass.
  passingGrade: profile.settings.passingScore,
});

export const DISTRICT_WORDS = districtWords();
