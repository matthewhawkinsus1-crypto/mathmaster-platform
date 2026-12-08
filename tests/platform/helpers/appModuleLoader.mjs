// LOAD ONE OF THE APP'S OWN MODULES IN NODE, AS THE BUNDLER WOULD, WITH NO FIREBASE.
//
//   const loader = await startAppModuleLoader();
//   const { createGradebookNavigation } = await loader.ssrLoadModule('/src/app/teacher/controls/gradebookNavigation.js');
//   await loader.close();
//
// For a module node cannot import as it stands: its imports leave extensions
// off, or reach the Firebase SDK and src/firebase.js (the production project).
// Vite's SSR loader resolves the first; the Firebase SDK and src/firebase.js
// resolve to an empty module, so nothing connects anywhere and a function that
// would read or write Firebase fails if a test calls it. Only for code whose
// behaviour under test is its own (navigation, state), never for a read.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const empty = path.join(here, 'emptyModule.mjs');

export const startAppModuleLoader = async () => {
  const { createServer } = await import('vite');
  return createServer({
    configFile: false,
    root: path.resolve(here, '../../..'),
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: {
      alias: [
        { find: /^firebase\/.*$/, replacement: empty },
        { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: empty },
      ],
    },
  });
};
