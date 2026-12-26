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
import './outsideConnectionsGuard.mjs'; // first: no test reaches outside this machine
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const empty = path.join(here, 'emptyModule.mjs');
const firebase = path.join(here, 'inertFirebase.mjs');

// `components: true`: also load .jsx, with React resolved to the hook shim that keeps one component's state
// from render to render (rerenderingHookShim.mjs; `mount` from RERENDERING_SHIM, loaded through this loader).
export const startAppModuleLoader = async ({ components = false } = {}) => {
  const { createServer } = await import('vite');
  return createServer({
    configFile: false,
    root: path.resolve(here, '../../..'),
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    ...(components ? { esbuild: { jsx: 'automatic' } } : {}),
    resolve: {
      alias: [
        ...(components ? [
          { find: /^react(?:\/jsx-(?:dev-)?runtime)?$/, replacement: path.join(here, 'rerenderingHookShim.mjs') },
          { find: /^react-dom(?:\/client)?$/, replacement: path.join(here, 'rerenderingHookShim.mjs') },
          { find: /^.*\.css$/, replacement: empty },
        ] : []),
        { find: /^firebase\/.*$/, replacement: firebase },
        { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: firebase },
      ],
    },
  });
};
