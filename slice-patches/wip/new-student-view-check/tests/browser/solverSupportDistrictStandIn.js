// The district's later-screen switches, as the real file has them, with the
// solver-support switch read from the page's URL (?district=on|off; on when
// absent). Served in place of src/platform/district/districtLaterScreens.js
// by solverSupportPanel.vite.config.mjs only.
import { LATER_DISTRICT_SCREENS, LATER_DISTRICT_SWITCHES as REAL } from '../../src/platform/district/districtLaterScreens.js';

const on = typeof window === 'undefined' || new URLSearchParams(window.location.search).get('district') !== 'off';
export { LATER_DISTRICT_SCREENS };
export const LATER_DISTRICT_SWITCHES = Object.freeze({ ...REAL, solverSupport: on });
export const laterScreenOn = (screen) => {
  const feature = LATER_DISTRICT_SCREENS[screen];
  if (!feature) throw new Error(`Unknown district screen "${screen}".`);
  return LATER_DISTRICT_SWITCHES[feature] === true;
};
