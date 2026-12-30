// The demo school (fake Firebase modules), built the way production is built.
import { pathToFileURL } from 'node:url';
import { rig, schoolTree, work } from './where.mjs';
const load = (file) => import(pathToFileURL(`${schoolTree}/${file}`).href);
const { default: base } = await load('tests/browser/teacherWorkflow/vite.production.config.mjs');
const { swapModules } = await load('tests/browser/emulator/swapModules.mjs');
export default { ...base, root: schoolTree, cacheDir: `${work}/.vite-school`, plugins: [swapModules('walk-school-settings', [[`${schoolTree}/src/firebaseApp.js`, `${rig}/schoolFirebaseApp.js`]]), ...base.plugins],
  resolve: { ...base.resolve, dedupe: [...(base.resolve?.dedupe || []), 'firebase'] }, build: { ...base.build, outDir: `${work}/school`, sourcemap: false } };
