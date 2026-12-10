/*
 * GRADE EXPORT, IN THE DISTRICT'S WORDS
 * (docs/handoffs/lanes/connectors-rostering.md, "Next", item 3).
 *
 *   words.gradebook  what teachers call their gradebook, from the district's
 *                    profile (`gradebook.name`); a district with no name for it
 *                    gets a plain word. The same rule as the new teacher view
 *                    (src/platform/teacher/nextView/districtWords.js).
 *
 * For the current district it is "TEAMS", the word Grade Export always used.
 *
 * NOT IN HERE YET: the district's FILE WRITER. The grade package takes one
 * (gradeTransferPackage.js buildGradebookZip, `fileText`), and the district's
 * gradebook connector has one (`gradeFile`), but importing the connector
 * catalog into the browser grows the teacher's first load: a module the first
 * load already shares with the TEAMS code (integrityReviewHolds.mjs) then
 * carries the TEAMS code's exports too. "Needs the lead", in the status file.
 * Without a writer the package writes the TEAMS import file, as it always has.
 *
 * Imported only by the Grade Export screen, which is loaded lazily; it reads
 * the district profile, which is never in a first load
 * (scripts/check-first-load-budget.mjs).
 */
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

/** The district's words for Grade Export; left out, the current district's. */
export const gradeExportDistrict = (profile = resolveDistrictProfile()) => Object.freeze({
  words: Object.freeze({ gradebook: profile.gradebook.name || 'Gradebook' }),
});
