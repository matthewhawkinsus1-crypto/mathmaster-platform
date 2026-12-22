// The build of the 22-write check: the app's own entry (src/main.jsx) and a page that
// calls the save functions, with src/firebase.js real, only src/firebaseApp.js (the live
// project's config) swapped for a demo app on the emulators, and firebase/functions stubbed.
// SWITCH=shipped takes BROWSER_CARRIES_DISTRICT from the branch; SWITCH=off is the control.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const wt = process.env.WT;
const { createRequire } = await import('node:module');
const need = createRequire(path.join(wt, 'package.json'));
const { defineConfig } = await import(need.resolve('vite').replace(/index\.cjs$/, 'dist/node/index.js'));
const react = (await import(path.join(wt, 'node_modules/@vitejs/plugin-react/dist/index.js'))).default;
const { swapModules } = await import(path.join(wt, 'tests/browser/emulator/swapModules.mjs'));
const { skipOpenedExample } = await import(path.join(wt, 'tests/browser/teacherWorkflow/skipOpenedExample.mjs'));
const { BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT } = await import(path.join(wt, 'src/platform/district/browserCarriesDistrict.js'));
const on = process.env.SWITCH === 'off' ? false : BROWSER_CARRIES_DISTRICT;
export default defineConfig({
  root: path.join(here, 'page'),
  publicDir: path.join(wt, 'public'),
  logLevel: 'warn',
  plugins: [
    swapModules('writes-swap', [[path.join(wt, 'src/firebaseApp.js'), path.join(here, 'firebaseAppEmulator.js')]]),
    react(), skipOpenedExample(),
  ],
  define: {
    'globalThis.__BROWSER_CARRIES_DISTRICT__': JSON.stringify(on),
    'globalThis.__QUERIES_ASK_BY_DISTRICT__': JSON.stringify(QUERIES_ASK_BY_DISTRICT),
  },
  resolve: {
    dedupe: ['mathjs'],
    alias: [
      { find: /^re2js$/, replacement: path.join(wt, 'src/platform/runtime/re2jsNotBundled.js') },
      { find: /^firebase\/functions$/, replacement: path.join(here, 'functionsStub.js') },
      { find: /^@wt\//, replacement: `${wt}/` },
    ],
  },
  build: {
    outDir: path.join(here, process.env.SWITCH === 'off' ? 'dist-off' : 'dist-on'), emptyOutDir: true,
    rollupOptions: { input: { app: path.join(here, 'page/app.html'), stores: path.join(here, 'page/stores.html') } },
  },
});
