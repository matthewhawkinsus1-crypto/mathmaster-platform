// The product's own build (vite.config.js: every switch as shipped), with only
// the two Firebase modules swapped for the emulator ones beside this file.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import base from '../../../../../vite.config.js';
import { swapModules } from '../../../../../tests/browser/emulator/swapModules.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../..');
export default () => {
  const config = base();
  return {
    ...config,
    root,
    plugins: [swapModules('chromebook-day-emulators', [
      [path.join(root, 'src/firebase.js'), path.join(here, 'firebase.js')],
      [path.join(root, 'src/firebaseApp.js'), path.join(here, 'firebaseApp.js')],
    ]), ...config.plugins],
    build: { ...config.build, outDir: process.env.RIG_DIST || '/tmp/chromebook-day-dist', emptyOutDir: true },
  };
};
