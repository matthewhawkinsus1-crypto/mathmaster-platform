import path from 'node:path';
import real from '../tree/vite.config.js';
import { swapModules } from '../tree/tests/browser/emulator/swapModules.mjs';
const here = import.meta.dirname, tree = path.resolve(here, '../tree');
export default async (env) => { const base = await real(env); return { ...base, root: tree, plugins: [swapModules('walk-emulators', [[`${tree}/src/firebase.js`, `${here}/firebase.js`], [`${tree}/src/firebaseApp.js`, `${here}/firebaseApp.js`]]), ...base.plugins], build: { ...base.build, outDir: `${here}/dist`, emptyOutDir: true } }; };
