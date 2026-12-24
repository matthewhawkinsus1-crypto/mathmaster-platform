// functions/shared/districtProfile.mjs with `&district=plain` (plainDistrict.js): the browser's district and the
// stand-in server's are one.
import * as real from '../../../functions/shared/districtProfile.mjs';

export * from '../../../functions/shared/districtProfile.mjs';
const PLAIN = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('district') === 'plain';
let built = null;
export const resolveDistrictProfile = (...args) => {
  if (!PLAIN || args.length) return real.resolveDistrictProfile(...args);
  built ||= real.buildDistrictProfile('plain-district', { name: 'Plain District', shortName: 'Plain', state: 'TX', gradebook: { adapter: 'csv-export' } });
  return built;
};
