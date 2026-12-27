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
//     disciplineStatus/{name}. A district's own copy of the seven settings,
//     its fallback and the save of both are below, behind OWN_SETTINGS
//     (ownSettingsSwitch.js), OFF as shipped: the build then has none of it.
//
//   - the caller's district, callerDistrict(session): the one place it is asked for.
//
// It imports only Firestore's document helpers (on every first load already)
// and the import-free path map, and nothing from the profile. Not in it: the
// student-ID format (no first-load reader, decision B5), and the sign-in
// screen's methods (identity design, step 10).

import { doc, getDoc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore';
import { DISTRICT_SETTINGS_PLACES, districtSettingsPath, sharedSettingsPath } from '../../../functions/shared/sharedSettingsDocs.mjs';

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

/*
 * THE DISTRICT'S OWN COPY, only while OWN_SETTINGS is not 'off' (ownSettingsSwitch.js says what each position does).
 * Whose a request is comes from the sign-in, once its token has been read; the district the shared documents belong
 * to is the build's constant. A person of another district is never sent to a shared document, to read or to save:
 * it is another district's, and the rules refuse it.
 */
const hasOwnCopy = (name) => Object.hasOwn(DISTRICT_SETTINGS_PLACES, name) && DISTRICT_SETTINGS_PLACES[name] === 'settings';
/** For this sign-in: its own copy's reference (null with no district), and whether the shared document is its district's. */
const placesFor = async (db, name) => {
  await db.callerDistrictReady();
  const district = db.callerDistrictField()?.district;
  if (!district) return { own: null, shares: true };
  return { own: doc(db, ...districtSettingsPath(district, name)), shares: district === globalThis.__SHARED_SETTINGS_DISTRICT__ };
};
const readsOwn = ({ own, shares }) => own && (globalThis.__READ_OWN_SETTINGS__ || !shares);
const readPlaces = async (db, name) => {
  const places = await placesFor(db, name);
  if (!readsOwn(places)) return getDoc(sharedSettingRef(db, name));
  const mine = await getDoc(places.own);
  return mine.exists() || !places.shares ? mine : getDoc(sharedSettingRef(db, name));
};
const watchPlaces = (db, name, next, error) => {
  let left = false;
  let stopOwn = null;
  let stopShared = null;
  const leaveShared = () => { stopShared?.(); stopShared = null; };
  const openShared = () => { if (!stopShared) stopShared = onSnapshot(sharedSettingRef(db, name), next, error); };
  placesFor(db, name).then((places) => {
    if (left) return;
    if (!readsOwn(places)) { openShared(); return; }
    stopOwn = onSnapshot(places.own, (mine) => {
      if (!mine.exists() && places.shares) { openShared(); return; }
      leaveShared();
      next(mine);
    }, error);
  }).catch((problem) => { if (!left) error?.(problem); });
  return () => { left = true; stopOwn?.(); stopShared?.(); };
};
const writePlaces = async (db, name, value, options) => {
  const { own, shares } = await placesFor(db, name);
  const rest = options === undefined ? [value] : [value, options];
  if (!own) return setDoc(sharedSettingRef(db, name), ...rest);
  if (!shares) return setDoc(own, ...rest);
  return writeBatch(db).set(own, ...rest).set(sharedSettingRef(db, name), ...rest).commit();
};

/** Its snapshot: getDoc of the reference. */
export const readSharedSetting = (db, name) => (globalThis.__OWN_SETTINGS__ && hasOwnCopy(name)
  ? readPlaces(db, name)
  : getDoc(sharedSettingRef(db, name)));
/** A live listener on it, with the caller's own callbacks: onSnapshot of the reference. */
export const watchSharedSetting = (db, name, ...observer) => (globalThis.__OWN_SETTINGS__ && hasOwnCopy(name)
  ? watchPlaces(db, name, ...observer)
  : onSnapshot(sharedSettingRef(db, name), ...observer));
/** A write of it: setDoc of the reference with the very value, and the options only when given. */
export const writeSharedSetting = (db, name, value, options) => {
  if (globalThis.__OWN_SETTINGS__ && hasOwnCopy(name)) return writePlaces(db, name, value, options);
  return options === undefined
    ? setDoc(sharedSettingRef(db, name), value)
    : setDoc(sharedSettingRef(db, name), value, options);
};

let settingsUnreadSaidTo = '';
/**
 * A teacher is told, once a page, when a read of their settings fails: the built-in bell times the screen then shows
 * look like the school's. Only while OWN_SETTINGS is not 'off'. The words are the owner's yes (Q611); a student is told nothing (Q612).
 */
export const saySettingsUnread = (session, showToast) => {
  if (session?.role !== 'teacher' || settingsUnreadSaidTo === session.uid) return;
  settingsUnreadSaidTo = session.uid;
  showToast({
    tone: 'warning',
    // It stays until the teacher closes it.
    duration: 0,
    title: 'Your school\'s settings could not be read',
    message: 'The bell times, marking periods and class settings on this screen may not be your school\'s. Reload the page. Do not save any of them until you see your own again.',
  });
};
