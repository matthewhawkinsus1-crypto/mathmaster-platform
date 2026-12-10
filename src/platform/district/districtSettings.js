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
//     sharedSettingRef, readSharedSetting, listenSharedSetting,
//     writeSharedSetting, by name, over the path the server uses too
//     (functions/shared/sharedSettingsDocs.mjs, decision B3). Today each name
//     is exactly the document it was, settings/{name} or
//     disciplineStatus/{name}. The per-district path, its fallback and the
//     dual write go in sharedSettingsPath, the one place marked LATER STEPS.
//
//   - the caller's district, callerDistrict(user): the one place it is read.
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
 * The signed-in caller's district: the `district` claim on their sign-in token,
 * or null. THE ONE PLACE the browser learns its district (decided by the lead,
 * 2026-12-10): nothing else reads the claims for it. It reads the token the
 * browser already holds, never forcing a refresh; a missing, empty or
 * unreadable claim, or no user, answers null, which today, with no claim
 * issued (issueDistrictClaim: false), is every caller, and asks and writes as
 * before. Should the session carry the district itself (toSession, on the
 * sign-in path; an owner's question), this becomes
 * `(session) => session?.district ?? null`, and nothing else changes.
 */
export const callerDistrict = async (user) => {
  try {
    const { claims } = await user.getIdTokenResult();
    return typeof claims?.district === 'string' && claims.district !== '' ? claims.district : null;
  } catch {
    return null;
  }
};

/** A shared settings document's reference, by name (sharedSettingsDocs.mjs). An unknown name throws. */
export const sharedSettingRef = (db, name) => doc(db, ...sharedSettingsPath(name));
/** Its snapshot: getDoc of the reference. */
export const readSharedSetting = (db, name) => getDoc(sharedSettingRef(db, name));
/** A live listener on it, with the caller's own callbacks: onSnapshot of the reference. */
export const listenSharedSetting = (db, name, ...observer) => onSnapshot(sharedSettingRef(db, name), ...observer);
/** A write of it: setDoc of the reference with the very value, and the options only when given. */
export const writeSharedSetting = (db, name, value, options) => (options === undefined
  ? setDoc(sharedSettingRef(db, name), value)
  : setDoc(sharedSettingRef(db, name), value, options));
