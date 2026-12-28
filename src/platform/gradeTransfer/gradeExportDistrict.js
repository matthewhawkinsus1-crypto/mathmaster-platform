/*
 * GRADE EXPORT, AS THE DISTRICT SAYS IT
 * (docs/handoffs/lanes/connectors-rostering.md, "Next", items 2 and 3, and
 * "Needs the lead", item 12).
 *
 * Grade Export makes one file per lesson section and zips them. What it calls
 * the gradebook the files go to, and which file it writes, are the district's:
 *
 *   gradeExportWords()   { gradebook }: what teachers call their gradebook,
 *                        from the district's profile (`gradebook.name`); a
 *                        district with no name for it gets a plain word. The
 *                        same rule as the new teacher view
 *                        (src/platform/teacher/nextView/districtWords.js).
 *   gradeExportWriter()  (async) the body of one grade file, from the
 *                        district's gradebook connector
 *                        (`gradeFile(rows, section).text`): TEAMS's import file
 *                        for a TEAMS district, the district's layout for one on
 *                        the file export. Undefined for a connector that makes
 *                        no grade files: the package then writes what it
 *                        always has.
 *
 * For the current district both are what Grade Export always did: the word
 * "TEAMS", and the TEAMS import file, byte for byte.
 *
 * WHY THE WRITER IS FETCHED WHEN A FILE IS MADE. The connector catalog is
 * fetched with a dynamic import, so the Grade Export screen's chunk and every
 * list of files a first load preloads are as they were. Measured with the
 * build's stamp held fixed: importing the catalog with the screen grew the
 * teacher's first load (the status file has the numbers). Imported only by
 * the Grade Export screen, which is itself loaded lazily.
 */
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

/** The district's words for Grade Export; left out, the current district's, or the signed-in teacher's own when it is another (SCREENS_FOLLOW_DISTRICT). */
export const gradeExportWords = (profile = (globalThis.__SCREENS_FOLLOW_DISTRICT__ && globalThis.mathmasterDistrict) || resolveDistrictProfile()) => Object.freeze({ gradebook: profile.gradebook.name || 'Gradebook' });

/** The district's grade file writer, (rows) => text; undefined when its gradebook makes no files. Left out, as above. */
export const gradeExportWriter = async (profile = (globalThis.__SCREENS_FOLLOW_DISTRICT__ && globalThis.mathmasterDistrict) || resolveDistrictProfile()) => {
  const { districtConnector } = await import('../../../functions/shared/districtConnectorCatalog.mjs');
  const connector = districtConnector('gradebook', profile);
  if (connector.capabilities.gradeFiles !== true) return undefined;
  return (rows) => connector.operations.gradeFile(rows, profile.gradebook).text;
};
