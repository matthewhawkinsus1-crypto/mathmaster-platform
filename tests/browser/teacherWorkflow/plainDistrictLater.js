// src/platform/district/districtLaterScreens.js with `&district=plain` (plainDistrict.js).
import * as real from '../../../src/platform/district/districtLaterScreens.js';
import { allOff } from './plainDistrict.js';

export * from '../../../src/platform/district/districtLaterScreens.js';
export const LATER_DISTRICT_SWITCHES = allOff(real.LATER_DISTRICT_SWITCHES);
export const laterScreenOn = (screen, profile = null) => real.laterScreenOn(screen, profile || { features: LATER_DISTRICT_SWITCHES });
