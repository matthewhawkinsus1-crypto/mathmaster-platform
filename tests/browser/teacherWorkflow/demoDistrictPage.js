/*
 * THE DEMO DISTRICT, IN THE PAGE (`&demo=1&as=administrator`): loaded by fakeFirestore.js only then. The lessons
 * come compiled from the server (demoDistrictPlugin.mjs); demoDistrictSeed.js gives the classes their work.
 */
import district from 'virtual:demo-district';
import { addDemoDistrict } from './demoDistrictSeed.js';

if (!district) throw new Error('This build has no demo district. Build it with DEMO_DISTRICT=1 (npm run demo:administrator -- --production).');

export const addAdministratorDistrict = ({ fixture, now, Timestamp }) => addDemoDistrict({ fixture, now, Timestamp, ...district });
