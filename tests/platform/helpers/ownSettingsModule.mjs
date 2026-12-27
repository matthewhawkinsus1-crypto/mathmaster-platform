// src/platform/district/districtSettings.js as a build with OWN_SETTINGS in a
// given position has it: the module's own code, each build constant replaced
// by its value (as vite.config.js does), over the Firestore named by `firestore`.
import { readFileSync } from 'node:fs';

import { ownSettingsConstants } from '../../../src/platform/district/ownSettingsSwitch.js';

const MODULE = new URL('../../../src/platform/district/districtSettings.js', import.meta.url);
const PATHS = new URL('../../../functions/shared/sharedSettingsDocs.mjs', import.meta.url);

let loads = 0;
export const loadOwnSettings = (position, { sharedSettingsDistrict, firestore }) => {
  let code = readFileSync(MODULE, 'utf8')
    .replace("from 'firebase/firestore'", `from '${firestore}'`)
    .replace("from '../../../functions/shared/sharedSettingsDocs.mjs'", `from '${PATHS.href}'`);
  for (const [constant, value] of Object.entries(ownSettingsConstants(position, sharedSettingsDistrict))) code = code.replaceAll(constant, value);
  loads += 1;
  return import(`data:text/javascript;base64,${Buffer.from(`${code}\n// ${loads}`).toString('base64')}`);
};
