/*
 * THE REAL APP, SIGNED IN FOR REAL, UNDER THE REAL firestore.rules.
 *
 *   npm run test:real-rules-browser:emulator
 *
 * The app's own index.html and every module of src/, with exactly one module
 * replaced: tests/browser/emulator/firebaseRealRules.js stands in for
 * src/firebase.js and src/firebaseApp.js (it says what it connects to).
 * Nothing else is faked: the sign-in screen, AuthProvider, the student's
 * listeners and the services that call functions are the shipped ones.
 *
 * A callable is asked for at this server's own address
 * (/{project}/us-central1/{name}) and passed on to the functions the journey
 * hosts in its own process (realRulesSchool.mjs), so the browser makes no
 * cross-origin request for one.
 *
 * The three district switches are read from the module that ships them
 * (src/platform/district/browserCarriesDistrict.js), as vite.config.js reads
 * them, so the harness always runs the build a school gets.
 * REAL_RULES_BROWSER_SWITCHES, when set, names the ones to read as on, comma
 * separated, and every other as off (`none`: all off), for a comparison.
 * The student view is the shipped one too (newStudentViewSwitch.js), as vite.config.js builds it.
 *
 * REAL_RULES_AS_BUILT=1 gives the page every other constant and module swap of
 * the app's own build (vite.config.js), so the screens are the ones that ship:
 * without it a switch this file does not name reads as off, whatever ships.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { swapModules } from '../emulator/swapModules.mjs';
import { skipOpenedExample } from '../teacherWorkflow/skipOpenedExample.mjs';
import { BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT, SCREENS_FOLLOW_DISTRICT } from '../../../src/platform/district/browserCarriesDistrict.js';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import appConfig from '../../../vite.config.js';
import { OWN_SETTINGS, ownSettingsConstants } from '../../../src/platform/district/ownSettingsSwitch.js';
import { NEW_STUDENT_VIEW } from '../../../src/platform/student/newStudentViewSwitch.js';
import { NEW_STUDENT_VIEW_ON_DEMAND } from '../../../scripts/lib/studentHomeOnDemand.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const standIn = path.join(repo, 'tests/browser/emulator/firebaseRealRules.js');

const project = String(process.env.GCLOUD_PROJECT || '');
const port = Number(process.env.REAL_RULES_PORT || 5186);
const callablesPort = Number(process.env.REAL_RULES_CALLABLES_PORT || 5187);
const SWITCHES = { BROWSER_CARRIES_DISTRICT: '__BROWSER_CARRIES_DISTRICT__', QUERIES_ASK_BY_DISTRICT: '__QUERIES_ASK_BY_DISTRICT__', SCREENS_FOLLOW_DISTRICT: '__SCREENS_FOLLOW_DISTRICT__' };
const SHIPPED = Object.entries({ BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT, SCREENS_FOLLOW_DISTRICT }).filter(([, on]) => on).map(([name]) => name);
const named = String(process.env.REAL_RULES_BROWSER_SWITCHES || '').split(',').map((name) => name.trim()).filter(Boolean);
const asked = named.length ? named.filter((name) => name !== 'none') : SHIPPED;
const unknown = asked.filter((name) => !Object.hasOwn(SWITCHES, name));
if (unknown.length) throw new Error(`REAL_RULES_BROWSER_SWITCHES names no such switch: ${unknown.join(', ')}`);

const built = process.env.REAL_RULES_AS_BUILT ? appConfig({ command: 'serve', mode: 'development' }) : null;

export default defineConfig({
  root: repo,
  cacheDir: path.join(repo, `node_modules/.vite-real-rules-harness${built ? '-as-built' : ''}`),
  plugins: [
    swapModules('mm-real-rules-harness', [
      [path.join(repo, 'src/firebase.js'), standIn],
      [path.join(repo, 'src/firebaseApp.js'), standIn],
    ]),
    react(),
    skipOpenedExample(),
  ],
  resolve: built?.resolve ?? { alias: NEW_STUDENT_VIEW ? NEW_STUDENT_VIEW_ON_DEMAND : [] },
  define: {
    'globalThis.__NEW_STUDENT_VIEW__': JSON.stringify(NEW_STUDENT_VIEW),
    ...built?.define,
    'globalThis.__REAL_RULES_HARNESS__': JSON.stringify({
      project,
      firestore: String(process.env.FIRESTORE_EMULATOR_HOST || ''),
      auth: String(process.env.FIREBASE_AUTH_EMULATOR_HOST || ''),
    }),
    // Whose settings the screens read and save (district/ownSettingsSwitch.js), as shipped unless named.
    ...ownSettingsConstants(process.env.REAL_RULES_OWN_SETTINGS || OWN_SETTINGS, CURRENT_DISTRICT_ID),
    // The one district whose people see every screen as it is, as vite.config.js names it: only while that switch is read as on.
    'globalThis.__SCREENS_DISTRICT__': JSON.stringify(asked.includes('SCREENS_FOLLOW_DISTRICT') ? CURRENT_DISTRICT_ID : null),
    ...Object.fromEntries(Object.entries(SWITCHES).map(([name, constant]) => [`globalThis.${constant}`, JSON.stringify(asked.includes(name))])),
  },
  server: {
    host: '127.0.0.1',
    port,
    strictPort: true,
    proxy: project ? { [`^/${project}/us-central1/`]: { target: `http://127.0.0.1:${callablesPort}` } } : {},
  },
});
