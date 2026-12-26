// src/platform/district/districtProfile.js with `&district=plain` (plainDistrict.js).
import * as real from '../../../src/platform/district/districtProfile.js';
import { allOff } from './plainDistrict.js';

export * from '../../../src/platform/district/districtProfile.js';
export const CURRENT_DISTRICT_SWITCHES = allOff(real.CURRENT_DISTRICT_SWITCHES);
const here = { features: CURRENT_DISTRICT_SWITCHES };
export const districtScreenOn = (screen, profile = null) => real.districtScreenOn(screen, profile || here);
export const teacherTabOn = (tab, profile = null) => real.teacherTabOn(tab, profile || here);
