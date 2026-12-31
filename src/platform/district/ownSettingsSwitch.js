/*
 * THE SCREENS READ AND SAVE THE DISTRICT'S OWN COPY OF THE SEVEN SETTINGS
 * (docs/plans/2026-12-26-shared-settings-by-district.md): the bell schedule,
 * the marking periods, the course settings, the assignment folders, the
 * pacing, the weekly Path goals and the skill overrides, at
 * districts/{id}/settings/{name} in place of settings/{name}.
 *
 * OWN_SETTINGS is THE switch, 'saveBoth' as shipped (the first settings
 * release). Its three positions:
 *
 *   'off'       every read and save is the shared document, as today. The build
 *               folds the constants below, so nothing of this is in it.
 *   'saveBoth'  the district the shared documents belong to reads them as
 *               today, and saves its own copy and the shared one together, both
 *               or neither. Released first, so that no save after the one-time
 *               copy (scripts/copy-district-settings.mjs) reaches only one.
 *   'readOwn'   that district reads its own copy (the shared one while it has
 *               none) and still saves both, so turning this back loses nothing.
 *
 * In both, a person of ANY OTHER district reads and saves that district's own
 * copy and never the shared one: with no copy the screens show the built-in
 * settings. Somebody whose sign-in carries no district is asked as today.
 *
 * The district comes from the sign-in, through the helpers BROWSER_CARRIES_DISTRICT
 * hangs on `db` (browserCarriesDistrict.js), so this may leave 'off' only with
 * that switch on (tests/platform/ownSettings.test.mjs).
 *
 * The code is in districtSettings.js. This module is the build's alone.
 */
export const OWN_SETTINGS = 'saveBoth';

export const OWN_SETTINGS_POSITIONS = Object.freeze(['off', 'saveBoth', 'readOwn']);

/** The constants the build puts in place (vite.config.js, and the browser harnesses'), for a position. */
export const ownSettingsConstants = (position, sharedSettingsDistrict) => {
  if (!OWN_SETTINGS_POSITIONS.includes(position)) throw new Error(`OWN_SETTINGS is one of ${OWN_SETTINGS_POSITIONS.join(', ')}, not "${position}".`);
  const on = position !== 'off';
  return {
    'globalThis.__OWN_SETTINGS__': JSON.stringify(on),
    'globalThis.__READ_OWN_SETTINGS__': JSON.stringify(position === 'readOwn'),
    'globalThis.__SHARED_SETTINGS_DISTRICT__': JSON.stringify(on ? sharedSettingsDistrict : null),
  };
};
