// THE DISTRICT'S SETTINGS, FOR THE BROWSER'S TWO HOMES
// (docs/plans/2026-12-10-browser-district-module-design.md, stage A; the
// first-load spend approved by the owner, question 37).
//
// The one module both Homes pay for once. It holds:
//
//   - the current district's first-load settings, a copy of its profile
//     (functions/shared/districtProfile.mjs, PLATFORM_DEFAULT_PROFILE.settings,
//     with the district's overrides: it has none of these today), read by
//     name through districtSetting(name). tests/platform/districtSettings.test.mjs
//     fails the moment the copy and the profile differ. At stage B a district's
//     own values come from districts/{id}/settings/policy, read once and
//     cached, with this copy as the value until they arrive (decision B1);
//     only this module changes then.
//   - the shared settings documents' accessor (settings design, step 1):
//     sharedSettingRef, readSharedSetting, watchSharedSetting,
//     writeSharedSetting, by name, over the path the server uses too
//     (functions/shared/sharedSettingsDocs.mjs, decision B3). Today each name
//     is exactly the document it was, settings/{name} or
//     disciplineStatus/{name}. The per-district path, its fallback and the
//     dual write go in sharedSettingsPath, the one place marked LATER STEPS.
//
//   - the caller's district, callerDistrict(session): the one place it is asked for.
//
// It imports only Firestore's document helpers (on every first load already)
// and the import-free path map, and nothing from the profile. Not in it: the
// student-ID format (no first-load reader, decision B5), and the sign-in
// screen's methods (identity design, step 10).

import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { sharedSettingsPath } from '../../../functions/shared/sharedSettingsDocs.mjs';

/** The current district's first-load settings: a copy the tests hold equal to its profile. */
export const CURRENT_DISTRICT_SETTINGS = Object.freeze({
  timeZone: 'America/Chicago',
  passingScore: 70,
  periodsPerDay: 8,
  termName: 'marking period',
  periodName: 'period',
});

/** A first-load setting's value for the district. An unknown name throws: a misspelt setting must not quietly read nothing. */
export const districtSetting = (name) => {
  if (!Object.hasOwn(CURRENT_DISTRICT_SETTINGS, name)) throw new Error(`Unknown district setting "${name}".`);
  return CURRENT_DISTRICT_SETTINGS[name];
};

/**
 * The signed-in caller's district, or null: THE ONE PLACE the browser asks
 * for it (decided by the lead, 2026-12-10). It comes from the session, which
 * carries the `district` claim of the sign-in (toSession, src/auth/
 * AuthProvider.jsx: the one place the claims are read; the owner's yes,
 * question 41). Anything but a non-empty text answers null, which today, with
 * no claim issued (issueDistrictClaim: false), is every caller, who asks and
 * writes as before.
 */
export const callerDistrict = (session) => (typeof session?.district === 'string' && session.district !== '' ? session.district : null);

/** A shared settings document's reference, by name (sharedSettingsDocs.mjs). An unknown name throws. */
export const sharedSettingRef = (db, name) => doc(db, ...sharedSettingsPath(name));
/** Its snapshot: getDoc of the reference. */
export const readSharedSetting = (db, name) => getDoc(sharedSettingRef(db, name));
/** A live listener on it, with the caller's own callbacks: onSnapshot of the reference. */
export const watchSharedSetting = (db, name, ...observer) => onSnapshot(sharedSettingRef(db, name), ...observer);
/** A write of it: setDoc of the reference with the very value, and the options only when given. */
export const writeSharedSetting = (db, name, value, options) => (options === undefined
  ? setDoc(sharedSettingRef(db, name), value)
  : setDoc(sharedSettingRef(db, name), value, options));
