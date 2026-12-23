// The real app, built, with its two Firebase modules (they hold the live project's settings) swapped for the emulators.
import { pathToFileURL } from 'node:url';
import { rig, tree, work } from './where.mjs';
const load = (file) => import(pathToFileURL(`${tree}/${file}`).href);
const { swapModules } = await load('tests/browser/emulator/swapModules.mjs');
export default async (env) => {
  const base = await (await load('vite.config.js')).default(env);
  return { ...base, root: tree, cacheDir: `${work}/.vite-app`,
    plugins: [swapModules('walk-emulators', [[`${tree}/src/firebase.js`, `${rig}/firebase.js`], [`${tree}/src/firebaseApp.js`, `${rig}/firebaseApp.js`]]), ...base.plugins],
    resolve: { ...base.resolve, dedupe: [...(base.resolve?.dedupe || []), 'firebase'] },
    server: { fs: { strict: false }, watch: null }, build: { ...base.build, outDir: `${work}/app`, emptyOutDir: true } };
};
