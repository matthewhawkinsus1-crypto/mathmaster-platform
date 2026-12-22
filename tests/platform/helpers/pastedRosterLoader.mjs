// A Vite loader for the "Paste a list" tests (pastedRosterRun.test.mjs,
// pastedRosterSwitch.test.mjs): React is the rerendering hook shim
// (rerenderingHookShim.mjs), src/auth/authService.js is
// pastedRosterAuthStub.mjs, and Firebase is an empty module. A module loaded
// with `?pasteOff` (and what it imports) gets the switch OFF
// (pastedRosterSwitchOff.mjs); every other load gets the real switch.
import path from 'node:path';
import { RERENDERING_SHIM } from './rerenderingComponent.mjs';
import { repo } from './firstLoadGraph.mjs';

const helpersDir = path.join(repo, 'tests/platform/helpers');
export const AUTH_STUB = path.join(helpersDir, 'pastedRosterAuthStub.mjs');
const STUBS = new Map([
  [path.join(repo, 'src/auth/authService.js'), AUTH_STUB],
  [path.join(repo, 'src/firebase.js'), path.join(helpersDir, 'emptyModule.mjs')],
  [path.join(repo, 'src/firebaseApp.js'), path.join(helpersDir, 'emptyModule.mjs')],
]);

export const startPastedRosterLoader = async () => {
  const { createServer } = await import('vite');
  return createServer({
    configFile: false,
    root: repo,
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: 'automatic' },
    plugins: [{
      name: 'pasted-roster-stubs',
      enforce: 'pre',
      async resolveId(source, importer) {
        if (!importer || !source.startsWith('.')) return null;
        const resolved = await this.resolve(source, importer, { skipSelf: true });
        const id = String(resolved?.id || '').split('?')[0];
        if (id === path.join(repo, 'src/platform/admin/pastedRosterSwitch.js') && importer.includes('?pasteOff')) {
          return path.join(helpersDir, 'pastedRosterSwitchOff.mjs');
        }
        return STUBS.get(id) || null;
      },
    }],
    resolve: {
      alias: [
        { find: /^react(?:\/jsx-(?:dev-)?runtime)?$/, replacement: RERENDERING_SHIM },
        { find: /^react-dom(?:\/client)?$/, replacement: RERENDERING_SHIM },
        { find: /^.*mathliveRuntime\.js$/, replacement: path.join(helpersDir, 'emptyModule.mjs') },
      ],
    },
  });
};
