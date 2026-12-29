/*
 * WHICH DISTRICT PACES BY WHICH TEACHING CALENDARS.
 *
 * The calendars the program ships (src/platform/path/districtUnits.js) are one district's 2026-27 dates, and
 * they were chosen by course alone: any district's Algebra class was timed by them. Here each district has the
 * NAME of the set it paces by. A district that is not in the list has none: it is paced by the even spread every
 * course without a calendar already has, and is never given another district's dates. To give a district its own
 * calendars, ship the set and add the district's line.
 *
 * PACING_BY_DISTRICT is THE switch, OFF as shipped: every look-up then uses the shipped set, as today, on the
 * server and in the browser (vite.config.js folds the browser's part away). Turning it on is the owner's
 * decision; it changes nothing for a district in the list, or for a sign-in or a record that names no district.
 */
import { resolveDistrictProfile } from './districtProfile.mjs';

export const PACING_BY_DISTRICT = false;

export const SHIPPED_CALENDAR_SET = 'calendars-2026-2027';
export const NO_CALENDAR_SET = 'none';

export const DISTRICT_CALENDAR_SETS = Object.freeze({ [resolveDistrictProfile().id]: SHIPPED_CALENDAR_SET });

let switchForTest = null;
/** TESTS ONLY: as if the switch were set so, until the returned function is called. */
export const standInPacingByDistrictForTest = (on) => {
  switchForTest = on === true;
  return () => { switchForTest = null; };
};

/** The server's question: the set a record's district paces by. No district is today's answer, the shipped set. */
export const calendarSetOfDistrict = (district) => {
  if (!(switchForTest ?? PACING_BY_DISTRICT) || typeof district !== 'string' || district === '') return SHIPPED_CALENDAR_SET;
  return Object.hasOwn(DISTRICT_CALENDAR_SETS, district) ? DISTRICT_CALENDAR_SETS[district] : NO_CALENDAR_SET;
};
